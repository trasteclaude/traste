/* Traste: funciona sin conexión. Primero pide a la red la versión más nueva (sin usar la caché del navegador) y si no hay red, usa la copia guardada. */
const C='traste-v20';
const A=['./','./index.html','./manifest.json','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET')return;
  const nav=q.mode==='navigate',same=new URL(q.url).origin===location.origin;
  const net=nav?fetch(q.url,{cache:'no-store',credentials:'same-origin'}):same?fetch(q,{cache:'no-cache'}):fetch(q);
  e.respondWith(net.then(r=>{if(r.ok&&same&&!/version\.json/.test(q.url)){const cp=r.clone();caches.open(C).then(c=>c.put(nav?'./index.html':q,cp))}return r})
    .catch(()=>caches.match(nav?'./index.html':q).then(r=>r||caches.match('./index.html'))));
});
