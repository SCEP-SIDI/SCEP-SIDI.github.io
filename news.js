/* Le hameau : « Quoi de neuf » + notifications, partagé par les deux applis */
window.HameauNews=(()=>{
let o=null,uid='',open=false,unseen=0;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GROUPS=['Rappels','Appels de fonds','Votes','Réunions','Tâches','Journal','Photos','Dépenses','Remboursements','Budget','Matériel','Outillage'];
const ago=iso=>{const s=(Date.now()-new Date(iso))/1000;if(s<90)return 'à l’instant';if(s<3600)return 'il y a '+Math.round(s/60)+' min';if(s<86400)return 'il y a '+Math.round(s/3600)+' h';const d=Math.round(s/86400);return d<2?'hier':d<7?'il y a '+d+' jours':new Date(iso).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})};
const pushOk=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function css(){if(document.getElementById('hn-css'))return;const s=document.createElement('style');s.id='hn-css';s.textContent=`
.hn-bell{position:relative;min-height:40px;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12);color:#fff;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;white-space:nowrap}
.hn-bell b{display:inline-block;min-width:20px;margin-left:6px;padding:0 6px;border-radius:999px;background:#e8893a;color:#2a1405;font-size:12px;line-height:20px}
.hn-bd{position:fixed;inset:0;background:rgba(10,15,18,.55);z-index:50;display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto}
.hn{background:var(--bg,#fff);color:var(--ink,#1b2226);border-radius:18px;width:min(620px,100%);margin:auto 0;box-shadow:0 20px 60px rgba(0,0,0,.35);font:16px/1.5 Inter,system-ui,sans-serif}
.hn header{background:#6B3D22;color:#fff;border-radius:18px 18px 0 0;padding:18px 20px}.hn h2{margin:0;font:800 26px/1.1 Archivo,Inter,sans-serif}
.hn header p{margin:4px 0 0;opacity:.8;font-size:14px}.hn-b{padding:6px 20px 4px;max-height:60vh;overflow-y:auto}
.hn h3{font-size:14px;color:var(--mute,#5b6870);margin:16px 0 4px;font-weight:700}.hn ul{list-style:none;margin:0;padding:0}
.hn li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:9px 0;border-top:1px solid var(--line,#e1e6e9)}.hn li[data-hid]{grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:start;overflow:hidden;background:var(--card,#fff);user-select:none}.hn .hn-c{display:grid;gap:3px;min-width:0}.hn .hn-c small{color:var(--mute,#667)}.hn-d{margin:16px 0 4px;font-weight:600;font-size:13px;line-height:1;font-family:inherit;color:var(--mute,#667);letter-spacing:.02em}.hn-d:first-child{margin-top:6px}.hn-l li:first-child{border-top:0}.hn-av{width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;background:var(--c,#9aa3a8);color:#fff;font-weight:600;font-size:13px;line-height:1;font-family:inherit;font-style:normal;flex:none;background-size:cover;background-position:center}.hn-av0{background:var(--soft,#e6e8e4);color:var(--mute,#667)}
.hn li small{color:var(--mute,#5b6870);font-size:12px;white-space:nowrap}.hn li a{grid-column:1/-1;font-size:13px;color:inherit}
.hn .ph{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}.hn .ph img{width:64px;height:64px;object-fit:cover;border-radius:8px;background:var(--soft,#f1f4f5)}
.hn-f{display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;padding:14px 20px 18px;border-top:1px solid var(--line,#e1e6e9)}
.hn-f button{min-height:44px;padding:10px 16px;border-radius:10px;border:1px solid var(--line,#e1e6e9);background:var(--bg,#fff);color:var(--ink,#1b2226);font:600 15px Inter,system-ui,sans-serif;cursor:pointer}
.hn-f .ok{background:#6B3D22;border-color:#6B3D22;color:#fff}.hn-m{font-size:13px;color:var(--mute,#5b6870);margin:0;flex-basis:100%}.hn-m:empty{display:none}
.hn-e{color:var(--mute,#5b6870);padding:14px 0}
.hn-s{border:1px solid var(--line,#e1e6e9);border-radius:12px;margin:10px 0;padding:0 12px}.hn-s summary{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;padding:12px 0;cursor:pointer;list-style:none}.hn-s summary::-webkit-details-marker{display:none}.hn-s summary::after{content:'›';margin-left:auto;font-size:20px;transform:rotate(90deg);transition:transform .15s}.hn-s:not([open]) summary::after{transform:none}.hn-s summary b{font-size:17px}.hn-s summary small{flex-basis:100%;color:var(--mute,#5b6870);font-size:13px;order:3}.hn-n{min-width:22px;padding:0 7px;border-radius:999px;background:#6B3D22;color:#fff;font-size:12px;font-weight:700;line-height:22px;text-align:center}
.hn-t{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:var(--mute,#5b6870);margin-right:4px}.hn-mb{width:100%;min-height:44px;margin:0 0 10px;border:1px dashed var(--line,#e1e6e9);border-radius:10px;background:none;color:inherit;font:600 14px Inter,system-ui,sans-serif;cursor:pointer}`;document.head.appendChild(s)}
function bell(){o.onCount?.(unseen);const m=o.mount&&document.querySelector(o.mount);if(!m)return;let b=m.querySelector('.hn-bell');if(!b){b=document.createElement('button');b.className='hn-bell';b.type='button';b.onclick=()=>check(true);m.appendChild(b)}b.innerHTML='Quoi de neuf'+(unseen?`<b>${unseen}</b>`:'')}
async function seen(){if(uid)await o.sb.from('kv').upsert({coll:'seen',id:uid,data:{at:new Date().toISOString()},updated_at:new Date().toISOString()})}
async function check(force){if(!o||open)return;
 const {data:s}=await o.sb.from('kv').select('data').eq('coll','seen').eq('id',uid).maybeSingle();const last=s?.data?.at||null;
 let q=o.sb.from('kv').select('id,data,updated_at').eq('coll','activity').order('updated_at',{ascending:false}).limit(force?60:200);
 if(last&&!force)q=q.gt('updated_at',last);
 const {data:rows,error}=await q;if(error)return;
 for(const r of rows||[])if(r.data?.sched&&!r.data.pushed)o.sb.functions.invoke('notify',{body:{id:r.id}}).catch(()=>{});
 const me=o.getMe?.()||'';let items=(rows||[]).map(r=>({...r.data,id:r.id,at:r.data.at||r.updated_at})).filter(a=>a.text&&(!a.to||!a.to.length||a.to.includes(me)));
 const fresh=items.filter(a=>(!last||a.at>last)&&a.by!==me);unseen=fresh.length;bell();
 if(force){show(fresh,last,false,items.slice(0,60));return}
 if(!last){await seen();if(items.length&&!o.silent)show(items.slice(0,15),null,false);return}
 if(fresh.length&&!o.silent)show(fresh,last,false)}
