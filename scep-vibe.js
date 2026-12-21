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
 return `<section class="card vbcard" id="hc-bd"><p class="lab">📖 La BD de la semaine est sortie</p><p style="margin:0;font:600 17px/1.3 Fraunces,Georgia,serif">${esc(t)}</p><div class="row" style="margin-top:10px"><button class="btn sm" data-vb="bd" data-v="${esc(w)}">La lire</button><button class="lnk" data-vb="bdx" data-v="${esc(w)}">Plus tard</button></div></section>`}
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
addEventListener('click',e=>{const w=e.target.closest&&e.target.closest('.wall .wb');if(!w||e.target.closest('rect.wf[data-t]'))return;e.preventDefault();e.stopImmediatePropagation();taps++;clearTimeout(tapT);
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
// 36 · fenêtres à deux hauteurs : à mi-hauteur, puis en grand si on tire vers le haut
{const sh=document.getElementById('sheet');if(sh)new MutationObserver(()=>{if(sh.hidden){sh.classList.remove('half');delete sh.dataset.tall;return}requestAnimationFrame(()=>{if(innerWidth>=900)return;const tall=sh.scrollHeight>innerHeight*.66&&!sh.querySelector('input:not([type=file]):not([type=checkbox]),textarea,select');if(tall&&!sh.dataset.tall){sh.dataset.tall=1;sh.classList.add('half')}})}).observe(sh,{attributes:true,attributeFilter:['hidden'],childList:true});
 const st=document.createElement('style');st.textContent='#sheet{transition:max-height .28s cubic-bezier(.2,.8,.2,1)}#sheet.half{max-height:56vh!important}#sheet.half::after{content:"Tire vers le haut pour tout voir";position:sticky;bottom:-24px;display:block;text-align:center;font-size:12px;color:var(--mute);padding:10px 0 4px;background:linear-gradient(transparent,var(--card) 40%)}#sheet .grab{cursor:grab}';document.head.appendChild(st);
 sh&&sh.addEventListener('scroll',()=>{if(sh.classList.contains('half')&&sh.scrollTop>30)sh.classList.remove('half')})}
document.addEventListener('pointerdown',e=>{const s=e.target.closest&&e.target.closest('#sheet');if(!s||innerWidth>=900)return;const top=s.getBoundingClientRect().top;if(e.clientY-top>64||s.scrollTop>0||e.target.closest('input,textarea,select,button,a'))return;dg={s,y:e.clientY,dy:0}},true);
document.addEventListener('pointermove',e=>{if(!dg)return;dg.dy=e.clientY-dg.y;if(Math.abs(dg.dy)>4){dg.s.classList.add('drag');dg.s.style.transform=`translateY(${dg.dy>0?dg.dy:Math.max(-40,dg.dy/3)}px)`}},true);
const dgEnd=()=>{if(!dg)return;const d=dg;dg=null;d.s.classList.remove('drag');d.s.style.transition='transform .2s ease';if(d.dy<-45&&d.s.classList.contains('half')){d.s.classList.remove('half');d.s.style.transform='';buzz(6);setTimeout(()=>{d.s.style.transition=''},220);return}if(d.dy>110&&!d.s.classList.contains('half')&&d.s.dataset.tall){d.s.classList.add('half');d.s.scrollTop=0;d.s.style.transform='';buzz(6);setTimeout(()=>{d.s.style.transition=''},220);return}if(d.dy>110){d.s.style.transform='translateY(100%)';setTimeout(()=>{d.s.style.transform='';d.s.style.transition='';closeAll()},180)}else{d.s.style.transform='';setTimeout(()=>{d.s.style.transition=''},220)}};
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

// ================================================================ série 3 : titres, mur signé, occitan, saisons, cri, journal, horoscope, enquête, capsule, photo de groupe
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
const mondayOf=d=>{const x=new Date(d+'T12:00'),k=(x.getDay()+6)%7;return addD(d,-k)};
VB.mondayOf=mondayOf;VB.hash=hash;
// ---- 72 · le titre de la semaine
let TT={k:'',m:{}};
VB.titleOf=id=>{if(!id)return null;const t0=Date.now()-7*864e5,d0=addD(today(),-7),k=[today(),(D.ch_tasks||[]).length,(D.ch_log||[]).length,(D.vh_meals||[]).length,(D.expenses||[]).length,(D.comments||[]).length].join('|');
 if(TT.k!==k){TT.k=k;const S={w:{},c:{},p:{},m:{},b:{}},inc=(o,p,n=1)=>{if(p)o[p]=(o[p]||0)+n};
  for(const t of D.ch_tasks||[])if(t.status==='done'&&ms(t.doneAt)>=t0)(t.who||[]).forEach(p=>inc(S.w,p,2));
  for(const l of D.ch_log||[])if((l.date||'')>=d0){(l.who||[l.by]).forEach(p=>inc(S.w,p,1));inc(S.p,l.by,(l.photos||[]).length)}
  for(const x of D.vh_meals||[])if((x.date||x.id||'')>=d0&&(x.date||x.id||'')<=today())(x.cook||[]).forEach(p=>inc(S.c,p));
  for(const e of D.expenses||[])if(e.kind!=='transfer'&&(e.date||'')>=d0)inc(S.m,e.payer,e.amount||0);
  for(const c of D.comments||[])if(ms(c.at)>=t0)inc(S.b,c.by);
  const L=[['w','🏆','Bourreau de travail de la semaine',2],['c','🍲','Toque d’or de la semaine',1],['p','📸','Photographe de la semaine',3],['m','💶','Mécène de la semaine',2000],['b','💬','Pipelette de la semaine',6]],m={};
  for(const [k2,e,lab,min] of L){const best=Object.entries(S[k2]).filter(([p,v])=>v>=min&&!m[p]&&(typeof mem!=='function'||mem(p))).sort((a,b)=>b[1]-a[1])[0];if(best)m[best[0]]=[e,lab]}
  TT.m=m}
 return TT.m[id]||null};
// ---- 81 · le mot occitan du jour
const OC=[['castanha','la châtaigne'],['ostal','la maison'],['pèira','la pierre'],['aiga','l’eau'],['fuòc','le feu'],['pan','le pain'],['solelh','le soleil'],['luna','la lune'],['nuèch','la nuit'],['nèu','la neige'],['vent','le vent'],['amic','l’ami'],['trabalh','le travail'],['bòsc','le bois, la forêt'],['lausa','la lauze'],['faissa','la terrasse cultivée'],['clèda','la clède, le séchoir à châtaignes'],['cabra','la chèvre'],['ase','l’âne'],['gat','le chat'],['bèl','beau'],['pichon','petit'],['ivèrn','l’hiver'],['estiu','l’été'],['prima','le printemps'],['fenèstra','la fenêtre'],['pòrta','la porte'],['teulada','la toiture'],['mercé','merci'],['adieu','bonjour, salut (oui, en occitan on dit adieu pour saluer)'],['bonjorn','bonjour'],['bona nuèch','bonne nuit'],['bon apetís','bon appétit']];
function ocWord(){const d=today(),[w,f]=OC[hash('oc'+d)%OC.length];return `<p class="oc">🌰 Lo mot del jorn : <b lang="oc">${esc(w)}</b>, ${esc(f)}</p>`}
// ---- 114 · le cri du hameau
function cri(now){const h=hr();if(!me||!((h>=11&&h<15)||(h>=18&&h<23)))return '';let pr=[];try{pr=presentOn(now).filter(p=>p!==me)}catch(_){}if(!pr.length)return '';const last=LS.get('scep-cri',0);
 return `<button class="cri" data-vb="cri"${Date.now()-last<6e5?' disabled':''}>🔔 Crier « À table ! » <small>à ${esc(pr.length>3?pr.length+' personnes':pr.map(first).join(', '))}</small></button>`}
const _he=VB.helloExtra;VB.helloExtra=a=>{let h=_he(a);try{h+=ocWord()+cri(a.now)}catch(x){console.error(x)}return h};
// ---- 116 · le journal du hameau (il parle à la première personne)
VB.diary=w0=>{const w1=addD(w0,6),inW=d=>d&&d>=w0&&d<=w1,t0=Date.parse(w0+'T00:00'),t1=Date.parse(w1+'T23:59'),r=hash('j'+w0),pick=(a,i=0)=>a[(r>>>(i*3))%a.length];
 const ppl=new Set();try{for(let d=w0;d<=w1;d=addD(d,1))presentOn(d).forEach(x=>ppl.add(x))}catch(_){}for(const l of (D.ch_log||[]))if(l.date>=w0&&l.date<=w1)(l.who||[l.by]).forEach(x=>x&&(typeof mem!=='function'||mem(x))&&ppl.add(x));const P=[...ppl];
 const done=(D.ch_tasks||[]).filter(t=>t.status==='done'&&ms(t.doneAt)>=t0&&ms(t.doneAt)<=t1);
 const logs=(D.ch_log||[]).filter(l=>inW(l.date)),ph=logs.reduce((a,l)=>a+(l.photos||[]).length,0);
 const meals=(D.vh_meals||[]).filter(m=>inW(m.date||m.id)&&(m.cook||[]).length);
 const iss=(D.vh_issues||[]).filter(x=>ms(x.at)>=t0&&ms(x.at)<=t1);
 const mo=new Date(w0+'T12:00').getMonth(),SE=mo<2||mo===11?['J’ai eu froid aux lauzes, mais j’ai tenu bon.','La cheminée me manque quand personne ne vient.','Le givre a dessiné sur mes fenêtres.']:mo<5?['Les bourgeons reviennent sur mes faïsses.','J’ai senti le printemps monter par la vallée.','Les oiseaux nichent à nouveau sous mon toit.']:mo<8?['J’ai gardé la fraîcheur dans mes murs épais.','Les lézards ont pris le soleil sur mes pierres.','Il a fait chaud, je suis resté à l’ombre des châtaigniers.']:['Les châtaignes tombent autour de moi.','Le vent d’automne a fait chanter mes volets.','J’ai senti la première fumée de cheminée.'];
 const L=[];
 if(P.length>=2)L.push(pick([`Cette semaine, ${P.length} personnes ont dormi sous mes toits : ${P.map(first).join(', ')}.`,`J’ai eu de la visite : ${P.map(first).join(', ')}. Ça faisait du bruit, j’ai aimé.`],1));else if(P.length===1)L.push(`Une seule visite cette semaine : ${first(P[0])}. On a passé du temps tous les deux.`);else L.push(pick(['Personne n’est venu cette semaine. J’ai écouté le vent.','Une semaine calme : je me suis reposé.'],1));
 if(done.length)L.push(done.length===1?`On m’a posé une pierre de plus : ${done[0].title.toLowerCase()}.`:`On m’a posé ${done.length} pierres, dont ${done[0].title.toLowerCase()}. Je me sens plus solide.`);
 else if(logs.length)L.push(`On a travaillé sur moi ${logs.length>1?logs.length+' fois':'une fois'}, ça avance doucement.`);
 if(meals.length)L.push(`Ça sentait bon dans ma cuisine : ${first(meals[0].cook[0])} était aux fourneaux.`);
 else if(ph>=3)L.push(`On m’a pris en photo ${ph} fois. J’espère que j’étais bien coiffé.`);
 if(iss.length&&L.length<3)L.push(`J’ai eu un petit bobo : ${iss[0].title.toLowerCase()}.`);
 while(L.length<3)L.push(pick(SE,L.length+2));
 return L.slice(0,3)};
function diaryCard(now){const wd=new Date(now+'T12:00').getDay();if(wd!==1&&wd!==2)return '';const w0=addD(mondayOf(now),-7),k='scep-diary';if(LS.get(k,'')===w0)return '';const L=VB.diary(w0);
 return `<section class="card vbcard" id="hc-diary"><p class="lab">🏡 Le journal du hameau</p><div class="dia">${L.map(x=>`<p>${esc(x)}</p>`).join('')}</div><div class="row" style="display:flex;gap:8px;margin-top:8px"><button class="btn sm ghost" data-vb="diax" data-v="${w0}">Merci, le hameau</button><button class="lnk" data-vb="dia" data-v="${w0}">Les semaines d’avant</button></div></section>`}
// ---- 126 · l'horoscope du chantier
const ASTRO={'Bélier':'Mars','Taureau':'Vénus','Gémeaux':'Mercure','Cancer':'la Lune','Lion':'le Soleil','Vierge':'Mercure','Balance':'Vénus','Scorpion':'Pluton','Sagittaire':'Jupiter','Capricorne':'Saturne','Verseau':'Uranus','Poissons':'Neptune'};
VB.horo=(sign,w0)=>{const nm2=sign.replace(/^\S+\s/,''),pl2=ASTRO[nm2]||'Mars',r=hash(sign+w0),P=(a,i)=>a[(r>>>(i*4))%a.length];
 const zone=P(['la dalle','les enduits','la charpente','le placo','la plomberie','le jardin','les faïsses','la toiture','le doublage','l’électricité'],0);
 const T=(D.ch_tasks||[]).filter(t=>t.status!=='done'&&(t.who||[]).includes(me));const tk=T.length?T[r%T.length].title:null;
 const a=P([`${pl2} entre dans ${zone}`,`${pl2} s’aligne avec ${zone}`,`${pl2} fait un détour par ${zone}`,`${pl2} se pose sur ${zone}`],1);
 const b=tk?P([`ta patience fera des merveilles sur « ${tk} »`,`c’est la semaine pour avancer « ${tk} »`,`« ${tk} » t’appelle, ne fais pas semblant de ne pas entendre`,`les astres sont formels : « ${tk} » sera fini avant la pluie (peut-être)`],2):P(['une tâche facile t’attend, choisis-la avant les autres','tu vas retrouver un outil que tout le monde cherchait','quelqu’un aura besoin de toi pour porter quelque chose de lourd','ta bonne humeur montera le moral de toute l’équipe'],2);
 const c=P(['la taloche','le niveau à bulle','la visseuse','le seau de 10 litres','le mètre ruban','la brouette','le cutter','la pince multiprise','l’escabeau','le crayon de charpentier'],3);
 const d=P(['Évite les échelles mardi.','Bois un café avant de mesurer.','Ne prête pas ta visseuse jeudi.','Méfie-toi des chevilles de 6.','Mange une châtaigne pour la chance.','Mesure deux fois, coupe une fois.','Range ton outil, il ne reviendra pas tout seul.'],4);
 return `${a} : ${b}. Outil porte-bonheur : ${c}. ${d}`};
function horoCard(now){const wd=new Date(now+'T12:00').getDay();if(wd!==1&&wd!==2)return '';const w0=mondayOf(now),k='scep-horo';if(LS.get(k,'')===w0)return '';const s=(D.astro||[]).find(x=>x.id===me)?.sign;
 if(!s)return LS.get('scep-horo-no',0)?'':`<section class="card vbcard" id="hc-horo"><p class="lab">🔮 L’horoscope du chantier</p><p style="margin:0">Chaque lundi, les astres te disent comment va se passer ta semaine sur le chantier. Rien de sérieux.</p><div class="row" style="display:flex;gap:8px;margin-top:8px"><button class="btn sm" data-vb="astro">Choisir mon signe</button><button class="lnk" data-vb="horono">Non merci</button></div></section>`;
 return `<section class="card vbcard" id="hc-horo"><p class="lab">🔮 Ton horoscope du chantier · ${esc(s)}</p><p style="margin:0">${esc(VB.horo(s,w0))}</p><div class="row" style="display:flex;gap:8px;margin-top:8px"><button class="btn sm ghost" data-vb="horox" data-v="${w0}">C’est noté</button></div></section>`}
// ---- 158 · l'enquête · 91 · la capsule · 102 · la photo de groupe
function enqCard(){const E=(D.enquetes||[]).filter(x=>!x.found);if(!E.length)return '';const e=E.sort((a,b)=>(b.at||0)-(a.at||0))[0],v=(D.enqvote||[]).filter(x=>x.enq===e.id).length,mine=(D.enqvote||[]).some(x=>x.enq===e.id&&x.by===me);
 return `<section class="card vbcard" id="hc-enq"><button class="wb2" data-go="ensemble|enquetes"><p class="lab">🔍 L’enquête continue</p><p style="margin:0;font:600 17px/1.3 Fraunces,Georgia,serif">${esc(e.title)}</p><p class="sub" style="margin:4px 0 0">${v?pl(v,'vote','votes'):'Pas encore de vote'}${mine?'':' · donne ton avis'}${E.length>1?` · ${E.length} enquêtes en cours`:''}</p></button></section>`}
VB.pct=()=>{const T=(D.ch_tasks||[]).filter(t=>!/^x-/.test(t.zone||''));if(!T.length)return 0;return Math.round(T.reduce((a,t)=>a+(typeof tProgH==='function'?tProgH(t):t.status==='done'?1:0),0)*100/T.length)};
VB.capOpen=c=>c.until==='fin'?VB.pct()>=100:(c.until||'9')<=today();
function capCard(){const O=(D.capsule||[]).filter(VB.capOpen),seen=LS.get('scep-cap',[]),n=O.filter(c=>!seen.includes(c.id));if(!n.length)return '';
 return `<section class="card vbcard" id="hc-cap"><p class="lab">💌 Une capsule temporelle s’est ouverte</p><p style="margin:0">${n.length>1?n.length+' messages scellés peuvent':'Un message scellé par '+esc(first(n[0].by))+' peut'} enfin être lu${n.length>1?'s':''}.</p><div class="row" style="display:flex;gap:8px;margin-top:8px"><button class="btn sm" data-vb="cap" data-v="${esc(n.map(c=>c.id).join(','))}">Ouvrir</button></div></section>`}
function grpCard(now){if(hr()<14)return '';let pr=[];try{pr=presentOn(now)}catch(_){}if(!pr.includes(me)||pr.length<3)return '';let tm=[];try{tm=presentOn(addD(now,1))}catch(_){}const wd=new Date(now+'T12:00').getDay();if(!(wd===0||!tm.includes(me)))return '';
 if((D.groupe||[]).some(g=>g.date===now)||LS.get('scep-grp','')===now)return '';
 return `<section class="card vbcard" id="hc-grp"><p class="lab">📸 Avant de partir : la photo de groupe !</p><p style="margin:0">Vous êtes ${pr.length} au hameau aujourd’hui (${esc(pr.map(first).join(', '))}). Une photo tous ensemble, elle ira dans l’album des week-ends.</p><div class="row" style="display:flex;gap:8px;margin-top:8px;align-items:center"><label class="btn sm" style="cursor:pointer">📷 Prendre la photo<input type="file" accept="image/*" data-vbg="${now}" hidden></label><button class="lnk" data-vb="grpx" data-v="${now}">Pas cette fois</button></div></section>`}
document.addEventListener('change',async e=>{const f=e.target.closest&&e.target.closest('[data-vbg]');if(!f||!f.files?.[0])return;const d=f.dataset.vbg;toast('Envoi de la photo…');try{const path=await SCEP_OUT.upload(f.files[0],'groupe');await put('groupe',d,{date:d,path,by:me,at:Date.now(),ppl:presentOn(d)});try{window.HameauNews?.log({group:'Photo de groupe',text:`${nm(me)} a ajouté la photo de groupe du week-end 📸`,url:'/la-scep/#ensemble/journal'})}catch(_){}toast('Photo de groupe ajoutée à l’album 📸');rer()}catch(x){toast('Envoi impossible : '+(x.message||x))}});
const _cards=VB.cards;VB.cards=a=>{let h=_cards(a);if(!me)return h;try{h=capCard()+grpCard(a.now)+h+diaryCard(a.now)+horoCard(a.now)+enqCard()}catch(x){console.error(x)}return h};
VB.cards2=({now})=>{const o={top:'',fun:[]};if(!me)return o;const T=(f,...x)=>{try{return f(...x)||''}catch(e){console.error(e);return ''}};o.top=T(grpCard,now)+T(soir,now)+T(moisCard);o.fun=[T(capCard),T(bdCard,now),T(diaryCard,now),T(horoCard,now),T(enqCard),T(bilan,now),T(dimq,now)].filter(Boolean);return o};
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-vb]');if(!b)return;const a=b.dataset.vb,v=b.dataset.v;
 if(a==='cri'){let pr=[];try{pr=presentOn(today()).filter(p=>p!==me)}catch(_){}if(!pr.length)return;LS.set('scep-cri',Date.now());b.disabled=true;try{await window.HameauNews?.log({group:'Repas',text:`🔔 ${first(me)} crie : « À table ! »`,to:pr,urgent:true,url:'/la-scep/'})}catch(_){}buzz([20,40,20,40,60]);toast('« À table ! » 🔔 Le hameau t’a entendu');return}
 if(a==='diax'){LS.set('scep-diary',v);return rer()}
 if(a==='dia'){LS.set('scep-diary',v);go('ensemble','journal');return}
 if(a==='horox'){LS.set('scep-horo',v);return rer()}
 if(a==='horono'){LS.set('scep-horo-no',1);return rer()}
 if(a==='astro'){$('#av')?.click();setTimeout(()=>document.querySelector('[data-m="astro"]')?.click(),300);return}
 if(a==='cap'){LS.set('scep-cap',[...new Set([...LS.get('scep-cap',[]),...v.split(',')])]);go('ensemble','capsule');return}
 if(a==='grpx'){LS.set('scep-grp',v);return rer()}});
