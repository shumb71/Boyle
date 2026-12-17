// Copia privada 1. Solo se ejecuta por petición expresa del usuario.
const Vault = (() => {
  const format='Entreno.private.1', encoder=new TextEncoder(), decoder=new TextDecoder();
  const maps=['recoveryCheckins','warmupV3','bodyCompositionV1','activityManager'];
  const groups=['sesiones','sets','sensores'];
  const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  function check(ok,msg='Copia incompleta o incompatible'){if(!ok)throw Error(msg)}
  function clean(value){
    return JSON.parse(JSON.stringify(value,(k,v)=>{
      check(!['__proto__','prototype','constructor'].includes(k));
      if(/token|password|secret|credential|api[_-]?key|loginhint|sheetsid|authorization|^email$/i.test(k))return undefined;
      return v;
    }));
  }
  function encode(a){
    let out='';for(let i=0;i<a.length;i+=8192)out+=String.fromCharCode(...a.subarray(i,i+8192));
    return btoa(out);
  }
  function decode(s){return Uint8Array.from(atob(s),x=>x.charCodeAt(0))}
  async function key(password,salt){
    const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,
      {name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  }
  async function seal(data,password,uid){
    check(password.length>=12,'Usa al menos 12 caracteres.');
    const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
    const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(format+uid)},
      await key(password,salt),encoder.encode(JSON.stringify(data)));
    return JSON.stringify({format,salt:encode(salt),iv:encode(iv),cipher:encode(new Uint8Array(cipher))});
  }
  async function open(text,password,uid){
    const box=JSON.parse(text);check(box.format===format);
    const salt=decode(box.salt),iv=decode(box.iv);check(salt.length===16&&iv.length===12);
    let bytes;
    try{bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:encoder.encode(format+uid)},
      await key(password,salt),decode(box.cipher))}
    catch{throw Error('Contraseña o cuenta distinta, o archivo alterado.')}
    return validate(clean(JSON.parse(decoder.decode(bytes))));
  }
  function validate(data){
    check(plain(data)&&plain(data.root)&&plain(data.local)&&Number.isFinite(Date.parse(data.created)));
    check(data.root._v>=2&&plain(data.local.sets)&&plain(data.local.historialFechas));
    for(const group of groups){
      check(plain(data[group]));
      for(const [id,row] of Object.entries(data[group])){
        check(id&&id!=='.'&&id!=='..'&&!id.includes('/')&&plain(row));
        if(group==='sesiones')check(id===row.fecha);
        if(group==='sets')check(Array.isArray(row.sets)&&id.startsWith(row.fecha+'_'));
        if(group==='sensores'){
          check(['garmin','fitbit'].includes(id)&&typeof row.payload==='string');
          check(plain(JSON.parse(row.payload).dias));
        }
      }
    }
    for(const k of [...maps,'warmupCycleV2'])if(own(data.root,k))check(plain(data.root[k]));
    return data;
  }
  // Las filas existentes se conservan enteras. No mezclar revisiones de una misma valoración.
  function additions(current,from,depth=0){
    const out={};
    for(const [k,v] of Object.entries(from)){
      if(!own(current,k)){out[k]=v;continue}
      if(!plain(current[k])||!plain(v))continue;
      if(depth===0&&[...maps,'nut','notaDia','planDia','historialFechas','sets','fechaSesiones','garminHist','fitbitHist'].includes(k)
        || depth===1&&['days','targets','events'].includes(k)){
        const sub=additions(current[k],v,depth+1);
        if(Object.keys(sub).length)out[k]={...current[k],...sub};
      }
    }
    return out;
  }
  function session(){
    const uid=fbUser?.uid;
    const guard=()=>check(uid&&_fbLoadReady&&fbReady&&uid===fbUser?.uid&&uid===fbAuth.currentUser?.uid&&uid===boyleOwner,
      'Sesión sin verificar. Vuelve a abrir la aplicación.');
    guard();
    return {uid,guard,root:fbDb.collection(FB_COL_V2).doc(uid)};
  }
  async function capture(ctx){
    ctx.guard();
    const get=async ref=>{
      const snap=await ref.get({source:'server'});
      check(!snap.metadata?.fromCache&&!snap.metadata?.hasPendingWrites,'Hay cambios pendientes. Reintenta en unos segundos.');
      return snap;
    };
    const [main,sessions,sets,...sensors]=await Promise.all([get(ctx.root),get(ctx.root.collection('sesiones')),
      get(ctx.root.collection('sets')),...['garmin','fitbit'].map(k=>get(ctx.root.collection('sensores').doc(k)))]);
    ctx.guard();check(main.exists);
    const data={created:new Date().toISOString(),version:APP_VERSION,local:clean(ST),root:clean(main.data()),sesiones:{},sets:{},sensores:{}};
    delete data.root.updatedAt;
    data.local.historialFechas??={};data.local.sets??={};
    for(const [name,snap] of [['sesiones',sessions],['sets',sets]]){
      snap.forEach(doc=>{
        const row=clean(doc.data());delete row.updatedAt;
        check(!own(Object.prototype,doc.id));data[name][doc.id]=row;
      });
    }
    for(const doc of sensors)if(doc.exists){
      const payload=clean(JSON.parse(doc.get('payload')));
      data.sensores[doc.id]={payload:JSON.stringify(payload)};
    }
    return validate(data);
  }
  function plan(now,old){
    const docs=[];
    for(const group of groups)for(const [id,row] of Object.entries(old[group])){
      if(!own(now[group],id))docs.push({group,id,row});
    }
    const root=additions(now.root,old.root);
    const local=additions(now.local,old.local);
    return {root,local,docs};
  }
  function summary(data){
    const n=x=>Object.keys(x||{}).length;
    return [new Date(data.created).toLocaleString('es-ES'),n(data.sesiones)+' sesiones · '+n(data.sets)+' documentos de series',
      n(data.root.recoveryCheckins)+' valoraciones · '+n(data.root.bodyCompositionV1?.days)+' días de composición',
      n(data.root.warmupV3)+' calentamientos · '+n(data.root.activityManager?.events)+' decisiones de actividad',
      n(data.sensores)+' sensores · '+n(data.local.historialFechas)+' sesiones locales'].join('\n');
  }
  async function apply(ctx,now,old){
    const {root,docs}=plan(now,old);
    check(docs.length<=400,'Más de 400 documentos pendientes. Se cancela para evitar una restauración parcial.');
    ctx.guard();
    if(docs.length||Object.keys(root).length)await fbDb.runTransaction(async tx=>{
      ctx.guard();
      const fresh=await tx.get(ctx.root);
      check(fresh.exists,'Configuración ausente. Se cancela la restauración.');
      const current=fresh.data();
      // Recalcular con el documento actual para preservar tipos y campos que no se exportan.
      const reviewed=clean(current);delete reviewed.updatedAt;
      check(JSON.stringify(reviewed)===JSON.stringify(now.root),'La configuración ha cambiado. Revisa de nuevo la copia.');
      const refs=docs.map(d=>ctx.root.collection(d.group).doc(d.id));
      const rows=await Promise.all(refs.map(r=>tx.get(r)));
      ctx.guard();
      check(!rows.some(s=>s.exists),'Otro dispositivo ha añadido registros. Vuelve a revisar la copia.');
      const patch=additions(current,old.root);
      if(Object.keys(patch).length)tx.update(ctx.root,patch);
      docs.forEach((d,i)=>tx.set(refs[i],d.group==='sensores'?d.row:{...d.row,updatedAt:firebase.firestore.FieldValue.serverTimestamp()}));
    });
    ctx.guard();
    const merged={...ST,...additions(ST,old.local)};
    try{localStorage.setItem('jose_v9',JSON.stringify(merged))}
    catch{throw Error('La fase remota terminó. Falta espacio local. Conserva ambas copias.')}
    ST=merged;
  }
  function download(text,tag){
    const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
    a.href=url;a.download='Entreno_'+tag+'_'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
    a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  async function verified(data,password,ctx){
    const text=await seal(data,password,ctx.uid);
    const read=await open(text,password,ctx.uid);
    check(JSON.stringify(read)===JSON.stringify(data),'No coincide la verificación de la copia.');
    ctx.guard();return text;
  }
  let busy=false;
  async function action(mode){
    if(busy)return;
    const el=id=>document.getElementById('vault-'+id),status=el('status');
    busy=true;status.textContent='Verificando…';
    try{
      const ctx=session(),password=el('pass').value;
      check(password.length>=12,'Introduce tu contraseña de al menos 12 caracteres.');
      if(mode==='save'){
        check(password===el('repeat').value,'Las contraseñas no coinciden.');
        const data=await capture(ctx),text=await verified(data,password,ctx);
        download(text,'integral');status.textContent='Copia cifrada y comprobada. Revisa Descargas.\n'+summary(data);return;
      }
      const file=el('file').files[0];check(file,'Selecciona una copia cifrada.');
      const old=await open(await file.text(),password,ctx.uid);
      ctx.guard();
      const now=await capture(ctx),p=plan(now,old);
      const review=summary(old)+'\nSe añadirían '+p.docs.length+' documentos y cambios en '+Object.keys(p.root).length+' apartados remotos y '+Object.keys(p.local).length+' locales. Los registros existentes tienen prioridad.';
      status.textContent=review;
      if(mode==='restore'&&!p.docs.length&&!Object.keys(p.root).length&&!Object.keys(p.local).length){
        status.textContent=review+'\nSin registros pendientes.';return;
      }
      if(mode!=='restore'||!confirm(review+'\n¿Preparar una copia previa con esta contraseña?'))return;
      const before=await verified(now,password,ctx);
      download(before,'antes_de_restaurar');
      if(!confirm('Comprueba que se ha descargado la copia previa. ¿Confirmas que la tienes y quieres añadir los registros ausentes?'))return;
      await apply(ctx,now,old);
      status.textContent='Restauración aditiva terminada. Vuelve a abrir Entreno para sincronizar las vistas.';
    }catch(e){status.textContent=e.name==='SyntaxError'?'Archivo JSON no válido.':e.message}
    finally{busy=false;el('pass').value='';el('repeat').value=''}
  }
  return {action,clean,validate,seal,open,plan,capture,apply,additions};
})();
if(typeof module!=='undefined')module.exports=Vault;
