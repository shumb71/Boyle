// node tests/batches-v089.cjs — sin red ni credenciales
const assert=require('node:assert/strict'),v=require('../vault.js');
const records=new Map([['root',{_v:2}]]);
const get=k=>({exists:records.has(k),id:k.split('/').pop(),data:()=>structuredClone(records.get(k)),
 get:name=>records.get(k)?.[name],forEach:f=>{for(const path of records.keys())if(path.startsWith(k+'/'))f(get(path))}});
const ref=k=>({k,doc:id=>ref(k+'/'+id),collection:id=>ref(k+'/'+id),get:async()=>get(k)});
const ctx={guard(){},root:ref('root')};
let fail=true,calls=0,writes=0,corrupt=false;
Object.assign(global,{ST:{sets:{},historialFechas:{}},APP_VERSION:'Entreno_V089',
 localStorage:{setItem(k,val){this[k]=val},getItem(k){return this[k]}},
 firebase:{firestore:{FieldValue:{serverTimestamp:()=>123}}},
 fbDb:{async runTransaction(task){
   const queue=[];
   await task({get:async r=>get(r.k),set:(r,row)=>queue.push([r.k,structuredClone(row)]),
     update:(r,row)=>queue.push([r.k,{...records.get(r.k),...row}])});
   if(++calls===5&&fail)throw Error('offline');
   assert(queue.length<=50);
   for(const [k,row] of queue){
     if(k!=='root'){assert(!records.has(k));writes++}
     if(corrupt)row.other=1;
     records.set(k,row);
   }
 }}});
(async()=>{
 const now=await v.capture(ctx),old=structuredClone(now);
 old.root.recoveryCheckins={day:{score:1}};
 for(let i=0;i<83;i++){
   const fecha=new Date(Date.UTC(2026,0,i+1)).toISOString().slice(0,10);
   old.sesiones[fecha]={fecha};old.local.historialFechas[fecha]={fecha};
 }
 const dates=Object.keys(old.sesiones);
 for(let i=0;i<403;i++){
   const fecha=dates[i%83];old.sets[fecha+'_'+i]={fecha,sets:[{kg:i}]};
 }
 for(const id of ['garmin','fitbit'])old.sensores[id]={payload:JSON.stringify({dias:{}})};
 const pass=crypto.randomUUID(),file=await v.seal(old,pass,'fixture');
 const copy=await v.open(file,pass,'fixture');
 const all=v.plan(now,copy).docs;
 assert.equal(all.length,488);assert.equal(v.batches(all).length,10);
 assert.equal(v.batches(Array(3).fill({row:'x'.repeat(800000)})).length,2);
 await assert.rejects(v.apply(ctx,now,copy),/200 de 488/);
 assert.equal(writes,200);assert.equal(localStorage.jose_v9,undefined);
 fail=false;
 const mid=await v.capture(ctx),steps=[];
 assert.equal(v.plan(mid,copy).docs.length,288);
 assert.equal(await v.apply(ctx,mid,copy,(_,n)=>steps.push(n)),288);
 assert.deepEqual(steps,[0,50,100,150,200,250,288]);
 assert.equal(writes,488);
 const after=await v.capture(ctx);
 assert.deepEqual({...after,created:old.created},old);
 assert.equal(await v.apply(ctx,after,old),0);assert.equal(writes,488);
 const missing='root/sesiones/'+dates[0];
 records.delete(missing);corrupt=true;
 await assert.rejects(v.apply(ctx,await v.capture(ctx),old),/no coincide/);
 console.log('V089 OK · 488 cifrados · corte 200 · reanudación 288 · 0 duplicados · alteración detectada');
})().catch(err=>{console.error(err);process.exitCode=1});