// ---- 106 · pierres signées · 76 · pierres qui brillent · 85 · le mur suit les saisons
function wallX(h){const w=h.querySelector('#hc-avancement');if(!w||w.dataset.x)return;w.dataset.x=1;
 const R2=[...w.querySelectorAll('rect.wf')].sort((a,b)=>+a.dataset.i-+b.dataset.i),T=(D.ch_tasks||[]).filter(t=>!/^x-/.test(t.zone||''));
 const L=[...T.filter(t=>t.status==='done').sort((a,b)=>ms(a.doneAt)-ms(b.doneAt)),...T.filter(t=>t.status==='doing').sort((a,b)=>(a.start||'').localeCompare(b.start||''))];
 if(L.length&&R2.length)R2.forEach((r,i)=>{const t=L[Math.min(L.length-1,Math.floor(i*L.length/R2.length))];r.dataset.t=t.id;const hard=(t.checks||[]).length>=5||(t.start&&t.doneAt&&ms(t.doneAt)-Date.parse(t.start)>=7*864e5)||t.urg==='urgent';if(hard&&t.status==='done'&&(i===0||R2[i-1].dataset.t!==t.id))r.classList.add('wd')});
 const mo=new Date().getMonth(),wb=w.querySelector('.wb');if(!wb||reduce&&false)return;let k='',n=0;
 if(mo===11||mo<2){k='snow';n=14}else if(mo>=8&&mo<=10){k='leaf';n=7}else if(mo>=2&&mo<=4){k='flow';n=6}else{k='sum';n=1}
 const d=document.createElement('span');d.className='wdeco '+k;d.setAttribute('aria-hidden','true');let s2='',r3=hash(today()+k);const Rn=()=>(r3=(Math.imul(r3,1103515245)+12345)>>>0)/4294967296;
 for(let i=0;i<n;i++){const x=(Rn()*96).toFixed(1),dl=(Rn()*6).toFixed(2),du=(5+Rn()*5).toFixed(2);
  if(k==='snow')s2+=`<i style="left:${x}%;animation-delay:-${dl}s;animation-duration:${du}s;width:${(3+Rn()*3).toFixed(1)}px;height:${(3+Rn()*3).toFixed(1)}px"></i>`;
  else if(k==='leaf')s2+=`<i style="left:${x}%;animation-delay:-${dl}s;animation-duration:${(7+Rn()*5).toFixed(2)}s">${['🍂','🍁','🍂'][i%3]}</i>`;
  else if(k==='flow')s2+=`<b style="left:${(8+i*15+Rn()*6).toFixed(1)}%">${['🌼','🌸','🌷','🌼','🌸','🌱'][i%6]}</b>`;
  else s2+=`<b style="left:${(20+Rn()*60).toFixed(1)}%">🦎</b>`}
 d.innerHTML=s2;wb.appendChild(d)}
