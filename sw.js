const CACHE='slime-ascendant-shell-v62';
const SHELL=['/manifest.webmanifest','/icon.svg','/cover.svg','/polish.css'];
const STATIC_ASSETS=new Set(['/manifest.webmanifest','/icon.svg','/cover.svg','/polish.css']);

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

 // Dados dinâmicos nunca entram no Cache API: saúde do servidor e sessão precisam ser atuais.
 if(url.pathname==='/health'||url.pathname.startsWith('/api/'))return;

 if(request.mode==='navigate'){
  // Nunca servir HTML antigo do cache: o jogo recebe sempre a versão publicada no servidor.
  event.respondWith(fetch(request,{cache:'no-store'}).catch(()=>new Response(
   '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sem conexão</title><main style="font-family:system-ui;padding:24px;color:#fff;background:#07170f;min-height:90vh"><h2>Sem conexão com o jogo</h2><p>Conecte-se à internet e atualize a página para carregar a versão mais recente.</p></main>',
   {status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}}
  )));
  return;
 }

 // Só cacheia os dois recursos estáticos usados pelo shell do aplicativo.
 if(!STATIC_ASSETS.has(url.pathname))return;
 event.respondWith(caches.open(CACHE).then(async cache=>{
  const cached=await cache.match(request);
  if(cached)return cached;
  const response=await fetch(request);
  if(response.ok&&!/\bno-store\b/i.test(response.headers.get('Cache-Control')||'')){
   await cache.put(request,response.clone());
  }
  return response;
 }));
});