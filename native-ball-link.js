import net from 'node:net';
import {ControlAssessment,ballFeasibility} from './control-assessment.js';
import {pivotFeasibility} from './physics-status.js';
import {Activity,activityDefaults} from './activity.js';
// Separate ports avoid relying on socket sharing between Simulink blocks.
// Independent telemetry clock: Receive never depends on Send.
export async function openNativeLink(owner,sendPort=5051,receivePort=5052){
 const servers=[],sockets={send:null,receive:null};let buffer=Buffer.alloc(0),started=false,closing=false,lastCommand=0;
 owner.assessment=new ControlAssessment();owner.activity=owner.activity||new Activity(activityDefaults);owner.nativeConnected=false;
 const closePair=message=>{owner.status=message;owner.nativeConnected=false;owner.command=0;started=false;buffer=Buffer.alloc(0);for(const role of ['send','receive']){const s=sockets[role];sockets[role]=null;s?.destroy();}};
 const write=()=>{const s=sockets.receive;if(!s)return;if(s.writableLength>65536){closePair('Recepción atrasada');return;}const p=owner.plant,b=Buffer.alloc(24);[p.time,p.y,p.v].forEach((v,i)=>b.writeDoubleLE(v,i*8));s.write(b);};
 const disconnect=role=>{const socket=sockets[role];sockets[role]=null;socket?.destroy();if(role==='send'){owner.command=0;buffer=Buffer.alloc(0);owner.activity.finish(owner.linkError?'error de comunicación':'Send desconectado');owner.reference=undefined;}owner.nativeConnected=!!(sockets.send||sockets.receive);owner.status=owner.linkError||(sockets.receive?'Solo lectura: Receive conectado':sockets.send?'Solo mando: Send conectado':'Ensayo terminado');};
 const process=()=>{while(buffer.length>=16){const frame=buffer.subarray(0,16),u=frame.readDoubleLE(),r=frame.readDoubleLE(8);buffer=buffer.subarray(16);
  const pivot=owner.system==='pivot',limit=owner.plant.parameters.angleLimit;
  owner.linkFrames.push({time:owner.plant.time,command:Number.isFinite(u)?u:String(u),reference:Number.isFinite(r)?r:String(r),bytes:frame.toString('hex')});if(owner.linkFrames.length>8)owner.linkFrames.shift();
  if(!Number.isFinite(u)){owner.linkError=`Send rechazado: mando ${u} no es un número finito.`;owner.activity.failure('Mando no finito');disconnect('send');return;}
  if(!Number.isFinite(r)||(pivot?Math.abs(r)>=limit:r<=0||r>=owner.plant.parameters.height)){owner.linkError=`Send rechazado: referencia ${r} fuera del rango de la planta o no finita.`;owner.activity.failure('Referencia inválida o fuera del rango');disconnect('send');return;}
  const p=owner.plant,changed=!Number.isFinite(owner.reference)||Math.abs(owner.reference-r)>1e-7;
  if(changed){const f=pivot?pivotFeasibility(p.parameters,r):ballFeasibility(p.parameters,r);owner.activity.begin(p.time,p.y,r,f.status!=='impossible'&&f.status!=='outside');}
  owner.reference=r;owner.command=Math.max(0,Math.min(1,u));lastCommand=performance.now();if(u!==owner.command){owner.activity.failure('Mando recortado al rango 0–1');owner.status='Mando limitado al rango 0–1';}
  if(!pivot){if(!owner.assessment.current||Math.abs(owner.assessment.current.r-r)>1e-9)owner.assessment.begin(p.time,p.y,r);owner.feasibility=ballFeasibility(p.parameters,r);}
 }};
 try{for(const [role,port]of [['send',sendPort],['receive',receivePort]]){
  const server=net.createServer(socket=>{
   if(closing||sockets[role]){socket.destroy();return;}
   // Receive may execute its first step before Send initializes its socket.
   // Reset once per session and seed Receive immediately, without waiting for Send.
   if(!sockets.send&&!sockets.receive){owner.plant.reset();owner.assessment.reset();owner.activity.finish('nuevo ensayo');owner.command=0;owner.reference=undefined;owner.feasibility=null;owner.linkError=null;owner.linkFrames=[];}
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
 const timer=setInterval(()=>{if(closing||!owner.nativeConnected)return;const p=owner.plant;if(!sockets.send||performance.now()-lastCommand>500)owner.command=0;for(let i=0;i<2;i++){p.step(owner.command,.005);if(Number.isFinite(owner.reference)){if(owner.system!=='pivot')owner.assessment.add(p.time,p.y,owner.command,owner.reference,.005,p.parameters.height);owner.activity.add(p.time,p.y);}}write();},10);
 return {ports:servers.map(s=>s.address().port),async stop(){clearInterval(timer);closing=true;closePair('Manual');await Promise.all(servers.map(s=>new Promise(r=>s.close(r))));}};
}