function stonePop(r){const w=r.closest('#hc-avancement'),t=(D.ch_tasks||[]).find(x=>x.id===r.dataset.t);if(!w||!t)return;w.querySelector('.wpop')?.remove();const who=(t.who||[]).filter(Boolean),d=t.doneAt?new Date(ms(t.doneAt)).toLocaleDateString('fr-FR',{day:'numeric',month:'long'}):'';
 const p=document.createElement('div');p.className='wpop';p.innerHTML=`<b>${r.classList.contains('wd')?'✨ ':'🧱 '}${esc(t.title)}</b><span>${t.status==='done'?'Posée':'En train d’être posée'}${who.length?' par '+esc(who.map(first).join(' et ')):''}${d?', le '+esc(d):''}${ZN[t.zone]?' · '+esc(ZN[t.zone]):''}</span><button class="lnk" data-go="chantier|taches|opentask|${esc(JSON.stringify({id:t.id}))}">Voir la tâche</button>`;
 const bb=r.getBoundingClientRect(),wb=w.getBoundingClientRect();p.style.left=Math.max(8,Math.min(wb.width-238,bb.left-wb.left+bb.width/2-115))+'px';p.style.top=(bb.top-wb.top-8)+'px';w.appendChild(p);buzz(8);
 w.querySelectorAll('rect.sel').forEach(x=>x.classList.remove('sel'));w.querySelectorAll(`rect[data-t="${CSS.escape(t.id)}"]`).forEach(x=>x.classList.add('sel'));
 clearTimeout(stonePop.t);stonePop.t=setTimeout(()=>{p.remove();w.querySelectorAll('rect.sel').forEach(x=>x.classList.remove('sel'))},4500)}
