// Adaptación personal. Las marcas y el temporizador no alteran las series de fuerza.
const Warmup = (()=>{
 const catalog={
 flexor:['Flexor de cadera en media rodilla',60,'Con apoyo acolchado, mantén el tronco alto. Avanza poco la pelvis sin arquear la espalda. 3 respiraciones por lado: inspira 3 segundos y espira 6, sin forzar. Adaptación del capítulo 4.'],
 split:['Split squat con apoyo',60,'Con una mano en un apoyo estable, baja en vertical hasta un rango cómodo y vuelve. 4 por lado, sin peso.'],
 kickstand:['Bisagra con apoyo',60,'Una mano en una silla estable. Deja la punta del pie trasero en el suelo. Lleva la cadera atrás sin girar el tronco. 4 por lado.'],
 wallslide:['Deslizamiento en pared',60,'De cara a la pared, desliza las manos hacia arriba sin arquear la espalda. 5 repeticiones cómodas.'],
 row:['Remo sentado con banda',60,'Banda ligera bien anclada a la altura del pecho. Acerca los codos al cuerpo sin balancearte. 6 repeticiones.'],
 clean:['Hang Clean · ensayo de posiciones',90,'Solo si estás sin molestias y ya dominas el gesto. Con una pica ligera, repasa por separado el inicio desde mitad del muslo y la recepción. 2 rondas de 3 ensayos tranquilos, sin salto ni carga. Las imágenes muestran las posiciones, no el tirón.'],
 walk:['Marcha cómoda',180,'Camina en llano o pedalea con poca resistencia. Empieza despacio.'],
 roll:['Rodillo · glúteos',60,'Presión suave, 30 s por lado. Evita la zona lumbar.','Foam roll gluteo y TFL','4.6'],
 back:['Rodillo · dorsal alta',60,'Pases suaves por la espalda alta, sin presionar cuello ni zona lumbar. Referencia: tercera edición, capítulo 4, figura 4.1; dosis adaptada.','Foam roll toracica'],
 ankle:['Tobillo en pared',60,'5 balanceos por lado con el talón apoyado.','Movilidad tobillo en pared','4.15'],
 rock:['Adductor rock back',60,'A cuatro apoyos, abre ligeramente una pierna y lleva la cadera atrás. 4 por lado sin buscar el límite.'],
 thorax:['Rotación torácica',60,'Tumbado de lado con rodillas juntas. Abre el brazo en un arco corto, 4 por lado.','Rotaciones toracicas en suelo'],
 hip:['Movilidad de cadera con apoyo',60,'De pie, sujeto a un apoyo, eleva una rodilla sin inclinarte. 5 por lado.'],
 bird:['Bird dog',90,'A cuatro apoyos, alarga brazo y pierna contrarios sin girar la pelvis. 4 por lado.'],
 bridge:['Puente de glúteos',60,'Boca arriba, rodillas dobladas. Eleva la pelvis sin arquear la espalda. 6 repeticiones.'],
 side:['Plancha lateral sobre rodillas',90,'Antebrazo y rodillas apoyados. 2 rondas de 10 s por lado con pausas.'],
 breath:['Respiración tranquila',60,'Boca arriba con rodillas flexionadas, respira sin forzar.'],
 slide:['Deslizamiento de brazos',60,'Boca arriba, desliza los brazos sin arquear la espalda. 6 repeticiones.',null,'4.20'],
 hinge:['Bisagra sin peso',60,'Lleva la cadera atrás hacia una pared cercana. 5 repeticiones cómodas.','Hip hinge sin peso'],
 squat:['Sentarse y levantarse',60,'Usa una silla estable y alta. 5 repeticiones con apoyo, sin forzar profundidad.'],
 band:['Aperturas con banda',60,'Separa las manos con una goma ligera a la altura del pecho. 8 repeticiones.',null,'8.18'],
 push:['Empuje en pared',60,'5 flexiones cortas contra la pared, con el cuerpo alineado.'],
 reach:['Movilidad escapular',60,'Sentado con apoyo, acerca y separa los omóplatos, 6 veces sin encoger los hombros.'],
 heel:['Elevación de talones',60,'Con apoyo estable, sube y baja los talones 6 veces.']
 }
 const poses={
 flexor:['Tronco erguido','Pelvis un poco hacia delante'],
 split:['Pies escalonados','Desciende con apoyo'],
 kickstand:['Punta trasera apoyada','Cadera atrás sin girar'],
 wallslide:['Codos doblados','Manos hacia arriba'],
 row:['Brazos extendidos','Codos junto al tronco'],
 clean:['Pica a mitad del muslo','Recepción sobre los hombros'],
  walk:['De pie, hombros sueltos','Da un paso cómodo'],
  roll:['Apoya los glúteos','Rueda unos centímetros'],
  back:['Apoya la zona dorsal','Extiende suavemente'],
  ankle:['Talón en el suelo','Rodilla hacia la pared'],
  rock:['Cadera sobre la rodilla','Lleva la cadera atrás'],
  thorax:['Manos juntas de lado','Abre el brazo superior'],
  hip:['Sujétate a la silla','Eleva una rodilla'],
  bird:['A cuatro apoyos','Brazo y pierna contrarios'],
  bridge:['Pelvis en el suelo','Eleva la pelvis'],
  side:['Cadera apoyada','Eleva la cadera'],
  breath:['Inspira con suavidad','Suelta el aire sin forzar'],
  slide:['Codos flexionados','Desliza hacia la cabeza'],
  hinge:['De pie cerca de la pared','Lleva la cadera atrás'],
  squat:['Sentado con apoyo','Ponte de pie'],
  band:['Brazos hacia delante','Separa las manos'],
  push:['Brazos extendidos','Acerca el pecho a la pared'],
  reach:['Relaja los hombros','Acerca los omóplatos'],
  heel:['Pies planos','Eleva ambos talones']
 }
 function picture(id,i){
  const cue=poses[id][i],phase=i?'Final':'Inicio'
  return `<button type="button" class="wu-pose" data-pose="${id}" data-step="${i}" aria-label="Ampliar · ${catalog[id][0]} · ${phase}"><b>${phase}</b><img loading="lazy" src="./warmup-img/${id}-${i}.webp" width="512" height="512" alt="${cue}"><span>${cue}</span></button>`
 }
 function enlarge(id,i){
  const dialog=document.createElement('dialog')
  dialog.className='wu-view'
  dialog.setAttribute('aria-label',catalog[id][0])
  const draw=()=>{
   dialog.innerHTML=`<strong>${catalog[id][0]} · ${i?'Final':'Inicio'}</strong><img src="./warmup-img/${id}-${i}.webp" alt="${poses[id][i]}"><p>${poses[id][i]}</p><button type="button">${i?'Ver inicio':'Ver final'}</button> <button type="button">Cerrar</button>`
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
 let remote={},owner=null,timer=null,notice='',kg='',scope='',progress={}
 function connect(uid,records={}){
  if(uid!==owner){document.querySelector('dialog.wu-view')?.close();owner=uid;timer=null;scope='';progress={};notice='';kg=''}
  const changed=JSON.stringify(remote)!==JSON.stringify(records||{})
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
 function plan(day,names,p,record){
  const before=record.before, after=record.after
  if(requiresPause(record))return {reason:'Pausa el calentamiento de fuerza. Se han registrado molestias hoy.'}
  if(p.lumbar==='limited'||p.level==='low')return {reason:'Pausa el calentamiento de fuerza. Recovery indica descanso o el semáforo lumbar está en rojo.'}
  if(!day||!names.length)return {reason:'Sin sesión de fuerza programada. Puedes elegir un paseo cómodo si lo toleras.'}
  if(!Number.isInteger(before)||before<0||p.lumbar==='unknown'||p.level==='unknown')return {reason:'Completa la valoración de hoy en Recovery y registra cómo está tu lumbar antes de empezar.'}
  const check=p.d.check
  const amber=p.lumbar==='caution'||before>0||after>0||record.beforePain>0||record.afterPain>0||check?.stiffness>0
  const reasons=[amber&&('Zona lumbar · '+(check?.stiffness!=null?'valoración inicial de rigidez '+check.stiffness+'/5 y dolor '+check.pain10+'/10':'precaución')+' · '+describe(record)),(p.night||p.d.turn==='Noche')&&'Turno nocturno reciente o actual',p.ready<75&&p.ready!=null&&('Disponibilidad '+p.ready+'/100'),p.confidence==='Baja'&&'Confianza baja'].filter(Boolean).join(' · ')
  const easy=amber||p.night||p.d.turn==='Noche'||p.level!=='good'||p.confidence==='Baja'
  // La selección se basa en los movimientos de la sesión, incluidas las variantes.
  const has=re=>names.some(n=>re.test(n))
  const clean=has(/hang clean|cargada colgada/i)
  const unilateral=has(/single.leg rdl|single.leg straight|unipodal|rumano unilateral/i)
  const split=has(/split squat|rfess|búlgara|zancada atrás/i)
  const squat=names.some(n=>!/lateral|jump|split|salto/i.test(n)&&/squat|sentadilla/i.test(n))
  const hinge=has(/trap bar deadlift|peso muerto|deadlift|swing|bisagra|hip thrust/i)
  const vertical=has(/chin.up|pull.up|dominada|jalón/i)
  const row=has(/\brow\b|remo/i)
  const press=has(/bench|press banca|press de|flexiones|empuje/i)
  const focus=[unilateral&&'bisagra unilateral',split&&'zancada',squat&&'sentadilla',hinge&&'bisagra',vertical&&'tracción vertical',row&&'remo',press&&'empuje'].filter(Boolean)
  const blocks=[]
  const used=new Set()
  function add(title,items){
   const list=items.filter(id=>id&&!used.has(id)&&used.add(id))
   if(list.length)blocks.push([title,list])
  }
  // Warm-Up 2.0: orden descendente; selección conservadora, adaptación personal.
  if(!amber){
   add('1 · Rodillo descendente',['back','roll'])
   add('2 · Estiramientos',['flexor'])
  }
  add('Activación general',['walk'])
  if(amber){
   add('Movilidad con apoyo',['ankle','reach','heel'])
   add('Control suave',['breath','slide'])
  }else{
   // Rodillo ya realizado al principio.
   add('Movilidad',[!easy&&'flexor','ankle',!easy&&(squat?'rock':'thorax'),vertical?'wallslide':'slide'])
   add('Estabilidad y activación',[vertical?'side':'bird','bridge',!easy&&press&&'band'])
   add('Dinámico sin impacto',['hip',!easy&&'heel'])
   add('Ensayo de la sesión',[
    unilateral&&!easy?'kickstand':(hinge||unilateral||clean)&&'hinge',
    split&&!easy&&'split', (squat||(split&&easy))&&'squat',
    row&&'row',vertical&&'reach',press&&'push'])
   if(clean&&!easy)add('Técnica con pica · opcional',['clean'])
  }
  return {blocks,amber,easy,reasons,clean,focus:focus.join(' · '),first:names.find(n=>/^(bench press|press banca|trap bar deadlift|goblet squat|front squat|back squat)$/i.test(n))}

 }
 function context(){
  const date=hoyLocal(),day=getDiaBoyle(),uid=boyleOwner
  if(!uid||uid!==fbUser?.uid||!esHoyActual())return {reason:'Abre el día actual con tu cuenta para preparar la sesión.'}
  const names=day?(getEjs(day)||[]).map(n=>getVarianteActual(n.replace(/&#39;/g,"'"))):[]
  const key=date+'_'+(day||'rest'),id=JSON.stringify([uid,key,names])
  if(scope!==id){scope=id;progress={};timer=null;notice='';kg=''}
  const p=boyleRecovery(date),record=remote[key]||{}
  const result=plan(day,names,p,halted(date)?{...record,halt:true}:record)
  if(boyleSyncError||boyleDraft?.date===date||boylePending[date]||!navigator.onLine){
   result.reason='Guarda la valoración y comprueba la conexión antes de continuar.'
   delete result.blocks
  }
  return {...result,key,day,p,record,uid}
 }
 function count(c=context()){
  const items=c.blocks?.flatMap(b=>b[1])||[]
  return {total:items.length,done:items.filter(i=>progress[i]).length}
 }
 function ramp(){
  const n=Number(kg)
  return n>0&&n<=500?[.4,.6,.8].map((v,i)=>[5,3,2][i]+' × '+(n*v).toLocaleString('es-ES',{maximumFractionDigits:1})+' kg').join(' · '):'Indica un peso válido si usas carga externa.'
 }
 function render(){
  const el=document.getElementById('warmup-body')
  if(!el)return
  const c=context(),{p,record:r={},blocks}=c
  const ids=blocks?.flatMap(b=>b[1])||[]
  if(!ids.includes(timer?.id))timer=null
  const rating=(field,title)=>{
   const legacy=field==='after'&&r.beforePain==null
   return '<fieldset><legend>'+title+'</legend>'+
    (legacy?'Escala anterior · 0–5':'<label>Dolor <select data-lumbar><option value="">Elige 0–10</option>'+Array.from({length:11},(_,n)=>'<option>'+n+'</option>').join('')+'</select></label><span style="width:100%">Rigidez · pulsa para guardar ambas medidas</span>')+
    [0,1,2,3,4,5].map(i=>'<button data-score="'+field+'" data-value="'+i+'">'+i+'</button>').join('')+'</fieldset>'
  }
  let html=`<style>#warmup-body .wu{font-size:14px;line-height:1.45;overflow-wrap:anywhere}.wu fieldset{margin:10px 0;padding:5px;border:0;display:flex;gap:4px;flex-wrap:wrap}.wu button,.wu input{background:var(--bg3);color:var(--text);border:1px solid var(--border2);padding:7px;border-radius:10px;min-height:42px;font:inherit}.wu fieldset button{flex:1}.wu button[aria-pressed=true]{background:#11695c;color:white}.wu article{padding:10px 0;border-bottom:1px solid var(--border)}.wu-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0}
 .wu .wu-pose{display:flex;flex-direction:column;align-items:center;padding:5px;background:white;color:#163442;cursor:zoom-in;font-size:12px;line-height:1.3}
 .wu-pose b{color:#006958}.wu-pose img,.wu-view img{width:100%;height:auto;display:block}
 .wu-view{box-sizing:border-box;width:min(94vw,540px);max-height:94dvh;text-align:center;border:0;border-radius:18px;background:white;color:#153746;padding:16px}
 .wu-view img{max-height:58dvh;object-fit:contain}
 .wu-view button{background:#126959;color:white;border:0;border-radius:10px;padding:12px 18px;font:inherit;cursor:pointer}
 .wu-view::backdrop{background:#081a27bb}.wu aside{background:var(--bg3);border-left:4px solid var(--orange);padding:10px;border-radius:8px}.wu summary{padding:6px 0;font-weight:600}.wu h4{margin:16px 0 2px;color:var(--text2)}</style><div class="wu"><strong>Boyle Warm-Up 2.0 · Beta</strong>`
  if(p){
   html+=`<p>${esc(c.day||'Descanso')} · ${esc(getFaseActual(ST.sem))} · ${esc(p.d.turn||'Sin turno')} · ${esc(p.label)}</p>`
   if(p.lumbar==='unknown'||p.level==='unknown'||boyleDraft?.date===hoyLocal())html+='<button data-go>Valorar en Hoy</button>'
   if(c.day&&!boylePending[hoyLocal()]&&boyleDraft?.date!==hoyLocal()&&!halted(hoyLocal())&&p.level!=='low'&&p.level!=='unknown'&&!boyleSyncError&&navigator.onLine&&p.lumbar!=='unknown'&&r.before==null)html+=rating('before','Lumbar antes')+'<small>Rigidez · 0 ninguna, 2 zona cargada, 5 limitación funcional. Dolor · 0 ninguno, 10 máximo.</small>'
  }
  if(!blocks&&r.before!=null&&r.after==null&&!r.halt&&!r.stop)html+='<p>'+esc(describe(r))+'</p>'
  if(c.reason)html+='<aside>'+esc(c.reason)+'</aside>'
  if(blocks){
   const mins=ids.reduce((sum,id)=>sum+catalog[id][1],0)/60
   html+=`<p><b>${c.amber?'Con apoyo · precaución lumbar':c.easy?'Suave · turno o recuperación':'Sesión habitual'} · ${mins.toLocaleString('es-ES')} min</b></p>
   ${!c.amber&&c.focus?'<p>Hoy preparas · '+esc(c.focus)+'</p>':''}
   ${c.easy?'<aside>Motivo · '+esc(c.reasons||p.label)+'</aside>':''}
   ${c.clean?'<aside>'+(c.easy?'Sin Hang Clean ni trabajo explosivo en esta propuesta.':'Hang Clean · ensayo con pica al final. No pases directamente al peso de trabajo. Si hay molestias, omítelo.')+'</aside>':''}
   <aside>Sin saltos ni sentadilla lateral. Si aumenta el dolor, detente. Los tiempos incluyen descansos. Puedes omitir cualquier paso.</aside>`
   for(const [title,list] of blocks){
    html+='<h4>'+title+'</h4>'
    for(const id of list){
     const [name,seconds,help,,fig]=catalog[id]
     html+=`<article><details ${el.querySelector('#wu-'+id)?.open?'open':''} id="wu-${id}"><summary>${name} · ${seconds} s</summary>${help}${fig?' · Fig. '+fig:''}<div class="wu-pair">${picture(id,0)}${picture(id,1)}</div></details>
     <button data-done="${id}" aria-pressed="${!!progress[id]}">${progress[id]?'✓ Hecho':'Marcar'}</button>
     <button data-time="${id}">Iniciar</button> <button data-pain="${id}">Molesta</button></article>`
    }
   }
   if(r.after==null)html+='<p>'+esc(describe(r))+'</p>'+rating('after','Lumbar al terminar')
   if(c.clean&&!c.easy&&r.after===0)html+='<p>Si estás sin síntomas y tienes la técnica revisada, progresa desde carga ligera antes de tus series. La valoración no autoriza automáticamente el Hang Clean.</p>'
   if(r.after==null)html+='<p>Vuelve a valorar la zona lumbar antes de la aproximación.</p>'
   else if(c.easy||!c.first)html+='<p>Sin propuesta automática de kilos. Mantén solo movimientos cómodos.</p>'
   else html+=`<p>Aproximación opcional solo para ${esc(c.first)}, justo antes de ese ejercicio. Usa el peso de trabajo previsto, no tu máximo. Redondea hacia abajo según tu material.</p><input aria-label="Peso previsto en kg" type="number" min="0" max="500" step="any" value="${esc(kg)}"> kg<p id="wu-ramp">${ramp()}</p>`
  }
  if(r.after!=null||r.stop||r.halt)html+='<p>'+esc(describe(r))+'</p><p>'+esc(p?.plan?.[0]||'')+'</p>'
  if(r.stop&&Object.hasOwn(catalog,r.stop))html+='<p>Molestia registrada · '+catalog[r.stop][0]+'</p>'
  html+='<p role="status">'+esc(notice)+'</p></div>'
  el.innerHTML=html
  el.oninput=e=>{if(e.target.type==='number'){kg=e.target.value;document.getElementById('wu-ramp').textContent=ramp()}}
  el.onclick=async e=>{
   const b=e.target.closest('button')
   if(!b)return
   if(b.dataset.pose)return enlarge(b.dataset.pose,Number(b.dataset.step))
   if(b.hasAttribute('data-go')){boyleMoveDate(0);navTo('hoy','Hoy');return}
   const previousScope=scope,latest=context()
   if(previousScope!==scope||!c.uid||latest.record?.halt||latest.record?.stop||c.key!==latest.key||c.uid!==latest.uid||!!blocks!==!!latest.blocks||latest.amber!==c.amber)return render()
   const {done,time,pain,score,value}=b.dataset
   if((score||pain)&&!navigator.onLine){render();return}
   if(done)progress[done]=!progress[done]
   if(time)timer=timer?.id===time?null:{date:hoyLocal(),id:time,end:Date.now()+catalog[time][1]*1000}
   if(score||pain){
    if(score&&latest.record?.[score]!=null)return render()
    timer=null
    const patch=pain?{stop:pain}:{[score]:Number(value)}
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
     remote[c.key]={...remote[c.key],...patch}
     notice='Guardado en tu cuenta'
    }catch{if(c.uid!==boyleOwner)return;notice='No se pudo guardar. Detente y revisa la conexión.';remote[c.key]={...r,halt:true}}
   }
   if(score||pain)boyleRecoveryUI()
   render();actualizarWarmupBadge()
  }
  tick()
 }
 function tick(){
  if(!timer)return
  if(timer.date!==hoyLocal()){timer=null;refresh();return}
  const button=document.querySelector('#warmup-body [data-time="'+timer.id+'"]')
  if(!button)return
  const left=Math.ceil((timer.end-Date.now())/1000)
  button.textContent=left>0?'Parar · '+left+' s':'Tiempo cumplido'
  if(left<=0)timer=null
 }
 setInterval(tick,500)
 function refresh(){
  if(document.getElementById('warmup-body')?.style.display==='block')render()
 }
 return {connect,render,count,refresh,plan,halted,response}
})()
