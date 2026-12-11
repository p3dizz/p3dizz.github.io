const {test}=require('node:test');
const assert=require('node:assert/strict');
global.THREE=require('three');
require('../js/locomotion.js');
const {Vector3:V}=THREE,{Hands,moveSphere}=HandLocomotion;
const wall=[{x0:0,x1:.2,z0:-2,z1:2,top:3}];
const sample=(x,y,z,id=0)=>({id,position:new V(x,y,z)});

test('a fast hand cannot tunnel through the floor or a thin wall',()=>{
  const floor=moveSphere(new V(0,1,0),new V(1,-1,0),[]);
  assert.ok(floor.point.y>=.095);assert.ok(floor.point.x>.99);
  const hit=moveSphere(new V(-1,1,0),new V(2,1,1),wall);
  assert.ok(hit.point.x<-.095);assert.ok(hit.point.z>.99);
});
test('pushing a planted palm down lifts the body and dragging back moves it forward',()=>{
  const hands=new Hands();hands.step([sample(0,.08,0)],[],1/72);
  const push=hands.step([sample(0,.02,.15)],[],1/72);
  assert.equal(push.touching,true);assert.ok(push.correction.y>.07);assert.ok(push.correction.z<-.14);
});
test('two hands share the correction instead of doubling movement',()=>{
  const one=new Hands(),two=new Hands();
  one.step([sample(0,.08,0)],[],1/72);two.step([sample(-.2,.08,0),sample(.2,.08,0,1)],[],1/72);
  const a=one.step([sample(0,.02,.1)],[],1/72),b=two.step([sample(-.2,.02,.1),sample(.2,.02,.1,1)],[],1/72);
  assert.ok(a.correction.distanceTo(b.correction)<1e-9);
});
test('releasing after a push keeps the direction and caps jump speed',()=>{
  const hands=new Hands();hands.step([sample(0,.08,0)],[],1/72);
  for(let i=0;i<8;i++)hands.record(new V(0,.06,-.08),1/72);
  const release=hands.step([sample(0,.3,0)],[],1/72);
  assert.equal(release.touching,false);assert.ok(release.launch.y>0);assert.ok(release.launch.z<0);assert.ok(release.launch.length()<=9.000001);
});
test('a resting hand does not launch the player, and reset clears momentum',()=>{
  const hands=new Hands();hands.step([sample(0,.08,0)],[],1/72);
  for(let i=0;i<12;i++)hands.record(new V(),1/72);
  assert.equal(hands.step([sample(0,.4,0)],[],1/72).launch.length(),0);
  hands.reset();assert.equal(hands.step([sample(0,.4,0)],[],1/72).launch,null);
});
test('wall contact pushes away in world space after a quarter turn',()=>{
  const hands=new Hands();hands.step([sample(-.12,1,0)],wall,1/72);
  const hit=hands.step([sample(.03,1,0)],wall,1/72);
  assert.ok(hit.correction.x<-.12);assert.ok(Math.abs(hit.correction.z)<1e-9);
});
test('a tabletop stops a falling palm at the top surface',()=>{
  const table=[{x0:-1,x1:1,z0:-1,z1:1,top:1}];
  const hit=moveSphere(new V(0,2,0),new V(0,.3,0),table);
  assert.ok(hit.point.y>=1.095);assert.equal(hit.normal.y,1);
});
