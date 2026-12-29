// Evaluación funcional. Sin datos incrustados ni envío de resultados a terceros.
window.Functional = (() => {
'use strict';
const tests = {
  "C01": {
    "nombre": "Sentadilla sin carga",
    "acceso": "Observación",
    "fuente": "RM · cap. 2 · PDF 214–215",
    "material": "Suelo firme y vídeo frontal y lateral.",
    "registro": "Profundidad cómoda, trayectoria de los pies y desplazamiento de la pelvis. Repite con el mismo calzado.",
    "limite": "Una cámara oblicua o una apertura distinta cambian la comparación. El giro de un pie tiene varias explicaciones.",
    "fin": "Parar ante pinchazo, pérdida de equilibrio o dolor creciente.",
    "contraste": "Sin validación específica revisada para esta secuencia.",
    "protocolo": "De pie con tu apertura habitual, baja despacio hasta un rango cómodo y vuelve. Haz 1–3 repeticiones sin carga. Si grabas, usa la misma vista frontal y lateral en cada control."
  },
  "C02": {
    "nombre": "Balanceo en cuadrupedia",
    "acceso": "Observación",
    "fuente": "UB · cap. 8 · pp. 156–157 · PDF 167–168 · fig. 8.4",
    "material": "Colchoneta y cámara lateral.",
    "registro": "Anota la separación entre las rodillas y el punto en que cambia la posición lumbar. Compara una anchura cada vez.",
    "limite": "Cambiar el punto inicial o desplazar las manos altera el resultado. La postura en carga se comprueba por separado.",
    "fin": "Terminar el recorrido con el primer cambio lumbar o molestia.",
    "contraste": "Sin umbral validado revisado para elegir una apertura.",
    "protocolo": "A cuatro apoyos, mantener la espalda en una posición cómoda. Llevar la pelvis hacia los talones. Repetir con otra separación de rodillas sin forzar."
  },
  "C03": {
    "nombre": "Apoyo sobre una pierna",
    "acceso": "Observación",
    "fuente": "RM · cap. 2 · PDF 215",
    "material": "Cronómetro y soporte estable al alcance.",
    "registro": "Segundos por lado, contactos de apoyo, localización y momento de cualquier síntoma.",
    "limite": "Tocar la pared cambia la tarea. Distinguir pérdida de equilibrio de dolor al cargar.",
    "fin": "Finalizar al apoyar el otro pie, notar dolor o alcanzar 30 s.",
    "contraste": "Estudio sobre dolor lateral de cadera, no sobre equilibrio general · PMID 27633027.",
    "protocolo": "Elevar un pie y observar el apoyo hasta 30 s por lado. Si hay riesgo de caída, omitir la prueba sin supervisión."
  },
  "C04": {
    "nombre": "Sentadilla unilateral sin carga",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 2 · PDF 215–216",
    "material": "Superficie firme, observador y vídeo frontal.",
    "registro": "Movimiento de la pelvis, trayectoria de la rodilla, apoyo del pie y equilibrio por lado.",
    "limite": "El desplazamiento de la rodilla también depende de la tarea, el pie y el tronco. Evitar deducir debilidad aislada.",
    "fin": "Detener ante desequilibrio, dolor o necesidad de agarrarse.",
    "contraste": "Limitaciones de las escalas visuales · PMID 31275606 y 37549590."
  },
  "C05": {
    "nombre": "Thomas modificado",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 2 · PDF 220–221. Variante en SB · § 7.1",
    "material": "Camilla estable y observador lateral.",
    "registro": "Por lado, posición del muslo respecto a la camilla, apertura, flexión de rodilla y posición de la pelvis.",
    "limite": "Arquear la zona lumbar simula más extensión. La postura aislada no demuestra acortamiento del psoas.",
    "fin": "Interrumpir ante dolor lumbar o inguinal, o pérdida de control pélvico.",
    "contraste": "Control de la pelvis · PMID 27602291."
  },
  "C06": {
    "nombre": "Rotación interna asistida",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 2 · PDF 218–219",
    "material": "Camilla y evaluador. Goniómetro opcional.",
    "registro": "Recorrido derecho e izquierdo, método de medida, ángulo de partida y síntomas.",
    "limite": "Levantar la pelvis o cambiar la flexión del muslo altera el rango. Evitar comparar con mediciones a 90°.",
    "fin": "Finalizar con la primera resistencia, molestia o compensación.",
    "contraste": "Sin punto de corte verificado en esta posición."
  },
  "C07": {
    "nombre": "FABER de cadera",
    "acceso": "Clínica",
    "fuente": "RM · cap. 2 · PDF 217–218",
    "material": "Camilla y profesional sanitario.",
    "registro": "Distancia al plano, lado, región del síntoma y elevación de la pelvis opuesta.",
    "limite": "El tamaño del puño y la posición de la pelvis varían. El dato no sirve como umbral diagnóstico.",
    "fin": "Sin sobrepresión. Terminar al moverse la pelvis o aparecer dolor.",
    "contraste": "La precisión clínica depende del contexto · PMID 40692936."
  },
  "C08": {
    "nombre": "FADIR de cadera",
    "acceso": "Clínica",
    "fuente": "RM · cap. 2 · PDF 217",
    "material": "Camilla y profesional sanitario.",
    "registro": "Lado, localización y coincidencia con el síntoma habitual, si aparece.",
    "limite": "La reproducción de un síntoma no identifica la estructura implicada. Evitar la ejecución doméstica con otra persona.",
    "fin": "El profesional limita el recorrido y detiene la maniobra al reproducir el síntoma.",
    "contraste": "La precisión clínica depende del contexto · PMID 40692936."
  },
  "C09": {
    "nombre": "Puente unilateral elevado",
    "acceso": "Supervisada",
    "fuente": "RM · cap. 2 · PDF 224–225",
    "material": "Banco bajo estable y cronómetro.",
    "registro": "Por lado, segundos, altura del banco, ángulo de rodilla, zona de esfuerzo y síntomas.",
    "limite": "Arquear la espalda o rotar la pelvis modifica el gesto. La sensación muscular no cuantifica activación.",
    "fin": "Finalizar al perder alineación, sentir dolor o alcanzar 10 s.",
    "contraste": "No se verificó la precisión diagnóstica de esta variante."
  },
  "C10": {
    "nombre": "Sentadilla unilateral con carga",
    "acceso": "Rendimiento",
    "fuente": "B26 · cap. 3 · p. 25 · fig. 3.3",
    "material": "Cajones estables, almohadilla, carga y entrenador.",
    "registro": "Por lado, altura de ambas superficies, grosor del apoyo, tipo de carga, kg y repeticiones válidas.",
    "limite": "Cambiar profundidad, rebote o modo de carga altera la marca. Mantener el resultado separado de C04.",
    "fin": "Termina al deteriorarse la técnica o ante dolor. Excluir en la vuelta inicial tras una recaída.",
    "contraste": "Medición de rendimiento en deportistas familiarizados. No usar para la vuelta tras una recaída."
  },
  "L01": {
    "nombre": "Resistencia en puente lateral",
    "acceso": "Supervisada",
    "fuente": "LD · p. 225, PDF 242. LF · cap. 9, p. 311",
    "material": "Colchoneta, cronómetro y observador.",
    "registro": "Segundos por lado, orden, descanso, posición de pies y motivo de parada.",
    "limite": "Girar el tórax, doblar rodillas o parar por fatiga del hombro cambia lo medido. No mezclar con la variante corta.",
    "fin": "Finalizar al perder la línea corporal o aparecer dolor. Registrar si fue antes del fallo del protocolo.",
    "contraste": "Datos de jóvenes sanos · PMID 10453772. Sin objetivo universal."
  },
  "L02": {
    "nombre": "Flexores del tronco a 60°",
    "acceso": "Supervisada",
    "fuente": "LD · cap. 12 · p. 226, PDF 243",
    "material": "Cuña a 60° sobre el suelo, cinchas, cronómetro y evaluador.",
    "registro": "Segundos, ángulo inicial, sujeción de pies y motivo de fin. Medida global.",
    "limite": "La distancia de la cuña cambia el criterio de fallo. Mantener una serie histórica propia de 60°.",
    "fin": "Terminar al tocar la cuña con la espalda o antes si aparece dolor.",
    "contraste": "Datos de jóvenes sanos · PMID 10453772. Sin objetivo universal."
  },
  "L03": {
    "nombre": "Flexores del tronco a 55°",
    "acceso": "Supervisada",
    "fuente": "LF · cap. 9 · p. 311 · OPS/p3chap3.xhtml",
    "material": "Cuña a 55° sobre el suelo, sujeción de pies y cronómetro.",
    "registro": "Segundos, ángulo, método de fijación y causa de parada. Medida global.",
    "limite": "El ángulo difiere de L02. Queda sin aclarar si el cambio es editorial o metodológico. No convertir tiempos.",
    "fin": "Terminar al tocar la cuña con la espalda o antes si aparece dolor.",
    "contraste": "Sin equivalencia verificada entre 55° y 60°."
  },
  "L04": {
    "nombre": "Extensores de Biering–Sørensen",
    "acceso": "Clínica",
    "fuente": "LD · p. 226, PDF 243. LF · cap. 9, p. 312",
    "material": "Banco de pruebas, fijaciones, apoyo auxiliar y profesional.",
    "registro": "Segundos, forma de fijación, zona de fatiga y causa de parada. Medida global.",
    "limite": "Una fijación distinta o una inclinación del tronco impiden comparar resultados. No improvisar el montaje en casa.",
    "fin": "Terminar al perder la horizontal o aparecer síntomas. Recuperar el apoyo con ayuda.",
    "contraste": "Fiabilidad entre evaluadores · PMID 32365490."
  },
  "T01": {
    "nombre": "Rodilla a la pared",
    "acceso": "Observación",
    "fuente": "SB · § 5.1 · medición progresiva adaptada",
    "material": "Pared, cinta métrica y apoyo acolchado.",
    "protocolo": "De rodillas, adelanta un pie descalzo cerca de la pared. Acerca la rodilla a la pared alineada con los dedos, sin despegar el talón. Aleja el pie poco a poco hasta la última distancia cómoda. Mide del dedo gordo a la pared. Repite al otro lado.",
    "registro": "Centímetros por lado en la misma superficie y postura. Si no puedes arrodillarte con comodidad, omite la prueba.",
    "limite": "Un giro del pie cambia la medida. Una diferencia pequeña puede ser variación de la medición.",
    "fin": "Termina si se levanta el talón, cambia el apoyo o molesta la rodilla o el tobillo.",
    "contraste": "Fiabilidad de la medición en carga · PMID 25704110. Sin umbral diagnóstico."
  },
  "H01": {
    "nombre": "Elevación de brazos tumbado",
    "acceso": "Observación",
    "fuente": "SB · § 9.1 · primera posición adaptada",
    "material": "Colchoneta en suelo firme.",
    "protocolo": "Boca arriba, acerca las rodillas solo hasta donde estés cómodo. Con las palmas hacia arriba y los codos extendidos, lleva ambos brazos hacia el suelo por encima de la cabeza, sin arquear la espalda ni forzar el contacto.",
    "registro": "Compara la altura de las manos y anota si se elevan las costillas. Repite con las rodillas en la misma posición.",
    "limite": "El movimiento combina varias articulaciones. No permite señalar un músculo como responsable.",
    "fin": "Para si aparece dolor, hormigueo o tienes que arquear la espalda.",
    "contraste": "Observación cualitativa. Sin punto de corte verificado."
  }
};

const styles=document.createElement('style');
styles.textContent=`.fx{font:14px/1.48 system-ui,sans-serif;color:var(--text);overflow-wrap:anywhere;letter-spacing:normal}
.fx *{box-sizing:border-box}
.fx h2,.fx h3,.fx p{margin:0 0 9px}
.fx h2{font-size:21px;line-height:1.2;letter-spacing:-.4px}
.fx h3{font-size:16px;margin-top:16px}
.fx small,.fx .sub{display:block;color:var(--text2);font-size:13px;font-weight:400}
.fx .kicker{color:var(--green-text);font-size:11px;letter-spacing:1.2px;font-weight:750;text-transform:uppercase}
.fx .bar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.fx button,.fx select,.fx input{appearance:auto;min-width:0;min-height:44px;font:inherit;border:1px solid var(--border2);border-radius:11px;color:var(--text);background:var(--bg3);padding:10px 12px;max-width:100%}
.fx button{cursor:pointer;font-weight:600;line-height:1.3}
.fx button:focus-visible{outline:3px solid #2899df}
.fx button.primary{background:#086555;color:white;border-color:#086555}
.fx button.link{background:transparent;color:var(--blue-text);border-color:transparent;padding:5px}
.fx button.remove{color:var(--red-text)}
.fx input,.fx select{width:100%;margin-top:5px;font-size:16px}
.fx label{font-size:13px;font-weight:600;display:block;margin:10px 0}
.fx .row{display:flex;gap:9px}
.fx .row>*{flex:1;min-width:0}
.fx .panel,.fx .flag{padding:13px;border-radius:12px;background:var(--bg3);margin:10px 0}
.fx .flag{background:var(--green-bg);color:var(--green-text)}
.fx .caution{color:var(--orange-text);background:var(--orange-bg)}
.fx .stop{color:var(--red-text);background:var(--red-bg)}
.fx .flag p:last-child{margin-bottom:0}
.fx .entry{width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;background:var(--bg);padding:13px 10px;margin-bottom:7px}
.fx .entry i{font-size:21px;font-style:normal;color:var(--green-text)}
.fx details{margin:10px 0}
.fx summary{cursor:pointer;padding:7px 0;font-weight:650}
.fx .metric{font-size:18px;font-weight:700;font-variant-numeric:tabular-nums}
.fx .line{height:1px;margin:14px 0;background:var(--border2)}
.fx .wide{width:100%;margin:5px 0}
.fx .muted{color:var(--text2);font-size:13px}
.fx .sheet{padding:16px 18px 26px}
dialog.fx{position:fixed;inset:0;width:min(94vw,570px);height:auto;max-height:90dvh;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--border);background:var(--bg);margin:auto;border-radius:20px;padding:0}
dialog.fx::backdrop{background:rgba(8,21,31,.64)}
dialog.fx .top{padding:9px 16px;position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--border)}
.fx .chip{display:inline-block;background:var(--bg3);padding:4px 8px;border-radius:7px;font-size:12px;margin:0 0 7px}
.fx .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:15px 0}
.fx .tabs button{flex:1;padding:8px 6px;font-size:13px}
.fx .tabs [aria-pressed=true]{background:var(--green-bg);color:var(--green-text);border-color:currentColor}
.fx .result{border-left:3px solid var(--border2);margin:12px 0;padding-left:13px}
.fx .result small{margin:4px 0}
.fx .panel button{background:var(--bg)}
.fx .panel button.primary{background:#086555}
`;
document.head.append(styles);
const home=['C01','C02','C03','T01','H01'];
const guided=['C04','C05','C06','C09','L01','L02','L03'];
const restricted=['C07','C08','C10','L04'];
const fields={
 T01:['cm',2,45], C03:['s',2,30], C09:['s',2,10],
 C06:['°',2,180],L01:['s',2,3600],L02:['s',1,3600],L03:['s',1,3600]
};
// Una observación orienta una práctica, nunca determina un diagnóstico.
const choices={
 C01:['Se levanta el talón','Me desplazo a un lado','Pierdo control al bajar'],
 C02:['Me desvío a un lado','Cambia pronto la curva lumbar'],
 C03:['Necesito apoyo','Una pierna se siente menos estable'],
 T01:['Menor recorrido cómodo','Los lados difieren'],
 H01:['Arqueo la espalda','Los brazos llegan a distinta altura'],
 C04:['Desplazamiento de la rodilla o la pelvis'],C05:['Diferencia entre lados'],
 C06:['Diferencia de recorrido'],C09:['Pierdo la alineación'],
 L01:['Diferencia de resistencia'],L02:['Dificultad para mantener la postura'],L03:['Dificultad para mantener la postura']
};
const actions={
 ankle:['Tobillo en pared','Sujétate y realiza 5 avances suaves de rodilla por lado con el talón apoyado. Acorta el avance si cambia el apoyo.','ankle1','Repite rodilla a la pared con la misma cinta.'],
 squat:['Sentarse y levantarse','Usa una silla alta y estable. Haz 5 repeticiones lentas con ambos pies apoyados y ayuda de manos si hace falta.','squat','Repite la sentadilla a la misma profundidad cómoda.'],
 hinge:['Bisagra sin carga','De espaldas a una pared cercana, lleva la cadera atrás sin girar el tronco. Haz 5 ensayos cortos.','hinge','Repite el balanceo con idéntica apertura de rodillas.'],
 balance:['Transferencia de peso con apoyo','Sujétate a una encimera y pasa el peso de un pie al otro 4 veces por lado. Mantén ambos pies en el suelo.','balance','Compara el tiempo estable de cada apoyo solo si es seguro.'],
 arms:['Deslizamiento de brazos','Tumbado con las rodillas flexionadas, desliza los brazos hacia arriba sin arquear la espalda. Haz 6 repeticiones cómodas.','floor_slide','Comprueba si las costillas se mantienen estables en la misma posición.']
};
const map={C01:['ankle','squat','squat'],C02:['hinge','hinge'],C03:['balance','balance'],H01:['arms','arms'],T01:['ankle','ankle']};
const names={...Object.fromEntries(Object.entries(tests).map(([id,t])=>[id,t.nombre])),END:'Vuelta a la calma'};
const observed=(id,k)=>['Cómodo y controlado',...(choices[id]||[]),'Molestia o dolor','No concluyente'][k]||'Sin dato';
const reactions=['Mejor','Igual','Peor'];
const safety='Si aparece dolor, hormigueo, inestabilidad o pérdida de fuerza, para. Ante debilidad nueva o progresiva pide atención médica urgente. Con dolor lumbar y pérdida de sensibilidad perineal, cambios de control urinario o intestinal o síntomas en ambas piernas, acude a urgencias.';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>hoyLocal();
const owner=()=>boyleOwner&&boyleOwner===fbUser?.uid?boyleOwner:null;
const key=()=>owner()?'boyle:assessment:1:'+encodeURIComponent(owner()):null;
const fmt=d=>d.split('-').reverse().join('/');
const plus=(day,n)=>fechaMasDias(day,n);
let dialog,scope,day,tab='home',current='',fail=false,notice='',storageVersion='';
function read(){
 const k=key();
 if(!k)return [];
 try{
  const raw=localStorage.getItem(k);
  const a=JSON.parse(raw||'[]');
  if(!Array.isArray(a)||a.some(r=>!r||!Object.hasOwn(names,r.id)||typeof r.uid!=='string'||!/^\d{4}-\d\d-\d\d$/.test(r.date)||!Array.isArray(r.values)))throw Error();
  fail=false;
  return a;
 }catch{fail=true;return []}
}
function valid(){return !!scope&&scope===key()&&today()===day}
function update(change){
 if(!valid()){dialog?.close();return}
 const a=read();
 if(fail)return alert('No se puede leer el historial. No se sobrescribió nada.');
 try{
  if(storageVersion!==localStorage.getItem(scope)){notice='Los registros cambiaron. Revisa los datos antes de guardar.';return show()}
  const next=change(a);
  localStorage.setItem(scope,JSON.stringify(next));
 }catch{return alert('No se pudo guardar. Comprueba el espacio disponible y los permisos del navegador.')}
 show();refresh();
}
function pause(date=today(),rows=read()){
 return rows.some(r=>r.date===date&&r.pain||r.reviewDate===date&&r.review===2);
}
function priority(rows=read()){
 if(pause(today(),rows))return null;
 const seen=new Set();
 for(const r of rows){
  if(!home.includes(r.id)||seen.has(r.id))continue;
  seen.add(r.id);
  if(!r.pain&&r.review!==2&&r.date<=today()&&plus(r.date,28)>today()){
   const a=actions[map[r.id]?.[r.choice-1]];
   if(a)return {r,a};
  }
 }
 return null;
}
const follow=r=>r.date===plus(today(),-1)&&r.review==null;
const due=(r)=>home.includes(r.id)&&!r.pain&&plus(r.date,28)<=today();
const recent=rows=>home.map(id=>rows.find(r=>r.id===id)).filter(Boolean);
const button=(txt,act,cls='')=>'<button type="button" class="'+cls+'" data-fx="'+esc(act)+'">'+esc(txt)+'</button>';
const block=(txt,cls='')=>'<div class="flag '+cls+'">'+txt+'</div>';
function feedback(r){
 const id=r.id;
 if(r.pain||r.review===2)return block('<b>Detén la prueba y evita el gesto que molesta.</b> Si persiste o se repite, busca valoración presencial antes de retomarlo.','stop');
 if(r.values.length===2&&r.values[0]!==r.values[1]&&!r.choice){
  const less=r.values[0]<r.values[1]?'izquierda':'derecha';
  return block('La medida '+less+' es menor. Repite con las mismas condiciones antes de interpretar el cambio. Si la diferencia se mantiene y limita el gesto, anótala en un nuevo registro.');
 }
 if(!r.choice)return block('Mantén el gesto cómodo. No hace falta añadir ejercicios. Repite en las mismas condiciones si necesitas comprobar cambios.');
 if(r.choice>choices[id].length)return block('Resultado no concluyente. Revisa la postura y las condiciones. No se propone ninguna corrección.','caution');
 if(!home.includes(id))return block('Revisa el resultado con quien supervisó la prueba. Acordad qué práctica toleras, la dosis y cuándo repetirla. No se prescribe a partir de una marca aislada.','caution');
 const a=actions[map[id][r.choice-1]];
 return block('<b>Práctica opcional · '+a[0]+'</b><p>'+a[1]+'</p><p>'+a[3]+' Si empeoras, detente. Si es más cómodo, conserva esta variante sin aumentar la carga.</p>','caution');
}
function ready(){
 if(!owner()||pause()||fail||Warmup.response(today()).active)return false;
 const p=boyleRecovery();
 return p.level==='good'&&p.lumbar==='clear'&&!boyleSyncError&&!boylePending[today()]&&boyleDraft?.date!==today()&&navigator.onLine&&p.confidence!=='Baja';
}
function measure(r){
 const f=fields[r.id];
 if(!f||!r.values.length)return '';
 const [unit,n]=f;
 const m=r.values.map((v,j)=>(n===2?(j?'D ':'I '):'')+Number(v).toLocaleString('es-ES')+' '+unit).join(' · ');
 return '<div class="metric">'+m+'</div>'+(n===2?'<small>Diferencia absoluta · '+Math.abs(r.values[0]-r.values[1]).toLocaleString('es-ES',{maximumFractionDigits:2})+' '+unit+' · descriptiva</small>':'');
}
function history(a){
 return a.map((r,j)=>{
  const prior=a.slice(j+1).find(p=>p.id===r.id&&p.values.length&&!p.pain);
  const label=r.id==='END'?reactions[r.choice]:observed(r.id,r.choice);
  const delta=prior&&r.values.length&&!r.pain?r.values.map((v,i)=>{const d=v-prior.values[i];return (d>0?'+':'')+d.toLocaleString('es-ES',{maximumFractionDigits:2})}).join(' / '):'';
  const review=follow(r)?'<p><b>¿Cómo estás hoy respecto a ayer?</b></p><div class="bar">'+reactions.map((t,i)=>button(t,'review:'+r.uid+':'+i)).join('')+'</div>':r.review!=null?'<small>Día siguiente · '+esc(reactions[r.review])+'</small>':'';
  return '<div class="result"><small>'+fmt(r.date)+' · '+esc(names[r.id])+'</small><b>'+esc(label)+'</b>'+measure(r)+(delta?'<small>Cambio desde '+fmt(prior.date)+' · '+delta+' '+fields[r.id][0]+' · solo comparable con el mismo montaje</small>':'')+(r.note?'<p>'+esc(r.note)+'</p>':'')+review+button('Eliminar','delete:'+r.uid,'link remove')+'</div>';
 }).join('')||'<p>Aún no hay registros.</p>';
}
function list(ids,rows){
 return ids.map(id=>{
  const r=rows.find(x=>x.id===id), t=tests[id];
  const status=r?(due(r)?'Revisión pendiente':fmt(r.date))+' · '+observed(id,r.choice):t.acceso==='Observación'?'Sin registrar':t.acceso;
  return '<button class="entry" data-fx="test:'+id+'"><span>'+esc(t.nombre)+'<small>'+esc(status)+'</small></span><i aria-hidden="true">›</i></button>';
 }).join('');
}
function detail(id,rows){
 const t=tests[id],a=rows.filter(r=>r.id===id),r=a[0],pro=guided.includes(id);
 const band='<span class="chip">'+id+' · '+t.acceso+'</span><h2>'+esc(t.nombre)+'</h2>';
 const info='<details><summary>Fuente y límites</summary><p>'+esc(t.fuente)+'</p><p>'+esc(t.limite)+'</p><p>'+esc(t.contraste)+'</p><small>RM · Rebuilding Milo. SB · The Squat Bible. UB · Ultimate Back Fitness and Performance. LD · Low Back Disorders. LF · Lombalgie. B26 · Boyle, 3.ª edición de 2026.</small></details>';
 if(restricted.includes(id))return band+block('Solo consulta. '+(id==='C10'?'Prueba de fuerza con carga para deportistas familiarizados. Requiere entrenador.':'Requiere valoración sanitaria. No la realices por tu cuenta.'),'caution')+'<h3>Qué se observa</h3><p>'+esc(t.registro)+'</p>'+info;
 let body=band+(!pro&&!ready()?block('Solo consulta · registra observaciones previas sin realizar ahora la prueba.','caution'):'')+(pro?block('Solo para anotar un resultado obtenido con supervisión. No realices esta prueba en casa.','caution'):'<p class="muted">'+esc(t.material)+'</p><p>'+esc(t.protocolo)+'</p>')+'<p><b>Observa</b> · '+esc(t.registro)+'</p><small>'+esc(t.fin)+'</small>'+info;
 if(r){
  body+='<h3>Último registro · '+fmt(r.date)+'</h3><b>'+esc(observed(id,r.choice))+'</b>'+measure(r);
  if(ready()||pro||r.pain||r.review===2)body+=due(r)?block('Han pasado cuatro semanas. Repite la observación antes de usar la pauta anterior.','caution'):feedback(r);
  if(!pro&&!r.pain)body+='<small>Revisión orientativa · '+fmt(plus(r.date,28))+'</small>';
 }
 if(!pro)body+='<details><summary>Cuándo parar</summary><p>'+safety+'</p></details>';
 if(!ready()&&!pro)body+=block('Hoy solo puedes consultar o anotar una observación que ya hiciste. Revisa Recovery y cualquier molestia antes de practicar.','caution');
 const f=fields[id];
 const nums=f?'<div class="row">'+Array.from({length:f[1]},(_,j)=>'<label>'+(f[1]===1?'Tiempo':j?'Derecha':'Izquierda')+' ('+f[0]+')<input inputmode="decimal" type="number" step="0.1" min="0" max="'+f[2]+'" name="v"></label>').join('')+'</div>':'';
 const options=['Cómodo y controlado',...choices[id],'Molestia o dolor','No concluyente'];
 body+='<form><h3>'+ (pro?'Anotar informe de hoy':r?'Nuevo registro de hoy':'Registrar hoy')+'</h3><label>Qué has observado<select name="choice" required><option value="">Elige una opción</option>'+options.map((v,k)=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>'+nums+'<label>Condiciones y lado observado<input maxlength="150" name="note" placeholder="Apoyo, postura, altura o variante"></label>'+(pro?'<label><input style="width:auto;min-height:0" type="checkbox" required> Resultado obtenido con supervisión</label>':'')+'<button class="primary wide">Guardar resultado</button><small>Las medidas se omiten si hubo dolor o el resultado fue dudoso.</small></form>';
 return body+(a.length?'<h3>Historial</h3>'+history(a):'');
}
function overview(a){
 const latest=recent(a),q=priority(a),pending=a.filter(follow);
 const tabs=[['home','En casa'],['pro','Supervisión'],['log','Historial']];
 let s='<div class="kicker">Evaluación funcional · '+fmt(today())+'</div><h2>¿Qué quieres comprobar?</h2><p>Elige una prueba relacionada con el movimiento que te interesa. Puedes omitir cualquiera.</p>';
 if(pause(today(),a))s+=block('Molestias registradas. Pausa las pruebas y la fuerza hoy.','stop');
 else if(!ready())s+=block('Modo consulta. Comprueba tu valoración de hoy, la conexión y las indicaciones de Recovery antes de probar movimientos.','caution');
 else if(q)s+=block('<b>Prioridad de hoy · '+q.a[0]+'</b><p>'+q.a[1]+'</p>'+button('Ver motivo','test:'+q.r.id,'link'));
 s+='<div class="tabs">'+tabs.map(([k,t])=>'<button data-fx="tab:'+k+'" aria-pressed="'+(k===tab)+'">'+t+'</button>').join('')+'</div>';
 if(tab==='home'){
  if(pending.length)s+=button('Valorar cómo sigues · '+pending.length+' pendientes','tab:log','wide');
  s+='<p><b>'+latest.length+' de 5</b> con registro · Observaciones sin carga</p><p class="muted">Hazlas solo si te encuentras bien, con apoyo estable y dentro de un recorrido cómodo. Si aparece dolor, para. Repite en las mismas condiciones tras una práctica tolerada o revisa a las cuatro semanas.</p>'+list(home,a);
 }else if(tab==='pro'){
  s+='<p>Registra únicamente resultados obtenidos con supervisión. Las fichas clínicas y de rendimiento son de consulta.</p>'+list(guided,a)+'<h3>Solo consulta</h3>'+list(restricted,a);
 }else{
  s+='<p>Compara cada prueba consigo misma. El cambio entre lados no indica por sí solo un problema. La revisión de sensaciones aparece al día siguiente.</p>'+history(a);
  if(a.length)s+=button('Descargar registros · JSON','export','wide');
 }
 return s+'<div class="line"></div><small>Guardado local por cuenta en este navegador. Fuera de la sincronización y de las copias generales. Las prácticas y el plazo de revisión son propuestas de la aplicación.</small>';
}
function show(){
 if(!valid()){dialog?.close();return}
 const a=read();
 try{storageVersion=localStorage.getItem(scope)}catch{fail=true}
 const body=fail?block('Historial no disponible. Revisa los permisos de almacenamiento.','stop'):current?detail(current,a):overview(a);
 dialog.innerHTML='<header class="bar top">'+(current?button('‹ Volver','back','link'):'<b>Evaluación</b>')+button('Cerrar','close')+'</header><div class="sheet">'+(notice?'<p role="status" class="flag">'+notice+'</p>':'')+body+'<details><summary>Cuándo parar y pedir ayuda</summary><p>'+safety+'</p><small>NHS · Back pain</small></details></div>';
 notice='';dialog.scrollTop=0;
}
function submit(e){
 e.preventDefault();
 if(!valid()){dialog.close();return}
 if(!choices[current])return;
 const f=new FormData(e.target),choice=Number(f.get('choice')),values=f.getAll('v'),pain=choice===choices[current].length+1;
 const skip=choice>choices[current].length;
 if(!skip&&values.some(v=>!v.trim()))return alert('Completa las medidas o selecciona «No concluyente».');
 const r={uid:Date.now().toString(36),date:today(),id:current,choice,values:skip?[]:values.map(Number),pain,note:String(f.get('note')||'').trim().slice(0,150)};
 notice=pain?'Registrado. Pausa las pruebas y la fuerza hoy.':'Resultado guardado. Mañana podrás anotar cómo sigues.';
 update(a=>[r,...a]);
}
function click(e){
 const action=e.target.closest('[data-fx]')?.dataset.fx;
 if(!action)return;
 if(!valid()){dialog.close();paint();return}
 const [cmd,arg,num]=action.split(':');
 if(cmd==='close')return dialog.close();
 if(cmd==='tab'){tab=arg;current=''}
 if(cmd==='test')current=arg;
 if(cmd==='back')current='';
 if(cmd==='delete'){
  if(confirm('¿Eliminar este registro y su seguimiento?'))update(a=>a.filter(r=>r.uid!==arg));
  return;
 }
 if(cmd==='review'){
  notice='Seguimiento guardado.';
  return update(a=>a.map(r=>r.uid===arg&&follow(r)?{...r,review:+num,reviewDate:today()}:r));
 }
 if(cmd==='export'){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,records:read()},null,2)],{type:'application/json'}));
  link.download='Evaluaciones-'+today()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);return;
 }
 if(cmd==='finish'){
  notice='Sensaciones guardadas. Mañana podrás registrar la evolución.';
  return update(a=>[{uid:Date.now().toString(36),date:day,id:'END',values:[],choice:+arg,pain:+arg===2},...a]);
 }
 show();
}
function open(mode='home'){
 if(!owner())return;
 if(!dialog){
  dialog=document.createElement('dialog');dialog.className='fx';dialog.setAttribute('aria-label','Evaluación funcional');
  dialog.addEventListener('click',click);dialog.addEventListener('submit',submit);
  dialog.addEventListener('close',()=>{dialog.replaceChildren();scope=null;notice=''});
  document.body.append(dialog);
 }
 scope=key();day=today();current='';tab=mode;
 if(mode==='end'){
  try{storageVersion=localStorage.getItem(scope)}catch{return alert('Almacenamiento no disponible.')}
  dialog.innerHTML='<header class="bar top"><b>Fin de sesión</b>'+button('Cerrar','close')+'</header><div class="sheet"><h2>¿Cómo terminas?</h2><p>Compara las molestias al acabar con las del inicio. Si hay dolor nuevo o creciente, elige «Peor».</p><div class="bar">'+reactions.map((t,i)=>button(t,'finish:'+i)).join('')+'</div><p class="muted">'+safety+'</p></div>';tab='log';
 }else show();
 dialog.showModal();
}
function paint(){
 const el=document.getElementById('fx-today');
 if(dialog?.open&&!valid())dialog.close();
 if(!el)return;
 el.hidden=!owner()||boyleActiveRecoveryDate()!==today();
 if(el.hidden){el.replaceChildren();return}
 const a=read(),latest=recent(a),pending=a.filter(follow).length,n=latest.filter(due).length;
 el.innerHTML='<div class="bar"><div><div class="kicker">Movimiento · '+latest.length+'/5</div><b>Evaluación funcional</b></div>'+button('Abrir tests','start','primary')+'</div><small>'+(fail?'Almacenamiento no disponible':pause(today(),a)?'Pausa hoy por molestias':n?n+' por revisar · repite solo si estás cómodo':'Pruebas, prácticas y evolución')+'</small>'+(pending?button('¿Cómo sigues hoy? · '+pending,'pending','link'):'');
 el.onclick=e=>{const k=e.target.closest('[data-fx]')?.dataset.fx;if(k)open(k==='pending'?'log':'home')};
}
function refresh(){
 boyleRecoveryUI();
 if(document.getElementById('e-enf')?.style.display==='block')renderEnfBody();
 if(document.getElementById('s-entreno')?.classList.contains('trail-mode'))renderTrailWorkout();
}
function focus(c){
 if(c.easy||!c.blocks||c.proposed||c.daily||!ready())return null;
 const q=priority();
 if(!q)return null;
 const [label,cue,id]=q.a;
 const ids=c.blocks.flatMap(b=>b[1]);
 const same={ankle1:['ankle1','ankle'],floor_slide:['floor_slide','slide','wallslide'],hinge:['hinge','kickstand'],squat:['squat'],balance:['balance']}[id];
 const match=same.find(i=>ids.includes(i));
 return {label,cue,match,reason:names[q.r.id]+' · '+observed(q.r.id,q.r.choice)};
}
function warm(c){
 const q=focus(c);
 if(!q)return '';
 return '<div class="fx">'+block('<div class="kicker">Según tus tests</div><b>'+esc(q.reason)+'</b><p>'+(q.match?'Prioriza la ficha marcada «Test» sin repetirla.':esc(q.label)+' · '+esc(q.cue))+'</p><small>Solo si es cómodo. Repite la observación con el mismo montaje y registra el cambio.</small>')+'</div>';
}
function cool(dayName){
 const p=boyleRecovery();
 if(p.level==='low'||p.lumbar==='limited'||pause())return {label:'Pausa por recuperación o molestias',items:[]};
 if(!['good','mid'].includes(p.level)||!['clear','caution'].includes(p.lumbar))return {label:'Sin pauta hasta completar Recovery',items:[]};
 const items=[{n:'Marcha suave',t:'Si ya has reducido el ritmo al terminar el cardio, omite este paso. Camina en llano solo si resulta cómodo.',tm:'4 min'},{n:'Respiración tranquila',t:'En una postura cómoda, deja que la respiración vuelva a su ritmo sin forzarla.',tm:'1 min'}];
 if(!ready()||p.night||p.d?.turn==='Noche'||Warmup.response(today()).active)return {label:'Vuelta suave · opcional',items};
 const q=priority();
 const upper=(getEjs(dayName)||[]).some(n=>/press|remo|row|jalón|chin.up/i.test(getVarianteActual(n)));
 const overhead=q?q.r.id==='H01':upper;
 items.push(overhead?{n:'Movilidad escapular con apoyo',t:'Sentado, acerca y separa suavemente los omóplatos 5 veces. Evita elevar los hombros.',tm:'1 min'}:{n:'Movilidad de tobillo con apoyo',t:'Con ambas manos en una pared, adelanta la rodilla suavemente sin levantar el talón. 4 veces por lado.',tm:'1 min'});
 return {label:'Vuelta a la calma · opcional',items};
}
function footer(){
 const r=read().find(x=>x.id==='END'&&x.date===today());
 const dest=r?'log':'end';
 return `<div class="fx"><div class="line"></div><small>Adaptación de la app. Sin estiramientos forzados. Detente si hay molestias.</small><button class="wide" type="button" onclick="Functional.open('${dest}')">${r?'Ver sensaciones registradas':'Registrar cómo termino'}</button></div>`;
}
window.addEventListener('storage',e=>{if(owner()&&(!e.key||e.key===key()))refresh()});
return {open,paint,pause,focus,warm,cool,footer};
})();
