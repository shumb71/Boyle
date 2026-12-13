"""Construye una demo sin dependencias ni datos personales con los módulos de la rama."""
from pathlib import Path
src=Path('index.html').read_text()
css='\n'.join(line for line in src.splitlines() if line.startswith('.br-') and 'url(' not in line)
demo="""<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Boyle Recovery · vEXT_078-beta.1</title><style>
:root{--bg:white;--border:#dce7ea;--text:#102938;--text2:#405765;--text3:#536770;--green-text:#007665;--orange-text:#ad5505;--red-text:#ad2947;--blue:#0967a4;--blue-text:#095286;--bg2:white;--bg3:#eef4f7;--border2:#d5e0e5;--rs:12px}
*{box-sizing:border-box}body{max-width:620px;margin:auto;background:#edf3f5;color:var(--text);padding:16px;font:15px system-ui}
header{background:#113443;border-radius:20px;padding:20px;color:white}header small{color:#92e7d3;font-weight:700;letter-spacing:1px}
h1{font-size:26px;margin:6px 0}select,button{padding:9px;border-radius:9px;border:1px solid #bdd2dc;background:white;color:#133746;font:inherit;max-width:100%}
header select{width:100%;margin-top:8px}.card{background:white;border-radius:18px;padding:16px;margin-top:12px}
summary,button,select{cursor:pointer}summary{font-weight:650;padding:12px 0}details{border-top:1px solid #dae4e9;margin-top:14px}
.br-metric{margin:8px 0}dt{font-weight:bold}dd{margin:0}small{color:var(--text2)}
"""+css+"""
.br-metric{white-space:normal;overflow-wrap:anywhere;padding:10px;font-size:14px}.br-gauge-value small{font-size:10px}.br-date-nav{margin:15px 0}
</style><header><small>BOYLE / vEXT_078-beta.1</small><h1>Recovery 2.0</h1>
<p>Simulación local con datos ficticios. Elige un caso y compara cómo cambia la propuesta.</p>
<label>Escenario<select id="case" onchange="scenario()"><option>Descanso habitual</option><option>Dos noches cortas y una larga</option><option>Molestias lumbares</option><option>Falta la VFC</option><option>Sin valoración</option><option>Tras dos turnos nocturnos</option><option>Archivo antiguo</option></select></label></header>
<main id="result"></main><script>
"""+Path('recovery2.js').read_text()+'\n;'+src[src.index('function boyleActionTiles('):src.index('function boyleTrainingHtml(')]+Path('recovery-ui.js').read_text()+"""
const boyleOwner='demo',ST={},today=new Date().toISOString().slice(0,10),hoyLocal=()=>today
const catGarmin=()=> 'caminata',catFitbit=catGarmin,recRpeSenal=()=>null,boyleEscape=x=>x,_botonesTurno=()=>''
const box=document.getElementById('case')
let selected=today
const turnoEfectivo=d=>box.selectedIndex===5&&[1,2].some(i=>Recovery2.shift(today,-i)===d)?'Noche':'Libre'
const boyleReadCheckin=d=>d===today&&box.selectedIndex===4?null:{fatigue:1,energy:4,stress:1,pain:d===today&&box.selectedIndex===2?4:0}
function boyleMoveDate(n){const next=n?Recovery2.shift(selected,n):today;if(next<=today&&next>=Recovery2.shift(today,-28))selected=next;boyleRecoveryUI()}
function boyleRecoveryUI(){
 const main=document.getElementById('result')
 main.innerHTML=boyleRecoveryHtml(false,boyleRecovery(selected),Array.from(main.querySelectorAll('details[open]'),e=>e.dataset.brPanel))
}
function scenario(){
 selected=today;sessionStorage.removeItem('r2Rest:demo')
 const dias={},gs={},i=box.selectedIndex
 const actualizado=new Date(Date.now()-(i===6?172800000:0)).toISOString()
 for(let n=0;n<90;n++){
  const d=Recovery2.shift(today,-n)
  dias[d]={hrv:41+Math.round(4*Math.sin(n)),fc_reposo:54+n%4,sueno_total_min:455+n%6*5,pasos:6000+n%5*800}
  gs[d]={actividades:[{tipo:'walking',duracion_min:20+n%6*5}]}
 }
 if(i===1)[550,225,290].forEach((v,n)=>dias[Recovery2.shift(today,-n)].sueno_total_min=v)
 if(i===3)delete dias[today].hrv
 r2Files.fit={dias,actualizado};r2Files.gar={dias:gs,actualizado}
 boyleRecoveryUI()
}
scenario()
</script></html>"""
Path('Recovery-demo.html').write_text(demo)
