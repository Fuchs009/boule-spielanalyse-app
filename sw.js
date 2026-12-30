'use strict';
const PREFIX='boule-spielanalyse-', CACHE=PREFIX+'1.4.0';
const ROOT=new URL('./',self.registration.scope).href;
const FILES=['pwa.js','extras.js','aufstellung.js','zentrale.js','fuchs.webp','intro.webp','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(f=>new URL(f,ROOT).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  try{await c.addAll([ROOT,...FILES].map(u=>new Request(u,{cache:'reload'})))}
  catch(err){await caches.delete(CACHE);throw err}
})()));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const n of await caches.keys())if(n.startsWith(PREFIX)&&n!==CACHE)await caches.delete(n);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(e.request.mode==='navigate'&&u.href.startsWith(ROOT+'test/'))return e.respondWith(caches.open('boule-spielanalyse_test').then(c=>c.match(ROOT+'test/')).then(r=>r||Response.redirect(ROOT)));
  const key=e.request.mode==='navigate'&&[ROOT,ROOT+'index.html'].includes(u.origin+u.pathname)?ROOT:FILES.find(f=>f===u.origin+u.pathname);
  if(key)e.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(r=>r||fetch(e.request)));
});
