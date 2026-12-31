const assert=require('node:assert/strict');
const L=require('../trail-garmin-link.js');
const {reconcile}=require('../activity-manager.js');
const day='2026-01-03', other='2026-01-04';
const p=(date=day,cycle=1,n=4)=>({type:'plan',date,cycle,attempt:1,day:n});
const r=(key,cat='carrera',overrides={})=>({key,cat,date:day,src:'G',counted:true,provisional:false,start:1,end:2,...overrides});
const initial=()=>L.apply({},p());
{
 const a=initial();
 assert.equal(L.candidates(a[day],[r('G#1'),r('G#2','caminata'),r('G#3','bici'),r('F#2','carrera',{src:'F'}),r('G#4','carrera',{provisional:true}),r('G#5','carrera',{counted:false}),r('G#6','carrera',{date:other})],a).length,2);
 const late=L.apply({},p(day,3));assert.equal(L.candidates(late[day],[r('G#2','caminata')],late).length,0);
 assert.throws(()=>L.apply(a,p(other)),/otra fecha/);
 assert.throws(()=>L.apply(a,p(day,1,9)),/otra sesión/);
 assert.throws(()=>L.apply({},p('2026-02-31')),/inválido/);
}
{
 let a=initial();const rows=[r('G#1'),r('G#2')];
 a=L.apply(a,{type:'link',date:day,key:'G#1',completion:'partial',at:10},rows);
 assert.equal(L.completed(a,1,1,4),false);
 assert.equal(L.linked(a,1,1,4).link.key,'G#1');
 assert.throws(()=>L.apply(a,{type:'link',date:day,key:'G#2',completion:'complete',at:11},rows));
 assert.throws(()=>L.apply(a,{type:'remove',date:day}));
 a=L.apply(a,{type:'undo',date:day});
 a=L.apply(a,{type:'link',date:day,key:'G#2',completion:'complete',at:12},rows);
 assert.equal(L.completed(a,1,1,4),true);
 assert.equal(L.completed(a,1,1,9),false);
 let b=L.apply(a,p(other,1,9));
 assert.equal(L.candidates(b[other],[r('G#2','carrera',{date:other})],b).length,0);
 assert.equal(initial()[day].link,undefined);
}
{
 let a=initial();const rows=[r('G#1'),r('G#2')];
 a=L.apply(a,{type:'decline',date:day,key:'G#1'},rows);
 assert.deepEqual(L.candidates(a[day],rows,a).map(x=>x.key),['G#2']);
 assert.throws(()=>L.apply(a,{type:'link',date:day,key:'G#1',completion:'complete',at:12},rows));
}
{
 const a=initial();
 const activity={tipo:'trail_running',inicio:day+'T10:00:00Z',fin:day+'T10:30:00Z',duracion_min:30,distancia_km:4,fc_media:135,calorias:200};
 const gar={[day]:{actividades:[{...activity,id:'1'}]}},fit={[day]:{actividadesFitbit:[{...activity,id:'2'}]}};
 const unresolved=reconcile(gar,fit,{});
 assert.equal(L.candidates(a[day],unresolved.rows,a).length,0);
 const resolved=reconcile(gar,fit,{events:{a:{keys:['F#2','G#1'],choice:'G',time:1}}});
 assert.equal(L.candidates(a[day],resolved.rows,a)[0].key,'G#1');
 const excluded=reconcile(gar,fit,{events:{a:{keys:['F#2','G#1'],choice:'F',time:1}}});
 assert.equal(L.candidates(a[day],excluded.rows,a).length,0);
}
console.log('Trail Garmin calendar: 4 suites verified (dates, partial/complete, duplicate/undo, Activity Manager).');

