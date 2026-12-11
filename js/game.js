const V=THREE.Vector3,$=i=>document.getElementById(i),hex=c=>'#'+c.toString(16).padStart(6,'0'),rf=Math.random;
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance',stencil:false,depth:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.setSize(innerWidth,innerHeight);R.outputEncoding=THREE.sRGBEncoding;
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.xr.enabled=true;R.xr.setReferenceSpaceType('local-floor');if(R.xr.setFramebufferScaleFactor)R.xr.setFramebufferScaleFactor(1);
document.body.appendChild(R.domElement);const cv=R.domElement;
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.05,300),rig=new THREE.Group();
rig.add(cam);S.add(rig);cam.position.y=1.6;cam.rotation.order='YXZ';
const hemi=new THREE.HemisphereLight(0xffffff,0x445544,.9),sun=new THREE.DirectionalLight(0xffffff,.8);S.add(hemi);
sun.position.set(14,26,8);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:70});S.add(sun);
const T1=new V(),T2=new V(),v=new V(),M2=c=>new THREE.MeshStandardMaterial({color:c,roughness:.9});
const headWorld=()=>{rig.updateMatrixWorld(true);return cam.getWorldPosition(new V())};
/* ---------- текстуры ---------- */
function ctex(w,h,fn,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||1);t.anisotropy=4;t.encoding=THREE.sRGBEncoding;return t}
function noise(x,w,h,col,n,a){x.fillStyle=hex(col);x.fillRect(0,0,w,h);for(let i=0;i<n;i++){x.fillStyle='rgba('+(rf()<.5?'0,0,0':'255,255,255')+','+rf()*a+')';const s=1+rf()*3;x.fillRect(rf()*w,rf()*h,s,s)}}
function surf(k,col){return ctex(128,128,(x,w,h)=>{noise(x,w,h,col,900,.25);x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;
 if(k==='brick'){for(let r=0;r<8;r++){const y=r*16;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();for(let c=(r%2)*16;c<w;c+=32){x.beginPath();x.moveTo(c,y);x.lineTo(c,y+16);x.stroke()}}}
 else if(k==='plank'||k==='bark'){for(let c=0;c<w;c+=k==='bark'?11:21){x.beginPath();x.moveTo(c,0);x.lineTo(c+(k==='bark'?rf()*6-3:0),h);x.stroke()}}
 else{for(let r=0;r<4;r++){const y=r*32;x.beginPath();x.moveTo(0,y);x.lineTo(w,y);x.stroke();for(let c=(r%2)*28;c<w;c+=56){x.beginPath();x.moveTo(c,y);x.lineTo(c,y+32);x.stroke()}}}},2,2)}
const groundTex=L=>ctex(256,256,(x,w,h)=>{noise(x,w,h,L.g,2500,.3);
 if(L.k==='lava'){x.strokeStyle='#ff6a1a';x.lineWidth=2;for(let i=0;i<14;i++){x.beginPath();let a=rf()*w,b=rf()*h;x.moveTo(a,b);for(let j=0;j<4;j++){a+=rf()*50-25;b+=rf()*50-25;x.lineTo(a,b)}x.stroke()}}
 else if(L.k==='asphalt'){x.strokeStyle='rgba(255,255,255,.35)';x.setLineDash([24,18]);x.lineWidth=4;x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke()}
 else for(let i=0;i<260;i++){x.strokeStyle='rgba('+(rf()<.5?'20,60,20':'120,200,90')+',.35)';x.beginPath();const a=rf()*w,b=rf()*h;x.moveTo(a,b);x.lineTo(a+rf()*4-2,b-4-rf()*6);x.stroke()}},16,16);
const rotC={};const rotTex=c=>rotC[c]||(rotC[c]=ctex(64,64,(x,w,h)=>{noise(x,w,h,c,500,.3);for(let i=0;i<14;i++){x.fillStyle='rgba('+(rf()<.5?'30,45,15':'60,20,25')+',.55)';x.beginPath();x.ellipse(rf()*w,rf()*h,3+rf()*9,2+rf()*6,rf()*3,0,6.3);x.fill()}for(let i=0;i<5;i++){x.fillStyle='#120c0a';x.beginPath();x.arc(rf()*w,rf()*h,2+rf()*2,0,6.3);x.fill()}}));
/* ---------- локации ---------- */
const LOC=[
{n:'Ферма',sky:[0x4aa8ff,0xe6f4ff],fog:0xcfe6f8,fd:[28,85],g:0x5aa33c,k:'grass',bx:[0xb5543a,0xd9b26f,0x9b7653],bk:'plank',d:'hay',dn:10,sun:1},
{n:'Кладбище',sky:[0x0a0e20,0x3a2f4f],fog:0x1b1830,fd:[10,45],g:0x39432f,k:'grass',bx:[0x6b6f78,0x555a63,0x7c7f86],bk:'stone',d:'tomb',dn:14,sun:.35},
{n:'Город',sky:[0x2b3a67,0xf0a56b],fog:0x6b5a6b,fd:[20,70],g:0x3b3d44,k:'asphalt',bx:[0x8a6f5b,0x5d6b7a,0x7a5a6a,0x4f5d4a],bk:'brick',d:'lamp',dn:8,sun:.6},
{n:'Лес',sky:[0x1d3b2b,0x8fc7a0],fog:0x28463a,fd:[14,55],g:0x2f6b2f,k:'grass',bx:[0x6b4a2a,0x58402a,0x7a5a36],bk:'bark',d:'tree',dn:12,sun:.55},
{n:'Вулкан',sky:[0x2a0a05,0xff6a2a],fog:0x4a1a0f,fd:[12,50],g:0x2a1c18,k:'lava',bx:[0x3a3030,0x5a3a30,0x2c2424],bk:'stone',d:'rock',dn:12,sun:.5}];
const sky=new THREE.Mesh(new THREE.SphereGeometry(120,24,12),new THREE.MeshBasicMaterial({side:THREE.BackSide,fog:false,depthWrite:false}));S.add(sky);
const paintSky=(a,b)=>{sky.material.map=ctex(2,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,hex(a));g.addColorStop(1,hex(b));x.fillStyle=g;x.fillRect(0,0,w,h)});sky.material.needsUpdate=true};
const solids=[];let W=new THREE.Group(),loc=0;S.add(W);
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mb=(c,k)=>new THREE.MeshStandardMaterial({map:surf(k,c),roughness:.85});
function box(x,z,w,h,d,mat,sol=true){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;W.add(m);if(sol)solids.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,top:h});return m}
function decor(L,r,mats){const hay=mb(0xd8b84a,'plank'),rock=mb(0x6b6f78,'stone'),leaf=M2(0x2f6b2f);
 for(let k=0;k<L.dn;k++){const x=(r()-.5)*36,z=(r()-.5)*36;if(Math.abs(x)<4&&z>9)continue;
  if(L.d==='hay')box(x,z,1.3,1,1.3,hay);
  else if(L.d==='tomb'){box(x,z,.9,1.2,.35,rock);const c=new THREE.Mesh(new THREE.BoxGeometry(.12,.5,.12),rock);c.position.set(x,1.45,z);c.castShadow=true;W.add(c)}
  else if(L.d==='lamp'){const p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.08,5,8),M2(0x222222));p.position.set(x,2.5,z);p.castShadow=true;W.add(p);const b=new THREE.Mesh(new THREE.SphereGeometry(.25,12,8),new THREE.MeshBasicMaterial({color:0xffe9a0}));b.position.set(x,5.1,z);W.add(b)}
  else if(L.d==='tree'){box(x,z,.7,4,.7,mats[0]);[[2,3,4.6],[1.4,2.4,6.2]].forEach(a=>{const c=new THREE.Mesh(new THREE.ConeGeometry(a[0],a[1],8),leaf);c.position.set(x,a[2],z);c.castShadow=true;W.add(c)})}
  else box(x,z,1.6,1.2+r()*1.8,1.6,rock)}}