addEventListener('click',e=>{const r=e.target.closest&&e.target.closest('.wall rect.wf[data-t]');if(!r)return;e.preventDefault();e.stopImmediatePropagation();stonePop(r)},true);
new MutationObserver(()=>{const h=$('#home');if(h)wallX(h)}).observe(document.getElementById('home')||document.body,{childList:true,subtree:true});
{const st=document.createElement('style');st.textContent=`.oc{margin:4px 0 0;font-size:13.5px;color:var(--mute)}.oc b{color:var(--ink);font-weight:600}
.cri{margin-top:8px;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:8px 14px;font-weight:600;font-size:14.5px;font-family:inherit;display:inline-flex;gap:6px;align-items:baseline}.cri small{font-weight:400;color:var(--mute);font-size:12.5px}.cri:disabled{opacity:.5}
.dia p{margin:0 0 4px;font:italic 400 16px/1.4 Fraunces,Georgia,serif}.wb2{all:unset;display:block;width:100%;cursor:pointer}
.ttl{font-style:normal}
.wall{position:relative}.wall rect.wf{cursor:pointer}.wall rect.wd{stroke:#E3B54A!important;stroke-width:1.6!important;animation:wglint 3.4s ease-in-out infinite}.wall rect.sel{stroke:var(--ink)!important;stroke-width:2!important;stroke-dasharray:none!important}
@keyframes wglint{0%,100%{filter:none}50%{filter:brightness(1.3) drop-shadow(0 0 3px #F3D27A)}}
.wpop{position:absolute;z-index:5;width:230px;transform:translateY(-100%);background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.18);padding:9px 11px;display:grid;gap:3px;font-size:13.5px;animation:wpop .18s ease-out}.wpop b{font-weight:600;font-size:14px}.wpop span{color:var(--mute)}.wpop .lnk{justify-self:start;padding:0}
@keyframes wpop{from{opacity:0;transform:translateY(-92%)}to{opacity:1;transform:translateY(-100%)}}
.wall .wb{position:relative;overflow:hidden}.wdeco{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.wdeco.snow i{position:absolute;top:-8px;border-radius:50%;background:#fff;box-shadow:0 0 2px rgba(0,0,0,.25);opacity:.9;animation:wsnow linear infinite}
@keyframes wsnow{to{transform:translate(14px,190px)}}
.wdeco.leaf i{position:absolute;top:-20px;font-style:normal;font-size:15px;animation:wleaf linear infinite}
@keyframes wleaf{0%{transform:translate(0,0) rotate(0)}50%{transform:translate(-18px,95px) rotate(160deg)}100%{transform:translate(10px,190px) rotate(320deg)}}
.wdeco.flow b,.wdeco.sum b{position:absolute;bottom:2px;font-size:14px;font-weight:400}.wdeco.sum b{bottom:6px;font-size:16px}
@media (prefers-reduced-motion:reduce){.wdeco i{animation:none;top:auto;bottom:4px}.wall rect.wd{animation:none}}`;document.head.appendChild(st)}


