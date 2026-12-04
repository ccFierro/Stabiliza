// Integration check against Chromium, including the packaged application.
const fs = require('node:fs/promises');
const path = require('node:path');
const { app } = require('electron');
const net = require('node:net');
async function checkNativeLink(window,origin){
  const js=code=>window.webContents.executeJavaScript(code);
  await window.loadURL(origin+'/index.html');
  await js("document.getElementById('focusMode').click()");
  const visible=await js("(()=>{const r=document.getElementById('scene').getBoundingClientRect();return r.width>300&&r.height>200&&r.left>=0&&r.right<=innerWidth})()");
  if(!visible)throw Error('Solo planta no muestra la escena');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-focus.png'),(await window.webContents.capturePage()).toPNG());
  await js("document.getElementById('focusMode').click();document.getElementById('tab-activity').click()");
  if(await js("document.querySelectorAll('#activityControls input[type=range]').length")!==4)throw Error('Faltan sliders de actividad');
  await new Promise(r=>setTimeout(r,300));await fs.writeFile(path.join(process.cwd(),'dist','preview-activity.png'),(await window.webContents.capturePage()).toPNG());
  window.setMinimumSize(320,500);window.setSize(700,850);await new Promise(r=>setTimeout(r,200));
  const narrow=await js("(()=>{const button=document.getElementById('toolsToggle');button.click();return getComputedStyle(document.getElementById('toolbox')).display!=='none'&&document.documentElement.scrollWidth<=innerWidth})()");
  if(!narrow)throw Error('No funciona el panel flotante');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-floating-tools.png'),(await window.webContents.capturePage()).toPNG());
  await js("document.getElementById('toolsToggle').click()");window.setMinimumSize(760,600);window.setSize(1440,960);
  await new Promise(r=>setTimeout(r,300));
  await js("document.getElementById('config-mass').value='10';document.getElementById('config-fanSpeed').value='6';document.getElementById('parameterForm').dispatchEvent(new Event('input',{bubbles:true}))");
  await new Promise(r=>setTimeout(r,700));
  if(await js("document.getElementById('physicalFeasibility').dataset.status")!=='impossible')throw Error('No actualiza viabilidad automáticamente');
  await window.reload();await new Promise(r=>setTimeout(r,500));
  if(await js("document.getElementById('config-mass').value")!=='10')throw Error('No recupera parámetros guardados');
  await js("document.getElementById('defaultParameters').click()");await new Promise(r=>setTimeout(r,200));
  await js("document.getElementById('tab-link').click();document.getElementById('automaticMode').checked=true;document.getElementById('automaticMode').onchange()");
  const tx=net.createConnection({host:'127.0.0.1',port:5061});
  await new Promise((r,j)=>{tx.once('connect',r);tx.once('error',j);});
  const rx=net.createConnection({host:'127.0.0.1',port:5062});
  const read=()=>new Promise((resolve,reject)=>{let b=Buffer.alloc(0);const timer=setTimeout(()=>reject(Error('Native timeout')),3000);const receive=d=>{b=Buffer.concat([b,d]);if(b.length>=24){clearTimeout(timer);rx.off('data',receive);resolve(b);}};rx.on('data',receive);});
  try{
    let measurement=await read();
    for(let i=0;i<2000;i++){const frame=Buffer.alloc(16);frame.writeDoubleLE(Math.max(0,Math.min(1,.6+.5*(.5-measurement.readDoubleLE(8)))));frame.writeDoubleLE(.5,8);const reply=read();tx.write(frame);measurement=await reply;}
    await new Promise(r=>setTimeout(r,150));
    await js("document.getElementById('tab-data').click()");
    await new Promise(r=>setTimeout(r,350));
    const summary=await js("document.getElementById('assessmentSummary').textContent");
    if(!summary.includes('Fuera de criterio'))throw Error('No evalua el sobreimpulso del ensayo');
    await js("document.querySelector('.assessment').scrollIntoView()");
    await fs.writeFile(path.join(process.cwd(),'dist','preview-assessment.png'),(await window.webContents.capturePage()).toPNG());
    await js("document.getElementById('tab-link').click()");
    await new Promise(r=>setTimeout(r,350));
    await fs.writeFile(path.join(process.cwd(),'dist','preview-native-link.png'),(await window.webContents.capturePage()).toPNG());
  }finally{tx.destroy();rx.destroy();}
  await js("document.getElementById('automaticMode').checked=false;document.getElementById('automaticMode').onchange()");
}
exports.run = async (window, origin) => {
  const results = [];
  const errors = [];
  window.webContents.on('console-message', (_event, level, message) => { if (level === 3) errors.push(message); });
  await window.loadURL(`${origin}/update.html`);
  const updateDeadline=Date.now()+10000;
  let splashReady=false;
  do {
    splashReady=await window.webContents.executeJavaScript(`document.getElementById('version').textContent.includes(${JSON.stringify(app.getVersion())})`);
    if(splashReady)break;
    await new Promise(resolve=>setTimeout(resolve,100));
  } while(Date.now()<updateDeadline);
  if(!splashReady)throw new Error('La pantalla de actualización no recibió el estado por IPC');
  window.webContents.send('updates:state',{stage:'downloading',progress:55,startup:true,version:app.getVersion(),target:'siguiente versión'});
  await new Promise(resolve=>setTimeout(resolve,300));
  const displayedProgress=await window.webContents.executeJavaScript("document.getElementById('track').getAttribute('aria-valuenow')");
  if(displayedProgress!=='55')throw new Error('No se actualiza la barra de progreso');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-update.png'),(await window.webContents.capturePage()).toPNG());
  const galleryLoaded=new Promise(resolve=>window.webContents.once('did-finish-load',resolve));
  await window.webContents.executeJavaScript("document.getElementById('continue').click()");
  await galleryLoaded;
  if(window.webContents.getURL()!==`${origin}/gallery.html`)throw new Error('El inicio no lleva a la galería');
  const sections=await window.webContents.executeJavaScript("[...document.querySelectorAll('.section-card')].map(a=>a.getAttribute('href'))");
  if(sections.length!==0||await window.webContents.executeJavaScript("document.querySelectorAll('.scene-card').length")!==8)throw Error('Inicio debe mostrar las ocho plantas');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-home.png'),(await window.webContents.capturePage()).toPNG());
  window.setMinimumSize(320,500);window.setSize(390,850);
  await new Promise(resolve=>setTimeout(resolve,200));
  if(!await window.webContents.executeJavaScript('document.documentElement.scrollWidth<=innerWidth'))throw Error('Inicio desborda');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-home-mobile.png'),(await window.webContents.capturePage()).toPNG());
  window.setMinimumSize(760,600);window.setSize(1440,960);
  await window.loadURL(`${origin}/gallery.html?section=exercises`);
  const models=await window.webContents.executeJavaScript("[...document.querySelectorAll('[data-model]')].map(a=>({id:a.dataset.model,href:a.getAttribute('href'),name:a.querySelector('h2').textContent}))");
  if(models.length!==8||new Set(models.map(m=>m.id)).size!==8)throw Error('Catalogo de ejercicios incompleto');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-catalogue.png'),(await window.webContents.capturePage()).toPNG());
  for(const model of models){
    await window.loadURL(`${origin}/${model.href}`);
    if(await window.webContents.executeJavaScript("document.getElementById('exerciseName').textContent")!==model.name)throw Error('Enlace incorrecto: '+model.id);
  }
  await window.loadURL(`${origin}/gallery.html?section=plants`);
  await window.loadURL(origin+'/stability.html');
  if(!await window.webContents.executeJavaScript("!document.getElementById('reference').open && document.querySelectorAll('#routhTable tbody tr').length===4 && !!document.getElementById('worksheet')"))throw Error('Fallo ejercicio estabilidad');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-routh.png'),(await window.webContents.capturePage()).toPNG());
  await window.webContents.executeJavaScript("document.querySelector('[name=prediction]').value='Prueba de borrador';document.querySelector('[name=prediction]').dispatchEvent(new Event('input',{bubbles:true}))");
  await window.reload();
  await new Promise(resolve=>setTimeout(resolve,250));
  if(!await window.webContents.executeJavaScript("document.querySelector('[name=prediction]').value==='Prueba de borrador'"))throw Error('No conserva respuestas');
  await window.webContents.executeJavaScript("localStorage.removeItem('estabiliza-routh-case-01');document.querySelector('[name=prediction]').value=''");
  await window.webContents.executeJavaScript("document.getElementById('reference').open=true;document.getElementById('reference').scrollIntoView()");
  await fs.writeFile(path.join(process.cwd(),'dist','preview-stability.png'),(await window.webContents.capturePage()).toPNG());
  window.setMinimumSize(320,500);window.setSize(390,850);
  await new Promise(resolve=>setTimeout(resolve,200));
  if(!await window.webContents.executeJavaScript('document.documentElement.scrollWidth<=innerWidth'))throw Error('Estabilidad desborda');
  window.setMinimumSize(760,600);window.setSize(1440,960);
  await window.loadURL(origin+'/gallery.html?section=plants');
  const cards=await window.webContents.executeJavaScript("[...document.querySelectorAll('.scene-card')].map(a=>({system:a.dataset.scene,route:a.getAttribute('href')}))");
  if(cards.length!==8||new Set(cards.map(c=>c.system)).size!==8)throw new Error('La galería no contiene las ocho plantas');
  if(cards.filter(c=>c.route).length!==2)throw new Error('Solo bola y pivote deben abrir');
  const noPlant=await window.webContents.executeJavaScript('typeof window.estabiliza === "undefined"');
  if(!noPlant)throw new Error('Hay una planta ejecutándose detrás de la galería');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-gallery.png'),(await window.webContents.capturePage()).toPNG());
  window.setMinimumSize(320,500);window.setSize(390,850);
  await new Promise(resolve=>setTimeout(resolve,200));
  const fits=await window.webContents.executeJavaScript('document.documentElement.scrollWidth<=innerWidth');
  if(!fits)throw new Error('La galería desborda en una pantalla estrecha');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-gallery-mobile.png'),(await window.webContents.capturePage()).toPNG());
  window.setMinimumSize(760,600);window.setSize(1440,960);
  for (const {route,system} of cards.filter(c=>c.route)) {
    await window.loadURL(origin+route);
    const deadline = Date.now()+10000;
    let state;
    do {
      state = await window.webContents.executeJavaScript('window.estabiliza?.readMeasurement()');
      if (state) break;
      await new Promise(resolve=>setTimeout(resolve,100));
    } while(Date.now()<deadline);
    if (state?.system !== system) throw new Error(`No se inicializó ${system}`);
    const back=await window.webContents.executeJavaScript("document.querySelector('.back-home').getAttribute('href')");
    if(back!=='/gallery.html')throw new Error(`Falta el acceso a la galería en ${system}`);
    const isolated = await window.webContents.executeJavaScript('typeof require === "undefined" && typeof process === "undefined"');
    if (!isolated) throw new Error('Node expuesto en la interfaz');
    const updatesProtected=await window.webContents.executeJavaScript("window.desktopUpdates.state().then(()=>false,()=>true)");
    if(!updatesProtected)throw new Error('La planta puede invocar el actualizador');
    const layout = await window.webContents.executeJavaScript('({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})');
    const title = window.getTitle();
    if (!title.includes(`v${app.getVersion()}`)) throw new Error(`Versión ausente del título en ${system}`);
    results.push({system,isolated,layout,title});
    if (system==='ball' || system==='twin') {
      await new Promise(resolve=>setTimeout(resolve,300));
      await fs.writeFile(path.join(process.cwd(),'dist',`preview-${system}.png`),(await window.webContents.capturePage()).toPNG());
    }
  }
  await window.loadURL(origin+'/index.html');


  await checkNativeLink(window,origin);
  results.push({nativeTCP:true,assessment:true});
  await window.loadURL(`${origin}/exercises.html`);
  await new Promise(resolve=>setTimeout(resolve,250));
  const learning=await window.webContents.executeJavaScript(`(async()=>{
    const $=id=>document.getElementById(id);
    const exercises=[...document.querySelectorAll('[data-exercise]')];
    if(exercises.length!==8)throw Error('Faltan ejercicios');
    for(const button of exercises){button.click();$('randomize').click();if(document.querySelectorAll('.signal-line').length<3||$('status').classList.contains('error'))throw Error('Fallo al generar '+button.dataset.exercise);}
    const saved={format:'estabiliza-exercise',version:1,model:'rc',parameters:{u:12,R1:1200,R2:3500,C:.00045},duration:12,initial:'zero',input:'step-at-zero'};
    const caseTransfer=new DataTransfer();caseTransfer.items.add(new File([JSON.stringify(saved)],'ejercicio.json',{type:'application/json'}));
    $('loadCase').files=caseTransfer.files;await $('loadCase').onchange({target:$('loadCase')});
    if($('p-R1').value!=='1200'||!$('exerciseName').textContent.includes('R₁'))throw Error('No se recupera el ejercicio');
    exercises.find(b=>b.dataset.exercise==='rl').click();
    if($('exercisePicker').open)throw Error('Selector abierto al iniciar');
    $('chooseExercise').click();if(!$('exercisePicker').open)throw Error('No abre selector');$('closePicker').click();
    if(!document.querySelector('#equation mfrac'))throw Error('Falta formato matematico');
    if($('importCSV')||$('hints')||$('restore'))throw Error('Controles retirados siguen presentes');
    $('legend').firstElementChild.click();if(document.querySelectorAll('.signal-line').length!==2)throw Error('Leyenda no oculta');
    $('legend').firstElementChild.click();$('separate').click();
    if(document.querySelectorAll('.plot').length!==3)throw Error('No separa graficos');
    $('combined').click();if(document.querySelectorAll('.plot').length!==1)throw Error('No agrupa graficos');
    document.querySelector('[data-exercise="lc"]').click();
    if(document.querySelectorAll('.equation-row').length!==2)throw Error('Faltan ecuaciones LC');
    if(!document.querySelector('#equation msubsup')||document.querySelectorAll('.requested-output').length!==2)throw Error('Falta integral o solicitud');
    const cards=[...document.querySelector('.main-column').children];
    if(!cards[1].classList.contains('exercise-details')||!cards[1].querySelector('.request-card'))throw Error('Orden incorrecto');
    document.querySelector('.parameter-links [data-parameter="L1"]').click();
    if(document.activeElement.id!=='p-L1')throw Error('No enlaza parametro');
    if(!document.querySelector('.equation-constant.parameter-active'))throw Error('No resalta constante');
    document.activeElement.blur();
    return {exercises:8,equations:true,combined:true,legend:true,parameterLinks:true};
  })()`);
  await new Promise(resolve=>setTimeout(resolve,200));
  await fs.writeFile(path.join(process.cwd(),'dist','preview-exercises.png'),(await window.webContents.capturePage()).toPNG());
  await window.webContents.executeJavaScript("document.querySelector('[data-exercise=\"masses\"]').click();document.querySelector('.exercise-details').scrollIntoView({block:'start'})");
  await new Promise(resolve=>setTimeout(resolve,200));
  await fs.writeFile(path.join(process.cwd(),'dist','preview-requests.png'),(await window.webContents.capturePage()).toPNG());
  await window.webContents.executeJavaScript("document.getElementById('plots').scrollIntoView({block:'start'})");
  await new Promise(resolve=>setTimeout(resolve,200));
  await fs.writeFile(path.join(process.cwd(),'dist','preview-exercise-plots.png'),(await window.webContents.capturePage()).toPNG());
  await window.webContents.executeJavaScript('scrollTo(0,0)');
  window.setMinimumSize(320,500);window.setSize(390,850);
  await new Promise(resolve=>setTimeout(resolve,200));
  if(!await window.webContents.executeJavaScript('document.documentElement.scrollWidth<=innerWidth'))throw Error('Modelamiento desborda en móvil');
  await fs.writeFile(path.join(process.cwd(),'dist','preview-exercises-mobile.png'),(await window.webContents.capturePage()).toPNG());
  results.push(learning);
  await fs.writeFile(path.join(process.cwd(),'dist','smoke-results.json'),JSON.stringify({results,errors},null,2));
  if(errors.length) throw new Error(errors.join('\n'));
};
