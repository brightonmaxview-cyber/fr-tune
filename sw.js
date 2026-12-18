const V='fr-tune-f4371aaed047';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// everything is served from the copy kept on the phone; the page is refreshed in the background when online
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){
  // open the saved copy at once (works on the gauge Wi-Fi / no internet); a newer page is fetched quietly for next time
  const net=fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put('./',c));}return res;});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match('./').then(m=>m||caches.match('index.html')).then(m=>m||net));
  return;}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)));
});