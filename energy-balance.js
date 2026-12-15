// Boyle Energy Balance 1.0. Los totales de cada dispositivo son independientes.
const EnergyBalance=(()=>{
 const valid=n=>Number.isFinite(n)&&n>=0
 const total=n=>valid(n)&&n>0?n:null
 const kcal=n=>Number.isFinite(n)?Math.round(n)+' kcal':'Sin datos'
 function daily({date,today,fit,gar,entry,complete,estimate}){
  const garmin=total(gar?.calorias_dia),fitbit=total(fit?.calorias_dia)
  const active=valid(gar?.calorias_activas)?gar.calorias_activas:null
  const inconsistent=garmin!=null&&active>garmin
  const rest=garmin!=null&&active!=null&&!inconsistent?garmin-active:null
  const intake=valid(entry?.kcal)?entry.kcal:null
  const boyle=total(estimate)
  const balance=complete&&intake!=null&&boyle!=null?boyle-intake:null
  return {date,closed:date<today,garmin,fitbit,active,rest,inconsistent,intake,complete,boyle,balance}
 }
 function aggregate(rows){
  const days=rows.filter(r=>r.closed&&Number.isFinite(r.balance))
  return {count:days.length,sum:days.length?days.reduce((s,r)=>s+r.balance,0):null}
 }
 const result=n=>n==null?'Balance sin calcular':Math.round(n)===0?'Equilibrio estimado':(n>0?'Déficit':'Superávit')+' estimado · '+kcal(Math.abs(n))
 function trend(rows){
  const {count,sum}=aggregate(rows)
  const peak=Math.max(1,...rows.map(r=>Math.abs(r.balance||0)))
  const bars=rows.map(r=>{
   const n=r.balance
   const label=r.date+' · '+result(n)
   return `<span title="${label}" aria-label="${label}" role="img"><i style="height:${n==null?0:Math.max(2,Math.abs(n)*48/peak)}%;${n>=0?'bottom:50%;background:#14867b':'top:50%;background:#dc863d'}"></i>${n==null?'·':''}</span>`
  }).join('')
  return `<b>${result(sum)}</b><div>${count} de ${rows.length} días con balance</div>
   <div class="eb-chart">${bars}</div><div class="eb-line"><small>${rows[0].date}</small><small>${rows.at(-1).date}</small></div>
   <small>Arriba, déficit · Abajo, superávit · Punto, sin balance</small>
   <details><summary>Ver días y fuentes</summary>
   <div class="eb-table"><table><thead><tr><th>Día</th><th>Fitbit</th><th>Garmin</th><th>Boyle</th><th>Ingesta</th><th>Saldo</th></tr></thead><tbody>
   ${rows.slice().reverse().map(r=>'<tr><td>'+r.date.slice(5)+'</td>'+[r.fitbit,r.garmin,r.boyle,r.complete?r.intake:null,r.balance].map(n=>'<td>'+(n==null?'—':Math.round(n))+'</td>').join('')+'</tr>').join('')}
   </tbody></table></div><small>Mes-día · kcal · Saldo positivo = déficit. Solo se incluyen ingestas completas.</small></details>`
 }
 function panel(r,activities,uncertain,stale){
  const stats=[['Fitbit',r.fitbit,'#18847b'],['Garmin',r.garmin,'#4989da'],['Boyle adaptativo',r.boyle,'#9672ce'],[r.complete?'Ingesta':'Ingesta incompleta',r.intake,'#db8733']]
  const max=Math.max(1,...stats.map(s=>s[1]||0))
  const share=r.rest==null?null:100*r.active/r.garmin
  const ring=share==null?'':`<div class="eb-ring" style="background:conic-gradient(#18847b ${share}%,#91b5e8 0)"><b>${Math.round(share)}%</b></div>`
  const note=[!r.closed?'Día abierto':null,stale?'Sincronización sin confirmar':null,(!r.fitbit||!r.garmin)?'Faltan totales de dispositivo':null].filter(Boolean).join(' · ')
  return `<h3>Balance energético</h3>${note?'<p>'+note+'</p>':''}
   <div class="eb-split">${ring}<div><b>Garmin · ${kcal(r.garmin)}</b><br>
   <span style="color:#18847b">●</span> Activas · ${kcal(r.active)}<br>
   <span style="color:#91b5e8">●</span> No activas · ${kcal(r.rest)}</div></div>
   <small>${r.inconsistent?'Las activas superan el total. Revisa la sincronización.':r.rest==null?'Faltan datos de Garmin para desglosar el gasto.':'Parte no activa estimada por diferencia. El porcentaje indica la fracción activa.'}</small>
   <h4>Comparativa diaria</h4>
   ${stats.map(([label,n,color])=>`<div class="eb-line"><span>${label}</span><b>${kcal(n)}</b></div><div class="eb-track"><div style="width:${100*(n||0)/max}%;background:${color}"></div></div>`).join('')}
   <b>${result(r.balance)}${!r.closed&&r.balance!=null?' · provisional':''}</b>
   <p>Boyle estima el gasto medio por peso e ingesta. El saldo usa ese gasto menos la ingesta completa guardada.</p>
   <h4>Entrenamientos${uncertain?' · provisional':''}</h4>
   ${activities.map(a=>`<div class="eb-line"><span>${a.fuente} · ${ActivityManager.sports[a.cat]||'Actividad'}</span><b>${kcal(a.cal)}</b></div>`).join('')||'Sin sesiones registradas'}
   <p>Las sesiones se muestran por separado. No aumentan el gasto diario ni el objetivo nutricional.</p>
   <details><summary>Cómo interpretar el desglose</summary><p>Los dispositivos estiman el gasto de forma independiente. Las calorías de cada sesión pueden incluir gasto en reposo. No se pueden aislar con precisión el metabolismo basal, la actividad cotidiana y la digestión con estos datos.</p></details>`
 }
 return {daily,aggregate,panel,trend}
})()
if(typeof module!=='undefined')module.exports=EnergyBalance
