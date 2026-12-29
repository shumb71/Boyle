// Adaptación personal. Las marcas y el temporizador no alteran las series de fuerza.
const Warmup = (()=>{
 const catalog={
 split:['Split squat con apoyo',60,'Con una mano en un apoyo estable, baja en vertical hasta un rango cómodo y vuelve. 4 por lado, sin peso.'],
 kickstand:['Bisagra con apoyo',60,'Una mano en una silla estable. Deja la punta del pie trasero en el suelo. Lleva la cadera atrás sin girar el tronco. 4 por lado.'],
 wallslide:['Deslizamiento en pared',60,'De cara a la pared, desliza las manos hacia arriba sin arquear la espalda. 5 repeticiones cómodas.'],
 row:['Remo sentado con banda',60,'Banda ligera bien anclada a la altura del pecho. Acerca los codos al cuerpo sin balancearte. 6 repeticiones.'],
 clean:['Hang Clean · ensayo de posiciones',90,'Solo si estás sin molestias y ya dominas el gesto. Con una pica ligera, repasa por separado el inicio desde mitad del muslo y la recepción. 2 rondas de 3 ensayos tranquilos, sin salto ni carga. Las imágenes muestran las posiciones, no el tirón.'],
 walk:['Marcha cómoda',180,'Camina en llano o pedalea con poca resistencia. Empieza despacio.'],
 ankle:['Tobillo en pared',60,'5 balanceos por lado con el talón apoyado.'],
 breath:['Respiración tranquila',60,'Boca arriba con rodillas flexionadas, respira sin forzar.'],
 slide:['Deslizamiento de brazos',60,'Boca arriba, desliza los brazos sin arquear la espalda. 6 repeticiones.'],
 hinge:['Bisagra sin peso',60,'Lleva la cadera atrás hacia una pared cercana. 5 repeticiones cómodas.','Hip hinge sin peso'],
 squat:['Sentarse y levantarse',60,'Usa una silla estable y alta. 5 repeticiones con apoyo, sin forzar profundidad.'],
 push:['Empuje en pared',60,'5 flexiones cortas contra la pared, con el cuerpo alineado.'],
 reach:['Movilidad escapular',60,'Sentado con apoyo, acerca y separa los omóplatos, 6 veces sin encoger los hombros.'],
 heel:['Elevación de talones',60,'Con apoyo estable, sube y baja los talones 6 veces.']
 }
 const poses={
 split:['Pies escalonados','Desciende con apoyo'],
 kickstand:['Punta trasera apoyada','Cadera atrás sin girar'],
 wallslide:['Codos doblados','Manos hacia arriba'],
 row:['Brazos extendidos','Codos junto al tronco'],
 clean:['Pica a mitad del muslo','Recepción sobre los hombros'],
  walk:['De pie, hombros sueltos','Da un paso cómodo'],
  ankle:['Talón en el suelo','Rodilla hacia la pared'],
  breath:['Inspira con suavidad','Suelta el aire sin forzar'],
  slide:['Codos flexionados','Desliza hacia la cabeza'],
  hinge:['De pie cerca de la pared','Lleva la cadera atrás'],
  squat:['Sentado con apoyo','Ponte de pie'],
  push:['Brazos extendidos','Acerca el pecho a la pared'],
  reach:['Relaja los hombros','Acerca los omóplatos'],
  heel:['Pies planos','Eleva ambos talones']
 }
 const namesEn={split:'Supported split squat',kickstand:'Kickstand hinge',wallslide:'Wall slide',row:'Seated band row',clean:'Hang clean rehearsal',walk:'Easy walk',ankle:'Wall ankle mobility',breath:'Relaxed breathing',slide:'Floor slide',hinge:'Hip hinge',squat:'Sit to stand',push:'Wall push-up',reach:'Scapular retraction',heel:'Heel raise'}
 const entries=new Map()
 const impact=new Set(['high_knee_skip','high_knee_run','straight_skip','straight_run','backward_run','lateral_skip','cross_over','cross_under'])
 const available=x=>['active','conditional'].includes(x.status)&&!impact.has(x.id)&&x.id!=='heel_up'
 let loadError=false,ladder=[]
 function install(data){
  if(data.schemaVersion!==1||!data.exercises?.length)throw Error('Formato del catálogo')
  if(!Array.isArray(data.ladder)||data.ladder.length!==10||new Set(data.ladder.map(x=>x.id)).size!==10||
    data.ladder.some(x=>!/^ladder_[a-z]+$/.test(x.id)||!x.nameEs||!x.nameEn||!x.cue||!x.pdfPages||!Array.isArray(x.steps)||!x.steps.length))throw Error('Escalera incompleta')
  ladder=data.ladder
  for(const x of data.exercises){
   if(!/^[a-z0-9_]+$/.test(x.id)||entries.has(x.id)||x.images.start!==x.id+'-start.webp'||x.images.end!==x.id+'-end.webp')throw Error('Ficha inválida')
   entries.set(x.id,x)
   if(!available(x))continue
   const d=x.dose
   // El reloj solo traduce los tiempos respiratorios. Sin duración, usar cronómetro.
   const seconds=d?.seconds|| (d?.breaths?d.breaths*(d.inhaleCounts+d.exhaleCounts):0)
   catalog[x.id]=[x.nameEs,seconds,x.cue]
   poses[x.id]=['Inicio · '+x.nameEs,'Gesto · '+x.nameEs]
  }
 }
 const ready=typeof fetch==='undefined'?Promise.resolve():fetch('./warmup_catalog.json?v=099r1')
  .then(r=>{if(!r.ok)throw Error();return r.json()}).then(install)
  .catch(()=>{loadError=true}).then(()=>{if(owner){refresh();actualizarWarmupBadge()}})
 function imagePath(id,i){
  const x=entries.get(id)
  return './warmup-img/'+(x?x.images[i?'end':'start']+'?v=86r1':id+'-'+i+'.webp')
 }
 function dose(x){
  const d=x.dose
  if(d?.seconds)return d.seconds+' s'
  if(d?.rollsPerSegment)return '10 pases por tercio · aplicar 10 al último tercio es una adaptación.'
  if(d?.breaths)return '3 respiraciones · inspira por la nariz 3 tiempos y espira por la boca con los labios fruncidos en 6. Respira cómodamente. Reloj de 27 s adaptado.'
  if(d?.repsPerSide)return referenceDose(x)
  if(d?.distance)return 'Referencia lineal general · 20 yardas o metros. Acorta la distancia y reduce la velocidad según espacio y tolerancia (adaptación personal).'
  return 'Dosis específica pendiente de verificar'
 }
 function source(x){
  const s=x.source
  const fig=s.figure?'fig. '+s.figure+' (pie cotejado)':'sin figura numerada identificada'
  return 'M. Boyle · 3.ª ed. · cap. '+s.chapter+' · PDF '+s.pdfPages+' · '+fig+(s.technique==='partial'?' · técnica parcial':'')
 }
 let bookMode=false,preview=null
 function referenceDose(x){
  if(x.id==='ankle1')return '9 repeticiones · 3 hacia fuera, 3 al frente y 3 hacia dentro.'
  if(x.id==='thoracic_reach')return '3 alcances en cada dirección con espiración.'

  const d=x.dose
  if(d?.holdSeconds)return 'Mantén '+d.holdSeconds+' s abajo antes de cambiar de lado. Total sin especificar.'
  if(d?.distance)return 'Referencia general · 20 yardas o metros por ejercicio (PDF 56).'
  if(d?.breaths)return '3 respiraciones. Inspira por la nariz en 3 tiempos y espira por la boca con los labios fruncidos en 6 (PDF 45).'
  if(d?.rollsPerSegment)return '10 pases cortos en el primer tercio y 10 en el central. El texto describe el último sin repetir la cifra.'
  if(d?.preferredOverDistance)return 'Boyle prefiere 3 repeticiones por lado y desaconseja recorrer una distancia en este ejercicio.'
  if(d?.directions)return '9 repeticiones · 3 hacia fuera, 3 al frente y 3 hacia dentro.'
  if(d?.repsPerSide)return d.repsPerSide+' alcances por dirección.'
  if(d?.seconds)return d.seconds+' s'
  return 'Dosis individual sin confirmar en el texto consultado.'
 }
 function ladderPanel(el){
  const cards=ladder.map((x,i)=>{
   const open=el.querySelector('#wu-card-'+x.id)?.open
   const steps=x.steps.map((t,j)=>'<li><b>'+(j+1)+'</b> '+esc(t)+'</li>').join('')
   return `<details class="wu-line neutral" id="wu-card-${x.id}" ${open?'open':''}>
    <summary><span>${i+1}. ${esc(x.nameEs)}</span><b>Consulta</b></summary>
    <div><strong>${esc(x.nameEn)}</strong><ol class="wu-steps" aria-label="Secuencia orientativa">${steps}</ol>
    <p>${esc(x.cue)}</p><small>Boyle · 3.ª ed. · cap. 11 · PDF ${esc(x.pdfPages)}${x.figure?' · fig. '+esc(x.figure):' · texto'}</small></div></details>`
  }).join('')
  return '<section id="wu-block-ladder"><h4 id="wu-card-ladder">Escalera de agilidad · 10 variantes</h4><p>Solo consulta · estas variantes no cuentan para completar tu plan.</p><p>Boyle dedica unos 5 minutos al bloque, dos veces por semana (PDF 206). En el calentamiento lateral lo sitúa al final (PDF 64). Se eligen variantes, sin tener que hacer las diez.</p><small>Los pasos numerados resumen el texto del libro.</small>'+cards+'</section>'
 }
 function referencePanel(el){
  if(loadError||!entries.size)return loadError?'No se pudo leer el catálogo. Recarga la página.':'Cargando catálogo…'
  const saved=cycle.sessions?.[hoyLocal()]
  const n=saved?saved.number-1:(cycle.count||0)
  const planned=saved?.planned||direction(n)
  const selected=preview||planned
  const schedule=Array.from({length:12},(_,week)=>{
   const cells=Array.from({length:3},(_,day)=>{
    const i=week*3+day
    const name=labels[direction(i)]
    return '<td>'+(i===n%36?'<strong aria-current="step">'+name+'</strong>':name)+'</td>'
   })
   return '<tr><th scope="row">'+(week+1)+'</th>'+cells.join('')+'</tr>'
  }).join('')
  const next=Array.from({length:3},(_,i)=>labels[direction(n+i)]).join(' → ')
  let out=`<section class="wu-book">
   <p><b>Michael Boyle · 3.ª edición</b><br><i>New Functional Training for Sports</i></p>
   <div class="wu-schedule"><b>Tu ciclo · sesión ${n%36+1} de 36</b><br>${next}
   <p>Alternancia personal por sesiones de fuerza completadas. Boyle elige la dirección según el trabajo posterior (PDF 55).</p>
   <div class="wu-actions">${['L','A'].map(d=>'<button data-preview="'+d+'" aria-pressed="'+(selected===d)+'">'+labels[d]+(d===planned?' · prevista':'')+'</button>').join('')}</div>
   <details class="wu-weeks" ${el.querySelector('.wu-weeks')?.open?'open':''}><summary>Ver las 12 semanas</summary>
   <small>Previsión a tres sesiones por semana. Si omites una sesión, conservas el turno.</small>
   <table><thead><tr><th>Sem.</th><th>Día 1</th><th>Día 2</th><th>Día 3</th></tr></thead><tbody>${schedule}</tbody></table></details></div>
   <button data-jump="dynamic">Ir al bloque ${labels[selected].toLowerCase()} ↓</button>
   <button data-jump="ladder">Escalera · 10 variantes</button>
   <aside>Solo consulta. Incluye movimientos que pueden estar excluidos de tu plan. Cambiar de vista no registra ejercicios ni modifica la alternancia.</aside>
   <p>El capítulo 13 (PDF 228) ordena la preparación antes del trabajo de potencia y fuerza. Los capítulos 4 y 5 detallan los movimientos. Abre cada ficha para ver técnica, dosis y fuente.</p>
   <small>Los esquemas son propios y están pendientes de validación. El PDF contiene los pies de figura sin las fotografías.</small>`
  const groups=[
   ['foam','Rodillo descendente','5–10 min en conjunto. Orientación general de unos 10 pases lentos por posición según tolerancia (PDF 39).'],
   ['stretch','Estiramientos estáticos','Variantes descritas en el capítulo 4. La pauta respiratoria se expresa en tiempos.'],
   ['mobility','Movilidad y activación','El primer ejercicio torácico vuelve a mencionar el rodillo dorsal del primer bloque (PDF 50).'],
   selected==='L'?['linear','Dinámico lineal','Para el trabajo en línea recta. Los seis primeros gestos son lentos. Después aumentan el ritmo y la velocidad (PDF 55–56).']:
     ['lateral','Dinámico lateral','Para desplazamientos laterales. El capítulo 5 describe unos 5 min de movilidad y control motor antes del dinámico y 5 min finales de escalera de agilidad (PDF 64).']
  ]
  for(const [i,[block,title,note]] of groups.entries()){
   const rows=[...entries.values()].filter(x=>x.block===block)
   out+=(i===3?'<h4 id="wu-block-dynamic">':'<h4>')+(i+1)+' · '+title+'</h4><p>'+note+'</p>'
   for(const [j,x] of rows.entries()){
    const id=x.id,open=el.querySelector('#ref-'+id)?.open
    const diagrams=available(x)?'<div class="wu-pair">'+picture(id,0)+picture(id,1)+'</div>':'<p>Esquemas pendientes.</p>'
    out+=`<details id="ref-${id}" data-block="${block}" ${open?'open':''}><summary>${j+1}. ${esc(x.nameEs)}</summary>
      <small>${esc(x.nameEn)}</small><p>${esc(x.cue)}</p><b>${esc(referenceDose(x))}</b>
      <p><small>${esc(source(x))}</small></p>${diagrams}</details>`
   }
  }
  out+=ladderPanel(el)
  return out+'<p>Las tablas 13.7–13.10 (PDF 235–238) describen el programa de fuerza de tres días. La tabla 13.15 corresponde al acondicionamiento. No se ha deducido de ellas una progresión del calentamiento.</p><button data-mode="adapted">Volver a mi plan</button></section>'
 }
 // El historial de Boyle admite una única sesión de fuerza por usuario y fecha.
 const direction=n=>n%2?'A':'L'
 const labels={L:'Lineal',A:'Lateral'}
 let cycle={}, syncing=false, syncWarning=''
 async function commitSession(db,ref,{date,day}){
  return db.runTransaction(async tx=>{
   const data=(await tx.get(ref)).data()||{}
   const previous=data.warmupCycleV2||{}
   if(previous.sessions?.[date])return previous.sessions[date]
   const n=previous.count??0
   if(!Number.isSafeInteger(n)||n<0)throw Error('Contador no válido')
   const planned=direction(n)
   const record=data.warmupV3?.[date+'_'+day]
   const override=record?.direction
   const actual=['A','L'].includes(override)?override:planned
   const entry={day,number:n+1,planned,actual,manual:!!override}
   tx.set(ref,{warmupCycleV2:{count:n+1,sessions:{[date]:entry}}},{merge:true})
   return entry
  })
 }
 const prefix=uid=>'boyle:wu2:'+encodeURIComponent(uid)+':'
 async function flush(){
  const uid=owner
  if(!uid||uid!==fbUser?.uid||syncing||!navigator.onLine)return
  syncing=true
  try{
   const keys=Object.keys(localStorage).filter(k=>k.startsWith(prefix(uid))).sort()
   for(const key of keys){
    if(uid!==owner||uid!==fbUser?.uid)break
    const item=JSON.parse(localStorage.getItem(key))
    if(!item||key!==prefix(uid)+item.date||!/^\d{4}-\d{2}-\d{2}$/.test(item.date)||!/^D[123]$/.test(item.day))continue
    await commitSession(fbDb,fbDb.collection(FB_COL_V2).doc(uid),item)
    localStorage.removeItem(key)
   }
   if(uid===owner&&syncWarning){syncWarning='';refresh()}
  }catch{
   if(uid===owner)syncWarning='Alternancia pendiente de sincronización.'
  }finally{
   syncing=false
   if(uid!==owner)void flush()
   else if(syncWarning)refresh()
  }
 }
 function completed(date,session){
  if(!owner||owner!==fbUser?.uid||!session?.confirmado||!session.completado||!/^D[123]$/.test(session.diaBoyleReal))return
  if(!session.ejerciciosRealizados?.some(e=>!e.finisher&&e.sets.some(s=>s&&(s.p>0||s.r>0))))return
  try{
   localStorage.setItem(prefix(owner)+date,JSON.stringify({date,day:session.diaBoyleReal}))
   syncWarning='Alternancia pendiente de sincronización.'
   void flush()
  }catch{
   const uid=owner
   commitSession(fbDb,fbDb.collection(FB_COL_V2).doc(uid),{date,day:session.diaBoyleReal})
    .catch(()=>{if(uid===owner){syncWarning='No se pudo registrar la alternancia. Vuelve a finalizar la sesión.';refresh()}})
  }
 }
 if(typeof window!=='undefined')window.addEventListener('online',flush)
 function imageUnavailable(e){
  if(e.target.tagName!=='IMG')return
  const label=document.createElement('span')
  label.textContent='Imagen no disponible · '+e.target.alt
  e.target.replaceWith(label)
 }
 function picture(id,i){
  const cue=poses[id][i],phase=i?'Final':'Inicio'
  return `<button type="button" class="wu-pose" data-pose="${id}" data-step="${i}" aria-label="Ampliar · ${esc(catalog[id][0])} · ${phase}"><b>${phase}</b><img loading="lazy" src="${imagePath(id,i)}" width="512" height="512" alt="${esc(cue)}">${entries.has(id)?'':'<span>'+esc(cue)+'</span>'}</button>`
 }
 function enlarge(id,i){
  const dialog=document.createElement('dialog')
  dialog.addEventListener('error',imageUnavailable,true)
  dialog.className='wu-view'
  dialog.setAttribute('aria-label',catalog[id][0])
  const draw=()=>{
   dialog.innerHTML=`<strong>${esc(catalog[id][0])} · ${i?'Final':'Inicio'}</strong><img src="${imagePath(id,i)}" alt="${esc(poses[id][i])}"><p>${esc(poses[id][i])}</p><button type="button">${i?'Ver inicio':'Ver final'}</button> <button type="button">Cerrar</button>`
   const [swap,close]=dialog.querySelectorAll('button')
   swap.onclick=()=>{i=1-i;draw();dialog.querySelector('button').focus()}
   close.onclick=()=>dialog.close()
  }
  draw()
  dialog.onclose=()=>dialog.remove()
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  document.body.append(dialog)
  dialog.showModal()
 }
 const esc=x=>boyleEscape(String(x))
 let remote={},owner=null,timer=null,notice='',kg='',scope='',progress={},rampSets=3
 function connect(uid,records={},state={}){
  if(uid!==owner){document.getElementById('warmup-body')?.removeAttribute('data-scope');document.querySelector('dialog.wu-view')?.close();bookMode=false;onlyToday=false;preview=null;owner=uid;syncWarning='';timer=null;scope='';progress={};notice='';kg=''}
  const changed=JSON.stringify(remote)!==JSON.stringify(records||{})||JSON.stringify(state)!==JSON.stringify(cycle)
  cycle=state||{}
  if(uid&&typeof window!=='undefined')void flush()
  remote=records||{}
  return changed
 }
 function worsened(r){
  return r.worse||r.after>r.before||(r.beforePain!=null&&r.afterPain>r.beforePain)
 }
 // Los registros anteriores o parciales pueden carecer de la marca de pausa.
 function requiresPause(r){
  const limit=r.beforePain==null?3:4
  return r.halt||r.stop||worsened(r)||r.before>=limit||r.after>=limit||r.beforePain>=5||r.afterPain>=5
 }
 function halted(date){
  return Object.entries(remote).some(([k,r])=>k.startsWith(date+'_')&&r&&requiresPause(r))
 }
 function describe(r){
  const pair=k=>r[k]+'/5 de rigidez · '+r[k+'Pain']+'/10 de dolor'
  if(r.beforePain==null)return 'Escala anterior · '+(r.before??'—')+'/5 → '+(r.after??'—')+'/5'
  const state=worsened(r)?'Ha empeorado':r.after==null?'Sin reevaluar':r.after===r.before&&r.afterPain===r.beforePain?'Sigue igual':r.after||r.afterPain?'Ha mejorado':'Ha desaparecido'
  return 'Antes · '+pair('before')+(r.after!=null?' → Después · '+pair('after'):'')+' · '+state
 }
 function response(date){
  const rows=Object.entries(remote).filter(([k,r])=>k.startsWith(date+'_')&&r?.before!=null).map(([,r])=>r)
  const active=rows.some(r=>(r.after??r.before)>0||(r.afterPain??r.beforePain)>0||r.beforePain>0||r.before>=3)
  return {stop:halted(date),active,resolved:!active&&rows.length>0&&rows.every(r=>r.after===0&&r.afterPain===0),text:rows.map(describe).join(' · ')}
 }
 function plan(day,names,p,record,date="",readOnly=false){
  const before=record.before, after=record.after
  if(requiresPause(record))return {reason:'Pausa la preparación y la fuerza. Se han registrado molestias hoy.'}
  if(p.lumbar==='limited'||p.level==='low')return {reason:'Pausa la preparación y la fuerza. Recovery indica descanso o el semáforo lumbar está en rojo.'}
  if(day&&!names.length)return {reason:'Sin sesión de fuerza programada. Puedes elegir un paseo cómodo si lo toleras.'}
  if((!readOnly&&(!Number.isInteger(before)||before<0))||p.lumbar==='unknown'||p.level==='unknown')return {reason:'Completa la valoración de hoy en Recovery y registra cómo está tu lumbar antes de empezar.'}
  const check=p.d.check
  const amber=p.lumbar==='caution'||before>0||after>0||record.beforePain>0||record.afterPain>0||check?.stiffness>0||check?.pain10>0||check?.pain>0
  const reasons=[amber&&('Zona lumbar · '+(check?.stiffness!=null?'valoración inicial de rigidez '+check.stiffness+'/5 y dolor '+check.pain10+'/10':'precaución')+' · '+describe(record)),(p.night||p.d.turn==='Noche')&&'Turno nocturno reciente o actual',p.ready<75&&p.ready!=null&&('Disponibilidad '+p.ready+'/100'),p.confidence==='Baja'&&'Confianza baja'].filter(Boolean).join(' · ')
  const easy=amber||p.night||p.d.turn==='Noche'||p.level!=='good'||p.confidence==='Baja'
  // La selección se basa en los movimientos de la sesión, incluidas las variantes.
  const has=re=>names.some(n=>re.test(n))
  const clean=has(/hang clean|cargada colgada/i)
  const unilateral=has(/single.leg rdl|single.leg straight|unipodal|rumano unilateral/i)
  const split=has(/split squat|rfess|búlgara|zancada atrás/i)
  const squat=names.some(n=>!/lateral|jump|split|salto/i.test(n)&&/squat|sentadilla/i.test(n))
  const hinge=has(/trap bar deadlift|peso muerto|deadlift|swing|bisagra|hip thrust/i)
  const vertical=has(/chin.up|pull.up|pull.down|dominada|jalón/i)
  const row=has(/\brow\b|remo/i)
  const press=has(/bench|press banca|press de|overhead press|incline bench|push.up|flexiones|empuje/i)
  const focus=[clean&&'cargada',unilateral&&'bisagra unilateral',split&&'zancada',squat&&'sentadilla',hinge&&'bisagra',vertical&&'tracción vertical',row&&'remo',press&&'empuje'].filter(Boolean)
  const blocks=[]
  const used=new Set()
  function add(title,items){
   const list=items.filter(id=>id&&!used.has(id)&&used.add(id))
   if(list.length)blocks.push([title,list])
  }
  const options=[],daily=!day
  const saved=cycle.sessions?.[date]
  const planned=saved?.planned||direction(cycle.count||0)
  const actual=saved?.actual||(['A','L'].includes(record.direction)?record.direction:planned)
  const ham=record.ham==='ham_wall'?'ham_wall':'ham_box'
  function group(block,title){
   const list=[]
   for(const x of entries.values()){
    if(x.block!==block||!available(x))continue
    if(x.id.startsWith('ham_')&&x.id!==ham)continue
    if(x.status==='conditional'){
     if(easy)continue
     options.push(x.id)
     if(!record.enabled?.[x.id])continue
    }
    list.push(x.id)
   }
   add(title,list)
  }
  if(amber){
   add('Activación general',['walk'])
   add('Movilidad con apoyo',['ankle','reach','heel'])
   add('Control suave',['breath','slide'])
  }else{
   if(loadError||!entries.size)return {reason:loadError?'No se pudo leer el catálogo. Recarga la página.':'Cargando catálogo…'}
   group('foam','1 · Rodillo descendente')
   group('stretch','2 · Estiramientos')
   group('mobility','3 · Movilidad')
   if(!daily){
    if(!easy)group(actual==='L'?'linear':'lateral','4 · Dinámico '+labels[actual].toLowerCase())
    else add('4 · Marcha suave',['walk'])
    add('5 · Preparación específica',[
     unilateral&&!easy?'kickstand':(hinge||unilateral||clean)&&'hinge',
     split&&!easy&&'split',(squat||(split&&easy))&&'squat',
     vertical&&'wallslide',row&&'row',vertical&&'reach',press&&'push'])
    if(clean&&!easy){
     options.push('clean')
     if(record.enabled?.clean)add('Técnica con pica · opcional',['clean'])
    }
   }
  }
  return {blocks,amber,easy,reasons,clean,options,planned,actual,saved,ham,daily,focus:focus.join(' · '),first:names.find(n=>/^(bench press|press banca|trap bar deadlift|goblet squat|front squat|back squat)$/i.test(n))}

 }
 function context(){
  const date=hoyLocal(),day=getDiaBoyle(),uid=boyleOwner
  if(!uid||uid!==fbUser?.uid||!esHoyActual())return {reason:'Abre el día actual con tu cuenta para preparar la sesión.'}
  const names=day?(getEjs(day)||[]).map(n=>getVarianteActual(n.replace(/&#39;/g,"'"))):[]
  const key=date+'_'+(day||'daily'),id=JSON.stringify([uid,key,names])
  if(scope!==id){onlyToday=false;scope=id;progress={};timer=null;notice='';kg='';rampSets=3}
  const p=boyleRecovery(date),record=remote[key]||{}
  const result=plan(day,names,p,halted(date)?{...record,halt:true}:record,date)
  if(boyleSyncError||boyleDraft?.date===date||boylePending[date]||!navigator.onLine){
   result.reason='Guarda la valoración y comprueba la conexión antes de continuar.'
   delete result.blocks
  }
  else if(record.before==null&&!halted(date)&&p.d?.check&&['good','mid'].includes(p.level)&&['clear','caution'].includes(p.lumbar)){
   const proposed=plan(day,names,p,record,date,true)
   if(proposed.blocks){
    result.proposed=proposed
    result.reason='Vista previa · elige el dolor y pulsa tu nivel de rigidez en «Lumbar antes» para confirmar o adaptar el plan. Hasta entonces solo puedes consultar las fichas.'
   }
  }
  progress=record.progress||{}
  return {...result,key,day,p,record,uid}
 }
 function count(c=context()){
  const items=c.blocks?.flatMap(b=>b[1])||[]
  return {total:items.length,done:items.filter(i=>progress[i]).length}
 }
 function ramp(){
  const n=Number(kg)
  const steps=[
    [[60,'6–10']],
    [[50,'6–10'],[70,'4–6']],
    [[45,'6–10'],[65,'4–6'],[85,'3–4']],
    [[45,'6–10'],[60,'4–6'],[75,'3–5'],[85,'2–4']]
  ][rampSets-1]
  return n>0&&n<=500?steps.map(([pct,reps])=>reps+' × '+(Math.floor(n*pct/10)/10).toLocaleString('es-ES',{maximumFractionDigits:1})+' kg').join(' · '):'Indica un peso válido si usas carga externa.'
 }
 let onlyToday=false
 const sections=[
  ['foam','1 · Rodillo','De arriba abajo. 5–10 min en conjunto. La espalda alta también es el primer ejercicio de movilidad torácica.'],
  ['stretch','2 · Estiramientos estáticos','Las dos posiciones de isquiotibiales son alternativas en tu plan.'],
  ['mobility','3A · Movilidad y activación','Columna torácica, tobillo, cadera y cintura escapular. El trabajo dorsal del paso 1 cuenta solo una vez.'],
  ['linear','3B · Dinámico lineal','Para desplazamientos hacia delante. De los gestos lentos a los rápidos.'],
  ['lateral','3B · Dinámico lateral','Para movimiento de lado a lado. Incluye la progresión de skipping y el cierre con escalera.']
 ]
 function outline(el,contextData){
  const readOnly=!!contextData.proposed
  const c=contextData.proposed||contextData
  if((loadError||!entries.size)&&!c.amber)return '<p>'+(loadError?'No se pudo cargar el catálogo de Boyle. Recarga para ver las fichas.':'Cargando catálogo…')+'</p>'
  const selected=new Set(c.blocks?.flatMap(b=>b[1])||[])
  const options=new Set(c.blocks?c.options:[])
  const todayOnly=onlyToday&&selected.size>0
  const days=c.blocks&&!c.easy&&!c.daily
  const out=[]
  const focus=new Set()
  const testPick=globalThis.Functional?.focus(contextData)?.match
  if(testPick)focus.add(testPick)
  const target=items=>items.forEach(id=>focus.add(id))
  if(days){
   const names=c.focus||''
   if(/sentadilla|zancada|cargada/.test(names))target(['ankle1','ankle2','spiderman','couch'])
   if(/bisagra|unilateral|cargada/.test(names))target(['glute','ham_box','ham_wall'])
   if(/empuje|tracción|remo/.test(names))target(['upper_back','posterior_shoulder','pec_stretch','floor_slide','thoracic_reach'])
  }
  function item(id){
   const x=entries.get(id),active=selected.has(id),optional=options.has(id)
   const chosen=active&&optional,done=!readOnly&&active&&progress[id]
   if(todayOnly&&!active)return ''
   const name=x?.nameEs||catalog[id][0]
   const fig=x?.source.figure
   const tag=done?'✓ Hecho':chosen?'Incluido':active?(id===testPick?'★ Test':focus.has(id)?'★ Hoy':'Hoy'):optional?'Opcional':!x||!available(x)?'Consulta':x.id.startsWith('ham_')&&c.blocks&&!c.amber?'Alternativa':'Consulta'
   const open=el.querySelector('#wu-card-'+id)?.open
   const text=x?x.cue:catalog[id][2]
   const action=active&&!readOnly?'<div class="wu-actions"><button type="button" data-done="'+id+'" aria-pressed="'+!!done+'">'+(done?'✓ Hecho':'Marcar hecho')+'</button><button type="button" data-time="'+id+'">'+(catalog[id][1]?'Iniciar':'Cronómetro')+'</button><button type="button" data-pain="'+id+'">Molesta</button></div>':''
   const toggle=optional&&!readOnly?'<button type="button" data-choice="enabled" data-option="'+id+'" aria-pressed="'+!!chosen+'">'+(chosen?'Quitar de hoy':'Lo domino y lo tolero · incluir')+'</button>':''
   const extra=id==='adductors'?'Variante de consulta · aductores sobre un apoyo elevado (cap. 4).':id==='upper_back'?'Boyle recomienda trabajar la movilidad torácica a diario (cap. 4).':id==='lateral_skip'?'La progresión comienza con skipping en el sitio.':''
   return `<details class="wu-line ${done?'finished':active?(focus.has(id)?'pick specific':'pick'):'neutral'}" id="wu-card-${id}" ${open?'open':''}>
    <summary><span>${esc(name)}${fig?'<small> · '+esc(fig)+'</small>':''}</span><b>${readOnly&&active?'Prev. · ':''}${tag}</b></summary>
    <div><small>${x?esc(source(x))+' · '+esc(x.nameEn):'Adaptación de la aplicación'}</small>
    <p>${esc(text)}</p>${extra?'<p>'+extra+'</p>':''}<strong>${x?esc(referenceDose(x)):catalog[id][1]+' s'}</strong>
    ${!x||available(x)?'<div class="wu-pair">'+picture(id,0)+picture(id,1)+'</div>':'<p>Solo consulta · fuera de la propuesta de hoy.</p>'}
    ${toggle}${action}</div></details>`
  }
  function section(key,title,note,list){
   const rows=list.map(item).join('')
   if(!rows)return
   const n=list.filter(id=>selected.has(id)).length
   const match=days&&key===(c.actual==='L'?'linear':'lateral')
   out.push({key,title,html:'<section id="wu-block-'+key+'"><h4>'+title+(match?' · dirección de hoy':'')+' <small>'+n+' en plan</small></h4><p>'+note+'</p>'+rows+'</section>'})
  }
  for(const [key,title,note] of sections)
   section(key,title,note,[...entries.values()].filter(x=>x.block===key).map(x=>x.id))
  if(!todayOnly&&ladder.length)out.push({key:'ladder',title:'Escalera · 10 variantes',html:ladderPanel(el)})
  for(const [i,[title,list]] of (c.blocks||[]).entries()){
   const extras=list.filter(id=>!entries.has(id))
   if(extras.length)section('personal'+i,title.replace(/^5 · /,''),'Adaptación personal de la aplicación.',extras)
  }
  if(options.has('clean')&&!selected.has('clean'))section('pica','Ensayo con pica','Adaptación opcional.',['clean'])
  const n=selected.size,done=readOnly?0:[...selected].filter(id=>progress[id]).length
  return '<div class="wu-key"><b>'+(entries.size+ladder.length)+' fichas de Boyle · '+(readOnly?'Vista previa · '+n+' propuestas':n?done+'/'+n+' completadas':'Solo consulta')+'</b><br><small>Lineal y lateral son alternativas. La selección depende de tu rutina, alternancia y Recovery.</small></div>'+
   (n?'<div class="wu-actions"><button data-filter="all" aria-pressed="'+!todayOnly+'">Todos</button><button data-filter="today" aria-pressed="'+todayOnly+'">Solo mi plan · '+n+'</button></div>':'')+
   '<nav class="wu-links">'+out.map(x=>'<button data-jump="'+x.key+'">'+x.title+'</button>').join('')+(n&&!readOnly?'<button data-jump="end">Valoración final</button>':'')+'</nav>'+out.map(x=>x.html).join('')
 }

 function render(){
  const el=document.getElementById('warmup-body')
  if(!el)return
  const c=bookMode?{}:context(),{p,record:r={},blocks}=c
  const ids=blocks?.flatMap(b=>b[1])||[]
  if(!bookMode&&!ids.includes(timer?.id))timer=null
  const draftPain=el.querySelector('fieldset [data-lumbar]')?.value
  const sameScope=el.dataset.scope===c.key&&el.dataset.stage===(r.before==null?'before':'after')
  el.dataset.scope=c.key||''
  el.dataset.stage=r.before==null?'before':'after'
  const rating=(field,title)=>{
   const legacy=field==='after'&&r.beforePain==null
   return '<fieldset><legend>'+title+'</legend>'+
    (legacy?'Escala anterior · 0–5':'<label>Dolor <select data-lumbar><option value="">Elige 0–10</option>'+Array.from({length:11},(_,n)=>'<option>'+n+'</option>').join('')+'</select></label><span style="width:100%">Rigidez · pulsa para guardar ambas medidas</span>')+
    [0,1,2,3,4,5].map(i=>'<button data-score="'+field+'" data-value="'+i+'">'+i+'</button>').join('')+'</fieldset>'
  }
  let html=`<style>#warmup-body .wu{font-size:14px;line-height:1.45;overflow-wrap:anywhere}.wu fieldset{margin:10px 0;padding:5px;border:0;display:flex;gap:4px;flex-wrap:wrap}.wu button,.wu input{background:var(--bg3);color:var(--text);border:1px solid var(--border2);padding:7px;border-radius:10px;min-height:42px;font:inherit}.wu fieldset button{flex:1}.wu button[aria-pressed=true]{background:#11695c;color:white}.wu article{border-bottom:1px solid var(--border)}.wu-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0}
 .wu .wu-pose{display:flex;flex-direction:column;align-items:center;padding:5px;background:white;color:#163442;cursor:zoom-in;font-size:12px;line-height:1.3}
 .wu-pose b{color:#006958}.wu-pose img,.wu-view img{width:100%;height:auto;display:block}
 .wu-view{box-sizing:border-box;width:min(94vw,540px);max-height:94dvh;text-align:center;border:0;border-radius:18px;background:white;color:#153746;padding:16px}
 .wu-view img{max-height:58dvh;object-fit:contain}
 .wu-view button{background:#126959;color:white;border:0;border-radius:10px;padding:12px 18px;font:inherit;cursor:pointer}
 .wu-links{display:flex;flex-wrap:wrap;gap:5px;margin:14px 0}.wu-links button{font-size:12px;min-height:36px}.wu [id^=wu-block-]{scroll-margin-top:90px}.wu-pair{max-width:460px;margin-inline:auto}.wu article{padding:18px 0}.wu article>b{font-size:16px}.wu [data-pain]{color:var(--red-text,var(--text))}.wu .wu-options{padding:8px 12px;border:1px solid var(--border2);border-radius:12px}
 .wu-actions{display:flex;flex-wrap:wrap;gap:4px}.wu-actions button{flex:1;min-width:0;padding:5px;font-size:13px}.wu small{color:var(--text2)}.wu article p{margin:6px 0}.wu-options{margin:12px 0}.wu input{max-width:80%}.wu h4{border-bottom:2px solid var(--orange);padding:10px 0}
 .wu-view::backdrop{background:#081a27bb}.wu aside{margin:10px 0;background:var(--bg3);border-left:4px solid var(--orange);padding:10px;border-radius:8px}.wu summary{padding:6px 0;font-weight:600}.wu h4{margin:16px 0 2px;color:var(--text2)} .wu-weeks table{width:100%;font-size:12px;text-align:center;border-collapse:collapse}.wu-weeks td,.wu-weeks th{padding:5px 1px;text-align:center}.wu-weeks [aria-current]{display:block;border-radius:6px;color:white;background:#11695c;padding:4px 0}.wu-book [data-jump]{width:100%;margin-top:8px}
 .wu-modes{margin:12px 0}.wu-schedule{padding:12px;background:var(--bg3);border-radius:12px}.wu-book details{border-bottom:1px solid var(--border2);padding:4px 0}.wu-book summary{cursor:pointer;padding:12px 0}.wu-book p{margin:9px 0}.wu-book h4{font-size:16px;color:var(--text)}
 .wu-key{padding:12px;background:var(--bg3);border-radius:14px;margin:12px 0}.wu-key strong{color:#087353;background:#dcf7ed;padding:3px 6px;border-radius:6px}
 .wu .wu-line{border:1px solid var(--border2);border-radius:12px;margin:5px 0;overflow:hidden}.wu .wu-line summary{display:flex;align-items:center;gap:6px;padding:11px 9px;min-height:44px;cursor:pointer;font-size:14px;box-sizing:border-box}.wu-line summary:before{content:'›';font-size:18px}.wu-line[open] summary:before{transform:rotate(90deg)}
 .wu-line summary span{flex:1}.wu-line summary b{font-size:11px}.wu-line>div{padding:12px}.wu-line.pick summary{background:#d9f6ec;color:#084c42;border-left:4px solid #087659}.wu-line.finished summary{background:#e2edff;color:#153f83;border-left:4px solid #235eab}.wu-line:is(.pick,.finished) summary small{color:inherit}.wu section h4 small{float:right}
 .wu .wu-legend{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin:10px 0}
 .wu-legend b{padding:9px 7px;font-size:13px;border-radius:8px}
 .wu-legend .green{color:#075743;background:#d9f6ec}
 .wu-legend .blue{color:#153f83;background:#e2edff}
 .wu .wu-line.specific summary,.wu-legend .gold{color:#684509;background:#fff0c1;border-left:4px solid #d59a13}
 .wu .wu-line:not(.pick,.finished) summary,.wu-legend .gray{color:#455466;background:#edf0f4}
 .wu .wu-line summary small{color:inherit}
 .wu .wu-line summary b{font-size:12px}
 .wu-steps{display:flex;flex-wrap:wrap;gap:6px;padding:0;list-style:none}
 .wu-steps li{background:#e2edff;color:#153f83;padding:6px 9px;border-radius:8px;font-size:14px}
 .wu-steps b{margin-right:3px}
 #wu-block-ladder{scroll-margin-top:85px}
 </style><div class="wu"><strong>Calentamiento Boyle</strong>`
  html+=`<div class="wu-actions wu-modes" role="group" aria-label="Vista del calentamiento">
   <button data-mode="adapted" aria-pressed="${!bookMode}">Ejercicios</button>
   <button data-mode="book" aria-pressed="${bookMode}">Libro y ciclo</button></div>`
  html+='<div class="wu-legend" aria-label="Leyenda"><b class="green">🟢 Hoy · recomendado</b><b class="gold">⭐ Hoy · específico</b><b class="blue">🔵 ✓ Hecho</b><b class="gray">⚪ Consulta</b></div>'
  if(bookMode)html+='<p>Esta vista es de consulta. <button data-mode="adapted">Ver selección en Ejercicios</button></p>'+referencePanel(el)
  else {
   if(p){
    html+=`<p>${esc(c.day||'Descanso')} · ${esc(getFaseActual(ST.sem))} · ${esc(p.d.turn||'Sin turno')} · ${esc(p.label)}</p>`
    if(p.lumbar==='unknown'||p.level==='unknown'||boyleDraft?.date===hoyLocal())html+='<button data-go>Valorar en Hoy</button>'
    if(p.lumbar!=='limited'&&!boylePending[hoyLocal()]&&boyleDraft?.date!==hoyLocal()&&!halted(hoyLocal())&&p.level!=='low'&&p.level!=='unknown'&&!boyleSyncError&&navigator.onLine&&p.lumbar!=='unknown'&&r.before==null)html+=rating('before','Lumbar antes')+'<small>Rigidez · 0 ninguna, 2 zona cargada, 5 limitación funcional. Dolor · 0 ninguno, 10 máximo.</small>'
   }
   if(c.proposed)html+='<strong>Vista previa · sin iniciar</strong>'
   if(!blocks&&r.before!=null&&r.after==null&&!r.halt&&!r.stop)html+='<p>'+esc(describe(r))+'</p>'
   if(c.reason)html+='<aside>'+esc(c.reason)+'</aside>'
   if(syncWarning)html+='<aside>'+syncWarning+' <button data-retry>Reintentar</button></aside>'
   if(p&&!c.day)html+='<p><b>Daily Mobility</b> · descanso · 10–15 min orientativos. Adaptación personal. Elige movimientos tolerados de cada bloque. Registro independiente de la fuerza.</p>'
   if(blocks){
    const choice=(field,value,title,active)=>'<button data-choice="'+field+'" data-option="'+value+'" aria-pressed="'+active+'">'+esc(title)+'</button>'
    if(!c.daily){
     const number=c.saved?.number||(cycle.count||0)+1
     html+='<p>Fuerza · sesión '+((number-1)%36+1)+'/36 · '+(c.saved?'registrada':'prevista')+' · '+labels[c.planned]+'</p>'
     if(c.saved)html+='<p>Dirección registrada · '+labels[c.actual]+'</p>'
     else if(!c.easy)html+='<div class="wu-actions">'+['L','A'].map(d=>choice('direction',d,labels[d],c.actual===d)).join('')+'</div><small>Alternancia personal. Puedes ajustar la dirección por potencia o velocidad. Solo avanza al finalizar fuerza con series.</small>'
    }
    html+='<p><b>'+(c.amber?'Con apoyo · precaución lumbar':c.easy?'Suave · turno o recuperación':c.daily?'Movilidad de descanso':'Sesión habitual')+'</b></p>'
    if(c.easy)html+='<p>En modo suave o con apoyo no se destacan ejercicios con estrella.</p>'
    if(c.easy)html+='<aside>Motivo · '+esc(c.reasons||p.label)+'. Reduce amplitud, velocidad y complejidad.</aside>'
    if(!c.amber&&c.focus)html+='<p>Hoy preparas · '+esc(c.focus)+'</p>'
    if(c.clean)html+='<aside>'+(c.easy?'Sin Hang Clean ni trabajo explosivo en esta propuesta.':'Hang Clean · solo si lo dominas y lo toleras sin síntomas. Aproxima la carga progresivamente antes de tus series.')+'</aside>'
    html+='<aside>Sin impactos. No fuerces la zona lumbar. Omite lo que no toleres y detente si aumenta el dolor. Imágenes ilustrativas, ambas poses pendientes de validación técnica.</aside>'
    if(!c.amber){
     html+='<p>Estiramiento de isquiotibiales · elige una alternativa personal</p><div class="wu-actions">'+choice('ham','ham_box','De pie',c.ham==='ham_box')+choice('ham','ham_wall','En pared',c.ham==='ham_wall')+'</div>'
    }
    if(!c.daily&&!c.easy&&c.actual==='A'&&!ids.some(id=>entries.get(id)?.block==='lateral'))html+='<p>Dirección lateral · los gestos disponibles son opcionales. Abre una ficha en «Todos» para incluirla si la toleras.</p>'
   }
   if(blocks&&!c.daily){
    html+=globalThis.Functional?.warm(c)||''
    if(!c.easy)html+='<details><summary>Movilidad lumbar opcional · McGill</summary><p>Si ya lo toleras, realiza 6–10 ciclos suaves de gato–camello a cuatro apoyos antes de la activación. Mueve la espalda sin buscar un estiramiento final. Omite si molesta o ya lo hiciste.</p><small>Ultimate Back Fitness and Performance · pp. 46 y 196.</small></details>'
   }
   html+=outline(el,c)
   if(blocks){
    html+='<div id="wu-block-end"></div>'
    if(r.after==null)html+='<p>'+esc(describe(r))+'</p>'+rating('after','Lumbar al terminar')
    if(c.daily){
     if(r.after!=null)html+='<p>Daily Mobility · valoración final registrada</p>'
    }else if(r.after==null)html+='<p>Vuelve a valorar la zona lumbar antes de la aproximación.</p>'
    else if(c.easy||!c.first)html+='<p>Sin propuesta automática de kilos. Mantén solo movimientos cómodos.</p>'
    else html+=`<p>Nippard · The Muscle Ladder, caps. 2 y 15. Aproximación opcional para ${esc(c.first)}, justo antes de ese ejercicio. Usa el peso de trabajo previsto, no tu máximo. Redondea hacia abajo según tu material.</p><label>Series de aproximación <select data-ramp-count>${[1,2,3,4].map(i=>'<option '+(rampSets===i?'selected':'')+'>'+i+'</option>').join('')}</select></label><p>Usa 2–4 si el ejercicio es pesado. Evita la fatiga. Introduce los kg previstos.</p><input aria-label="Peso previsto en kg" type="number" min="0" max="500" step="any" value="${esc(kg)}"> kg<p id="wu-ramp">${ramp()}</p>`
   }
   if(r.after!=null||r.stop||r.halt)html+='<p>'+esc(describe(r))+'</p><p>'+esc(p?.plan?.[0]||'')+'</p>'
   if(r.stop&&Object.hasOwn(catalog,r.stop))html+='<p>Molestia registrada · '+catalog[r.stop][0]+'</p>'
   html+='<p role="status">'+esc(notice)+'</p>'
  }
  html+='</div>'
  el.addEventListener('error',imageUnavailable,true)
  el.innerHTML=html
  const painInput=el.querySelector('fieldset [data-lumbar]')
  if(painInput&&sameScope&&draftPain)painInput.value=draftPain
  el.onchange=e=>{if(e.target.matches('[data-ramp-count]')){rampSets=Number(e.target.value);document.getElementById('wu-ramp').textContent=ramp()}}
  el.oninput=e=>{if(e.target.type==='number'){kg=e.target.value;document.getElementById('wu-ramp').textContent=ramp()}}
  el.onclick=async e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.mode){
    const fromBottom=!!b.closest('.wu-book')
    bookMode=b.dataset.mode==='book'
    preview=null
    render()
    if(fromBottom)el.scrollIntoView({block:'start'})
    return
   }
   if(b.dataset.preview){preview=b.dataset.preview;return render()}
   if(b.hasAttribute('data-retry'))return flush()
   if(b.dataset.jump)return document.getElementById('wu-block-'+b.dataset.jump)?.scrollIntoView({block:'start'})
   if(b.dataset.pose)return enlarge(b.dataset.pose,Number(b.dataset.step))
   if(bookMode)return
   if(b.dataset.filter){onlyToday=b.dataset.filter==='today';render();return}
   if(b.hasAttribute('data-go')){boyleMoveDate(0);navTo('hoy','Hoy');return}
   const previousScope=scope,latest=context()
   if(previousScope!==scope||!c.uid||latest.record?.halt||latest.record?.stop||c.key!==latest.key||c.uid!==latest.uid||!!blocks!==!!latest.blocks||latest.amber!==c.amber||latest.easy!==c.easy||latest.actual!==c.actual||latest.ham!==c.ham||JSON.stringify(latest.blocks)!==JSON.stringify(blocks))return render()
   const {done,time,pain,score,value,choice,option}=b.dataset
   if(!navigator.onLine||((done||time||pain)&&!ids.includes(done||time||pain)))return render()
   if(time){
    const seconds=catalog[time][1]
    timer=timer?.id===time?null:{date:hoyLocal(),id:time,start:Date.now(),seconds}
   }
   if(score||pain||done||choice){
    if(score&&latest.record?.[score]!=null)return render()
    if(!done)timer=null
    let patch
    if(done)patch={progress:{[done]:!latest.record.progress?.[done]}}
    else if(choice==='enabled'&&latest.options?.includes(option))patch={enabled:{[option]:!latest.record.enabled?.[option]}}
    else if(choice==='direction'&&!latest.saved&&!latest.easy&&['A','L'].includes(option))patch={direction:option===latest.planned?null:option}
    else if(choice==='ham'&&['ham_box','ham_wall'].includes(option))patch={ham:option}
    else if(choice)return render()
    else patch=pain?{stop:pain}:{[score]:Number(value)}
    const select=b.closest('fieldset')?.querySelector('[data-lumbar]')
    if(score&&select){
     if(!select.value){el.querySelector('[role=status]').textContent='Selecciona primero el dolor de 0 a 10.';select.focus();return}
     patch[score+'Pain']=Number(select.value)
    }
    if(score==='before'){progress={};kg=''}
    const updated={...latest.record,...patch}
    if(score==='after'&&worsened(updated))patch.worse=true
    if(score&&requiresPause(updated))patch.halt=true
    notice='Guardando…'
    el.querySelectorAll('button').forEach(x=>x.disabled=true)
    el.querySelector('[role=status]').textContent=notice
    try{
     await fbDb.collection(FB_COL_V2).doc(c.uid).set({warmupV3:{[c.key]:patch}},{merge:true})
     if(c.uid!==boyleOwner)return
     const current=remote[c.key]||{}
     for(const k of ['enabled','progress'])if(patch[k])patch[k]={...current[k],...patch[k]}
     remote={...remote,[c.key]:{...current,...patch}}
     notice='Guardado en tu cuenta'
    }catch{if(c.uid!==boyleOwner)return;notice='No se pudo guardar. Detente y revisa la conexión.';remote={...remote,[c.key]:{...r,halt:true}}}
   }
   if(score||pain)boyleRecoveryUI()
   render();actualizarWarmupBadge()
  }
  tick()
 }
 function tick(){
  if(!timer)return
  if(timer.date!==hoyLocal()){timer=null;refresh();return}
  if(bookMode)return
  const button=document.querySelector('#warmup-body [data-time="'+timer.id+'"]')
  if(!button)return
  const elapsed=Math.floor((Date.now()-timer.start)/1000)
  if(!timer.seconds){button.textContent='Parar · '+elapsed+' s';return}
  const left=timer.seconds-elapsed
  button.textContent=left>0?'Parar · '+left+' s':'Tiempo cumplido'
  if(left<=0)timer=null
 }
 setInterval(tick,500)
 function refresh(){
  if(document.getElementById('warmup-body')?.style.display==='block')render()
 }
 return {connect,render,count,refresh,plan,halted,response,ready,completed,commitSession}
})()
