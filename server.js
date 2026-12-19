const express=require('express');const http=require('http');const {Server}=require('socket.io');
const app=express();const server=http.createServer(app);const io=new Server(server);
app.use(express.static(__dirname));
const rooms={};
io.on('connection',s=>{
 s.on('createRoom',name=>{const code=Math.random().toString(36).slice(2,7).toUpperCase();rooms[code]={players:[{id:s.id,name:name||'Marco'}]};s.join(code);s.emit('roomCreated',code);io.to(code).emit('players',rooms[code].players);});
 s.on('joinRoom',({code,name})=>{code=(code||'').toUpperCase();if(!rooms[code])return s.emit('errorMsg','Stanza non trovata');if(rooms[code].players.length>=4)return s.emit('errorMsg','Stanza piena');rooms[code].players.push({id:s.id,name:name||'Compare'});s.join(code);io.to(code).emit('players',rooms[code].players);});
 s.on('move',({code,move})=>io.to(code).emit('move',move));
});
server.listen(process.env.PORT||3000,()=>console.log('Accura o Rui online'));
