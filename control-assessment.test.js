import test from 'node:test';import assert from 'node:assert/strict';
import {parameters} from './physics.js';import {ballFeasibility,ControlAssessment} from './control-assessment.js';
test('detecta altura imposible, limite sin margen y equilibrio nominal',()=>{
 assert.equal(ballFeasibility(parameters,.5).status,'feasible');
 assert.equal(ballFeasibility({...parameters,mass:.01,fanSpeed:6},.5).status,'impossible');
 const p={...parameters,decay:0,fanSpeed:Math.sqrt(parameters.mass*parameters.gravity/parameters.drag)};
 assert.equal(ballFeasibility(p,.5).status,'limited');assert.equal(ballFeasibility(parameters,0).status,'outside');
 assert.equal(ballFeasibility({...p,fanSpeed:p.fanSpeed/.8},.5).status,'limited');
});
test('metricas integran todas las muestras y revocan establecimiento al salir de banda',()=>{
 const a=new ControlAssessment();a.begin(0,0,.5);
 for(let i=1;i<=400;i++)a.add(i*.01,i<101?0:.5,.5,.5,.01,1);
 let r=a.result();assert.ok(Math.abs(r.iae-.5)<1e-9);assert.ok(Math.abs(r.settlingTime-1.01)<1e-9);assert.equal(r.tailMeanAbsError,0);assert.ok(Math.abs(r.effort-1)<1e-9);
 a.add(4.01,.7,1,.5,.01,1);r=a.result();assert.equal(r.settlingTime,null);assert.ok(Math.abs(r.overshootPercent-40)<1e-9);
 a.perturb(4.01,.7,.5,'air');assert.equal(a.segments.length,1);assert.equal(a.result().kind,'perturbation: air');assert.equal(a.result().iae,0);
});
