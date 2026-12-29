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
