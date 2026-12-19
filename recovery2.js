/* Recovery 2.0. Motor puro, sin red ni persistencia. */
const Recovery2=(()=>{
 const ok=Number.isFinite, clamp=x=>Math.min(100,Math.max(0,x))
 const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null
 const sum=a=>a.length?a.reduce((x,y)=>x+y,0):null
 const med=a=>{const b=a.slice().sort((x,y)=>x-y);return avg(b.slice((b.length-1)>>1,(b.length>>1)+1))}
 const shift=(d,n)=>new Date(Date.parse(d)+86400000*n).toISOString().slice(0,10)
 const validDate=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&ok(Date.parse(d))&&shift(d,0)===d
 const ranges={hrv:[1,400],fc_reposo:[25,160],sueno_total_min:[1,1440],pasos:[0,150000],peso_kg:[25,300],
 zona_moderada_min:[0,1440],zona_vigorosa_min:[0,1440],zona_pico_min:[0,1440]}
 function stats(values,log=false){
  const a=values.filter(ok),b=log?a.map(Math.log):a,m=avg(a),center=med(b)
  const scale=Math.max(log?.05:1,1.4826*med(b.map(x=>Math.abs(x-center))))
  return {n:a.length,mean:m,median:med(a),sd:a.length?Math.sqrt(avg(a.map(x=>(x-m)**2))):null,
    z:x=>a.length>=14&&ok(x)?Math.max(-3,Math.min(3,((log?Math.log(x):x)-center)/scale)):null}
 }
 function metric(file,date,key,today,now){
  const row=file?.dias?.[date], raw=row?.[key], [lo,hi]=ranges[key]
  const stamp=row?._sync?.[key],time=Date.parse(stamp||file?.actualizado)
  const age=Math.floor((now-time)/60000),current=date===today
  const attempt=Date.parse(file?.attempt||row?._attempt)
  const unconfirmed=file?.schema===2&&(!stamp||!ok(time)||!ok(attempt)||time<attempt||time>Date.parse(file.actualizado)+5000)
  let status=raw==null?'ausente':!ok(raw)||raw<lo||raw>hi||date>today?'inválido':
   current&&(!ok(time)||age< -5||age>1440||date>new Date(time+14*3600000).toISOString().slice(0,10))?'antiguo':
   current&&file?.error?'sin verificar':current&&unconfirmed?'sin verificar':
   !stamp||!ok(time)?'parcial':'válido'
  if(key==='sueno_total_min'&&row?.sleepIncomplete)status='incompleto'
  return {value:['parcial','válido'].includes(status)?raw:null,status,date,stamp,source:file?.takeout_hasta>=date?'Fitbit · archivo histórico':'Fitbit · Google Health'}
 }
 function activities(g,f,catG,catF,hidden=[]){
  const out=[],seen=new Set()
  for(const [source,list,cat] of [['Garmin',g?.actividades,x=>catG(x.tipo)],['Fitbit',f?.actividadesFitbit,catF]]){
   for(const a of Array.isArray(list)?list:[]){
    if(!a||source==='Fitbit'&&hidden.includes(a.id))continue
    const id=a.id&&source+a.id
    if(id&&seen.has(id))continue
    if(id)seen.add(id)
    const min=ok(a.duracion_min)&&a.duracion_min>0&&a.duracion_min<=1440?a.duracion_min:null
    const type=String(a.tipo||'')
    const kind=/run/i.test(type)?'carrera':/cycl|bik/i.test(type)?'bici':cat(a)
    const start=Date.parse(a.inicio)
    let duplicate=false,possible=false
    for(const x of out){
     if(x.fuente===source||x.used||!min||!x.min)continue
     const alike=x.cat===kind||['senderismo','caminata'].includes(x.cat)&&['senderismo','caminata'].includes(kind)
     if(!alike||Math.abs(x.min-min)>Math.max(3,.2*min))continue
     if(ok(x.start)&&ok(start)){
      if(Math.abs(x.start-start)<=Math.min(300000,min*12000)&&kind!=='otro'){x.used=true;duplicate=true;break}
     }else possible=true
    }
    if(!duplicate)out.push({cat:kind,min,start,possible,fuente:source,hr:a.fc_media??null,cal:a.calorias??null})
   }
  }
  return out
 }
 function load(session,acts,zones){
  const s=session?.completado?session:null
  const sets=(s?.ejerciciosRealizados||[]).flatMap(e=>e.sets||[]).filter(x=>x.r>0||x.t>0||x.dist>0)
  const rpe=sets.map(x=>x.rpe).filter(x=>ok(x)&&x>=1&&x<=10)
  const rir=sets.map(x=>x.rir).filter(x=>ok(x)&&x>=0&&x<=10)
  const duration=s?.duracion_min, sr=s?.sessionRPE
  const confirmed=acts.filter(a=>!a.possible&&ok(a.min))
  const strength=!!s||acts.some(a=>a.cat==='pesas')
  return {sessions:acts.length,strength,duration:ok(duration)&&duration>0&&duration<=1440?duration:null,sets:sets.length||null,effective:sets.some(x=>typeof x.efectiva==='boolean')?sets.filter(x=>x.efectiva===true).length:null,
   rpe:avg(rpe),rir:avg(rir),internal:ok(duration)&&duration>0&&duration<=1440&&ok(sr)&&sr>=1&&sr<=10?duration*sr:null,
   activity:sum(confirmed.map(a=>a.min)),cardio:sum(confirmed.filter(a=>['carrera','bici','natacion','caminata','senderismo'].includes(a.cat)).map(a=>a.min)),
   zones:zones.every(ok)&&sum(zones)<=1440?sum(zones):null,uncertain:acts.some(a=>a.possible||!a.min),duplicates:acts.filter(a=>a.used).length}
 }
 function rollingSleep(fit,date,now){
  if(fit?.error||fit?.schema===2&&(!ok(Date.parse(fit.attempt))||now-Date.parse(fit.attempt)>86400000))return [null,null]
  // Únicamente si existen tramos observados. Unir solapamientos, incluso entre fechas.
  const spans=[]
  for(let i=0;i<5;i++){
   const row=fit?.dias?.[shift(date,-i)]
   if(row?.sleepIncomplete||fit?.schema===2&&!(Date.parse(row?._sync?.sueno_total_min)>=Date.parse(fit.attempt)))continue
   const list=row?.sleepSpans
   if(!Array.isArray(list))continue
   for(const pair of list){
    if(!Array.isArray(pair))continue
    const [a,b]=pair.map(x=>Date.parse(x))
    if(a<b&&b<=now&&b-a<=86400000)spans.push([a,b])
   }
  }
  const minutes=h=>{
   let last=now-h*3600000,total=0
   for(const [a,b] of spans.sort((x,y)=>x[0]-y[0])){
    if(b<=last)continue
    total+=b-Math.max(a,last);last=b
   }
   return total?Math.round(total/60000):null
  }
  return [minutes(24),minutes(72)]
 }
 function lumbarAlert(x){
  return x?.[5]===2?'Acude a urgencias ahora o llama al 112. No conduzcas.':x?.[5]===1?'Solicita atención médica urgente hoy.':''
 }
 function model({manager,fit,gar,today,now=Date.now(),target=450,check,session,turn,catG,catF,hidden,signal}){
  const cache=new Map()
  function day(date){
   if(cache.has(date))return cache.get(date)
   const f=fit?.dias?.[date],g=gar?.dias?.[date]
   const fields=Object.fromEntries(Object.keys(ranges).map(k=>[k,metric(fit,date,k,today,now)]))
   const vals=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]))
   const recent=date===today
   const old=(file,stamp)=>file?.error||!ok(Date.parse(stamp))||now-Date.parse(stamp)>86400000
   const garOld=recent&&(old(gar,g?._sync?.actividades||gar?.actualizado)||gar?.schema===2&&!(Date.parse(g?._sync?.actividades)>=Date.parse(gar.attempt))||g?._sync&&!g._sync.actividades&&g.actividades?.length)
   const fitOld=recent&&(old(fit,f?._sync?.actividadesFitbit||fit?.actualizado)||fit?.schema===2&&!(Date.parse(f?._sync?.actividadesFitbit)>=Date.parse(fit.attempt))||Date.parse(f?._sync?.actividadesFitbit)<Date.parse(f?._attempt))
   const acts=manager?(manager.days[date]||[]).filter(a=>a.src==='G'?!garOld:!fitOld)
    :activities(garOld?null:g,fitOld?null:f,catG,catF,hidden)
   const legacy=manager?.legacy?.[date]
   if(legacy)acts.push(...activities(garOld?null:legacy,fitOld?null:legacy,catG,catF,hidden))
   const hiddenData=!!(fitOld&&f?.actividadesFitbit?.length||garOld&&g?.actividades?.length)
   const row={...vals,date,fields,acts,garOld,hiddenData,check:check(date),turn:turn(date),load:load(session(date),acts,[vals.zona_moderada_min,vals.zona_vigorosa_min,vals.zona_pico_min])}
   if(manager?.pending.has(date))row.load.uncertain=true
   cache.set(date,row);return row
  }
  function evaluate(date){
   const rows=Array.from({length:29},(_,i)=>day(shift(date,-i))),[d,...past]=rows,c=d.check
   const base=k=>stats(past.map(x=>x[k]),k==='hrv'),hz=base('hrv').z(d.hrv),rz=base('fc_reposo').z(d.fc_reposo)
   const sleep=rows.slice(0,7).map(x=>x.sueno_total_min),three=sleep.slice(0,3).filter(ok)
   const debt=a=>sum(a.filter(ok).map(x=>Math.max(0,target-x)))
   const loss=debt(three),debt7=debt(sleep)
   const sleepScore=three.length===3?clamp(100*(1-.35*Math.max(0,1-sleep[0]/target)-.65*loss/(3*target))):null
   const core=[hz,rz,sleepScore].every(ok)
   const score=core?Math.round(.4*clamp(75+18*hz)+.2*clamp(75-15*rz)+.4*sleepScore):null
   const night=rows[1].turn==='Noche',consecutive=night&&rows[2].turn==='Noche'
   const transition=d.turn!==rows[1].turn&&!!d.turn&&!!rows[1].turn
   const work=night&&loss===0?(consecutive?6:3):0
   const effort=signal(shift(date,-1)),cost=effort?.f===2?8:effort?.f===1?4:0
   // Indicador orientativo de fatiga externa. La actividad reciente pesa más.
   const recent=rows.slice(0,3).map(x=>x.load.activity)
   const fatigueMinutes=recent.every(ok)?Math.round(recent[0]+recent[1]*.5+recent[2]*.25):null
   const sensations=c?100*(1-(c.fatigue+c.stress+5-c.energy)/14):null
   let ready=core&&c?Math.round(clamp(.75*score+.25*sensations-work-cost)):null
   if(ok(ready)){
    if(loss>=target*.5||debt7>=target||night||cost||c.energy<=2||c.stress>=3||c.fatigue>=3)ready=Math.min(ready,74)
    if(d.sueno_total_min<target*.6||loss>=target||c.fatigue>=4||c.stress>=5)ready=Math.min(ready,49)
   }
   const w=c?.response
   const severe=c?.stiffness==null?c?.pain>=3:c.stiffness>=4||c.pain10>=5
   const symptoms=c?.stiffness==null?c?.pain>0:c.stiffness>0||c.pain10>0
   const eased=w?.resolved && c?.pain10===0 && c.stiffness>0 && c.stiffness<=2
   const x=c?.lumbarV1,alert=lumbarAlert(x)
   const pause=alert||c?.rest10>0||x?.[2]===2||x?.[3]===2
   const lumbar=pause||w?.stop||severe?'limited':!c?'unknown':x?.[1]>0||w?.active||symptoms&&!eased?'caution':'clear'
   const confidence=!core?'Datos insuficientes':!c||sleep.filter(ok).length<6||!d.turn||gar?.error||!gar||d.garOld||d.hiddenData||d.load.uncertain?'Baja':
     ['hrv','fc_reposo','sueno_total_min'].every(k=>d.fields[k].status==='válido'&&base(k).n>=24)&&date===today?'Alta':'Media'
   const level=lumbar==='limited'?'low':ready==null?'unknown':ready<50?'low':ready<75||lumbar==='caution'||confidence==='Baja'?'mid':'good'
   const plan=lumbar==='limited'?['Aplaza la fuerza y los movimientos que provoquen dolor','Descanso o paseo cómodo si lo toleras']:
    level==='unknown'?['Sin pauta automática. Revisa los datos y la valoración','Solo actividad cómoda si la toleras']:
    level==='low'?['Descanso de fuerza','Paseo suave opcional']:
    level==='mid'?['Hasta ⅔ de las series previstas · carga ligera · RIR 4','10–15 min suaves si se toleran']:
    [eased&&symptoms?'Retoma gradualmente · solo fuerza cómoda · sin explosivos':'Series previstas · RIR 2–3 · sin forzar','20 min cómodos']
   const phase=alert?'Atención urgente':lumbar==='limited'?'Pausa':lumbar==='unknown'?'Sin valorar':lumbar==='clear'?'Sin limitación registrada':x?.[2]===0&&x?.[3]===0&&c.pain10<=2&&!w?.active&&!c.stiffness?'Readaptación':'Recuperación inicial'
   if(pause)plan.splice(0,2,alert||'Pausa la fuerza y consulta por las molestias','Aplaza el cardio')
   else if(lumbar==='caution'&&x?.some?.(v=>v>=0))plan[0]='Evita gestos molestos. Sin progresión de cargas'
   const periods=[7,14,28].map(n=>{
    const a=rows.slice(0,n).map(x=>x.load),values=k=>a.map(x=>x[k]).filter(ok)
    return {n,sessions:sum(values('sessions')),duration:sum(values('duration')),strength:a.filter(x=>x.strength).length||null,sets:sum(values('sets')),effective:sum(values('effective')),activity:sum(values('activity')),cardio:sum(values('cardio')),zones:sum(values('zones')),zoneDays:values('zones').length,internal:sum(values('internal')),rpe:avg(values('rpe')),rir:avg(values('rir')),uncertain:a.filter(x=>x.uncertain).length,duplicates:sum(values('duplicates'))}
   })
   // Volumen reciente observado, sin sumar las zonas diarias a los entrenamientos.
   const recentCardio=sum(rows.slice(0,3).map(x=>x.load.cardio).filter(ok))
   if(level==='good'&&(recentCardio>=150||d.load.cardio>=45||fatigueMinutes>=120))
    plan[1]='Carga reciente alta · prioriza recuperación suave'
   return {phase,alert,fatigueMinutes,recentCardio,date,d,rows,base,score,ready,level,lumbar,confidence,plan,periods,night,consecutive,transition,work,cost,hz,rz,
    sleepScore,loss,debt7,sleepMean:avg(three),mean7:avg(sleep.filter(ok)),coverage:three.length,days:sleep.filter(ok).length,
    allowImpact:false,label:lumbar==='limited'?'Prioriza la zona lumbar':{unknown:'Evaluación incompleta',low:'Recuperación ligera',mid:'Reduce la carga',good:'Sesión habitual'}[level]}
  }
  return {evaluate,day}
 }
 return {lumbarAlert,rollingSleep,model,metric,load,activities,stats,validDate,shift,avg}
})()
if(typeof module!=='undefined')module.exports=Recovery2
