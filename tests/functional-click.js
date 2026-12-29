// Simula el clic sobre el botón real de la ficha y conserva los selectores de otras pruebas.
const assert=require('node:assert/strict');
module.exports=function save(modal,data,kind='test'){
 const fragment=modal.innerHTML.match(/<div data-entry="(test|flare)"[\s\S]*?<button type="button" class="primary wide" data-fx="save">[^<]+<\/button>/);
 assert.equal(fragment?.[1],kind);
 const controls=Object.entries(data).flatMap(([name,value])=>{
  if(Array.isArray(value)&&!value.length)return [];
  if(name!=='supervised'||value)assert(fragment[0].includes('name="'+name+'"'),name);
  return [value].flat().map(v=>({name,value:String(v??''),checked:!!v,removeAttribute(){},setAttribute(){},closest:()=>null,focus(){},scrollIntoView(){}}));
 });
 const error={textContent:'',hidden:true};
 const panel={dataset:{entry:kind},querySelector:()=>error,append(){},
  querySelectorAll:s=>s==='[name]'?controls:controls.filter(c=>s==='[name="'+c.name+'"]')};
 const original=modal.querySelector;
 modal.querySelector=s=>s==='[data-entry]'?panel:original?.call(modal,s);
 try{
  modal.clickFn({preventDefault(){},target:{closest:s=>s==='[data-entry]'?panel:{dataset:{fx:'save'}}}});
  if(error.textContent)assert.equal(error.hidden,false);
  else assert.match(modal.innerHTML,/data-saved>.*Ver historial/);
  return error.textContent;
 }finally{modal.querySelector=original}
};
