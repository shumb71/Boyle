const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
let calls=0,clock,fail=false
const db=new Map(),root={querySelector:()=>({})}
const run=vm.runInNewContext(fs.readFileSync('lumbar-session.js','utf8')+';LumbarSession',{setInterval:f=>clock=f,clearInterval:()=>clock=null})
const p={date:'2026-12-19',lumbar:'caution',level:'mid',d:{check:{pain10:2,rest10:0,lumbarV1:[2,1,1,0,1,0]}}}
const refresh=run.mount(root,{current:()=>true,getItem:k=>db.get(k),setItem:(k,v)=>{if(fail)throw Error();db.set(k,v)}},()=>calls++,()=>{})
function click(a){
 assert(root.innerHTML.includes('data-action="'+a+'"'),a)
 root.onclick({target:{closest:()=>({dataset:{action:a}})}})
}
refresh('a',p,false)
click('go');assert.equal(calls,1)
click('preview');click('cancel')
assert.equal(db.size,0)
click('preview');click('n2');click('start');assert(clock)
refresh('a',p,false);click('pause');click('resume');click('next');click('end');click('n1')
fail=true;click('save');assert.equal(db.size,0);fail=false;click('save')
assert.equal(db.size,1);assert(!clock)
refresh('b',p,false);assert(!root.innerHTML.includes('2 → 1'))
refresh('a',{...p,date:'2026-12-20'},false);click('Peor');assert(!root.innerHTML.includes('data-action="preview"'));click('go')
for(const x of [{...p,alert:'Emergencia'},{...p,lumbar:'limited'},{...p,level:'low'},{...p,d:{check:null}}]){
 refresh('a',x,false);assert(!root.innerHTML.includes('data-action="preview"'));click('go')
}
refresh('b',p,true);assert(!root.innerHTML.includes('data-action="preview"'))
refresh('b',p,false);click('preview');click('n1');click('start')
refresh(null,null);assert(!clock);assert.equal(root.innerHTML,'')
assert.equal(db.size,1)
assert.equal(run.plan({...p,d:{check:{...p.d.check,lumbarV1:[2,1,1,1,1,0]}}}).steps.length,1)
console.log('V095 OK · elección, pausa, cancelación, aislamiento, guardado y día siguiente')
