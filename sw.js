const C='wasalni-v113';
const VER='113';
const seen=new Map();
self.addEventListener('message',e=>{try{if(e.data&&e.data.ver&&e.source&&e.source.id)seen.set(e.source.id,String(e.data.ver))}catch(_){}});
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(
 caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k))))
 .then(()=>self.clients.claim())
 .then(()=>self.clients.matchAll({type:'window'})).then(cs=>Promise.all(cs.map(c=>{
   if(seen.get(c.id)===VER)return null;                 /* this tab already runs the new build */
   try{return c.navigate(c.url).catch(()=>null)}catch(_){return null}
 })))
)});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;              /* cross-origin (sync topic) always straight to network */
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r})
      .catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
    const cp=resp.clone();caches.open(C).then(c=>c.put(e.request,cp));return resp;
  }).catch(()=>caches.match('./index.html'))));
});
