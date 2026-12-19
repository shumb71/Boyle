const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const read=file=>fs.readFileSync(file,'utf8')
const Recovery2=require('../recovery2.js')
const today='2026-12-19',now=Date.parse(today+'T12:00Z'),stamp=new Date(now).toISOString()
const fit={actualizado:stamp,dias:{}}
for(let i=0;i<30;i++)fit.dias[Recovery2.shift(today,-i)]={hrv:55,fc_reposo:58,sueno_total_min:470}
const blank={pain10:0,stiffness:0,energy:4,fatigue:1,stress:1}
function evaluate(c){
 return Recovery2.model({today,now,fit,gar:{actualizado:stamp},manager:{days:{},pending:new Set()},check:d=>d===today?c:null,turn:()=> 'Libre',session:()=>null,signal:()=>null}).evaluate(today)
}
const html=read('index.html'),extract=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
const elements={'br-checkin':{dataset:{date:today}},'br-saved':{},'lum-alert':{}}
let saved
const box=vm.createContext({Recovery2,setInterval(){},hoyLocal:()=>today,document:{getElementById:k=>elements[k]},boyleOwner:'demo',fbUser:{uid:'demo'},boylePending:{},boyleReadCheckin:()=>saved,boyleDraft:null,boyleRecoveryUI(){},boyleCheckinStatus:()=>'',boyleFlushCheckins(){},boylePendingKey:()=>'',localStorage:{setItem(_,s){saved=JSON.parse(s)[today]}}})
const run=s=>vm.runInContext(s,box)
run(read('warmup.js'))
run(read('recovery-ui.js'))
run(extract('function boyleCheckin()', 'let boyleOwner')+extract('function boyleValidCheckin','function boyleReadCheckin')+extract('function boyleSaveCheckin','function boyleCheckinStatus'))
for(const [k,v] of Object.entries(blank))elements['br-'+k]={value:String(v)}
function submit(rest,move,zone,trend,walk,alarm=-1){
 elements['br-pain10'].value=String(rest)
 ;[move,zone,trend,walk,1,alarm].forEach((value,i)=>elements['lum-'+i]={value:String(value)})
 run('lumbarUpdate();boyleSaveCheckin()')
 box.p=evaluate(saved)
 assert.equal(saved.pain10,Math.max(rest,move))
 assert.match(run('boyleCheckin()'),new RegExp('id="br-pain10" value="'+rest+'"'))
 assert.match(run('lumbarWeek(p)'),/7 días/)
 return box.p
}
assert.equal(evaluate(null).lumbar,'unknown')
assert.equal(evaluate(blank).lumbar,'clear')
assert.equal(evaluate({...blank,stiffness:null,pain:3}).lumbar,'limited')
assert.equal(submit(0,0,0,1,1).lumbar,'clear')
assert.equal(submit(0,1,1,0,0).phase,'Readaptación')
assert.equal(submit(0,2,1,1,1).phase,'Recuperación inicial')
assert(run("Warmup.plan(1,['Hang Clean'],p,{before:0},p.date).amber"))
for(const v of [[1,2,1,1,1],[0,2,1,2,0],[0,1,1,1,2],[0,5,1,1,1],[0,0,0,1,1,1],[0,0,0,1,1,2]]){
 assert.equal(submit(...v).lumbar,'limited')
 assert(run("Warmup.plan(1,['Hang Clean'],p,{before:0},p.date).reason"))
}
assert.match(box.p.plan[0],/112/)
assert.match(elements['lum-alert'].textContent,/112/)
assert.equal(run('lumbarValues(["<img>"])[0]'),-1)
console.log('V093 OK · valoración, historial, escenarios, alertas y calentamiento')
// V094 · Cada pulsación debe sobrevivir a la reconstrucción de Hoy.
const form={dataset:{date:today},querySelector:id=>elements[id.slice(1)]}
for(const [i,n] of [11,6,3,3,5,3].entries()){
 const input=elements['lum-'+i]
 const buttons=Array.from({length:n+1},()=>({closest:()=>form,setAttribute(k,v){this[k]=v}}))
 input.parentElement={querySelectorAll:()=>buttons}
 for(let j=0;j<=n;j++){
  const v=j===n?-1:j
  box.btn=buttons[j]
  run('lumbarPick(btn,'+i+','+v+')')
  assert.equal(input.value,String(v))
  assert.equal(buttons.filter(b=>b['aria-pressed']==='true').length,1)
  assert(run('boyleCheckin()').includes('aria-pressed="true" onclick="lumbarPick(this,'+i+','+v+')"'))
 }
}
assert(run('lumbarWeek(p,["lumbar"])').includes('data-br-panel="lumbar" open'))
let scrolled=false
elements['br-checkin'].focus=()=>{}
elements['br-checkin'].scrollIntoView=()=>{scrolled=true}
box.navTo=(id,title,cb)=>{assert.equal(id,'hoy');cb()}
box.boyleViewedDate='2026-12-10'
run('lumbarEditToday()')
assert.equal(box.boyleViewedDate,null)
assert(scrolled)
console.log('V094 OK · 37 opciones, borrador y acceso desde Recuperación')
