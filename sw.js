/* Шинэ хувилбар гаргах бүрт VERSION-ийг нэмэгдүүлнэ */
const VERSION='v4';
const CACHE='cfsp-7day-'+VERSION;
const CORE=['./','./index.html','./manifest.webmanifest','./icons/apple-touch-icon.png','./icons/icon-192.png','./icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cfsp-7day-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
const put=(req,res)=>{if(res&&res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(req,cp));}return res;};
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(r.mode==='navigate'){ /* хуудас: сүлжээнээс, 2.5 секундэд ирэхгүй эсвэл офлайн бол хадгалснаас */
    const cached=()=>caches.match('./index.html');
    const net=fetch(r).then(res=>put('./index.html',res));
    e.respondWith(Promise.race([net,new Promise((ok,no)=>setTimeout(()=>no(new Error('timeout')),2500))]).catch(()=>cached().then(h=>h||net)));
    e.waitUntil(net.catch(()=>{}));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>put(r,res))));
});
