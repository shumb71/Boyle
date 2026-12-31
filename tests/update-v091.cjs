const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const sync=require('../sync-panel.js'),html=fs.readFileSync('index.html','utf8');
const ok={tone:'green'},model={date:'Hoy',rows:[ok,ok],fields:[ok,ok,ok,ok],confidence:'Alta',gar:'1 actividad registrada'};
const panel={dataset:{}},badge={dataset:{}},el={dataset:{},querySelector:k=>k==='.sp-fold'?panel:badge};
sync.fold(el,model);assert.equal(panel.open,false);
panel.open=true;sync.fold(el,model);assert.equal(panel.open,true);
sync.fold(el,{...model,fields:[{tone:'orange'}]});assert(panel.open);assert.equal(el.dataset.alert,'orange');
panel.open=false;sync.fold(el,{...model,rows:[{tone:'red'}]});assert(panel.open);assert.equal(el.dataset.alert,'red');
sync.fold(el,model);assert.equal(panel.open,false);
const scope='https://example.test/Boyle/',handlers={},cache=new Map();
let work,invalid=false,unavailable=false;
const runtime={URL,self:{registration:{scope},addEventListener:(k,fn)=>handlers[k]=fn},
 caches:{open:async()=>({put:async(k,v)=>cache.set(k,v),match:async k=>cache.get(k)})},
 fetch:async path=>{
   const name=path.split('?')[0];
   if(invalid&&name==='./warmup_catalog.json')return new Response('{"schemaVersion":1,"exercises":[]}');
   if(unavailable&&name==='./warmup.js')return new Response('Error',{status:503});
   return new Response(fs.readFileSync(name),{headers:{'content-type':name.endsWith('.js')?'application/javascript':name.endsWith('html')?'text/html':'application/json'}});
 }};
vm.runInNewContext(fs.readFileSync('sw.js','utf8'),runtime);
const install=()=>{handlers.install({waitUntil:p=>work=p});return work};
const get=url=>{let response;handlers.fetch({request:{method:'GET',url},respondWith:p=>response=p});return response};
const section=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
assert(!html.includes('controllerchange'));assert(!html.includes('.unregister()'));
const session={ST:{timerActivo:true},timerInterval:null,hoyLocal:()=>'day',document:{querySelector:()=>null},alert(){},navigator:{onLine:true},confirm:()=>true,location:{reload(){throw Error('recarga inesperada')}}};
vm.runInNewContext(section('function sessionInProgress','function renderBannerConflictos'),session);
session.intentarReconectar();
session.ST={historialFechas:{day:{auto:true,completado:true}}};session.intentarReconectar();
session.ST.historialFechas.day.confirmado=true;assert(!session.sessionInProgress());
(async()=>{
 unavailable=true;await assert.rejects(install());assert.equal(cache.size,0);
 unavailable=false;invalid=true;await assert.rejects(install());assert.equal(cache.size,0);
 invalid=false;await install();assert.equal(cache.size,vm.runInNewContext(fs.readFileSync('sw.js','utf8')+';CORE.length+1',{self:{addEventListener(){}}}));
 runtime.fetch=async()=>{throw Error('offline')};
 assert.equal((await (await get(scope+'warmup_catalog.json?v=099r1')).json()).ladder.length,10);
 assert.equal(await (await get(scope)).text(),html);
 assert.equal(get(scope+'editor.html'),undefined);
 assert.equal(get('https://example.test/other/'),undefined);
 assert.equal(get('https://example.test/Boyle/garmin_historial.json'),undefined);
 assert.equal(get(scope+'sync-panel.js?v=090r1'),undefined);
 assert.equal(typeof handlers.message,'undefined');
 console.log('V091 OK · panel, espera de actualización, sesión parcial, recursos incompletos y aislamiento');
})().catch(err=>{console.error(err);process.exitCode=1});
