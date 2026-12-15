(() => {
'use strict';

let profile = null;
const PROFILE_LIMITS={age:[18,100],height:[100,240],startKg:[25,350],goalKg:[25,350],
  kcal:[1800,2800],p:[1,400],fat:[1,250],carbs:[0,600],steps:[1000,30000],strength:[1,7]};
const PROFILE_KEYS=Object.keys(PROFILE_LIMITS);
function validProfile(value){
 return value && PROFILE_KEYS.every(key=>Number.isFinite(value[key])&&value[key]>=PROFILE_LIMITS[key][0]&&value[key]<=PROFILE_LIMITS[key][1])
   && value.goalKg<value.startKg && value.kcal>=4*value.p+9*value.fat;
}
const DAY_FIELDS = ['kg','waist','kcal','p','fat','carbs'];
const fieldLimits = {kg:[25,350],waist:[40,250],kcal:[1,12000],p:[0,600],fat:[0,600],carbs:[0,1500]};
const isNumber = Number.isFinite;
const avg = values => values.length ? values.reduce((sum,value)=>sum+value,0)/values.length : null;
const validDate = date => typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  Number.isFinite(Date.parse(date)) && new Date(date).toISOString().slice(0,10)===date;

function shiftDate(date, days){
  return new Date(Date.parse(date)+days*86400000).toISOString().slice(0,10);
}

function daysBetween(first,last){
  return (Date.parse(last)-Date.parse(first))/86400000;
}

function dayRange(end,length){
  return Array.from({length},(_,i)=>shiftDate(end,i-length+1));
}

function weightSeries(entries, imported){
  const weights = {};
  imported.forEach(({fecha,kg})=>{
    const value = typeof kg==='string' && kg.trim()!==''?Number(kg):kg;
    if(validDate(fecha) && isNumber(value) && value>=25 && value<=350) weights[fecha]=value;
  });
  Object.entries(entries).forEach(([date,day])=>{
    if(validDate(date)&&isNumber(day?.kg)&&day.kg>=25&&day.kg<=350) weights[date]=day.kg;
  });
  return weights;
}

function movingWeight(weights,end,length){
  const values = dayRange(end,length).map(date=>weights[date]).filter(isNumber);
  return {value:values.length>=2?avg(values):null,count:values.length};
}

function calorieTarget(targets,date){
  const effective = Object.keys(targets).filter(key=>validDate(key)&&key<=date&&
    isNumber(targets[key]?.kcal)&&targets[key].kcal>=1800&&targets[key].kcal<=2800).sort().at(-1);
  if(!effective) return {kcal:profile.kcal,p:profile.p,fat:profile.fat,carbs:profile.carbs,effective:null};
  const kcal=targets[effective].kcal;
  return {kcal,p:profile.p,fat:profile.fat,carbs:Math.round((kcal-4*profile.p-9*profile.fat)/4),effective};
}

function completeIntake(entry){
  return entry?.complete===true && isNumber(entry.kcal) && entry.kcal>=1 && entry.kcal<=12000;
}

function estimateEnergy(entries,weights,date,today){
  const end = date>=today ? shiftDate(today,-1) : date;
  const recent = dayRange(end,21);
  const coverage = {window:21,food:recent.filter(day=>completeIntake(entries[day])).length,
    weight:recent.filter(day=>isNumber(weights[day])).length};
  for(const length of [21,28,14]){
    const dates = dayRange(end,length);
    if(!dates.every(day=>completeIntake(entries[day]))) continue;
    const observations = dates.map((day,i)=>({i,kg:weights[day]})).filter(row=>isNumber(row.kg));
    if(observations.length<Math.ceil(length*.6)) continue;
    const early = observations.filter(row=>row.i<7), late = observations.filter(row=>row.i>=length-7);
    if(early.length<3 || late.length<3) continue;
    const slope = (avg(late.map(row=>row.kg))-avg(early.map(row=>row.kg)))/
      (avg(late.map(row=>row.i))-avg(early.map(row=>row.i)));
    const intake = avg(dates.map(day=>entries[day].kcal));
    const expenditure = intake-7700*slope;
    if(!isNumber(expenditure)||expenditure<1200||expenditure>4500||Math.abs(slope*7)>1.4)
      return {end,coverage,reason:'Revisa las cifras y espera a que se estabilice la tendencia.'};
    return {end,coverage,length,observations:observations.length,expenditure,intake,weeklyKg:slope*7};
  }
  return {end,coverage,reason:'Calibrando. Confirma 14 días completos consecutivos como mínimo y registra el peso con regularidad.'};
}

function nutritionAdherence(entries,targets,end){
  let logged=0,kcal=0,protein=0,proteinKnown=0;
  dayRange(end,7).forEach(date=>{
    const day=entries[date];
    if(!completeIntake(day)) return;
    logged++;
    const target=calorieTarget(targets,date);
    if(Math.abs(day.kcal-target.kcal)<=target.kcal*.1) kcal++;
    if(isNumber(day.p)){proteinKnown++;if(day.p>=target.p) protein++;}
  });
  return {logged,kcal,protein,proteinKnown};
}

function stepTrend(source,end){
  const values=dayRange(end,7).map(date=>source[date]?.pasos)
    .filter(steps=>isNumber(steps)&&steps>=0);
  return {count:values.length,value:avg(values)};
}

function trainingTrend(history,end){
  const weeks=[new Map(),new Map()];
  const counts=[0,0];
  dayRange(end,28).forEach((date,index)=>{
    const session=history[date];
    if(!session?.completado) return;
    const window=index<14?0:1;
    let hasStrength=false;
    (session.ejerciciosRealizados||[]).forEach(exercise=>{
      if(exercise.finisher || typeof exercise.ej!=='string' || !exercise.ej.trim()) return;
      (exercise.sets||[]).forEach(set=>{
        if(!set || (set.tipo && set.tipo!=='reps') || !(Number(set.r)>0) || !isNumber(Number(set.p)) || Number(set.p)<0) return;
        hasStrength=true;
        if(Number(set.p)===0) return;
        const name=exercise.ej.trim(), reps=Number(set.r);
        const key=JSON.stringify([name.toLocaleLowerCase('es'),reps]);
        if(!weeks[window].has(key)||weeks[window].get(key).kg<Number(set.p))
          weeks[window].set(key,{name,reps,kg:Number(set.p)});
      });
    });
    if(hasStrength) counts[window]++;
  });
  const byExercise=new Map();
  weeks[1].forEach((current,key)=>{
    const old=weeks[0].get(key);
    if(!old) return;
    const pair={...current,previous:old.kg};
    const selected=byExercise.get(current.name.toLocaleLowerCase('es'));
    if(!selected||pair.kg>selected.kg) byExercise.set(current.name.toLocaleLowerCase('es'),pair);
  });
  return {sessions:counts[1],pairs:[...byExercise.values()]};
}

function recommendation({energy,target,adherence,steps,recovery,weight,today}){
  const cautious = !recovery || recovery.level!=='good' || recovery.lumbar!=='clear';
  const activity = steps.count<5 ? 'Reúne cinco días con pasos antes de fijar un incremento.'
    : cautious ? 'Mantén tu actividad habitual tolerada y revisa la recuperación antes de subir los pasos.'
    : steps.value>=profile.steps ? 'Mantén el promedio de pasos si resulta sostenible.'
    : 'Prueba una media de '+Math.min(profile.steps,Math.round((steps.value+500)/100)*100).toLocaleString('es-ES')+' pasos la próxima semana.';
  let proposed=null, calories='Mantén el objetivo durante la calibración.';
  if(energy.expenditure!=null){
    calories='Mantén el objetivo y revisa la tendencia en el próximo control.';
    if(target.effective && daysBetween(target.effective,today)<14) calories='Mantén el último objetivo durante 14 días antes de reconsiderarlo.';
    else if(weight!=null && weight<=profile.goalKg) calories='Objetivo de peso alcanzado en tendencia. Revisa el plan de mantenimiento.';
    else if(cautious) calories='Mantén el objetivo y prioriza la recuperación antes de cambiar calorías.';
    else if(adherence.logged<6||adherence.kcal<5) calories='Prioriza el registro completo y la constancia antes de cambiar el objetivo.';
    else if(energy.weeklyKg>-.2 && energy.expenditure-target.kcal<250 && target.kcal-100>=1800)
      proposed=target.kcal-100;
    else if(energy.weeklyKg<-.65 && target.kcal+100<=2800)
      proposed=target.kcal+100;
    if(proposed!==null) calories='Propuesta: '+proposed.toLocaleString('es-ES')+' kcal al día. Requiere tu confirmación.';
  }
  return {activity,calories,proposed};
}

const byId = id=>document.getElementById('bc-'+id);
const fmt = (value,digits=0)=>isNumber(value)?value.toLocaleString('es-ES',{maximumFractionDigits:digits}):'Sin datos';
const escapeHtml = value=>String(value).replace(/[&<>"']/g,character=>({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
})[character]);
const dashboardActive = ()=>document.getElementById('s-nut')?.classList.contains('active');
let owner=null, unsubscribe=null, entries={}, targets={}, loaded=false, writing=false;
let selected=null, dirty=false, revision=null, chart=null;
let proposal=null;

function status(message){
  byId('status').textContent=message;
}

async function saveProfile(event){
  event.preventDefault();
  if(!owner||owner!==fbUser?.uid||!loaded||writing||profile) return;
  const values=Object.fromEntries(PROFILE_KEYS.map(key=>[key,Number(byId('profile-'+key).value)]));
  if(!validProfile(values)){status('Revisa los rangos del perfil y el objetivo de peso.');return;}
  const uid=owner, ref=fbDb.collection(FB_COL_V2).doc(uid);
  writing=true; refresh(); status('Guardando perfil…');
  try{
    const saved=await fbDb.runTransaction(async tx=>{
      const snapshot=await tx.get(ref);
      if(owner!==uid||fbUser?.uid!==uid) throw new Error('session');
      const existing=snapshot.data()?.bodyCompositionV1?.profile;
      if(validProfile(existing)) return existing;
      tx.set(ref,{bodyCompositionV1:{profile:values}},{merge:true});
      return values;
    });
    if(owner!==uid) return;
    profile=saved;
    status('Perfil guardado en Firebase.');
  }catch(error){
    if(owner===uid) status('No se pudo guardar el perfil. Los valores siguen en el formulario.');
  }finally{
    if(owner===uid){writing=false;refresh();}
  }
}

function selectedDate(){
  return selected || hoyLocal();
}

function connect(user){
  unsubscribe?.();
  unsubscribe=null;
  owner=user?.uid||null;
  entries={}; targets={}; profile=null; loaded=false; writing=false;
  selected=null; dirty=false; revision=null;
  PROFILE_KEYS.forEach(key=>{byId('profile-'+key).value='';});
  loadForm();
  if(!owner){refresh();return;}
  const uid=owner;
  status('Consultando tu registro en Firebase…');
  unsubscribe=fbDb.collection(FB_COL_V2).doc(uid).onSnapshot(snapshot=>{
    if(uid!==owner) return;
    const data=snapshot.data()?.bodyCompositionV1;
    profile=validProfile(data?.profile)?data.profile:null;
    entries=data?.days||{};
    targets=data?.targets||{};
    const firstLoad=!loaded;
    loaded=!snapshot.metadata.fromCache || loaded;
    if(!dirty&&!writing) loadForm();
    if(firstLoad) status(loaded?'':'Esperando conexión para confirmar tus registros.');
    refresh();
  },()=>{
    if(uid!==owner) return;
    loaded=false;
    status('Firebase no permite leer el registro en esta sesión.');
    refresh();
  });
}

function loadForm(){
  const date=selectedDate(), day=entries[date]||{};
  byId('date').max=hoyLocal();
  byId('date').value=date;
  DAY_FIELDS.forEach(key=>{byId(key).value=day[key]??'';});
  byId('complete').checked=day.complete===true;
  revision=day.updatedAt??null;
  dirty=false;
}

function selectDate(value){
  if(!validDate(value)||value>hoyLocal()){
    byId('date').value=selectedDate();
    status('Elige una fecha válida hasta hoy.');
    return;
  }
  if(dirty&&!window.confirm('Hay cambios sin guardar. ¿Quieres cambiar de fecha?')){
    byId('date').value=selectedDate();return;
  }
  selected=value===hoyLocal()?null:value;
  loadForm();
  status('');
  refresh();
}

function useFoodLog(){
  const food=getResumenNutricionFecha(selectedDate());
  if(!food.tieneDatos){status('No hay alimentos ni extras registrados para esta fecha.');return;}
  const items=[...food.extras,...food.comidas.flatMap(meal=>meal.items)];
  ['kcal','p','fat','carbs'].forEach((key,i)=>{
    const field=['kcal','p','g','c'][i], value=food[field];
    const known=items.every(item=>isNumber(item?.[field]));
    byId(key).value=known&&isNumber(value)?Number(value.toFixed(1)):'';
  });
  byId('complete').checked=false;
  dirty=true;
  status('Totales copiados. Marca el día completo solo si incluyen toda la ingesta.');
}

async function saveDay(event){
  event.preventDefault();
  if(!owner||owner!==fbUser?.uid||!loaded||writing) return;
  const date=byId('date').value, uid=owner, expected=revision;
  if(date!==selectedDate()||!validDate(date)||date>hoyLocal()){
    status('Vuelve a seleccionar la fecha antes de guardar.');return;
  }
  const record={};
  for(const key of DAY_FIELDS){
    const raw=String(byId(key).value).trim(), n=raw===''?null:Number(raw);
    if(n!==null&&(!isNumber(n)||n<fieldLimits[key][0]||n>fieldLimits[key][1])){
      status('Revisa el valor de '+byId(key).labels[0].textContent+'.');return;
    }
    record[key]=n;
  }
  record.complete=byId('complete').checked;
  if(record.complete&&record.kcal===null){status('Para cerrar la ingesta, introduce las calorías del día.');return;}
  if(!entries[date]&&DAY_FIELDS.every(key=>record[key]===null)){status('Introduce al menos una medición o un total.');return;}
  const ref=fbDb.collection(FB_COL_V2).doc(uid);
  writing=true; refresh(); status('Guardando…');
  try{
    await fbDb.runTransaction(async tx=>{
      const snapshot=await tx.get(ref);
      if(uid!==owner||uid!==fbUser?.uid) throw new Error('session');
      const existing=snapshot.data()?.bodyCompositionV1?.days?.[date];
      if((existing?.updatedAt??null)!==expected) throw new Error('conflict');
      record.updatedAt=Math.max(Date.now(),(existing?.updatedAt||0)+1);
      tx.set(ref,{bodyCompositionV1:{days:{[date]:record}}},{merge:true});
    });
    if(uid!==owner) return;
    entries={...entries,[date]:record};
    loadForm();
    status('Registro guardado en Firebase.');
  }catch(error){
    if(uid===owner) status(error.message==='conflict'
      ?'Otro dispositivo cambió este día. Usa «Ver registro guardado» para cargar la revisión antes de editarla.'
      :'No se pudo guardar. Los valores siguen en el formulario para reintentar.');
  }finally{
    if(uid===owner){writing=false;refresh();}
  }
}

async function confirmCalories(){
  if(!owner||owner!==fbUser?.uid||!loaded||writing||!proposal||selectedDate()!==hoyLocal()) return;
  const uid=owner, today=hoyLocal(), request=proposal;
  const ref=fbDb.collection(FB_COL_V2).doc(uid);
  writing=true;refresh();status('Confirmando objetivo…');
  try{
    const next=await fbDb.runTransaction(async tx=>{
      const snapshot=await tx.get(ref);
      if(uid!==owner||uid!==fbUser?.uid||today!==hoyLocal()) throw new Error('session');
      const current=calorieTarget(snapshot.data()?.bodyCompositionV1?.targets||{},today);
      if(current.kcal!==request.current.kcal||current.effective!==request.current.effective) throw new Error('conflict');
      const value={kcal:request.kcal,updatedAt:Date.now()};
      tx.set(ref,{bodyCompositionV1:{targets:{[today]:value}}},{merge:true});
      return value;
    });
    if(uid!==owner) return;
    targets={...targets,[today]:next};
    status('Nuevo objetivo confirmado: '+fmt(next.kcal)+' kcal/día.');
  }catch(error){
    if(uid===owner) status(error.message==='conflict'
      ?'El objetivo cambió en otro dispositivo. Revisa la propuesta actual.'
      :'No se pudo confirmar el objetivo. Inténtalo cuando haya conexión.');
  }finally{
    if(uid===owner){writing=false;refresh();}
  }
}

function tiles(items){
  return items.map(([title,value])=>'<div><dt>'+escapeHtml(title)+'</dt><dd>'+escapeHtml(value)+'</dd></div>').join('');
}

function drawChart(weights,date){
  if(typeof Chart==='undefined'){
    byId('chart-empty').textContent='La gráfica no está disponible. Puedes consultar las medias de peso arriba.';
    return;
  }
  const dates=dayRange(date,90), first=dates.findIndex(day=>isNumber(weights[day]));
  const labels=first>=0?dates.slice(first):[];
  byId('chart-empty').textContent='Aún no hay pesadas para la gráfica.';
  byId('chart-empty').hidden=labels.length>0;
  byId('chart-box').hidden=!labels.length;
  if(chart){chart.destroy();chart=null;}
  if(!labels.length) return;
  const fit=getComputedStyle(byId('panel'));
  chart=new Chart(byId('chart'),{type:'line',data:{labels,datasets:[
    {label:'Pesadas',data:labels.map(day=>weights[day]??null),borderColor:fit.getPropertyValue('--text2').trim(),pointRadius:2,showLine:false},
    {label:'Media 7 días',data:labels.map(day=>movingWeight(weights,day,7).value),borderColor:fit.getPropertyValue('--blue').trim(),pointRadius:0,borderWidth:2},
    {label:'Peso objetivo',data:labels.map(()=>profile.goalKg),borderColor:fit.getPropertyValue('--green').trim(),pointRadius:0,borderDash:[4,4],borderWidth:1}
  ]},options:{responsive:true,maintainAspectRatio:false,animation:false,interaction:{mode:'nearest',intersect:false},
    scales:{x:{ticks:{color:fit.getPropertyValue('--text2').trim(),maxTicksLimit:5,callback(value){return labels[value]?.slice(5);}}},y:{ticks:{color:fit.getPropertyValue('--text2').trim()}}},
    plugins:{legend:{labels:{color:fit.getPropertyValue('--text2').trim()}}}}});
}

function refresh(){
  if(!dashboardActive()) return;
  try{render();}catch(error){console.warn('Boyle Body Composition: error de vista',error);status('No se pudo actualizar el panel.');}
}

function render(){
  byId('setup').hidden=!!profile;
  byId('dashboard').hidden=!profile;
  byId('profile-save').disabled=!owner||!loaded||writing;
  if(!profile) return;
  const date=selectedDate(), today=hoyLocal(), day=entries[date]||{};
  if(!dirty&&!writing&&byId('date').value!==date) loadForm();
  const end=date>=today?shiftDate(today,-1):date;
  const weights=weightSeries(entries,pesoEntradas());
  const [w7,w14,w28]=[7,14,28].map(length=>movingWeight(weights,date,length));
  const target=calorieTarget(targets,date);
  const todayTarget=calorieTarget(targets,today);
  const device=ST.garminHist||{}, sensor=device[date]||{};
  const activity=recupActividades(sensor,ST.historialFechas?.[date],date);
  const minutes=activity.map(item=>item.min).filter(value=>isNumber(value)&&value>0);
  const recovery=owner&&boyleOwner===owner?boyleRecovery(date):null;
  const adherence=nutritionAdherence(entries,targets,end);
  const energy=estimateEnergy(entries,weights,date,today);
  const trend=trainingTrend(ST.historialFechas||{},end);
  const advice=recommendation({energy,target,adherence,steps:stepTrend(device,end),recovery,weight:w7.value,today:date});
  const lastWaist=Object.keys(entries).filter(key=>key<=date && isNumber(entries[key]?.waist)).sort().at(-1);
  byId('waist-note').textContent=lastWaist?'Última cintura: '+fmt(entries[lastWaist].waist,1)+' cm · '+lastWaist:'Mide la cintura una vez por semana.';
  byId('indicators').innerHTML=tiles([
    ['Peso del día',isNumber(weights[date])?fmt(weights[date],1)+' kg · '+(isNumber(day.kg)?'manual':'integración'):'Sin datos'],
    ['Media de 7 días',w7.value==null?'Sin datos':fmt(w7.value,2)+' kg · '+w7.count+' pesadas'],
    ['Media de 14 días',w14.value==null?'Sin datos':fmt(w14.value,2)+' kg · '+w14.count+' pesadas'],
    ['Media de 28 días',w28.value==null?'Sin datos':fmt(w28.value,2)+' kg · '+w28.count+' pesadas'],
    ['Pasos del día',fmt(isNumber(sensor.pasos)&&sensor.pasos>=0?sensor.pasos:null)],
    ['Actividad registrada',minutes.length?fmt(minutes.reduce((a,b)=>a+b,0))+' min':'Sin duración disponible']
  ]);
  byId('targets').innerHTML=tiles([['Calorías',fmt(target.kcal)+' kcal'],['Proteínas',target.p+' g'],['Grasas',target.fat+' g'],['Carbohidratos',target.carbs+' g']]);
  byId('milestones').innerHTML=[.3,.65,1].map(fraction=>Math.round((profile.startKg-(profile.startKg-profile.goalKg)*fraction)*2)/2)
    .filter((kg,i,all)=>kg>profile.goalKg && kg<profile.startKg && all.indexOf(kg)===i)
    .concat(profile.goalKg).map(kg=>'<span>'
    +fmt(kg,1)+' kg'+(w7.value!=null&&w7.value<=kg?' ✓':'')+'</span>').join('');
  const fitDay=r2Files.fit?.dias?.[date],garDay=r2Files.gar?.dias?.[date]
  const incomplete=date===today||!fitDay||!garDay||r2Files.fit?.error||r2Files.gar?.error
  const kcal=n=>isNumber(n)?Math.round(n)+' kcal':'Sin datos'
  const intake=completeIntake(day)?day.kcal:null
  const deficit=isNumber(energy.expenditure)&&intake!=null?energy.expenditure-intake:null
  const series=[['Fitbit · gasto diario estimado',fitDay?.calorias_dia],['Boyle · gasto adaptativo estimado',energy.expenditure],['Ingesta'+(intake==null?' incompleta':''),day.kcal]]
  const max=Math.max(1,...series.map(([,n])=>n).filter(isNumber))
  byId('balance').innerHTML='<h3>Balance energético</h3>'+(incomplete?'<p>Datos parciales · día abierto o fuente incompleta.</p>':'')+series.map(([label,n])=>
    '<p>'+label+' · '+kcal(n)+'</p>'+(isNumber(n)?'<progress style="width:100%" value="'+n+'" max="'+max+'"></progress>':'')).join('')+
    '<p>Déficit estimado · '+kcal(deficit)+'<br>Activas del día ('+(fitDay?.calorias_activas!=null?'Fitbit':'Garmin')+') · '+kcal(fitDay?.calorias_activas??garDay?.calorias_activas)+'</p>'+
    '<b>Entrenamientos'+(ActivityUI.data().pending.has(date)?' · provisional':'')+'</b>'+
    (activity.map(a=>'<p>'+escapeHtml(a.fuente)+' · '+escapeHtml(ActivityManager.sports[a.cat]||a.cat)+' · '+kcal(a.cal)+'</p>').join('')||'<p>Sin registros</p>')+
    '<p>Las sesiones no se suman al gasto diario ni al objetivo de ingesta.</p>'
  byId('energy').textContent=energy.expenditure==null?'En calibración':fmt(Math.round(energy.expenditure/50)*50)+' kcal/día estimadas';
  byId('calibration').textContent=energy.expenditure==null
    ?energy.reason+' En los últimos 21 días cerrados: '+energy.coverage.food+' ingestas completas y '+energy.coverage.weight+' pesadas.'
    :energy.length+' días con ingesta completa y '+energy.observations+' pesadas · tendencia '
      +(energy.weeklyKg>0?'+':'')+fmt(energy.weeklyKg,2)+' kg/semana.';
  byId('adherence').innerHTML=tiles([
    ['Ingesta completa',adherence.logged+'/7 días'],
    ['Calorías en objetivo',adherence.logged?adherence.kcal+'/'+adherence.logged+' días · margen ±10 %':'Sin datos'],
    ['Proteína en objetivo',adherence.proteinKnown?adherence.protein+'/'+adherence.proteinKnown+' días':'Sin datos'],
    ['Sesiones de fuerza',trend.sessions+' en 14 días · objetivo '+profile.strength+'/semana']
  ]);
  byId('strength').innerHTML=trend.pairs.length?'<ul>'+trend.pairs.map(pair=>'<li>'+escapeHtml(pair.name)+' · '
    +pair.reps+' reps · '+fmt(pair.previous,1)+' → '+fmt(pair.kg,1)+' kg</li>').join('')+'</ul>'
    :'<p>Sin marcas comparables a las mismas repeticiones en dos periodos de 14 días.</p>';
  byId('recovery').textContent=recovery
    ?recovery.label+' · '+({clear:'lumbar sin limitación declarada',caution:'precaución lumbar',limited:'limitación lumbar',unknown:'sin valoración lumbar'}[recovery.lumbar])
    :'Sin datos de Recovery';
  byId('calorie-advice').textContent=advice.calories;
  byId('activity-advice').textContent=advice.activity;
  byId('recovery-advice').textContent=recovery&&recovery.level==='good'&&recovery.lumbar==='clear'
    ?'Sigue los ajustes de fuerza y cardio de Boyle Recovery.'
    :'Consulta Boyle Recovery para ajustar la sesión a tus datos y sensaciones.';
  proposal=date===today&&advice.proposed!==null?{kcal:advice.proposed,current:target}:null;
  byId('confirm').hidden=!proposal;
  byId('confirm').disabled=writing||!loaded;
  if(proposal) byId('confirm').textContent='Confirmar '+fmt(proposal.kcal)+' kcal/día';
  for(const key of ['save','date','today','food','discard',...DAY_FIELDS,'complete']){
    byId(key).disabled=writing || (key==='save'&&(!loaded||!owner));
  }
  [['k',todayTarget.kcal,''],['p',todayTarget.p,' g'],['h',todayTarget.carbs,' g'],['g',todayTarget.fat,' g']]
    .forEach(([key,value,unit])=>{document.getElementById('n-'+key+'obj').textContent='/ '+value+unit;});
  drawChart(weights,date);
}

document.addEventListener('DOMContentLoaded',()=>{
  byId('profile-form').addEventListener('submit',saveProfile);
  byId('date').addEventListener('change',event=>selectDate(event.target.value));
  byId('today').addEventListener('click',()=>selectDate(hoyLocal()));
  byId('entry').addEventListener('input',()=>{dirty=true;});
  byId('entry').addEventListener('submit',saveDay);
  byId('food').addEventListener('click',useFoodLog);
  byId('discard').addEventListener('click',()=>{loadForm();status('Mostrando el registro guardado.');refresh();});
  byId('confirm').addEventListener('click',confirmCalories);
  if(!owner) loadForm();
  refresh();
});

window.BoyleBody={connect,refresh,target:date=>profile?calorieTarget(targets,date):null};

})();
