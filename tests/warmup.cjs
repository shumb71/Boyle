const assert = require('node:assert/strict')
const {test} = require('node:test')
const {readFileSync} = require('node:fs')
const {runInNewContext} = require('node:vm')
const {join} = require('node:path')

function loadWarmup(){
  const source = readFileSync(join(__dirname,'../warmup.js'),'utf8')
  return runInNewContext(source+'\nWarmup',{setInterval(){},document:{querySelector(){return null}}})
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
