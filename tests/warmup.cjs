const assert = require('node:assert/strict')
const {test} = require('node:test')
const {readFileSync} = require('node:fs')
const {runInNewContext} = require('node:vm')
const {join} = require('node:path')

function loadWarmup(){
  const source = readFileSync(join(__dirname,'../warmup.js'),'utf8')
  return runInNewContext(source+'\nWarmup',{setInterval(){},document:{getElementById(){return null},querySelector(){return null}}})
}
const recovery = {level:'good',lumbar:'clear',d:{turn:'Libre'}}
const initial = {before:0,beforePain:0}
const date = '2026-06-15'
const cases = [
  {stop:'walk'}, {halt:true}, {worse:true},
  {before:4}, {beforePain:5}, {after:1}, {after:0,afterPain:1},
  {before:3,beforePain:null}
]
for (const patch of cases) {
  test('Pausa incluso al recuperar datos parciales '+JSON.stringify(patch),()=>{
    const warmup = loadWarmup()
    const record = {...initial,...patch}
    const result = warmup.plan('D1',['Hang Clean'],recovery,record)
    assert.equal(result.blocks,undefined)
    warmup.connect('A',{[date+'_D1']:record})
    assert.equal(warmup.response(date).stop,true)
    assert.equal(warmup.halted('2026-06-16'),false)
    warmup.connect('B')
    assert.equal(warmup.halted(date),false)
  })
}
test('Respeta la escala nueva y una mejoría sin activar una pausa',()=>{
  const warmup = loadWarmup()
  const record = {before:3,beforePain:4,after:2,afterPain:3}
  warmup.connect('A',{[date+'_D1']:record})
  assert.equal(warmup.halted(date),false)
  const plan = warmup.plan('D1',['Hang Clean'],recovery,record)
  assert.ok(plan.blocks.length && plan.amber)
  assert.ok(!plan.blocks.flatMap(b=>b[1]).includes('clean'))
})

test('Recovery sin valoración, descanso indicado o lumbar en rojo bloquean el plan',()=>{
  const warmup=loadWarmup()
  for(const state of [{level:'unknown'},{lumbar:'unknown'},{level:'low'},{lumbar:'limited'}]){
    for(const day of ['D1',null]){
      assert.equal(warmup.plan(day,['Bench Press'],{...recovery,...state},initial).blocks,undefined)
    }
  }
})

test('Un síntoma inicial prevalece aunque el estado sea verde y haya selección previa',()=>{
  const warmup=loadWarmup()
  for(const check of [{pain10:1,stiffness:0},{pain:1},{stiffness:1,pain10:0}]){
    const plan=warmup.plan('D1',['Hang Clean'],{...recovery,d:{check}},{...initial,enabled:{clean:true,sldl:true}})
    assert.ok(plan.amber&&plan.easy)
    assert.equal(plan.options.length,0)
    assert.ok(!plan.blocks.flatMap(b=>b[1]).some(id=>['clean','sldl'].includes(id)))
  }
})

test('Una molestia en Daily Mobility protege el resto del día y se aísla por cuenta',()=>{
  const warmup=loadWarmup()
  warmup.connect('A',{[date+'_daily']:{...initial,stop:'ankle1'}})
  assert.ok(warmup.halted(date))
  warmup.connect('B')
  assert.equal(warmup.halted(date),false)
})
