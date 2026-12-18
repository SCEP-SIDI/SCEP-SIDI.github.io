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
.hn li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:9px 0;border-top:1px solid var(--line,#e1e6e9)}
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
 if(!last){await seen();if(items.length)show(items.slice(0,15),null,false);return}
 if(fresh.length)show(fresh,last,false)}
async function show(items,last,all,hist){open=true;const g={};items.forEach(a=>{(g[a.group||'Autres']??=[]).push(a)});
const SECT=[['Rappels',['Rappels','Problèmes']],['Argent',['Dépenses','Remboursements','Budget','Appels de fonds','Outillage']],['Chantier',['Tâches','Journal','Photos','Matériel','Week-ends']],['Vie',['Corvées','Repas','Courses','Séjours','Présences','Covoiturage','Stocks','Documents','Artisans','Histoire','Livre d’or']],['Décider',['Discussions','Sondages','Votes','Réunions','Décisions']]];
 const secOf=a=>(SECT.find(([,l])=>l.includes(a.group))||[{comptes:'Argent',chantier:'Chantier',vie:'Vie'}[a.app]||'Autres'])[0];
 const S={};items.forEach(a=>{(S[secOf(a)]??=[]).push(a)});const so=[...SECT.map(x=>x[0]),'Autres'].filter(k=>S[k]);const many=items.length>8;
 const pl=(n,w)=>{w=w.toLowerCase();return n+' '+(n>1?(/s$/.test(w)?w:/al$/.test(w)?w.replace(/al$/,'aux'):w+'s'):w)};
 const li=a=>`<li><span><b class="hn-t">${esc(a.group||'')}</b> ${esc(a.text)}</span><small>${esc(ago(a.at))}</small>${a.id?rxHtml('act~'+a.id,/a terminé|terminée|est finie|a fini/i.test(a.text||'')):''}${a.photos?.length?`<span class="ph">${a.photos.slice(0,6).map(p=>`<img data-hp="${esc(p)}" alt="Photo">`).join('')}</span>`:''}${a.url&&a.url.startsWith('/')?`<a href="${esc(a.url)}"${a.ref?` data-ref="${esc(JSON.stringify(a.ref))}"`:''}>${o.onLink?'Ouvrir':({comptes:'Voir dans les comptes',vie:'Voir dans la vie du hameau'})[a.app]||'Voir dans le chantier'} →</a>`:''}</li>`;
 const secHtml=k=>{const l=S[k],sub={};l.forEach(a=>{sub[a.group||'Autres']=(sub[a.group||'Autres']||0)+1});return `<details class="hn-s"${!many||k==='Rappels'?' open':''}><summary><b>${esc(k)}</b><span class="hn-n">${l.length}</span><small>${Object.entries(sub).map(([w,n])=>pl(n,w)).join(' · ')}</small></summary><ul>${l.slice(0,6).map(li).join('')}</ul>${l.length>6?`<ul class="hn-more" hidden>${l.slice(6).map(li).join('')}</ul><button type="button" class="hn-mb">Voir les ${l.length-6} autres</button>`:''}</details>`};
 const bd=document.createElement('div');bd.className='hn-bd';bd.setAttribute('role','dialog');bd.setAttribute('aria-modal','true');
 bd.innerHTML=`<div class="hn"><header><h2>Quoi de neuf ?</h2><p>${all?'Les dernières nouvelles du hameau':last?'Depuis ta dernière visite, '+esc(ago(last)):'Bienvenue ! Voici les dernières nouvelles'}</p></header>
 <div class="hn-b">${so.length?(many?`<p class="hn-m" style="margin:10px 0 0">${items.length} nouveautés, rangées par rubrique. Touche une rubrique pour l’ouvrir.</p>`:'')+so.map(secHtml).join(''):`<p class="hn-e">${last?'Rien de nouveau depuis ta dernière visite.':'Rien de nouveau pour l’instant.'}</p>${hist&&hist.length?'<button type="button" class="hn-mb hn-h">Revoir les dernières nouvelles</button>':''}`}</div>
 <div class="hn-f"><button type="button" class="np" hidden>Recevoir les notifications sur ce téléphone</button><span></span><button type="button" class="ok">OK, j’ai vu</button><p class="hn-m"></p></div></div>`;
 document.body.appendChild(bd);const close=async()=>{bd.remove();open=false;await seen();unseen=0;bell()};
 bd.querySelector('.ok').onclick=close;bd.addEventListener('click',e=>{if(e.target===bd)close()});document.addEventListener('keydown',function k(e){if(e.key==='Escape'&&document.body.contains(bd)){document.removeEventListener('keydown',k);close()}});
 const hb=bd.querySelector('.hn-h');if(hb)hb.onclick=()=>{bd.remove();open=false;show(hist,last,true)};
 bd.querySelectorAll('.hn-mb:not(.hn-h)').forEach(b=>b.onclick=()=>{b.previousElementSibling.hidden=false;b.remove()});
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