async function show(items,last,all,hist){open=true;let DIS={};try{DIS=JSON.parse(localStorage.getItem('hn-dis')||'{}')}catch(_){}items=items.filter(a=>!a.id||!DIS[a.id]);
 const td=new Date();const dk=a=>{const d=new Date(a.at),k=d.toDateString(),y=new Date(td-864e5).toDateString();return k===td.toDateString()?'Aujourd’hui':k===y?'Hier':d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())};
 const G=[];items.forEach(a=>{const k=dk(a);let g=G.find(x=>x[0]===k);if(!g)G.push(g=[k,[]]);g[1].push(a)});
 const av=a=>{try{if(a.by&&typeof avh==='function')return avh(a.by,'hn-av')}catch(_){}const n=String(a.by&&typeof nm==='function'?nm(a.by):a.group||'?').replace(/[^\p{L}]/gu,'').slice(0,2).toUpperCase();return `<i class="hn-av hn-av0">${esc(n||'•')}</i>`};
 const hm=a=>{const d=new Date(a.at);return dk(a)==='Aujourd’hui'||dk(a)==='Hier'?d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):ago(a.at)};
 const li=a=>`<li data-hid="${esc(a.id||'')}">${av(a)}<div class="hn-c"><span><b class="hn-t">${esc(a.group||'')}</b> ${esc(a.text)}</span><small>${esc(hm(a))}</small>${a.id?rxHtml('act~'+a.id,/a terminé|terminée|est finie|a fini/i.test(a.text||'')):''}${a.photos?.length?`<span class="ph">${a.photos.slice(0,6).map(p=>`<img data-hp="${esc(p)}" alt="Photo">`).join('')}</span>`:''}${a.url&&a.url.startsWith('/')?`<a href="${esc(a.url)}"${a.ref?` data-ref="${esc(JSON.stringify(a.ref))}"`:''}>${o.onLink?'Ouvrir':({comptes:'Voir dans les comptes',vie:'Voir dans la vie du hameau'})[a.app]||'Voir dans le chantier'} →</a>`:''}</div></li>`;
 let shown=0;const body=G.map(([k,l])=>{const h=`<h3 class="hn-d">${esc(k)}</h3><ul class="hn-l">${l.map(a=>{shown++;return shown>40?'':li(a)}).join('')}</ul>`;return h}).join('');
 const bd=document.createElement('div');bd.className='hn-bd';bd.setAttribute('role','dialog');bd.setAttribute('aria-modal','true');
 bd.innerHTML=`<div class="hn"><header><h2>Quoi de neuf ?</h2><p>${all?'Les dernières nouvelles du hameau':last?'Depuis ta dernière visite, '+esc(ago(last)):'Bienvenue ! Voici les dernières nouvelles'}${items.length?' · glisse une ligne de côté pour l’effacer':''}</p></header>
 <div class="hn-b">${items.length?body:`<p class="hn-e">${last?'Rien de nouveau depuis ta dernière visite.':'Rien de nouveau pour l’instant.'}</p>${hist&&hist.length?'<button type="button" class="hn-mb hn-h">Revoir les dernières nouvelles</button>':''}`}</div>
 <div class="hn-f"><button type="button" class="np" hidden>Recevoir les notifications sur ce téléphone</button><span></span><button type="button" class="ok">${items.length?'Tout marquer comme lu':'Fermer'}</button><p class="hn-m"></p></div></div>`;
 document.body.appendChild(bd);const close=async()=>{bd.remove();open=false;await seen();unseen=0;bell()};
 bd.querySelector('.ok').onclick=close;bd.addEventListener('click',e=>{if(e.target===bd)close()});document.addEventListener('keydown',function k(e){if(e.key==='Escape'&&document.body.contains(bd)){document.removeEventListener('keydown',k);close()}});
 const hb=bd.querySelector('.hn-h');if(hb)hb.onclick=()=>{bd.remove();open=false;show(hist,last,true)};
 // glisser pour effacer
 bd.querySelectorAll('li[data-hid]').forEach(li=>{let x0=null,dx=0;li.addEventListener('pointerdown',e=>{if(e.target.closest('a,button'))return;x0=e.clientX;dx=0;li.style.transition='none'});li.addEventListener('pointermove',e=>{if(x0==null)return;dx=e.clientX-x0;if(Math.abs(dx)>8){li.style.transform=`translateX(${dx}px)`;li.style.opacity=String(Math.max(.2,1-Math.abs(dx)/260))}});
  const end=()=>{if(x0==null)return;x0=null;li.style.transition='transform .2s,opacity .2s,max-height .25s .15s,padding .25s .15s';if(Math.abs(dx)>90){li.style.transform=`translateX(${dx>0?420:-420}px)`;li.style.opacity='0';li.style.maxHeight=li.offsetHeight+'px';requestAnimationFrame(()=>{li.style.maxHeight='0';li.style.paddingTop=li.style.paddingBottom='0'});const id=li.dataset.hid;if(id){try{const D2=JSON.parse(localStorage.getItem('hn-dis')||'{}');D2[id]=Date.now();const ks=Object.keys(D2);if(ks.length>300)ks.sort((a,b)=>D2[a]-D2[b]).slice(0,150).forEach(k=>delete D2[k]);localStorage.setItem('hn-dis',JSON.stringify(D2))}catch(_){}}setTimeout(()=>li.remove(),450)}else{li.style.transform='';li.style.opacity=''}};
  li.addEventListener('pointerup',end);li.addEventListener('pointercancel',end);li.style.touchAction='pan-y'});
 bd.querySelectorAll('a').forEach(a=>a.addEventListener('click',ev=>{if(o.onLink){ev.preventDefault();let r=null;try{r=a.dataset.ref?JSON.parse(a.dataset.ref):null}catch(_){}o.onLink(a.getAttribute('href'),r)}seen();open=false;bd.remove();unseen=0;bell()}));
 const np=bd.querySelector('.np'),m=bd.querySelector('.hn-m');
 if((pushOk()&&Notification.permission!=='granted')||(isIOS&&!standalone)){np.hidden=false;np.onclick=()=>enablePush(m,np)}
 bd.querySelector('.ok').focus();
 const ps=[...bd.querySelectorAll('[data-hp]')];if(ps.length){const {data}=await o.sb.storage.from('tickets').createSignedUrls([...new Set(ps.map(i=>i.dataset.hp))],3600);const u={};(data||[]).forEach(r=>{if(r.signedUrl)u[r.path]=r.signedUrl});ps.forEach(i=>{if(u[i.dataset.hp])i.src=u[i.dataset.hp]})}}
