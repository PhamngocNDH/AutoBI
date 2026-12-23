// Mất mạng vẫn mở được: trang và câu hỏi ưu tiên bản mới trên mạng, hình đã xem thì lấy trong máy.
const KHO='thic1-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(KHO).then(k=>k.addAll(['./','du_lieu.js','manifest.json','icon.png'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ds=>Promise.all(ds.filter(x=>x.startsWith('thic1-')&&x!=KHO).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET'||!e.request.url.startsWith(self.registration.scope)) return;
  const luu=r=>{if(r.ok){const b=r.clone();e.waitUntil(caches.open(KHO).then(k=>k.put(e.request,b)))}return r};
  if(e.request.url.includes('/hinh/')) e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request).then(luu)));
  else e.respondWith(fetch(e.request).then(luu).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
