/* صندوق — كاش للأصول، وشبكة أولًا للصفحات */
const CACHE='sandouq-v3';
const CORE=['/','/tools-index.json','/assets/style.css','/assets/app.js','/assets/engines.js','/favicon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
function put(req,res){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy)).catch(()=>{});return res;}
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==location.origin) return;
  const isDoc = req.mode==='navigate' || (req.headers.get('accept')||'').indexOf('text/html')>=0;
  if(isDoc){
    e.respondWith(fetch(req).then(res=>put(req,res)).catch(()=>caches.match(req).then(h=>h||caches.match('/'))));
  } else {
    e.respondWith(caches.match(req).then(h=>h||fetch(req).then(res=>put(req,res))));
  }
});
