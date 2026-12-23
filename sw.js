const C='clinic-v12';
const SHELL=['./','./index.html','./manifest.json','./icon.svg'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(async c=>{for(const u of SHELL){try{await c.add(new Request(u,{cache:'reload'}))}catch(x){}}}));
});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    try{
      const res=await fetch(r,{cache:'no-store'});
      if(res&&res.ok){const c=await caches.open(C);c.put(r,res.clone())}
      return res;
    }catch(err){
      const hit=await caches.match(r,{ignoreSearch:true});
      if(hit)return hit;
      if(r.mode==='navigate'){const f=await caches.match('./index.html',{ignoreSearch:true});if(f)return f}
      return new Response('Offline',{status:503,headers:{'content-type':'text/plain'}});
    }
  })());
});