function build(i){loc=i;const L=LOC[i],r=rng(i*977+13);S.remove(W);W=new THREE.Group();S.add(W);solids.length=0;
 S.fog=new THREE.Fog(L.fog,L.fd[0],L.fd[1]);paintSky(L.sky[0],L.sky[1]);sun.intensity=L.sun;hemi.intensity=.45+L.sun*.5;
 const gm=new THREE.MeshStandardMaterial({map:groundTex(L),roughness:1});if(L.k==='lava')gm.emissive=new THREE.Color(0x3a1000);
 const gnd=new THREE.Mesh(new THREE.PlaneGeometry(90,90),gm);gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;W.add(gnd);
 const mats=L.bx.map(c=>mb(c,L.bk));
 for(let k=0;k<14;k++){const w=1.6+r()*2.4,d=1.6+r()*2.4,h=.6+r()*3.6,x=(r()-.5)*34,z=(r()-.5)*34;if(Math.abs(x)<4&&z>9)continue;box(x,z,w,h,d,mats[k%mats.length])}
 [[0,-20.5,42,6,1],[0,20.5,42,6,1],[-20.5,0,1,6,42],[20.5,0,1,6,42]].forEach(a=>box(a[0],a[1],a[2],a[3],a[4],mats[0]));
 decor(L,r,mats);startRound();$('locsel').value=i}
function solid(p){if(p.y<.05)return true;const r=.08;for(const b of solids)if(p.x>b.x0-r&&p.x<b.x1+r&&p.z>b.z0-r&&p.z<b.z1+r&&p.y<b.top+r)return true;return false}
const blocked=(x,z)=>solids.some(b=>b.top>.1&&x>b.x0-.5&&x<b.x1+.5&&z>b.z0-.5&&z<b.z1+.5);
const side=(x,z,y)=>solids.some(b=>x>b.x0-.3&&x<b.x1+.3&&z>b.z0-.3&&z<b.z1+.3&&y<b.top-.1);
const floorAt=(x,z,y)=>{let f=0;for(const b of solids)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y>=b.top-.05&&b.top>f)f=b.top;return f};
/* ---------- модели ---------- */
function mkRooster(col){const g=new THREE.Group(),m=M2(col);
 const add=(geo,mat,x,y,z,rx)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);if(rx)o.rotation.x=rx;o.castShadow=true;g.add(o);return o};
 add(new THREE.SphereGeometry(.24,16,12),m,0,0,0).scale.set(1,.9,1.25);add(new THREE.SphereGeometry(.12,12,8),m,0,.26,-.2);
 add(new THREE.BoxGeometry(.04,.1,.14),M2(0xe02020),0,.4,-.2);add(new THREE.ConeGeometry(.04,.12,8),M2(0xffc21a),0,.25,-.34,-Math.PI/2);
 add(new THREE.SphereGeometry(.035,8,8),M2(0xe02020),0,.15,-.3);[-.06,.06].forEach(x=>add(new THREE.SphereGeometry(.025,6,6),M2(0x111111),x,.3,-.29));
 [[-.08,0x1f8a4c],[0,0x2a6fdb],[.08,0xe8a000]].forEach(([x,c],k)=>add(new THREE.BoxGeometry(.04,.32,.06),M2(c),x,.25,.3+k%2*.03,.5));
 [-.07,.07].forEach(x=>add(new THREE.CylinderGeometry(.02,.02,.2,6),M2(0xffc21a),x,-.2,0));return g}
const KT=[
{n:'Гнилой',c:0x7d9a52,pts:10,hp:2,sp:5.4,sz:1.15},{n:'Синюшный',c:0x4d8aa0,pts:25,hp:3,sp:5.7,sz:1.25},
{n:'Бурый',c:0x8e5e38,pts:50,hp:4,sp:6,sz:1.35},{n:'Фиолетовый',c:0x8a5aa6,pts:90,hp:5,sp:6.2,sz:1.45},
{n:'Чёрный',c:0x30382e,pts:150,hp:7,sp:6.4,sz:1.6},{n:'Бензопила',c:0xa8412e,pts:300,hp:9,sp:6.5,sz:1.7,saw:1}];
function mkKiller(ti,size=1){const T=KT[ti],g=new THREE.Group(),m=new THREE.MeshStandardMaterial({map:rotTex(T.c),roughness:.95}),dk=M2(0x140d0a),bone=M2(0xe8e2cc),fl2=M2(0x7a1015);
 const mk=(p,geo,mat,x,y,z,rx,ry,rz)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);if(rx||ry||rz)o.rotation.set(rx||0,ry||0,rz||0);o.castShadow=true;p.add(o);return o};
 const add=(...a)=>mk(g,...a);
 add(new THREE.SphereGeometry(.3,20,14),m,0,0,0).scale.set(1,.9,1.25);
 const head=add(new THREE.SphereGeometry(.16,16,12),m,0,.36,-.3);head.userData.head=1;
 for(let k=0;k<3;k++)add(new THREE.ConeGeometry(.04,.14,6),M2(0x5a1a1a),(k-1)*.05,.54,-.3,0,0,(k-1)*.35);
 add(new THREE.ConeGeometry(.05,.16,6),M2(0x8a7a2a),0,.33,-.5,-Math.PI/2);add(new THREE.ConeGeometry(.04,.1,6),M2(0x6a5a22),0,.28,-.46,-1.2);
 const em=new THREE.MeshStandardMaterial({color:0xfff2a0,emissive:0xffcc00,emissiveIntensity:.9});
 const eyes=[-1,1].map((s,i)=>{add(new THREE.SphereGeometry(.052,10,8),dk,s*.085,.4,-.42);const e=add(new THREE.SphereGeometry(.042,10,8),em,s*.085,.4,-.43);e.userData.eye=i;return e});
 for(let k=0;k<3;k++)add(new THREE.BoxGeometry(.66,.02,.05),bone,0,.12-k*.08,.05);
 for(let k=0;k<5;k++){const a=rf()*6.28,b=rf()*2-.6;add(new THREE.SphereGeometry(.05+rf()*.04,8,6),dk,Math.cos(a)*.28,b*.2,Math.sin(a)*.34)}
 add(new THREE.BoxGeometry(.05,.3,.04),dk,-.05,.2,.38,.6);add(new THREE.BoxGeometry(.05,.22,.04),M2(0x3a4a2a),.06,.18,.4,.45);
 const torn=ax=>{const t=new THREE.Group();t.visible=false;const b=mk(t,new THREE.CylinderGeometry(.028,.024,.14,6),bone,0,0,0);b.position[ax]=.07;if(ax==='z')b.rotation.x=Math.PI/2;const f=mk(t,new THREE.SphereGeometry(.055,8,6),fl2,0,0,0);f.scale.set(1,.55,1);if(ax==='z')f.rotation.x=Math.PI/2;return t};
 const limbs={},stump={},has={legL:1,legR:1,armL:1,armR:1};let sawTex=null;
 const limb=(nm,x,y,z,gc,ax,fn)=>{const lg=new THREE.Group();lg.position.set(x,y,z);const tn=torn(ax);lg.add(tn);lg.userData={limb:nm,gc,tn,ext:ax};fn(lg);g.add(lg);limbs[nm]=lg;const st=torn(ax);st.position.set(x,y,z);g.add(st);stump[nm]=st};
 [['legL',-1],['legR',1]].forEach(([nm,s])=>limb(nm,s*.1,-.17,0,new V(0,-.16,0),'y',lg=>{mk(lg,new THREE.CylinderGeometry(.03,.025,.32,6),M2(0x6b6a4a),0,-.16,0);mk(lg,new THREE.BoxGeometry(.08,.03,.1),M2(0x6b6a4a),0,-.32,-.03)}));
 if(T.saw){sawTex=ctex(32,8,(x,w,h)=>{x.fillStyle='#777';x.fillRect(0,0,w,h);x.fillStyle='#ddd';for(let i=0;i<w;i+=4)x.fillRect(i,0,2,h)},8,1);const tm=new THREE.MeshStandardMaterial({map:sawTex,metalness:.6,roughness:.4});
  [['armL',-1],['armR',1]].forEach(([nm,s])=>limb(nm,s*.38,.05,-.1,new V(0,0,-.5),'z',lg=>{mk(lg,new THREE.BoxGeometry(.1,.12,1.1),M2(0x555555),0,0,-.52);mk(lg,new THREE.BoxGeometry(.12,.14,1.12),tm,0,0,-.52);mk(lg,new THREE.BoxGeometry(.22,.22,.28),M2(0xd05a1a),0,0,0);lg.userData.sawTex=sawTex}))}
 else[['armL',-1],['armR',1]].forEach(([nm,s])=>limb(nm,s*.3,.12,-.05,new V(0,-.16,0),'y',lg=>{mk(lg,new THREE.BoxGeometry(.07,.32,.07),m,0,-.16,0);mk(lg,new THREE.ConeGeometry(.04,.1,5),bone,0,-.36,0,Math.PI)}));
 g.scale.setScalar(T.sz*size);g.userData={T,hp:size>1?Infinity:T.hp,eyes,ok:[1,1],has,limbs,stump,dir:new V(rf()-.5,0,rf()-.5).normalize(),wt:0,cd:0,hc:0,stun:0,flash:0,mat:m,sawTex,apocalypseBoss:size>1};return g}
