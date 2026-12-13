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
 return Recovery2.model({fit:r2Files.fit,gar:r2Files.gar,today:hoyLocal(),target:r2Target(),check:boyleReadCheckin,
   session:d=>ST.historialFechas?.[d],turn:turnoEfectivo,catG:catGarmin,catF:catFitbit,hidden:ST.actividadesFitbitOcultas,signal:recRpeSenal})
}
function boyleRecovery(date=hoyLocal()){
 const model=r2Model(),p=model.evaluate(date)
 if(date===hoyLocal()&&sessionStorage.getItem('r2Rest:'+boyleOwner)===date){
   p.level='low';p.label='Descanso elegido';p.plan=['Descanso de fuerza','Descanso']
 }
 return {...p,model}
}
function r2Change(key,value){
 if(key==='days')r2Window=Number(value)
 if(key==='sleep')localStorage.setItem('r2Target:'+boyleOwner,value)
 if(key==='rest')sessionStorage.setItem('r2Rest:'+boyleOwner,value?hoyLocal():'')
 boyleRecoveryUI()
}
function r2Graph(values,label){
 const a=values.filter(Number.isFinite)
 if(!a.length)return '<p>'+label+' · sin datos</p>'
 const lo=Math.min(...a),hi=Math.max(...a)
 let last='',svg=''
 values.forEach((v,i)=>{
   if(v==null){last='';return}
   const x=5+i*290/(values.length-1),y=hi===lo?28:51-46*(v-lo)/(hi-lo)
   if(last)svg+='<path d="M'+last+' L'+x+' '+y+'" stroke="currentColor" stroke-width="2"/>'
   svg+='<circle cx="'+x+'" cy="'+y+'" r="3" fill="currentColor"><title>'+v+'</title></circle>'
   last=x+' '+y
 })
 return '<p>'+label+' · '+lo+' – '+hi+' · '+a.length+'/'+values.length+'</p><svg role="img" aria-label="'+label+'" viewBox="0 0 300 56" style="color:var(--blue);width:100%">'+svg+'</svg>'
}
function boyleRecoveryHtml(compact,p=boyleRecovery(),open=[]){
 const {d,rows,date}=p,fmt=(v,n=0)=>Number.isFinite(v)?v.toFixed(n):'—'
 const panel=(id,title,body)=>'<details class="br-factors" data-br-panel="'+id+'" '+(open.includes(id)?'open':'')+'><summary>'+title+'</summary>'+body+'</details>'
 const lumbar={unknown:'Sin valorar',limited:'Rojo · aplaza la fuerza',caution:'Ámbar · adapta los movimientos',clear:'Verde · sin dolor declarado'}[p.lumbar]
 const reasons=[...['hrv','fc_reposo','sueno_total_min'].filter(k=>['antiguo','sin verificar','inválido','incompleto'].includes(d.fields[k].status)).map(k=>({hrv:'VFC',fc_reposo:'Pulso',sueno_total_min:'Sueño'})[k]+' ('+d.fields[k].status+')'),p.hz==null?'VFC sin base suficiente o sin dato':p.hz<-.5?'VFC por debajo de lo habitual':p.hz>.5?'VFC superior a tu referencia':'VFC cerca de tu referencia',
   p.rz==null?'Pulso sin referencia o sin dato':p.rz>.5?'Pulso en reposo elevado respecto a tu base':'Pulso sin elevación destacada',
   p.coverage<3?'Sueño incompleto ('+p.coverage+'/3)':p.loss?'Faltan '+fmt(p.loss)+' min de sueño en tres días':'Objetivo de sueño cubierto',
   !d.check?'Falta tu valoración':'Fatiga '+d.check.fatigue+'/5 · Estrés '+d.check.stress+'/5 · Energía '+d.check.energy+'/5',
   p.cost?'RPE reciente elevado (−'+p.cost+')':'',p.consecutive?'Tras noches consecutivas':p.night?'Tras turno nocturno':p.transition?'Cambio de turno':'',
   p.work?'Ajuste por noche (−'+p.work+')':''].filter(Boolean)
 const issue=Object.keys(r2Errors).length?' · Error de actualización':''
 let html='<section class="card br-panel br-'+p.level+'" style="overflow-wrap:anywhere;line-height:1.45">'+
 '<div class="br-header"><div class="br-gauge br-'+p.level+'" style="--br-progress:'+(p.score??0)+'%"><span class="br-gauge-value">'+fmt(p.score)+'<small>Fisiología</small></span></div>'+
 '<div><p class="br-kicker">Recovery 2.0 · '+date+'</p><h2 class="br-heading">'+p.label+'</h2>'+
 '<strong>Disponibilidad '+fmt(p.ready)+(p.ready==null?'':'/100')+'</strong><br>Confianza · '+p.confidence+'</div></div>'+
 '<p class="br-lumbar">Lumbar · '+lumbar+'</p><p>'+reasons.join(' · ')+'</p>'+boyleActionTiles(p)+
 '<p>Movilidad cómoda, sin provocar dolor. Omite cualquier ejercicio que aumente las molestias.</p>'+
 '<small>Estimación orientativa · '+(date===hoyLocal()?'Hoy':'Recalculada con el historial disponible')+issue+'</small>'
 const sync=['fit','gar'].map(k=>{
  const file=r2Files[k],stamp=Date.parse(file?.actualizado)
  return '<p>'+(k==='fit'?'Fitbit':'Garmin')+' · '+(r2Errors[k]||'')+(file?' Archivo de '+new Date(stamp).toLocaleString('es-ES')+' · hace '+Math.max(0,Math.floor((Date.now()-stamp)/60000))+' min':' Sin archivo verificado')+'</p>'
 }).join('')
 html+=sync
 if(compact)return html+'<button class="br-more" onclick="navTo(\'recup\',\'Recuperación\')">Ver métricas y tendencias</button></section>'
 html+='<div class="br-date-nav"><button aria-label="Anterior" onclick="boyleMoveDate(-1)">‹</button><button onclick="boyleMoveDate(0)">Hoy</button><button aria-label="Siguiente" onclick="boyleMoveDate(1)">›</button></div>'
 if(date===hoyLocal())html+='<label><input type="checkbox" '+(p.label==='Descanso elegido'?'checked':'')+' onchange="r2Change(\'rest\',this.checked)"> Elegir descanso hoy en esta pestaña</label>'
 const fields=[['hrv','VFC','ms'],['fc_reposo','Pulso','lpm'],['sueno_total_min','Sueño','min'],['pasos','Pasos','pasos'],['peso_kg','Peso','kg']]
 const cards=fields.concat([['zona_moderada_min','Moderada','min'],['zona_vigorosa_min','Vigorosa','min'],['zona_pico_min','Pico','min']]).map(([k,label,unit])=>{
  const b=p.base(k),m=d.fields[k],v=m.value
  const previous=rows.slice(1).find(r=>r[k]!=null)
  const age=Math.round((Date.parse(hoyLocal())-Date.parse(date))/86400000)
  const note=v==null?(previous?'Última fecha válida en 28 días · '+previous.date:'Sin lectura reciente'):b.n<7?'Pocas mediciones para comparar':v>b.mean?'Por encima de tu media':v<b.mean?'Por debajo de tu media':'En tu media'
  const mean=i=>{const a=rows.slice(i,i+7).map(r=>r[k]).filter(Number.isFinite);return a.length>=4?Recovery2.avg(a):null}
  const trend=mean(0)!=null&&mean(7)!=null?mean(0)-mean(7):null
  return '<div class="br-metric"><strong>'+label+' · '+fmt(v,k==='hrv'||k==='peso_kg'?2:0)+' '+unit+'</strong><br>Media previa '+fmt(b.mean,1)+' ('+b.n+'/28) · diferencia '+fmt(v!=null&&b.n?v-b.mean:null,1)+
   '<br>Cambio semanal '+fmt(trend,1)+' '+unit+'<br><small>'+m.source+' · '+date+' ('+age+' d) · '+m.status+' · '+(Number.isFinite(Date.parse(m.stamp))?'Sincronizado '+new Date(m.stamp).toLocaleString('es-ES'):'Sin hora individual')+'<br>'+note+'</small></div>'
 }).join('')
 html+=panel('data','Mediciones y procedencia',cards+'<p>Parcial indica que falta la hora individual. El cambio semanal compara dos bloques de siete días.</p>')
 const [h24,h72]=date===hoyLocal()?Recovery2.rollingSleep(r2Files.fit,date,Date.now()):[]
 const variability=Recovery2.stats(rows.slice(0,7).map(x=>x.sueno_total_min))
 html+=panel('sleep','Sueño y turnos','<p>Tramos observados en 24 h · '+fmt(h24)+' min · 72 h · '+fmt(h72)+' min. La cobertura puede ser parcial.</p><p>Variación de duración semanal (DE) · '+fmt(variability.n>=5?variability.sd:null)+' min</p><p>Media de tres fechas '+fmt(p.sleepMean)+' min ('+p.coverage+'/3) · media semanal '+fmt(p.mean7)+' min ('+p.days+'/7) · déficit observado '+fmt(p.debt7)+' min.</p>'+
 '<p>Por fecha de despertar. Sin intervalos completos, tres fechas no equivalen a 72 horas móviles. La duración extra no borra el déficit previo.</p>'+
 '<label>Objetivo diario local <select onchange="r2Change(\'sleep\',this.value)">'+Array.from({length:17},(_,i)=>300+i*15).map(t=>'<option '+(r2Target()===t?'selected':'')+' value="'+t+'">'+t+' min</option>').join('')+'</select></label><p>Turno · '+boyleEscape(d.turn||'Sin asignar')+'</p>'+_botonesTurno(date))
 html+=panel('load','Carga registrada',p.periods.map(a=>'<div class="br-metric"><b>'+a.n+' días</b><br>Fuerza '+fmt(a.strength)+' días · '+fmt(a.duration)+' min de sesiones Boyle · series '+fmt(a.sets)+' · efectivas '+fmt(a.effective)+'<br>RPE medio '+fmt(a.rpe,1)+' · RIR '+fmt(a.rir,1)+' · carga interna '+fmt(a.internal)+' UA<br>Actividad '+fmt(a.activity)+' min · cardio '+fmt(a.cardio)+' min · zonas '+fmt(a.zones,1)+' min ('+a.zoneDays+'/'+a.n+' días)<br>Duplicados agrupados '+a.duplicates+' · días dudosos '+a.uncertain+'</div>').join('')+'<p>Solo registros observados. Las actividades dudosas de Fitbit se excluyen del total. Sin zonas completas no se calcula un objetivo pendiente.</p>')
 const hist=Array.from({length:r2Window},(_,i)=>p.model.evaluate(Recovery2.shift(date,i+1-r2Window)))
 html+=panel('charts','Evolución','<select aria-label="Periodo" onchange="r2Change(\'days\',this.value)">'+[7,14,28].map(n=>'<option value="'+n+'" '+(n===r2Window?'selected':'')+'>'+n+' días</option>').join('')+'</select><p>'+hist[0].date+' → '+date+'</p>'+
 [['VFC (ms)',x=>x.d.hrv],['Pulso (lpm)',x=>x.d.fc_reposo],['Sueño (min)',x=>x.d.sueno_total_min],['Déficit 7 días (min)',x=>x.days===7?x.debt7:null],['Fisiología',x=>x.score],['Disponibilidad',x=>x.ready],['Carga interna (UA)',x=>x.d.load.internal],['Actividad (min)',x=>x.d.load.activity],['Lumbar (0–5)',x=>x.d.check?.pain]].map(([l,get])=>r2Graph(hist.map(get),l)).join(''))
 return html+panel('how','Cómo se calcula','<p>40 % VFC, 20 % pulso y 40 % sueño. Se requieren 14 registros anteriores de VFC y pulso y tres fechas de sueño. Disponibilidad combina 75 % de fisiología y 25 % de sensaciones, con ajustes por esfuerzo y turno. La zona lumbar limita la pauta de forma independiente. No es una medición clínica.</p>')+'</section>'
}
