const ActivityUI=(()=>{
 const {sports,choices,forward}=ActivityManager
 let uid,state={},ready=false,cache,filters={},limit=20,error=''
 const saving=new Set()
 const el=id=>document.getElementById(id)
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
 const options=(values,current)=>Object.entries(values).map(([v,label])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(label)}</option>`).join('')
 function data(){
  const hidden=ST.actividadesFitbitOcultas||[]
  const inputs=[r2Files.gar,r2Files.fit,state,JSON.stringify(hidden)]
  if(!cache||inputs.some((v,i)=>cache.inputs[i]!==v)){
   cache={inputs,value:forward(r2Files.gar?.dias,r2Files.fit?.dias,state,hidden)}
  }
  return cache.value
 }
 function connect(owner){
  if(owner===uid)return
  uid=owner;state={};ready=false;filters={};error='';saving.clear()
  el('am-dialog')?.close()
  el('am-body')?.replaceChildren()
 }
 function receive(value){
  const changed=!ready||JSON.stringify(value||{})!==JSON.stringify(state)
  ready=true;if(changed)state=value||{}
  if(changed)window.BoyleBody?.refresh()
  return changed
 }
 async function write(patch){
  const owner=uid
  if(!ready||!owner||owner!==boyleOwner||owner!==fbUser?.uid)return
  try{
   await fbDb.collection(FB_COL_V2).doc(owner).set({activityManager:{...patch}},{merge:true})
  }catch(e){
   if(owner===uid){error='No se pudo guardar. Comprueba la conexión y vuelve a intentarlo.';render()}
  }
 }
 async function decide(group,choice,auto=false){
  const owner=uid,token=JSON.stringify(group.keys)
  if(saving.has(token))return
  if(!auto){
   const effect={G:'Solo Garmin contará para la carga y los minutos.',F:'Solo Fitbit contará para la carga y los minutos.',both:'Se contarán como actividades independientes. Podrías duplicar minutos, carga y calorías de entrenamiento.',none:'Ninguna contará en las métricas de entrenamiento.',later:'La coincidencia seguirá pendiente. Solo contará una fuente provisionalmente.'}
   const message=effect[choice]
   if(!confirm(message+' Los originales se conservan siempre. El gasto diario y el objetivo nutricional no cambian. ¿Confirmar?'))return
  }
  saving.add(token);error=''
  // Dos dispositivos que automatizan el mismo grupo escriben la misma decisión.
  const id=auto?'a'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token+choice))),n=>n.toString(16).padStart(2,'0')).join(''):crypto.randomUUID()
  if(owner!==uid||!data().groups.some(g=>JSON.stringify(g.keys)===token&&(!auto||g.automatic===choice))){saving.delete(token);return}
  await write({events:{[id]:{keys:group.keys,choice,auto,time:Date.now(),at:firebase.firestore.FieldValue.serverTimestamp()}}})
  saving.delete(token)
 }
 function render(){
  const box=el('am-today')
  if(!box)return
  if(!boyleOwner){box.replaceChildren();return}
  const model=data(),pending=model.groups.filter(g=>g.unresolved)
  box.innerHTML=`<button class="br-more" style="width:100%;margin:6px 0" type="button">Gestión de actividades · ${pending.length} pendientes</button>
   ${!ready?'<p>Decisiones sin confirmar · cálculos provisionales</p>':''}
   ${pending.length?'<p role="status">⚠ Cálculos provisionales · solo cuenta una fuente por coincidencia.</p>':''}
   ${error?'<p role="alert">'+error+'</p>':''}`
  box.querySelector('button').onclick=()=>{
   filters={status:pending.length&&model.settings.mode!=='manual'?'pending':''};limit=20
   draw();el('am-dialog').showModal();el('am-dialog').scrollTop=0
  }
  if(el('am-dialog').open)draw()
  if(ready&&!error&&uid===boyleOwner&&!r2Files.gar?.error&&!r2Files.fit?.error)for(const group of pending)if(group.automatic)decide(group,group.automatic,true)
 }
 const fmt=(n,u)=>Number.isFinite(n)?Number(n.toFixed(2))+' '+u:'—'
 const clock=n=>Number.isFinite(n)?new Date(n).toLocaleString('es-ES',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}):'Sin hora'
 function card(x){
  const ratios=x.links.map(l=>l.match.ratio==null?'Incierta':Math.round(l.match.ratio)+' %'+(!x.explicitEnd||!l.other.explicitEnd?' · fin estimado':''))
  return `<article>${x.removalKey?removeButton(x.removalKey,x.type||sports[x.cat],x.date):''}<b>${x.fuente}</b><br>${sports[x.cat]} · ${esc(x.type)}<br>${x.date}<br>${clock(x.start)} → ${clock(x.end)}
   <hr>${fmt(x.min,'min')} · ${fmt(x.cal,'kcal')}<br>${fmt(x.hr,'lpm')} · ${fmt(x.km,'km')}
   ${ratios.length?'<br>Solapamiento '+ratios.join(' / '):''}<br><strong>${x.counted?'Cuenta':'Fuera del cálculo'}${x.provisional?' · provisional':''}</strong></article>`
 }
 function draw(){
  const {settings,groups,history}=data()
  const select=(key,values)=>`<select aria-label="${key}" data-filter="${key}">${options(values,filters[key]||'')}</select>`
  const matches=g=>g.items.some(x=>(!filters.date||x.date===filters.date)&&(!filters.src||x.src===filters.src)&&(!filters.sport||x.cat===filters.sport)&&
   ({pending:g.unresolved,accepted:x.counted&&!g.unresolved,excluded:!x.counted&&!g.unresolved,resolved:!g.unresolved&&g.items.length>1}[filters.status]??true))
  const list=groups.filter(matches).sort((a,b)=>b.items[0].date.localeCompare(a.items[0].date))
  const body=el('am-body'),open=body.querySelector('details:not(.am-removed)')?.open
  body.innerHTML=`<p>${esc(error)||(!ready?'Esperando decisiones de Firebase…':'')} ${!r2Files.gar||!r2Files.fit?'Falta sincronizar una fuente.':''}</p>
   <details ${open?'open':''}><summary>Preferencias y detección</summary>
   <select id="am-mode">${options({ask:'Preguntar siempre',auto:'Aplicar preferencias automáticamente',manual:'Gestión manual'},settings.mode)}</select>
   <label>Solapamiento mínimo (%) <input id="am-threshold" type="number" min="1" max="100" value="${Number(settings.threshold)}"></label>
   ${Object.entries(sports).map(([k,label])=>`<label>${label}<select data-pref="${k}">${options({'':'Preguntar',G:'Garmin',F:'Fitbit'},settings.prefs[k]||'')}</select></label>`).join('')}
   <p>Fitbit · actividad diaria, sueño, VFC y pulso en reposo. Solo se revisan coincidencias nuevas desde el 15 de diciembre de 2026. Los casos inciertos o fragmentados requieren revisión. En gestión manual se abre la lista completa.</p>
   <button id="am-save">Guardar preferencias</button></details>
   <div class="am-grid">${select('status',{'':'Coincidencias',pending:'Pendientes',accepted:'Aceptadas',excluded:'Excluidas',resolved:'Duplicidades resueltas',log:'Historial de decisiones'})}
   <input aria-label="Fecha" type="date" data-filter="date" value="${esc(filters.date)}">
   ${select('sport',{'':'Deportes',...sports})}${select('src',{'':'Dispositivos',G:'Garmin',F:'Fitbit'})}</div>
   <p>Hora local · los originales se conservan. Puedes cambiar cada decisión.</p>`
  const log=filters.status==='log'
  const entries=log?history.slice().reverse().filter(e=>list.some(g=>g.keys.some(k=>e.keys.includes(k)))||!filters.date&&!filters.src&&!filters.sport):list
  const removed=Object.entries(state.removed||{}).filter(([,v])=>v)
  if(removed.length){
   const details=document.createElement('details')
   details.className='am-removed'
   details.innerHTML='<summary>Actividades quitadas ('+removed.length+')</summary>'+removed.map(([key,v])=>
    `<p>${esc(v.date)} · ${key.startsWith('G')?'Garmin':'Fitbit'} · ${esc(v.label)} <button data-restore="${esc(key)}">Restaurar</button></p>`).join('')
   body.prepend(details)
  }
  if(!entries.length)body.insertAdjacentHTML('beforeend','<p>Sin resultados.</p>')
  for(const entry of entries.slice(0,limit)){
   const g=log?list.find(g=>g.keys.some(k=>entry.keys.includes(k))):entry
   const section=document.createElement('section')
   if(log)section.innerHTML=`<p>${new Date(entry.time).toLocaleString('es-ES')} · ${entry.keys.length===1?(entry.choice==='none'?'Registro excluido':'Registro recuperado'):choices[entry.choice]} ${entry.auto?'· automática':''}</p>`
   if(g){
    section.innerHTML+=`<b>${g.unresolved?'Pendiente':g.choice?choices[g.choice]:'Registro individual'}</b><div class="am-grid">${g.items.map(card).join('')}</div>`
    if(g.items.some(x=>x.links.some(l=>l.match.ratio==null)))
     section.insertAdjacentHTML('beforeend','<p>Horario incompleto. La duración u otras métricas son similares. Revisa antes de decidir.</p>')
    if(g.items.length>2)section.insertAdjacentHTML('beforeend','<p>Posibles tramos de una misma sesión. La decisión afecta a todo el grupo.</p>')
    if(g.items.length>1&&ready)for(const [key,label] of Object.entries(choices)){
     const button=document.createElement('button')
     button.textContent=label;button.onclick=()=>decide(g,key);section.append(button)
    }
   }
   body.append(section)
  }
  if(entries.length>limit){
   const more=document.createElement('button');more.textContent='Mostrar más';more.onclick=()=>{limit+=20;draw()};body.append(more)
  }
  body.querySelectorAll('[data-filter]').forEach(x=>x.onchange=()=>{filters[x.dataset.filter]=x.value;limit=20;draw()})
  el('am-save').disabled=!ready
  el('am-save').onclick=()=>{
   const threshold=el('am-threshold')
   threshold.required=true
   if(!threshold.reportValidity())return
   const prefs=Object.fromEntries([...body.querySelectorAll('[data-pref]')].map(x=>[x.dataset.pref,x.value]))
   error='';write({settings:{mode:el('am-mode').value,threshold:threshold.valueAsNumber,prefs}})
   body.querySelector('details:not(.am-removed)').open=false
  }
 }
 function list(day,date,src){
  return ActivityManager.records(day,date,src).filter(({a,key,fallback})=>
   !(state.removed?.[key]??state.removed?.[fallback])&&
   !(src==='F'&&ST.actividadesFitbitOcultas?.includes(a.id)))
 }
 function removeButton(key,label,date){
  return `<button type="button" class="am-remove" aria-label="Quitar ${esc(label)}" title="Quitar de Boyle" data-remove="${esc(key)}" data-day="${esc(date)}" ${ready?'':'disabled'}>×</button>`
 }
 function rows(day,date,src,heading=true){
  const entries=list(day,date,src)
  if(!entries.length)return ''
  const title=src==='G'?'⌚ Garmin':'🏃 Fitbit'
  return (heading?`<div class="card-lbl">${title} · Actividades</div>`:'')+entries.map(({a,key})=>{
   const label=a.nombre||(src==='F'?fitbitExLabel(a.tipo).n:a.tipo)||'Actividad'
   const details=[[a.duracion_min,'min'],[a.calorias,'kcal'],[a.fc_media,'lpm'],[a.fc_max,'lpm máx.']].filter(([n])=>Number.isFinite(n)).map(pair=>pair.join(' ')).join(' · ')
   return `<div class="am-record" data-source="${src}"><div><b>${esc(label)}</b><br>${details}</div>${removeButton(key,label,date)}</div>`
  }).join('')
 }
 document.addEventListener('click',event=>{
  const button=event.target.closest?.('[data-remove],[data-restore]')
  if(!button||!ready||!uid)return
  const key=button.dataset.remove||button.dataset.restore
  if(!key)return
  error=''
  const day=button.dataset.day
  const value=button.dataset.remove?{date:day||hoyLocal(),label:button.getAttribute('aria-label').slice(7)}:false
  write({removed:{[key]:value}})
 })
 return {data,connect,receive,render,rows,list,removeButton,isReady:()=>ready}
})()