function mkHandModel(side){const g=new THREE.Group(),skin=M2(0xe9b88f),knuckle=M2(0xd89c76),nail=M2(0xf8d8bd),band=M2(side<0?0x328dff:0xff663f);
 const oval=(parent,mat,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m};
 oval(g,skin,0,0,0,.053,.025,.065);oval(g,skin,-side*.025,-.009,.018,.032,.025,.042);
 const wrist=new THREE.Mesh(new THREE.CylinderGeometry(.031,.037,.065,12),skin);wrist.rotation.x=Math.PI/2;wrist.position.z=.077;wrist.castShadow=true;g.add(wrist);
 const cuff=new THREE.Mesh(new THREE.CylinderGeometry(.038,.038,.028,12),band);cuff.rotation.x=Math.PI/2;cuff.position.z=.105;cuff.castShadow=true;g.add(cuff);
 const segment=(parent,length,radius)=>{oval(parent,skin,0,0,-length/2,radius,radius,length/2+radius*.35);oval(parent,knuckle,0,.003,0,radius*1.03,radius*.85,radius);const next=new THREE.Group();next.position.z=-length;parent.add(next);return next};
 const fingers=[-.038,-.013,.013,.038].map((x,i)=>{const f=new THREE.Group();f.position.set(x,.001,-.046+Math.abs(x)*.23);f.rotation.y=-x*1.4;g.add(f);const index=side<0?3-i:i,length=[.04,.045,.041,.032][index],b=segment(f,length,.012),tip=segment(b,length*.65,.0105);segment(tip,length*.48,.009);oval(tip,nail,0,.008,-length*.28,.006,.0025,.009);f.userData={b,tip,index:index===0,spread:f.rotation.y};return f});
 const th=new THREE.Group();th.position.set(-side*.047,-.006,.012);th.rotation.y=side*.85;th.rotation.z=side*.28;g.add(th);const thumbTip=segment(th,.038,.016);segment(thumbTip,.029,.013);oval(thumbTip,nail,0,.011,-.018,.008,.003,.01);
 g.userData={fingers,th,thumbTip};return g}
const vis=o=>{while(o){if(!o.visible)return false;o=o.parent}return true};
const bl=[],dec=[],blg=new THREE.SphereGeometry(.018,6,4),blm=new THREE.MeshBasicMaterial({color:0x9a0f14}),dcg=new THREE.CircleGeometry(1,10),dcm=new THREE.MeshBasicMaterial({color:0x5e0a0e,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),bg=new THREE.CylinderGeometry(.02,.02,.14,5),bm=M2(0xe8e2cc);
function blood(p,n,sp){sp=sp||3;for(let k=0;k<n&&bl.length<170;k++){const d=new THREE.Mesh(blg,blm);d.position.copy(p);d.userData={v:new V((rf()-.5)*sp,rf()*sp*.9,(rf()-.5)*sp),life:2};S.add(d);bl.push(d)}}
function bones(p,n){for(let k=0;k<n;k++){const b=new THREE.Mesh(bg,bm);b.position.copy(p);b.scale.y=.6+rf()*1.2;b.userData={v:new V((rf()-.5)*5,3+rf()*3,(rf()-.5)*5),w:new V(rf()*12,rf()*12,rf()*12),life:6};S.add(b);deb.push(b)}}
function bloodStep(dt){for(let i=bl.length-1;i>=0;i--){const d=bl[i],u=d.userData;u.v.y-=9.8*dt;d.position.addScaledVector(u.v,dt);
  if(d.position.y<.03){const q=new THREE.Mesh(dcg,dcm);q.rotation.x=-Math.PI/2;q.position.set(d.position.x,.015+rf()*.004,d.position.z);q.scale.setScalar(.04+rf()*.14);q.userData.life=30;S.add(q);dec.push(q);if(dec.length>90)S.remove(dec.shift());S.remove(d);bl.splice(i,1)}
  else if((u.life-=dt)<0){S.remove(d);bl.splice(i,1)}}
 for(let i=dec.length-1;i>=0;i--)if((dec[i].userData.life-=dt)<0){S.remove(dec[i]);dec.splice(i,1)}}
/* ---------- состояние игры ---------- */
const K=[],deb=[],pg=new THREE.BoxGeometry(.05,.01,.1),pm=M2(0xffffff);
const coarse=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0,desktop=!coarse;
const keys=Object.create(null),touchLook=coarse;let score=0,lives=5,inv=0,dead=0,flash=0,msgT=0,msgS='',spawnT=0,nextAt=400,flat=false,yaw=0,pitch=0,mp=false,room=null,myPeer=null,others=[],seq=0,iAmIt=false,noIt=0,cool=0,lastSend=0,myMask=0,limbT=0,isHost=true,paused=false,xrTurn=0;
let best=0,audio=null;
try{best=Number(localStorage.getItem('rooster-tag-best')||0)||0}catch(e){}
const msg=s=>{msgS=s;msgT=2.2;const el=$('msg');if(el)el.textContent=s},playing=()=>flat||R.xr.isPresenting;
function saveBest(){if(score<=best)return;best=score;try{localStorage.setItem('rooster-tag-best',String(best))}catch(e){}}
function unlockAudio(){if(audio){if(audio.state==='suspended')audio.resume();return}try{audio=new(window.AudioContext||window.webkitAudioContext)()}catch(e){audio=null}}
function sfx(kind){if(!audio)return;const now=audio.currentTime,tab={hit:[150,.045,'square'],eye:[420,.08,'triangle'],kill:[90,.16,'sawtooth'],hurt:[70,.18,'sawtooth'],jump:[240,.06,'sine'],next:[520,.15,'triangle'],boom:[65,.7,'sawtooth']}[kind]||[220,.04,'sine'];try{const o=audio.createOscillator(),g=audio.createGain();o.type=tab[2];o.frequency.setValueAtTime(tab[0],now);o.frequency.exponentialRampToValueAtTime(Math.max(35,tab[0]*.55),now+tab[1]);g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(kind==='boom'?.14:.07,now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+tab[1]);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+tab[1]+.02)}catch(e){}}
let apocalypseUntil=0,apocalypseReadyAt=0,apocalypseId=null,apocalypseBossPeer='',apocalypseSeen=new Set();
function explodeMap(origin){
 const pieces=[];W.traverse(o=>{if(o.isMesh&&o.geometry.type!=='PlaneGeometry')pieces.push(o)});
 for(const source of pieces){if(!source.parent)continue;source.updateWorldMatrix(true,false);
  const debrisPiece=source.clone();source.getWorldPosition(debrisPiece.position);source.getWorldQuaternion(debrisPiece.quaternion);source.getWorldScale(debrisPiece.scale);
  W.remove(source);debrisPiece.visible=true;debrisPiece.frustumCulled=false;
  const direction=debrisPiece.position.clone().sub(origin);if(direction.lengthSq()<.01)direction.set(rf()-.5,rf()*.7+.4,rf()-.5);direction.normalize();
  debrisPiece.userData={v:direction.multiplyScalar(4+rf()*9).add(new V(0,2+rf()*5,0)),w:new V((rf()-.5)*14,(rf()-.5)*14,(rf()-.5)*14),life:3.5+rf()*3};S.add(debrisPiece);deb.push(debrisPiece);
 }
 solids.length=0;
 const ring=new THREE.Mesh(new THREE.SphereGeometry(1,20,12),new THREE.MeshBasicMaterial({color:0xffa629,transparent:true,opacity:.78,wireframe:true,depthWrite:false}));
  ring.position.copy(origin);ring.scale.setScalar(.65);ring.userData={wave:1,v:new V(),w:new V(),life:1.1};S.add(ring);deb.push(ring);
}
function launchApocalypse(id,killer,position){
 if(!id||apocalypseSeen.has(id))return false;apocalypseSeen.add(id);if(apocalypseSeen.size>32)apocalypseSeen.delete(apocalypseSeen.values().next().value);
 apocalypseId=id;apocalypseBossPeer=killer||'';apocalypseUntil=performance.now()+8500;
 const origin=Array.isArray(position)&&position.length===3&&position.every(Number.isFinite)?new V(...position):headWorld();
 explodeMap(origin);K.forEach(g=>S.remove(g));K.length=0;
 const suicide=!room||!room.isConnected()||killer===myPeer;
 const boss=mkKiller(5,5);boss.position.set(Math.max(-17,Math.min(17,origin.x+3)),boss.scale.y*.5,Math.max(-17,Math.min(17,origin.z-4)));S.add(boss);K.push(boss);
 iAmIt=suicide;inv=0;if(suicide){lives=0;dead=8.5;saveBest()}
 sfx('boom');msg(suicide?'САМОУНИЧТОЖЕНИЕ! Карта взорвана — гигантский киллер!':'ГИГАНТСКИЙ КИЛЛЕР! Беги!');
 for(const h of xr){h.gr=null;h.touch=false}handMotion.reset();
 return true;
}
function triggerApocalypse(){
 const now=performance.now();if(!playing()||paused||dead>0||apocalypseUntil>now||apocalypseReadyAt>now)return;
 const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),origin=headWorld();
 apocalypseReadyAt=now+25000;launchApocalypse(id,myPeer||'',origin.toArray());
 if(room&&room.isConnected())room.presence({apoc:id,apocAt:origin.toArray(),killer:myPeer||'',big:1});
}
function finishApocalypse(){
 if(!apocalypseUntil)return;const lastApocalypse=apocalypseId;apocalypseUntil=0;apocalypseId=null;apocalypseBossPeer='';
 if(room&&room.isConnected()&&lastApocalypse)room.presence({apoc:null,apocAt:null,killer:null,big:null});
 build(loc);score=Math.floor(score*.8);nextAt=Math.ceil((score+1)/400)*400;msg('Арена восстановлена. Держи лапы наготове!')
}
function spawnK(ti){const g=mkKiller(ti),sz=KT[ti].sz,head=headWorld(),px=head.x,pz=head.z;let x=0,z=17;
 for(let t=0;t<14;t++){const a=rf()*6.283;x=Math.cos(a)*17;z=Math.sin(a)*17;if(Math.hypot(x-px,z-pz)>11&&!blocked(x,z))break}
 g.position.set(x,.5*sz,z);S.add(g);K.push(g)}
