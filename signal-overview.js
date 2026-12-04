export function addSignalOverview(document){
 const panel=document.getElementById('panel-link');if(!document.getElementById('automaticMode'))return;
 const overview=document.createElement('div');overview.className='signal-overview';
 let content=`<div class="signal-card receive-card"><div class="signal-direction"><strong>RECEIVE</strong><span>PLANTA → SIMULINK</span></div><div class="signal-vector"><span><b>1</b> Tiempo <small>s</small></span><span><b>2</b> Altura <small>m</small></span><span><b>3</b> Velocidad <small>m/s</small></span></div></div><div class="signal-card send-card"><div class="signal-direction"><strong>SEND</strong><span>SIMULINK → PLANTA</span></div><div class="signal-vector"><span><b>1</b> Mando <small>0–1</small></span><span><b>2</b> Referencia <small>m</small></span></div></div>`;
 if(document.body.dataset.system==='pivot')content=content.replace('Altura <small>m</small>','Ángulo <small>rad</small>').replace('Velocidad <small>m/s</small>','Vel. angular <small>rad/s</small>').replace('Referencia <small>m</small>','Referencia <small>rad</small>');overview.innerHTML=content;panel.prepend(overview);
}
