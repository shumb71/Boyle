const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
let day='2026-12-31',uid='synthetic',level='good',d,db=new Map(),seq=0;
const add=(s,n)=>{let t=new Date(s+'T12:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)};
const host={replaceChildren(){this.innerHTML=''}};
const nodes={'fx-today':host,'cal-det-functional':{replaceChildren(){this.innerHTML=''}}};
const w={navigator:{onLine:true},document:{head:{append(){}},body:{append(el){d=el}},
 createElement(){return {setAttribute(){},addEventListener(k,f){this[k+'Fn']=f},showModal(){this.open=true},close(){this.open=false;this.closeFn()},replaceChildren(){this.innerHTML=''}}},
 getElementById(i){return nodes[i]||null}},
 get boyleOwner(){return uid},get fbUser(){return {uid}},boylePending:{},boyleDraft:null,boyleSyncError:false,addEventListener(){},
 hoyLocal:()=>day,fechaMasDias:add,boyleActiveRecoveryDate:()=>day,localStorage:{getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},
 Warmup:{response:()=>({})},boyleRecovery:()=>({level,lumbar:'clear',confidence:'Alta'}),boyleRecoveryUI:()=>w.Functional.paint(),confirm:()=>true};
w.window=w;vm.createContext(w);vm.runInContext(src('functional.js'),w);
w.Date={parse:Date.parse,now:()=>++seq};
const F=w.Functional,click=k=>d.clickFn({target:{closest:()=>({dataset:{fx:k}})}}),save=require('./functional-click.js'),key='boyle:assessment:1:'+uid,rows=()=>JSON.parse(db.get(key)).rows;
F.open();click('test:T01');assert.equal(save(d,{choice:1,v:[7,8],note:'misma cinta; talón apoyado'}),'');
const baseline=rows()[0];assert.equal(baseline.id,'T01');
click('retest:'+baseline.uid);assert(d.innerHTML.includes('Test–Retest'));
assert.match(save(d,{choice:0,v:[8,9],note:'',variant:'normal',sameSetup:false}),/Confirma/);
assert.equal(rows().length,1);
assert.equal(save(d,{choice:0,v:[8,9],note:'',variant:'normal',sameSetup:true}),'');
const retest=rows()[0];assert.equal(retest.retest.baseline,baseline.uid);assert.equal(retest.retest.action,'ankle');assert.equal(retest.note,baseline.note);
assert.equal(F.countDate(day),2);F.paintDate(day);assert.match(nodes['cal-det-functional'].innerHTML,/2 registros/);
click('tab:log');assert.match(d.innerHTML,/Cambio observado \(descriptivo\).*\+1 cm/);
click('tab:evolution');assert.match(d.innerHTML,/Test–Retest inmediatos · 1/);
click('tab:correctives');assert.match(d.innerHTML,/Biblioteca de correctivos/);
click('test:H04');assert.equal(save(d,{choice:1,note:'asimetría observada',v:[]}),'');assert.match(d.innerHTML,/No se indica un ejercicio correctivo aislado/);
click('test:B03');assert.match(d.innerHTML,/50 pulsos\/min/);assert.match(save(d,{choice:0,v:[6],note:'',supervised:true}),/Anota el montaje/);
assert.equal(save(d,{choice:0,v:[6],note:'peso corporal 85 kg; sin lastre; 5 cm',supervised:true}),'');
click('test:L02');assert(!d.innerHTML.includes('data-entry'));
click('test:L03');assert(!d.innerHTML.includes('data-entry'));
click('test:K01');assert(!d.innerHTML.includes('data-entry'));
day=add(day,1);F.paint();F.open('log');assert.match(d.innerHTML,/¿Cómo estás hoy/);
click('review:'+retest.uid+':2');assert(F.pause());level='low';
F.open('correctives');assert.match(d.innerHTML,/Hoy solo consulta/);
assert.equal(F.focus({blocks:[['mov',['ankle1']]]}),null);
day=add(day,1);uid='different';F.paint();assert.equal(F.countDate('2026-12-31'),0);
console.log('V114 · paired test/retest, same setup, optional corrective, safety, supervised performance, separate historical references, calendar and owner isolation verified');