function startRound(){dec.forEach(d=>S.remove(d));dec.length=0;bl.forEach(d=>S.remove(d));bl.length=0;for(let i=deb.length-1;i>=0;i--){S.remove(deb[i]);deb.splice(i,1)}for(const h of xr.concat(fl)){if(h.held){h.c.remove(h.held.lg);h.held=null}h.gr=null;h.has=false;h.touch=false}handMotion.reset();K.forEach(g=>S.remove(g));K.length=0;lives=5;inv=2;dead=0;rig.position.set(0,0,14);v.set(0,0,0);for(let i=0;i<3;i++)spawnK(0)}
function puff(p,n){for(let k=0;k<n;k++){const f=new THREE.Mesh(pg,pm);f.position.copy(p);f.userData={v:new V((rf()-.5)*4,1+rf()*3,(rf()-.5)*4),w:new V(rf()*8,rf()*8,0),life:1.2};S.add(f);deb.push(f)}}
function shard(c,sc,life){const d=c.clone();c.getWorldPosition(d.position);c.getWorldQuaternion(d.quaternion);d.scale.multiplyScalar(sc);d.visible=true;d.userData={v:new V((rf()-.5)*5,3+rf()*3,(rf()-.5)*5),w:new V(rf()*12,rf()*12,rf()*12),life};S.add(d);deb.push(d)}
function debStep(dt){if(myMask&&performance.now()-limbT>15000)myMask=0;
 for(let i=deb.length-1;i>=0;i--){const d=deb[i],u=d.userData;if(u.wave){const t=1-u.life/1.1;d.scale.setScalar(.65+t*36);d.material.opacity=Math.max(0,.78*(1-t));u.life-=dt}else{u.v.y-=9.8*dt;d.position.addScaledVector(u.v,dt);if(d.position.y<.05){d.position.y=.05;u.v.y*=-.4;u.v.x*=.8;u.v.z*=.8}}
  d.rotation.x+=u.w.x*dt;d.rotation.y+=u.w.y*dt;if((u.life-=u.wave?0:dt)<=0){S.remove(d);if(u.wave)d.material.dispose();deb.splice(i,1)}}}
function buzz(h){try{const g=h.c.userData.gp,a=g&&g.hapticActuators&&g.hapticActuators[0];if(a)a.pulse(.6,50)}catch(e){}}
const buzzAll=()=>xr.forEach(buzz);
function killK(g){const u=g.userData;if(u.apocalypseBoss)return;score+=u.T.pts;saveBest();sfx('kill');msg('+'+u.T.pts+' '+u.T.n);g.updateMatrixWorld(true);g.traverse(c=>{if(c.isMesh&&vis(c))shard(c,g.scale.x,3.5)});blood(g.position,45,5);bones(g.position,6);puff(g.position,8);S.remove(g);const i=K.indexOf(g);if(i>=0)K.splice(i,1)}
function hitK(g,n){const u=g.userData;u.hp-=n;u.flash=.15;u.stun=.25;u.hc=.4;sfx('hit');buzzAll();blood(g.position,10,3);
  const head=headWorld();T1.set(g.position.x-head.x,0,g.position.z-head.z).normalize();g.position.addScaledVector(T1,.7);if(u.hp<=0)killK(g)}
function popEye(g,i){const u=g.userData;if(!u.ok[i])return;u.ok[i]=0;g.updateMatrixWorld(true);u.eyes[i].getWorldPosition(T2);blood(T2,12,2.5);shard(u.eyes[i],g.scale.x,4);u.eyes[i].visible=false;u.stun=.9;score+=15;saveBest();sfx('eye');msg(u.ok[0]+u.ok[1]?'Глаз! +15':'Оба глаза! +15 — он слепой');buzzAll()}
const LN={legL:'левую лапу',legR:'правую лапу',armL:'левую руку',armR:'правую руку'};
function rip(g,nm,h){const u=g.userData,lg=u.limbs[nm];if(!u.has[nm])return;u.has[nm]=0;g.updateMatrixWorld(true);lg.getWorldPosition(T2);blood(T2,30,4.5);u.stump[nm].visible=true;lg.userData.tn.visible=true;
 const sawL=!!(u.T.saw&&nm[0]==='a');
 if(h){h.c.attach(lg);lg.position.set(0,0,-.02);lg.rotation.set(lg.userData.ext==='z'?0:Math.PI/2,0,0);lg.scale.multiplyScalar(.85);h.held={lg,nm,saw:sawL}}
 else{S.attach(lg);lg.userData.v=new V((rf()-.5)*5,3+rf()*3,(rf()-.5)*5);lg.userData.w=new V(rf()*9,rf()*9,rf()*9);lg.userData.life=9;deb.push(lg)}
 u.hp-=2;u.stun=1;score+=20;msg('Оторвал '+(sawL?'бензопилу':LN[nm])+'! +20');buzzAll();if(u.hp<=0)killK(g)}
function hurt(g){if(inv>0||dead>0)return;lives--;inv=1.4;flash=.45;sfx('hurt');const head=headWorld();T1.set(head.x-g.position.x,0,head.z-g.position.z).normalize();v.set(T1.x*6,3.5,T1.z*6);buzzAll();msg('Ай! −1 ♥');
  if(lives<=0){lives=0;dead=apocalypseUntil>performance.now()?Math.max(.1,(apocalypseUntil-performance.now())/1000):3;saveBest();score=Math.floor(score*.8)}}
