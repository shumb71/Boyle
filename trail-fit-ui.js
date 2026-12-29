/* Trail FIT beta: private aggregate-only view; never reads reference coordinates. */
const TrailFitUI = (() => {
  let seq=0, owner=null;
  const root=()=>document.getElementById('trail-fit-output');
  const el=(tag,text,klass)=>{const a=document.createElement(tag); if(text!==undefined)a.textContent=text;if(klass)a.className=klass;return a;};
  const num=(v,u='')=>Number.isFinite(v)?v.toLocaleString('es-ES',{maximumFractionDigits:1})+u:'—';
  function clear(){seq++;owner=null;root()?.replaceChildren();}
  function render(packet, demo=false){
    const box=root();if(!box)return;
    box.replaceChildren(el('strong',demo?'DEMOSTRACIÓN · DATOS FICTICIOS':'Garmin · Tramos comparables'));
    if(!packet||packet.schema!==1||!packet.activities||Array.isArray(packet.activities)){
      box.append(el('p','No hay todavía datos válidos.'));return;
    }
    const items=Object.values(packet.activities).filter(a=>a&&typeof a.date==='string'&&Array.isArray(a.segments))
      .sort((a,b)=>a.date.localeCompare(b.date)||String(a.activity_id).localeCompare(String(b.activity_id)));
    const ids=[...new Set(items.flatMap(a=>a.segments).filter(s=>s&&/^C\d{4}$/.test(s.segment_id)).map(s=>s.segment_id))];
    if(!demo&&packet.updated_at)box.append(el('p','Última sincronización: '+new Date(packet.updated_at).toLocaleString('es-ES')));
    if(!ids.length){box.append(el('p','Aún no se han detectado dos pasadas comparables de una cuesta. No se inventan intervalos.'));return;}
    const pick=el('select');pick.setAttribute('aria-label','Tramo');
    for(const id of ids){const option=el('option','Cuesta '+Number(id.slice(1)));option.value=id;pick.append(option);}
    box.append(pick);
    const results=el('div');box.append(results);
    function draw(){
      results.replaceChildren();
      const sessions=items.flatMap(a=>a.segments.filter(s=>s?.segment_id===pick.value).map(s=>({date:a.date,...s})));
      const latest=sessions.at(-1), previous=sessions.findLast(s=>s.date<latest.date);
      results.append(el('h3','Tramo común · '+num(latest.segment_m,' m')));
      results.append(el('p',latest.date+' · '+latest.reps.length+' pasadas · media '+num(latest.mean_s,' s')));
      if(previous&&Number.isFinite(latest.mean_s)&&Number.isFinite(previous.mean_s)&&previous.mean_s>0){
        const pct=(latest.mean_s/previous.mean_s-1)*100;
        results.append(el('p','Respecto al '+previous.date+': '+num(latest.mean_s-previous.mean_s,' s')+' ('+num(pct,'%')+'). Menor tiempo = más rápido; compara también esfuerzo.'));
      }else results.append(el('p','Primer día registrado para este tramo. Pendiente de comparar otra fecha.'));
      const table=el('table');const row=el('tr');
      for(const h of ['Serie','Tiempo','FC media','Potencia'])row.append(el('th',h));table.append(row);
      for(const [i,r] of latest.reps.entries()){
        const tr=el('tr');for(const v of [i+1,num(r.time_s,' s'),num(r.hr,' lpm'),num(r.power,' W')])tr.append(el('td',v));table.append(tr);
      }
      results.append(table,el('h4','Historial por sesión'));
      for(const s of sessions.slice().reverse())results.append(el('p',s.date+' · '+s.reps.length+' rep. · '+num(s.mean_s,' s')+' · '+num(s.mean_hr,' lpm')+' · '+num(s.mean_power,' W')));
      results.append(el('small','Estimaciones GPS sobre puertas fijas. No es una medición clínica ni modifica el programa.'));
    }
    pick.onchange=draw;draw();
  }
  async function open(){
    clear(); const box=root();if(!box)return;
    const current=typeof boyleOwner==='string'?boyleOwner:null;
    if(!current){box.append(el('p','Inicia sesión para consultar tus datos privados.'));return;}
    const k=++seq;owner=current;box.append(el('p','Consultando informe privado…'));
    try{
      const data=await r21ReadSensor(current,'garmin_fit_report');
      if(k!==seq||owner!==boyleOwner)return;
      render(JSON.parse(data));
    }catch{
      if(k===seq&&owner===boyleOwner)box.replaceChildren(el('p','Informe FIT no disponible. La beta requiere activar y verificar el almacenamiento privado; tus datos actuales siguen intactos.'));
    }
  }
  function demo(){
    clear();
    const session=(date,id,times,hr,power)=>({date,activity_id:id,segments:[{segment_id:'C0001',segment_m:60,
      mean_s:times.reduce((a,b)=>a+b)/times.length,mean_hr:hr,mean_power:power,
      reps:times.map(t=>({time_s:t,hr,power}))}]});
    render({schema:1,activities:{a:session('2026-01-01','a',[18,18.5,19,19.5],140,360),
      b:session('2026-01-08','b',[17,17.4,18,18.1],138,350)}},true);
  }
  return {open,clear,demo,render};
})();
