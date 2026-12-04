import net from 'node:net';
import {ControlAssessment,ballFeasibility} from './control-assessment.js';
// Separate ports avoid relying on socket sharing between Simulink blocks.
// Independent telemetry clock: Receive never depends on Send.
export async function openNativeLink(owner,sendPort=5051,receivePort=5052){
 const servers=[],sockets={send:null,receive:null};let buffer=Buffer.alloc(0),started=false,closing=false,lastCommand=0;
 owner.assessment=new ControlAssessment();owner.nativeConnected=false;
 const closePair=message=>{owner.status=message;owner.nativeConnected=false;owner.command=0;started=false;buffer=Buffer.alloc(0);for(const role of ['send','receive']){const s=sockets[role];sockets[role]=null;s?.destroy();}};
 const write=()=>{const s=sockets.receive;if(!s)return;if(s.writableLength>65536){closePair('Recepción atrasada');return;}const p=owner.plant,b=Buffer.alloc(24);[p.time,p.y,p.v].forEach((v,i)=>b.writeDoubleLE(v,i*8));s.write(b);};
 const disconnect=role=>{const socket=sockets[role];sockets[role]=null;socket?.destroy();if(role==='send'){owner.command=0;buffer=Buffer.alloc(0);}owner.nativeConnected=!!(sockets.send||sockets.receive);owner.status=sockets.receive?'Solo lectura: Receive conectado':sockets.send?'Solo mando: Send conectado':'Ensayo terminado';};
 const process=()=>{while(buffer.length>=16){const u=buffer.readDoubleLE(),r=buffer.readDoubleLE(8);buffer=buffer.subarray(16);
  const pivot=owner.system==='pivot',limit=owner.plant.parameters.angleLimit;
  if(!Number.isFinite(u)||u<0||u>1||!Number.isFinite(r)||(pivot?Math.abs(r)>=limit:r<=0||r>=owner.plant.parameters.height)){disconnect('send');owner.status='Mando o referencia inválidos';return;}
  const p=owner.plant;owner.reference=r;owner.command=u;lastCommand=performance.now();
  if(!pivot){if(!owner.assessment.current||Math.abs(owner.assessment.current.r-r)>1e-9)owner.assessment.begin(p.time,p.y,r);owner.feasibility=ballFeasibility(p.parameters,r);}
 }};
 try{for(const [role,port]of [['send',sendPort],['receive',receivePort]]){
  const server=net.createServer(socket=>{
   if(closing||sockets[role]){socket.destroy();return;}
   // Receive may execute its first step before Send initializes its socket.
   // Reset once per session and seed Receive immediately, without waiting for Send.
   if(!sockets.send&&!sockets.receive){owner.plant.reset();owner.assessment.reset();owner.command=0;owner.reference=undefined;owner.feasibility=null;}
   sockets[role]=socket;socket.setNoDelay(true);
   socket.on('error',()=>{if(sockets[role]===socket)disconnect(role);});
   
   socket.on('close',()=>{if(sockets[role]===socket)disconnect(role);});
   socket.on('data',chunk=>{if(role!=='send'){closePair('Receive no debe enviar datos');return;}buffer=Buffer.concat([buffer,chunk]);if(buffer.length>65536){closePair('Trama excesiva');return;}process();});
   owner.nativeConnected=true;if(role==='receive')write();
   owner.status=role==='receive'?'Solo lectura: Receive conectado':'Solo mando: Send conectado';
   if(sockets.send&&sockets.receive){owner.nativeConnected=true;owner.status='TCP Send/Receive conectado';started=true;process();}
  });servers.push(server);await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
  server.on('error',()=>closePair('Error del servidor TCP'));
 }}catch(error){closePair('No se pudieron abrir los puertos');await Promise.all(servers.filter(s=>s.listening).map(s=>new Promise(r=>s.close(r))));throw error;}
 const timer=setInterval(()=>{if(closing||!owner.nativeConnected)return;const p=owner.plant;if(!sockets.send||performance.now()-lastCommand>500)owner.command=0;for(let i=0;i<2;i++){p.step(owner.command,.005);if(owner.system!=='pivot'&&Number.isFinite(owner.reference))owner.assessment.add(p.time,p.y,owner.command,owner.reference,.005,p.parameters.height);}write();},10);
 return {ports:servers.map(s=>s.address().port),async stop(){clearInterval(timer);closing=true;closePair('Manual');await Promise.all(servers.map(s=>new Promise(r=>s.close(r))));}};
}
