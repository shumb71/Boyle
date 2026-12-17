// Vista de datos ya validados. Sin escrituras ni nuevas consultas por renderizado.
const SyncPanel=(()=>{
 const clock=t=>new Date(t).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
 const dayLabel=d=>d.split('-').reverse().join('/');
 const labels={válido:'Verificado',ausente:'Pendiente',antiguo:'Antiguo',parcial:'Parcial',incompleto:'Incompleto',inválido:'Inválido','sin verificar':'Sin verificar'};
 const metrics=[['sueno_total_min','Sueño'],['hrv','VFC'],['fc_reposo','Pulso'],['pasos','Pasos']];
 function describe({files,errors,read,online,p,now,today,fresh}){
   const rows=['gar','fit'].map(key=>{
     const file=files[key],stamp=file?.actualizado;
     const age=fresh(stamp,now);
     let state=!online?'Sin conexión':errors[key]||file?.error?'Sin verificar':!file?'Pendiente':age.label;
     const tone=!online||errors[key]||file?.error?'red':!file?'orange':age.tone;
     return {name:key==='gar'?'Garmin':'Fitbit',state,tone,
       detail:[errors[key]||'',file?'Archivo · '+new Date(stamp).toLocaleString('es-ES'):'Sin archivo',
         read[key]?'Lectura correcta · '+new Date(read[key]).toLocaleString('es-ES'):'Sin lectura confirmada'].filter(Boolean).join(' · ')};
   });
   const fields=metrics.map(([k,name])=>{
     const m=p.d.fields[k],time=Date.parse(m.stamp);
     const state=!online&&p.date===today&&m.status==='válido'?'Sin verificar':labels[m.status]||'Sin verificar';
     return {name,state,tone:state==='Verificado'?'green':'orange',
       detail:Number.isFinite(time)?new Date(time).toLocaleString('es-ES'):'Sin hora de sincronización'};
   });
   const acts=files.gar?.dias?.[p.date]?.actividades;
   const gar=!online||errors.gar||files.gar?.error||p.d.garOld?'Sin verificar':!Array.isArray(acts)?'Sin datos':acts.length===0?'Sin actividades registradas':acts.length===1?'1 actividad registrada':acts.length+' actividades registradas';
   return {rows,fields,gar,date:p.date===today?'Hoy':dayLabel(p.date),confidence:p.confidence};
 }
 const escape=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
 function badge(item){
   return '<span class="sp-badge" data-tone="'+item.tone+'">'+escape(item.state)+'</span>';
 }
 function compact(model){
   const {rows,fields,confidence,gar}=model;
   if(rows.some(x=>x.tone==='red'))return {tone:'red',text:rows.some(x=>x.state==='Sin conexión')?'Sin conexión':'Error de sincronización'};
   if(model.history)return {tone:'orange',text:'Revisar historial'};
   if(rows.some(x=>x.tone!=='green'))return {tone:'orange',text:rows.find(x=>x.tone!=='green').state.split(' · ')[0]};
   if(fields.some(x=>x.tone!=='green'))return {tone:'orange',text:'Datos pendientes de revisión'};
   if(gar==='Sin verificar'||confidence!=='Alta')return {tone:'orange',text:'Recovery · '+confidence};
   return {tone:'green',text:'Todo al día · '+fields.length+' de '+fields.length};
 }
 function fold(el,model){
   const panel=el.querySelector('.sp-fold'),state=el.querySelector('.sp-state');
   const {tone,text}=compact(model);
   state.textContent=text;state.dataset.tone=tone;
   const key=model.date+'|'+tone+'|'+text;
   if(panel.dataset.key!==key){
     panel.open=tone!=='green';
     panel.dataset.key=key;
   }
   el.dataset.alert=tone;
 }
 function render(el,model){
   const {rows,fields,date,confidence,gar}=model;
   el.querySelector('.sp-overview').innerHTML=(model.history?'<p class="sp-badge" data-tone="orange">'+escape(model.history)+'</p>':'')+rows.map(x=>'<div class="sp-source"><b>'+x.name+'</b>'+badge(x)+'</div>').join('')+
    '<div class="sp-source"><b>Recovery · '+date+'</b><span>Confianza · '+escape(confidence)+'</span></div>'+
    '<div class="sp-chips">'+fields.map(x=>badge({...x,state:x.name+' · '+x.state})).join('')+'</div>';
   el.querySelector('.sp-info').innerHTML=rows.map(x=>'<p><b>'+x.name+'</b><br>'+escape(x.detail)+'</p>').join('')+
    '<p><b>Garmin · '+date+'</b> · '+gar+'</p><b>Sincronización de métricas Fitbit · '+date+'</b>'+
    fields.map(x=>'<div class="sp-source"><span>'+x.name+'</span><span>'+escape(x.detail)+'</span></div>').join('')+
    '<p>La antigüedad de cada archivo se calcula desde su generación. Al día hasta 45 min, con retraso hasta 90 min y desactualizado después. Las mediciones corresponden al día seleccionado.</p>'+
    '<p>Actualizar consulta los archivos disponibles en Firestore. La sincronización del reloj o la pulsera se realiza por separado.</p>';
 }
 const read={};let busy=false,next=0;
 function paint(p){
   try{paintView(p)}catch{const el=document.getElementById('sync-panel-090');if(el)el.hidden=true}
 }
 function paintView(p){
   const el=document.getElementById('sync-panel-090');
   if(!el)return;
   el.hidden=!boyleOwner;if(el.hidden)return;
   const now=Date.now(),online=navigator.onLine;
   const button=el.querySelector('button');
   button.disabled=busy||!online||!_fbLoadReady||!next;
   button.textContent=busy?'Consultando…':'Actualizar ahora';
   el.querySelector('.sp-note').textContent=!online?'Sin conexión · se reintentará al volver':busy?'Consultando Firestore…':
     !next||!_fbLoadReady?'Esperando conexión…':next<=now?'Consulta pendiente':'Próxima consulta · '+clock(next)+' si la app sigue visible';
   const model=describe({files:r2Files,errors:r2Errors,read,online,p:p||boyleRecovery(boyleActiveRecoveryDate()),now,today:hoyLocal(),fresh:healthFreshness});
   model.history=window.boyleHistoryNotice;
   fold(el,model);render(el,model);
 }
 function refreshView(){
   if(document.hidden||!boyleOwner)return;
   paint();
 }
 function reset(){delete read.fit;delete read.gar}
 function checked(key){read[key]=Date.now()}
 function schedule(time,working){next=time;busy=working;refreshView()}
 return {compact,fold,describe,render,paint,refreshView,reset,checked,schedule};
})();
if(typeof module!=='undefined')module.exports=SyncPanel;