function kStep(g,dt,px,pz){const u=g.userData,T=u.T;u.cd-=dt;u.stun-=dt;u.flash-=dt;u.hc-=dt;u.mat.emissive.setHex(u.flash>0?0x771111:0);if(u.sawTex&&(u.has.armL||u.has.armR))u.sawTex.offset.x+=dt*6;
 const dx=px-g.position.x,dz=pz-g.position.z,d=Math.hypot(dx,dz)||.01,n=u.ok[0]+u.ok[1],vis=n===2?13:n===1?6.5:0,see=d<vis||d<2.6;
 if(u.stun<=0){if(see)u.dir.set(dx/d,0,dz/d);else{u.wt-=dt;if(u.wt<=0){u.wt=1.2+rf()*1.5;u.dir.set(rf()-.5,0,rf()-.5).normalize()}}
  const sp=T.sp*(n===0?.7:1)*(see?1:.45)*[.35,.7,1][u.has.legL+u.has.legR],nx=g.position.x+u.dir.x*sp*dt,nz=g.position.z+u.dir.z*sp*dt;
  if(!blocked(nx,nz)){g.position.x=Math.max(-19,Math.min(19,nx));g.position.z=Math.max(-19,Math.min(19,nz))}else u.dir.set(-u.dir.z,0,u.dir.x);
  g.rotation.y=Math.atan2(-u.dir.x,-u.dir.z)}
 g.position.y=.5*g.scale.y+Math.abs(Math.sin(performance.now()/110+g.id))*.1*g.scale.y;
 const reach=u.apocalypseBoss?Math.max(2.4,g.scale.y*.75):(T.saw&&(u.has.armL||u.has.armR)?2:.55*T.sz+.35);
 if(d<reach&&rig.position.y<1.3&&u.cd<=0&&u.stun<=0){u.cd=u.apocalypseBoss?.65:1;hurt(g)}}
function combat(dt){const hs=R.xr.isPresenting?xr:fl,head=headWorld(),px=head.x,pz=head.z,sp=v.length();
 for(const h of hs){if(!h.c.visible)continue;
  if(R.xr.isPresenting){
   if(!h.grip){if(h.held){const lg=h.held.lg,u=lg.userData;S.attach(lg);u.v=new V().copy(h.w).sub(h.wp).divideScalar(dt).clampLength(0,12);u.w=new V(rf()*10,rf()*10,rf()*10);u.life=10;deb.push(lg);h.held=null}h.gr=null}
   else if(!h.held){
    if(!h.gr){outer:for(const k of K)for(const nm in k.userData.limbs){if(!k.userData.has[nm])continue;const lg=k.userData.limbs[nm];lg.localToWorld(T2.copy(lg.userData.gc));
      if(T2.distanceTo(h.w)<.3*k.userData.T.sz+.12){lg.getWorldPosition(T2);h.gr={k,nm,d0:T2.distanceTo(h.w)};buzz(h);break outer}}}
    else{const k=h.gr.k,nm=h.gr.nm;if(!K.includes(k)||!k.userData.has[nm])h.gr=null;else{k.userData.limbs[nm].getWorldPosition(T2);if(T2.distanceTo(h.w)-h.gr.d0>.32){h.gr=null;rip(k,nm,h)}}}}
   if(h.held&&h.held.lg.userData.sawTex)h.held.lg.userData.sawTex.offset.x+=dt*10}}
 for(const g of K.slice()){const u=g.userData,T=u.T;if(u.apocalypseBoss)continue;
  for(const h of hs){if(!h.c.visible)continue;
   for(let i=0;i<2;i++)if(u.ok[i]){u.eyes[i].getWorldPosition(T2);if(T2.distanceTo(h.w)<.2*T.sz)popEye(g,i)}
   if(u.hp>0&&u.hc<=0&&h.w.distanceTo(g.position)<.55*T.sz+.1+(h.held?.45:0)&&h.w.distanceTo(h.wp)/dt>2.4)hitK(g,h.held?(h.held.saw?3:2):1)}
  if(u.hp>0&&u.hc<=0&&sp>5.5&&Math.hypot(px-g.position.x,pz-g.position.z)<.5*T.sz+.7&&rig.position.y<2)hitK(g,1)}
 for(const h of hs)h.wp.copy(h.w)}
const rc=new THREE.Raycaster();
function tapAtk(cx,cy){if(dead>0)return false;rc.setFromCamera({x:cx/innerWidth*2-1,y:-(cy/innerHeight)*2+1},cam);const hit=rc.intersectObjects(K,true).find(h=>vis(h.object));if(!hit||hit.distance>4)return false;
 let o=hit.object,lb=null;while(o&&!o.userData.T){if(o.userData.limb&&!lb)lb=o;o=o.parent}if(!o)return false;const u=o.userData;
 if(lb&&u.has[lb.userData.limb]){rip(o,lb.userData.limb,null);return true}
 if(hit.object.userData.head||hit.object.userData.eye!==undefined){const i=u.ok[0]?0:u.ok[1]?1:-1;if(i>=0)popEye(o,i);else hitK(o,1)}else hitK(o,1);return true}
/* ---------- руки и физика ---------- */
const ball=()=>new THREE.Mesh(new THREE.SphereGeometry(.07,14,10),M2(0xff7a1a));
function setModel(h,side){if(h.mod)h.c.remove(h.mod);h.side=side;const m=mkHandModel(side);m.position.set(0,-.01,-.02);h.c.add(m);h.mod=m;h.hm=m.userData}
const mkHand=(c,side)=>{const h={c,prev:new V(),d:new V(),vel:new V(),w:new V(),wp:new V(),touch:false,has:false,grip:false,sq:false,held:null,gr:null,b4:0,b5:0,mod:null,hm:null,side};setModel(h,side);return h};
const handMotion=new HandLocomotion.Hands();
const xr=[0,1].map(i=>{const track=R.xr.getControllerGrip(i),c=new THREE.Group();rig.add(track,c);c.visible=false;const h=mkHand(c,i?1:-1);h.track=track;
 track.addEventListener('squeezestart',()=>h.sq=true);track.addEventListener('squeezeend',()=>h.sq=false);
 track.addEventListener('connected',e=>{c.userData.gp=e.data.gamepad;const sd=e.data.handedness==='left'?-1:1;if(sd!==h.side)setModel(h,sd);handMotion.reset()});
 track.addEventListener('disconnected',()=>{c.userData.gp=null;h.sq=h.grip=false;c.visible=false;handMotion.reset()});return h});
const fl=[0,1].map(i=>{const c=new THREE.Group();c.userData={};rig.add(c);return mkHand(c,i?1:-1)});
const pc=document.createElement('canvas');pc.width=1024;pc.height=576;
{const x=pc.getContext('2d');x.fillStyle='rgba(10,15,35,.9)';x.fillRect(0,0,1024,576);x.fillStyle='#ffd23f';x.font='bold 54px system-ui,sans-serif';x.fillText('УПРАВЛЕНИЕ · QUEST 3S',40,80);x.fillStyle='#fff';x.font='35px system-ui,sans-serif';
 ['Двигайся: отталкивайся руками от пола и стен','Хват (боковая кнопка): схвати лапу или руку врага,','потяни от него — оторвёшь. Отпусти хват — бросок','Удар: быстро ударь рукой. Коснись глаза — выколешь','A / X — следующая локация','B / Y — показать или спрятать эту панель'].forEach((t,i)=>x.fillText(t,40,150+i*62))}
const ptex=new THREE.CanvasTexture(pc);ptex.encoding=THREE.sRGBEncoding;
const panel=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.9),new THREE.MeshBasicMaterial({map:ptex,transparent:true,fog:false}));panel.position.set(0,1.7,12.4);panel.visible=false;S.add(panel);
function togglePanel(){if(panel.visible){panel.visible=false;return}const hd=headWorld();cam.getWorldDirection(T1);panel.position.copy(hd).addScaledVector(T1,1.2);panel.lookAt(hd);panel.visible=true}
function animHands(dt){const vr=R.xr.isPresenting;
  for(const h of vr?xr:fl){let tr,gr;
   if(vr)h.c.visible=h.track.visible;
  if(vr){const gp=h.c.userData.gp,b=gp&&gp.buttons;tr=b&&b[0]?b[0].value:0;gr=b&&b[1]?b[1].value:(h.sq?1:0);h.grip=gr>.6||h.sq;
    const b4=b&&b[4]&&b[4].pressed?1:0,b5=b&&b[5]&&b[5].pressed?1:0;if(b4&&!h.b4){if(gr>.8)triggerApocalypse();else nextLoc()}if(b5&&!h.b5){if(gr>.8)triggerApocalypse();else togglePanel()}h.b4=b4;h.b5=b5}
  else{gr=ptr[h===fl[0]?0:1].d?1:.15;tr=gr}
   const blend=1-Math.exp(-20*dt);h.hm.fingers.forEach(f=>{const curl=f.userData.index?Math.max(tr,gr*.8):gr;f.rotation.x+=(-curl*1.35-f.rotation.x)*blend;f.userData.b.rotation.x+=(-curl*1.5-f.userData.b.rotation.x)*blend;f.userData.tip.rotation.x+=(-curl*.95-f.userData.tip.rotation.x)*blend;f.rotation.y=f.userData.spread*(1-gr*.7)});h.hm.th.rotation.x+=(-gr*.8-h.hm.th.rotation.x)*blend;h.hm.th.rotation.y+=(h.side*(.85-gr*.55)-h.hm.th.rotation.y)*blend;h.hm.thumbTip.rotation.x+=(-gr*.9-h.hm.thumbTip.rotation.x)*blend}}
