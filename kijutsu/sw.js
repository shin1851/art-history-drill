// オフラインでも使えるようにするための仕組み（Service Worker）
const CACHE="kijutsu-v1";
const SHELL=["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png", "./milkmaid.webp"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET")return;
  const put=res=>{if(res&&(res.ok||res.type==="opaque")){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res};
  // ページ本体：オンラインなら最新版、オフラインなら保存した版
  if(r.mode==="navigate"){e.respondWith(fetch(r).then(put).catch(()=>caches.match(r).then(m=>m||caches.match("./index.html"))));return}
  // 画像・フォントなど：保存した版をすぐ使い、裏で更新
  e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(put).catch(()=>m);return m||net}));
});