// ---- illustrations des pages vides (pages de Plus)
window.SCEP_ILL=[
// la maison aux lauzes
'<svg viewBox="0 0 160 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 86h132"/><path d="M34 86V48l34-26 34 26v38"/><path d="M26 54 68 20l42 34"/><path d="M40 46h56M46 40h44M52 34h32"/><rect x="58" y="62" width="18" height="24" rx="2"/><rect x="84" y="56" width="12" height="12" rx="1.5"/><path d="M90 56v12M84 62h12"/><path d="M110 86V70q8-14 16 0v16"/><circle cx="128" cy="30" r="7"/><path d="M128 16v4M128 40v4M114 30h4M138 30h4"/></svg>',
// la brouette
'<svg viewBox="0 0 160 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 86h140"/><path d="M30 44h70l-12 24H44z"/><path d="M100 44l26-14h12"/><circle cx="60" cy="76" r="9"/><path d="M60 68l-6-24M66 68l22-0"/><path d="M42 40q10-14 22-4 12-12 24 2"/><path d="M118 86V58M112 64l6-6 6 6"/></svg>',
// le châtaignier
'<svg viewBox="0 0 160 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 86h140"/><path d="M80 86V56M80 66l-12-8M80 62l12-10"/><path d="M50 50q-14-22 10-30 6-14 22-8 18-8 26 8 20 4 12 26-6 14-24 10-10 8-24 2-16 6-22-8z"/><path d="M118 80q4-8 10 0M124 74v-4"/><circle cx="40" cy="80" r="3"/><circle cx="48" cy="82" r="2"/></svg>',
// la tasse et le carnet
'<svg viewBox="0 0 160 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 86h140"/><rect x="34" y="40" width="52" height="46" rx="4"/><path d="M42 52h36M42 62h30M42 72h22"/><path d="M98 58h28v18a10 10 0 0 1-10 10h-8a10 10 0 0 1-10-10z"/><path d="M126 62h4a6 6 0 0 1 0 12h-4"/><path d="M106 50q-4-6 0-12M116 50q-4-6 0-12"/></svg>'];

