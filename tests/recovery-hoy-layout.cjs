const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const R=require('../recovery2.js');
const date='2026-12-31',now=Date.parse(date+'T12:00:00Z'),stamp=new Date(now).toISOString();
function fixture(overrides={}){
 const dias=Object.fromEntries(Array.from({length:29},(_,i)=>[R.shift(date,-i),{hrv:50,fc_reposo:60,sueno_total_min:450,_sync:{hrv:stamp,fc_reposo:stamp,sueno_total_min:stamp}}]));
 Object.assign(dias[date],overrides);
 const m=R.model({fit:{dias,actualizado:stamp},gar:{dias:{},actualizado:stamp},today:date,now,target:450,check:()=>null,session:()=>null,turn:()=> 'Libre',catG:()=> 'otro',catF:()=> 'otro',hidden:[],signal:()=>null});
 return {...m.evaluate(date),model:m};
}
const normal=fixture(),limited=fixture({hrv:45,fc_reposo:65,sueno_total_min:300}),missing=fixture({hrv:null}),best=fixture({hrv:70,fc_reposo:50});
assert.equal(normal.score,85);
assert.deepEqual(normal.scoreComponents.map(x=>[x.id,x.points,x.max]),[['hrv',30,40],['fc_reposo',15,20],['sueno_total_min',40,40]]);
assert.ok(limited.score<normal.score);
for(const p of [normal,limited,best]){
 const clamp=x=>Math.min(100,Math.max(0,x));
 const previous=Math.round(.4*clamp(75+18*p.hz)+.2*clamp(75-15*p.rz)+.4*p.sleepScore);
 assert.equal(p.score,previous);
 assert.equal(p.score,Math.round(p.scoreComponents.reduce((s,x)=>s+x.points,0)));
}
assert.equal(missing.score,null);assert.equal(missing.scoreComponents[0].points,null);
assert.equal(best.score,100);
const context={Recovery2:R,Date,localStorage:{getItem:()=>null},boyleOwner:'test',hoyLocal:()=>date,boyleRecoveryDateBounds:()=>({today:date,first:R.shift(date,-28)}),boyleActionTiles:()=>'<div>AJUSTES</div>',boyleEscape:String,_botonesTurno:()=>'',console};
vm.createContext(context);
vm.runInContext(fs.readFileSync(require.resolve('../recovery-ui.js'),'utf8')+';globalThis.view=boyleRecoveryHtml;globalThis.reasons=boyleRecoveryScoreReasons;',context);
const parts=context.view(true,normal,[],'parts');
assert.match(parts.summary,/RECOVERY 2\.1/);assert.match(parts.summary,/Qué resta puntos hasta 100/);
assert.match(parts.summary,/−10 pt/);assert.match(parts.summary,/−5 pt/);assert.match(parts.summary,/85 \/ 100/);
assert.doesNotMatch(parts.summary,/Plan de hoy|AJUSTES|Mediciones y media|Disponibilidad<\/strong>/);
assert.doesNotMatch(parts.measurements,/Plan de hoy|AJUSTES/);
assert.match(parts.measurements,/Mediciones y media de 28 días/);assert.match(parts.measurements,/VFC/);
assert.match(parts.source,/Sincronización y calidad de datos/);
assert.match(context.reasons(limited),/VFC por debajo/);assert.match(context.reasons(limited),/Pulso por encima/);assert.match(context.reasons(limited),/Déficit/);
assert.match(context.reasons(missing),/Por qué falta el índice/);assert.match(context.reasons(missing),/Sin cálculo/);
assert.match(context.reasons(best),/Cómo se alcanza el 100/);
const full=context.view(false,normal);assert.match(full,/Plan de hoy/);assert.match(full,/Disponibilidad/);
const html=fs.readFileSync(require.resolve('../index.html'),'utf8');
const hoy=html.slice(html.indexOf('id="s-hoy"'),html.indexOf('<!-- ENTRENO -->'));
const ids=['boyle-hoy','hoy-cycle-card','f-garmin-card','sync-panel-090','boyle-hoy-source','boyle-hoy-checkin','boyle-hoy-measurements'];
let previous=-1;
for(const id of ids){const marker='id="'+id+'"',at=hoy.indexOf(marker);assert.ok(at>previous,id+' fuera de orden');assert.equal(hoy.split(marker).length,2);previous=at}
assert.match(html,/card\.innerHTML=parts\.summary/);assert.match(html,/source\.innerHTML=parts\.source/);assert.match(html,/measurements\.innerHTML=parts\.measurements/);assert.match(html,/boyleRenderCheckinFold\(date,historical\)/);
console.log('Recovery V109: physiological points unchanged, explanations, missing data, 100, compact layout, full view, and DOM order verified.');

