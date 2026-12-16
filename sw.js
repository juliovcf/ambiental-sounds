// Sube el número de SONIDOS solo si cambian los .mp3: obliga a descargarlos de nuevo (12 MB)
const APP='sonidos-app-v1',SONIDOS='sonidos-mp3-v1';
const CORE=['./','./index.html','./manifest.webmanifest','./gabarito.woff2','./icon-192.png','./icon-512.png','./icon-maskable.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(APP).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
// En github.io todas las apps comparten almacén: se borran solo las cachés propias
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sonidos-')&&k!==APP&&k!==SONIDOS).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.url.endsWith('.mp3')){ // sonidos: primero la copia guardada
    e.respondWith(caches.open(SONIDOS).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.status===200)e.waitUntil(c.put(r,res.clone()));return res}))));
    return}
  // resto: primero la red, para recibir actualizaciones; sin conexión, la copia
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();e.waitUntil(caches.open(APP).then(c=>c.put(r,cp)))}return res})
    .catch(()=>caches.open(APP).then(c=>c.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?c.match('./index.html'):Response.error())))));
});
