export function createSceneView({document,window,width=()=>660}){
 const $=id=>document.getElementById(id),svg=$('apparatus'),scene=$('scene');let zoom=1,cx=330,cy=255,drag=null;
 const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
 function update(){const w=width()*1.1/zoom,h=590/zoom;svg.setAttribute('viewBox',`${cx-w/2} ${cy-h/2} ${w} ${h}`);$('zoomValue').textContent=`${Math.round(zoom*100)} %`;$('zoomOut').disabled=zoom<=.75;$('zoomIn').disabled=zoom>=3;}
 function zoomTo(value){zoom=limit(value,.75,3);update();}
 $('zoomIn').onclick=()=>zoomTo(zoom+.25);$('zoomOut').onclick=()=>zoomTo(zoom-.25);$('zoomReset').onclick=()=>{zoom=1;cx=330;cy=255;update();};
 scene.addEventListener('wheel',event=>{if(event.target.closest?.('button, summary, input, select'))return;event.preventDefault();zoomTo(zoom*(event.deltaY<0?1.12:1/1.12));},{passive:false});
 svg.addEventListener('pointerdown',event=>{if(event.button!==0)return;drag={x:event.clientX,y:event.clientY};svg.setPointerCapture?.(event.pointerId);svg.classList.add('panning');});
 svg.addEventListener('pointermove',event=>{if(!drag)return;const rect=svg.getBoundingClientRect(),scale=Math.max((width()*1.1/zoom)/rect.width,(590/zoom)/rect.height);cx-=(event.clientX-drag.x)*scale;cy-=(event.clientY-drag.y)*scale;drag={x:event.clientX,y:event.clientY};update();});
 for(const type of ['pointerup','pointercancel','lostpointercapture'])svg.addEventListener(type,()=>{drag=null;svg.classList.remove('panning');});
 window.addEventListener('resize',update);update();return update;
}
