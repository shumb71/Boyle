// V095. Solo consulta Recovery. No escribe en el programa ni en el historial de fuerza.
const LumbarSession=(()=>{
 const breath=['Respiración tranquila','En una postura cómoda, respira sin forzar ni retener el aire.',60,
 '<circle cx="80" cy="16" r="10"/><path d="M52 74V43Q80 21 108 43V74M63 53H20L30 44M20 53L30 62M97 53H140L130 44M140 53L130 62"/>']
 const walk=['Marcha cómoda','Camina en llano a un ritmo que resulte cómodo. Puedes terminar antes.',120,
 '<circle cx="79" cy="13" r="9"/><path d="M79 23V45L55 72M79 45L98 72H106M58 42L79 28L100 40M30 76H130"/>']
 const pain=n=>Number.isInteger(n)&&n>=0&&n<=10
 function plan(p,dirty){
  const c=p.d.check,x=c?.lumbarV1
  if(p.alert)return {message:p.alert}
  if(dirty)return {message:'Guarda tu valoración para actualizar la propuesta.'}
  if(p.lumbar==='limited'||p.level==='low')return {message:'Pausa recomendada. Revisa las indicaciones de Recovery antes de entrenar.'}
  if(!c||!pain(c.rest10)||!pain(x?.[0])||x[5]!==0||![0,1].includes(x[2])||![0,1].includes(x[3]))
   return {message:'Para ver la opción de recuperación, completa reposo, movimiento, evolución, marcha y señales de alarma.'}
  if(c.rest10>0||c.pain10>=5||p.lumbar==='unknown'||p.level==='unknown')return {message:'Sin sesión sugerida. Revisa la valoración y los datos de Recovery.'}
  return {steps:x[3]===0&&x[1]!==3&&x[1]!==4?[breath,walk]:[breath]}
 }
 function mount(root,storage,go,edit){
  let key='',state='',steps=[],timer,until=0,remaining=0,stage='',index=0,before,after,error='',last,previous,prevKey,blocked='',date,check
  const stop=()=>{clearInterval(timer);timer=null}
  const reset=()=>{stop();stage='';before=after=undefined;index=0;error=''}
  const read=k=>{try{const r=JSON.parse(storage.getItem(k));return pain(r?.before)&&pain(r?.after)?r:null}catch{return null}}
  function refresh(owner,p,dirty){
   if(!owner||!p){reset();key=state='';last=previous=null;root.innerHTML='';return}
   date=p.date
   const k='lumbar-session-v1:'+owner+':'+date
   const a=plan(p,dirty)
   const sig=JSON.stringify([k,a.message,a.steps?.length,p.d.check?.timestamp])
   if(state===sig)return
   if(key!==k){
    reset();key=k
    prevKey=k.slice(0,-10)+new Date(Date.parse(date)-86400000).toISOString().slice(0,10)
    last=read(k);previous=read(prevKey)
   }else if(stage)reset()
   state=sig;steps=a.steps||[];blocked=a.message||'';check=p.d.check
   render()
  }
  const button=(act,t,primary=false)=>'<button type="button" data-action="'+act+'" class="'+(primary?'primary':'')+'">'+t+'</button>'
  const scale=label=>'<p>'+label+' · 0–10</p>'+Array.from({length:11},(_,i)=>button('n'+i,i,(stage==='after'?after:before)===i)).join('')
  function render(){
   const pause=button('cancel','Volver sin guardar')
   let s='<small>HOY · PLAN ORIGINAL</small><h3>Tu rutina se mantiene</h3>'
   if(!stage){
    if(blocked)s+='<p>'+blocked+'</p>'+button('edit','Revisar valoración')
    s+=button('go','Ver plan original',!blocked)
    if(last)s+='<p>Recuperación de hoy · '+last.before+' → '+last.after+'/10. '+(last.after>last.before?'Ha aumentado el dolor. Para y consulta.':'')+'</p>'
    else if(steps.length&&previous?.next!=='Peor')s+=button('preview','Recuperación opcional')
    if(previous){
     s+='<hr><b>Después de la sesión de ayer</b><p>Dolor al acabar · '+previous.after+'/10</p>'
     if(['Mejor','Igual','Peor'].includes(previous.next))s+='Hoy · '+previous.next
     else s+='¿Cómo estás hoy?<br>'+['Mejor','Igual','Peor'].map(v=>button(v,v)).join('')
     if(previous.next==='Peor')s+='<p>Detente y actualiza la valoración antes de continuar.</p>'
    }
   }else if(stage==='preview'){
    s='<small>RECUPERACIÓN OPCIONAL</small><h3>'+steps.reduce((n,x)=>n+x[2],0)/60+' min · una vuelta</h3>'+steps.map(x=>x[0]+' · '+x[2]+' s').join('<br>')+
    '<p>Solo si tu profesional lo ha autorizado y lo toleras. Para si empeora el dolor. No cuenta como fuerza ni avanza el programa.</p>'+scale('Dolor antes')+
    (pain(before)?before>=5||before>check.pain10?'<p>Revisa tu valoración antes de continuar.</p>':button('start','Iniciar',true):'')+pause
   }else if(stage==='after'){
    s='<h3>Fin de la actividad</h3>'+scale('Dolor al terminar')+(pain(after)?button('save','Guardar seguimiento',true):'')+pause
   }else{
    const [name,cue,seconds,art]=steps[index]
    s='<small>PASO '+(index+1)+' DE '+steps.length+'</small><h3>'+name+'</h3><svg viewBox="0 0 160 80" height="90" width="100%" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" aria-hidden="true">'+art+'</svg><p>'+cue+'</p><strong data-clock>'+remaining+' s</strong><p>Para si aumentan las molestias.</p>'+
    (remaining?button(timer?'pause':'resume',timer?'Pausar':'Reanudar'):'')+
    (index+1<steps.length?button('next','Siguiente'):'')+button('end','Terminar ahora',true)+pause
   }
   root.innerHTML='<section class="ls95 card">'+s+'<p role="status">'+error+'</p><small>El seguimiento opcional se guarda solo en este dispositivo. Una sesión al día. '+(blocked?'Consulta los avisos antes de seguir el plan.':'')+'</small><details><summary>Sobre esta propuesta</summary>Los tiempos son orientativos, elegidos para la aplicación. <a href="https://www.nhs.uk/conditions/back-pain/">Actividad y dolor lumbar</a> · <a href="https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/">Respiración tranquila</a>. Consulta las referencias de Boyle, McGill y Squat University en Historial lumbar.</details></section>'
  }
  function tick(){
   remaining=Math.max(0,Math.ceil((until-Date.now())/1000))
   if(!remaining){stop();render()}else root.querySelector('[data-clock]').textContent=remaining+' s'
  }
  function play(){stop();until=Date.now()+remaining*1000;timer=setInterval(tick,250)}
  function write(k,r){
   try{storage.setItem(k,JSON.stringify(r));return true}
   catch{error='No se pudo guardar en el dispositivo. Vuelve a intentarlo.';return false}
  }
  root.onclick=e=>{
   const a=e.target.closest('[data-action]')?.dataset.action
   if(!a||!key)return
   if(!storage.current(date,key)){reset();state='';root.innerHTML='';return}
   error=''
   if(a==='go'){go();return}
   if(a==='edit'){edit();return}
   if(a==='cancel')reset()
   if(['Mejor','Igual','Peor'].includes(a)&&previous){
    const r={...previous,next:a};if(write(prevKey,r))previous=r
   }
   if(a==='preview'&&steps.length&&!last&&previous?.next!=='Peor')stage='preview'
   if(/^n\d+$/.test(a)){if(stage==='after')after=+a.slice(1);else before=+a.slice(1)}
   if(a==='start'&&stage==='preview'&&pain(before)&&before<5&&before<=check.pain10){stage='active';remaining=steps[0][2];play()}
   if(a==='pause'){tick();stop()}
   if(a==='resume'&&remaining)play()
   if(a==='next'&&steps[index+1]){index++;remaining=steps[index][2];play()}
   if(a==='end'){stop();stage='after'}
   if(a==='save'&&stage==='after'&&pain(after)){
    const r={before,after,step:index+1}
    if(read(key)){error='Ya existe un registro de hoy. Se conserva.'}
    else if(write(key,r)){last=r;reset()}
   }
   render()
  }
  return refresh
 }
 return {mount,plan}
})()
