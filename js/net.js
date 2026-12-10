// PeerJS/WebRTC-комнаты. Сервер хранит только сигналинг: положение и очки
// передаются напрямую между браузерами и не сохраняются после выхода.
function cleanRoomCode(value){return String(value||'').toLowerCase().replace(/[^a-z0-9-]/gi,'').slice(0,24)}
function peerRoom(code,onStatus){
  const roomCode=cleanRoomCode(code)||'main',hostId='rooster-tag-v2-'+roomCode,mine={},pres=new Map(),conns=new Map();
  let myId='me',peer=null,hostConn=null,isHost=false,retry=null,closed=false;
  const report=(state,text)=>{if(typeof onStatus==='function')onStatus({state,text,code:roomCode})};
  const send=(c,m)=>{try{if(c&&c.open)c.send(m)}catch(e){}};
  const again=()=>{if(closed||retry)return;report('retry','Связь прервалась. Переподключение…');retry=setTimeout(()=>{retry=null;hostConn=null;pres.clear();try{if(peer)peer.destroy()}catch(e){}becomeHost()},900+Math.random()*1400)};
  function becomeHost(){
    if(closed)return;isHost=true;report('connecting','Создаём комнату «'+roomCode+'»…');peer=new Peer(hostId);
    peer.on('open',id=>{myId=id;report('ready','Комната открыта · код «'+roomCode+'»')});
    peer.on('connection',c=>{
      c.on('open',()=>{conns.set(c.peer,c);pres.set(c.peer,{p:{state:'lobby'},t:Date.now()});const snap={};pres.forEach((v,k)=>snap[k]=v.p);snap[myId]=mine;send(c,{snap});report('online','Игроков в комнате: '+(conns.size+1))});
      c.on('data',m=>{if(m&&m.p&&typeof m.p==='object'){pres.set(c.peer,{p:m.p,t:Date.now()});conns.forEach((o,k)=>{if(k!==c.peer)send(o,{id:c.peer,p:m.p})})}});
      c.on('close',()=>{conns.delete(c.peer);pres.delete(c.peer);conns.forEach(o=>send(o,{left:c.peer}));report('online','Игроков в комнате: '+(conns.size+1))});
      c.on('error',again);
    });
    peer.on('error',e=>{if(e.type==='unavailable-id'){try{peer.destroy()}catch(x){}joinHost()}else again()});
  }
  function joinHost(){
    if(closed)return;isHost=false;report('connecting','Подключаемся к комнате «'+roomCode+'»…');peer=new Peer();
    peer.on('open',id=>{myId=id;const c=peer.connect(hostId,{reliable:true});hostConn=c;
      c.on('open',()=>{send(c,{p:mine});report('online','Подключено к комнате «'+roomCode+'»')});
      c.on('data',m=>{if(!m||typeof m!=='object')return;
        if(m.snap)for(const k in m.snap)if(k!==myId)pres.set(k,{p:m.snap[k],t:Date.now()});
        if(m.id&&m.id!==myId&&m.p)pres.set(m.id,{p:m.p,t:Date.now()});
        if(m.left)pres.delete(m.left)});
      c.on('close',again);c.on('error',again);
    });
    peer.on('error',again);
  }
  becomeHost();
  return{
    code:roomCode,
    isHost(){return isHost},
    peers(){const now=Date.now(),a=[{peer:myId,kind:'viewer',isMe:true,host:isHost,sameTab:true,guest:false,by:null,presence:mine,updatedAt:now}];
      pres.forEach((v,k)=>{if(now-v.t>5000){pres.delete(k);return}a.push({peer:k,kind:'viewer',isMe:false,sameTab:false,guest:false,by:null,presence:v.p,updatedAt:v.t})});return a},
    presence(patch){for(const k in patch){if(patch[k]===null)delete mine[k];else mine[k]=patch[k]}
      if(isHost)conns.forEach(c=>send(c,{id:myId,p:mine}));else send(hostConn,{p:mine});return Promise.resolve()},
    leave(){closed=true;if(retry)clearTimeout(retry);try{conns.forEach(c=>c.close());if(hostConn)hostConn.close();if(peer)peer.destroy()}catch(e){}report('offline','Вы вышли из комнаты')}
  };
}
window.cleanRoomCode=cleanRoomCode;
window.peerRoom=peerRoom;
