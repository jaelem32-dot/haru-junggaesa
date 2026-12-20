// 하루중개사 오프라인 저장: 한 번 열면 인터넷 없이도 열려요.
// 화면(index.html)과 문제는 인터넷이 되면 늘 새로 받고, 안 되면 저장해 둔 것을 써요.
const CACHE='haru-v10';
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png',
 'beer/beer.min.css','beer/material-symbols-rounded.woff2',
 'data/gae.json','data/min.json','data/jung.json','data/gong.json','data/sise.json',
 ...['gae','min','jung','gong','sise'].flatMap(k=>['data/notes_'+k+'.json','data/terms_'+k+'.json'])];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const u=new URL(req.url),same=u.origin===location.origin;
 if(!same&&u.hostname!=='cdn.jsdelivr.net')return;
 const fresh=same&&(req.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname.endsWith('/')||u.pathname.includes('/data/'));
 e.respondWith(caches.open(CACHE).then(async c=>{
  if(fresh){try{const r=await fetch(req,{cache:'no-cache'});if(r.ok)c.put(req,r.clone());return r}catch(err){return (await c.match(req,{ignoreSearch:true}))||(await c.match('index.html'))}}
  const hit=await c.match(req,{ignoreSearch:true});
  const net=fetch(req).then(r=>{if(r.ok||r.type==='opaque')c.put(req,r.clone());return r}).catch(()=>hit);
  return hit||net;
 }));
});
