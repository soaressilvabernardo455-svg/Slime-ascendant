const CACHE='slime-ascendant-shell-v65';
const SHELL=['/','/tutorial.js','/manifest.webmanifest','/icon.svg','/cover.svg','/polish.css?v=4'];
const STATIC_PATHS=new Set(['/tutorial.js','/manifest.webmanifest','/icon.svg','/cover.svg','/polish.css']);

self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 if(url.pathname==='/health'||url.pathname==='/presence'||url.pathname.startsWith('/api/'))return;
 if(request.mode==='navigate'){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const response=await fetch(request,{cache:'no-store'});
    if(response.ok)await cache.put(new Request(self.location.origin+'/'),response.clone());
    return response;
   }catch(error){
    const saved=await cache.match('/')||await cache.match('/index.html');
    if(saved)return saved;
    return new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Slime Ascendant offline</title><main style="font-family:system-ui;padding:24px;color:#fff;background:#07170f;min-height:90vh"><h2>Jogo ainda não salvo neste aparelho</h2><p>Abra o Slime Ascendant uma vez com internet para guardar os arquivos e depois poderá jogar offline.</p></main>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}});
   }
  })());
  return;
 }
 if(!STATIC_PATHS.has(url.pathname))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(request,{cache:'no-store'});
   if(response.ok)await cache.put(request,response.clone());
   return response;
  }catch(error){
   const saved=await cache.match(request);
   if(saved)return saved;
   throw error;
  }
 })());
});
