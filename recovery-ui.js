async function r21ReadSensor(owner,provider){
 if(!owner||owner!==boyleOwner||owner!==fbUser?.uid||!['garmin','fitbit'].includes(provider))throw Error('Sesión incorrecta')
 const ref=fbDb.collection(FB_COL_V2).doc(owner).collection('sensores').doc(provider)
 let timer
 try{
  const snapshot=await Promise.race([ref.get({source:'server'}),new Promise((_,reject)=>{
   timer=setTimeout(()=>reject(Error('Tiempo agotado')),25000)
  })])
  if(owner!==boyleOwner||owner!==fbUser?.uid||snapshot.metadata?.fromCache)throw Error('Lectura sin confirmar')
  if(!snapshot.exists)throw Error('Historial privado pendiente')
  return snapshot.get('payload')
 }finally{clearTimeout(timer)}
}
/* Adaptador de Boyle y vista móvil. Los datos del sensor se reconstruyen en memoria. */
const r2Files={}, r2Errors={}
let r2Window=14
function r2Receive(key,data){
 if(!Number.isFinite(Date.parse(data.actualizado))||Date.parse(data.actualizado)>Date.now()+300000||
    Date.parse(data.actualizado)<Date.parse(r2Files[key]?.actualizado)||
    !Object.keys(data.dias).length||Object.entries(data.dias).some(([d,v])=>!Recovery2.validDate(d)||!v||typeof v!=='object'||Array.isArray(v)||v.fecha&&v.fecha!==d))
   throw Error('Fecha o formato no válido')
 r2Files[key]=data
 delete r2Errors[key]
}
function r2Target(){
 const t=Number(localStorage.getItem('r2Target:'+boyleOwner))
 return t>=240&&t<=720?t:450
}
function r2Model(){
 return Recovery2.model({manager:ActivityUI.data(),fit:r2Files.fit,gar:r2Files.gar,today:hoyLocal(),target:r2Target(),check:date=>{
   const c=boyleReadCheckin(date)
   return c?{...c,response:Warmup.response(date)}:null
 },
   session:d=>ST.historialFechas?.[d],turn:turnoEfectivo,catG:catGarmin,catF:catFitbit,hidden:ST.actividadesFitbitOcultas,signal:recRpeSenal})
}
function boyleRecovery(date=hoyLocal()){
 const model=r2Model(),p=model.evaluate(date)
 if(date===hoyLocal()&&sessionStorage.getItem('r2Rest:'+boyleOwner)===date){
   p.level='low';p.label='Descanso elegido';p.plan=['Descanso de fuerza','Descanso']
 }
 if(Warmup.halted(date)){
   p.level='low';p.label='Pausa por molestias';p.plan=['Aplaza la fuerza','Detente y reevalúa las molestias'];p.allowImpact=false
 }
 if(p.alert){p.label='Atención urgente';p.plan=[p.alert,'Aplaza el cardio']}
 return {...p,model}
}
function r2Change(key,value){
 if(key==='days')r2Window=Number(value)
 if(key==='sleep')localStorage.setItem('r2Target:'+boyleOwner,value)
 if(key==='rest')sessionStorage.setItem('r2Rest:'+boyleOwner,value?hoyLocal():'')
 boyleRecoveryUI()
}
function r2Duration(value,signed=false){
 if(!Number.isFinite(value))return '—'
 const m=Math.round(Math.abs(value))
 const sign=m && value<0?'−':m && signed?'+':''
 return sign+Math.floor(m/60)+' h '+m%60+' min'
}
function r2Graph(values,label,show=String){
 const a=values.filter(Number.isFinite)
 if(!a.length)return '<p>'+label+' · sin datos</p>'
 const lo=Math.min(...a),hi=Math.max(...a)
 let last='',svg=''
 values.forEach((v,i)=>{
   if(v==null){last='';return}
   const x=5+i*290/(values.length-1),y=hi===lo?28:51-46*(v-lo)/(hi-lo)
   if(last)svg+='<path d="M'+last+' L'+x+' '+y+'" stroke="currentColor" stroke-width="2"/>'
   svg+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="currentColor"><title>'+show(v)+'</title></circle>'
   last=x+' '+y
 })
 return '<p>'+label+' · '+show(lo)+' – '+show(hi)+' · '+a.length+'/'+values.length+'</p><svg role="img" aria-label="'+label+'" viewBox="0 0 300 56" style="color:var(--blue);width:100%">'+svg+'</svg>'
}
function boyleRecoveryHtml(compact,p=boyleRecovery(),open=[]){
 const {d,rows,date}=p,fmt=(v,n=0)=>Number.isFinite(v)?v.toFixed(n):'—'
 const panel=(id,title,body)=>'<details class="br-factors" data-br-panel="'+id+'" '+(open.includes(id)?'open':'')+'><summary>'+title+'</summary>'+body+'</details>'
 const lumbar={unknown:'Sin valorar',limited:'Rojo · aplaza la fuerza',caution:'Ámbar · adapta los movimientos',clear:'Verde · sin síntomas actuales'}[p.lumbar]
 const c=d.check, num=(x,n=0)=>x==null?'—':x.toLocaleString('es-ES',{maximumFractionDigits:n})
 const clock=r2Duration
 const displayDate=date.split('-').reverse().join('/')
 const {first,today}=boyleRecoveryDateBounds()
 const nav=compact?'':`<div class="br-date-nav rv-nav" role="group" aria-label="Fecha consultada">
 <button aria-label="Día anterior" onclick="boyleMoveDate(-1)" ${date<=first?'disabled':''}>‹</button>
 <time datetime="${date}" aria-live="polite">${displayDate}</time>
 <button aria-label="Día siguiente" onclick="boyleMoveDate(1)" ${date>=today?'disabled':''}>›</button>
 <button onclick="boyleMoveDate(0)" ${date===today?'disabled':''}>Hoy</button></div>`
 const color=n=>n==null?'neutral':n>=75?'ok':n>=50?'warn':'stop'
 const ring=(name,n)=>`<div class="rv-score ${color(n)}"><div style="--pct:${n??0}%"><b>${num(n)}</b></div><strong>${name}</strong></div>`
 const lumbarTone={limited:'stop',caution:'warn',clear:'ok',unknown:'neutral'}[p.lumbar]
 const metric=(title,key,z,adverse)=>{
   const v=d[key],base=p.base(key),delta=v!=null&&base.n?v-base.mean:null
   const sleep=key==='sueno_total_min',unit=key==='hrv'?' ms':' lpm'
   const tone=v==null||z==null?'neutral':adverse?'warn':'ok'
   const compare=delta==null?'Sin media':delta===0?'En tu media':(delta>0?'↑ ':'↓ ')+(sleep?clock(Math.abs(delta)):num(Math.abs(delta),1)+unit)
   const status=v==null?d.fields[key].status:z==null?'Sin base':sleep?(adverse?'Bajo objetivo':'Objetivo cubierto'):adverse?(key==='hrv'?'VFC baja':'Pulso elevado'):'Favorable'
   return `<div class="rv-row ${tone}"><div>${title}<b>${sleep?clock(v):num(v,2)+(v==null?'':unit)}</b></div><div>${base.n?'Media '+(sleep?clock(Math.round(base.mean)):num(base.mean,1)+unit):'Sin referencia'}<strong>${compare}</strong></div><em>${status}</em></div>`
 }
 const scale=(name,v,tone)=>`<div class="${tone}">${name} <b>${v}/5</b><div class="rv-scale">${Array.from({length:5},(_,i)=>'<i class="'+(i<v?'on':'')+'"></i>').join('')}</div></div>`
 const notes=[p.cost?'Esfuerzo reciente elevado · −'+p.cost+' puntos':'',p.consecutive?'Tras noches consecutivas':p.night?'Tras turno nocturno':p.transition?'Cambio de turno':'',p.work?'Ajuste por noche · −'+p.work+' puntos':''].filter(Boolean)
 const conclusion=p.alert?p.alert:p.label==='Pausa por molestias'?'Has registrado molestias en el calentamiento. Aplaza la fuerza.':p.lumbar==='limited'?'El estado lumbar tiene prioridad sobre las puntuaciones.':p.label==='Descanso elegido'?'Has elegido descansar.':p.score==null?'Faltan mediciones fiables para calcular la recuperación.':!c?(date===hoyLocal()?'Completa la valoración para calcular tu disponibilidad.':'Sin valoración para esta fecha.'):p.lumbar==='caution'?'Adapta la sesión a las molestias lumbares.':p.ready<50?'La disponibilidad es baja. Prioriza el descanso.':p.loss>=r2Target()*.5?'El déficit de los últimos tres días limita la carga.':p.night?'Tras la noche, modera el esfuerzo.':p.level==='good'?'Mantén el plan si los movimientos son cómodos.':'Reduce el esfuerzo y deja más repeticiones en reserva.'
 let html=`<section class="card br-panel br-${p.level} rv">
 <style>
 .rv{font-size:14px;line-height:1.4;overflow-wrap:anywhere;--ink:var(--text);--muted:var(--text2);--line:var(--border2)}
 .rv .ok{--tone:var(--green-text)}.rv .warn{--tone:var(--orange-text)}.rv .stop{--tone:var(--red-text)}.rv .neutral{--tone:var(--muted)}
 .rv-top{border-radius:16px;background:#103643;color:#f7fcff;padding:15px}
 .rv-top small{color:#adcfda;font-size:12px}.rv-top h2{color:white;font-size:21px;line-height:1.15;margin:6px 0}
 .rv-top p{color:#e0edf1;margin:0;font-size:13px}
 .rv-pair,.rv-scale,.rv-feel{display:flex;gap:8px}.rv-pair{margin:14px 0 8px}
 .rv-score{flex:1;text-align:center;font-size:12px}.rv-score.ok{--tone:#54dbbd}.rv-score.warn{--tone:#ffc66d}.rv-score.stop{--tone:#ff9692}.rv-score.neutral{--tone:#acc5cc}
 #br-checkin{scroll-margin-top:85px}
 .lum-choice{min-height:44px;min-width:40px;padding:8px 11px;border:1px solid var(--border2);border-radius:10px;font:inherit;color:var(--text);background:var(--bg2);cursor:pointer}
 .lum-choice[aria-pressed=true],.rv .lum-choice{background:var(--blue);color:white;font-weight:650}
 .rv .lum-choice{width:100%;margin-top:10px}
 .rv-score>div{display:grid;place-items:center;width:78px;height:78px;margin:0 auto 5px;border-radius:50%;background:conic-gradient(var(--tone) var(--pct),#315361 0)}
 .rv-score b{display:grid;place-items:center;background:#103643;border-radius:50%;width:66px;height:66px;font-size:26px;color:white}
 .rv h3{margin:16px 0 5px;font-size:15px;color:var(--ink)}.rv-banner,.rv-row em{color:var(--tone);background:color-mix(in srgb,var(--tone) 10%,transparent);font-weight:650;font-style:normal;border-radius:9px}
 .rv-banner{margin-top:8px;padding:10px;font-size:13px;border-left:4px solid var(--tone)}
 .rv-row{display:grid;grid-template-columns:1fr 1fr .85fr;align-items:center;gap:5px;border-bottom:1px solid var(--line);padding:10px 0;color:var(--muted);font-size:12px}
 .rv-row b,.rv-row strong{display:block;color:var(--ink)}.rv-row b{font-size:15px}.rv-row em{padding:5px;text-align:center;font-size:11px}
 .rv-feel{margin:14px 0;font-size:12px}.rv-feel>div{flex:1}.rv-scale{gap:3px;margin-top:5px}.rv-scale i{flex:1;height:6px;border-radius:3px;background:var(--line)}.rv-scale .on{background:var(--tone)}
 .rv .br-actions{display:block;margin:4px 0}.rv .br-action{display:grid;grid-template-columns:30% 1fr;gap:7px;align-items:baseline;margin:4px 0;padding:9px;background:var(--bg3)}
 .rv .br-action dt,.rv .br-action dd{font-size:13px;margin:0}.rv details summary{cursor:pointer}
 .rv .rv-nav{position:static;justify-content:center;flex-wrap:wrap;background:var(--bg2);padding:6px 0;margin-bottom:8px;border-bottom:1px solid var(--border2)}
 .rv-nav time{font-weight:700;font-variant-numeric:tabular-nums}
 .rv .rv-nav button:last-child{font-size:14px;padding:0 6px}
 </style>${nav}
 <div class="rv-top"><small>RECOVERY 2.1　·　${date.split('-').reverse().join('/')}</small>
 <h2>${p.label}</h2><p>${conclusion}</p>
 <div class="rv-pair">${ring('Fisiología',p.score)}${ring('Disponibilidad',p.ready)}</div>
 <small>Estimación sobre 100 · Confianza ${p.confidence.toLowerCase()}</small></div>
 <div class="rv-banner ${lumbarTone}">${!c?'Lumbar':c.stiffness==null?'Lumbar anterior '+c.pain+'/5':'Rigidez '+c.stiffness+'/5 · Dolor '+c.pain10+'/10'} · ${lumbar}</div>
 ${c?.response?.text?'<p>'+boyleEscape(c.response.text)+'</p>':''}
 ${lumbarWeek(p,open)}
 <h3>Mediciones y media de 28 días</h3>
 ${metric('VFC','hrv',p.hz,p.hz<-.5)}
 ${metric('Pulso en reposo','fc_reposo',p.rz,p.rz>.5)}
 ${metric('Sueño','sueno_total_min',d.sueno_total_min,d.sueno_total_min<r2Target())}
 <div class="rv-banner ${p.coverage<3?'neutral':p.loss?'warn':'ok'}">${p.coverage<3?'Sueño incompleto · '+p.coverage+'/3 días':p.loss?'Déficit en 3 días · '+clock(p.loss):'Objetivo cubierto los 3 días'}</div>
 ${c?'<div class="rv-feel">'+scale('Fatiga',c.fatigue,c.fatigue>=3?'warn':'ok')+scale('Estrés',c.stress,c.stress>=3?'warn':'ok')+scale('Energía',c.energy,c.energy<=2?'warn':'ok')+'</div>':''}
 ${notes.map(n=>'<div class="rv-banner warn">'+n+'</div>').join('')}
 <h3>${date===hoyLocal()?'Plan de hoy':'Plan recalculado'}</h3>${boyleActionTiles(p)}
 ${p.alert?'':'<small>Movilidad cómoda. Omite cualquier ejercicio que aumente las molestias.</small>'}`
 const audit=[['hrv','VFC'],['fc_reposo','Pulso'],['sueno_total_min','Sueño'],['pasos','Pasos'],['zona_moderada_min','Zona moderada'],['zona_vigorosa_min','Zona vigorosa'],['zona_pico_min','Zona pico']].map(([key,title])=>{
  const field=d.fields[key],when=Date.parse(field.stamp)
  return '<p><b>'+title+' · '+field.status+'</b><br><small>'+field.source+' · '+displayDate+'<br>'+(Number.isFinite(when)&&when<=Date.now()?'Última lectura de la API hace '+Math.floor((Date.now()-when)/60000)+' min':'Sin hora individual confirmada')+'</small></p>'
 }).join('')
 const zoneMessages=new Map(Object.entries({
  request:'Google rechazó los parámetros de consulta.',auth:'Autenticación rechazada.',
  access:'Acceso denegado. Revisar permisos de actividad.',quota:'Límite de consultas alcanzado.',
  network:'Fallo de conexión o respuesta ilegible.',http:'Error del servicio.',
  empty:'Google no devolvió registros para los dispositivos Google o Fitbit en el periodo consultado.',
  format:'Llegaron registros sin duraciones válidas reconocibles.',page:'Respuesta paginada incompleta.',
  missing:'Hay datos de otros días. Falta el día de la consulta.',partial:'Faltan zonas el día de la consulta.',
  complete:'Se recibieron las tres zonas el día de la consulta.'
 }))
 const zoneMessage=zoneMessages.get(r2Files.fit?.zone_query?.status)
 const sync=['fit','gar'].map(k=>{
  const file=r2Files[k],stamp=Date.parse(file?.actualizado)
  return '<p>'+(k==='fit'?'Fitbit':'Garmin')+' · '+(r2Errors[k]||'')+(file?' Archivo generado el '+new Date(stamp).toLocaleString('es-ES')+' · hace '+Math.max(0,Math.floor((Date.now()-stamp)/60000))+' min':' Sin archivo verificado')+'</p>'
 }).join('')
 html+=(Object.keys(r2Errors).length?sync:'')+panel("sync","Sincronización y calidad de datos",(Object.keys(r2Errors).length?'':sync)+'<p>Día consultado · '+displayDate+'. La fecha de actualización del archivo es independiente.</p>'+(zoneMessage?'<p><b>Última consulta de zonas · </b>'+zoneMessage+'</p>':'')+audit)
 if(compact)return html+'<button class="br-more" onclick="navTo(\'recup\',\'Recuperación\')">Ver métricas y tendencias</button></section>'
 if(date===hoyLocal())html+='<label><input type="checkbox" '+(p.label==='Descanso elegido'?'checked':'')+' onchange="r2Change(\'rest\',this.checked)"> Elegir descanso hoy en esta pestaña</label>'
 const fields=[['hrv','VFC','ms'],['fc_reposo','Pulso','lpm'],['sueno_total_min','Sueño','min'],['pasos','Pasos','pasos'],['peso_kg','Peso','kg']]
 const cards=fields.concat([['zona_moderada_min','Moderada','min'],['zona_vigorosa_min','Vigorosa','min'],['zona_pico_min','Pico','min']]).map(([k,label,unit])=>{
  const b=p.base(k),m=d.fields[k],v=m.value
  const previous=rows.slice(1).find(r=>r[k]!=null)
  const age=Math.round((Date.parse(hoyLocal())-Date.parse(date))/86400000)
  const note=v==null?(previous?'Última fecha válida en 28 días · '+previous.date:'Sin lectura reciente'):b.n<7?'Pocas mediciones para comparar':v>b.mean?'Por encima de tu media':v<b.mean?'Por debajo de tu media':'En tu media'
  const mean=i=>{const a=rows.slice(i,i+7).map(r=>r[k]).filter(Number.isFinite);return a.length>=4?Recovery2.avg(a):null}
  const trend=mean(0)!=null&&mean(7)!=null?mean(0)-mean(7):null
  const sleep=k==='sueno_total_min'
  const amount=(x,n,withUnit=false,signed=false)=>sleep?clock(x,signed):fmt(x,n)+(withUnit?' '+unit:'')
  return '<div class="br-metric"><strong>'+label+' · '+amount(v,k==='hrv'||k==='peso_kg'?2:0,true)+'</strong><br>Media previa '+amount(b.mean,1)+' ('+b.n+'/28) · diferencia '+amount(v!=null&&b.n?v-b.mean:null,1,false,true)+
   '<br>Cambio semanal '+amount(trend,1,true,true)+'<br><small>'+m.source+' · Día consultado '+displayDate+' ('+age+' d) · '+m.status+' · '+(Number.isFinite(Date.parse(m.stamp))?'Sincronizado '+new Date(m.stamp).toLocaleString('es-ES'):'Sin hora individual')+'<br>'+note+'</small></div>'
 }).join('')
 html+=panel('data','Mediciones y procedencia',cards+'<p>Parcial indica que falta la hora individual. El cambio semanal compara dos bloques de siete días.</p>')
 const [h24,h72]=date===hoyLocal()?Recovery2.rollingSleep(r2Files.fit,date,Date.now()):[]
 const variability=Recovery2.stats(rows.slice(0,7).map(x=>x.sueno_total_min))
 if(h24!=null||h72!=null)html+='<div class="rv-banner neutral">Sueño observado · 24 h: '+clock(h24)+' · 72 h: '+clock(h72)+'<br><small>Solo tramos disponibles. No se incluyen en la puntuación.</small></div>'
 html+=panel('sleep','Sueño y turnos','<p>Tramos observados en 24 h · '+clock(h24)+' · 72 h · '+clock(h72)+'. La cobertura puede ser parcial.</p><p>Variación de duración semanal (DE) · '+clock(variability.n>=5?variability.sd:null)+'</p><p>Media de tres fechas '+clock(p.sleepMean)+' ('+p.coverage+'/3) · media semanal '+clock(p.mean7)+' ('+p.days+'/7) · déficit observado '+clock(p.debt7)+'.</p>'+
 '<p>Por fecha de despertar. Sin intervalos completos, tres fechas no equivalen a 72 horas móviles. La duración extra no borra el déficit previo.</p>'+
 '<label>Objetivo diario local <select onchange="r2Change(\'sleep\',this.value)">'+Array.from({length:17},(_,i)=>300+i*15).map(t=>'<option '+(r2Target()===t?'selected':'')+' value="'+t+'">'+clock(t)+'</option>').join('')+'</select></label><p>Turno · '+boyleEscape(d.turn||'Sin asignar')+'</p>'+_botonesTurno(date))
 html+=panel('load','Carga registrada','<p>Fatiga acumulada orientativa · '+fmt(p.fatigueMinutes)+' min ponderados (hoy, ½ de ayer y ¼ de anteayer). Requiere tres días con actividad registrada.</p>'+p.periods.map(a=>'<div class="br-metric"><b>'+a.n+' días</b><br>Fuerza '+fmt(a.strength)+' días · '+fmt(a.duration)+' min de sesiones Boyle · series '+fmt(a.sets)+' · efectivas '+fmt(a.effective)+'<br>RPE medio '+fmt(a.rpe,1)+' · RIR '+fmt(a.rir,1)+' · carga interna '+fmt(a.internal)+' UA<br>'+a.sessions+' registros de sensores · actividad '+fmt(a.activity)+' min · cardio '+fmt(a.cardio)+' min · zonas '+fmt(a.zones,1)+' min ('+a.zoneDays+'/'+a.n+' días)<br>Duplicados agrupados '+a.duplicates+' · días dudosos '+a.uncertain+'</div>').join('')+'<p>Solo registros observados. En coincidencias pendientes solo se cuenta una fuente. Las zonas diarias se muestran por separado. Sin zonas completas no se calcula un objetivo pendiente.</p>')
 const hist=Array.from({length:r2Window},(_,i)=>p.model.evaluate(Recovery2.shift(date,i+1-r2Window)))
 html+=panel('charts','Evolución','<select aria-label="Periodo" onchange="r2Change(\'days\',this.value)">'+[7,14,28].map(n=>'<option value="'+n+'" '+(n===r2Window?'selected':'')+'>'+n+' días</option>').join('')+'</select><p>'+hist[0].date+' → '+date+'</p>'+
 [['VFC (ms)',x=>x.d.hrv],['Pulso (lpm)',x=>x.d.fc_reposo],['Sueño',x=>x.d.sueno_total_min,clock],['Déficit 7 días',x=>x.days===7?x.debt7:null,clock],['Fisiología',x=>x.score],['Disponibilidad',x=>x.ready],['Carga interna (UA)',x=>x.d.load.internal],['Actividad (min)',x=>x.d.load.activity],['Rigidez (0–5)',x=>x.d.check?.stiffness??null],['Dolor (0–10)',x=>x.d.check?.pain10??null],['Lumbar anterior (0–5)',x=>x.d.check?.stiffness==null?x.d.check?.pain??null:null]].map(([l,get,show])=>r2Graph(hist.map(get),l,show)).join(''))
 return html+panel('how','Cómo se calcula','<p>40 % VFC, 20 % pulso y 40 % sueño. Se requieren 14 registros anteriores de VFC y pulso y tres fechas de sueño. Disponibilidad combina 75 % de fisiología y 25 % de sensaciones, con ajustes por esfuerzo y turno. La zona lumbar limita la pauta por separado. Regla orientativa de pausa si aumenta la rigidez o el dolor durante el calentamiento, si la rigidez alcanza 4 de 5 o el dolor alcanza 5 de 10. Solo la rigidez inicial de 1–2 sin dolor puede dejar de limitar la fuerza tras terminar sin síntomas. Esto no habilita movimientos explosivos. No es una medición clínica.</p>')+'</section>'
}

