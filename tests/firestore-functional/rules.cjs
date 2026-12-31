// Real Firestore Rules emulator. Demo project only; no production credentials.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,collection,getDoc,getDocs,setDoc,deleteDoc}=require('firebase/firestore');
(async()=>{assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:8080');const env=await initializeTestEnvironment({projectId:'demo-entreno-functional',firestore:{rules:fs.readFileSync(path.join(__dirname,'firestore.rules'),'utf8')}});
try {const a=env.authenticatedContext('demo-owner').firestore(),b=env.authenticatedContext('demo-other').firestore(),n=env.unauthenticatedContext().firestore();const ref=db=>doc(db,'usuarios_v2/demo-owner/evaluacion/v1');
await assertSucceeds(getDoc(ref(a)));await assertFails(getDoc(ref(b)));await assertFails(getDoc(ref(n)));await assertFails(setDoc(ref(b),{box:'fake'}));await assertFails(setDoc(ref(n),{box:'fake'}));
await assertSucceeds(setDoc(ref(a),{box:'synthetic-box-1'}));await assertSucceeds(setDoc(ref(a),{box:'synthetic-box-2'}));assert.equal((await getDoc(ref(a))).data().box,'synthetic-box-2');
for(const x of [{box:''},{box:12},{box:'x',extra:'bad'},{extra:'bad'},{box:'x'.repeat(940001)}])await assertFails(setDoc(ref(a),x));
await assertFails(getDocs(collection(a,'usuarios_v2/demo-owner/evaluacion')));await assertFails(deleteDoc(ref(a)));await assertFails(setDoc(doc(a,'usuarios_v2/demo-owner/evaluacion/v2'),{box:'x'}));await assertFails(getDoc(doc(a,'usuarios_v2/demo-owner/evaluacion/v2')));
await assertSucceeds(setDoc(doc(a,'usuarios_v2/demo-owner/sesiones/2026-12-31'),{synthetic:true}));await assertFails(getDoc(doc(b,'usuarios_v2/demo-owner/sesiones/2026-12-31')));
await assertSucceeds(getDoc(doc(a,'usuarios_v2/demo-owner/sensores/garmin_fit_report')));await assertFails(getDoc(doc(a,'usuarios_v2/demo-owner/sensores/garmin_fit_ref')));await assertFails(setDoc(doc(a,'usuarios_v2/demo-owner/sensores/garmin_fit_report'),{fake:true}));
console.log('OK · real Firebase emulator: owner-only get/create/update; other users/anonymous, list/delete, invalid box and other document IDs denied; existing session and sensor boundaries preserved.');
} finally {await env.cleanup()}})().catch(e=>{console.error(e);process.exitCode=1});
