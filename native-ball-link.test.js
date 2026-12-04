import test from 'node:test';import assert from 'node:assert/strict';import net from 'node:net';import {once} from 'node:events';import {Plant} from './physics.js';import {openNativeLink} from './native-ball-link.js';
import {BallBridge} from './ball-bridge.js';
import {pivotFeasibility} from './physics-status.js';
const delay=ms=>new Promise(r=>setTimeout(r,ms));
test('limita pequeños excesos, mantiene enlace y registra el recorte',async t=>{
 const owner={plant:new Plant()},link=await openNativeLink(owner,0,0);t.after(()=>link.stop());const tx=net.connect(link.ports[0],'127.0.0.1');tx.on('error',()=>{});await once(tx,'connect');const b=Buffer.alloc(16);b.writeDoubleLE(1.0012);b.writeDoubleLE(.5,8);tx.write(b);await delay(50);assert.equal(owner.command,1);assert.equal(tx.destroyed,false);assert.ok(owner.activity.snapshot().current.failures.includes('Mando recortado al rango 0–1'));b.writeDoubleLE(-.001);tx.write(b);await delay(30);assert.equal(owner.command,0);tx.destroy();
});
test('el actuador limita también muestras intermedias finitas mayores que uno',async t=>{
 const owner={plant:new Plant()},link=await openNativeLink(owner,0,0);t.after(()=>link.stop());const tx=net.connect(link.ports[0],'127.0.0.1');tx.on('error',()=>{});await once(tx,'connect');const b=Buffer.alloc(16);b.writeDoubleLE(1.7315759613199138);b.writeDoubleLE(.5,8);tx.write(b);await delay(50);assert.equal(owner.command,1);assert.equal(tx.destroyed,false);assert.equal(owner.linkFrames.at(-1).command,1.7315759613199138);assert.ok(owner.activity.snapshot().current.failures.includes('Mando recortado al rango 0–1'));tx.destroy();
});
test('conserva la causa al rechazar un mando no finito o una referencia inválida',async t=>{
 const owner={plant:new Plant()},link=await openNativeLink(owner,0,0);t.after(()=>link.stop());
 const tx=net.connect(link.ports[0],'127.0.0.1');tx.on('error',()=>{});await once(tx,'connect');const frame=Buffer.alloc(16);frame.writeDoubleLE(NaN);frame.writeDoubleLE(.5,8);const closed=once(tx,'close');tx.write(frame);await closed;assert.match(owner.status,/mando NaN/);assert.equal(owner.linkFrames.at(-1).reference,.5);assert.equal(owner.linkFrames.at(-1).command,'NaN');assert.equal(owner.linkFrames.at(-1).bytes.length,32);
 const tx2=net.connect(link.ports[0],'127.0.0.1');tx2.on('error',()=>{});await once(tx2,'connect');frame.writeDoubleLE(.4);frame.writeDoubleLE(50,8);const closed2=once(tx2,'close');tx2.write(frame);await closed2;assert.match(owner.status,/referencia 50/);
});
test('Receive solo publica continuamente; Send se agrega y retira sin cortar lectura',async t=>{
 const owner={plant:new Plant()},link=await openNativeLink(owner,0,0);t.after(()=>link.stop());
 const rx=net.connect(link.ports[1],'127.0.0.1');let bytes=Buffer.alloc(0);rx.on('data',d=>{bytes=Buffer.concat([bytes,d]);});await once(rx,'connect');await delay(100);
 assert.ok(bytes.length>=72);assert.equal(bytes.readDoubleLE(),0);assert.ok(owner.plant.time>0);assert.equal(owner.command,0);
 const tx=net.connect(link.ports[0],'127.0.0.1');await once(tx,'connect');const b=Buffer.alloc(16);b.writeDoubleLE(.6);b.writeDoubleLE(.5,8);tx.write(b.subarray(0,5));tx.write(b.subarray(5));await delay(50);assert.equal(owner.command,.6);assert.ok(owner.assessment.result().duration>0);
 const previous=bytes.length;tx.destroy();await delay(50);assert.equal(owner.command,0);assert.ok(bytes.length>previous);assert.equal(rx.destroyed,false);rx.destroy();
});
test('Send solo funciona y el mando vence sin nuevas tramas',async t=>{
 const owner={plant:new Plant()},link=await openNativeLink(owner,0,0);t.after(()=>link.stop());const tx=net.connect(link.ports[0],'127.0.0.1');await once(tx,'connect');const b=Buffer.alloc(16);b.writeDoubleLE(.8);b.writeDoubleLE(.5,8);tx.write(b);await delay(70);assert.equal(owner.command,.8);assert.ok(owner.plant.time>0);await delay(550);assert.equal(owner.command,0);tx.destroy();
});
test('pivote acepta ángulos negativos en radianes y responde al mando',async t=>{
 const bridge=new BallBridge({nativePorts:[0,0]});await bridge.arm({protocol:'native',system:'pivot'});t.after(()=>bridge.stop());
 assert.equal(pivotFeasibility(bridge.plant.parameters,0).status,'feasible');
 const tx=net.connect(bridge.native.ports[0],'127.0.0.1');await once(tx,'connect');const b=Buffer.alloc(16);b.writeDoubleLE(.8);b.writeDoubleLE(-.2,8);tx.write(b);await delay(100);assert.equal(bridge.reference,-.2);assert.equal(bridge.command,.8);assert.ok(bridge.plant.time>0);assert.ok(bridge.plant.air>0);tx.destroy();
});
