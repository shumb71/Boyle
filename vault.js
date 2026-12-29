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
  async function unpack(text,password,uid){
    const box=JSON.parse(text);check(box.format===format);
    const salt=decode(box.salt),iv=decode(box.iv);check(salt.length===16&&iv.length===12);
    let bytes;
    try{bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:encoder.encode(format+uid)},
      await key(password,salt),decode(box.cipher))}
    catch{throw Error('Contraseña o cuenta distinta, o archivo alterado.')}
    return clean(JSON.parse(decoder.decode(bytes)));
  }
  async function open(text,password,uid){
    return validate(await unpack(text,password,uid));
  }
  function writeAssessment(data,password,uid){
    return seal(data,password,'assessment-v1:'+uid);
  }
  async function readAssessment(text,password,uid){
    const value=await unpack(text,password,'assessment-v1:'+uid);
    check(value?.schema===2 && Array.isArray(value.rows) && Array.isArray(value.removed));
    return value;
  }
  function validate(data){
    check(plain(data)&&plain(data.root)&&plain(data.local)&&Number.isFinite(Date.parse(data.created)));
    check(data.root._v>=2,'No se reconoce la versión de la configuración remota.');
    check(plain(data.local.sets)&&plain(data.local.historialFechas),'El historial local tiene un formato incompatible.');
    for(const group of groups){
      check(plain(data[group]));
      for(const [id,row] of Object.entries(data[group])){
        check(id&&id!=='.'&&id!=='..'&&!id.includes('/')&&plain(row));
        if(group==='sesiones')check(id===row.fecha,'Hay sesiones con fecha o identificador incompatible. No se ha omitido ningún registro.');
        if(group==='sets')check(Array.isArray(row.sets)&&id.startsWith(row.fecha+'_'),'Hay series con formato o identificador incompatible. No se ha generado una copia parcial.');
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
    const get=async (ref,label)=>{
      let timer,snap;
      try{
        snap=await Promise.race([ref.get({source:'server'}),new Promise((_,reject)=>{
          timer=setTimeout(()=>reject(Error('La lectura tardó más de 30 segundos. Vuelve a intentarlo.')),30000);
        })]);
      }catch(e){
        if(e.code==='permission-denied')throw Error('Firebase ha denegado la lectura de '+label+'.');
        if(e.code==='unavailable')throw Error('No hay conexión para leer '+label+'.');
        throw e;
      }finally{clearTimeout(timer)}
      check(!snap.metadata?.fromCache&&!snap.metadata?.hasPendingWrites,'Hay cambios pendientes. Reintenta en unos segundos.');
      return snap;
    };
    const [main,sessions,sets,...sensors]=await Promise.all([get(ctx.root,'configuración'),get(ctx.root.collection('sesiones'),'sesiones'),
      get(ctx.root.collection('sets'),'series'),...['garmin','fitbit'].map(k=>get(ctx.root.collection('sensores').doc(k),k))]);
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
  function batches(docs){
    const chunks=[];let size=0,chunk=[];
    for(const d of docs){
      const bytes=encoder.encode(JSON.stringify(d)).length;
      if(chunk.length&&(chunk.length>=50||size+bytes>2000000)){
        chunks.push(chunk);chunk=[];size=0;
      }
      chunk.push(d);size+=bytes;
    }
    if(chunk.length)chunks.push(chunk);
    return chunks;
  }
  function same(a,b){
    if(a===b)return true;
    if(!a||!b||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
    return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>own(b,k)&&same(a[k],b[k]));
  }
  // Cada intento vuelve a leer el servidor. Solo se recuperan las claves ausentes.
  async function apply(ctx,now,old,progress=()=>{}){
    ctx.guard();validate(old);
    const {root,docs}=plan(now,old),chunks=batches(docs);
    let completed=0;
    try{
      for(const [index,chunk] of chunks.entries()){
        ctx.guard();
        progress('Lote '+(index+1)+' de '+chunks.length+' · '+completed+' de '+docs.length+' documentos confirmados',completed,docs.length);
        await fbDb.runTransaction(async tx=>{
          ctx.guard();
          const refs=chunk.map(d=>ctx.root.collection(d.group).doc(d.id));
          const rows=await Promise.all(refs.map(r=>tx.get(r)));
          ctx.guard();
          check(!rows.some(s=>s.exists),'Otro dispositivo ha añadido registros.');
          chunk.forEach((d,i)=>tx.set(refs[i],d.group==='sensores'?d.row:{...d.row,updatedAt:firebase.firestore.FieldValue.serverTimestamp()}));
        });
        completed+=chunk.length;
      }
      ctx.guard();
      if(Object.keys(root).length)await fbDb.runTransaction(async tx=>{
        const fresh=await tx.get(ctx.root);
        ctx.guard();check(fresh.exists,'Configuración ausente.');
        const current=fresh.data(),reviewed=clean(current);delete reviewed.updatedAt;
        check(same(reviewed,now.root),'La configuración ha cambiado.');
        const patch=additions(current,old.root);
        if(Object.keys(patch).length)tx.update(ctx.root,patch);
      });
      ctx.guard();
      progress('Verificando '+completed+' documentos y los apartados recuperados…',completed,docs.length);
      const after=await capture(ctx);
      ctx.guard();
      for(const d of docs)check(same(after[d.group][d.id],d.row),'El contenido recuperado no coincide con la copia.');
      for(const k of Object.keys(root))check(same(after.root[k],root[k]),'Un apartado remoto cambió durante la recuperación.');
      const remaining=plan(after,old);
      check(!remaining.docs.length&&!Object.keys(remaining.root).length,'Quedan registros remotos pendientes.');
      const merged={...ST,...additions(ST,old.local)};
      const serialized=JSON.stringify(merged);
      localStorage.setItem('jose_v9',serialized);
      check(localStorage.getItem('jose_v9')===serialized,'No se pudo verificar el almacenamiento local.');
      ST=merged;
      return completed;
    }catch(error){
      const reason=error.code==='permission-denied'?'Firebase denegó el acceso.':error.message;
      throw Error('Restauración sin verificar. '+completed+' de '+docs.length+' documentos confirmados. '+reason+
        ' Conserva ambas copias. Para reanudar, vuelve a seleccionar la copia original y revisa los registros pendientes. Los existentes se conservan.');
    }
  }
  const ui=id=>document.getElementById('vault-'+id);
  let link=null,stop=null;
  function reset(keepFile=false){
    if(stop)stop(false);
    if(link)URL.revokeObjectURL(link);
    link=null;
    if(!ui('options'))return;
    ui('options').hidden=true;
    ui('direct').removeAttribute('href');
    ui('picker').onclick=null;
    ui('verify').onchange=null;
    ui('cancel').onclick=null;
    ui('status').textContent='';
    if(!keepFile)ui('file').value='';
    for(const k of ['pass','repeat','verify','recover'])ui(k).value='';
  }
  function download(text,tag){
    const blob=new Blob([text],{type:'application/json'});
    const url=link=URL.createObjectURL(blob);
    const name='Entreno_'+tag+'_'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';
    const a=ui('direct'),picker=ui('picker'),before=tag==='antes_de_restaurar';
    a.href=url;a.download=name;
    picker.hidden=typeof window.showSaveFilePicker!=='function';
    picker.onclick=async()=>{
      try{
        const handle=await window.showSaveFilePicker({suggestedName:name,types:[{description:'JSON cifrado',accept:{'application/json':['.json']}}]});
        if(link!==url)return;
        const stream=await handle.createWritable();
        await stream.write(blob);await stream.close();
        if(link===url)ui('status').textContent=before?'Copia guardada. Selecciónala para verificarla.':'Archivo guardado.';
      }catch(e){
        if(link===url)ui('status').textContent=e.name==='AbortError'?'Guardado cancelado. Puedes repetirlo.':'Usa Descargar JSON directamente.';
      }
    };
    ui('options').hidden=false;ui('before').hidden=!before;
    if(!before)return;
    return new Promise(resolve=>{
      stop=ok=>{stop=null;resolve(ok)};
      ui('cancel').onclick=()=>reset();
      ui('verify').onchange=async()=>{
        const input=ui('verify'),file=input.files[0];input.value='';
        if(!file)return;
        try{
          const same=file.size===blob.size&&await file.text()===text;
          if(link!==url||!stop)return;
          if(same)stop(true);
          else ui('status').textContent='El archivo no coincide. Selecciona la copia previa de esta operación.';
        }catch{if(link===url)ui('status').textContent='No se pudo leer el archivo. Vuelve a seleccionarlo.'}
      };
    });
  }
  async function verified(data,password,ctx){
    const text=await seal(data,password,ctx.uid);
    const read=await open(text,password,ctx.uid);
    check(JSON.stringify(read)===JSON.stringify(data),'No coincide la verificación de la copia.');
    ctx.guard();return text;
  }
  let busy=false;
  async function action(mode){
    if(busy){ui('status').textContent=stop?'Selecciona la copia previa o pulsa Cancelar restauración.':'Operación en curso. Espera a que termine.';return}
    const el=id=>document.getElementById('vault-'+id),status=el('status');
    const password=el(mode==='save'?'pass':'recover').value,repeat=el('repeat').value,file=el('file').files[0];
    if(password.length<12||mode==='save'&&password!==repeat||mode!=='save'&&!file){
      status.textContent=password.length<12?'Introduce al menos 12 caracteres.':mode==='save'?'Las contraseñas no coinciden.':'Selecciona una copia cifrada.';
      return;
    }
    reset(true);
    busy=true;status.textContent='Verificando…';
    try{
      const ctx=session();
      check(password.length>=12,'Introduce tu contraseña de al menos 12 caracteres.');
      if(mode==='save'){
        check(password===repeat,'Las contraseñas no coinciden.');
        status.textContent='Leyendo sesiones, series y sensores…';
        const data=await capture(ctx);
        status.textContent='Cifrando y comprobando la copia…';
        const text=await verified(data,password,ctx);
        download(text,'integral');status.textContent='Copia cifrada y comprobada. Elige cómo guardarla.\n'+summary(data);return;
      }
      check(file,'Selecciona una copia cifrada.');
      const old=await open(await file.text(),password,ctx.uid);
      ctx.guard();
      const now=await capture(ctx),p=plan(now,old);
      const differences=groups.reduce((n,k)=>n+Object.keys(old[k]).filter(id=>own(now[k],id)&&!same(old[k][id],now[k][id])).length,0);
      const review=summary(old)+ '\nDocumentos ya presentes con contenido distinto: '+differences+'\nSe añadirían '+p.docs.length+' documentos y cambios en '+Object.keys(p.root).length+' apartados remotos y '+Object.keys(p.local).length+' locales. Los registros existentes tienen prioridad.';
      status.textContent='✓ Copia descifrada y validada.\n'+review;
      if(mode==='restore'&&!p.docs.length&&!Object.keys(p.root).length&&!Object.keys(p.local).length){
        status.textContent=review+'\nSin registros pendientes.';return;
      }
      if(mode!=='restore'||!confirm(review+'\n¿Preparar una copia previa con esta contraseña?'))return;
      const before=await verified(now,password,ctx);
      status.textContent='Guarda la copia previa y selecciónala para verificarla. Aún no se ha restaurado nada.';
      const matched=await download(before,'antes_de_restaurar');
      reset(true);
      if(!matched){status.textContent='Restauración cancelada.';return}
      ctx.guard();
      if(!confirm('Copia previa verificada. ¿Añadir los registros ausentes?')){status.textContent='Restauración cancelada.';return}
      const count=await apply(ctx,now,old,(message,n,total)=>{
        status.textContent=message;
        const bar=el('progress');bar.hidden=false;bar.max=total||1;bar.value=n;
      });
      status.textContent='✓ Restauración verificada. '+count+' documentos añadidos. Se conservaron los registros existentes. Vuelve a abrir Entreno para sincronizar las vistas.';
    }catch(e){status.textContent=e.code==='permission-denied'?'Firebase no permite leer o guardar uno de los apartados de la copia.':e.name==='SyntaxError'?'Archivo JSON no válido.':e.message}
    finally{busy=false;el('progress').hidden=true;el('recover').value='';el('pass').value='';el('repeat').value=''}
  }
  return {readAssessment,writeAssessment,action,batches,reset,clean,validate,seal,open,plan,capture,apply,additions};
})();
if(typeof module!=='undefined')module.exports=Vault;