const ptr=[0,1].map(i=>({d:0,ax:0,ay:0,id:null,lx:0,ly:0,r:i?.35:-.35,f:.6}));let look=null;
function flatHands(dt){const sy=Math.sin(yaw),cy=Math.cos(yaw);cam.rotation.set(pitch,yaw,0);
 ptr.forEach((p,i)=>{if(p.d){p.r=Math.max(-1,Math.min(1,p.r+p.ax*.004));p.f=Math.max(-.4,Math.min(1,p.f-p.ay*.004))}else{const k=Math.min(1,8*dt);p.r+=((i?.35:-.35)-p.r)*k;p.f+=(.6-p.f)*k}
  p.ax=p.ay=0;fl[i].c.position.set(cy*p.r-sy*p.f,p.d?.02:.7,-sy*p.r-cy*p.f)})}
function vrPhysics(dt){
  const P=rig.position,before=P.clone(),rh=xr.find(h=>h.side>0),gp=rh&&rh.c.userData.gp,axes=gp&&gp.axes||[],turn=axes.length>2?axes[2]:axes[0]||0;
 if(Math.abs(turn)>.72&&xrTurn<=0){const pivot=headWorld();rig.rotation.y+=turn>0?-Math.PI/4:Math.PI/4;P.add(pivot.sub(headWorld()));handMotion.reset();xrTurn=.35}
  before.copy(P);
  xrTurn-=dt;rig.updateMatrixWorld(true);
  const samples=[];
  xr.forEach((h,id)=>{h.c.visible=h.track.visible;if(!h.c.visible){h.has=false;h.touch=false;return}h.c.quaternion.copy(h.track.quaternion);samples.push({id,position:h.track.getWorldPosition(new V())})});
  const movement=handMotion.step(samples,solids,dt);P.add(movement.correction);
  if(movement.touching)v.set(0,0,0);
  else{if(movement.launch&&samples.length)v.copy(movement.launch);v.y-=9.8*dt;v.x*=Math.exp(-.3*dt);v.z*=Math.exp(-.3*dt);P.addScaledVector(v,dt)}
  const eyeOffset=cam.position.clone().applyQuaternion(rig.quaternion),bodyOffset=new V(0,.8,0);
  const desired=P.clone().add(bodyOffset),body=HandLocomotion.moveSphere(before.clone().add(bodyOffset),desired,solids,.24);
  P.add(body.point.sub(desired));
  const fy=floorAt(P.x+eyeOffset.x,P.z+eyeOffset.z,before.y);
  if(P.y<fy){P.y=fy;v.y=Math.max(0,v.y);v.x*=Math.exp(-8*dt);v.z*=Math.exp(-8*dt)}
  P.x=Math.max(-19.5-eyeOffset.x,Math.min(19.5-eyeOffset.x,P.x));P.z=Math.max(-19.5-eyeOffset.z,Math.min(19.5-eyeOffset.z,P.z));
  rig.updateMatrixWorld(true);
  for(const contact of movement.results){const h=xr[contact.id];if(contact.normal&&!h.touch)buzz(h);h.touch=!!contact.normal;
    if(h.touch)h.w.copy(contact.point);else h.track.getWorldPosition(h.w);
    h.c.position.copy(rig.worldToLocal(h.w.clone()));if(!h.has){h.wp.copy(h.w);h.has=true}}
  handMotion.record(P.clone().sub(before),dt);
}
function physics(dt){if(R.xr.isPresenting){vrPhysics(dt);return}const hs=fl,P=rig.position,lastY=P.y,lx=P.x,lz=P.z;let any=false;
  if(flat&&desktop){
    let fx=0,fz=0;if(keys.KeyW||keys.ArrowUp)fz-=1;if(keys.KeyS||keys.ArrowDown)fz+=1;if(keys.KeyA||keys.ArrowLeft)fx-=1;if(keys.KeyD||keys.ArrowRight)fx+=1;const len=Math.hypot(fx,fz)||1,sp=4.6;
    if(fx||fz){const sy=Math.sin(yaw),cy=Math.cos(yaw);P.x+=(fx/len*cy-fz/len*sy)*sp*dt;P.z+=(-fx/len*sy-fz/len*cy)*sp*dt}
    if((keys.Space||keys.Numpad0)&&P.y<=.04){v.y=5.2;sfx('jump');keys.Space=false;keys.Numpad0=false}
  }
  for(const h of hs){const c=h.c;if(!c.visible){h.has=false;h.touch=false;continue}
  if(!h.has){h.prev.copy(c.position);h.has=true;h.touch=false}
  h.d.copy(c.position).sub(h.prev);h.w.copy(P).add(c.position);
  if(solid(h.w)){if(h.touch){P.sub(h.d);h.vel.lerp(T2.copy(h.d).divideScalar(dt),.5)}else buzz(h);h.touch=true;any=true}
  else{if(h.touch){v.copy(h.vel).multiplyScalar(-1.25);if(v.length()>9)v.setLength(9);if(flat)v.y=Math.min(6,2.5+v.length()*.35)}h.touch=false;h.vel.multiplyScalar(.8)}
  h.prev.copy(c.position)}
 if(any)v.set(0,0,0);else{v.y-=9.8*dt;v.x*=1-.25*dt;v.z*=1-.25*dt;P.addScaledVector(v,dt)}
 const cx=cam.position;if(side(P.x+cx.x,lz+cx.z,P.y+.3)){P.x=lx;v.x=0}if(side(P.x+cx.x,P.z+cx.z,P.y+.3)){P.z=lz;v.z=0}
 const fy=floorAt(P.x+cx.x,P.z+cx.z,lastY);if(P.y<fy){P.y=fy;if(v.y<0)v.y=0;v.x*=.8;v.z*=.8}
  P.x=Math.max(-19.5,Math.min(19.5,P.x));P.z=Math.max(-19.5,Math.min(19.5,P.z))}
cv.style.touchAction='none';
cv.addEventListener('pointerdown',e=>{if(!flat)return;unlockAudio();if(desktop&&e.pointerType==='mouse'){if(document.pointerLockElement!==cv&&cv.requestPointerLock)cv.requestPointerLock();if(e.button===0){tapAtk(.5*innerWidth,.5*innerHeight);return}}cv.setPointerCapture(e.pointerId);
 if(e.clientY<innerHeight*.38)look={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),m:0};
 else{if(tapAtk(e.clientX,e.clientY))return;const p=ptr[e.clientX<innerWidth/2?0:1];if(!p.d){p.d=1;p.id=e.pointerId;p.lx=e.clientX;p.ly=e.clientY}}});
cv.addEventListener('pointermove',e=>{if(desktop&&document.pointerLockElement===cv){yaw-=e.movementX*.0025;pitch=Math.max(-1.2,Math.min(1.2,pitch-e.movementY*.0025))}else if(look&&e.pointerId===look.id){const dx=e.clientX-look.x,dy=e.clientY-look.y;look.m+=Math.abs(dx)+Math.abs(dy);look.x=e.clientX;look.y=e.clientY;yaw-=dx*.005;pitch=Math.max(-1.2,Math.min(1.2,pitch-dy*.005))}
 for(const p of ptr)if(p.d&&p.id===e.pointerId){p.ax+=e.clientX-p.lx;p.ay+=e.clientY-p.ly;p.lx=e.clientX;p.ly=e.clientY}});
