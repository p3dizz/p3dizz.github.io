/* World-space hand contacts. Shared by the game and the physics tests. */
(function(root){
  const V=THREE.Vector3,SKIN=.002,UP=new V(0,1,0);
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function bounds(b,r){return {min:[b.x0-r,-100,b.z0-r],max:[b.x1+r,b.top+r,b.z1+r]}}
  function depenetrate(point,solids,r){
    const p=point.clone();p.y=Math.max(r+SKIN,p.y);
    for(let pass=0;pass<4;pass++)for(const b of solids){
      const box=bounds(b,r),a=p.toArray();
      if(!a.every((n,i)=>n>box.min[i]&&n<box.max[i]))continue;
      let distance=Infinity,axis=0,edge=0;
      for(let i=0;i<3;i++)for(const value of [box.min[i],box.max[i]]){
        const d=Math.abs(a[i]-value);if(d<distance){distance=d;axis=i;edge=value+(value===box.min[i]?-SKIN:SKIN)}
      }
      p.setComponent(axis,edge);
    }
    return p;
  }
  function firstHit(start,delta,solids,r){
    let best=null;
    if(delta.y<0&&start.y+delta.y<r+SKIN)best={t:clamp((r+SKIN-start.y)/delta.y,0,1),normal:UP.clone()};
    for(const b of solids){
      const box=bounds(b,r);let enter=-Infinity,exit=Infinity,normal=new V();
      for(let axis=0;axis<3;axis++){
        const p=start.getComponent(axis),d=delta.getComponent(axis);
        if(Math.abs(d)<1e-9){if(p<box.min[axis]||p>box.max[axis]){exit=-Infinity;break}continue}
        let lo=(box.min[axis]-p)/d,hi=(box.max[axis]-p)/d,sign=-1;
        if(lo>hi){[lo,hi]=[hi,lo];sign=1}
        if(lo>enter){enter=lo;normal.set(0,0,0).setComponent(axis,sign)}
        exit=Math.min(exit,hi);
      }
      if(enter>=0&&enter<=1&&enter<=exit&&(!best||enter<best.t))best={t:enter,normal};
    }
    return best;
  }
  function moveSphere(start,target,solids,r=.095){
    let point=depenetrate(start,solids,r),remaining=target.clone().sub(point),normal=null;
    for(let pass=0;pass<4&&remaining.lengthSq()>1e-10;pass++){
      const hit=firstHit(point,remaining,solids,r);
      if(!hit){point.add(remaining);break}
      point.addScaledVector(remaining,hit.t).addScaledVector(hit.normal,SKIN);
      remaining.multiplyScalar(1-hit.t);
      remaining.addScaledVector(hit.normal,-Math.min(0,remaining.dot(hit.normal)));
      normal=hit.normal;
    }
    return {point,normal};
  }
  function touchNormal(p,solids,r=.095){
    if(p.y<=r+.012)return UP.clone();
    for(const b of solids){
      const box=bounds(b,r),a=p.toArray();
      for(let axis=0;axis<3;axis++)for(const sign of [-1,1]){
        const edge=sign<0?box.min[axis]:box.max[axis];
        if(Math.abs(a[axis]-edge)>.012)continue;
        if(a.every((n,i)=>i===axis||(n>=box.min[i]-.005&&n<=box.max[i]+.005)))return new V().setComponent(axis,sign);
      }
    }
    return null;
  }
  class Hands{
    constructor(){this.radius=.095;this.contacts=new Map();this.history=[];this.wasTouching=false}
    reset(){this.contacts.clear();this.history.length=0;this.wasTouching=false}
    step(samples,solids,dt){
      const correction=new V(),results=[];let count=0;
      for(const sample of samples){
        const previous=this.contacts.get(sample.id),raw=sample.position;
        let point,normal;
        if(previous&&previous.normal&&raw.clone().sub(previous.point).dot(previous.normal)<.045&&raw.distanceTo(previous.point)<.8){
          point=previous.point.clone();normal=previous.normal.clone();
        }else{
          const from=previous?previous.point:raw;
          const hit=moveSphere(from,raw,solids,this.radius);point=hit.point;normal=hit.normal||touchNormal(point,solids,this.radius);
        }
        const contact={point,normal};this.contacts.set(sample.id,contact);results.push({id:sample.id,...contact});
        if(normal){correction.add(point.clone().sub(raw));count++}
      }
      for(const id of this.contacts.keys())if(!samples.some(s=>s.id===id))this.contacts.delete(id);
      if(count)correction.divideScalar(count).clampLength(0,.35);
      if(count&&!this.wasTouching)this.history.length=0;
      let launch=null;
      if(!count&&this.wasTouching&&this.history.length){
        launch=new V();let duration=0;
        for(const frame of this.history){launch.add(frame.delta);duration+=frame.dt}
        launch.divideScalar(Math.max(duration,.001)).multiplyScalar(1.15).clampLength(0,9);
      }
      this.wasTouching=count>0;
      return {correction,results,touching:count>0,launch};
    }
    record(delta,dt){
      if(!this.wasTouching)return;
      this.history.push({delta:delta.clone(),dt});let elapsed=0;
      for(let i=this.history.length-1;i>=0;i--){elapsed+=this.history[i].dt;if(elapsed>.12){this.history.splice(0,i);break}}
    }
  }
  root.HandLocomotion={Hands,moveSphere,touchNormal};
})(typeof window==='undefined'?globalThis:window);
