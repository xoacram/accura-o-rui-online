const express=require('express');const http=require('http');const {Server}=require('socket.io');
const app=express();const server=http.createServer(app);const io=new Server(server);
app.use(express.static(__dirname));
const rooms={};
io.on('connection',s=>{
 s.on('createRoom',name=>{
  let code;do{code=Math.random().toString(36).slice(2,7).toUpperCase()}while(rooms[code]);
  rooms[code]={players:[{id:s.id,name:name||'Marco'}]};
  s.join(code);s.data.code=code;s.data.index=0;
  s.emit('roomJoined',{code,index:0,players:rooms[code].players});
 });
 s.on('joinRoom',({code,name})=>{
  code=(code||'').trim().toUpperCase();
  if(!rooms[code])return s.emit('errorMsg','Stanza non trovata');
  if(rooms[code].players.length>=4)return s.emit('errorMsg','Stanza piena');
  const index=rooms[code].players.length;
  rooms[code].players.push({id:s.id,name:name||'Compare'});
  s.join(code);s.data.code=code;s.data.index=index;
  s.emit('roomJoined',{code,index,players:rooms[code].players});
  io.to(code).emit('players',rooms[code].players);
 });
 // Host (index 0) sends the authoritative game state to everyone else.
 s.on('state',state=>{if(s.data.code&&s.data.index===0)s.to(s.data.code).emit('state',state)});
 // Guests send their move / declaration / next-hand request to the host.
 s.on('guestMove',move=>{if(s.data.code&&s.data.index>0)s.to(s.data.code).emit('guestMove',{...move,player:s.data.index})});
 s.on('guestDeclare',()=>{if(s.data.code&&s.data.index>0)s.to(s.data.code).emit('guestDeclare',{player:s.data.index})});
 s.on('guestNextHand',()=>{if(s.data.code&&s.data.index>0)s.to(s.data.code).emit('guestNextHand',{player:s.data.index})});
 s.on('disconnect',()=>{
  const code=s.data.code;if(!code||!rooms[code])return;
  io.to(code).emit('playerLeft',{index:s.data.index});
  if(s.data.index===0)delete rooms[code];
 });
});
server.listen(process.env.PORT||3000,()=>console.log('Accura o Rui online'));