const b64u=s=>{const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
async function subscribe(){const reg=await navigator.serviceWorker.register('/sw.js',{scope:'/'});await navigator.serviceWorker.ready;
 let sub=await reg.pushManager.getSubscription();
 if(!sub){const {data,error}=await o.sb.functions.invoke('notify',{body:{op:'key'}});if(error||!data?.key)throw new Error('Le service de notifications ne répond pas.');sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(data.key)})}
 const j=sub.toJSON();const {error}=await o.sb.from('push_subs').upsert({endpoint:j.endpoint,user_id:uid,person:o.getMe?.()||'',sub:j});if(error)throw error}
async function enablePush(m,btn){const say=t=>{if(m)m.textContent=t};
 if(isIOS&&!standalone){say('Sur iPhone : touche Partager puis « Sur l’écran d’accueil », ouvre l’appli depuis l’icône, puis réessaie ici.');return}
 if(!pushOk()){say('Ce navigateur ne gère pas les notifications.');return}
 try{const p=await Notification.requestPermission();if(p!=='granted'){say('Notifications refusées. Tu peux les autoriser dans les réglages du navigateur pour ce site.');return}
  await subscribe();say('Notifications activées sur cet appareil ✓');if(btn)btn.hidden=true}catch(e){say('Impossible d’activer les notifications : '+(e.message||e))}}
