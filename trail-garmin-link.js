/* Trail Garmin Calendar beta: exact date/slot, explicit choice, no automatic progression. */
const TrailLinkCore=(()=>{
  const days=[2,4,9,12];
  // Índice visible; los días históricos permanecen como claves de datos.
  const sessionNumber=day=>days.includes(day)?days.indexOf(day)+1:null;
  const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
  const validSlot=s=>s&&Number.isInteger(s.cycle)&&s.cycle>=1&&s.cycle<=6&&Number.isInteger(s.attempt)&&s.attempt>=1&&days.includes(s.day);
  const slot=s=>[s.cycle,s.attempt,s.day].join('-');
  const clone=v=>JSON.parse(JSON.stringify(v));
  // Comparación semántica: Firestore no garantiza el orden de las claves de un mapa.
  const canonical=v=>Array.isArray(v)?'['+v.map(canonical).join(',')+']':v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}':JSON.stringify(v);
  const samePlan=(a,b)=>canonical(a||{})===canonical(b||{});
  function candidates(plan,rows,plans){
    if(!plan||plan.link||!validSlot(plan)||!validDate(plan.date))return [];
    const used=new Set(Object.values(plans).map(x=>x?.link?.key).filter(Boolean));
    const walking=plan.cycle<=2&&[4,12].includes(plan.day);
    return (rows||[]).filter(r=>r.src==='G'&&r.counted===true&&!r.provisional&&r.date===plan.date&&
       /^G#\d+$/.test(r.key)&&(r.cat==='carrera'||walking&&['caminata','senderismo'].includes(r.cat))&&
       !used.has(r.key)&&!(plan.declined||[]).includes(r.key))
       .sort((a,b)=>(a.start||0)-(b.start||0)||a.key.localeCompare(b.key));
  }
  function apply(state,event,rows=[]){
    if(!state||typeof state!=='object'||Array.isArray(state)||!validDate(event.date))throw Error('Plan inválido');
    const next=clone(state), p=next[event.date];
    if(event.type==='plan'){
      if(!validSlot(event))throw Error('Sesión inválida');
      if(p&&slot(p)!==slot(event))throw Error('Ya hay otra sesión en esa fecha');
      if(Object.values(next).some(s=>s.date!==event.date&&slot(s)===slot(event)))throw Error('Esta sesión ya tiene otra fecha. Quita el plan anterior primero.');
      if(!p)next[event.date]={date:event.date,cycle:event.cycle,attempt:event.attempt,day:event.day,declined:[]};
      return next;
    }
    if(!p||!validSlot(p))throw Error('No existe una planificación para la fecha');
    if(event.type==='remove'){
      if(p.link)throw Error('Desvincula primero la actividad');
      delete next[event.date];return next;
    }
    if(event.type==='undo'){if(p.link)delete p.link;return next;}
    const r=candidates(p,rows,next).find(x=>x.key===event.key);
    if(!r)throw Error('La actividad ya no es una candidata confirmada');
    if(event.type==='decline'){p.declined=[...new Set([...(p.declined||[]),r.key])];return next;}
    if(event.type!=='link'||!['complete','partial'].includes(event.completion))throw Error('Decisión inválida');
    p.link={key:r.key,completion:event.completion,linkedAt:event.at};
    return next;
  }
  function completed(plans,cycle,attempt,day){return Object.values(plans||{}).some(p=>p&&p.cycle===cycle&&p.attempt===attempt&&p.day===day&&p.link?.completion==='complete');}
  function linked(plans,cycle,attempt,day){return Object.values(plans||{}).find(p=>p&&p.cycle===cycle&&p.attempt===attempt&&p.day===day&&p.link)||null;}
  // Solo fechas y sesiones explícitamente registradas. Nunca se infiere un día del plan desde un GPS.
  function calendarEntries(plans,manual,date){
    if(!validDate(date))return [];
    const result=new Map();
    const p=plans?.[date];
    if(p&&p.date===date&&validSlot(p)){
      const linked=typeof p.link?.key==='string'&&/^G#\d+$/.test(p.link.key)&&['complete','partial'].includes(p.link.completion);
      result.set(slot(p),{cycle:p.cycle,attempt:p.attempt,day:p.day,date,status:linked?p.link.completion:'planned',source:linked?'garmin':'plan',planned:true,manual:false});
    }
    for(const [key,record] of Object.entries(manual||{})){
      if(!/^\d+-\d+-\d+$/.test(key)||!record||record.date!==date)continue;
      const [cycle,attempt,day]=key.split('-').map(Number),s={cycle,attempt,day};
      if(!validSlot(s)||slot(s)!==key)continue;
      const existing=result.get(key);
      if(existing){
        existing.manual=true;
        if(existing.source!=='garmin'){existing.status='complete';existing.source='manual';}
      }else result.set(key,{...s,date,status:'complete',source:'manual',planned:false,manual:true});
    }
    return [...result.values()].sort((a,b)=>a.cycle-b.cycle||a.attempt-b.attempt||a.day-b.day);
  }
  const tone=e=>e.status==='complete'?['green-bg','green-text','✓','Realizada']:e.status==='partial'?['orange-bg','orange-text','◐','Parcial']:['bg3','text2','○','Programada'];
  const sessionName=e=>[4,12].includes(e.day)?'B · Cuestas':'A · Carrera';
  function calendarBadges(entries){
    return entries.map(e=>{
      const [bg,fg,mark,status]=tone(e);
      return '<span class="trail-cal-chip" title="Trail · MC '+e.cycle+' · Sesión '+sessionNumber(e.day)+' · '+status+'" style="display:inline-block;font-size:8px;font-weight:800;line-height:1.15;text-align:center;padding:2px 3px;border-radius:4px;background:var(--'+bg+');color:var(--'+fg+');margin:1px">🏃 MC'+e.cycle+'<br>S'+sessionNumber(e.day)+' '+mark+'</span>';
    }).join('');
  }
  return {validDate,validSlot,candidates,apply,completed,linked,calendarEntries,calendarBadges,tone,sessionName,sessionNumber,samePlan};
})();
const TrailLinkUI=(()=>{
  let owner=null,plans={},ready=false,hasConfirmed=false,busy=false,error='';
  let rendered=new WeakMap(),lastPlanKey='';
  let verifying=false,verificationError='',lastVerifyAt=0,generation=0,revision=0;
  const node=(tag,text)=>{const a=document.createElement(tag);if(text!==undefined)a.textContent=text;return a;};
  const get=id=>document.getElementById(id);
  const label=p=>'MC '+p.cycle+' · Sesión '+TrailLinkCore.sessionNumber(p.day)+' · '+([4,12].includes(p.day)?'B Cuestas':'A Carrera');
  const isOwner=()=>owner&&owner===boyleOwner&&owner===fbUser?.uid;
  const sensorsReady=()=>ActivityUI.isReady()&&r2Files.gar&&r2Files.fit&&!r2Files.gar.error&&!r2Files.fit.error&&!r2Errors.gar&&!r2Errors.fit;
  const afterBoth=rows=>rows.filter(r=>Number.isFinite(r.end)&&Date.parse(r2Files.gar?.dias?.[r.date]?._sync?.actividades)>=r.end&&Date.parse(r2Files.fit?.dias?.[r.date]?._sync?.actividadesFitbit)>=r.end);
  const validPlanMap=value=>value==null||typeof value==='object'&&!Array.isArray(value);
  function connect(uid){
    if(uid===owner)return;
    owner=uid;plans={};ready=false;hasConfirmed=false;busy=false;error='';
    verifying=false;verificationError='';lastVerifyAt=0;generation++;revision=0;
    rendered=new WeakMap();lastPlanKey='';refresh();
  }
  function accept(value){
    const changed=!hasConfirmed||!TrailLinkCore.samePlan(plans,value)||!ready||!!verificationError;
    revision++;
    plans=value||{};ready=true;hasConfirmed=true;verificationError='';
    if(changed)refresh();
  }
  function receive(value,confirmed){
    if(!isOwner()){if(ready){ready=false;refresh();}return;}
    if(!validPlanMap(value)){ready=false;verificationError='Formato de planes no válido';refresh();return;}
    if(confirmed){accept(value);return;}
    // Las escrituras de valoración, fuerza o configuración marcan TODO el documento como pendiente.
    // Si este mapa no cambia, no invalidamos la última confirmación de Trail.
    if(hasConfirmed&&TrailLinkCore.samePlan(plans,value)){
      if(!ready||verificationError){ready=true;verificationError='';refresh();}
      return;
    }
    // No publicar cambios provisionales o caché desconocida como definitivos.
    if(ready){ready=false;refresh();}
    else if(!hasConfirmed)refresh();
    verifyPlan();
  }
  async function verifyPlan(force=false){
    if(!isOwner()||busy||verifying||typeof navigator==='undefined'||!navigator.onLine||typeof fbDb==='undefined'||typeof FB_COL_V2==='undefined')return false;
    const now=Date.now();
    if(!force&&now-lastVerifyAt<30000)return false;
    lastVerifyAt=now;verifying=true;verificationError='';refresh();
    const uid=owner,gen=generation,rev=revision;
    try{
      // Transacción exclusivamente de lectura: obtiene el mapa del servidor
      // sin verse bloqueada por metadatos de escrituras ajenas en el documento.
      const ref=fbDb.collection(FB_COL_V2).doc(uid);
      const value=await fbDb.runTransaction(async tx=>{
        const snap=await tx.get(ref);
        if(!snap.exists||uid!==owner||uid!==fbUser?.uid||gen!==generation)throw Error('Sesión cambiada');
        const field=snap.data()?.trailGarminPlanV1;
        if(!validPlanMap(field))throw Error('Formato no válido');
        return field||{};
      });
      if(uid!==owner||gen!==generation||!isOwner())return false;
      if(rev===revision)accept(value);
      return true;
    }catch(e){
      if(uid===owner&&gen===generation&&rev===revision&&!ready)verificationError='No se ha podido comprobar el plan con el servidor. Revisa la conexión y vuelve a intentar.';
      return false;
    }finally{
      if(uid===owner&&gen===generation){verifying=false;refresh();}
    }
  }
  function button(text,fn){const b=node('button',text);b.type='button';b.className='bkbtn';b.disabled=!ready||busy;b.onclick=fn;return b;}
  const clonePlanForEvent=date=>plans[date]?JSON.parse(JSON.stringify(plans[date])):null;
  async function mutate(event){
    if(!isOwner()||!ready||busy||!navigator.onLine){error='Necesitas conexión y sesión confirmada.';refresh();return false;}
    const uid=owner,gen=generation,expected=clonePlanForEvent(event.date);busy=true;error='';refresh();
    try{
      const ref=fbDb.collection(FB_COL_V2).doc(uid);
      const result=await fbDb.runTransaction(async tx=>{
        const snap=await tx.get(ref);
        if(!snap.exists||uid!==owner||uid!==fbUser?.uid||gen!==generation)throw Error('Sesión cambiada');
        const actual=snap.data()||{};
        if(!TrailLinkCore.samePlan(actual.trailGarminPlanV1?.[event.date]||null,expected))throw Error('La planificación cambió; comprueba el calendario.');
        let rows=[];
        if(['link','decline'].includes(event.type)){
          if(!sensorsReady())throw Error('Espera a que Garmin y Fitbit estén confirmados');
          rows=afterBoth(ActivityManager.forward(r2Files.gar.dias,r2Files.fit.dias,actual.activityManager||{},ST.actividadesFitbitOcultas||[]).rows);
        }
        const next=TrailLinkCore.apply(actual.trailGarminPlanV1||{},event,rows);
        tx.update(ref,{trailGarminPlanV1:next});
        return next;
      });
      if(uid===owner&&gen===generation){accept(result);refresh();return true;}return false;
    }catch(e){if(uid===owner&&gen===generation)error='No se ha cambiado el plan. '+(String(e.message||'').includes('actividad')?'Vuelve a sincronizar o resuelve duplicidades.':'Comprueba fecha, sesión y conexión.');return false;}
    finally{if(uid===owner&&gen===generation){busy=false;refresh();}}
  }
  function planForDate(date){
    if(!isOwner()||!hasConfirmed)return null;
    const p=plans[date];return p&&p.date===date&&TrailLinkCore.validSlot(p)?p:null;
  }
  const canPlan=()=>!!isOwner()&&ready&&!busy&&navigator.onLine;
  const slotAvailable=(date,s)=>TrailLinkCore.validSlot(s)&&!Object.values(plans).some(p=>p&&p.date!==date&&p.cycle===s.cycle&&p.attempt===s.attempt&&p.day===s.day);
  function planSlot(date,s){
    if(!TrailLinkCore.validDate(date)||!TrailLinkCore.validSlot(s)||!slotAvailable(date,s))return Promise.resolve(false);
    return mutate({type:'plan',date,cycle:s.cycle,attempt:s.attempt,day:s.day});
  }
  const removePlan=date=>mutate({type:'remove',date});
  function renderBox(box,dateFilter=null){
    if(!box)return;
    const validOwner=!!isOwner();
    let entries=validOwner&&hasConfirmed?Object.values(plans).filter(p=>p&&TrailLinkCore.validDate(p.date)&&TrailLinkCore.validSlot(p)).sort((a,b)=>a.date.localeCompare(b.date)):[];
    if(dateFilter)entries=entries.filter(p=>p.date===dateFilter);
    const fresh=validOwner&&ready&&!!sensorsReady();
    const rows=fresh?afterBoth(ActivityUI.data().rows):[];
    const dates=new Set(entries.map(p=>p.date));
    const key=JSON.stringify([validOwner,owner,dateFilter,hasConfirmed,ready,busy,error,verifying,verificationError,fresh,entries,rows.filter(r=>dates.has(r.date)).map(r=>[r.key,r.cat,r.counted,r.provisional,r.date,r.start,r.end,r.km,r.min,r.hr])]);
    if(rendered.get(box)===key)return;
    rendered.set(box,key);box.replaceChildren();
    if(!validOwner)return;
    box.append(node('h3',dateFilter?'Vínculo Garmin':'Trail · calendario Garmin'));
    if(!ready){
      box.append(node('p',verifying?'Comprobando planificación con el servidor…':hasConfirmed?'Planificación pendiente de verificar. Se muestra el último registro confirmado.':'Planificación aún no confirmada.'));
      if(verificationError)box.append(node('p',verificationError));
      const retry=node('button','Comprobar planificación');retry.type='button';retry.className='bkbtn';retry.disabled=verifying||busy;retry.onclick=()=>verifyPlan(true);box.append(retry);
    }
    if(!hasConfirmed)return;
    if(error)box.append(node('p',error));
    if(!entries.length){box.append(node('p','No hay sesiones Trail programadas.'));return;}
    for(const p of entries.slice(-32)){
      const section=node('section');section.style.cssText='padding:10px 0;border-top:1px solid var(--border,#465063)';
      section.append(node('strong',p.date+' · '+label(p)));
      if(p.link){
        section.append(node('p',p.link.completion==='complete'?'✅ Garmin vinculado · realizada':'🟠 Garmin vinculado · parcial'));
        section.append(button('Desvincular',()=>{if(confirm('Desvincular sin borrar el original de Garmin?'))mutate({type:'undo',date:p.date});}));
      }else{
        const hits=TrailLinkCore.candidates(p,rows,plans);
        if(!fresh)section.append(node('p','Esperando Garmin, Fitbit y decisiones de duplicados.'));
        else if(!hits.length)section.append(node('p','Sin actividad Garmin compatible confirmada. Es posible que Fitbit aún no haya actualizado este día.'));
        else for(const r of hits){
          const fmt=(v,u)=>Number.isFinite(v)?v.toLocaleString('es-ES',{maximumFractionDigits:2})+' '+u:'—';
          const hour=Number.isFinite(r.start)?new Date(r.start).toLocaleTimeString('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit'}):'';
          section.append(node('p','Garmin · '+hour+' · '+fmt(r.km,'km')+' · '+fmt(r.min,'min')+' · '+fmt(r.hr,'lpm')));
          for(const [text,completion] of [['Vincular completa','complete'],['Vincular parcial','partial']]){
            section.append(button(text,()=>{if(confirm('Vincular esta actividad como '+(completion==='complete'?'realizada':'parcial')+'? No avanza el microciclo.'))mutate({type:'link',date:p.date,key:r.key,completion,at:Date.now()});}));
          }
          section.append(button('No corresponde',()=>mutate({type:'decline',date:p.date,key:r.key})));
        }
        section.append(button('Quitar planificación',()=>{if(confirm('¿Quitar solo esta planificación?'))mutate({type:'remove',date:p.date});}));
      }
      box.append(section);
    }
  }
  function calendarEntries(date){
    if(!isOwner())return [];
    let manual={};
    try{manual=typeof trailState==='function'?trailState().completed||{}:{}}catch{}
    return TrailLinkCore.calendarEntries(hasConfirmed?plans:{},manual,date);
  }
  const calendarBadges=date=>TrailLinkCore.calendarBadges(calendarEntries(date));
  function renderCalendarDay(date){
    const box=get('cal-det-trail');if(!box)return;
    box.replaceChildren();
    const entries=calendarEntries(date);
    // Una carrera Garmin no asignada no equivale automáticamente a una sesión del programa.
    const possible=ready&&isOwner()&&!entries.some(e=>e.planned)&&sensorsReady()&&afterBoth(ActivityUI.data().rows).some(r=>r.src==='G'&&r.counted===true&&!r.provisional&&r.date===date&&r.cat==='carrera'&&!Object.values(plans).some(p=>p?.link?.key===r.key));
    const hidden=!entries.length&&!possible;
    if(box.hidden!==hidden)box.hidden=hidden;
    if(hidden)return;
    const heading=node('h3','🏃 TRAIL · SESIÓN DEL DÍA');
    heading.style.cssText='font-size:11px;letter-spacing:.06em;margin:.75rem 0 .4rem;color:var(--text2)';
    box.append(heading);
    for(const e of entries){
      const [bg,fg,mark,status]=TrailLinkCore.tone(e), card=node('section');
      card.style.cssText='padding:.65rem .75rem;margin-bottom:.5rem;border-radius:var(--rs);background:var(--'+bg+');color:var(--'+fg+')';
      card.append(node('strong','MC '+e.cycle+' · Sesión '+TrailLinkCore.sessionNumber(e.day)+' · '+TrailLinkCore.sessionName(e)+' · '+mark+' '+status));
      const intent=node('div','Intento '+e.attempt+' · '+(e.source==='garmin'?'Actividad Garmin vinculada':e.source==='manual'?'Registrada manualmente en este dispositivo':'Pendiente de realizar o vincular'));
      intent.style.cssText='font-size:12px;margin-top:4px';card.append(intent);
      if(e.source==='garmin'&&e.manual&&e.status==='partial')card.append(node('small','También existe una marca manual; el vínculo Garmin confirma solo una realización parcial.'));
      const plan=window.TrailPlan?.plans?.[e.cycle-1],fmt=window.TrailPlan?.fmt;
      if(plan&&fmt){
        const flat=[2,9].includes(e.day);
        const work=flat?plan[0]+' × ('+fmt(plan[1])+' trote + '+fmt(plan[2])+' andando)':plan[3]+' × '+fmt(plan[4])+' cuesta arriba '+(e.cycle<3?'andando':'al trote');
        const detail=node('div','Trabajo previsto: '+work);detail.style.cssText='margin-top:5px;font-size:12px';card.append(detail);
      }
      box.append(card);
    }
    if(entries.some(e=>e.planned)){
      const controls=node('div');box.append(controls);renderBox(controls,date);
    }else if(possible){
      const note=node('p','Actividad Garmin de carrera sin asignar a Trail. Si corresponde al programa, toca el día correspondiente en Programa, elige Trail y planifica la sesión; después confirma el vínculo aquí.');
      note.style.cssText='font-size:12px;color:var(--text2);padding:.5rem;background:var(--bg3);border-radius:var(--rs)';box.append(note);
    }
  }
  // Actualizar únicamente marcas Trail y su ficha; no tocar notas ni otros datos del calendario.
  function refreshCalendar(){
    if(!get('s-cal')?.classList.contains('active'))return;
    for(const cell of document.querySelectorAll('.cal-cell[data-fecha]')){
      const target=cell.querySelector('.cal-trail-badges');
      if(target){const html=calendarBadges(cell.dataset.fecha);if(target.innerHTML!==html)target.innerHTML=html;}
    }
    const selected=document.querySelector('.cal-cell.cal-sel');
    if(selected&&get('cal-detalle')?.style.display!=='none')renderCalendarDay(selected.dataset.fecha);
  }
  function refresh(){
    if(typeof document==='undefined')return;
    const key=JSON.stringify([owner,hasConfirmed,plans]);
    const changed=key!==lastPlanKey;lastPlanKey=key;
    renderBox(get('trail-links-calendar'));
    refreshCalendar();
    if(changed&&isOwner()){
      if(get('s-ciclo')?.classList.contains('active')&&typeof renderCicloBoyle==='function')renderCicloBoyle();
      if(typeof renderHoySesion==='function')renderHoySesion();
    }
    if(get('trail-program')?.open&&typeof refreshTrailPicker==='function'){
      // Do not change the manually selected day as a side effect of a sync.
      const pick=get('trail-pick'),prior=pick?.value;
      refreshTrailPicker();
      if(prior&&Array.from(pick.options).some(o=>o.value===prior)){pick.value=prior;trailPreview();}
    }
    if(get('s-entreno')?.classList.contains('active')&&changed&&typeof renders!=='undefined')renders.entreno();
    else if(get('s-entreno')?.classList.contains('trail-mode')&&typeof renderTrailWorkout==='function')renderTrailWorkout();
  }
  const done=(c,a,d)=>!!isOwner()&&hasConfirmed&&TrailLinkCore.completed(plans,c,a,d);
  const linked=(c,a,d)=>isOwner()&&hasConfirmed?TrailLinkCore.linked(plans,c,a,d):null;
  return {connect,receive,refresh,verifyPlan,canPlan,planForDate,slotAvailable,planSlot,removePlan,done,linked,calendarEntries,calendarBadges,renderCalendarDay};
})();
if(typeof module!=='undefined')module.exports=TrailLinkCore;
