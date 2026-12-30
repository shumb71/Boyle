// node tests/navigation-v108.cjs — sin red, sin credenciales ni datos del usuario
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(f,'utf8'),html=read('index.html');
const scripts=Array.from(html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi),m=>m[1]);
scripts.forEach(s=>new vm.Script(s));
const main=scripts.find(s=>s.includes('function abrirVariantes('));
const storage=()=>{
  const data=new Map();
  return {getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
};
const localStorage=storage(),sessionStorage=storage(),noop=()=>{};
function element(){
  const classes=new Set(),attrs={};
  return {style:{},dataset:{},children:[],textContent:'',value:'',open:false,
    set innerHTML(t){this.html=t;this.children=[]},get innerHTML(){return this.html||''},
    append(...items){this.children.push(...items)},appendChild(v){this.append(v)},
    replaceChildren(...items){this.children=items;this.options=items},
    setAttribute:(a,v)=>attrs[a]=v,getAttribute:a=>attrs[a],hasAttribute:a=>a in attrs,
    classList:{contains:c=>classes.has(c),add:c=>classes.add(c),remove:c=>classes.delete(c),
      toggle:(c,on)=>on?classes.add(c):classes.delete(c)},
    addEventListener:noop,querySelectorAll:()=>[],querySelector:()=>null};
}
function boot(useFixture=true){
  const ids=new Map(Array.from(html.matchAll(/\bid="([\w-]+)"/g),m=>[m[1],element()]));
  const el=id=>ids.get(id)||null;
  const document={getElementById:el,createElement:element,querySelectorAll:()=>[],querySelector:()=>null,addEventListener:noop,documentElement:element(),body:element()};
  const ctx=vm.createContext({document,localStorage,sessionStorage,console,assert,el,
    navigator:{onLine:false},setInterval:noop,clearInterval:noop,setTimeout:noop,clearTimeout:noop,
    addEventListener:noop,confirm:()=>true,alert:msg=>{throw Error(msg)},
    ActivityUI:{data:()=>({days:{},pending:new Set()}),render:noop,isReady:()=>false},Warmup:{refresh:noop,halted:()=>false},fbReady:false,fbUser:null,actualizarDotSync:noop,Option:function(text,value){return {text,value}},
    TrailLinkUI:{done:()=>false,linked:()=>false,refresh:noop},Recovery2:require('../recovery2.js')});
  ctx.window=ctx;
  const run=s=>vm.runInContext(s,ctx,{filename:'entreno-test.js'});
  run(read('trail-plan.js'));
  run(read('recovery-ui.js'));
  run(main);
  run(scripts.find(s=>s.includes('function rdRefsBtnHtml(')));
  if(!useFixture)return run;
  run(`ST.programaActivo='2026'; ST.diasProg2026='3'; ST.dia=2; ST.sem=4; ST.planDia={[hoyLocal()]:'D1'};
    aplicarProgramaActivo(); renders.entreno();`);
  return run;
}
// La pantalla de configuración no debe cambiar la rutina que ya esté guardada.
const config=html.slice(html.indexOf('id="s-config"'),html.indexOf('id="s-biblio"'));
assert.deepEqual(Array.from(config.matchAll(/class="card cfg-group" id="cfg-([a-z]+)"/g),m=>m[1]),
  ['training','data','personal','advanced']);
assert.doesNotMatch(config,/Mi Excel|[Pp]rograma activo|[Pp]rograma externo|[Aa]nalytics|Borrar todos los datos/);
assert.doesNotMatch(html,/analytics-sync|syncAnalytics|boyleAnalytics|selector-programa|fetch(?:Programa|Ejercicios|Protocolos)Externo|renderProgramaExtStatus|repo-programa-input|drive_link/);
for(const control of ['cfg-anclaje-fecha','vault-pass','vault-file','backup-verify-now','backup-simulate',
  'boyle-diag-open','input-restore-json','drawer-settings-options','cfg-rd-token','cfg-check-user']){
  assert.equal(config.split('id="'+control+'"').length,2,control);
}
assert.ok(config.includes('onclick="exportar()"'));
const fresh=boot(false);
assert.equal(fresh('progKeyActual()'),'2026-3');
for(const [programaActivo,diasProg2026,expected] of [['2016','4','2016'],['2026','4','2026-4'],['2026','3','2026-3']]){
  localStorage.setItem('jose_v9',JSON.stringify({programaActivo,diasProg2026,sem:6}));
  const saved=boot(false);
  assert.equal(saved('renders.config();progKeyActual()'),expected);
  assert.equal(saved('ST.sem'),6);
}
localStorage.removeItem('jose_v9');
const run=boot();
run(`
  const exercises=getBloquesHoy('D1').flatMap(b=>b.ejs);
  assert.ok(exercises.length>0);
  assert.equal((el('e-list').innerHTML.match(/abrirVariantes2/g)||[]).length,exercises.length);
  const base=exercises.find(e=>getVariantesEj(e).length===1);
  assert.ok(base);
  const selected='Prueba de variante';
  ST.historialFechas={
    '2026-07-14':{diaCiclo:3,semana:2,ejerciciosRealizados:[
      {ej:base,sets:[{p:120,r:2},{v:selected,p:21,r:5},{v:'Otra',p:49,r:3}]}]},
    '2026-07-15':{diaCiclo:4,semana:2,ejerciciosRealizados:[
      {ej:selected,sets:[{p:33,r:8}]},{ej:selected+' extra',sets:[{p:99,r:1}]}]}
  };
  ST.sets={
    ['p20260612_s2_d3_'+base]:ST.historialFechas['2026-07-14'].ejerciciosRealizados[0].sets,
    ['p20260612_s1_d1_'+selected]:[{p:19,r:6}],
    ['p20260612_s2_d4_'+selected+' extra']:[{p:66,r:8}],
    [diaKey(ST.dia,base)]:[{p:100,r:1}]
  };
  abrirVariantes(base);
  assert.equal(el('mo-var-list').children.length,1);
  el('mo-var-nueva-input').value=selected;
  addVarianteDesdeModal();
  assert.equal(getVarianteActual(base),selected);
  assert.match(el('e-list').innerHTML,/33×8/);
  assert.equal(getHistorialEjInline(base).map(h=>h.sets.map(s=>s.p)).join(';'),'33;21;19');
  assert.equal(getUltimaSesion(base).peso,33);
  abrirHistEj(base);
  assert.match(el('mo-hist-list').innerHTML,/21 kg/);
  openMo(base,1);
  assert.equal(el('m-p').value,'');
  assert.match(el('mo-ultima').textContent,/33 kg/);
  assert.equal(addVariant(base,'  PRUEBA DE  variante '),selected);
  assert.equal(getVariantesEj(base).length,2);
  assert.equal(removeVariant(base,base),false);
  assert.equal(localStorage.getItem('jose_v9')!==null,true);
`);
console.log('Alta, selección, última sesión, gráfica, variantes mixtas y nombres parecidos correctos.');
const again=boot();
again(`
  const base=Object.keys(ST.variantes).find(e=>ST.variantes[e]==='Prueba de variante');
  assert.ok(base);
  abrirVariantes(base);
  const items=el('mo-var-list').children;
  assert.equal(items[0].children.length,1);
  items[1].children[1].onclick();
  assert.equal(getVarianteActual(base),base);
  assert.equal(getVariantesEj(base).length,1);
  assert.ok(ST.historialFechas['2026-07-14']);
  assert.ok(!el('e-list').innerHTML.includes('33×8'));
`);
boot()(`
  const base=Object.keys(ST.variantesEliminadas)[0];
  assert.ok(!getVariantesEj(base).includes('Prueba de variante'));
  assert.equal(addVariant(base,'Prueba de variante'),'Prueba de variante');
  setVariante(base,'Prueba de variante');
  assert.equal(getUltimaSesion(base).peso,33);
  for(const prog of ['2016','2026']){
    for(const days of ['3','4']){
      ST.programaActivo=prog;ST.diasProg2026=days;aplicarProgramaActivo();renders.ciclo();
      for(const day of diasProgLista()){
        fijarDiaHoy(day);
        assert.equal(getDiaBoyle(),day);
        assert.match(el('e-list').innerHTML,/abrirVariantes2/);
      }
    }
  }
  const plan=JSON.stringify(ST.planDia);
  fijarDiaHoy('Trail');
  assert.equal(activeTrail().day,2);
  renders.entreno();
  assert.match(el('e-dia-picker').innerHTML,/>Trail</);
  assert.match(el('trail-title').textContent,/Carrera/);
  assert.equal(JSON.stringify(ST.planDia),plan);
  trailMark();
  leaveTrail();
  fijarDiaHoy('Trail');renders.entreno();
  assert.equal(activeTrail().day,4);
  assert.match(el('trail-title').textContent,/Cuestas/);
  programTab(true);loadTrailGuide();
  assert.equal(el('trail-frame').src,'./trail.html?v=15');
  fijarDiaHoy('D1');
  assert.equal(activeTrail(),null);
  assert.equal(el('s-entreno').classList.contains('trail-mode'),false);
  boyleOwner='test';
  renders.hoy();
  const today=el('boyle-hoy').innerHTML;
  assert.ok(today.indexOf('Valoración de hoy')>=0&&today.indexOf('Plan de hoy')>today.indexOf('Valoración de hoy'));
  assert.doesNotMatch(today,/disponibilidad/i);
  assert.match(boyleRecoveryHtml(false),/Disponibilidad/);
  renders.config();
`);
assert.doesNotMatch(html,/borrarDatos\(|Borrar todos los datos|id="(?:e-finisher-card|e-circuitos-card|e-enf-card|p-dia-detail|p-tabs|histprog-body|dnav-trail|s-trail)"/);
assert.ok(html.indexOf('id="trail-links-calendar"')>html.indexOf('id="cal-vacio"'));
assert.ok(html.indexOf('id="cal-det-trail"')>html.indexOf('id="cal-nota-input"'));
assert.ok(html.indexOf('id="trail-frame"')>html.indexOf('id="trail-program"')&&html.indexOf('id="trail-frame"')<html.indexOf('id="c-list"'));
console.log('Persistencia, eliminación, recuperación del histórico, Fuerza, Trail, Hoy y Config correctos.');
// Comprobar la instalación offline con las rutas del propio repositorio.
const callbacks={},cached=[];
vm.runInNewContext(read('sw.js'),{
  self:{addEventListener:(event,fn)=>{callbacks[event]=fn}},
  fetch:async path=>new Response(read(path.split('?')[0]),{headers:{'content-type':path.includes('.js?')?'application/javascript':'text/plain'}}),
  caches:{open:async()=>({put:async path=>cached.push(path)})}
});
let installation;
callbacks.install({waitUntil:p=>{installation=p}});
installation.then(()=>{
  assert.ok(cached.includes('./recovery-ui.js?v=108r1'));
  assert.ok(cached.includes('./trail.html?v=15'));
  console.log('Instalación simulada del caché con '+cached.length+' recursos correctos.');
}).catch(err=>{console.error(err);process.exitCode=1;});


// Simular una copia de Drive ya verificada. La comparación debe funcionar sin Analytics.
async function testConfig(){
  const init=scripts.find(code=>code.includes("getElementById('backup-simulate')"));
  const elements=new Map(Array.from(config.matchAll(/id="([\w-]+)"/g),m=>[m[1],element()]));
  const get=id=>elements.get(id);
  const localStorage=storage(),history={'2026-12-01':{completado:true,ejerciciosRealizados:[]}};
  const ST={historialFechas:history,sets:{}},before=JSON.stringify(ST);
  const document={getElementById:get,addEventListener:(event,fn)=>{if(event==='DOMContentLoaded')fn()}};
  vm.runInNewContext(init,{document,localStorage,ST,fbReady:true,fbUser:{uid:'demo',providerData:[]},
    getGdriveToken:async()=>'simulado',fetch:async()=>({ok:true,json:async()=>JSON.parse(before)}),
    backupJSONDrive:async()=>{localStorage.setItem('boyleBackupVerified',JSON.stringify({id:'demo',fecha:'2026-12-01',sesiones:1}));return true;}});
  get('cfg-check-user').onclick();
  assert.match(get('cfg-account').textContent,/demo/);
  await get('backup-verify-now').onclick();
  assert.match(get('backup-verified-status').textContent,/1 sesiones/);
  await get('backup-simulate').onclick();
  assert.match(get('backup-simulation-report').textContent,/coincidente/);
  assert.equal(JSON.stringify(ST),before);
  console.log('Config correcta. Verificación y simulación de copia independientes de Analytics.');
}
testConfig().catch(err=>{console.error(err);process.exitCode=1;});
