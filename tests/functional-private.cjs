// Desde la raíz del proyecto · node tests/functional-private.cjs
// Dos navegadores simulados y una transacción en memoria. Nunca usa credenciales ni datos reales.
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs');
const src=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const context={TextEncoder,TextDecoder,crypto:require('node:crypto').webcrypto,atob,btoa};
const Vault=vm.runInNewContext(src('vault.js')+';Vault',context);
let cloud,refPath='',writes=0,download;
const mock={
 collection(k){refPath=k;return {doc(uid){refPath+='/'+uid;return {collection(c){refPath+='/'+c;return {doc(v){return refPath+='/'+v}}}}}}},
 async runTransaction(fn){return fn({get:async()=>({exists:!!cloud,data:()=>cloud}),set:(path,data)=>{assert.equal(path,'users/test/evaluacion/v1');writes++;cloud=data}})}
};
const day='2026-12-29',uid='test',phrase='testing-copy-only',key='boyle:assessment:1:'+uid;
function browser(){
 const fields={},db=new Map();
 let modal;
 const w={document:{head:{append(){}},body:{append(el){modal=el}},getElementById(){return null},
  createElement(t){return {setAttribute(){},addEventListener(k,f){this[k+'Fn']=f},querySelector:k=>fields[k],showModal(){this.open=true},click(){},close(){this.open=false;this.closeFn()},replaceChildren(){this.innerHTML=''}}}},
  Blob,URL:{createObjectURL(blob){download=blob;return 'blob:demo'}},setTimeout(){},
  navigator:{onLine:true},Vault,fbDb:mock,fbAuth:{currentUser:{uid}},FB_COL_V2:'users',fbUser:{uid},boyleOwner:uid,
  boylePending:{},boyleDraft:null,boyleSyncError:false,addEventListener(){},crypto:context.crypto,
  hoyLocal:()=>day,fechaMasDias:(s,n)=>{let t=new Date(s+'T12:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)},
  localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},FormData:class{constructor(el){this.get=k=>el[k]??''}},
  Warmup:{response:()=>({})},boyleRecovery:()=>({lumbar:'clear',level:'good',d:{turn:'Noche',sueno_total_min:416}}),
  confirm:()=>true,alert:m=>{throw Error(m)},boyleRecoveryUI(){}};
 w.window=w;vm.createContext(w);vm.runInContext(src('functional.js'),w);
 const F=w.Functional;
 F.open('flare');assert(modal.innerHTML.includes('value="416"'));
 const click=k=>modal.clickFn({target:{closest:()=>({dataset:{fx:k}})}});
 function flare(text){
  click('tab:flare');
  modal.submitFn({preventDefault(){},target:{hasAttribute:()=>true,date:day,score:'3',trigger:'2',phase:'3',note:text,kg:'46',shift:'3',sleep:'416'}});
  assert(F.pause());assert(modal.innerHTML.includes('1 días')||modal.innerHTML.includes('1 día'));
 }
 async function run(mode,password=phrase,file=null){
  click('tab:log');fields['#fx-key']={value:password};fields['#fx-repeat']={value:password};fields['#fx-restore']={files:[file]};
  const status=fields['#fx-state']={isConnected:true};await click(mode);
  assert.equal(fields['#fx-key'].value,'');
  return status.textContent;
 }
 return {run,db,F,click,flare,rows:()=>JSON.parse(db.get(key)).rows,html:()=>modal.innerHTML};
}
(async()=>{
 const A=browser(),B=browser();
 A.flare('ejemplo-local');B.flare('otro-registro');assert.equal(writes,0);
 await A.run('backup');const box=await download.text();
 assert(!box.includes('ejemplo-local'));
 await assert.rejects(Vault.readAssessment(box,phrase,'different'));
 await assert.rejects(Vault.open(box,phrase,uid));
 const C=browser();await C.run('import',phrase,download);assert.equal(C.rows().length,1);
 await C.run('import',phrase,download);assert.equal(C.rows().length,1);
 await A.run('sync');assert.equal(writes,1);assert(!cloud.box.includes('ejemplo-local'));
 const before=B.db.get(key);
 assert.match(await B.run('sync','a-different-key'),/Contraseña/);assert.equal(writes,1);assert.equal(B.db.get(key),before);
 await B.run('sync');assert.equal(B.rows().length,2);await A.run('sync');assert.equal(A.rows().length,2);
 A.click('delete:'+A.rows()[0].uid);await A.run('sync');await B.run('sync');assert.equal(B.rows().length,1);
 assert.equal(B.rows()[0].uid,A.rows()[0].uid);
 const old=browser();old.db.set(key,JSON.stringify([{id:'END',uid:'a3',date:day,pain:true,values:[],choice:2}]));
 assert(old.F.pause());old.click('tab:home');
 for(const id of ['C01','C02','C03','T01','H01']){old.click('test:'+id);assert(old.html().includes('<svg'))}
 console.log('OK · Episodios, privacidad, lectura antigua, esquema visual, copia y restauración cifradas, dos clientes, error de clave, fusión y borrados');
})().catch(e=>{console.error(e);process.exitCode=1});
