const assert=require('node:assert/strict'),v=require('../vault.js');
const root='test',day='2026-01-02',path=(group,id)=>root+'/'+group+'/'+id;
const doc=(key)=>({key,collection:k=>doc(key+'/'+k),doc:k=>doc(key+'/'+k),async get(options){
  assert.equal(options.source,'server');if(key===refuse)throw Error('offline');return snap(key)
}});
let store=new Map(),refuse='';
function snap(key){
 const row=store.get(key);
 return {id:key.split('/').pop(),exists:!!row,data:()=>structuredClone(row),get:k=>row[k],
   forEach:cb=>{for(const k of store.keys())if(k.startsWith(key+'/'))cb(snap(k))}};
}
global.APP_VERSION='Entreno_V088';
global.ST={historialFechas:{[day]:{completado:true}},sets:{a:[{kg:10}]},githubToken:'excluded'};
global.localStorage={setItem(k,v){this[k]=v},getItem(k){return this[k]}};
global.firebase={firestore:{FieldValue:{serverTimestamp:()=>42}}};
global.fbDb={runTransaction:async cb=>{
 const pending=[];
 await cb({get:r=>snap(r.key),update:(r,val)=>pending.push([r.key,{...store.get(r.key),...val}]),set:(r,val)=>pending.push([r.key,val])});
 for(const [k,val] of pending)store.set(k,structuredClone(val))
}};
let active=true;
const ctx={guard(){assert(active)},root:doc(root),uid:'demo'};
const source={_v:2,recoveryCheckins:{[day]:{score:3}},bodyCompositionV1:{days:{[day]:{kg:50}},profile:{height:150}},
  warmupV3:{test:{done:true}},activityManager:{events:{x:{choice:1}}},warmupCycleV2:{count:3},googleLoginHint:'excluded'};
const password='synthetic-key-088';
(async()=>{
 store.set(root,source);
 store.set(path('sesiones',day),{fecha:day});
 store.set(path('sets',day+'_a'),{fecha:day,sets:[{kg:10}]});
 for(const id of ['garmin','fitbit'])store.set(path('sensores',id),{payload:JSON.stringify({dias:{[day]:{pasos:21}}})});
 const data=await v.capture(ctx);
 assert(!JSON.stringify(data).includes('excluded'));
 const file=await v.seal(data,password,ctx.uid);
 assert(!file.includes(day));
 assert.deepEqual(await v.open(file,password,ctx.uid),data);
 await assert.rejects(v.open(file,password,'other'));
 await assert.rejects(v.open(file,'bad-password',ctx.uid));
 let altered=JSON.parse(file);altered.cipher=(altered.cipher[0]==='A'?'B':'A')+altered.cipher.slice(1);
 await assert.rejects(v.open(JSON.stringify(altered),password,ctx.uid));
 assert.throws(()=>v.clean(JSON.parse('{"__proto__":{}}')));
 assert.throws(()=>v.validate({...data,sets:null}));
 refuse='test/sets';await assert.rejects(v.capture(ctx));refuse='';
 store=new Map([[root,{_v:2}]]);global.ST={sets:{},historialFechas:{}};
 const now=await v.capture(ctx);
 assert.equal(v.plan(now,data).docs.length,4);
 active=false;await assert.rejects(v.apply(ctx,now,data));active=true;
 store.set(path('sesiones',day),{fecha:day,extra:true});
 await assert.rejects(v.apply(ctx,now,data));assert.equal(store.size,2);
 store.delete(path('sesiones',day));
 await v.apply(ctx,now,data);
 const recovered=await v.capture(ctx);
 assert.deepEqual({...recovered,created:data.created},data);
 assert.deepEqual(v.plan(recovered,data),{docs:[],root:{},local:{}});
 store.get(root).recoveryCheckins[day]={score:9};
 store.get(root).bodyCompositionV1.days={other:{kg:40}};
 ST.sets.a=[{kg:40}];
 await v.apply(ctx,await v.capture(ctx),data);
 assert.equal(store.get(root).recoveryCheckins[day].score,9);
 assert.equal(store.get(root).bodyCompositionV1.days.other.kg,40);
 assert.equal(store.get(root).bodyCompositionV1.days[day].kg,50);
 assert.equal(ST.sets.a[0].kg,40);
 console.log('V088 · cifrado, integridad, sesión, concurrencia, restauración y repetición OK');
})().catch(err=>{console.error(err);process.exitCode=1});
