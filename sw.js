// Giúp trang chạy khi mất mạng.
// index.html và lop6/index.html: có mạng thì luôn lấy bản mới, mất mạng hoặc mạng quá chậm thì dùng bản đã lưu.
// Các file còn lại lấy từ bản đã lưu. Khi thay katex/, icon/ hoặc manifest: tăng số ở KHO.
const KHO='toan9-2';
const FILES=[
 "./",
 "lop6/",
 "lop6/manifest.webmanifest",
 "lop6/icon/apple-touch-icon.png",
 "lop6/icon/icon-192.png",
 "lop6/icon/icon-512.png",
 "manifest.webmanifest",
 "icon/apple-touch-icon.png",
 "icon/icon-192.png",
 "icon/icon-512.png",
 "katex/fonts/KaTeX_AMS-Regular.woff2",
 "katex/fonts/KaTeX_Caligraphic-Bold.woff2",
 "katex/fonts/KaTeX_Caligraphic-Regular.woff2",
 "katex/fonts/KaTeX_Fraktur-Bold.woff2",
 "katex/fonts/KaTeX_Fraktur-Regular.woff2",
 "katex/fonts/KaTeX_Main-Bold.woff2",
 "katex/fonts/KaTeX_Main-BoldItalic.woff2",
 "katex/fonts/KaTeX_Main-Italic.woff2",
 "katex/fonts/KaTeX_Main-Regular.woff2",
 "katex/fonts/KaTeX_Math-BoldItalic.woff2",
 "katex/fonts/KaTeX_Math-Italic.woff2",
 "katex/fonts/KaTeX_SansSerif-Bold.woff2",
 "katex/fonts/KaTeX_SansSerif-Italic.woff2",
 "katex/fonts/KaTeX_SansSerif-Regular.woff2",
 "katex/fonts/KaTeX_Script-Regular.woff2",
 "katex/fonts/KaTeX_Size1-Regular.woff2",
 "katex/fonts/KaTeX_Size2-Regular.woff2",
 "katex/fonts/KaTeX_Size3-Regular.woff2",
 "katex/fonts/KaTeX_Size4-Regular.woff2",
 "katex/fonts/KaTeX_Typewriter-Regular.woff2",
 "katex/auto-render.min.js",
 "katex/katex.min.css",
 "katex/katex.min.js"
];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(KHO).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  // chỉ dọn kho cũ của app này: các trang khác cùng địa chỉ github.io dùng chung bộ nhớ
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('toan9-')&&k!==KHO).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});

async function layTrang(e,trang){
  const kho=await caches.open(KHO);
  const mang=fetch(trang,{cache:'no-cache'}).then(async r=>{
    if(!r.ok) throw new Error('HTTP '+r.status);
    await kho.put(trang,r.clone());
    return r;
  });
  e.waitUntil(mang.catch(()=>{}));
  const cho=new Promise((_,tu)=>setTimeout(()=>tu(new Error('mạng chậm')),4000));
  try{ return await Promise.race([mang,cho]); }
  catch(loi){ return (await kho.match(trang))||mang; }
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin) return;
  const trang=['./','lop6/'].find(t=>{const p=new URL(t,location).pathname;return u.pathname===p||u.pathname===p+'index.html'});
  if(e.request.mode==='navigate'&&trang) e.respondWith(layTrang(e,trang));
  else e.respondWith(caches.open(KHO).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
});
