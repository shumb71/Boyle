// Ejecutar desde la raíz con node tests/entreno-v087.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
for(const m of html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new vm.Script(m[1]);
const part=(start,end)=>{let i=html.indexOf(start),j=html.indexOf(end,i+1);assert(i>=0&&j>i);return html.slice(i,j)};
const box={};vm.runInNewContext(part('function validateHistoryRestore','async function restaurarDesdeJSON'),box);
const state={historialFechas:{x:{dia:1}},sets:{a:[{kg:10},{kg:20}]}};
for(const bad of [{},{historialFechas:{},sets:{}},{...state,sets:{a:[{kg:10}]}},{...state,historialFechas:{y:{dia:1}}},{...state,sets:{a:[null,null]}}])assert.throws(()=>box.validateHistoryRestore(state,bad));
box.validateHistoryRestore(state,structuredClone(state));
const version=html.match(/const APP_VERSION='([^']+)'/)[1];
assert.equal(version,'Entreno_V101');
assert(html.includes('<title>'+version+' · 22/12/2026</title>'));
assert(html.includes('>'+version+' · 22/12/2026</div>'));
assert.equal(JSON.parse(fs.readFileSync('manifest.json')).short_name,version);
async function run(){
 let applied=0,mode='fail';
 const query={collection(){return this},doc(){return this},where(){return this},async get(o){assert.equal(o.source,'server');if(mode==='fail')throw Error('offline');return []}};
 const ctx={fbDb:query,FB_COL_V2:'test',ST:{historialFechas:{x:{completado:true}}},aplicarConfigRemoto(){applied++},window:{},getProgramaPrefix:()=>'p_',localStorage:{setItem(){}},renders:{hoy(){},entreno(){},ciclo(){}},updateSyncUI(){},actualizarDotSync(){}};
 vm.runInNewContext(part('async function cargarDesdeSubcollections','// ==='),ctx);
 const load=active=>ctx.cargarDesdeSubcollections('test',{data:()=>({})},()=>active);
 await assert.rejects(load(true),/offline/);assert.equal(applied,0);
 mode='ok';await load(false);assert.equal(applied,0);
 assert.deepEqual(Array.from(await load(true)),['x']);assert.equal(applied,1);
 let deleted=[],done;
 vm.runInNewContext(fs.readFileSync('sw.js','utf8'),{self:{clients:{claim(){}},addEventListener(k,f){if(k==='activate')f({waitUntil(p){done=p}})}},caches:{keys:async()=>['foreign','entreno-boyle-old','entreno-boyle-vEXT_101r1'],delete:k=>deleted.push(k)}});
 await done;assert.deepEqual(deleted,['entreno-boyle-old']);
 console.log('Entreno_V101 OK');
}
run().catch(e=>{console.error(e);process.exitCode=1});
