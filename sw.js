const V='fr-tune-9400749f9733',LIB='fr-lib-10.12.2',T3='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','engine.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));
 caches.open(LIB).then(c=>c.match(T3).then(m=>m||c.add(T3))).catch(()=>{});});   // 3D library of the engine simulator: fetched once, never blocks the app
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==LIB&&!k.startsWith('fr-faces-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// fr-faces-*: the gauge faces the app keeps for the gauge Wi-Fi (no internet there); kept across app versions
// everything is served from the copy kept on the phone; the page is refreshed in the background when online
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 // the sign-in library (fixed version in its address): kept on the phone, so a signed-in app also opens on the gauge Wi-Fi
 if(r.method==='GET'&&(r.url===T3||u.origin==='https://www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))){
  e.respondWith(caches.open(LIB).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res;}))));return;}
 if(r.method!=='GET'||u.origin!==location.origin)return;
 if(r.mode==='navigate'){
  // open the saved copy at once (works on the gauge Wi-Fi / no internet); a newer page is fetched quietly for next time
  const net=fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put('./',c));}return res;});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match('./').then(m=>m||caches.match('index.html')).then(m=>m||net));
  return;}
 e.respondWith(caches.match(r).then(m=>m||fetch(r)));
});