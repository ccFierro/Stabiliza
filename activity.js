export const activityDefaults=Object.freeze({deadline:5,tolerance:5,hold:2,overshoot:15});
export function validateActivity(c){for(const [k,min,max] of [['deadline',.1,300],['tolerance',.1,100],['hold',.1,60],['overshoot',0,200]])if(!Number.isFinite(c[k])||c[k]<min||c[k]>max)throw Error(`Valor inválido: ${k}`);return {...c};}
export class Activity{
 constructor(config=activityDefaults){this.config=validateActivity(config);this.history=[];this.current=null;}
 finish(reason='cambio de referencia'){if(!this.current)return;if(['evaluando','en banda'].includes(this.current.state))this.failure('Intento interrumpido antes de confirmar permanencia');this.history.push({...this.current,failures:[...this.current.failures],endReason:reason});if(this.history.length>50)this.history.shift();this.current=null;}
 failure(kind){const c=this.current;if(c&&!c.failures.includes(kind))c.failures.push(kind);}
 begin(t,y,r,feasible=true){this.finish();const delta=r-y,band=Math.max(Math.abs(r)*this.config.tolerance/100,1e-5);this.current={start:t,initial:y,reference:r,band,threshold:r+Math.sign(delta)*Math.abs(delta)*this.config.overshoot/100,direction:Math.sign(delta),elapsed:0,holdTime:0,entry:null,peak:0,settling:null,state:feasible?'evaluando':'inalcanzable',failures:feasible?[]:['Referencia físicamente inalcanzable']};}
 add(t,y,feasible=true){const c=this.current;if(!c)return;c.elapsed=Math.max(0,t-c.start);if(!feasible){c.state='inalcanzable';return;}if(c.state==='inalcanzable')return;
 c.peak=Math.max(c.peak,c.direction*(y-c.reference));const crossed=c.direction!==0&&c.direction*(y-c.threshold)>1e-9;
 if(crossed){c.exceeded=true;this.failure('Sobreimpulso excedido');}
 if(Math.abs(y-c.reference)<=c.band){if(c.entry===null)c.entry=t;c.holdTime=t-c.entry;}else{c.entry=null;c.holdTime=0;c.settling=null;}
 if(c.elapsed>this.config.deadline&&(c.entry===null||c.entry-c.start>this.config.deadline))this.failure('Tiempo máximo excedido');
 if(c.exceeded)c.state='sobreimpulso';else if(c.entry!==null&&c.holdTime>=this.config.hold-1e-9&&c.entry-c.start<=this.config.deadline){c.settling=c.entry-c.start;c.state='cumple';}
 else if(c.elapsed>this.config.deadline&&(c.entry===null||c.entry-c.start>this.config.deadline))c.state='fuera de plazo';else c.state=c.entry===null?'evaluando':'en banda';
 }
 snapshot(){return {config:this.config,current:this.current?{...this.current,failures:[...this.current.failures]}:null,history:this.history.map(x=>({...x,failures:[...x.failures]}))};}
}