{
 const manual={'1-1-4':{date:day,type:'B'},'1-1-2':{date:other,type:'A'},'1-1-9':{date:day,type:'A'},'9-1-4':{date:day},'1-1-7':{date:day},'<script>':{date:day}};
 const plan=initial(), entries=L.calendarEntries(plan,manual,day);
 assert.deepEqual(entries.map(e=>[e.day,e.status,e.source]),[[4,'complete','manual'],[9,'complete','manual']]);
 assert.equal(entries[0].planned,true);
 const partial=L.apply(plan,{type:'link',date:day,key:'G#1',completion:'partial',at:10},[r('G#1')]);
 const p=L.calendarEntries(partial,manual,day);
 assert.deepEqual([p[0].status,p[0].source,p[0].manual],['partial','garmin',true]);
 let complete=L.apply(partial,{type:'undo',date:day});
 assert.equal(L.calendarEntries(complete,{},day)[0].status,'planned');
 complete=L.apply(complete,{type:'link',date:day,key:'G#1',completion:'complete',at:11},[r('G#1')]);
 assert.equal(L.calendarEntries(complete,{},day)[0].status,'complete');
 assert.equal(L.calendarEntries({},manual,other).length,1);
 assert.equal(L.calendarEntries({},manual,'2026-02-31').length,0);
 assert.equal(L.calendarEntries({}, {},day).length,0);
 const badge=L.calendarBadges(p);
 assert.match(badge,/MC1<br>S2 ◐/);assert.match(badge,/orange-bg/);
 assert.match(L.calendarBadges(L.calendarEntries(complete,{},day)),/S2 ✓/);
 assert.match(L.calendarBadges(L.calendarEntries(plan,{},day)),/S2 ○/);
 assert.equal(L.calendarBadges([]),'');
 assert.equal(L.calendarEntries({[day]:{...plan[day],date:other}}, {}, day).length,0);
 console.log('Trail calendar V107: manual, available dates, planned/partial/complete, no inference, undo, and badges verified.');
}

{
 // Ejecutar el mismo controlador de la app con un DOM mínimo y datos ficticios.
 const vm=require('node:vm'),fs=require('node:fs');
 class Node {
   constructor(tag){this.tagName=tag;this.children=[];this.style={};this.hidden=false;this.dataset={};this.classList={contains:()=>false};}
   append(...nodes){this.children.push(...nodes)}
   replaceChildren(...nodes){this.children=nodes;this.replacements=(this.replacements||0)+1}
   get textContent(){return (this.text||'')+this.children.map(n=>n.textContent||'').join(' ')}
   set textContent(s){this.text=s}
 }
 const detail=new Node('div'), gridBadge=new Node('div'), cell=new Node('div'), cal=new Node('div'), calDetail=new Node('div');
 cal.classList={contains:()=>true};cell.dataset.fecha=day;cell.querySelector=()=>gridBadge;
 const list=new Node('div');const elements={'cal-det-trail':detail,'s-cal':cal,'cal-detalle':calDetail,'trail-links-calendar':list};
 const doc={createElement:tag=>new Node(tag),getElementById:id=>elements[id]||null,querySelectorAll:()=>[cell],querySelector:()=>cell};
 const ctx={document:doc,window:{TrailPlan:{plans:[[6,30,90,8,30]],fmt:n=>n+' s'}},boyleOwner:'owner',fbUser:{uid:'owner'},trailState:()=>({completed:{'1-1-9':{date:other,type:'A'}}}),ActivityUI:{isReady:()=>false},r2Files:{},r2Errors:{},navigator:{onLine:true},hoyLocal:()=>day};
 vm.createContext(ctx);
 vm.runInContext(fs.readFileSync(require.resolve('../trail-garmin-link.js'),'utf8')+';globalThis.UI=TrailLinkUI;',ctx);
 ctx.UI.connect('owner');
 ctx.UI.receive(initial(),true);
 assert.match(gridBadge.innerHTML,/S2 ○/);assert.match(detail.textContent,/MC 1 · Sesión 2 · B · Cuestas/);assert.match(detail.textContent,/Trabajo previsto/);
 const confirmed=L.apply(initial(),{type:'link',date:day,key:'G#1',completion:'complete',at:10},[r('G#1')]);
 ctx.UI.receive(confirmed,true);
 assert.match(gridBadge.innerHTML,/S2 ✓/);assert.match(detail.textContent,/Actividad Garmin vinculada/);
 assert.equal(ctx.UI.planForDate(day).day,4);
 const count=list.replacements;ctx.UI.receive(confirmed,true);ctx.UI.refresh();assert.equal(list.replacements,count);
 ctx.UI.receive(confirmed,false);assert.equal(ctx.UI.canPlan(),true);assert.equal(list.replacements,count);assert.doesNotMatch(list.textContent,/pendiente de verificar/);
 ctx.UI.receive({},false);assert.match(gridBadge.innerHTML,/S2 ✓/);assert.match(list.textContent,/último registro confirmado/);assert.equal(ctx.UI.canPlan(),false);assert.equal(ctx.UI.done(1,1,4),true);
 ctx.UI.receive(confirmed,true);assert.equal(ctx.UI.canPlan(),true);assert.equal(ctx.UI.slotAvailable(other,{cycle:1,attempt:1,day:4}),false);assert.equal(ctx.UI.slotAvailable(other,{cycle:1,attempt:1,day:9}),true);
 ctx.UI.renderCalendarDay(other);
 assert.match(detail.textContent,/Sesión 3/);assert.match(detail.textContent,/manualmente/);
 ctx.UI.renderCalendarDay('2026-01-05');assert.equal(detail.hidden,true);
 ctx.boyleOwner=null;ctx.fbUser=null;ctx.UI.connect(null);assert.equal(gridBadge.innerHTML,'');assert.equal(detail.hidden,true);assert.equal(ctx.UI.planForDate(day),null);
 console.log('Trail calendar V107 UI: real refresh, selected detail, manual source, and logout verified.');
}

