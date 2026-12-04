import {exercises} from './exercise-models.js';
const scenes=[
  {id:'ball',name:'Bola levitadora',type:'Neumática',href:'/index.html',description:'Regula el flujo de aire y observa la altura de una bola dentro del tubo.',input:'Ventilador',output:'Altura',drawing:'<rect x="130" y="24" width="60" height="152" rx="8" class="glass"/><path d="M138 34v130m44-130v130" class="shine"/><rect x="124" y="20" width="72" height="9" rx="3" class="metal"/><circle cx="160" cy="86" r="15" class="accent ball"/><path d="M151 81q7-7 15-3" class="shine"/><path d="M145 146v-13m15 16v-15m15 12v-13" class="flow"/><rect x="113" y="176" width="94" height="24" rx="6" class="metal"/><path d="M127 184l33 3 33-3m-33 3v9" class="dark"/>'},
  {id:'pivot',name:'Motor con pivote',type:'Mecánica',href:'/pivot.html',description:'Equilibra el peso del brazo con el empuje de una hélice.',input:'Motor',output:'Ángulo',drawing:'<path d="M80 149l-15 45h30z" class="metal"/><g transform="rotate(-18 80 145)"><rect x="78" y="140" width="158" height="9" rx="4" class="metal"/><rect x="211" y="113" width="23" height="27" rx="4" class="accent"/><path d="M223 114v-11m-31 0h62" class="dark"/><path d="M214 160v15m17-15v15" class="flow"/></g><circle cx="80" cy="145" r="10" class="joint"/><path d="M63 194h39" class="dark"/>'},
  {id:'pendulum',name:'Péndulo invertido',type:'Mecánica',href:'/lab.html?system=pendulum',description:'Mantén la barra vertical desplazando el carro sobre un riel.',input:'Fuerza del carro',output:'Ángulo y posición',drawing:'<path d="M55 164h210m-190 0v28m170-28v28" class="rail"/><rect x="115" y="137" width="80" height="23" rx="6" class="metal"/><circle cx="130" cy="163" r="7" class="wheel"/><circle cx="181" cy="163" r="7" class="wheel"/><path d="M156 138l24-96" class="rod"/><circle cx="180" cy="42" r="8" class="accent"/><circle cx="156" cy="137" r="9" class="joint"/><path d="M100 115h-30m0 0 8-5m-8 5 8 5" class="flow"/>'},
  {id:'boiler',name:'Caldera de vapor',type:'Térmica',href:'/lab.html?system=boiler',description:'Explora cómo la calefacción y la alimentación afectan al vapor.',input:'Calor y alimentación',output:'Presión y nivel',drawing:'<rect x="101" y="60" width="118" height="117" rx="22" class="metal"/><path d="M111 118q24-9 49 0t49 0v34q0 15-15 15h-68q-15 0-15-15z" class="water"/><path d="M145 60V38h63m-107 53H72v37" class="pipe"/><circle cx="185" cy="88" r="15" class="joint"/><path d="M185 88l7-7m-68 103h86" class="dark"/><path d="M130 201q-10-12 0-22m30 22q-10-12 0-22m30 22q-10-12 0-22" class="warm"/>'},
  {id:'maglev',name:'Levitación magnética',type:'Electromagnética',href:'/lab.html?system=maglev',description:'Ajusta la tensión de la bobina para suspender una esfera metálica.',input:'Tensión de bobina',output:'Separación',drawing:'<path d="M100 193V35h120v158" class="rail"/><rect x="135" y="42" width="50" height="40" rx="5" class="metal"/><path d="M128 48h64m-64 9h64m-64 9h64m-64 9h64" class="coil"/><rect x="146" y="81" width="28" height="12" rx="3" class="accent"/><path d="M139 105q-10 26 2 38m40-38q10 26-2 38" class="field"/><circle cx="160" cy="132" r="17" class="accent ball"/><path d="M151 125q8-6 15-2" class="shine"/><rect x="90" y="193" width="140" height="10" rx="4" class="metal"/>'},
  {id:'tanks',name:'Estanques acoplados',type:'Hidráulica',href:'/lab.html?system=tanks',description:'Estudia los niveles y el intercambio de agua entre dos estanques.',input:'Bomba',output:'Niveles',drawing:'<rect x="66" y="54" width="77" height="132" rx="8" class="glass"/><rect x="180" y="54" width="77" height="132" rx="8" class="glass"/><path d="M72 102q16-5 32 0t33 0v77H72zM186 133q16-5 32 0t33 0v46h-65z" class="water"/><path d="M143 170h37m77 0h22v26M103 54V35H48v49" class="pipe"/><path d="M76 65v20m114-20v49" class="shine"/>'},
  {id:'beam',name:'Balancín con bola',type:'Mecánica',href:'/lab.html?system=beam',description:'Inclina la barra para llevar la bola a una posición de equilibrio.',input:'Torque',output:'Posición de la bola',drawing:'<path d="M160 142l-25 51h50z" class="metal"/><g transform="rotate(-9 160 139)"><rect x="55" y="133" width="210" height="11" rx="4" class="metal"/><path d="M57 132v-10m206 10v-10" class="dark"/><circle cx="196" cy="117" r="15" class="accent ball"/><path d="M186 113q8-7 16-2" class="shine"/></g><circle cx="160" cy="140" r="9" class="joint"/><path d="M127 193h66" class="dark"/>'},
  {id:'twin',name:'Doble hélice',type:'Mecánica',href:'/lab.html?system=twin',description:'Combina dos empujes para controlar la inclinación del balancín.',input:'Dos motores',output:'Ángulo',drawing:'<path d="M160 142l-25 51h50z" class="metal"/><g transform="rotate(-7 160 138)"><rect x="63" y="133" width="194" height="11" rx="4" class="metal"/><rect x="65" y="106" width="22" height="27" rx="4" class="accent"/><rect x="233" y="106" width="22" height="27" rx="4" class="accent"/><path d="M76 106v-12m-27 0h54m141 12v-12m-27 0h54" class="dark"/><path d="M70 156v14m12-14v14m155-14v14m12-14v14" class="flow"/></g><circle cx="160" cy="138" r="9" class="joint"/><path d="M127 193h66" class="dark"/>'}
];
const gallery=document.getElementById('gallery');
const section=new URLSearchParams(location.search).get('section')||'plants';
const svg=drawing=>`<svg viewBox="0 0 320 220" aria-hidden="true">${drawing}</svg>`;
const circuit='<path d="M65 160V65h35l6-10 12 20 12-20 12 20 6-10h57v38m0 18v39H65m120-57h40m-40 18h40" class="dark"/><circle cx="65" cy="115" r="20" class="joint"/><path d="M57 109h16m-8-8v16" class="flow"/><path d="M98 184h143" class="rail"/>';
const mechanical='<path d="M48 70v90m0-45h20l8-12 12 24 12-24 12 24 8-12h22m58 0h24l8-12 12 24 12-24 12 24 8-12h14v-45m0 45v45M42 166h250" class="dark"/><rect x="142" y="88" width="58" height="58" rx="8" class="accent"/><circle cx="154" cy="157" r="6" class="wheel"/><circle cx="188" cy="157" r="6" class="wheel"/>';
function heading(title,description){
  document.getElementById('pageTitle').textContent=title;
  document.getElementById('pageDescription').textContent=description;
  document.getElementById('sectionLabel').textContent=title;
  document.getElementById('breadcrumb').hidden=false;
  document.title=`STBLZ — ${title}`;
}
if(section==='plants'){
heading('Laboratorio de plantas 2D','Selecciona una planta para configurar su física y observar su respuesta.');
 document.getElementById('breadcrumb').hidden=true;
for(const [index,scene] of scenes.entries()){
  const enabled=scene.id==='ball'||scene.id==='pivot';
  const link=document.createElement(enabled?'a':'article');link.className='scene-card';link.dataset.scene=scene.id;
  if(enabled)link.href=scene.href;else link.setAttribute('aria-disabled','true');
  link.setAttribute('aria-labelledby',`name-${scene.id}`);
  link.innerHTML=`<div class="thumbnail"><svg viewBox="0 0 320 220" aria-hidden="true">${scene.drawing}</svg>${enabled?'<span class="enter" aria-hidden="true">↗</span>':''}</div><div class="card-body"><h2 id="name-${scene.id}">${scene.name}</h2><span class="order-label">${enabled?'TCP Send / Receive en escritorio':'Pr\u00f3ximamente'}</span></div>`;
  gallery.append(link);
}
}else if(section==='stability'){
  heading('Polos y estabilidad','Construye el modelo en Simulink y comprueba su respuesta.');
  gallery.innerHTML=`<a class="scene-card" href="stability.html"><div class="thumbnail">${svg(mechanical)}<span class="enter" aria-hidden="true">↗</span></div><div class="card-body"><h2>Estabilidad con Routh</h2><span class="order-label">Caso 01 · Ganancia y lazo cerrado</span></div></a>`;
}else if(section==='exercises'){
  heading('Ejercicios de modelamiento','Sistemas eléctricos y mecánicos.');
  for(const exercise of exercises){
    const card=document.createElement('a');card.className='scene-card exercise-card';card.dataset.model=exercise.id;
    card.href=`exercises.html?exercise=${exercise.id}`;
    card.innerHTML=`<div class="thumbnail">${svg(exercise.group==='Eléctricos'?circuit:mechanical)}<span class="category">${exercise.group}</span><span class="enter" aria-hidden="true">↗</span></div><div class="card-body"><h2>${exercise.name}</h2><span class="order-label">${exercise.orderLabel||exercise.order+'º orden'}</span></div>`;
    gallery.append(card);
  }
}else{
  document.title='STBLZ — Inicio';
  gallery.classList.add('section-grid');
  const sections=[
    {id:'stability',title:'Polos y estabilidad',description:'Del modelo matemático a la respuesta del sistema.',count:'1 ejercicio',drawing:mechanical},
    {id:'exercises',title:'Ejercicios de modelamiento',description:'Ecuaciones, parámetros y respuesta temporal.',count:`${exercises.length} ejercicios`,drawing:circuit},
    {id:'plants',title:'Plantas de control',description:'Escenarios interactivos para estudiar el control.',count:'1 escenario disponible',drawing:scenes[0].drawing}
  ];
  for(const item of sections){
    const card=document.createElement('a');card.className=`section-card section-${item.id}`;card.href=`gallery.html?section=${item.id}`;
    card.innerHTML=`<div class="section-art">${svg(item.drawing)}<span class="section-count">${item.count}</span></div><div class="section-copy"><h2>${item.title}</h2><p>${item.description}</p><span class="section-action">Explorar <span aria-hidden="true">→</span></span></div>`;
    gallery.append(card);
  }
}
