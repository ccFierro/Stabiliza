const form=document.getElementById('worksheet'),status=document.getElementById('saveStatus'),key='estabiliza-routh-case-01';
const fields=['interval','stable','boundary','unstable','prediction','conclusion'];
try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const name of fields)if(typeof saved?.[name]==='string')form.elements[name].value=saved[name];}catch{status.textContent='No se pudo recuperar el borrador. Puedes descargar tus respuestas.';}
const answers=()=>Object.fromEntries(fields.map(name=>[name,form.elements[name].value]));
form.addEventListener('submit',e=>e.preventDefault());
form.addEventListener('input',()=>{try{localStorage.setItem(key,JSON.stringify(answers()));status.textContent='Borrador guardado en este navegador. Sin corrección automática.';}catch{status.textContent='No se pudo guardar el borrador. Descarga tus respuestas antes de salir.';}});
document.getElementById('downloadNotes').onclick=()=>{
 const a=answers(),text=`ESTABILIZA · CASO 01 · ROUTH\nPlanta: G(s) = 1/[s(s+2)(s+4)]\nRealimentación negativa unitaria, K > 0.\n\nIntervalo: ${a.interval}\nK estable: ${a.stable}\nK frontera: ${a.boundary}\nK inestable: ${a.unstable}\n\nJustificación y predicción:\n${a.prediction}\n\nConclusión después de simular:\n${a.conclusion}\n`;
 const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'})),link=document.createElement('a');link.href=url;link.download='estabiliza-routh-respuestas.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