assert.deepEqual([2,4,9,12].map(L.sessionNumber),[1,2,3,4]);
assert.equal(L.sessionNumber(1),null);
{const vm=require('node:vm'),fs=require('node:fs'),ctx={window:{}};vm.createContext(ctx);vm.runInContext(fs.readFileSync(require.resolve('../trail-plan.js'),'utf8'),ctx);assert.deepEqual([2,4,9,12].map(ctx.window.TrailPlan.sessionNumber),[1,2,3,4]);assert.deepEqual(Array.from(ctx.window.TrailPlan.sessionIds),[2,4,9,12]);const guide=fs.readFileSync(require.resolve('../trail.html'),'utf8');assert.match(guide,/sessionIds\.forEach\(day/);assert.match(guide,/Sesión '\+sessionNumber\(s.day\)/);const script=guide.match(/<script>([\s\S]*?)<\/script>/)[1];new vm.Script(script);}
console.log('V111: visible sessions 1–4 map to unchanged IDs 2,4,9,12; guide and calendar consistent.');

assert.equal(L.samePlan({b:{date:'x',day:2},a:[4,9]}, {a:[4,9],b:{day:2,date:'x'}}),true);
assert.equal(L.samePlan({a:2},{a:4}),false);
(async()=>{
 const vm=require('node:vm'),fs=require('node:fs');
 let server=initial(),reads=0,writes=0,fail=false;
 const ref={};
 const ctx={document:{getElementById:()=>null},boyleOwner:'owner',fbUser:{uid:'owner'},navigator:{onLine:true},FB_COL_V2:'usuarios_v2',hoyLocal:()=>day,ActivityUI:{isReady:()=>false},r2Files:{},r2Errors:{},
  fbDb:{collection:()=>({doc:()=>ref}),runTransaction:async fn=>fn({get:async()=>{reads++;if(fail)throw Error('offline');return {exists:true,data:()=>({trailGarminPlanV1:server})}},update:()=>{writes++;}})}};
 vm.createContext(ctx);
 vm.runInContext(fs.readFileSync(require.resolve('../trail-garmin-link.js'),'utf8')+';globalThis.UI=TrailLinkUI;',ctx);
 ctx.UI.connect('owner');
 // Primer snapshot provisional: el servidor, no el caché, establece la referencia.
 ctx.UI.receive({},false);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(reads,1);assert.equal(writes,0);assert.equal(ctx.UI.canPlan(),true);assert.equal(ctx.UI.planForDate(day).day,4);
 for(let i=0;i<5;i++)ctx.UI.receive(server,false);
 assert.equal(ctx.UI.canPlan(),true);assert.equal(reads,1);
 // Una modificación real del campo no habilita acciones desde un dato provisional.
 const different=initial();different[day]={...different[day],day:9};
 ctx.UI.receive(different,false);assert.equal(ctx.UI.canPlan(),false);assert.equal(ctx.UI.planForDate(day).day,4);
 server=different;assert.equal(await ctx.UI.verifyPlan(true),true);
 assert.equal(reads,2);assert.equal(writes,0);assert.equal(ctx.UI.planForDate(day).day,9);
 // La transacción comprueba que la asignación del día no cambió realmente.
 server=initial();
 assert.equal(await ctx.UI.removePlan(day),false);assert.equal(writes,0);
 // Si la lectura falla no se confirma la copia provisional.
 ctx.UI.receive({},false);fail=true;assert.equal(await ctx.UI.verifyPlan(true),false);
 assert.equal(ctx.UI.canPlan(),false);assert.equal(ctx.UI.planForDate(day).day,9);
 ctx.boyleOwner=null;ctx.fbUser=null;ctx.UI.connect(null);assert.equal(ctx.UI.planForDate(day),null);
 console.log('V112: metadata unrelated stays ready, server read-only verification, stale plan write protection, offline and logout verified.');
})().catch(err=>{console.error(err);process.exitCode=1;});
