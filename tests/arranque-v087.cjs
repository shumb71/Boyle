// Desde la raíz: node tests/arranque-v087.cjs. Sin red, usuarios reales ni SDK.
const vm=require('node:vm'),assert=require('node:assert/strict');
const html=require('node:fs').readFileSync('index.html','utf8');
const section=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>=0&&j>i);return html.slice(i,j)};
const boot=section('function boyleGate','// Login con Google').replace(/user.uid !== '[^']+'/, "user.uid !== 'fixture'");
const load=section('async function cargarDesdeSubcollections','// ===');
const noop=()=>{};
async function scenario(fault){
 const button={},gate={querySelector:()=>({})},writes=[],user={uid:'fixture'};
 const auth={currentUser:user,onAuthStateChanged(fn){this.fire=fn}};
 function ref(k='config'){return {
   collection(n){return ref(['sets','sesiones'].includes(n)?n:'config')},doc(){return this},where(){return this},
   async get(options){
     assert.equal(options.source,'server');
     if(k===fault)throw Error('offline');
     return k==='config'?{exists:true,data:()=>({_v:2})}:[];
   }
 }}
 let reloads=0;
 const ctx={document:{querySelector:()=>button,getElementById:()=>gate,documentElement:{classList:{toggle:noop}}},
  location:{reload(){reloads++}},window:{},FIREBASE_CONFIG:{},FB_COL_V2:'test',
  firebase:{initializeApp:noop,auth:()=>auth,firestore:()=>ref()},fbUnsubscribe:null,fbUnsubSesiones:null,
  clearTimeout:noop,syncDebounceTimer:null,_sesDebTimers:{},loginFirebase:noop,updateSyncUI:noop,
  actualizarDotSync:noop,aplicarConfigRemoto:noop,getProgramaPrefix:()=>'p_',renders:{hoy:noop,entreno:noop,ciclo:noop},
  localStorage:{setItem:noop},boyleConnectRecovery:noop,suscribirCambiosRemoto:noop,
  ST:{historialFechas:{x:{completado:true}}},saveSesionV2(date){assert(ctx._fbLoadReady);writes.push(date)}};
 vm.runInNewContext(boot+'\n'+load+'\ninitFirebase()',ctx);
 await auth.fire(user);
 if(fault){
   assert.equal(ctx._fbLoadReady,false);assert.equal(gate.hidden,false);assert.deepEqual(writes,[]);
   assert.equal(button.textContent,'Reintentar');assert.equal(button.disabled,false);
   button.onclick();assert.equal(reloads,1);fault=null;
   await auth.fire(user);
 }
 assert.equal(ctx._fbLoadReady,true);assert.equal(gate.hidden,true);assert.deepEqual(writes,['x']);
 await auth.fire(null);assert.equal(ctx._fbLoadReady,false);assert.equal(gate.hidden,false);
}
(async()=>{for(const fault of ['config','sesiones','sets',null])await scenario(fault);
console.log('Arranque V087 OK')})().catch(err=>{console.error(err);process.exitCode=1});