{const hh=t=>{let x=0;for(let i=0;i<t.length;i++)x=(x*31+t.charCodeAt(i))>>>0;return x};const st=document.createElement('style');st.textContent='.scep-ill{display:block;width:150px;max-width:50%;margin:14px auto 2px;color:color-mix(in srgb,var(--mute) 70%,transparent)}.scep-ill svg{width:100%;height:auto;display:block}#home p.empty{text-align:center}';document.head.appendChild(st);
 const deco=()=>{const h=$('#home');if(!h)return;h.querySelectorAll('p.empty:not([data-ill])').forEach(p=>{p.setAttribute('data-ill','1');const d=document.createElement('div');d.className='scep-ill';d.setAttribute('aria-hidden','true');d.innerHTML=window.SCEP_ILL[hh(p.textContent||'')%window.SCEP_ILL.length];p.before(d)})};
 new MutationObserver(()=>requestAnimationFrame(deco)).observe(document.getElementById('home')||document.body,{childList:true,subtree:true})}

// ---- icônes au trait à la place des emojis dans les boutons
(function(){
 var I={cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>',cart:'<path d="M6 6h15l-1.5 9h-12z"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M6 6 5 3H2"/>',vote:'<path d="M4 12h16v8H4z"/><path d="M8 12V5h8v7"/><path d="m10 8 1.5 1.5L14 7"/>',bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',belloff:'<path d="M6 8a6 6 0 0 1 9.5-4.9M18 8c0 7 3 9 3 9H9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0M3 3l18 18"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',refresh:'<path d="M20 11a8 8 0 0 0-14.9-3.5L4 9M4 4v5h5"/><path d="M4 13a8 8 0 0 0 14.9 3.5L20 15M20 20v-5h-5"/>',repeat:'<path d="M17 3l3 3-3 3"/><path d="M4 12V9a3 3 0 0 1 3-3h13"/><path d="M7 21l-3-3 3-3"/><path d="M20 12v3a3 3 0 0 1-3 3H4"/>',mega:'<path d="M3 10v4h4l8 5V5L7 10z"/><path d="M18 9a4 4 0 0 1 0 6"/>',phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',book:'<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h10"/>',ruler:'<path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/>',pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>'};
 var M={'📷':'cam','📸':'cam','💬':'chat','🗑️':'trash','🗑':'trash','🧮':'calc','✏️':'edit','✏':'edit','🛒':'cart','🗳️':'vote','🗳':'vote','🔔':'bell','🔕':'belloff','🔎':'search','🔍':'search','🔄':'refresh','🔁':'repeat','📣':'mega','📞':'phone','📘':'book','📓':'book','📏':'ruler','📌':'pin','🎞️':'film','🎞':'film'};
 var RX=/^(\s*)(📷|📸|💬|🗑️|🗑|🧮|✏️|✏|🛒|🗳️|🗳|🔔|🔕|🔎|🔍|🔄|🔁|📣|📞|📘|📓|📏|📌|🎞️|🎞)\uFE0F?\s*/;
 var svg=function(k){return '<svg class="eic" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[k]+'</svg>'};
 var fix=function(root){(root||document).querySelectorAll('button,label.ghost,label.btn,label.gh,a.btn,a.ghost,.pala button').forEach(function(b){var t=b.firstChild;while(t&&t.nodeType===1&&((t.tagName==='SPAN'&&!t.textContent.trim())||t.classList&&t.classList.contains('eicw')))t=t.nextSibling;if(!t||t.nodeType!==3)return;var m=t.nodeValue.match(RX);if(!m)return;var old=b.querySelector(':scope>.eicw');if(old)old.remove();b.dataset.eic='1';t.nodeValue=t.nodeValue.slice(m[0].length);var w=document.createElement('span');w.className='eicw';w.innerHTML=svg(M[m[2]]);b.insertBefore(w,t)})};
 var st=document.createElement('style');st.textContent='.eicw{display:inline-flex;vertical-align:-3px;margin-right:6px}.eicw:only-child{margin-right:0}';(document.head||document.documentElement).appendChild(st);
 var q=0;new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;fix()})}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});setTimeout(fix,200);
})();

})();
