// La Scep · petits détails : le mur qui vit, les phrases du hameau, la nuit, les fenêtres qui glissent,
// les chiffres qui défilent, les brouillons… Chargé après le script principal de /la-scep/.
(function(){
'use strict';
const VB={};window.SCEP_VIBE=VB;
const R=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(_){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const buzz=ms=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(_){}};
const hr=()=>new Date().getHours();
const ms=t=>!t?0:typeof t==='number'?t:(Date.parse(t)||0);
const first=id=>(nm(id)||'').split(/[ &]/)[0];
const pl=(n,a,b)=>n+' '+(n>1?b:a);
const isDark=()=>R.style.colorScheme==='dark'||(!R.style.colorScheme&&matchMedia('(prefers-color-scheme: dark)').matches);
async function put(c,id,data){D[c]=(D[c]||[]).filter(x=>x.id!==id).concat([{id,...data}]);const {error}=await sb.from('kv').upsert({coll:c,id,data,updated_at:new Date().toISOString()});if(error){toast('Enregistrement impossible : '+error.message);throw error}}
const rer=()=>{try{renderHome()}catch(_){}};

// ---------------------------------------------------------------- styles
const css=document.createElement('style');css.textContent=`
.hello .since,.hello .vibe{margin:6px 0 0;font-size:14px;color:var(--mute);line-height:1.4}.hello .vibe{font-style:italic}
.wall .sky{display:block;width:100%;height:auto;margin-top:8px}
.vbcard textarea{width:100%;box-sizing:border-box;font:16px inherit;font-family:inherit;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card);color:var(--ink);margin:8px 0;resize:vertical}
.vbcard .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.vbcard .lnk{margin:0}
.vbcard .pm{display:flex;gap:12px;align-items:center}.vbcard .pm img{width:92px;height:92px;object-fit:cover;border-radius:12px;background:var(--soft);flex:none}
@keyframes vbDrop{0%{transform:translateY(-34px);opacity:0}70%{transform:translateY(2px);opacity:1}100%{transform:none}}
.wall rect.drop{animation:vbDrop .55s cubic-bezier(.3,1.4,.5,1) both;transform-box:fill-box}
@keyframes vbOups{0%{transform:none}40%{transform:translate(3px,5px) rotate(16deg)}100%{transform:translate(2px,4px) rotate(14deg)}}
.wall rect.oups{animation:vbOups .5s ease-out forwards;transform-box:fill-box;transform-origin:left bottom}
@keyframes vbSheet{from{transform:translateY(40px);opacity:.4}to{transform:none;opacity:1}}@keyframes vbVeil{from{opacity:0}to{opacity:1}}
.sheet:not([hidden]){animation:vbSheet .26s cubic-bezier(.2,.9,.3,1.1)}#veil:not([hidden]){animation:vbVeil .2s ease-out}
.sheet.drag{transition:none!important;animation:none}
@keyframes vbFade{from{opacity:0}to{opacity:1}}#home.on,iframe.on{animation:vbFade .2s ease-out}
.top .title{transition:font-size .2s ease}.top.cmp .title{font-size:17px}.top.cmp{box-shadow:0 2px 10px rgba(0,0,0,.08)}
.vbdraft{display:flex;gap:6px 10px;align-items:center;flex-wrap:wrap;background:var(--soft);border-radius:12px;padding:10px 12px;font-size:14px;margin:0 0 12px}.vbdraft span{flex:1;min-width:160px}.vbdraft button{border:0;background:none;color:var(--acc);font:inherit;font-weight:600;padding:6px 4px;min-height:36px;cursor:pointer}
.num,.big3,[data-roll]{font-variant-numeric:tabular-nums}
#hc-photo .phb{touch-action:pan-y}#hc-photo img{-webkit-user-drag:none;user-select:none}
@media(prefers-reduced-motion:reduce){.wall rect.drop,.wall rect.oups,.sheet:not([hidden]),#veil:not([hidden]),#home.on,iframe.on{animation:none}}
`;document.head.appendChild(css);

// ---------------------------------------------------------------- 29 · sombre le soir
VB.night=()=>{let off=false;try{off=localStorage.getItem('scep-night')==='0'}catch(_){}const h=hr();R.style.colorScheme=(h>=21||h<7)&&!off?'dark':''};
VB.night();setInterval(VB.night,300000);

// ---------------------------------------------------------------- 4 · depuis ta dernière visite
const SK='scep-seen';let seen0=LS.get(SK,0);
const markSeen=()=>LS.set(SK,Date.now());VB.seen=()=>seen0;
setTimeout(markSeen,15000);
document.addEventListener('visibilitychange',()=>{if(document.hidden)markSeen();else{const v=LS.get(SK,0);if(Date.now()-v>3*3600e3){seen0=v;rer();setTimeout(markSeen,15000)}}});
function since(){if(!seen0||Date.now()-seen0<3*3600e3||!me)return '';const B=[];
 const T=(D.ch_tasks||[]).filter(t=>t.status==='done'&&ms(t.doneAt)>seen0).length;if(T)B.push(pl(T,'tâche finie','tâches finies'));
 const P=(D.ch_log||[]).filter(l=>ms(l.createdAt||l.at)>seen0&&l.by!==me).reduce((a,l)=>a+(l.photos||[]).length,0);if(P)B.push(pl(P,'photo','photos'));
 const E=(D.expenses||[]).filter(e=>ms(e.createdAt)>seen0&&e.kind!=='transfer'&&e.by!==me);if(E.length){const pp=[...new Set(E.map(e=>e.payer).filter(Boolean))];B.push(pp.length===1&&nm(pp[0])?`${first(pp[0])} a ajouté ${pl(E.length,'dépense','dépenses')}`:pl(E.length,'dépense ajoutée','dépenses ajoutées'))}
 const K=(D.vh_book||[]).filter(b=>ms(b.at)>seen0&&b.by!==me).length;if(K)B.push(pl(K,'mot dans le livre d’or','mots dans le livre d’or'));
 const Q=(D.comments||[]).filter(c=>ms(c.at)>seen0&&c.by!==me).length;if(Q)B.push(pl(Q,'message','messages'));
 return B.length?`<p class="since">Depuis ta dernière visite : ${esc(B.join(', '))}.</p>`:''}

// ---------------------------------------------------------------- 12 · une phrase du hameau
const SEAS=[['Il gèle sûrement là-haut : pense à couper l’eau en partant.','Les châtaigniers dorment, c’est la saison de la taille.'],['Les mimosas fleurissent plus bas dans la vallée.','Encore quelques gelées, les tuyaux s’en souviennent.'],['Les premiers bourgeons pointent sur les châtaigniers.','Les jours rallongent, les week-ends chantier aussi.'],['Les asperges sauvages sortent au bord des chemins.','Les terrasses reverdissent.'],['Les genêts fleurissent jaune sur les pentes.','Les soirées s’allongent sur la terrasse.'],['Les cerises sont mûres, les nuits sont douces.','Bientôt l’été au hameau.'],['Il fait chaud : chantier le matin, rivière l’après-midi.','Les cigales ont pris le relais.'],['Les myrtilles sont mûres sur les crêtes.','Pense à l’eau en partant : il fait sec.'],['Les premières châtaignes commencent à tomber.','La rentrée, et le chantier reprend.'],['Les châtaignes tombent, attention aux bogues.','Saison de la castagnade.'],['Les champignons sortent sous les châtaigniers.','Le premier feu dans le poêle.'],['Il gèle sûrement là-haut : pense à couper l’eau en partant.','Les lauzes givrées le matin.']];
function vibe(){const h=hr(),d=new Date();if(h>=23||h<5)return 'Bonne nuit au hameau 🌙';if(h<8)return 'Le hameau se réveille doucement.';const L=SEAS[d.getMonth()];return L[d.getDate()%L.length]}

// ---------------------------------------------------------------- 14 · qui cuisine ce soir
function cook(now){const m=(D.vh_meals||[]).find(x=>(x.date||x.id)===now);const c=(m?.cook||[]).filter(Boolean);if(c.length)return `Ce soir, ${c.length>1?'ce sont':'c’est'} ${esc(c.map(first).join(' et '))} aux fourneaux 🍲`;if(hr()<19)return 'Personne ne cuisine encore ce soir. <button class="lnk" data-go="venir|repas" style="margin:0;padding:0">Je m’en charge</button>';return ''}

VB.helloExtra=({wa,now})=>{let h=since();if(wa){const c=cook(now);if(c)h+=`<p class="since">${c}</p>`}h+=`<p class="vibe">${esc(vibe())}</p>`;return h};

// ---------------------------------------------------------------- 13 · la nuit sur le mur
VB.sky=()=>{const h=hr();if(!(h>=20||h<6)||!isDark())return '';let r=11,s='';const Rn=()=>(r=(r*9301+49297)%233280)/233280;for(let i=0;i<16;i++){const x=(Rn()*300).toFixed(1),y=(2+Rn()*16).toFixed(1),rr=(.5+Rn()*.9).toFixed(2);s+=`<circle cx="${x}" cy="${y}" r="${rr}" fill="#ECEDE8" opacity="${(.35+Rn()*.6).toFixed(2)}"/>`}
 return `<svg class="sky" viewBox="0 0 340 22" aria-hidden="true">${s}<circle cx="322" cy="11" r="7.5" fill="#E9E2C8"/><circle cx="325.5" cy="8.5" r="6.8" fill="var(--card)"/></svg>`};

// ---------------------------------------------------------------- cartes : 16 bilan, 22 question du dimanche, 23 photo du mois
function presentDays(from,to){const o=[];for(let d=from;d<=to;d=addD(d,1))o.push(d);return o}
function myStayEnd(now){const S=(D.vh_stays||[]).filter(s=>s.person===me&&(s.to||s.from)>=addD(now,-1)&&(s.to||s.from)<=now&&s.from>=addD(now,-14));if(S.length){const s=S.sort((a,b)=>(b.to||b.from).localeCompare(a.to||a.from))[0];return [s.from,s.to||s.from]}
 const W=(D.ch_we||[]).filter(w=>(w.end||w.start)>=addD(now,-1)&&(w.end||w.start)<=now);for(const w of W){const days=presentDays(w.start,w.end||w.start);try{if(days.some(d=>presentOn(d).includes(me)))return [w.start,w.end||w.start]}catch(_){}}return null}
function bilan(now){const se=myStayEnd(now);if(!se)return '';const [a,b]=se;if(b===now&&hr()<12)return '';if(LS.get('scep-bilan',null)===b)return '';
 const t0=Date.parse(a+'T00:00'),t1=Date.parse(b+'T23:59');
 const T=(D.ch_tasks||[]).filter(t=>t.status==='done'&&(t.who||[]).includes(me)&&ms(t.doneAt)>=t0&&ms(t.doneAt)<=t1).length;
 const L=(D.ch_log||[]).filter(l=>(l.date||'')>=a&&(l.date||'')<=b&&((l.who||[]).includes(me)||l.by===me));const P=L.reduce((s,l)=>s+(l.photos||[]).length,0);
 const C=(D.vh_meals||[]).filter(m=>(m.date||m.id)>=a&&(m.date||m.id)<=b&&(m.cook||[]).includes(me)).length;
 const B=[];if(T)B.push(pl(T,'tâche finie','tâches finies'));if(P)B.push(pl(P,'photo','photos'));if(C)B.push(pl(C,'repas cuisiné','repas cuisinés'));if(!B.length&&L.length)B.push(pl(L.length,'passage au journal','passages au journal'));
 const nm1=first(me);return `<section class="card vbcard" id="hc-bilan"><p class="lab">Ton passage au hameau</p><p style="margin:0">${B.length?esc(B.join(', '))+'. ':''}Merci ${esc(nm1)} ! 🙌</p><div class="row" style="margin-top:8px"><button class="lnk" data-vb="bx" data-v="${esc(b)}">Fermer</button></div></section>`}
function dimq(now){const d=new Date(now+'T12:00'),wd=d.getDay(),h=hr();if(!((wd===0&&h>=17)||(wd===1&&h<14)))return '';const sun=wd===0?now:addD(now,-1),sat=addD(sun,-1);let here=false;try{here=[sat,sun].some(x=>presentOn(x).includes(me))}catch(_){}if(!here)return '';
 if(LS.get('scep-dimq',null)===sun)return '';if((D.vh_book||[]).some(b=>b.by===me&&b.q==='wk'&&ms(b.at)>=Date.parse(sat+'T00:00')))return '';
 return `<section class="card vbcard" id="hc-dimq"><p class="lab">Ton moment préféré du week-end ?</p><p class="sub" style="margin:0">Une phrase suffit. Elle ira dans le livre d’or du hameau.</p><textarea rows="2" maxlength="400" data-vbt placeholder="La soupe de Nadia après la journée de placo…"></textarea><div class="row"><button class="btn sm" data-vb="dq" data-v="${esc(sun)}">Envoyer</button><button class="lnk" data-vb="dqx" data-v="${esc(sun)}">Pas cette fois</button></div></section>`}
const ym=()=>today().slice(0,7);
function moisCard(){const S=(D.mspots||[]);if(!S.length||+today().slice(8)>12)return '';const m=ym();if(LS.get('scep-mois',null)===m)return '';const sp=S.find(s=>!(D.monthly||[]).some(x=>x.id===s.id+'~'+m));if(!sp)return '';
 const prev=(D.monthly||[]).filter(x=>x.spot===sp.id&&x.month<m).sort((a,b)=>b.month.localeCompare(a.month))[0];
 return `<section class="card vbcard" id="hc-mois"><p class="lab">📷 La photo du mois : ${esc(sp.name)}</p><div class="pm">${prev?`<img data-vbp="${esc(prev.path)}" alt="La photo du mois dernier">`:''}<p style="margin:0">${prev?'Prends-la du même endroit que le mois dernier, avec le même cadrage.':'La première ! Choisis bien ton point de vue : on le reprendra chaque mois.'}</p></div><div class="row" style="margin-top:10px"><label class="btn sm" style="cursor:pointer">Prendre la photo<input type="file" accept="image/*" capture="environment" data-vbf="${esc(sp.id)}" hidden></label><button class="lnk" data-vb="mx">Plus tard</button></div></section>`}
function soir(now){const h=hr(),day=h>=19?now:h<11?addD(now,-1):null;if(!day)return '';if(!(D.ch_we||[]).some(w=>w.start<=day&&(w.end||w.start)>=day))return '';let here=false;try{here=presentOn(day).includes(me)}catch(_){}if(!here)return '';if(LS.get('scep-soir',null)===day)return '';
 const A=(D.ch_log||[]).filter(l=>l.q==='soir'&&l.date===day);if(A.some(l=>l.by===me))return '';
 return `<section class="card vbcard" id="hc-soir"><p class="lab">📓 Qu’est-ce qui a avancé ${day===now?'aujourd’hui':'hier'} ?</p><p class="sub" style="margin:0">Quelques mots pour le journal du chantier${A.length?` : ${A.length} déjà, de ${esc(A.map(l=>first(l.by)).join(', '))}`:''}.</p>${A.length?`<ul class="sub" style="margin:6px 0 0;padding-left:18px">${A.slice(-3).map(l=>`<li>${esc(first(l.by))} : ${esc((l.text||'').slice(0,90))}</li>`).join('')}</ul>`:''}<textarea rows="2" maxlength="500" data-vbs placeholder="Les plaques côté chambre sont posées, reste les bandes."></textarea><div class="row"><select data-vbz style="font:15px inherit;font-family:inherit;border:1px solid var(--line);border-radius:10px;padding:8px;background:var(--card);color:var(--ink)"><option value="">Où ? (facultatif)</option>${Object.entries(ZN).map(([k,v])=>`<option value="${esc(k)}">${esc(v)}</option>`).join('')}</select><button class="btn sm" data-vb="so" data-v="${esc(day)}">Ajouter au journal</button><button class="lnk" data-vb="sox" data-v="${esc(day)}">Pas ce soir</button></div></section>`}
function bdCard(now){const d=new Date(now+'T12:00').getDay(),h=hr();if(!((d===0&&h>=18)||d===1))return '';if(!window.SCEP_OUT?.bdLatest)return '';const w=SCEP_OUT.bdLatest();if(LS.get('scep-bd',null)===w)return '';const t=SCEP_OUT.bdTitle(w);
 return `<section class="card vbcard" id="hc-bd"><p class="lab">📖 La BD de la semaine est sortie</p><p style="margin:0;font:600 17px/1.3 Bitter,Georgia,serif">${esc(t)}</p><div class="row" style="margin-top:10px"><button class="btn sm" data-vb="bd" data-v="${esc(w)}">La lire</button><button class="lnk" data-vb="bdx" data-v="${esc(w)}">Plus tard</button></div></section>`}
VB.cards=({now})=>{if(!me)return '';let h='';try{h+=bdCard(now)+soir(now)+bilan(now)+dimq(now)+moisCard()}catch(x){console.error(x)}return h};

// ---------------------------------------------------------------- actions des cartes
document.addEventListener('click',async e=>{const b=e.target.closest('[data-vb]');if(!b)return;const a=b.dataset.vb,v=b.dataset.v;
 if(a==='bx'){LS.set('scep-bilan',v);return rer()}
 if(a==='dqx'){LS.set('scep-dimq',v);return rer()}
 if(a==='mx'){LS.set('scep-mois',ym());return rer()}
 if(a==='bd'){LS.set('scep-bd',v);go('ensemble','bd');return}
 if(a==='bdx'){LS.set('scep-bd',v);return rer()}
 if(a==='sox'){LS.set('scep-soir',v);return rer()}
 if(a==='so'){const sec=b.closest('section'),t=sec.querySelector('[data-vbs]').value.trim(),z=sec.querySelector('[data-vbz]').value;if(!t)return toast('Écris quelques mots d’abord');b.disabled=true;try{await put('ch_log',Date.now().toString(36)+Math.random().toString(36).slice(2,6),{date:v,who:[me],zone:z,task:'',text:t,photos:[],createdAt:Date.now(),by:me,q:'soir'});try{window.HameauNews?.log({group:'Journal',text:`${nm(me)} : ${t.slice(0,90)}`,url:'/chantier-hameau/#journal'})}catch(_){}toast('Ajouté au journal du chantier 📓');rer()}catch(_){b.disabled=false}}
 if(a==='dq'){const t=b.closest('section').querySelector('[data-vbt]').value.trim();if(!t)return toast('Écris une phrase d’abord');b.disabled=true;try{await put('vh_book',Date.now().toString(36)+Math.random().toString(36).slice(2,6),{name:nm(me),text:t,by:me,member:true,q:'wk',at:Date.now()});LS.set('scep-dimq',v);toast('Ajouté au livre d’or 📖');rer()}catch(_){b.disabled=false}}});
document.addEventListener('change',async e=>{const f=e.target.closest('[data-vbf]');if(!f||!f.files?.[0])return;const sp=f.dataset.vbf,m=ym();toast('Envoi de la photo…');try{const path=await SCEP_OUT.upload(f.files[0],'mois');await put('monthly',sp+'~'+m,{spot:sp,month:m,path,by:me,at:Date.now()});toast('Photo du mois enregistrée 📷');rer()}catch(x){toast('Envoi impossible : '+(x.message||x))}});

// ---------------------------------------------------------------- 1 · une pierre de plus · 37 · chiffres qui défilent · 30 · clin d'œil
function fmt(el,v){return el.hasAttribute('data-eur')?eur(Math.round(v)):Math.round(v)+(el.dataset.sfx||'')}
function rolls(root){root.querySelectorAll('[data-roll]').forEach(el=>{const k='scep-roll-'+el.dataset.roll,v=+el.dataset.v,p=LS.get(k,null);LS.set(k,v);if(p==null||p===v||reduce)return;const t0=performance.now(),d=700;el.textContent=fmt(el,p);const step=t=>{const k2=Math.min(1,(t-t0)/d),e2=1-Math.pow(1-k2,3);el.textContent=fmt(el,p+(v-p)*e2);if(k2<1)requestAnimationFrame(step)};requestAnimationFrame(step)})}
function stones(root){const w=root.querySelector('#hc-avancement');if(!w)return;const done=(D.ch_tasks||[]).filter(t=>t.status==='done').map(t=>t.id),k='scep-wall',old=LS.get(k,null);LS.set(k,done);if(!old)return;const nw=done.filter(id=>!old.includes(id)).length;if(!nw)return;
 const fs=[...w.querySelectorAll('rect.wf')].sort((a,b)=>+b.dataset.i-+a.dataset.i).slice(0,Math.min(6,Math.max(1,nw)));fs.reverse().forEach((r,i)=>{r.style.animationDelay=(i*.12)+'s';r.classList.add('drop')});buzz([10,50,10]);setTimeout(()=>toast(nw>1?`${nw} pierres de plus au mur 🧱`:'Une pierre de plus au mur 🧱'),300)}
new MutationObserver(ms2=>{const h=$('#home');if(!h||!ms2.some(m=>m.addedNodes.length))return;rolls(h);stones(h);h.querySelectorAll('img[data-vbp]').forEach(async im=>{if(im.dataset.ok)return;im.dataset.ok=1;const u=await SCEP_OUT.signed(im.dataset.vbp);if(u)im.src=u})}).observe(document.getElementById('home')||document.body,{childList:true,subtree:true});
let taps=0,tapT=null;
addEventListener('click',e=>{const w=e.target.closest&&e.target.closest('.wall .wb');if(!w)return;e.preventDefault();e.stopImmediatePropagation();taps++;clearTimeout(tapT);
 if(taps>=7){taps=0;const fs=[...w.querySelectorAll('rect.wf')];const r=fs[Math.floor(Math.random()*fs.length)];if(r){r.classList.remove('oups');void r.getBBox();r.classList.add('oups');setTimeout(()=>r.classList.remove('oups'),3500)}buzz(30);const ppl=(typeof mems==='function'?mems():[]).filter(m=>m.id!==me);const p=ppl[Math.floor(Math.random()*ppl.length)];toast(p?`Oups, c’est ${first(p.id)} qui l’a posée 😅`:'Oups, une pierre de travers 😅');return}
 tapT=setTimeout(()=>{const n=taps;taps=0;if(n<3)go('chantier','taches')},360)},true);

// ---------------------------------------------------------------- 58 · glisser la photo de l'accueil
let PH=null,phI=0,phS=null;
function phList(){const o=[];for(const l of (D.ch_log||[]).slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')||ms(b.createdAt)-ms(a.createdAt)))for(const p of (l.photos||[]).slice().reverse()){const pa=p?.p||p;if(pa&&typeof pa==='string')o.push({p:pa,d:l.date,t:l.text||l.title||'',z:l.zone})}return o}
async function phShow(card,i){PH=PH||phList();if(!PH.length)return;phI=Math.max(0,Math.min(PH.length-1,i));const x=PH[phI],im=card.querySelector('#hph'),lb=card.querySelector('.phl');const u=await SCEP_OUT.signed(x.p);if(u&&im){im.style.opacity='.35';im.onload=()=>{im.style.transition='opacity .2s';im.style.opacity='1'};im.src=u}
 if(lb)lb.innerHTML=`<b>${esc((x.t||'Photo du chantier').slice(0,90))}</b>${x.d?esc(fdL(x.d,{weekday:'long',day:'numeric',month:'long'})):''}${x.z&&ZN[x.z]?', '+esc(ZN[x.z]):''}`;let c=card.querySelector('.phn');if(!c){c=document.createElement('span');c.className='phn';c.style.cssText='position:absolute;top:10px;right:10px;background:rgba(20,24,26,.6);color:#fff;border-radius:999px;padding:3px 9px;font-size:12.5px';card.querySelector('.phb').appendChild(c)}c.textContent=`${phI+1} / ${PH.length}`}
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#hc-photo .phb');if(!b)return;phS={x:e.clientX,y:e.clientY,b}},true);
document.addEventListener('pointerup',e=>{if(!phS)return;const s0=phS;phS=null;const dx=e.clientX-s0.x,dy=e.clientY-s0.y;if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.3)return;const card=s0.b.closest('#hc-photo');if(!card.dataset.ph){card.dataset.ph=1;PH=phList();phI=0}const sup=ev=>{ev.preventDefault();ev.stopImmediatePropagation();removeEventListener('click',sup,true)};addEventListener('click',sup,true);setTimeout(()=>removeEventListener('click',sup,true),400);phShow(card,phI+(dx<0?1:-1));buzz(6)},true);
document.addEventListener('touchmove',e=>{if(phS&&Math.abs(e.touches[0].clientX-phS.x)>Math.abs(e.touches[0].clientY-phS.y))e.preventDefault()},{passive:false});
// ---------------------------------------------------------------- 35 · tirer une fenêtre vers le bas pour la fermer
let dg=null;
document.addEventListener('pointerdown',e=>{const s=e.target.closest&&e.target.closest('#sheet');if(!s||innerWidth>=900)return;const top=s.getBoundingClientRect().top;if(e.clientY-top>64||s.scrollTop>0||e.target.closest('input,textarea,select,button,a'))return;dg={s,y:e.clientY,dy:0}},true);
document.addEventListener('pointermove',e=>{if(!dg)return;dg.dy=Math.max(0,e.clientY-dg.y);if(dg.dy>4){dg.s.classList.add('drag');dg.s.style.transform=`translateY(${dg.dy}px)`}},true);
const dgEnd=()=>{if(!dg)return;const d=dg;dg=null;d.s.classList.remove('drag');d.s.style.transition='transform .2s ease';if(d.dy>110){d.s.style.transform='translateY(100%)';setTimeout(()=>{d.s.style.transform='';d.s.style.transition='';closeAll()},180)}else{d.s.style.transform='';setTimeout(()=>{d.s.style.transition=''},220)}};
document.addEventListener('pointerup',dgEnd,true);document.addEventListener('pointercancel',dgEnd,true);

// ---------------------------------------------------------------- 42 · le titre se réduit en défilant
const topEl=document.querySelector('.top');const cmp=v=>topEl&&topEl.classList.toggle('cmp',v>30);
$('#home')?.addEventListener('scroll',e=>cmp(e.target.scrollTop),{passive:true});
function hookF(f){try{const w=f.contentWindow;if(!w||w.__vbs)return;w.__vbs=1;w.addEventListener('scroll',()=>{if(f.classList.contains('on'))cmp(w.scrollY||w.document.scrollingElement?.scrollTop||0)},{passive:true})}catch(_){}}
const hookAll=()=>document.querySelectorAll('iframe').forEach(f=>{hookF(f);f.addEventListener('load',()=>{if(f.contentWindow)f.contentWindow.__vbs=0;hookF(f)})});hookAll();setTimeout(hookAll,3000);
addEventListener('hashchange',()=>setTimeout(()=>{const f=document.querySelector('iframe.on');if(f){try{cmp(f.contentWindow.scrollY)}catch(_){cmp(0)}}else cmp($('#home')?.scrollTop||0)},60));

// ---------------------------------------------------------------- 43 · claviers · 44 · brouillons (fenêtres de l'appli principale)
document.addEventListener('focusin',e=>{const t=e.target;if(!t||!/^(INPUT|TEXTAREA)$/.test(t.tagName)||t.dataset.kb)return;t.dataset.kb=1;const lb=((t.closest('label')||{}).textContent||'')+' '+(t.name||'')+' '+(t.placeholder||'');
 if((t.tagName==='TEXTAREA'||t.type==='text')&&!t.hasAttribute('autocapitalize')&&!/mail|lien|url|code/i.test(lb))t.setAttribute('autocapitalize','sentences');
 if(t.type==='text'&&!t.hasAttribute('inputmode')){if(/montant|prix|€|somme|co[uû]t|longueur|largeur|hauteur|surface|épaisseur|\(m\)|\(cm\)|m²/i.test(lb))t.setAttribute('inputmode','decimal');else if(/t[ée]l[ée]phone/i.test(lb))t.setAttribute('inputmode','tel')}},true);
const sh=document.getElementById('sheet');let dS=null;
const flds=()=>[...sh.querySelectorAll('input,textarea,select')].filter(x=>!['file','hidden','button','submit','radio'].includes(x.type));
const val=x=>x.type==='checkbox'?(x.checked?'1':''):x.value;
const dkey=()=>'scep-draft:shell:'+((sh.querySelector('h2')||{}).textContent||'').trim().slice(0,40);
if(sh)new MutationObserver(()=>{if(sh.hidden){dS=null;return}setTimeout(()=>{const f=flds(),tx=f.filter(x=>x.tagName==='TEXTAREA'||x.type==='text');if(!tx.length||!sh.querySelector('form')){dS=null;return}const k=dkey();if(dS&&dS.k===k)return;const fresh=tx.every(x=>!x.value);dS={k,fresh,init:f.map(val).join('\u0001')};if(!fresh)return;
 const raw=LS.get(k,null);if(!raw||Date.now()-raw.t>3*864e5||raw.v.length!==f.length)return;const bx=document.createElement('div');bx.className='vbdraft';bx.innerHTML='<span>Tu avais commencé à remplir ce formulaire.</span><button type="button" data-k="y">Reprendre</button><button type="button" data-k="n">Effacer</button>';const fm=sh.querySelector('form');fm.insertBefore(bx,fm.firstChild);
 bx.onclick=ev=>{const kk=ev.target.dataset?.k;if(!kk)return;if(kk==='y'){const g=flds();raw.v.forEach((v,i)=>{const x=g[i];if(!x)return;if(x.type==='checkbox')x.checked=!!v;else x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))})}try{localStorage.removeItem(k)}catch(_){}bx.remove()}},80)}).observe(sh,{attributes:true,attributeFilter:['hidden'],childList:true});
document.addEventListener('input',e=>{if(!dS||!dS.fresh||!sh.contains(e.target))return;const v=flds().map(val);if(v.join('\u0001')===dS.init)return;LS.set(dS.k,{t:Date.now(),v})},true);
document.addEventListener('submit',e=>{if(sh&&sh.contains(e.target)&&dS){try{localStorage.removeItem(dS.k)}catch(_){}dS.fresh=false}},true);

// ---------------------------------------------------------------- fenêtre ouverte : fond figé, clavier qui ne cache rien
(function(){const st=document.createElement('style');st.textContent='.sheet{overscroll-behavior:contain}body.vblock #home{overflow:hidden!important}body.vblock{overscroll-behavior:none}';document.head.appendChild(st);
 const fit=()=>{const s=document.getElementById('sheet');const open=s&&!s.hidden;document.body.classList.toggle('vblock',!!open);if(!open||innerWidth>=900){if(s){s.style.bottom='';s.style.maxHeight=''}return}const vv=window.visualViewport;if(!vv)return;const kb=innerHeight-vv.height-vv.offsetTop;if(kb>100){s.style.bottom=kb+'px';s.style.maxHeight=Math.max(220,vv.height-16)+'px'}else{s.style.bottom='';s.style.maxHeight=''}};
 const show=()=>{const a=document.activeElement,s=document.getElementById('sheet');if(a&&s&&s.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))try{a.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}};
 const s0=document.getElementById('sheet');if(s0)new MutationObserver(fit).observe(s0,{attributes:true,attributeFilter:['hidden']});
 window.visualViewport&&visualViewport.addEventListener('resize',()=>{fit();setTimeout(show,60)});
 document.addEventListener('focusin',e=>{if(e.target.closest&&e.target.closest('#sheet'))setTimeout(()=>{fit();show()},320)},true)})();

// ---------------------------------------------------------------- 39 · dates comme on parle
VB.rel=d=>{if(!d)return '';const t=today();if(d===t)return 'aujourd’hui';if(d===addD(t,1))return 'demain';if(d===addD(t,-1))return 'hier';if(d>t&&d<=addD(t,6))return new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'long'});return ''};
})();