const pu=e=>{if(look&&e.pointerId===look.id){if(look.m<12&&performance.now()-look.t<350)tapAtk(look.x,look.y);look=null}for(const p of ptr)if(p.id===e.pointerId){p.d=0;p.id=null}};
cv.addEventListener('pointerup',pu);cv.addEventListener('pointercancel',pu);
function nextLoc(){if(apocalypseUntil>performance.now()){msg('Арена взорвана — дождись, пока её соберут');return}if(mp&&!isHost){msg('Локацию выбирает хозяин комнаты');return}build((loc+1)%LOC.length);msg(LOC[loc].n)}
/* ---------- мультиплеер ---------- */
const LIMBS=[[10],[11],[7,8,9],[2]],avs={},avP={},eul=new THREE.Euler(0,0,0,'YXZ');let roomCount=-1;
function showLimbs(g,m){LIMBS.forEach((ids,b)=>ids.forEach(i=>{const c=g.children[i];if(c)c.visible=!(m>>b&1)}));g.userData.lm=m}
function tearOff(g,bit){g.updateMatrixWorld(true);LIMBS[bit].forEach(i=>{const c=g.children[i];if(c)shard(c,g.scale.x,7)});puff(g.getWorldPosition(T2).clone(),8);blood(T2,16,3);showLimbs(g,(g.userData.lm|0)|1<<bit)}
function loseLimb(n){const f=[0,1,2,3].filter(b=>!(myMask>>b&1));if(!f.length)return;const bit=f[rf()*f.length|0];myMask|=1<<bit;limbT=n;
 const t=mkRooster(0xb5532a);t.scale.setScalar(2.6);t.position.copy(headWorld());t.position.y-=.68;S.add(t);tearOff(t,bit);S.remove(t)}
function mkAv(){const a=mkRooster(0xb5532a);a.scale.setScalar(2.6);S.add(a);const h=side=>{const m=mkHandModel(side);S.add(m);return m};return{a,hl:h(-1),hr:h(1)}}
function net(n){if(!room)return;
  const all=room.peers().filter(q=>q.kind==='viewer');for(const q of all)if(q.isMe&&q.sameTab)myPeer=q.peer;
  others=all.filter(q=>!q.isMe&&q.presence&&q.presence.state==='playing'&&Array.isArray(q.presence.p)&&q.presence.p.length===3&&q.presence.p.every(Number.isFinite));mp=others.length>0;
  const connected=all.length;
  if(room.isConnected()&&connected!==roomCount){roomCount=connected;roomUi({state:connected>1?'online':'ready',text:connected>1?'Подключено · игроков: '+connected:'Комната открыта · ждём игроков'})}else if(!room.isConnected())roomCount=-1;
   isHost=room.isHost?room.isHost():all.some(q=>q.isMe&&q.host);
   for(const q of all){const o=q.presence;if(playing()&&o&&o.state==='playing'&&typeof o.apoc==='string'&&Array.isArray(o.apocAt))launchApocalypse(o.apoc,o.killer,o.apocAt)}
  if(n-lastSend>200&&!playing()){lastSend=n;room.presence({state:'lobby',host:isHost?1:0})}
  if(playing()){
   if(mp&&!isHost){const hq=others.find(q=>q.host);if(hq&&Number.isInteger(hq.presence.loc)&&LOC[hq.presence.loc]&&hq.presence.loc!==loc)build(hq.presence.loc)}
  for(const q of others){const o=q.presence;if(myPeer&&o.pass===myPeer&&o.ps&&avP[q.peer]!==o.ps){avP[q.peer]=o.ps;iAmIt=true;cool=n+3000;loseLimb(n);rig.position.set(0,0,14);v.set(0,0,0);msg('Тебя убили! Теперь ты киллер')}}
  if(!others.length)iAmIt=false;else{const any=iAmIt||others.some(q=>q.presence.it===1);if(any)noIt=n;else if(n-noIt>2500&&isHost){iAmIt=true;cool=n+2000;noIt=n}}
   const hd=headWorld(),hs=R.xr.isPresenting?xr:[];
  if(iAmIt&&n>cool)for(const q of others){const p=q.presence.p;let dx=hd.x-p[0],dy=hd.y-p[1],dz=hd.z-p[2],hit=dx*dx+dy*dy+dz*dz<.7;
   if(!hit)for(const h of hs)if(h.c.visible){dx=h.w.x-p[0];dy=h.w.y-(p[1]-.68);dz=h.w.z-p[2];if(dx*dx+dy*dy+dz*dz<.6)hit=true}
   if(hit){iAmIt=false;seq++;score+=100;msg('Убийство! +100');room.presence({it:0,pass:q.peer,ps:seq});break}}
   if(n-lastSend>50){lastSend=n;const r=x=>Math.round(x*100)/100;eul.setFromQuaternion(cam.getWorldQuaternion(new THREE.Quaternion()),'YXZ');const vh=hs.length&&xr[0].c.visible&&xr[1].c.visible;
    const hands=hs.slice().sort((a,b)=>a.side-b.side),hq=vh?hands.flatMap(h=>h.c.getWorldQuaternion(new THREE.Quaternion()).toArray().map(r)):null;
    room.presence({state:'playing',host:isHost?1:0,p:[r(hd.x),r(hd.y),r(hd.z)],y:r(eul.y),h:vh?hands.flatMap(h=>h.w.toArray().map(r)):null,hq,it:iAmIt?1:0,lm:myMask,sc:score,loc})}}
  const seen={};
  for(const q of others){const o=q.presence;if(o.state==='lobby')continue;const p=o.p;seen[q.peer]=1;const a=avs[q.peer]||(avs[q.peer]=mkAv());
  a.a.position.lerp(T1.set(p[0],p[1]-.68,p[2]),.35);a.a.rotation.y=Number.isFinite(o.y)?o.y:0;a.a.children[0].material.color.set(o.it===1?0xe02020:0xb5532a);
  {const lm=Number.isFinite(o.lm)?o.lm&15:0,nb=lm&~(a.lm|0);if(nb)for(let b=0;b<4;b++)if(nb>>b&1)tearOff(a.a,b);a.lm=lm;showLimbs(a.a,lm)}
   const h=o.h,ok=Array.isArray(h)&&h.length===6&&h.every(Number.isFinite);a.hl.visible=a.hr.visible=ok;if(ok){a.hl.position.set(h[0],h[1],h[2]);a.hr.position.set(h[3],h[4],h[5]);if(Array.isArray(o.hq)&&o.hq.length===8&&o.hq.every(Number.isFinite)){a.hl.quaternion.fromArray(o.hq).normalize();a.hr.quaternion.fromArray(o.hq,4).normalize()}}}
 for(const k in avs)if(!seen[k]){S.remove(avs[k].a,avs[k].hl,avs[k].hr);delete avs[k]}}
/* ---------- HUD ---------- */
const hc=document.createElement('canvas');hc.width=512;hc.height=256;const hx=hc.getContext('2d'),ht=new THREE.CanvasTexture(hc);
const hud=new THREE.Mesh(new THREE.PlaneGeometry(.5,.25),new THREE.MeshBasicMaterial({map:ht,transparent:true,depthTest:false,fog:false}));hud.position.set(0,-.33,-.9);hud.renderOrder=999;cam.add(hud);
function drawHud(){const w=512;hx.clearRect(0,0,w,256);hx.fillStyle=flash>0?'rgba(75,22,18,.92)':'rgba(8,13,16,.86)';hx.fillRect(0,0,w,256);hx.strokeStyle=flash>0?'#ff7045':'#455246';hx.lineWidth=2;hx.strokeRect(1,1,w-2,254);
  hx.textAlign='left';hx.fillStyle='#a8b8ae';hx.font='500 21px monospace';hx.fillText('SCORE',20,32);hx.fillStyle='#d6ff3f';hx.font='bold 61px monospace';hx.fillText(String(score).padStart(5,'0'),18,96);
  hx.fillStyle='#9aa8a7';hx.font='500 20px monospace';hx.textAlign='right';hx.fillText('ЖИЗНИ',w-20,31);hx.fillStyle='#ff7045';hx.font='bold 33px system-ui,sans-serif';hx.fillText(lives>0?'♥'.repeat(Math.min(lives,8)):'× 0',w-20,71);
  hx.textAlign='left';hx.fillStyle='#f3f4ed';hx.font='600 24px system-ui,sans-serif';hx.fillText(LOC[loc].n.toUpperCase()+'  /  '+K.length+' ВРАГОВ',20,133);
  hx.fillStyle='#72e1db';hx.font='500 20px monospace';hx.fillText('РЕКОРД  '+String(best).padStart(5,'0'),20,171);
  hx.fillStyle=apocalypseUntil>performance.now()?'#ffad73':msgT>0?'#d6ff3f':'#aab8b2';hx.font='500 20px system-ui,sans-serif';const status=apocalypseUntil>performance.now()?'☄ ГИГАНТСКИЙ КИЛЛЕР · '+Math.ceil((apocalypseUntil-performance.now())/1000)+'с':dead>0?'ТЫ ПОГИБ  /  '+Math.ceil(dead)+'с':msgT>0?msgS:'Бей ладонью · R — ВЗРЫВ';hx.fillText(status,20,221,472);ht.needsUpdate=true}
