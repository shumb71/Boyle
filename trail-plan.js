window.TrailPlan=(()=>{
const plans=[[8,30,90,6,45],[8,45,90,6,60],[8,60,90,6,20],[6,120,120,6,30],[5,180,120,8,30],[5,240,120,8,45]],goals=['Adaptación al impacto','Consolidar el trote','Primeras cuestas trotando','Aumentar tiempo de carrera','Consolidar resistencia','20 minutos de trote fraccionado'],days=['Fuerza','Carrera A','Fuerza','Cuestas B','Fuerza opcional','Descanso','Recuperación','Fuerza','Carrera A','Movilidad','Fuerza','Cuestas B'];
const sessionIds=[2,4,9,12],sessionNumber=day=>sessionIds.includes(day)?sessionIds.indexOf(day)+1:null;
const fmt=n=>n>=60&&n%60===0?n/60+' min':n+' s';
function guide(a,i){return a?[['Terreno','Pista firme y regular, preferiblemente llana o pendiente suave. Evita piedras sueltas, raíces, peraltes y bajadas corriendo.'],['Técnica','Trote natural, pasos cortos y ligeros, pie cerca del cuerpo, hombros relajados y mirada unos metros por delante. No fuerces el apoyo de antepié ni una cadencia concreta.'],['Intensidad','RPE 3–4/10: puedes hablar en frases completas. Camina si la pendiente te obliga a acelerar la respiración.'],['Precauciones','No busques ritmo ni distancia. Si cambia tu forma de correr, aparece un pinchazo o aumenta el dolor, detén el trote.']]:[['Terreno','Subida regular de aproximadamente 3–5%, sin obstáculos, con espacio seguro para regresar andando. Si es demasiado empinada, elige otra.'],['Técnica',i<2?'Camina cuesta arriba con pasos cortos, ligera inclinación natural desde los tobillos y brazos activos. Evita doblarte por la cintura.':'Trota cuesta arriba con pasos cortos, apoyo bajo el cuerpo, ligera inclinación natural y brazos relajados. No es un sprint.'],['Recuperación','Baja andando, con pasos cortos y controlados; empieza otra repetición solo cuando respires cómodamente.'],['Intensidad y precauciones','RPE 3–4 inicialmente; no superar 5 si ya toleras bien el trote. Evita bajadas rápidas, terreno técnico y esfuerzos máximos. Detén la sesión si aparece dolor creciente o alteración de la marcha.']]}function blocks(items){return items.map(x=>'<div class="step"><strong>'+x[0]+'</strong><p>'+x[1]+'</p></div>').join('')}
function trailWarmup(a){
  return '<h3>1 · Calentamiento · 8 min</h3>'+blocks([
    ['0–3 min · Paseo fácil','Empieza en llano, con los hombros sueltos y pasos cómodos.'],
    ['3–6 min · Marcha activa','Aumenta poco a poco el paso y acompaña con los brazos. Mantén una conversación sin esfuerzo.'],
    ['6–8 min · '+(a?'Prepara el trote':'Prepara la subida'),a?
      'Camina con paso vivo y ligero en terreno regular. Acorta la zancada sin forzar el apoyo.':
      'Acércate a la base de la cuesta andando. Practica pasos cortos y mueve los brazos sin doblarte por la cintura.']
  ])+'<p class="warn">Si aparece un pinchazo, aumenta el dolor o cambia tu forma de caminar, para. Revisa el semáforo antes del bloque principal.</p>';
}

return {plans,goals,days,sessionIds,sessionNumber,fmt,guide,blocks,trailWarmup};
})();