/* V093 · Opciones codificadas, sin texto libre ni datos de demostración. */
const lumbarOptions=[
 ['Dolor al moverte',Array.from({length:11},(_,i)=>i+'/10')],
 ['Zona',['Sin molestias','Lumbar derecha','Lumbar izquierda','Ingle','Lumbar e ingle','Otra']],
 ['Desde ayer',['Mejor','Igual','Peor']],
 ['Al caminar',['Mejora','Igual','Empeora']],
 ['Gesto relacionado',['Ninguno','Recepción de cargada','Sentadilla lateral','Bisagra','Otro']],
 ['Señales de alarma',['Ninguna de las indicadas','Consulta urgente','Emergencia']]
]
function lumbarValues(x){
 return lumbarOptions.map(([,options],i)=>Number.isInteger(x?.[i])&&options[x[i]]!=null?x[i]:-1)
}
function lumbarUpdate(){
 const date=hoyLocal()
 if(document.getElementById('br-checkin').dataset.date!==date){boyleRecoveryUI();return}
 if(boyleDraft?.date!==date)boyleDraft={date,values:{...boyleReadCheckin(date)}}
 const x=lumbarOptions.map((_,i)=>Number(document.getElementById('lum-'+i).value))
 boyleDraft.values.lumbarV1=x
 document.getElementById('lum-alert').textContent=Recovery2.lumbarAlert(x)
 document.getElementById('br-saved').textContent='Cambios pendientes de guardar'
}
function lumbarPick(button,i,value){
 const form=button.closest('#br-checkin')
 if(!form||form.dataset.date!==hoyLocal()){boyleRecoveryUI();return}
 const input=form.querySelector('#lum-'+i)
 input.value=String(value)
 for(const option of input.parentElement.querySelectorAll('button')){
  option.setAttribute('aria-pressed',String(option===button))
 }
 lumbarUpdate()
}
function lumbarChoices(label,options,i,current){
 const choices=[...options,'Sin registrar']
 return '<div role="group" aria-label="'+label+'" style="margin:15px 0"><strong>'+label+'</strong><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px"><input type="hidden" id="lum-'+i+'" value="'+current+'">'+choices.map((text,j)=>{
  const v=j===options.length?-1:j
  return '<button class="lum-choice" type="button" aria-pressed="'+(current===v)+'" onclick="lumbarPick(this,'+i+','+v+')">'+text+'</button>'
 }).join('')+'</div></div>'
}
function lumbarEditToday(){
 boyleViewedDate=null
 navTo('hoy','Hoy',()=>{
  const form=document.getElementById('br-checkin')
  if(!form)return
  form.tabIndex=-1
  form.focus({preventScroll:true})
  form.scrollIntoView({block:'start'})
 })
}
function lumbarForm(d){
 const x=lumbarValues(d.lumbarV1)
 return '<div style="background:var(--bg3);padding:12px;border-radius:12px;margin-bottom:12px"><b>Recuperación lumbar</b><p>Detalle opcional. Si indicas dolor al moverte, la escala superior corresponde al reposo. Se usa el mayor de ambos valores.</p>'+
 lumbarOptions.map(([label,options],i)=>(i===5?'<p><b>Consulta urgente</b> si aparece fiebre, malestar, escalofríos, dolor intenso repentino o empeoramiento rápido.</p><p><b>Emergencia · 112</b> ante pérdida de sensibilidad genital o anal, cambios urinarios, intestinales o sexuales, síntomas en ambas piernas, dolor torácico o accidente grave.</p>':'')+
 lumbarChoices(label,options,i,x[i])).join('')+
 '<strong id="lum-alert" role="alert">'+Recovery2.lumbarAlert(x)+'</strong><small style="display:block">Al guardar se sincronizan estos campos junto con tu valoración. Las recomendaciones cambian al guardar.</small></div>'
}
function lumbarWeek(p,open=[]){
 const c=p.d.check,x=lumbarValues(c?.lumbarV1)
 const detail=x.map((v,i)=>v<0?'':lumbarOptions[i][0]+' · '+lumbarOptions[i][1][v]).filter(Boolean)
 if(x[0]>=0)detail.unshift('Reposo · '+c.rest10+'/10')
 const chart=p.rows.slice(0,7).reverse().map(r=>{
  const v=r.check?.pain10
  return '<div style="flex:1;text-align:center">'+(v??'–')+'<div style="width:55%;margin:auto;background:var(--blue);border-radius:4px;height:'+((v||0)*6)+'px"></div>'+r.date.slice(-2)+'</div>'
 }).join('')
 return '<button type="button" class="lum-choice" onclick="lumbarEditToday()">'+(p.date===hoyLocal()?'Valorar zona lumbar hoy':'Ir a la valoración de hoy')+'</button><details data-br-panel="lumbar" '+(open.includes('lumbar')?'open':'')+' style="margin:12px 0"><summary><b>Historial lumbar · ' +p.phase+'</b></summary><p>'+detail.join(' · ')+'</p>Dolor máximo registrado · 7 días · escala 0–10<div style="display:flex;align-items:end;margin:12px 0">'+chart+'</div><small>– Sin dato comparable. Las valoraciones previas conservan su escala. Orientación sin validación clínica. Una mejoría no autoriza volver a entrenar.</small>'+lumbarGuide+'</details>'
}

