/* Pages: network first, fall back to cache (works offline). Images: cache first. */
const PAGE='gym-page-v1',IMG='gym-img-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(PAGE).then(c=>c.add('./')).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/img/')){e.respondWith(caches.match(r).then(m=>m||fetch(r)));return}
  e.respondWith(fetch(r).then(x=>{const k=x.clone();caches.open(PAGE).then(c=>c.put(r,k));return x}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))))});