async function log(e){if(!o||!e||!e.text)return;const at=new Date().toISOString(),id=Date.now().toString(36)+Math.random().toString(36).slice(2,7);
 let qh=false;try{const h=+new Intl.DateTimeFormat('fr-FR',{hour:'numeric',hourCycle:'h23',timeZone:'Europe/Paris'}).format(new Date());qh=(h>=22||h<8)&&!e.urgent&&!/⚠️/.test(e.text)}catch(_){}if(qh)e={...e,quiet:true};
 const {error}=await o.sb.from('kv').upsert({coll:'activity',id,data:{...e,app:o.app,by:('by' in e)?e.by:(o.getMe?.()||''),at},updated_at:at});
 if(!error&&!qh)o.sb.functions.invoke('notify',{body:{id}}).catch(()=>{})}
async function init(opts){if(o)return;o=opts;if(window.SCEP_EMBED){try{const {data}=await o.sb.auth.getUser();uid=data?.user?.id||''}catch(_){}return}css();if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(()=>{});try{const {data}=await o.sb.auth.getUser();uid=data?.user?.id||''}catch(_){}
 bell();if(pushOk()&&Notification.permission==='granted'&&!(isIOS&&!standalone))subscribe().catch(()=>{});
 setTimeout(()=>check(false),400)}
