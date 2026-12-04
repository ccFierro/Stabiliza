// SI units. Reachability is a static force balance, not a stability proof.
export function ballFeasibility(p,r){
 const speed=Math.sqrt(p.mass*p.gravity/p.drag),required=speed*Math.exp(p.decay*r)/p.fanSpeed;
 const maxHeight=p.decay>0?Math.log(p.fanSpeed/speed)/p.decay:(p.fanSpeed>=speed?Infinity:-Infinity);
 const inside=Number.isFinite(r)&&r>0&&r<p.height;
 return {reference:r,required,headroom:1-required,maxHeight:Number.isFinite(maxHeight)?Math.max(0,Math.min(p.height,maxHeight)):(maxHeight>0?p.height:0),
  status:!inside?'outside':required>1+1e-9?'impossible':required>=.8?'limited':'feasible'};
}
export class ControlAssessment {
 constructor(){this.reset();}
 reset(){this.segments=[];this.current=null;this.events=[];}
 begin(t,y,r,kind='reference'){
  if(this.current)this.segments.push(this.result());
  if(this.segments.length>100)this.segments.shift();
  this.current={start:t,initial:y,r,kind,duration:0,iae:0,ise:0,saturation:0,effort:0,variation:0,previousU:null,peak:0,band:Math.max(.005,.02*Math.abs(r-y)),entry:null,tail:[],contacts:0};
 }
 add(t,y,u,r,dt,height){
  if(!this.current||Math.abs(this.current.r-r)>1e-9)this.begin(t-dt,y,r);
  const c=this.current,e=r-y;c.duration=t-c.start;c.iae+=Math.abs(e)*dt;c.ise+=e*e*dt;c.effort+=u*u*dt;
  c.saturation+=(u<=.001||u>=.999)?dt:0;c.variation+=c.previousU===null?0:Math.abs(u-c.previousU);c.previousU=u;
  c.peak=Math.max(c.peak,(r>=c.initial?1:-1)*(y-r));
  if(Math.abs(e)>c.band)c.entry=null;else if(c.entry===null)c.entry=t;
  if(y<=1e-8||y>=height-1e-8)c.contacts+=dt;
  c.tail.push({t,e,dt});while(c.tail.length&&c.tail[0].t<t-2+1e-9)c.tail.shift();
 }
 perturb(t,y,r,kind){this.events.push({time:t,kind});this.begin(t,y,r,'perturbation: '+kind);}
 result(){const c=this.current;if(!c)return null;const tailDuration=c.tail.reduce((a,b)=>a+b.dt,0);
  return {reference:c.r,kind:c.kind,start:c.start,duration:c.duration,band:c.band,settlingTime:c.entry!==null&&c.duration+c.start-c.entry>=1-1e-9?c.entry-c.start:null,
   overshootPercent:Math.abs(c.r-c.initial)>1e-8?100*c.peak/Math.abs(c.r-c.initial):null,maxExcess:c.peak,
   tailMeanAbsError:tailDuration>=1.99?c.tail.reduce((a,b)=>a+Math.abs(b.e)*b.dt,0)/tailDuration:null,
   iae:c.iae,ise:c.ise,effort:c.effort,variation:c.variation,saturationPercent:c.duration?100*c.saturation/c.duration:0,contactSeconds:c.contacts};
 }
 report(){return {segments:this.segments,current:this.result(),events:this.events.slice(-100)};}
}
