const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const view=require('../sync-panel.js'),recovery=require('../recovery2.js');
const html=fs.readFileSync('index.html','utf8');
function section(a,b){const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i);return html.slice(i,j)}
const today='2026-12-17',now=Date.parse(today+'T12:00:00Z'),iso=m=>new Date(now-m*60000).toISOString();
const fresh=vm.runInNewContext('('+section('function healthFreshness','function showHealthFreshness')+')');
const files={fit:{schema:2,actualizado:iso(5),attempt:iso(6),dias:{[today]:{pasos:0,hrv:55,fc_reposo:60,_sync:{pasos:iso(5),hrv:iso(60),fc_reposo:iso(5)}}}},gar:{actualizado:iso(5),dias:{[today]:{actividades:[]}}}};
const none=()=>null;
function state(date=today,online=true,errors={}){
 const p=recovery.model({fit:files.fit,gar:files.gar,today,now,check:none,turn:none,session:none,signal:none,catG:none,catF:none,hidden:[]}).evaluate(date);
 return view.describe({files,errors,read:{},online,p,now,today,fresh});
}
for(const [age,tone] of [[45,'green'],[46,'orange'],[90,'orange'],[91,'red'],[-6,'orange']]){
 files.gar.actualizado=iso(age);assert.equal(state().rows[0].tone,tone)
}
files.gar.actualizado=iso(5);
assert.equal(state().rows[1].tone,'green');
assert.deepEqual(state().fields.map(x=>x.state),['Pendiente','Sin verificar','Verificado','Verificado']);
assert.equal(state().gar,'Sin actividades registradas');
assert.equal(state().confidence,'Datos insuficientes');
assert.equal(state('2026-12-16').date,'16/12/2026');
assert.equal(state(today,false).rows[0].state,'Sin conexión');
assert.equal(state(today,true,{gar:'error'}).gar,'Sin verificar');
const nodes={};view.render({querySelector:k=>nodes[k]??={}},state(today,true,{fit:'<script>'}));
assert(!nodes['.sp-info'].innerHTML.includes('<script>'));
let click,timer,gar=0,fit=0,events={},release;
const ctx={setTimeout:(fn,delay)=>{timer={fn,delay}},setInterval:()=>{},clearTimeout:()=>{},
 document:{hidden:false,querySelector:()=>({addEventListener:(k,fn)=>click=fn}),addEventListener:(k,fn)=>events[k]=fn},
 window:{addEventListener:(k,fn)=>events[k]=fn},navigator:{onLine:true},boyleOwner:'test',fbReady:true,_fbLoadReady:true,
 readGarminAuto:()=>{gar++;return new Promise(r=>release=r)},readFitbitAuto:async()=>{fit++},r2Files:{},r2Errors:{},boyleRecoveryUI:none};
vm.runInNewContext(section('const sensorReads=', 'async function readGarminAuto')+section('  let healthRefreshBusy=', '  setTimeout(function(){ exportarExcelDrive'),ctx);
(async()=>{
 assert.equal(timer.delay,4000);
 const running=timer.fn();click();click();ctx.fetchGarminAuto(true);assert.equal(gar,1);
 release();await running;assert.equal(fit,1);assert.equal(timer.delay,300000);
 ctx.document.hidden=true;await timer.fn();assert.equal(gar,1);
 ctx.document.hidden=false;ctx.navigator.onLine=false;await events.offline();assert(ctx.r2Errors.gar);
 ctx.navigator.onLine=true;const back=events.online();release();await back;assert.equal(gar,2);assert.equal(fit,2);
 console.log('V090 OK · antigüedad, métricas, navegación, red y consultas simultáneas');
})().catch(e=>{console.error(e);process.exitCode=1});