const lumbarGuide="<details><summary>Biblioteca ilustrada · McGill</summary><p>Referencias de movimiento para comentar con tu profesional. No forman parte de la sesión propuesta.</p><b>Curl-up modificado</b><svg style=\"width:100%;height:72px;fill:none;stroke:currentColor;stroke-width:4\" viewBox=\"0 0 220 70\" role=\"img\" aria-label=\"Boca arriba con una rodilla doblada y la otra pierna extendida\"><circle cx=\"34\" cy=\"36\" r=\"10\"/><path d=\"M47 40L95 52H178M95 52L125 18L150 52M52 42L67 53H83M15 61H200\" /></svg><b>Plancha lateral con rodillas apoyadas</b><svg style=\"width:100%;height:72px;fill:none;stroke:currentColor;stroke-width:4\" viewBox=\"0 0 220 70\" role=\"img\" aria-label=\"Apoyo lateral sobre antebrazo y rodillas\"><circle cx=\"46\" cy=\"12\" r=\"9\"/><path d=\"M57 23L145 53L182 42M57 23V54H29M15 61H200\"/></svg><b>Bird-dog</b><svg style=\"width:100%;height:72px;fill:none;stroke:currentColor;stroke-width:4\" viewBox=\"0 0 220 70\" role=\"img\" aria-label=\"En cuadrupedia con brazo y pierna opuesta extendidos\"><circle cx=\"49\" cy=\"22\" r=\"9\"/><path d=\"M15 12L65 18H130L203 17M65 18L68 55H55M130 18V55H166M15 61H200\"/></svg><small>Esquemas originales simplificados. La plancha con rodillas es una variante de apoyo.</small></details>\n<details><summary>Fuentes y límites de la beta</summary>\n<p>Michael Boyle · New Functional Training for Sports, cap. 4. Propone movilidad torácica diaria para deportistas y alternar el trabajo unilateral de movilidad y fuerza. El capítulo 6 aborda la estabilidad lateral. No es un protocolo de crisis lumbar.</p>\n<p><a href=\"https://pubmed.ncbi.nlm.nih.gov/19154838/\">McGill y Karpowicz</a> estudiaron variantes de estabilización. <a href=\"https://squatuniversity.com/2018/06/21/the-mcgill-big-3-for-core-stability/\">Aaron Horschig</a> explica el curl-up modificado, la plancha lateral y el bird-dog. No se asignan automáticamente.</p>\n<p><a href=\"https://www.nhs.uk/conditions/back-pain/\">NHS · dolor lumbar y señales de alarma</a>. En España, emergencias 112.</p>\n<p>La aplicación pausa la fuerza si empeoras o registras dolor en reposo con ambas escalas. Los umbrales son orientativos.</p></details>"