// ---------- réactions rapides
const RXE=['👍','❤️','😂','👏','😮'];let RX=null,rxP=null;
const rxCss=()=>{if(document.getElementById('rx-css'))return;const s=document.createElement('style');s.id='rx-css';s.textContent=`.rx{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:6px 0 0;flex-basis:100%}.rx button{font:inherit;font-size:13px;line-height:1;border:1px solid rgba(127,127,127,.3);background:rgba(127,127,127,.08);color:inherit;border-radius:999px;padding:5px 9px;min-height:30px;cursor:pointer}.rx button.on{border-color:#6B3D22;background:rgba(107,61,34,.16);font-weight:700}.rx .rxa{opacity:.75}.rx .rxp{display:inline-flex;gap:2px;background:rgba(127,127,127,.1);border-radius:999px;padding:2px}.rx .rxp button{border:none;background:none;font-size:20px;padding:3px 5px;min-height:34px}`;document.head.appendChild(s)};
const rxMe=()=>o?.getMe?.()||'';
const rxNm=id=>{try{return typeof nm==='function'?nm(id):''}catch(_){return ''}};
function rxLoad(force){if(!o||!o.sb)return Promise.resolve();if(rxP&&!force)return rxP;rxP=(async()=>{try{const {data,error}=await o.sb.from('kv').select('data').eq('coll','react').limit(5000);if(error)return;const R={};for(const r of data||[]){const d=r.data;if(d&&d.k&&d.e&&d.by)(R[d.k]??={})[d.by]=d.e}RX=R;rxPaint()}catch(_){}})();return rxP}
function rxInner(k,pick,bv){const m=(RX&&RX[k])||{},me=rxMe(),c={},who={};for(const b in m){c[m[b]]=(c[m[b]]||0)+1;(who[m[b]]??=[]).push(rxNm(b))}
 return Object.keys(c).map(e=>`<button type="button" class="${m[me]===e?'on':''}" data-re="${e}" title="${esc(who[e].filter(Boolean).join(', '))}" aria-label="${e} ${c[e]}${m[me]===e?' (ta réaction)':''}">${e} ${c[e]}</button>`).join('')+(pick?`<span class="rxp">${RXE.map(e=>`<button type="button" data-re="${e}" aria-label="Réagir ${e}">${e}</button>`).join('')}</span>`:(bv&&!m[me]?`<button type="button" data-re="👏" class="rxbv" aria-label="Dire bravo">👏 Bravo</button>`:'')+`<button type="button" class="rxa" aria-label="Ajouter une réaction">${Object.keys(c).length||bv?'＋':'🙂 Réagir'}</button>`)}
function rxHtml(k,bv){if(!o||!rxMe())return '';rxCss();if(!RX)rxLoad();return `<span class="rx" data-rk="${esc(k)}"${bv?' data-bv="1"':''}>${rxInner(k,false,bv)}</span>`}
function rxPaint(){document.querySelectorAll('.rx[data-rk]').forEach(el=>{if(!el.querySelector('.rxp'))el.innerHTML=rxInner(el.dataset.rk,false,!!el.dataset.bv)})}
document.addEventListener('click',async e=>{const sp=e.target.closest&&e.target.closest('.rx[data-rk]');if(!sp)return;e.preventDefault();e.stopPropagation();const k=sp.dataset.rk;
 if(e.target.closest('.rxa')){sp.innerHTML=rxInner(k,true);return}
 const b=e.target.closest('[data-re]');if(!b||!o)return;const me=rxMe();if(!me)return;const em=b.dataset.re;RX=RX||{};const m=(RX[k]??={}),cur=m[me],id=k+'|'+me;
 try{if(cur===em){delete m[me];sp.innerHTML=rxInner(k,false,!!sp.dataset.bv);await o.sb.from('kv').delete().eq('coll','react').eq('id',id)}else{m[me]=em;sp.innerHTML=rxInner(k,false,!!sp.dataset.bv);await o.sb.from('kv').upsert({coll:'react',id,data:{k,e:em,by:me,at:new Date().toISOString()},updated_at:new Date().toISOString()})}}catch(_){}},true);
setInterval(()=>{if(RX&&!document.hidden)rxLoad(true)},90000);

return {init,log,check,enablePush,pushOk,rxHtml,rxLoad,get unseen(){return unseen}}})();
