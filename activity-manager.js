// Boyle Activity Manager 1.0 · proyección de solo lectura de los dos historiales.
const ActivityManager=(()=>{
 const sports={pesas:'Fuerza',senderismo:'Senderismo',carrera:'Carrera',bici:'Ciclismo',caminata:'Paseo',natacion:'Natación',otro:'Otra actividad'}
 const defaults={mode:'ask',threshold:60,prefs:{pesas:'G',senderismo:'G',carrera:'G',bici:'G',caminata:'F'}}
 const choices={G:'Conservar Garmin',F:'Conservar Fitbit',both:'Contar ambas',none:'Excluir ambas',later:'Decidir más tarde'}
 function sport(a){
  const t=String(a.tipo||'').toLowerCase()
  if(/strength|weight_lifting|free_weights|fuerza|pesas/.test(t))return 'pesas'
  if(/hik|sender/.test(t))return 'senderismo'
  if(/run|carrera/.test(t))return 'carrera'
  if(/cycl|bik|bici/.test(t))return 'bici'
  if(/walk|paseo|caminata/.test(t))return 'caminata'
  if(/swim|natac/.test(t))return 'natacion'
  return 'otro'
 }
 const instant=s=>typeof s==='string'&&/(Z|[+-]\d\d:\d\d)$/i.test(s)?Date.parse(s):NaN
 const positive=x=>Number.isFinite(x)&&x>0
 function compare(a,b,threshold){
  const timed=[a.start,b.start,a.end,b.end].every(Number.isFinite)
  const ratio=timed?100*Math.max(0,Math.min(a.end,b.end)-Math.max(a.start,b.start))/Math.min(a.end-a.start,b.end-b.start):null
  const metrics=['min','km','hr','cal'].filter(k=>positive(a[k])&&positive(b[k]))
  const similar=metrics.filter(k=>Math.abs(a[k]-b[k])<=Math.max(a[k],b[k])*(k==='hr'?.12:k==='cal'?.35:.22))
  const same=a.cat===b.cat&&a.cat!=='otro'
  if(timed?ratio<threshold:a.date!==b.date||!similar.length||(!same&&similar.length<2))return null
  return {ratio,similar,automatic:timed&&a.explicitEnd&&b.explicitEnd&&same&&similar.includes('min')&&similar.length===metrics.length}
 }
 function reconcile(gar={},fit={},state={},hidden=[]){
  const settings={...defaults,...state.settings,prefs:{...defaults.prefs,...state.settings?.prefs}}
  const threshold=Number(settings.threshold)
  const rows=[],seen=new Set(),groups=[],days={},pending=new Set()
  const history=Object.entries(state.events||{}).map(([id,e])=>({...e,id}))
   .filter(e=>Array.isArray(e.keys)&&Object.hasOwn(choices,e.choice))
   .sort((a,b)=>(a.at?.toMillis?.()??a.time)-(b.at?.toMillis?.()??b.time)||a.id.localeCompare(b.id))
  const last=new Map()
  for(const e of history)for(const key of e.keys)last.set(key,e)
  for(const [src,file,field] of [['G',gar,'actividades'],['F',fit,'actividadesFitbit']]){
   for(const [date,day] of Object.entries(file||{})){
    const occurrences=new Map()
    for(const a of Array.isArray(day?.[field])?day[field]:[]){
     if(!a||src==='F'&&hidden?.includes(a.id))continue
     const start=instant(a.inicio),finish=instant(a.fin)
     const duration=positive(a.duracion_min)&&a.duracion_min<=1440?a.duracion_min:null
     const end=finish>start?finish:!a.fin&&duration?start+duration*60000:NaN
     const min=duration??(end>start?(end-start)/60000:null)
     const signature=JSON.stringify([date,a.tipo,start,min])
     const n=occurrences.get(signature)||0
     occurrences.set(signature,n+1)
     const fallback=src+':'+signature+':'+n
     // Conservar decisiones anteriores a la importación de IDs nativos.
     const native=a.id!=null&&a.id!==''?src+'#'+a.id:null
     const key=native&&(!last.has(fallback)||last.has(native))?native:fallback
     if(seen.has(key))continue
     seen.add(key)
     const row={removalKey:a.removalKey,explicitEnd:finish>start,key,date,src,fuente:src==='G'?'Garmin':'Fitbit',cat:sport(a),type:a.tipo,start,end,min,km:a.distancia_km,hr:a.fc_media,cal:a.calorias,links:[]}
     rows.push(row)
    }
   }
  }
  const fitRows=rows.filter(x=>x.src==='F')
  // Descartar días alejados antes de comparar las métricas.
  for(const x of rows)x.dayMs=Date.parse(x.date)
  for(const g of rows.filter(x=>x.src==='G'))for(const f of fitRows){
   if(Math.abs(g.dayMs-f.dayMs)>2*86400000)continue
   const match=compare(g,f,threshold>0&&threshold<=100?threshold:60)
   if(match){g.links.push({other:f,match});f.links.push({other:g,match})}
  }
  // Componentes conexos para que un recorrido y sus tramos se resuelvan juntos.
  for(const first of rows){
   if(first.group)continue
   const group={items:[first]}
   first.group=group
   for(const x of group.items)for(const {other} of x.links){
    if(!other.group){other.group=group;group.items.push(other)}
   }
   const items=group.items,keys=items.map(x=>x.key).sort()
   const event=last.get(first.key)
   const exact=event&&items.every(x=>last.get(x.key)===event)&&JSON.stringify(keys)===JSON.stringify(event.keys)
   const choice=exact?event.choice:null
   const unresolved=items.length>1&&(!choice||choice==='later')
   const pref=settings.prefs[first.cat]
   const automatic=unresolved&&!choice&&settings.mode==='auto'&&items.length===2&&first.links[0].match.automatic&&['G','F'].includes(pref)&&items.every(x=>!last.has(x.key))
   Object.assign(group,{keys,choice,unresolved,automatic:automatic?pref:null})
   groups.push(group)
   const allowed=x=>{
    const c=last.get(x.key)?.choice
    return !c||c==='later'||c==='both'||c===x.src
   }
   const provisional=items.find(x=>x.src===(group.automatic||'G')&&allowed(x))||items.find(allowed)
   for(const x of items){
    x.counted=allowed(x)&&(!unresolved||x.src===provisional?.src)
    x.provisional=unresolved
    x.used=items.length>1&&x.counted&&choice!=='both'
    if(unresolved)pending.add(x.date)
    if(x.counted){
     const {links,group,...activity}=x
     ;(days[x.date]??=[]).push(activity)
    }
   }
  }
  return {rows,groups,days,pending,settings,history}
 }
 // Corte compartido por todos los dispositivos, independiente de la primera sincronización.
 const since=Date.parse('2026-12-15T18:48:12Z')
 // Clave válida como campo Firestore incluso con identificadores que contienen puntos.
 function records(day,date,src){
  let list=day?.[src==='G'?'actividades':'actividadesFitbit']
  if(!Array.isArray(list))list=[]
  if(src==='G'&&!list.length&&day?.fuerza)list=[day.fuerza]
  const seen=new Map()
  return list.filter(Boolean).map(a=>{
   const signature=JSON.stringify([date,a.tipo,instant(a.inicio),a.duracion_min])
   const ordinal=seen.get(signature)||0
   seen.set(signature,ordinal+1)
   const fallback=src+'_'+encodeURIComponent(signature).replaceAll('.','%2E')+'_'+ordinal
   const key=a.id!=null&&a.id!==''?src+'#'+encodeURIComponent(a.id).replaceAll('.','%2E'):fallback
   return {a,key,fallback}
  })
 }
 function forward(gar,fit,state,hidden){
  const legacy={},current={G:{},F:{}}
  for(const [src,file,field] of [['G',gar,'actividades'],['F',fit,'actividadesFitbit']]){
   for(const [date,day] of Object.entries(file||{})){
    for(const {a,key,fallback} of records(day,date,src)){
     if(state?.removed?.[key]??state?.removed?.[fallback])continue
     const start=instant(a.inicio),end=instant(a.fin)
     const recent=Number.isFinite(start)?start>=since:Number.isFinite(end)?end>=since:date>'2026-12-15'
     const target=recent?current[src]:legacy
     const row=target[date]??={}
     ;(row[field]??=[]).push(recent?{...a,removalKey:key}:a)
    }
   }
  }
  const model=reconcile(current.G,current.F,state,hidden)
  model.legacy=legacy
  model.groups=model.groups.filter(g=>g.items.length>1)
  return model
 }
 return {records,forward,reconcile,compare,sports,choices,since}
})()
if(typeof module!=='undefined')module.exports=ActivityManager
