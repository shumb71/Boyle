const assert=require('node:assert/strict'),v=require('../vault.js');
const fields={},el=k=>fields[k]??={files:[],removeAttribute(k){delete this[k]}};
const user={uid:'fixture'};
let saved,full=true,writes=0;
function ref(id){
 return {doc:ref,collection:ref,async get(){
   return {id,exists:!['garmin','fitbit'].includes(id),data:()=>({_v:2}),forEach(cb){
     if(full&&id==='sesiones')cb({id:'2026-01-02',data:()=>({fecha:'2026-01-02'})});
   }};
 }};
}
Object.assign(global,{fbUser:user,fbAuth:{currentUser:user},boyleOwner:user.uid,fbReady:true,_fbLoadReady:true,
 APP_VERSION:'Entreno_V088',ST:{sets:{},historialFechas:{}},FB_COL_V2:'test',
 document:{getElementById:id=>el(id.slice(6))},fbDb:{collection:ref,runTransaction(){writes++}},
 window:{showSaveFilePicker:async()=>({createWritable:async()=>({write:b=>{saved=b},close:async()=>{}})})},
 confirm:()=>true});
const pass=crypto.randomUUID();
(async()=>{
 el('pass').value=pass;el('repeat').value=pass+'x';
 await v.action('save');
 assert.match(el('status').textContent,/no coinciden/);
 assert.equal(el('pass').value,pass);
 el('pass').value=el('repeat').value=pass;
 await v.action('save');
 assert.equal(el('pass').value,'');
 assert.equal(el('repeat').value,'');
 assert.equal(el('options').hidden,false);
 assert.match(el('status').textContent,/comprobada/);
 assert.match(el('direct').href,/^blob:/);
 await el('picker').onclick();
 const first=saved;
 assert.equal(await (await fetch(el('direct').href)).text(),await first.text());
 full=false;el('recover').value=pass;el('file').files=[first];
 delete window.showSaveFilePicker;
 const pending=v.action('restore');
 for(let i=0;i<200&&!el('verify').onchange;i++)await new Promise(r=>setTimeout(r,25));
 assert(el('picker').hidden);
 el('verify').files=[first];await el('verify').onchange();
 assert.match(el('status').textContent,/no coincide/);
 el('cancel').onclick();await pending;
 assert.equal(writes,0);assert(el('options').hidden);
 console.log('V088 · enlace, selector, copia previa incorrecta y cancelación OK');
})().catch(e=>{console.error(e);process.exitCode=1});
