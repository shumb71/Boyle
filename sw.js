// Cada versión conserva juntos el HTML y sus módulos locales.
const CACHE='entreno-boyle-v116b1';
const CATALOG='./warmup_catalog.json?v=099r1';
const TRAIL='./trail.html?v=16';
const CORE=['./index.html','./manifest.json',CATALOG,'./trail-plan.js?v=111r1','./trail-fit-ui.js?v=106r1','./trail-performance-ui.js?v=116b1','./trail-garmin-link.js?v=112r1','./sync-panel.js?v=092r1','./vault.js?v=114r1',
  './activity-manager.js?v=85r1','./activity-manager-ui.js?v=105r1','./recovery2.js?v=109r1',
  './functional.js?v=115r1','./warmup.js?v=114r1','./recovery-ui.js?v=114r1','./energy-balance.js?v=85r1','./body-composition.js?v=85r1'];

self.addEventListener('install',event=>{
  // Sin activación forzada. Si falta un módulo sigue funcionando la versión anterior.
  event.waitUntil((async()=>{
    const responses=await Promise.all([...CORE,TRAIL].map(async path=>{
      const response=await fetch(path,{cache:'no-store'});
      const mime=response.headers.get('content-type')||'';
      if(!response.ok||response.redirected||(path!==TRAIL&&!path.endsWith('.html')&&mime.includes('text/html')))
        throw Error('Recurso de actualización no disponible');
      const body=await response.clone().text();
      if(!body.trim()||(/\.js\?/.test(path)&&!/(javascript|ecmascript)/i.test(mime)))throw Error('Módulo no válido');
      if(path==='./index.html'&&(!body.includes('<title>Entreno_V116-beta.1 · 31/12/2026</title>')||!CORE.slice(3).every(p=>body.includes('src="'+p+'"'))))
        throw Error('Versión HTML incompatible');
      if(path==='./manifest.json'&&JSON.parse(body).name!=='Entreno_V116-beta.1')throw Error('Manifiesto incompatible');
      if(path===TRAIL&&!body.includes('function selectTrailDay('))throw Error('Trail incompatible');
      if(path===CATALOG){
        const d=JSON.parse(body);
        if(d.schemaVersion!==1||d.exercises?.length!==43||d.ladder?.length!==10)throw Error('Catálogo incompatible');
      }
      return response;
    }));
    const cache=await caches.open(CACHE);
    await Promise.all([...CORE,TRAIL].map((path,i)=>cache.put(path,responses[i])));
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys
    .filter(key=>key.startsWith('entreno-boyle-v116b')&&key!==CACHE).map(key=>caches.delete(key)))));
});

self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url),scope=self.registration.scope;
  if(!url.href.startsWith(scope))return;
  const page=url.pathname===new URL(scope).pathname||url.pathname===new URL('./index.html',scope).pathname;
  const key=page?'./index.html':[...CORE,TRAIL].find(path=>new URL(path,scope).href===url.href);
  if(!key)return;
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(key)).catch(()=>null)
    .then(hit=>hit||fetch(req,{cache:'no-store'})));
});