/* ---------- цикл ---------- */
build(0);let last=performance.now(),acc=0;
 R.setAnimationLoop(()=>{const n=performance.now(),dt=Math.min((n-last)/1000,.05);last=n;
   if(R.xr.isPresenting)R.xr.getCamera(cam);
   if(apocalypseUntil&&n>=apocalypseUntil)finishApocalypse();
   if(playing()&&!paused){inv-=dt;flash-=dt;msgT-=dt;if(flat)flatHands(dt);animHands(dt);physics(dt);
    const inApocalypse=apocalypseUntil>n;
    if(dead>0){dead-=dt;if(dead<=0){if(inApocalypse)dead=Math.max(.01,(apocalypseUntil-n)/1000);else if(lives<=0)startRound();else dead=0}}
    if(dead<=0){const head=headWorld(),px=head.x,pz=head.z;K.forEach(g=>kStep(g,dt,px,pz));combat(dt);
    if(!inApocalypse){spawnT-=dt;if(spawnT<=0){spawnT=.9;if(K.length<Math.min(3+Math.floor(score/250),8)){const mx=Math.min(5,Math.floor(score/120));let ti=Math.floor(Math.pow(rf(),.8)*(mx+1));if(score>=500&&!K.some(g=>g.userData.T.saw)&&rf()<.3)ti=5;spawnK(ti)}}
    if(!mp&&score>=nextAt){nextAt+=400;build((loc+1)%LOC.length);msg('Новая локация: '+LOC[loc].n)}}}}
  net(n);if(!paused){debStep(dt);bloodStep(dt)}sky.position.copy(rig.position);acc+=dt;if(acc>.15){acc=0;drawHud()}
  R.render(S,cam)});
addEventListener('resize',()=>{if(R.xr.isPresenting)return;cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
/* ---------- меню ---------- */
const btn=$('go'),msgEl=$('msg'),card=$('card'),flatbtn=$('flatbtn'),locsel=$('locsel'),deviceHint=$('deviceHint');
LOC.forEach((l,i)=>{const o=document.createElement('option');o.value=i;o.textContent='Локация: '+l.n;locsel.appendChild(o)});
locsel.onchange=()=>{build(+locsel.value);try{localStorage.setItem('rooster-tag-location',locsel.value)}catch(e){}};
const helpP=$('helpP'),apocb=$('apocb'),hp=()=>{helpP.hidden=!helpP.hidden;helpP.setAttribute('aria-hidden',String(helpP.hidden))};$('locb').onclick=nextLoc;$('helpb').onclick=hp;$('startHelp').onclick=hp;$('helpx').onclick=hp;apocb.onclick=()=>{unlockAudio();triggerApocalypse()};
function togglePause(){if(!flat)return;paused=!paused;$('pauseOverlay').hidden=!paused;$('pauseb').textContent=paused?'▶':'Ⅱ';if(!paused)last=performance.now()}
$('pauseb').onclick=togglePause;
addEventListener('keydown',e=>{if(e.code==='KeyH'){e.preventDefault();hp()}if(e.code==='KeyR'&&flat&&!paused&&!e.repeat)triggerApocalypse();if(e.code==='KeyP'&&flat)togglePause();if(e.code==='Escape'&&flat&&document.pointerLockElement===cv&&document.exitPointerLock)document.exitPointerLock();if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','Numpad0'].includes(e.code)){keys[e.code]=true;unlockAudio()}});
addEventListener('keyup',e=>{keys[e.code]=false});
try{const savedLoc=Number(localStorage.getItem('rooster-tag-location'));if(Number.isInteger(savedLoc)&&LOC[savedLoc]){locsel.value=savedLoc;build(savedLoc)}}catch(e){}

/* ---------- комнаты ---------- */
const roomInput=$('roomInput'),roomJoin=$('roomJoin'),roomCopy=$('roomCopy'),roomLeave=$('roomLeave'),roomState=$('roomState'),roomStatus=$('roomStatus');
function roomUi(info){
  const online=info.state==='ready'||info.state==='online';roomState.textContent=online?'Комната онлайн':info.state==='connecting'?'Подключение…':info.state==='retry'?'Переподключение…':info.state==='error'?'Ошибка связи':'Одиночная игра';roomState.classList.toggle('online',online);
  if(info.text)roomStatus.textContent=info.text;roomCopy.disabled=!roomInput.value;roomLeave.hidden=!roomInput.value;
}
function openRoom(){let code=cleanRoomCode(roomInput.value);if(!code)code=Math.random().toString(36).slice(2,8);if(!code)return;location.hash=code;location.reload()}
roomInput.value=cleanRoomCode(location.hash.slice(1));roomInput.oninput=()=>{roomInput.value=cleanRoomCode(roomInput.value);roomCopy.disabled=!roomInput.value};roomInput.onkeydown=e=>{if(e.key==='Enter')openRoom()};roomJoin.onclick=openRoom;
roomCopy.onclick=async()=>{const url=location.href.split('#')[0]+'#'+roomInput.value;try{await navigator.clipboard.writeText(url);roomStatus.textContent='Приглашение скопировано. Отправь ссылку друзьям.'}catch(e){roomStatus.textContent=url}};
roomLeave.onclick=()=>{if(room&&room.leave)room.leave();location.hash='';location.reload()};
if(roomInput.value&&window.peerRoom){room=peerRoom(roomInput.value,roomUi);roomUi({state:'connecting',text:'Подключаемся к комнате…'})}else roomUi({state:'offline',text:'Одиночный режим. Введи код, чтобы играть с друзьями.'});

flatbtn.onclick=()=>{unlockAudio();const de=document.documentElement;if(de.requestFullscreen)de.requestFullscreen().catch(()=>{});flat=true;paused=false;card.hidden=true;$('locb').hidden=false;$('helpb').hidden=false;$('pauseb').hidden=false;apocb.hidden=false;$('touchHint').hidden=!coarse;score=0;nextAt=400;startRound();$('help').hidden=false;setTimeout(()=>$('help').hidden=true,coarse?6500:4000)};
const no=()=>{btn.hidden=true;deviceHint.textContent=coarse?'Телефон / планшет · сенсорное управление готово':'VR не найден · экранный режим готов';msgEl.textContent=coarse?'Нажми «Войти на арену», когда будешь готов.':'Нажми «Войти на арену» или используй WASD и мышь.'};
deviceHint.textContent=coarse?'Телефон / планшет · сенсорное управление':'Компьютер · WASD + мышь';
if(navigator.xr)navigator.xr.isSessionSupported('immersive-vr').then(ok=>{if(ok){btn.hidden=false;deviceHint.textContent='Meta Quest обнаружен · WebXR готов'}else no()}).catch(no);else no();
btn.onclick=async()=>{let session;try{unlockAudio();session=await navigator.xr.requestSession('immersive-vr',{requiredFeatures:['local-floor'],optionalFeatures:['bounded-floor']});
 session.addEventListener('end',()=>{handMotion.reset();flat=false;paused=false;rig.rotation.set(0,0,0);cam.position.set(0,1.6,0);cam.rotation.set(pitch,yaw,0);card.hidden=false;fl.forEach(h=>h.c.visible=true);xr.forEach(h=>h.c.visible=false);$('locb').hidden=true;$('helpb').hidden=true;$('pauseb').hidden=true;apocb.hidden=true});rig.rotation.set(0,0,0);cam.position.set(0,0,0);cam.rotation.set(0,0,0);await R.xr.setSession(session);fl.forEach(h=>h.c.visible=false);flat=false;paused=false;$('locb').hidden=true;$('helpb').hidden=true;$('pauseb').hidden=true;apocb.hidden=true;card.hidden=true;setTimeout(()=>{panel.visible=false},40000);score=0;nextAt=400;startRound()}
 catch(e){if(session)session.end().catch(()=>{});msgEl.textContent='Не удалось войти в VR: '+(e.message||'проверь HTTPS и браузер Quest')+'. Проверь настройку уровня пола в шлеме.'}};
const resetRecord=$('resetRecord');resetRecord.onclick=()=>{best=0;try{localStorage.removeItem('rooster-tag-best')}catch(e){}msgEl.textContent='Рекорд сброшен.'};

if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
