const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const data=JSON.parse(fs.readFileSync('warmup_catalog.json','utf8')),html=fs.readFileSync('index.html','utf8')
const phases=vm.runInNewContext(html.slice(html.indexOf('const EJS_FASES='),html.indexOf('// Helper: obtener fase actual'))+';EJS_FASES')
let date='2026-12-19',day='D1',phase='F1',rec={},writes=0
const root={dataset:{},removeAttribute(){},addEventListener(){},querySelector(){return null},querySelectorAll(){return []},style:{display:'none'}}
const p={d:{check:{}},ready:88,level:'good',lumbar:'clear',confidence:'Alta'}
const ctx={setInterval(){},document:{getElementById:()=>root,querySelector:()=>null},hoyLocal:()=>date,getDiaBoyle:()=>day,ST:{sem:1},getFaseActual:()=>phase,getEjs:()=>phases[phase][day],getVarianteActual:s=>s,esHoyActual:()=>true,boyleOwner:'demo',fbUser:{uid:'demo'},boyleEscape:String,boyleDraft:null,boylePending:{},boyleSyncError:false,boyleRecovery:()=>p,navigator:{onLine:true},fetch:async()=>({ok:true,json:async()=>data}),fbDb:{collection(){writes++}}}
const w=vm.runInNewContext(fs.readFileSync('warmup.js','utf8')+';Warmup',ctx)
function show(record){
 w.connect('demo',{[date+'_'+(day||'daily')]:record});w.render();return root.innerHTML
}
async function test(){
 await w.ready
 assert.equal(data.exercises.length,43)
 for(phase of Object.keys(phases))for(day of ['D1','D2','D3','D4'])for(const direction of ['L','A']){
  const s=show({before:0,beforePain:0,direction})
  for(const x of data.exercises)assert.equal(s.split('id="wu-card-'+x.id+'"').length,2,x.id)
  assert(s.includes('53 fichas de Boyle'))
  assert.equal(data.ladder.length,10)
  for(const x of data.ladder){
   assert.equal(s.split('id="wu-card-'+x.id+'"').length,2)
   assert(!s.includes('data-done="'+x.id+'"'))
   assert(s.includes(x.nameEn))
  }
  assert(s.includes('★ Hoy'));if(day==='D2')assert(s.includes('wu-card-floor_slide')&&s.includes('data-done="floor_slide"'))
  assert(!s.includes('data-done="low_back"'))
  assert.equal(s.includes('data-done="high_knee_walk"'),direction==='L')
  assert.equal((s.match(/data-done=/g)||[]).length,w.count().total)
  assert(s.includes('data-filter="today"'))
 }
 day='D2';phase='F1'
 const s=show({before:0,beforePain:0,progress:{upper_back:true},direction:'A',enabled:{shuffle:true}})
 assert(s.includes('✓ Hecho'));assert(s.includes('data-done="push"'));assert(s.includes('data-done="shuffle"'))
 const filter=v=>root.onclick({target:{closest:()=>({dataset:{filter:v},hasAttribute:()=>false})}})
 await filter('today');assert(!root.innerHTML.includes('id="wu-block-ladder"'));assert(!root.innerHTML.includes('wu-card-low_back'));assert(root.innerHTML.includes('wu-card-upper_back'))
 await filter('all');assert(root.innerHTML.includes('wu-card-low_back'))
 p.lumbar='caution';assert(show({before:1}).includes('data-done="walk"'));assert(!root.innerHTML.includes('data-done="upper_back"'))
 p.lumbar='limited';assert(!show({before:1}).includes('data-done='));assert(root.innerHTML.includes('wu-card-carioca'))
 p.lumbar='clear';day=null;assert(!show({before:0}).includes('data-done="high_knee_walk"'))
 assert(!show({}).includes('data-done='));assert.equal(writes,0)
 day='D1'
 const preview=show({})
 assert(preview.includes('Prev. · ★ Hoy'))
 assert(preview.includes('class="wu-legend"'))
 assert(!/data-(done|time|pain|choice)=/.test(preview))
 assert.equal(w.count().total,0)
 for(const level of ['unknown','low']){
  p.level=level
  const blocked=show({})
  assert(blocked.includes('class="wu-legend"')&&!blocked.includes('Prev. · '))
 }
 p.level='good';p.lumbar='limited';assert(!show({}).includes('Prev. · '))
 p.lumbar='clear';ctx.navigator.onLine=false;assert(!show({}).includes('Prev. · '))
 ctx.navigator.onLine=true;ctx.boyleDraft={date};assert(!show({}).includes('Prev. · '))
 ctx.boyleDraft=null;assert(show({before:0}).includes('data-done='))
 assert.equal(writes,0)
 console.log('V098 OK · leyenda, vista previa, desconexión y pausa')
 console.log('V099 OK · 53 fichas, 32 combinaciones, filtros, descanso, pausa y progreso')
}
test().catch(e=>{console.error(e);process.exitCode=1})
