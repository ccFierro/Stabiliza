const descriptions={height:'Recorrido vertical disponible para el centro de la bola.',mass:'Masa del objeto; una masa mayor requiere más fuerza para sostenerlo.',fanSpeed:'Velocidad máxima del aire en la base con el mando al 100 %.',fanTau:'Tiempo característico con que el ventilador responde a un cambio de mando.',drag:'Determina la fuerza aerodinámica producida por la velocidad relativa del aire.',decay:'Indica cuánto disminuye la velocidad del aire con la altura.',armMass:'Masa del brazo; influye en el peso y la inercia.',motorMass:'Masa del motor situado en el brazo.',length:'Longitud del elemento mecánico.',maxThrust:'Empuje máximo disponible para mover el sistema.',damping:'Resistencia al movimiento que disipa energía.',motorTau:'Tiempo característico de respuesta del motor.',angleLimit:'Límite mecánico permitido para el ángulo.'};
export function parameterHelp(field){
 const details=document.createElement('details');details.className='parameter-help';
 const summary=document.createElement('summary');summary.textContent='i';summary.setAttribute('aria-label',`Información sobre ${field.label}`);
 const activityDescriptions={activityDeadline:'Tiempo máximo para entrar definitivamente a la banda.',activityTolerance:'Porcentaje de la referencia usado para calcular la banda aceptable.',activityHold:'Tiempo continuo que debe permanecer dentro de la banda para confirmar el resultado.',activityOvershoot:'Exceso permitido respecto a la amplitud del cambio de referencia.'};
 const info=document.createElement('span');info.textContent=(descriptions[field.key]||activityDescriptions[field.key]||`${field.label}: parámetro de la planta, expresado en ${field.unit}.`)+` Rango: ${field.min} a ${field.max} ${field.unit}.`;
 details.append(summary,info);return details;
}
export function createParameterControl(field,value){
 const group=document.createElement('div');group.className='parameter-item slider-item';
 const label=document.createElement('label');label.htmlFor=`config-${field.key}`;label.textContent=field.label;
 const input=document.createElement('input');Object.assign(input,{id:`config-${field.key}`,name:field.key,type:'number',min:field.min,max:field.max,step:field.step,required:true,value});input.setAttribute('aria-label',`${field.label} (${field.unit})`);
 const unit=document.createElement('span');unit.className='slider-unit';unit.textContent=field.unit;
 const bubble=document.createElement('div');bubble.className='slider-bubble';bubble.append(input,unit);
 const range=document.createElement('input');Object.assign(range,{id:`range-${field.key}`,type:'range',min:field.min,max:field.max,step:field.step,value});range.setAttribute('aria-label',`Ajustar ${field.label} (${field.unit})`);
 const limits=document.createElement('div');limits.className='slider-limits';const min=document.createElement('span'),max=document.createElement('span');min.textContent=field.min+' '+field.unit;max.textContent=field.max+' '+field.unit;limits.append(min,max);
 range.oninput=()=>{input.value=range.value;};input.oninput=()=>{if(Number.isFinite(Number(input.value))&&input.value!=='')range.value=input.value;};
 group.append(label,parameterHelp(field),bubble,limits,range);return group;
}
export function resetParameterControls(fields,values,document){for(const field of fields){const value=values[field.key]/field.scale;document.getElementById(`config-${field.key}`).value=value;document.getElementById(`range-${field.key}`).value=value;}}
