/* Notifications du hameau */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const CACHE='hameau-v2';
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 const same=u.origin===self.location.origin,lib=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'].includes(u.host);
 if(!same&&!lib)return;
 if(lib){e.respondWith(caches.open(CACHE).then(async c=>{const m=await c.match(r);if(m)return m;const res=await fetch(r);if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}));return}
 e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{if(res.ok){const cl=res.clone();caches.open(CACHE).then(c=>c.put(r,cl))}return res}).catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?new Response('<meta charset=utf-8><p style="font:16px system-ui;padding:20px">Hors connexion : ouvre une première fois cette page avec du réseau pour qu’elle fonctionne ensuite sans.</p>',{headers:{'Content-Type':'text/html'}}):Response.error())))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'Le hameau',{body:d.body||'',icon:'/icon.svg',data:{url:d.url||'/'},tag:d.tag||undefined}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL(e.notification.data?.url||'/',self.location.origin).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(c.url.split('#')[0]===url.split('#')[0]&&'focus' in c){c.navigate(url);return c.focus()}}return self.clients.openWindow(url)}))});
