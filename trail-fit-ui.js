/* Trail Analytics visual beta: complete laps vs fixed segment, no clinical score. */
const TrailFitTrend=(()=>{
 const finite=x=>Number.isFinite(x);
 const median=xs=>{const a=xs.filter(finite).sort((a,b)=>a-b);return a.length?(a[Math.floor((a.length-1)/2)]+a[Math.ceil((a.length-1)/2)])/2:null;};
 const mean=xs=>{const a=xs.filter(finite);return a.length?a.reduce((s,x)=>s+x,0)/a.length:null;};
 const covered=(xs,n)=>xs.filter(finite).length>=Math.ceil(n*.8)?median(xs):null;
 const deviation=xs=>{const m=median(xs);return m===null?null:median(xs.map(x=>Math.abs(x-m)))*1.4826;};
 function summary(activity,segment){
  const reps=Array.isArray(segment?.reps)?segment.reps:[];
  const laps=activity?.details_version===2&&Array.isArray(activity.full_laps)?activity.full_laps:[];
  const times=reps.map(r=>r.time_s), joined=reps.map(r=>laps.find(l=>l.lap===r.lap));
  const durations=joined.map(l=>l?.seconds);
  const duration=durations.every(finite)&&durations.length?median(durations):null;
  const uniform=finite(duration)&&durations.every(t=>Math.abs(t-duration)<=2);
  return {date:activity.date,type:activity.type,segment:segment.segment_id,meters:segment.segment_m,
          n:reps.length,duration,uniform,
          time:covered(times,reps.length),hr:covered(reps.map(r=>r.hr),reps.length),
          power:covered(reps.map(r=>r.power),reps.length)};
 }
 function compatible(a,b){
  return a.segment===b.segment&&a.type===b.type&&a.n>=2&&a.n===b.n&&
   finite(a.meters)&&finite(b.meters)&&Math.abs(a.meters-b.meters)<.2&&a.uniform&&b.uniform&&Math.abs(a.duration-b.duration)<=2;
 }
 function evaluate(sessions,target){
  const compatibleRows=sessions.filter(x=>x.date<=target.date&&compatible(x,target)&&[x.time,x.hr,x.power].every(finite));
  const byDay=new Map();for(const x of compatibleRows)byDay.set(x.date,(byDay.get(x.date)||0)+1);
  const eligible=compatibleRows.filter(x=>byDay.get(x.date)===1).sort((a,b)=>a.date.localeCompare(b.date));
  const n=eligible.length;
  if(!eligible.includes(target))return {tone:'neutral',label:'Datos aún no comparables',why:'Hace falta el mismo tramo, tipo de sesión, número/duración de repeticiones y datos de esfuerzo; no elegimos automáticamente entre dos sesiones del mismo día.',n};
  if(n<5)return {tone:'neutral',label:n===1?'Referencia inicial':'Construyendo referencia',why:n+' de 5 sesiones comparables mínimas: 3 de referencia y 2 para confirmar un cambio. No se asigna un veredicto con una sola salida.',n};
  const base=eligible.slice(0,-2).slice(-5),recent=eligible.slice(-2);
  const stats={};for(const [k,floor] of [['time',1],['hr',3],['power',10]]){
   const values=base.map(x=>x[k]);stats[k]={mid:median(values),margin:Math.max(floor,deviation(values)||0)};
  }
  const both=fn=>recent.every(fn);
  const faster=x=>x.time<stats.time.mid-stats.time.margin;
  const slower=x=>x.time>stats.time.mid+stats.time.margin;
  const similar=x=>Math.abs(x.time-stats.time.mid)<=stats.time.margin;
  const noMore=x=>x.hr<=stats.hr.mid+stats.hr.margin&&x.power<=stats.power.mid+stats.power.margin;
  const noLess=x=>x.hr>=stats.hr.mid-stats.hr.margin&&x.power>=stats.power.mid-stats.power.margin;
  const lowerHR=x=>x.hr<stats.hr.mid-stats.hr.margin;
  let tone='neutral',label='Sin cambio concluyente',why='Los dos últimos días no muestran un cambio consistente fuera de tu variabilidad inicial.';
  if(both(x=>faster(x)&&noMore(x))){tone='good';label='Posible mejora';why='Dos días más rápidos en el mismo tramo sin aumento claro de potencia o FC.';}
  else if(both(x=>similar(x)&&lowerHR(x)&&x.power<=stats.power.mid+stats.power.margin)){tone='good';label='Posible mejora de eficiencia';why='Dos días a tiempo parecido con menor FC y sin más potencia estimada.';}
  else if(both(faster)){tone='care';label='Más rápido, esfuerzo distinto';why='El tiempo mejora, pero el esfuerzo no se mantiene comparable. No demuestra una mejora fisiológica.';}
  else if(both(x=>slower(x)&&noLess(x))){tone='care';label='Tendencia a revisar';why='Dos sesiones más lentas sin una reducción clara de esfuerzo; revisa el contexto antes de interpretarlo.';}
  return {tone,label,why,n,base:base.length,stats,delta:target.time-stats.time.mid};
 }
 return {median,mean,summary,compatible,evaluate};
})();
const TrailFitUI = (() => {
 let seq=0, owner=null;
 const root=()=>document.getElementById('trail-fit-output');
 const el=(tag,text,klass)=>{const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(klass)a.className=klass;return a;};
 const num=(v,u='')=>Number.isFinite(v)?v.toLocaleString('es-ES',{maximumFractionDigits:1})+u:'—';
 const dateText=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d.slice(8,10)+'/'+d.slice(5,7)+'/'+d.slice(0,4):'Fecha no disponible';
 const palette={distance:'#65c8a9',time:'#68b6f2',power:'#b19af8',hr:'#f49bab',cadence:'#f3c879',recovery:'#65c8a9'};
 const style=`
.trailviz{font:inherit;line-height:1.45;text-align:left;overflow-wrap:anywhere;--tv-muted:var(--text2,#a8aec0);--tv-bg:var(--bg3,#253044);--tv-border:var(--border,#465063)}
.trailviz h3{margin:18px 0 7px;font-size:19px;color:var(--text,#edf2f7)}
.trailviz p{margin:7px 0}.trailviz small,.tv-muted{color:var(--tv-muted)}
.tv-label{font-size:11px;letter-spacing:.08em;text-transform:uppercase;font-weight:700;color:var(--tv-muted)}
.tv-box{border:1px solid var(--tv-border);border-radius:13px;padding:13px;margin:12px 0;overflow:hidden}
.tv-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0}
.tv-metric{background:var(--tv-bg);padding:10px;border-radius:10px;min-width:0}
.tv-metric strong{display:block;font-size:clamp(20px,5vw,25px);line-height:1.25;color:var(--text,#e6edf6)}
.tv-choice{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0}
.tv-choice button,.tv-select{background:var(--tv-bg);color:var(--text,#e6edf6);border:1px solid var(--tv-border);border-radius:9px;padding:7px 10px;font:inherit;font-size:13px}
.tv-choice button[aria-pressed=true]{border:2px solid #65c8a9;font-weight:700}
.tv-select{width:100%;margin:6px 0 10px}.tv-track{display:block;height:13px;border-radius:6px;background:var(--tv-bg);overflow:hidden}
.tv-bar{height:100%;display:block;border-radius:6px;min-width:0}
.tv-li{display:grid;width:100%;grid-template-columns:24px minmax(0,1fr) 83px;align-items:center;gap:8px;margin:7px 0;padding:4px 2px;background:transparent;color:inherit;border:0;text-align:left;font:inherit;cursor:pointer}
.tv-li:focus-visible,.tv-li[aria-pressed=true]{outline:1px solid #68b6f2;border-radius:6px}.tv-li b{text-align:right;font-size:13px;font-variant-numeric:tabular-nums}
.tv-verdict{border-left:4px solid #8e9bad;padding:10px 11px;background:var(--tv-bg);border-radius:8px;margin:10px 0}
.tv-verdict.good{border-color:#65c8a9}.tv-verdict.care{border-color:#f3c879}.tv-verdict strong{display:block;font-size:19px}
.tv-chart{width:100%;height:auto;display:block;overflow:visible;margin-top:8px}
.tv-history{display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:8px 0;border-bottom:1px solid var(--tv-border)}
.tv-history span:last-child{text-align:right;font-weight:600}
@media(min-width:620px){.tv-grid{grid-template-columns:repeat(3,minmax(0,1fr));}}
`;
 function ensureStyle(){if(!document.getElementById('trailviz-style')){const s=el('style',style);s.id='trailviz-style';document.head.append(s);}}
 function clear(){seq++;owner=null;root()?.replaceChildren();}
 function metric(label,value){const d=el('div',undefined,'tv-metric');d.append(el('span',label,'tv-label'),el('strong',value));return d;}
 function options(items,label){const d=el('select',undefined,'tv-select');d.setAttribute('aria-label',label);for(const [id,title] of items){const a=el('option',title);a.value=id;d.append(a);}return d;}
 function choice(items,selected,cb){const c=el('div',undefined,'tv-choice');for(const [key,label] of items){const b=el('button',label);b.type='button';b.setAttribute('aria-pressed',String(key===selected));b.onclick=()=>{for(const sibling of c.children)sibling.setAttribute('aria-pressed','false');b.setAttribute('aria-pressed','true');cb(key);};c.append(b);}return c;}
 function bars(rows,metricKey,unit,color,detail,selectIndex=0){
  const list=el('div');let selected=selectIndex;
  const max=Math.max(1,...rows.map(r=>Number.isFinite(r[metricKey])?Math.abs(r[metricKey]):0));
  const buttons=[];
  rows.forEach((r,i)=>{
   const b=el('button',undefined,'tv-li');b.type='button';b.setAttribute('aria-pressed',String(i===selected));b.setAttribute('aria-label','Serie '+(i+1)+': '+num(r[metricKey],unit));
   const track=el('span',undefined,'tv-track'),bar=el('span',undefined,'tv-bar');
   const v=r[metricKey];bar.style.width=Number.isFinite(v)?(Math.abs(v)/max*100)+'%':'0';bar.style.background=color;
   if(Number.isFinite(v)&&v<0)bar.style.background='#f3c879';
   track.append(bar);b.append(el('span',String(i+1)),track,el('b',num(v,unit)));
   b.onclick=()=>{selected=i;buttons.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));detail(i);};
   buttons.push(b);list.append(b);
  });
  return list;
 }
 function lineChart(values,label,unit,color){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 320 158');svg.setAttribute('role','img');svg.setAttribute('aria-label',label+': '+values.map(v=>dateText(v.date)+' '+num(v.v,unit)).join('; '));svg.classList.add('tv-chart');
  const sn=(tag,attrs,text)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(text!==undefined)n.textContent=text;svg.append(n);return n;};
  const vs=values.filter(x=>Number.isFinite(x.v));if(!vs.length)return el('p','Sin datos para esta métrica.');
  const lo=Math.min(...vs.map(x=>x.v)),hi=Math.max(...vs.map(x=>x.v)),pad=Math.max(1,(hi-lo)*.15);
  const y=v=>120-(v-(lo-pad))/(hi-lo+2*pad)*90;
  const x=i=>vs.length===1?160:38+i*252/(vs.length-1);
  for(const z of [lo,hi].filter((v,i,a)=>i===0||v!==a[0])){sn('line',{x1:38,y1:y(z),x2:290,y2:y(z),stroke:'currentColor',opacity:.18});sn('text',{x:2,y:y(z)+3,fill:'currentColor','font-size':10,opacity:.8},num(z));}
  if(vs.length>1)sn('polyline',{points:vs.map((v,i)=>x(i)+','+y(v.v)).join(' '),fill:'none',stroke:color,'stroke-width':3,'stroke-linecap':'round','stroke-linejoin':'round'});
  vs.forEach((v,i)=>{sn('circle',{cx:x(i),cy:y(v.v),r:4.5,fill:color});if(vs.length<=6||i===0||i===vs.length-1)sn('text',{x:x(i),y:y(v.v)-9,'text-anchor':'middle',fill:'currentColor','font-size':10},num(v.v));});
  for(const i of [...new Set([0,Math.floor((vs.length-1)/2),vs.length-1])])sn('text',{x:x(i),y:146,'text-anchor':'middle',fill:'currentColor','font-size':10,opacity:.8},vs[i].date.slice(8,10)+'/'+vs[i].date.slice(5,7));
  return svg;
 }
 function fullView(activity,segment){
  const box=el('section',undefined,'tv-box');
  box.append(el('div','A · Trabajo completo','tv-label'),el('h3','Así ejecutaste cada serie'));
  const rows=activity.details_version===2&&Array.isArray(activity.full_laps)?activity.full_laps:[];
  if(!rows.length){box.append(el('p','Todavía no hay detalle de las vueltas completas en este informe. Se enriquecerá en la siguiente sincronización disponible; el tramo comparativo se conserva.'));return box;}
  const M=TrailFitTrend.mean;const grid=el('div',undefined,'tv-grid');
  grid.append(metric('Series registradas',String(activity.details_count||rows.length)),metric('Duración media',num(M(rows.map(r=>r.seconds)),' s')),metric('Distancia media',num(M(rows.map(r=>r.distance_m)),' m')));
  box.append(grid);
  if(activity.details_truncated)box.append(el('small','Mostrando las primeras 64 series.'));
  const bararea=el('div'),detail=el('div',undefined,'tv-box');let selected=0;
  const meta={distance_m:['Distancia',' m',palette.distance],power_w:['Potencia',' W',palette.power],hr_avg:['FC media',' lpm',palette.hr],cadence_spm:['Cadencia',' ppm',palette.cadence],hr_drop_60:['Descenso FC 60 s',' lpm',palette.recovery]};
  function details(i){
   selected=i;const r=rows[i],m=segment.reps.find(q=>q.lap===r.lap);detail.replaceChildren(el('strong','Serie '+(i+1)+' · '+num(r.seconds,' s')));
   const d=el('div',undefined,'tv-grid');
   d.append(metric('Distancia',num(r.distance_m,' m')),metric('Ascenso',num(r.ascent_m,' m')),metric('FC media / máx.',num(r.hr_avg)+' / '+num(r.hr_max)),metric('Potencia',num(r.power_w,' W')),metric('Cadencia',num(r.cadence_spm,' pasos/min')),metric('Recuperación',num(r.recovery_s,' s')));
   detail.append(d);
   if(Number.isFinite(r.hr_drop_60))detail.append(el('p','FC al acabar: '+num(r.hr_end,' lpm')+' · a los 60 s: '+num(r.hr_after_60,' lpm')+' · descenso '+num(r.hr_drop_60,' lpm')));
   else detail.append(el('small','Sin medición comparable a los 60 s de recuperación.'));
   if(m)detail.append(el('p','Tramo común dentro de esta serie: '+num(m.distance_m,' m')+' en '+num(m.time_s,' s')+'.'));
  }
  function draw(key){const [label,unit,color]=meta[key];bararea.replaceChildren(el('div',label+' · toca una barra para ver el detalle','tv-muted'),bars(rows,key,unit,color,details,selected));details(selected);}
  box.append(choice(Object.entries(meta).map(([k,v])=>[k,v[0]]),'distance_m',draw),bararea,detail);draw('distance_m');
  const k=Math.floor(rows.length/2);
  if(k>=2){
   const a=M(rows.slice(0,k).map(r=>r.distance_m)),b=M(rows.slice(rows.length-k).map(r=>r.distance_m));
   if(a!==null&&b!==null)box.append(el('small','Regularidad: primera mitad '+num(a,' m')+' frente a última mitad '+num(b,' m')+'. Distinta potencia o recuperación pueden explicarlo.'));
  }
  return box;
 }
 function segmentView(activity,segment){
  const box=el('section',undefined,'tv-box'),reps=segment.reps;
  box.append(el('div','B · Comparación a distancia fija','tv-label'),el('h3','El mismo tramo de '+num(segment.segment_m,' m')));
  box.append(el('p','No son 30 segundos: es el tiempo empleado en recorrer estos metros dentro de cada serie.'));
  const grid=el('div',undefined,'tv-grid');
  grid.append(metric('Tiempo medio',num(segment.mean_s,' s')),metric('FC media del tramo',num(segment.mean_hr,' lpm')),metric('Potencia del tramo',num(segment.mean_power,' W')));
  box.append(grid);
  const d=el('p',undefined,'tv-muted');const show=i=>{const r=reps[i];d.textContent='Pasada '+(i+1)+' · '+num(r.time_s,' s')+' · '+num(r.hr,' lpm')+' · '+num(r.power,' W');};
  box.append(bars(reps,'time_s',' s',palette.time,show),d);if(reps.length)show(0);
  box.append(el('small','GPS interpolado; menor tiempo significa mayor velocidad media en el mismo tramo.'));
  return box;
 }
 function evolutionView(activity,segment,sessions){
  const box=el('section',undefined,'tv-box');
  box.append(el('div','C · Evolución entre fechas','tv-label'),el('h3','¿Voy mejor o peor?'));
  const scored=sessions.map(x=>TrailFitTrend.summary(x.activity,x.segment));
  const target=scored[sessions.findIndex(x=>x.activity===activity&&x.segment===segment)];
  const result=TrailFitTrend.evaluate(scored,target);
  const status=el('div',undefined,'tv-verdict '+result.tone);status.append(el('strong',result.label),el('p',result.why));
  box.append(status);
  if(result.stats){const grid=el('div',undefined,'tv-grid');grid.append(metric('Tiempo de referencia',num(result.stats.time.mid,' s')),metric('Cambio actual',num(result.delta,' s')),metric('Margen propio (tiempo)',num(result.stats.time.margin,' s')));box.append(grid);}
  const area=el('div');const axes={time:['Tiempo del tramo',' s',palette.time],hr:['FC del tramo',' lpm',palette.hr],power:['Potencia del tramo',' W',palette.power]};
  function draw(k){
    const confirmed=scored.filter(s=>TrailFitTrend.compatible(s,target)&&s.date<=target.date);
    const same=confirmed.length?confirmed:scored.filter(s=>s.date<=target.date);
    const perDay=new Map();for(const s of same)perDay.set(s.date,(perDay.get(s.date)||0)+1);
    const values=same.filter(s=>perDay.get(s.date)===1).sort((a,b)=>a.date.localeCompare(b.date)).map(s=>({date:s.date,v:s[k]}));
    const [label,unit,color]=axes[k];area.replaceChildren(el('p',label),lineChart(values,label,unit,color));
    if(!confirmed.length)area.append(el('small','Historial descriptivo; todavía no está verificada la comparabilidad de las series completas.'));
    if(!values.length)area.append(el('p','Faltan datos de series completas para comparar este grupo.'));
    for(const v of values.slice(-7).reverse()){const row=el('div',undefined,'tv-history');row.append(el('span',dateText(v.date)),el('span',num(v.v,unit)));area.append(row);}
  }
  box.append(choice(Object.entries(axes).map(([k,v])=>[k,v[0]]),'time',draw),area);draw('time');
  const more=el('details');more.append(el('summary','Cómo se valora el resultado'),el('p','Solo sesiones con el mismo tramo, deporte, número de pasadas y duración de trabajo similar (±2 s). Se usa la mediana de 3–5 fechas anteriores; hacen falta dos fechas nuevas coherentes. El margen es la variabilidad robusta individual con mínimos técnicos provisionales: 1 s, 3 lpm y 10 W. No es un umbral científico o clínico validado. La FC en series cortas tiene retraso; potencia estimada y condiciones del terreno pueden cambiar. No decide la carga ni autoriza entrenar.'));
  box.append(more);return box;
 }
 function render(packet,demo=false){
  const box=root();if(!box)return;ensureStyle();box.replaceChildren();box.classList.add('trailviz');
  box.append(el('div',demo?'EJEMPLO FICTICIO — NO ES TU HISTORIAL':'Garmin · Análisis de Trail','tv-label'));
  if(!packet||packet.schema!==1||!packet.activities||Array.isArray(packet.activities)){box.append(el('p','No hay todavía datos válidos.'));return;}
  const items=Object.values(packet.activities).filter(a=>a&&typeof a.date==='string'&&Array.isArray(a.segments)).sort((a,b)=>a.date.localeCompare(b.date)||String(a.activity_id).localeCompare(String(b.activity_id)));
  const ids=[...new Set(items.flatMap(a=>a.segments).filter(s=>s&&/^C\d{4}$/.test(s.segment_id)&&Array.isArray(s.reps)&&s.reps.length).map(s=>s.segment_id))];
  if(!demo&&packet.updated_at&&Number.isFinite(Date.parse(packet.updated_at)))box.append(el('small','Última sincronización: '+new Date(packet.updated_at).toLocaleString('es-ES')));
  if(!ids.length){box.append(el('p','Todavía no hay un tramo repetido. No se inventan intervalos.'));return;}
  const pick=options(ids.map(id=>[id,'Cuesta '+Number(id.slice(1))]),'Tramo');box.append(pick);
  const dates=el('div'),results=el('div');box.append(dates,results);
  function showSegment(){
   const sessions=items.flatMap(activity=>activity.segments.filter(s=>s?.segment_id===pick.value&&Array.isArray(s.reps)&&s.reps.length).map(segment=>({activity,segment})));
   dates.replaceChildren();results.replaceChildren();if(!sessions.length)return;
   const dp=options(sessions.map((s,i)=>[String(i),dateText(s.activity.date)+' · '+s.segment.reps.length+' pasadas']),'Entrenamiento');
   dp.value=String(sessions.length-1);dates.append(dp);
   function draw(){const s=sessions[Number(dp.value)];if(!s)return;results.replaceChildren(fullView(s.activity,s.segment),segmentView(s.activity,s.segment),evolutionView(s.activity,s.segment,sessions));}
   dp.onchange=draw;draw();
  }
  pick.onchange=showSegment;showSegment();
 }
 async function open(){clear();const box=root();if(!box)return;const current=typeof boyleOwner==='string'?boyleOwner:null;
  if(!current){box.append(el('p','Inicia sesión para consultar tus datos privados.'));return;}
  const k=++seq;owner=current;box.append(el('p','Consultando informe privado…'));
  try{const data=await r21ReadSensor(current,'garmin_fit_report');if(k!==seq||owner!==boyleOwner)return;render(JSON.parse(data));}
  catch{if(k===seq&&owner===boyleOwner)box.replaceChildren(el('p','Informe FIT no disponible. Tus datos actuales siguen intactos.'));}
 }
 function sample(){const activities={};const times=[18.4,18.1,18.5,16.9,17.0];
  times.forEach((t,i)=>{const id='demo-'+i, date='2026-01-'+String(1+i*3).padStart(2,'0'), hr=140+(i<3?i:0), power=360+(i<3?i:0);const reps=[0,1,2,3].map((j)=>({lap:2+j*2,time_s:t+(j-1.5)*.2,distance_m:60,hr,power}));
   activities[id]={activity_id:id,date,type:'trail_running',details_version:2,details_count:4,full_laps:reps.map((r,j)=>({lap:r.lap,seconds:30,distance_m:100+j*2-i,ascent_m:5,hr_avg:hr,hr_max:hr+8,power_w:power,cadence_spm:155+j,recovery_s:90,hr_end:hr+5,hr_after_60:hr-15,hr_drop_60:20})),segments:[{segment_id:'C0001',segment_m:60,mean_s:t,mean_hr:hr,mean_power:power,reps}]};});
  return {schema:1,activities};}
 function demo(){clear();render(sample(),true);}
 return {open,clear,demo,render,sample};
})();
if(typeof module!=='undefined')module.exports=TrailFitTrend;
