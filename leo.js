// Capítulos de LeoMoves. Guía, esquemas y niveles propios de Entreno PRO.
window.LeoLab=(()=>{
 const items=[
 ['Apertura de hombros','Shoulder opener',14,'Hombro',1,'Ganar recorrido sin arquear el tronco','Eleva los brazos solo hasta donde puedas mantener las costillas quietas','Evita encoger los hombros','Eleva un brazo con la espalda apoyada','Alterna los dos lados','Enlaza con el deslizamiento'],
 ['Deslizamiento en compresión','Compression slide',50,'Cadera',2,'Coordinar cadera y apoyo de manos','Apoya las manos, acerca una rodilla al pecho y desliza el pie lentamente al volver','No redondees la espalda para ganar distancia','Ensaya sentado con ambos pies apoyados','Alterna el pie que desliza','Practica la salida hacia el paso inferior'],
 ['Paso por debajo','Step under',119,'Muñeca y cadera',3,'Controlar la transferencia de peso','Desde cuatro apoyos descarga una mano y pasa la pierna contraria por debajo. Gira sobre el pie de apoyo y vuelve despacio','No bloquees el pie ni cargues la muñeca de golpe','Transfiere peso sin levantar las rodillas','Desliza la punta solo unos centímetros','Alterna lados con una pausa central'],
 ['Del paso a la cosaca','Step under to cossack',220,'Cadera y rodilla',4,'Pasar del suelo al apoyo lateral','Tras el paso coloca el pie plano y desplaza el peso hacia esa pierna. Mantén la otra larga y vuelve con las manos cerca del suelo','Evita que la rodilla caiga hacia dentro','Ensaya el cambio lateral de pie con apoyo','Practica la llegada por separado','Vuelve al suelo invirtiendo el recorrido'],
 ['Secuencia completa','Full flow together',328,'Cuerpo completo',4,'Coordinar las cuatro transiciones','Abre hombros, desliza en compresión, pasa la pierna por debajo y termina en cosaca. Recoloca apoyos entre fases','No aceleres para salvar una transición','Repasa cada elemento por separado','Une dos elementos con pausa','Encadena los cuatro a ritmo cómodo']
 ]
 const statuses=['Pendiente','Aprendiendo','Consolidando','Dominado']
 let uid,root,data
 const key=()=> 'boyle.leo.v1.'+uid
 function connect(id){
   root=document.getElementById('leo')
   root.replaceChildren()
   root.open=false
   uid=id
   if(!uid)return
   try{data=JSON.parse(localStorage.getItem(key()))||{fav:[],stage:{},log:[]}}
   catch{root.textContent='Registro local inaccesible';return}
   root.innerHTML=`<summary style="cursor:pointer;font-weight:700">Movement · LeoMoves　›</summary>
   <p>01　Aprende una secuencia · Suelo sin material</p>
   <small>Capítulos originales de LeoMoves. Preparaciones, niveles y dosis de Entreno PRO. Consulta el vídeo antes de practicar. No es tratamiento médico. Para ante dolor, irradiación, hormigueo o pérdida de control.</small>
   <p><select aria-label="Nivel"><option value="">Todos los niveles</option>${[1,2,3,4].map(n=>'<option value="'+n+'">Nivel '+n+'</option>').join('')}</select>
   <select aria-label="Zona"><option value="">Todas las zonas</option>${items.map(a=>'<option>'+a[3]+'</option>').join('')}</select>
   <label><input type="checkbox"> ★ Favoritos</label></p>
   <div id="leoList"></div>
   <h3>Práctica opcional de hoy</h3>
   <select aria-label="Duración">${[5,10,15,20].map(n=>'<option value="'+n+'">'+n+' min</option>').join('')}</select>
   <button id="leoPlan">Preparar sin dolor actual</button>
   <p id="leoResult"></p><small>Historial local por cuenta · Solo en este dispositivo</small><div id="leoLog"></div>`
   const [level,zone,fav,time]=root.querySelectorAll('select,input')
   const el=id=>root.querySelector('#leo'+id)
   function save(){
     try{localStorage.setItem(key(),JSON.stringify(data))}
     catch{alert('No se pudo guardar en este dispositivo')}
     history()
   }
   function history(){
     el('Log').textContent=data.log.slice(0,20).map(([i,t])=>new Date(t).toLocaleDateString('es-ES')+' · '+items[i][0]).join(' / ')||'Sin prácticas registradas'
   }
   function render(){
     el('List').innerHTML=items.map(([es,en,t,z,n,goal,how,error,easy,mid,hard],i)=>{
       if(level.value&&+level.value!==n||zone.value&&zone.value!==z||fav.checked&&!data.fav.includes(i))return ''
       const locked=i>0&&items.slice(0,i).some((_,j)=>data.stage[j]!==3)
       return `<details data-i="${i}" style="padding:12px 0;border-top:1px solid var(--border)">
       <summary>${['🟢','🔵','🟠','🔴'][n-1]} N${n} · ${es}<br><small>${z} · Lumbar estimada ${['baja','media','alta','alta'][n-1]} · ${locked?'🔒 Falta dominar los anteriores':statuses[data.stage[i]||0]}</small></summary>
       <p><a style="color:inherit" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=TbkfJPloJjc&t=${t}s">▶ LeoMoves · ${en} · ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}</a></p>
       <b>${goal}</b><ol>${[easy,mid,how,hard].map(s=>'<li>'+s+'</li>').join('')}</ol>
       <p>${error}. Haz ${i===4?'una secuencia':'2 repeticiones lentas por lado'}. Descansa al menos 40 s. Avanza tras dos sesiones con control y sin molestias durante ni al día siguiente.</p>
       <button data-f>${data.fav.includes(i)?'★ Quitar':'☆ Favorito'}</button>
       <button data-log>✓ Registrar</button>
       <select aria-label="Dominio" ${locked?'disabled':''}>${statuses.map((s,k)=>'<option '+(data.stage[i]===k?'selected':'')+'>'+s+'</option>').join('')}</select></details>`
     }).join('')||'Sin coincidencias'
   }
   for(const f of [level,zone,fav])f.onchange=render
   el('List').onclick=e=>{
     const b=e.target.closest('button')
     if(!b)return
     const i=+b.closest('details').dataset.i
     if(b.hasAttribute('data-f')){
       data.fav=data.fav.includes(i)?data.fav.filter(j=>j!==i):data.fav.concat(i)
       render()
     }else{
       data.log.unshift([i,Date.now()])
       b.textContent='Registrado hoy'
       b.disabled=true
     }
     save()
   }
   el('List').onchange=e=>{
     const i=+e.target.closest('details').dataset.i
     data.stage[i]=e.target.selectedIndex
     if(data.stage[i]<3)for(let j=i+1;j<items.length;j++)delete data.stage[j]
     save()
     render()
   }
   time.onchange=()=>el('Result').textContent=''
   el('Plan').onclick=()=>{
     const r=boyleRecovery()
     el('Result').textContent=r?.lumbar!=='clear'||r.level!=='good'||r.label==='Descanso elegido'
       ?'Solo consulta. Revisa Recovery y el estado lumbar de hoy.'
       :Array.from({length:+time.value/5},(_,k)=>'Bloque '+(k+1)+' · 2 min de vídeo y revisión, 1 min de preparación, 1 min de '+(k%2&&data.stage[0]===3?'deslizamiento sentado':'apertura de hombros')+' (20 s suaves y 40 s de descanso), 1 min de pausa.').join(' ')
   }
   render()
   history()
 }
 return {connect}
})()
