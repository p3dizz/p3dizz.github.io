// PeerJS carries signalling; game state travels through WebRTC data channels.
function cleanRoomCode(value){return String(value||'').toLowerCase().replace(/[^a-z0-9-]/gi,'').slice(0,24)}
function peerRoom(code,onStatus){
  const roomCode=cleanRoomCode(code)||'main',hostId='rooster-tag-v3-'+roomCode;
  const mine={state:'lobby'},pres=new Map(),conns=new Map();
  let myId='me',peer=null,hostConn=null,isHost=false,ready=false,retry=null,deadline=null,closed=false,generation=0;
  const report=(state,text)=>{if(typeof onStatus==='function')onStatus({state,text,code:roomCode})};
  const send=(c,message)=>{try{if(c&&c.open&&c.bufferSize<8)c.send(message)}catch(e){}};
  const valid=p=>p&&typeof p==='object'&&!Array.isArray(p)&&JSON.stringify(p).length<4096;
  function cleanup(){
    generation++;ready=false;clearTimeout(deadline);deadline=null;
    const old=peer;peer=null;hostConn=null;conns.clear();pres.clear();
    if(old)try{old.destroy()}catch(e){}
  }
  function again(){
    if(closed||retry)return;
    cleanup();report('retry','Связь прервалась. Переподключение…');
    retry=setTimeout(()=>{retry=null;becomeHost()},900+Math.random()*1400);
  }
  function publish(){
    if(!ready)return;
    if(isHost)conns.forEach(c=>send(c,{id:myId,p:mine}));else send(hostConn,{p:mine});
  }
  function snapshot(){const snap=Object.create(null);pres.forEach((v,k)=>snap[k]=v.p);snap[myId]=mine;return {snap}}
  function start(host){
    cleanup();isHost=host;const token=generation;
    const active=()=>!closed&&token===generation;
    report('connecting',(host?'Создаём':'Подключаемся к')+' комнату «'+roomCode+'»…');
    try{peer=host?new Peer(hostId,{secure:true}):new Peer(undefined,{secure:true})}catch(e){report('error','Не загрузилась связь. Проверь интернет и обнови страницу.');return}
    deadline=setTimeout(()=>{if(active())again()},15000);
    peer.on('open',id=>{
      if(!active())return;myId=id;
      if(host){ready=true;clearTimeout(deadline);report('ready','Комната открыта · код «'+roomCode+'»');return}
      const c=peer.connect(hostId,{reliable:true});hostConn=c;
      c.on('open',()=>{if(!active())return;ready=true;clearTimeout(deadline);publish();report('online','Подключено к комнате «'+roomCode+'»')});
      c.on('data',m=>{
        if(!active()||!m||typeof m!=='object')return;
        if(m.snap&&typeof m.snap==='object'){
          pres.clear();for(const k of Object.keys(m.snap))if(k!==myId&&valid(m.snap[k]))pres.set(k,{p:m.snap[k],t:Date.now()});
        }
        if(typeof m.id==='string'&&m.id!==myId&&valid(m.p))pres.set(m.id,{p:m.p,t:Date.now()});
        if(typeof m.left==='string')pres.delete(m.left);
      });
      c.on('close',()=>{if(active())again()});c.on('error',()=>{if(active())again()});
    });
    if(host)peer.on('connection',c=>{
      if(!active()){c.close();return}
      c.on('open',()=>{if(!active())return;conns.set(c.peer,c);pres.set(c.peer,{p:{state:'lobby'},t:Date.now()});send(c,snapshot());report('online','Игроков в комнате: '+(conns.size+1))});
      c.on('data',m=>{if(!active()||!conns.has(c.peer)||!m||!valid(m.p))return;pres.set(c.peer,{p:m.p,t:Date.now()});conns.forEach((o,k)=>{if(k!==c.peer)send(o,{id:c.peer,p:m.p})})});
      const remove=()=>{if(!active()||conns.get(c.peer)!==c)return;conns.delete(c.peer);pres.delete(c.peer);conns.forEach(o=>send(o,{left:c.peer}));report(conns.size?'online':'ready','Игроков в комнате: '+(conns.size+1))};
      c.on('close',remove);c.on('error',()=>{remove();c.close()});
    });
    peer.on('error',e=>{if(!active())return;if(host&&e.type==='unavailable-id')start(false);else again()});
    peer.on('disconnected',()=>{if(active())again()});
  }
  function becomeHost(){if(!closed)start(true)}
  // Full snapshots keep idle/lobby players visible and repair dropped updates.
  const heartbeat=setInterval(()=>{publish();if(ready&&isHost){const data=snapshot();conns.forEach(c=>send(c,data))}},1000);
  becomeHost();
  return {
    code:roomCode,
    isHost(){return isHost&&ready},
    isConnected(){return ready},
    peers(){const now=Date.now(),a=[{peer:myId,kind:'viewer',isMe:true,host:isHost&&ready,sameTab:true,presence:mine,updatedAt:now}];
      pres.forEach((v,k)=>a.push({peer:k,kind:'viewer',isMe:false,host:k===hostId,sameTab:false,presence:v.p,updatedAt:v.t}));return a},
    presence(patch){for(const k of Object.keys(patch)){if(patch[k]===null)delete mine[k];else mine[k]=patch[k]}publish();return Promise.resolve()},
    leave(){if(closed)return;closed=true;clearInterval(heartbeat);clearTimeout(retry);cleanup();report('offline','Вы вышли из комнаты')}
  };
}
window.cleanRoomCode=cleanRoomCode;
window.peerRoom=peerRoom;