assert.doesNotMatch(hoy,/id="trail-links-today"/);
assert.match(hoy,/<details class="card" id="br-checkin-fold">/);
{
 const elements=Object.fromEntries(['boyle-hoy-checkin','br-checkin-fold','br-checkin-content','br-checkin-title','br-checkin-state'].map(id=>[id,{hidden:true,open:false,dataset:{},style:{},replaceChildren(){this.innerHTML=''}}]));
 const c={document:{getElementById:id=>elements[id]},hoyLocal:()=>date,boyleDraft:null,boylePending:{},boyleRemote:{},boyleSyncError:false,boyleCheckin:()=>'<form>Hoy</form>',boyleHistoricalCheckin:d=>'<p>'+d+'</p>'};
 vm.createContext(c);
 const start=html.indexOf('function boyleUpdateCheckinFoldStatus('),end=html.indexOf('function boyleRecoveryUI()',start);
 vm.runInContext(html.slice(start,end)+';globalThis.render=boyleRenderCheckinFold;',c);
 c.render(date,false);assert.equal(elements['br-checkin-fold'].open,false);assert.equal(elements['br-checkin-state'].textContent,'Pendiente');
 elements['br-checkin-fold'].open=true;c.boylePending[date]={};c.render(date,false);
 assert.equal(elements['br-checkin-fold'].open,true);assert.match(elements['br-checkin-state'].textContent,/Guardada/);
 c.boyleDraft={date};c.render(date,false);assert.equal(elements['br-checkin-state'].textContent,'Sin guardar');
 c.render('2026-12-30',true);assert.equal(elements['br-checkin-fold'].open,false);assert.equal(elements['br-checkin-title'].textContent,'Valoración del día');
 c.render(null,false);assert.equal(elements['boyle-hoy-checkin'].hidden,true);assert.equal(elements['br-checkin-content'].innerHTML,'');
}
const program=html.slice(html.indexOf('id="s-ciclo"'),html.indexOf('<!-- PROGRAMA COMPLETO'));
assert.doesNotMatch(program,/id="tab-trail"|id="trail-links-program"|trail-link-date|Planificar en calendario/);
assert.match(program,/Trail · Plan, técnica y análisis/);
assert.match(html,/opciones\.splice\(opciones\.length-1,0,\{k:'Trail'/);
assert.match(html,/TrailLinkUI\.planSlot\(date/);
assert.match(html,/const scheduled=TrailLinkUI\.planForDate\(hoyLocal\(\)\)/);
console.log('V110: Trail removed from Hoy, valuation fold stable across refresh, inline cycle scheduling without Garmin linking in Program.');

assert.match(html,/Sesión \x27\+TrailLinkCore\.sessionNumber\(d\)/);assert.match(html,/Sesión \x27\+TrailLinkCore\.sessionNumber\(day\)/);assert.match(html,/S\x27\+TrailLinkCore\.sessionNumber\(trail.day\)/);
{
 const elements=Object.fromEntries(['ton-chart','ton-resumen','ton-vista','ton-dia'].map(id=>[id,{textContent:'',_html:'',writes:0,set innerHTML(value){this._html=value;this.writes++},get innerHTML(){return this._html}}]));
 let created=0,destroyed=0,last=null,color='#123456';
 function Chart(canvas,config){created++;last={canvas,config};this.destroy=()=>destroyed++}
 const s1={fase:'F1',diaBoyleReal:'D1',ejerciciosRealizados:[{sets:[{p:50,r:5,tipo:'reps'}]}]},s2={fase:'F2',diaBoyleReal:'D2',ejerciciosRealizados:[{sets:[{p:20,r:10,tipo:'reps'}]}]};
 const ctx={document:{body:{},getElementById:id=>elements[id]},ST:{historialFechas:{'2026-12-29':s1,'2026-12-30':s2}},boyleOwner:'owner',Chart,getComputedStyle:()=>({getPropertyValue:()=>color}),calFechaKey:(y,m,d)=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0')};
 vm.createContext(ctx);
 const start=html.indexOf("var _tonChart=null"),end=html.indexOf("renders.cal=function(){",start);
 vm.runInContext(html.slice(start,end)+';globalThis.draw=renderTonelaje;globalThis.vista=tonSetVista;globalThis.dia=tonSetDia;',ctx);
 ctx.draw();assert.equal(created,1);assert.equal(destroyed,0);assert.equal(last.config.options.animation,false);
 assert.deepEqual(Array.from(last.config.data.datasets[0].data),[250,200]);
 const buttons=elements['ton-vista'].writes,summary=elements['ton-resumen'].writes;
 for(let i=0;i<20;i++){ctx.ST.garminHist={changed:i};s1.timestamp=i;ctx.draw();}
 assert.equal(created,1);assert.equal(destroyed,0);assert.equal(elements['ton-vista'].writes,buttons);assert.equal(elements['ton-resumen'].writes,summary);
 s1.ejerciciosRealizados[0].sets[0].p=60;ctx.draw();assert.equal(created,2);assert.equal(destroyed,1);
 assert.deepEqual(Array.from(last.config.data.datasets[0].data),[300,200]);ctx.draw();assert.equal(created,2);
 ctx.vista('sem');assert.equal(created,3);ctx.draw();assert.equal(created,3);
 ctx.dia('D2');assert.equal(created,4);ctx.draw();assert.equal(created,4);
 color='#aaaaaa';ctx.draw();assert.equal(created,5);ctx.draw();assert.equal(created,5);
 elements['ton-chart']={};ctx.draw();assert.equal(created,6);
 ctx.ST.historialFechas={};ctx.draw();assert.equal(destroyed,6);ctx.draw();assert.equal(destroyed,6);
 console.log('V113: 20 identical renders do not redraw; actual tonnage, view, filter, theme and canvas changes update once; empty state stable.');
}
