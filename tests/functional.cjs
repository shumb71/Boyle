// Desde la raíz del proyecto: node tests/functional.cjs
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const src=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
let uid='demo',day='2026-12-29',level='good',d,host={},db=new Map();
const add=(s,n)=>{let t=new Date(s+'T12:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const w={navigator:{onLine:true},document:{head:{append(){}},body:{append(el){d=el}},
 createElement(){return {setAttribute(){},addEventListener(k,f){this[k+'Fn']=f},showModal(){this.open=true},close(){this.open=false;this.closeFn()},replaceChildren(){this.innerHTML=''}}},
 getElementById(i){return i==='fx-today'?host:null}},
 get boyleOwner(){return uid},get fbUser(){return {uid}},boylePending:{},boyleDraft:null,boyleSyncError:false,addEventListener(){},
 hoyLocal:()=>day,fechaMasDias:add,boyleActiveRecoveryDate:()=>day,
 localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},sessionStorage:{getItem:()=>null},
 getEjs:()=>['Bench Press'],getVarianteActual:x=>x,Warmup:{response:()=>({}),halted:()=>false},
 confirm:()=>true,alert:m=>{throw Error(m)},boyleRecoveryUI:()=>w.Functional.paint()};
w.window=w;
vm.createContext(w);
for(const f of ['functional.js','recovery-ui.js'])vm.runInContext(src(f),w);
w.r2Model=()=>({evaluate:()=>({lumbar:'clear',level,confidence:'Alta',d:{}})});
const F=w.Functional,button=k=>d.clickFn({target:{closest:()=>({dataset:{fx:k}})}}),html=()=>d.innerHTML;
const save=require('./functional-click.js');
let seq=0;w.Date={parse:Date.parse,now:()=>++seq};
function record(id,choice,v=[],note=''){button('test:'+id);assert.equal(save(d,{choice,note,v,supervised:['L01','H05','H07','H08','TH01','B01','B02','B03','B04','B05','B06'].includes(id)}),'')}
F.paint();F.open();assert.equal((html().match(/class="entry"/g)||[]).length,11);
button('tab:pro');assert.equal((html().match(/class="entry"/g)||[]).length,26);
for(const id of ['C07','C08','C10','L04','L02','L03','L06','M02','K01','T02','T03']){button('test:'+id);assert(!html().includes('data-entry'))}
button('test:T01');
assert.match(save(d,{choice:'',v:['','']}),/Elige/);
assert.match(save(d,{choice:2,v:[8,'']}),/derecha/);
assert.equal(db.size,0);
button('test:L01');assert.match(save(d,{choice:1,v:[30,30],supervised:false}),/supervisión/);
record('T01',2,[9,7],'<img src=test>');assert(html().includes('&lt;img'));assert(!html().includes('<img src=test>'));
const c={blocks:[['mov',['ankle1']]]};
assert.equal(F.focus(c).match,'ankle1');assert.equal(F.focus({...c,easy:true}),null);
record('T01',0,[9,9],'<img src=test>');assert.equal(F.focus(c),null);assert(html().includes('Cambio desde'));
const key='boyle:assessment:1:'+uid;const packet=JSON.parse(db.get(key));packet.rows.push({uid:'legacy55',date:day,id:'L03',choice:1,values:[35],pain:false,note:'55 grados'},{uid:'legacy60',date:day,id:'L02',choice:1,values:[30],pain:false,note:'60 grados'});db.set(key,JSON.stringify(packet));F.open('pro');button('test:L03');assert(html().includes('35 s'));assert(!html().includes('Cambio desde'));assert(!html().includes('data-entry'));
day=add(day,1);F.paint();assert(!d.open);F.open('log');assert(html().includes('¿Cómo estás hoy'));
button('review:1:2');assert.equal(w.boyleRecovery().level,'low');assert.equal(F.cool('D1').items.length,0);
uid='other';F.paint();assert(!d.open);assert(!F.pause());F.open('log');assert(!html().includes('Cambio desde'));
record('C03',1,[12,15]);assert(F.focus(c));day=add(day,28);F.paint();F.open();assert(html().includes('Revisión pendiente'));assert(!F.focus(c));
record('C01',4);assert(F.pause());assert.equal(w.boyleRecovery().level,'low');
day=add(day,1);F.paint();level='mid';assert.equal(F.cool('D1').items.length,2);
level='good';assert.equal(F.cool('D1').items.length,3);F.open('end');button('finish:2');assert(F.pause());assert.equal(w.boyleRecovery().level,'low');
const latest=JSON.parse(db.get('boyle:assessment:1:'+uid)).rows.find(r=>r.id==='END');button('delete:'+latest.uid);assert(!F.pause());
const index=src('index.html');
for(const m of index.matchAll(/<script(.*?)>([\s\S]*?)<\/script>/g))if(!m[1].includes('src=')&&!m[1].includes('application/'))new vm.Script(m[2]);
const service=src('sw.js');
const paths=vm.runInNewContext(service+';[...CORE,TRAIL]',{self:{addEventListener(){}}});
for(const p of paths){
 const f=p.split('?')[0];assert(src(f).length);
 if(f.endsWith('.js')){assert(index.includes('src="'+p+'"'));new vm.Script(src(f))}
}
const releaseDate=index.match(/APP_RELEASE_DATE='(\d{2}\/\d{2}\/\d{4})'/)?.[1];assert(releaseDate);assert(index.includes('<title>'+JSON.parse(src('manifest.json')).name+' · '+releaseDate+'</title>'));
assert(src('trail.html').includes('function selectTrailDay('));
const catalog=JSON.parse(src('warmup_catalog.json'));assert.equal(catalog.exercises.length,43);assert.equal(catalog.ladder.length,10);
console.log('OK · Accesos, seguimiento, aislamiento, prioridad, pausa, enfriamiento, scripts y recursos de instalación');
async function checkWarmup(){
 const root={dataset:{},removeAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},style:{display:'none'}};
 const target={};
 const ctx={Functional:F,setInterval(){},document:{getElementById:id=>id==='wu-ramp'?target:root,querySelector:()=>null},hoyLocal:()=>day,getDiaBoyle:()=>'D1',ST:{sem:1},getFaseActual:()=>'F1',getEjs:()=>['Front Squat'],getVarianteActual:s=>s,esHoyActual:()=>true,boyleOwner:uid,fbUser:{uid},boyleEscape:String,boyleDraft:null,boylePending:{},boyleSyncError:false,boyleRecovery:()=>({d:{turn:'Libre',check:{}},ready:88,level:'good',lumbar:'clear',confidence:'Alta'}),navigator:{onLine:true},fetch:async()=>({ok:true,json:async()=>catalog})};
 const module=vm.runInNewContext(src('warmup.js')+';Warmup',ctx);
 await module.ready;
 record('T01',1,[5,6]);
 module.connect(uid,{[day+'_D1']:{before:0,beforePain:0,after:0,afterPain:0}});
 module.render();
 assert(root.innerHTML.includes('★ Test'));assert(root.innerHTML.includes('wu-ramp'));
 root.oninput({target:{type:'number',value:'100'}});
 assert.equal(target.textContent,'5 × 40 kg · 3 × 60 kg · 2 × 80 kg');
 module.connect(uid,{[day+'_D1']:{before:0,beforePain:0,after:1,afterPain:1}});
 module.render();assert(!root.innerHTML.includes('wu-ramp'));assert(!root.innerHTML.includes('★ Test'));
 console.log('OK · Integración de prioridades sin modificar aproximaciones y pausa');
}
checkWarmup().catch(e=>{console.error(e);process.exitCode=1});
