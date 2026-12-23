/* La Scep, nouvelle version : moteur commun.
   Fichier fabriqué à partir de l'appli classique (v2build/gen.js) : ne pas modifier à la main. */
window.SCEP_MOTEUR=X=>{const E={},sb=X.sb,esc=X.esc;
E.c=(()=>{
let db=null;const toast=t=>X.toast(t);
let cfg=null;
let exps=[];
let me='';
let vans=[];
let budget=null;
const eur=c=>((c||0)/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fdate=s=>{if(!s)return '';{const t=today(),y0=new Date(Date.now()-864e5),yd=y0.getFullYear()+'-'+String(y0.getMonth()+1).padStart(2,'0')+'-'+String(y0.getDate()).padStart(2,'0');if(s===t)return 'auj.';if(s===yd)return 'hier'}const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d).toLocaleDateString('fr-FR',{day:'numeric',month:'short'})};
const CATS={quotidien:['Courses','Repas','Matériaux','Outillage','Sorties','Autre'],charges:['Électricité','Eau','Assurance','Internet','Taxe foncière','Entretien','Autre'],travaux:['Electricité','Plomberie','Toiture','Ouvertures','Chappes','Outillage/imprévus','Cloisons/Isolation/Peinture','Echaffaudage','Livraisons/Bouffe','Fenêtres','Facade','Administratif/autre tricount','Autre']};
const isT=p=>p==='charges'||p==='travaux';
const per=p=>cfg?.periods?.[p]||'p-'+p+'-1';
const mems=()=>cfg?.members||[];
const mem=id=>mems().find(m=>m.id===id);
const lotById=id=>(cfg?.lots||[]).find(l=>l.id===id);
const regs=()=>mems().filter(m=>!m.occ).map(m=>m.id);
const sepL=id=>!!(cfg?.lots||[]).find(l=>l.id===id)?.sep;
const lotOf=id=>{const m=mem(id);if(!m)return id;return sepL(m.lot)?m.id:m.lot};
const units=()=>(cfg?.lots||[]).flatMap(l=>{const ms=mems().filter(m=>m.lot===l.id);return !ms.length?[]:l.sep?ms.map(m=>({id:m.id,name:m.name,lot:l.id})):[l]});
const name=id=>mem(id)?.name||lotById(id)?.name||'Ancien membre';
const totT=()=>(cfg?.lots||[]).reduce((a,l)=>a+(+l.tant||0),0);
const RECL=['Électricité','Eau','Internet'];
const perHead=e=>e.page==='charges'&&cfg?.chargesRule==='nouveau'&&RECL.includes(e.cat);
const current=p=>exps.filter(e=>e.page===p&&e.period===per(p));
const sortE=l=>[...l].sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.createdAt||0)-(a.createdAt||0));
const BUD0={'Electricité':2000000,'Plomberie':1000000,'Toiture':1000000,'Ouvertures':1500000,'Chappes':1500000,'Outillage/imprévus':1000000,'Cloisons/Isolation/Peinture':2200000,'Echaffaudage':120000,'Livraisons/Bouffe':200000,'Fenêtres':1600000,'Administratif/autre tricount':500000,'Facade':0};
const travAll=()=>exps.filter(e=>e.page==='travaux'&&e.kind!=='transfer');
const budLines=()=>budget?.lines||BUD0;
const spentBy=()=>{const s={};for(const e of travAll())s[e.cat||'Autre']=(s[e.cat||'Autre']||0)+e.amount;return s};
const vW=pid=>{const m=mem(pid);if(!m)return 0;const l=lotById(m.lot);const n=mems().filter(x=>x.lot===m.lot).length||1;return (+l?.tant||0)/n};
function split(total,w){const W=w.reduce((a,b)=>a+b,0);if(!W||!w.length)return w.map(()=>0);const raw=w.map(x=>total*x/W),out=raw.map(Math.floor);let r=total-out.reduce((a,b)=>a+b,0);const ord=raw.map((x,i)=>[x-Math.floor(x),i]).sort((a,b)=>b[0]-a[0]);for(let k=0;r>0;k++,r--)out[ord[k%ord.length][1]]++;return out}
function lotShares(total){const lots=(cfg?.lots||[]).filter(l=>mems().some(m=>m.lot===l.id));const lp=split(total,lots.map(l=>+l.tant||0));return lots.map((l,i)=>({lot:l,amt:lp[i]}))}
function shares(e){const m={};
 if(isT(e.page)&&!perHead(e)){for(const {lot,amt} of lotShares(e.amount)){if(lot.sep){const ms=mems().filter(x=>x.lot===lot.id);split(amt,ms.map(()=>1)).forEach((c,j)=>m[ms[j].id]=(m[ms[j].id]||0)+c)}else m[lot.id]=(m[lot.id]||0)+amt}}
 else{const ids=(e.parts&&e.parts.length?e.parts:perHead(e)?regs():mems().map(x=>x.id));split(e.amount,ids.map(()=>1)).forEach((c,j)=>m[ids[j]]=(m[ids[j]]||0)+c)}
 return m}
function balances(list,byLot){const b={},put=(id,v)=>{if(byLot&&sepL(id)){const ms=mems().filter(m=>m.lot===id);split(Math.abs(v),ms.map(()=>1)).forEach((c,j)=>b[ms[j].id]=(b[ms[j].id]||0)+Math.sign(v)*c);return}const u=byLot?lotOf(id):id;b[u]=(b[u]||0)+v};(byLot?units():mems()).forEach(u=>b[u.id]=0);
 for(const e of list){put(e.payer,e.amount);if(e.kind==='transfer'){put(e.to,-e.amount);continue}const s=shares(e);for(const x in s)put(x,-s[x])}
 return b}
function settle(b){const cr=[],dt=[];for(const k in b){if(b[k]>0)cr.push([k,b[k]]);else if(b[k]<0)dt.push([k,-b[k]])}
 cr.sort((a,c)=>c[1]-a[1]);dt.sort((a,c)=>c[1]-a[1]);const out=[];let i=0,j=0;
 while(i<dt.length&&j<cr.length){const x=Math.min(dt[i][1],cr[j][1]);if(x>0)out.push({from:dt[i][0],to:cr[j][0],amount:x});dt[i][1]-=x;cr[j][1]-=x;if(!dt[i][1])i++;if(!cr[j][1])j++}
 return out}
function pstats(list,byLot){const o={},g=k=>o[byLot?lotOf(k):k]??={paid:0,share:0};for(const e of list){if(e.kind==='transfer')continue;g(e.payer).paid+=e.amount;const s=shares(e);for(const k in s)g(k).share+=s[k]}return o}
function combo(){const cq=current('charges'),bq=balances(current('quotidien').concat(cq.filter(perHead)),true),bc=balances(cq.filter(e=>!perHead(e)),true),bt={};for(const k of new Set([...Object.keys(bq),...Object.keys(bc)]))bt[k]=(bq[k]||0)+(bc[k]||0);return {bq,bc,bt}}
async function payBoth(t){const {bq,bc}=combo(),alloc={quotidien:0,charges:0};let rest=t.amount;
 for(const [p,b] of [['quotidien',bq],['charges',bc]]){const x=Math.max(0,Math.min(rest,-(b[t.from]||0),b[t.to]||0));alloc[p]+=x;rest-=x}
 alloc.charges+=rest;const docs=[];
 if(alloc.charges>0)docs.push({page:'charges',payer:t.from,to:t.to,amount:alloc.charges});
 if(alloc.quotidien>0){const bm=balances(current('quotidien').concat(current('charges').filter(perHead)));const dt=mems().filter(m=>m.lot===t.from||m.id===t.from).map(m=>[m.id,Math.max(0,-(bm[m.id]||0))]).sort((a,c)=>c[1]-a[1]),cr=mems().filter(m=>m.lot===t.to||m.id===t.to).map(m=>[m.id,Math.max(0,bm[m.id]||0)]).sort((a,c)=>c[1]-a[1]);let r=alloc.quotidien,i=0,j=0;
  while(r>0&&i<dt.length&&j<cr.length){const x=Math.min(r,dt[i][1],cr[j][1]);if(x>0){docs.push({page:'quotidien',payer:dt[i][0],to:cr[j][0],amount:x});r-=x;dt[i][1]-=x;cr[j][1]-=x}if(!dt[i][1])i++;if(j<cr.length&&!cr[j][1])j++}
  if(r>0)docs.push({page:'quotidien',payer:dt[0]?.[0]||t.from,to:cr[0]?.[0]||t.to,amount:r})}
 for(const d of docs)await db.collection('expenses').doc().set({...d,period:per(d.page),kind:'transfer',note:'remb',date:today(),createdAt:Date.now(),title:''})}
function amt(){return Math.round(parseFloat(($('#ef').elements.amount.value||'').replace(/\s/g,'').replace(',','.'))*100)}
function group(st){const g={};st.forEach(t=>{(g[t.from]??={who:t.from,lines:[],total:0});g[t.from].lines.push(t);g[t.from].total+=t.amount});return Object.values(g)}
function vRes(v){const a=vans.filter(x=>x.vote===v.id&&mem(x.person)),T=mems().reduce((s,m)=>s+vW(m.id),0),r=v.opts.map(()=>0);let ex=0;for(const x of a)if(x.choice>=0&&x.choice<r.length){r[x.choice]+=vW(x.person);ex+=vW(x.person)}return {a,T,r,ex}}
function budgetCross(p,n){if(!n||n.page!=='travaux'||n.kind==='transfer')return;const c=n.cat||'Autre',P=budLines()[c];if(!P)return;
 const now=spentBy()[c]||0,before=now-n.amount+(p&&p.cat===c&&p.page==='travaux'?p.amount:0);
 for(const t of [100,90]){if(before*100<P*t&&now*100>=P*t){window.HameauNews?.log({group:'Budget',text:t===100?`Budget dépassé : ${c} (${eur(now)} dépensés pour ${eur(P)} prévus)`:`Budget ${c} à ${Math.round(now*100/P)} % (${eur(now)} sur ${eur(P)})`,url:'/comptes-hameau/#budget'});return}}}
function descr2(c,p,n){const who=mem(me)?name(me):'Quelqu’un',U='/comptes-hameau/#';
 if(c==='calls'){if(n&&!p)return {group:'Appels de fonds',text:`${who} lance un appel de fonds « ${n.title} » : ${eur(n.amount)} à répartir aux tantièmes${n.due?', avant le '+fdate(n.due):''}`,url:U+'appels'};
  if(n&&p){const a=Object.keys(n.paid||{}).filter(k=>!(p.paid||{})[k]);if(a.length)return {group:'Appels de fonds',text:`${a.map(name).join(', ')} a versé sa part pour « ${n.title} »`,url:U+'appels'};if(n.closed&&!p.closed)return {group:'Appels de fonds',text:`Appel de fonds « ${n.title} » clos`,url:U+'appels'}}return null}
 if(c==='votes'){if(n&&!p)return {group:'Votes',text:`${who} lance un vote : « ${n.q} »${n.due?' (jusqu’au '+fdate(n.due)+')':''}. Va voter !`,url:U+'votes'};
  if(n&&p&&n.status==='clos'&&p.status!=='clos'){const {r,ex}=vRes(n),b=r.indexOf(Math.max(...r));return {group:'Votes',text:`Vote clos « ${n.q} » : ${ex?n.opts[b]+' l’emporte':'aucun vote'}`,url:U+'votes'}}return null}
 if(c==='tools'){if(n&&!p)return {group:'Outillage',text:`${who} a ajouté l’outil « ${n.name} »`,url:U+'outils'};if(n&&p&&n.holder!==p.holder)return {group:'Outillage',text:n.holder?`${name(n.holder)} a pris « ${n.name} »`:`« ${n.name} » a été rendu et rangé`,url:U+'outils'};return null}
 return null}
function descr(c,p,n){const who=mem(me)?name(me):'Quelqu’un',PG={quotidien:'quotidien',charges:'charges',travaux:'travaux'},U='/comptes-hameau/#';
 if(c==='expenses'){const e=n||p;if(!e)return null;const pg=PG[e.page]||'';
  if(e.kind==='transfer'){if(p||e.note==='report')return null;return {group:'Remboursements',text:`${name(e.payer)} a remboursé ${eur(e.amount)} à ${name(e.to)} (${pg})`,url:U+e.page}}
  if(!n)return {group:'Dépenses',text:`${who} a supprimé « ${e.title} » (${eur(e.amount)}, ${pg})`,url:U+e.page};
  if(!p)return {group:'Dépenses',text:`${name(e.payer)} a payé « ${e.title} » : ${eur(e.amount)} (${pg})${e.receipt?' · ticket joint':''}`,url:U+e.page};
  if(p.amount!==n.amount||p.title!==n.title||p.payer!==n.payer)return {group:'Dépenses',text:`${who} a modifié « ${n.title} » (${eur(n.amount)}, ${pg})`,url:U+n.page};return null}
 if(c==='archives'&&n&&!p)return {group:'Dépenses',text:`${who} a remis à zéro la page ${PG[n.page]||n.page} (${n.label})`,url:U+'historique'};
 return null}
return {set(o){for(const k in o)switch(k){case 'db':db=o.db;break;case 'cfg':cfg=o.cfg;break;case 'exps':exps=o.exps;break;case 'me':me=o.me;break;case 'vans':vans=o.vans;break;case 'budget':budget=o.budget;break;}},eur,today,fdate,CATS,isT,per,mems,mem,lotById,regs,sepL,lotOf,units,name,totT,split,lotShares,RECL,perHead,shares,balances,settle,current,sortE,pstats,combo,payBoth,amt,group,BUD0,travAll,budLines,spentBy,vW,vRes,budgetCross,descr2,descr}})();
E.k=(()=>{
let db=null;const toast=t=>X.toast(t);
let cfg=null;
let me='';
let wregs=[];
let tasks=[];
let mats=[];
let meets=[];
let wes=[];
const mem=id=>mems().find(m=>m.id===id);
const nm=id=>mem(id)?.name||'?';
const names=a=>(a||[]).map(nm).join(', ');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const fd=(s,o)=>s?pd(s).toLocaleDateString('fr-FR',o||{weekday:'short',day:'numeric',month:'short'}):'';
const ZONES=[['a-tom','Appart Tom','Appartements'],['a-flo','Appart Flo','Appartements'],['a-antho','Appart Antho','Appartements'],['a-alex','Appart Alexandre & Megan','Appartements'],['a-clem','Appart Clément & Aurélie','Appartements'],['a-val','Appart Val','Appartements'],['c-salle','Salle commune','Parties communes'],['c-jardin','Jardin','Parties communes'],['b-toit','Toiture','Bâtiment entier'],['b-facade','Façade','Bâtiment entier'],['b-reseaux','Réseaux (eau, élec, assainissement)','Bâtiment entier'],['x-admin','Administratif (contrats, assurances, démarches)','Administratif et vie commune'],['x-vie','Vie commune (organisation, appli, entretien)','Administratif et vie commune']].map(([id,name,g])=>({id,name:(window.SCEP_DEMO_ZN||{})[id]||name,g}));
const GROUPS=['Appartements','Parties communes','Bâtiment entier','Administratif et vie commune'];
const POSTES=['Électricité','Plomberie','Toiture','Ouvertures','Chappes','Cloisons/Isolation/Peinture','Fenêtres','Façade','Échafaudage','Démolition','Finitions','Administratif','Organisation','Entretien','Autre'];
const zname=id=>ZONES.find(z=>z.id===id)?.name||'';
const fdt=s=>{if(!s)return '';const [d,t]=s.split('T'),r=fd(d,{weekday:'long',day:'numeric',month:'long'})+(t?' à '+t.replace(':','h'):'');return r.charAt(0).toUpperCase()+r.slice(1)};
const mWhen=m=>m.status!=='sondage'?((m.slots||[]).find(s=>s.id===m.chosen)?.dt||''):'';
const mems=()=>cfg?.members||[];
const tProg=t=>t.status==='done'?1:(t.checks||[]).length?t.checks.filter(x=>x.d).length/t.checks.length:(t.prog||0)/100;
const pct=l=>l.length?Math.round(l.reduce((a,t)=>a+tProg(t),0)/l.length*100):0;
const sortL=l=>[...l].sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.createdAt||0)-(a.createdAt||0));
const ORD={doing:0,todo:1,done:2};
const byT=(a,b)=>(ORD[a.status]??1)-(ORD[b.status]??1)||(a.start||'9').localeCompare(b.start||'9');
const who=(sel)=>`<div class="chips">${mems().map(m=>`<label><input type="checkbox" name="who" value="${esc(m.id)}"${sel.includes(m.id)?' checked':''}>${esc(m.name)}</label>`).join('')}</div>`;
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const byId=id=>tasks.find(t=>t.id===id);
const blockers=t=>(t.after||[]).map(byId).filter(x=>x&&x.status!=='done');
const weDays=w=>{const o=[];for(let d=w.start;d<=(w.end||w.start)&&o.length<10;d=addD(d,1))o.push(d);return o};
const regOf=(w,p)=>wregs.find(r=>r.id===w.id+'_'+p)?.state||'';
const gstOf=(w,p)=>+(wregs.find(r=>r.id===w.id+'_'+p)?.guests)||0;
const weCount=w=>mems().filter(p=>regOf(w,p.id)==='oui').reduce((a,p)=>a+1+gstOf(w,p.id),0);
function depsCross(p,n,nid_){if(!n||!p||n.status!=='done'||p.status==='done')return;
 for(const t of tasks.filter(x=>(x.after||[]).includes(nid_)&&x.status!=='done'&&!blockers(x).length))window.HameauNews?.log({group:'Tâches',text:`« ${t.title} » (${zname(t.zone)}) peut commencer : « ${n.title} » est finie${t.who?.length?' · '+names(t.who):''}`,url:'/chantier-hameau/#taches',to:t.who?.length?t.who:undefined})}
function descr2(c,p,n){const who=mem(me)?nm(me):'Quelqu’un',U='/chantier-hameau/#';
 if(c==='ch_we'&&n&&!p)return {group:'Week-ends',text:`${who} propose un week-end chantier « ${n.title} » : ${fd(n.start,{weekday:'long',day:'numeric',month:'long'})}${n.end&&n.end!==n.start?' → '+fd(n.end,{weekday:'long',day:'numeric',month:'long'}):''}. Inscris-toi !`,url:U+'weekends'};
 if(c==='ch_wereg'&&n&&n.state!=='non'&&(!p||p.state!==n.state||(+p.guests||0)!==(+n.guests||0))){const w=wes.find(x=>x.id===n.we);if(!w)return null;const g=+n.guests||0,chg=p&&p.state===n.state;return {group:'Week-ends',text:`${nm(n.person)} ${n.state==='oui'?'vient':'viendra peut-être'} au week-end « ${w.title} »${g?` avec ${g} invité${g>1?'s':''}`:chg?' sans invité finalement':''} · total prévu : ${weCount(w)} personne${weCount(w)>1?'s':''}`,url:U+'weekends'}}
 return null}
function descr(c,p,n){const who=mem(me)?nm(me):'Quelqu’un',U='/chantier-hameau/#';
 if(c==='ch_tasks'&&n&&n.urg==='urgent'&&n.status!=='done'&&(!p||p.urg!=='urgent'))return {group:'Tâches',text:`⚠️ Tâche urgente : ${n.title} (${zname(n.zone)})`,url:U+'taches'};
if(c==='ch_tasks'){const t=n||p;if(!t)return null;const z=zname(t.zone);
  if(!n)return {group:'Tâches',text:`${who} a supprimé la tâche « ${t.title} » (${z})`,url:U+'taches'};
  if(!p)return {group:'Tâches',text:`${who} a créé la tâche « ${t.title} » (${z})${t.who?.length?' pour '+names(t.who):''}`,url:U+'taches'};
  if((n.steps||[]).length>(p.steps||[]).length){const x=n.steps[n.steps.length-1];return {group:'Tâches',text:`${who} : « ${n.title} » (${z}) → ${x.p} %${x.note?' · '+x.note:''}`,url:U+'taches'}}
  if(p.status!==n.status)return {group:'Tâches',text:n.status==='done'?`${who} a terminé « ${n.title} » (${z})`:n.status==='doing'?`${who} a commencé « ${n.title} » (${z})`:`${who} a remis « ${n.title} » à faire (${z})`,url:U+'taches'};
  const np=(n.photos||[]).length-(p.photos||[]).length;if(np>0)return {group:'Photos',text:`${who} a ajouté ${np} photo${np>1?'s':''} à « ${n.title} » (${z})`,url:U+'taches',photos:(n.photos||[]).slice(-np).map(x=>x.p||x)};
  return null}
 if(c==='ch_log'&&n&&!p)return {group:'Journal',text:`${names(n.who)} : ${n.text.slice(0,160)}${n.text.length>160?'…':''} (${zname(n.zone)})`,url:U+'journal',photos:(n.photos||[]).slice(0,6)};
 if(c==='ch_meet'&&n){if(!p)return {group:'Réunions',text:`${who} propose une réunion « ${n.title} » : ${n.slots.length} date${n.slots.length>1?'s':''} au choix, réponds au sondage`,url:U+'reunions'};
  if(n.status!=='sondage'&&p.status==='sondage')return {group:'Réunions',text:`Réunion « ${n.title} » programmée : ${fdt(mWhen(n))}`,url:U+'reunions'};
  if(n.cr&&!p.cr)return {group:'Réunions',text:`Compte rendu publié : « ${n.title} »`,url:U+'reunions'};return null}
 if(c==='ch_buy'&&n){if(!p)return {group:'Matériel',text:`${who} propose d’acheter « ${n.title} »${(n.opts||[]).length>1?' ('+n.opts.length+' options à comparer)':''} : à vous de voter`,url:U+'materiel'};if(n.status==='ok'&&p.status!=='ok')return {group:'Matériel',text:`Achat validé : ${n.opts?.[n.chosen]?.name||n.title}`,url:U+'materiel'};return null}
if(c==='ch_buyans')return null;
if(c==='ch_mat'&&n){if(!p)return {group:'Matériel',text:`${who} a ajouté « ${n.name} »${n.qty?' × '+n.qty:''} à la liste de matériel`,url:U+'materiel'};if(n.done&&!p.done)return {group:'Matériel',text:`${who} a acheté « ${n.name} »`,url:U+'materiel'};return null}
 return null}
return {set(o){for(const k in o)switch(k){case 'db':db=o.db;break;case 'cfg':cfg=o.cfg;break;case 'me':me=o.me;break;case 'wregs':wregs=o.wregs;break;case 'tasks':tasks=o.tasks;break;case 'mats':mats=o.mats;break;case 'meets':meets=o.meets;break;case 'wes':wes=o.wes;break;}},mem,nm,names,esc,ds,pd,addD,fd,ZONES,GROUPS,POSTES,zname,fdt,mWhen,mems,tProg,pct,sortL,ORD,byT,who,nid,byId,blockers,weDays,regOf,gstOf,weCount,depsCross,descr2,descr}})();
E.v=(()=>{
let db=null;const toast=t=>X.toast(t);
let cfg=null;
let me='';
let stays=[];
let dispo=[];
let vconf={};
let gstays=[];
let shop=[];
let stock=[];
let rides=[];
let pans=[];
let meals=[];
let polls=[];
let chores=[];
let duties=[];
const mem=id=>mems().find(m=>m.id===id);
const nm=id=>mem(id)?.name||'?';
const names=a=>(a||[]).map(nm).join(', ');
const fqL=ch=>FREQ[fq(ch)]||('Tous les '+fq(ch)+' jours');
const pollEnd=p=>p.end||((p.at||0)+POLL_D);
const pollOpen=p=>!p.closed&&Date.now()<pollEnd(p);
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const today=()=>ds(new Date());
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const fd=(s,o)=>s?pd(s).toLocaleDateString('fr-FR',o||{weekday:'short',day:'numeric',month:'short'}):'';
const eur=c=>((c||0)/100).toLocaleString('fr-FR',{style:'currency',currency:'EUR'});
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const strip=o=>{const {id,...r}=o;return r};
const mems=()=>cfg?.members||[];
const presentOn=d=>{const s=new Set();for(const x of stays)if(x.from<=d&&(x.to||x.from)>=d)s.add(x.person);for(const x of dispo)if(x.date===d&&x.state==='oui')s.add(x.person);return [...s].filter(mem)};
const gOn=d=>gstays.filter(x=>x.from<=d&&(x.to||x.from)>=d);
const guestsOn=d=>stays.filter(x=>x.from<=d&&(x.to||x.from)>=d).reduce((a,x)=>a+(+x.guests||0),0)+gOn(d).length;
const POLL_D=4*864e5;
const stayOn=(p,d)=>stays.find(x=>x.person===p&&x.from<=d&&(x.to||x.from)>=d);
const dspOf=(p,d)=>dispo.find(x=>x.id===p+'_'+d);
const beds=()=>+vconf.beds||0;
const FREQ={7:'Chaque dimanche',14:'Un dimanche sur deux',30:'Une fois par mois'};
const fq=ch=>Math.max(7,+ch.freq||7);
const sunOf=d=>{const w=pd(d).getDay();return w?addD(d,7-w):d};
const doneSun=()=>sunOf(today());
const choreDue=(ch,S)=>!ch.done||addD(ch.done,fq(ch))<=S;
const dutyOf=S=>duties.find(x=>x.id===S);
const duoFor=S=>{const d=dutyOf(S);return d&&(d.lock||S<today())?(d.who||[]):pickDuo(S)};
const low=s=>(+s.qty||0)<=(+s.min||0);
async function calApply(d,s0,w,g){const st=stayOn(me,d),ds=dspOf(me,d);
 const k=me+'_'+d,dref=db.collection('ch_dispo').doc(k);
 const ds2=s0==='non'?'non':s0==='peut'?'peut':(s0==='la'||s0==='dort')?'oui':(w?'oui':'');
 if(ds2)await dref.set({...(ds?strip(ds):{}),person:me,date:d,state:ds2,work:w&&ds2!=='non',by:me||''});else if(ds)await dref.delete();
 if(s0==='dort'){if(st){if((+st.guests||0)!==g)await db.collection('vh_stays').doc(st.id).set({...strip(st),guests:g})}
  else{const prev=stays.find(x=>x.person===me&&(x.to||x.from)===addD(d,-1)&&(+x.guests||0)===g),next=stays.find(x=>x.person===me&&x.from===addD(d,1)&&(+x.guests||0)===g);
   if(prev&&next){await db.collection('vh_stays').doc(prev.id).set({...strip(prev),to:next.to||next.from});await db.collection('vh_stays').doc(next.id).delete()}
   else if(prev)await db.collection('vh_stays').doc(prev.id).set({...strip(prev),to:d});
   else if(next)await db.collection('vh_stays').doc(next.id).set({...strip(next),from:d});
   else await db.collection('vh_stays').doc(nid()).set({person:me,from:d,to:d,guests:g,note:'',by:me||'',at:Date.now()})}}
 else if(st){const a=st.from,b=st.to||st.from;
  if(a===d&&b===d)await db.collection('vh_stays').doc(st.id).delete();
  else if(a===d)await db.collection('vh_stays').doc(st.id).set({...strip(st),from:addD(d,1)});
  else if(b===d)await db.collection('vh_stays').doc(st.id).set({...strip(st),to:addD(d,-1)});
  else{await db.collection('vh_stays').doc(st.id).set({...strip(st),to:addD(d,-1)});await db.collection('vh_stays').doc(nid()).set({...strip(st),from:addD(d,1),to:b,at:Date.now()})}}}
async function weSet(o){if(!mem(me))return toast('Choisis ton prénom en haut');const fri=o.fri,end=addD(fri,3),mine=stays.filter(x=>x.person===me&&x.from<=end&&(x.to||x.from)>=fri);
 const setD=async(d,st)=>{const ds=dspOf(me,d);if(ds?.state===st)return;await db.collection('ch_dispo').doc(me+'_'+d).set({...(ds?strip(ds):{}),person:me,date:d,state:st,work:st==='non'?false:!!ds?.work,by:me||''})};
 if(o.no){for(const x of mine)if(x.from>=fri&&(x.to||x.from)<=end)await db.collection('vh_stays').doc(x.id).delete();for(const d of [addD(fri,1),addD(fri,2)])await setD(d,'non');toast('C’est noté : pas là ce week-end');return}
 if(!o.from||!o.dep||o.dep<o.from)return toast('Le départ est avant l’arrivée');const g=Math.max(0,Math.min(30,parseInt(o.guests)||0));
 for(const d of [addD(fri,1),addD(fri,2)])if(dspOf(me,d)?.state==='non'&&d>=o.from&&d<=o.dep)await db.collection('ch_dispo').doc(me+'_'+d).delete();
 if(o.dep===o.from){for(const x of mine)if(x.from>=fri&&(x.to||x.from)<=end)await db.collection('vh_stays').doc(x.id).delete();await setD(o.from,'oui');toast('C’est noté : tu passes dans la journée');return}
 const st=mine[0],data={person:me,from:o.from,to:addD(o.dep,-1),guests:g,note:st?.note||'',by:me||'',at:st?.at||Date.now()};
 await db.collection('vh_stays').doc(st?st.id:nid()).set(data);for(const x of mine.slice(1))if(x.from>=fri&&(x.to||x.from)<=end)await db.collection('vh_stays').doc(x.id).delete();
 await setD(o.dep,'oui');toast('C’est noté, à ce week-end !')}
function pickDuo(S,extra){const P=presentOn(S),ix=new Map(mems().map((m,i)=>[m.id,i])),wk=Math.floor(pd(S).getTime()/6048e5),n=mems().length||1;
 const past=[...duties.filter(x=>x.id<S),...(extra||[])],cnt=p=>past.filter(x=>(x.who||[]).includes(p)).length,lst=p=>past.filter(x=>(x.who||[]).includes(p)).map(x=>x.id).sort().pop()||'';
 return P.sort((a,b)=>cnt(a)-cnt(b)||lst(a).localeCompare(lst(b))||((ix.get(a)+wk)%n)-((ix.get(b)+wk)%n)).slice(0,2)}
async function choreDone(ch){const S=doneSun(),du=dutyOf(S),who=du?.who?.length?du.who:duoFor(S);await db.collection('vh_chores').doc(ch.id).set({...strip(ch),ckd:[],done:S,last:{by:me||'',who,date:today()}});
 const left=chores.filter(c=>c.id!==ch.id&&choreDue(c,S));if(!left.length&&!du?.done){await db.collection('vh_choreduty').doc(S).set({...(du?strip(du):{}),date:S,who,lock:true,done:true});
  window.HameauNews?.log({group:'Corvées',text:`Corvées du dimanche faites ✓ (${names(who)||nm(me)})`,url:'/vie-hameau/#corvees'})}
 toast('« '+ch.name+' » faite ✓'+(left.length?'':' · tout est fait pour ce dimanche'))}
async function syncDuty(){if(!cfg||!db)return;const S=sunOf(today()),d=dutyOf(S),now=new Date(),wd=now.getDay(),lockNow=wd===0||(wd===6&&now.getHours()>=10);
 const prev=addD(S,-7),dp=dutyOf(prev);if(dp&&!dp.lock)await db.collection('vh_choreduty').doc(prev).set({...strip(dp),lock:true});
 if(d?.lock)return;const w=pickDuo(S);if(!w.length&&!d)return;
 if(!d||JSON.stringify(d.who||[])!==JSON.stringify(w)||lockNow){await db.collection('vh_choreduty').doc(S).set({...(d?strip(d):{}),date:S,who:w,lock:lockNow});
  if(lockNow&&w.length){const n=chores.filter(c=>choreDue(c,S));window.HameauNews?.log({group:'Corvées',text:`${wd===0?'Aujourd’hui':'Demain dimanche'}, ${w.length>1?'vous êtes':'tu es'} de corvée : ${names(w)}${n.length?' · '+n.map(c=>c.name).join(', '):''}`,url:'/vie-hameau/#corvees',to:w,by:''})}}}
async function shrink(file){if(!file||!file.type||!file.type.startsWith('image/')||file.type==='image/gif'||file.size<250000)return file;try{const bm=await createImageBitmap(file);const k=Math.min(1,1600/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);const tb=(t,q)=>new Promise(r=>c.toBlob(b=>r(b),t,q));let b=await tb('image/webp',.82);if(!b||b.type!=='image/webp')b=await tb('image/jpeg',.82);if(!b||b.size>=file.size)return file;const nm=(file.name||'image').replace(/\.[^.]+$/,'')+(b.type==='image/webp'?'.webp':'.jpg');return new File([b],nm,{type:b.type})}catch(_){return file}}
function descr4(c,p,n){const who=mem(me)?nm(me):'Quelqu’un',U='/vie-hameau/#';
 if(c==='vh_chores'&&n){if(!p)return {group:'Corvées',text:`${who} a créé la corvée « ${n.name} » (${fqL(n).toLowerCase()})`,url:U+'corvees'};
  if(n.done&&n.done!==p.done)return {group:'Corvées',text:`« ${n.name} » faite ✓${n.last?.who?.length?' ('+names(n.last.who)+')':''}`,url:U+'corvees'};return null}
 if(c==='vh_stock'&&n&&low(n)&&(!p||!low(p)))return {group:'Stocks',text:`Stock bas : ${n.name} (il reste ${n.qty} ${n.unit||''}) → ajouté à la liste de courses`,url:U+'stocks'};
 if(c==='vh_rides'&&n){const when=`${fd(n.date,{weekday:'long',day:'numeric',month:'long'})}${n.time?' à '+n.time.replace(':','h'):''}`;
  if(!p)return {group:'Covoiturage',text:`${nm(n.driver)} ${n.dir==='retour'?'redescend du hameau vers '+n.city:'monte au hameau depuis '+n.city} ${when} · ${n.seats} place${n.seats>1?'s':''} libre${n.seats>1?'s':''}`,url:U+'trajets'};
  const add=(n.pass||[]).filter(x=>!(p.pass||[]).includes(x)),rm=(p.pass||[]).filter(x=>!(n.pass||[]).includes(x));
  if(add.length)return {group:'Covoiturage',text:`${names(add)} monte avec toi (${n.city}, ${when})`,url:U+'trajets',to:[n.driver]};
  if(rm.length)return {group:'Covoiturage',text:`${names(rm)} ne vient plus dans ta voiture (${n.city}, ${when})`,url:U+'trajets',to:[n.driver]};return null}
 return null}
function descr(c,p,n){const who=mem(me)?nm(me):'Quelqu’un',U='/vie-hameau/#';
 if(c==='vh_meals'&&n){const a=(n.cook||[]).filter(x=>!(p?.cook||[]).includes(x));if(a.length)return {group:'Repas',text:`${names(a)} cuisine ${fd(n.date,{weekday:'long',day:'numeric',month:'long'})}${n.menu?' : '+n.menu:''}`,url:U+'repas'};return null}
 if(c==='expenses'&&n&&!p)return {group:'Dépenses',text:`${nm(n.payer)} a fait les courses : ${eur(n.amount)} (quotidien)`,url:'/comptes-hameau/#quotidien'};
 if(c==='vh_stays'&&n&&p&&(+p.guests||0)!==(+n.guests||0))return {group:'Séjours',text:`${nm(n.person)} vient finalement ${+n.guests?`avec ${n.guests} invité${n.guests>1?'s':''}`:'sans invité'} (du ${fd(n.from,{day:'numeric',month:'long'})} au ${fd(n.to,{day:'numeric',month:'long'})})`,url:U+'sejours'};
 if(c==='vh_stays'&&n&&!p)return {group:'Séjours',text:`${nm(n.person)} sera au hameau du ${fd(n.from,{weekday:'long',day:'numeric',month:'long'})} au ${fd(n.to,{weekday:'long',day:'numeric',month:'long'})}${+n.guests?` avec ${n.guests} invité${n.guests>1?'s':''}`:''}`,url:U+'sejours'};
 if(c==='vh_dec'&&n&&p&&n.old&&!p.old)return {group:'Décisions',text:`Plus d’actualité : ${n.text.slice(0,140)}`,url:U+'decisions'};
 if(c==='vh_book'&&n&&!p&&!n.guest)return {group:'Livre d’or',text:`${who} a écrit dans le livre d’or : « ${(n.text||'').slice(0,80)}${(n.text||'').length>80?'…':''} »`,url:U+'livre'};
 if(c==='vh_hist'&&n&&!p)return {group:'Histoire',text:`${who} a ajouté un moment à l’histoire du hameau : « ${n.title} »${(n.photos||[]).length?` (${n.photos.length} photo${n.photos.length>1?'s':''})`:''}`,url:U+'histoire'};
 if(c==='vh_dec'&&n&&!p)return {group:'Décisions',text:`Décision ajoutée : ${n.text.slice(0,140)}`,url:U+'decisions'};
 if(c==='vh_issues'&&n){if(!p)return {group:'Problèmes',text:`${n.urg==='urgent'?'⚠️ Urgent · ':''}${who} signale : ${n.title}${n.where?' ('+n.where+')':''}`,url:U+'problemes'};if(n.status==='taken'&&p.status!=='taken')return {group:'Problèmes',text:`${nm(n.taker)} s’occupe de « ${n.title} »`,url:U+'problemes'};if(n.status==='fixed'&&p.status!=='fixed')return {group:'Problèmes',text:`Réparé ✓ « ${n.title} » (${nm(n.fixedBy)})`,url:U+'problemes'};if(n.status==='open'&&p.status==='fixed')return {group:'Problèmes',text:`Le problème revient : ${n.title}`,url:U+'problemes'};return null}
if(c==='vh_docs'&&n&&!p)return {group:'Documents',text:`${who} a ajouté le document « ${n.title} » (${n.cat})`,url:U+'documents'};
 if(c==='vh_pros'&&n&&!p)return {group:'Artisans',text:`${who} a ajouté ${n.name} (${n.trade}) au carnet d’artisans`,url:U+'artisans'};
 return null}
return {set(o){for(const k in o)switch(k){case 'db':db=o.db;break;case 'cfg':cfg=o.cfg;break;case 'me':me=o.me;break;case 'stays':stays=o.stays;break;case 'dispo':dispo=o.dispo;break;case 'vconf':vconf=o.vconf;break;case 'gstays':gstays=o.gstays;break;case 'shop':shop=o.shop;break;case 'stock':stock=o.stock;break;case 'rides':rides=o.rides;break;case 'pans':pans=o.pans;break;case 'meals':meals=o.meals;break;case 'polls':polls=o.polls;break;case 'chores':chores=o.chores;break;case 'duties':duties=o.duties;break;}},mem,nm,names,fqL,pollEnd,pollOpen,ds,pd,today,addD,fd,eur,nid,strip,mems,presentOn,gOn,guestsOn,POLL_D,stayOn,dspOf,calApply,beds,weSet,FREQ,fq,sunOf,doneSun,choreDue,dutyOf,pickDuo,duoFor,choreDone,syncDuty,shrink,low,descr4,descr}})();
const act=(c,p,n,id)=>{try{const o=c==='expenses'||['calls','votes','tools','archives'].includes(c)?E.c:c.startsWith('ch_')?E.k:c.startsWith('vh_')?E.v:null;if(!o)return;const e=o.descr(c,p,n)||(o.descr2||o.descr4)(c,p,n);if(e&&e.text){if(id&&n)e.ref={c,id};X.log(e)}if(c==='expenses')E.c.budgetCross(p,n);if(c==='ch_tasks')E.k.depsCross(p,n,id)}catch(x){console.error(x)}};
let UB=null,W=null;
const bulk=c=>new Promise((res,rej)=>{if(!W){W={};setTimeout(async()=>{const w=W;W=null;const cs=Object.keys(w);try{let all=[],n=0,er=null;for(;;){let q=sb.from('kv').select('coll,id,data').in('coll',cs);if(q.order)q=q.order('coll').order('id');if(q.range)q=q.range(n,n+999);const {data,error}=await q;if(error){er=error;break}all=all.concat(data);if(!q.range||data.length<1000)break;n+=1000}
 for(const k of cs)for(const f of w[k])f.res(er?{data:null,error:er}:{data:all.filter(r=>r.coll===k),error:null})}catch(e){for(const k of cs)for(const f of w[k])f.res({data:null,error:e})}},20)}(W[c]??=[]).push({res,rej})});
function makeDb(){const L=[],cache={},loading={};
 const snapDoc=(c,id)=>{const d=cache[c]?.get(id);return {id,exists:!!d,data:()=>d,metadata:{fromCache:false}}};
 const snapCol=c=>{const docs=[...(cache[c]||new Map())].map(([id,d])=>({id,exists:true,data:()=>d}));return {docs,size:docs.length,empty:!docs.length,metadata:{fromCache:false}}};
 const emit=c=>{for(const l of L)if(l.c===c)try{l.cb(l.id?snapDoc(c,l.id):snapCol(c))}catch(e){console.error(e)}};
 const LS='hameau-kv-',QK='hameau-q',isNet=e=>!navigator.onLine||/fetch|network|Failed|Load failed/i.test(e?.message||'');
 let Q=[];try{Q=JSON.parse(localStorage.getItem(QK)||'[]')}catch(_){}
 const offMsg=()=>{let el=document.getElementById('hOff');const off=!navigator.onLine,n=Q.length;if(!off&&!n){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='hOff';el.setAttribute('role','status');el.style.cssText='position:fixed;left:12px;bottom:calc(104px + env(safe-area-inset-bottom));z-index:40;background:#22302a;color:#fff;border-radius:999px;padding:10px 16px;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);max-width:calc(100vw - 140px)';document.body.appendChild(el)}
  el.textContent=off?`Hors connexion${n?` · ${n} modification${n>1?'s':''} en attente`:' · tes modifications seront envoyées au retour du réseau'}`:`Envoi de ${n} modification${n>1?'s':''}…`};
 const saveQ=()=>{try{localStorage.setItem(QK,JSON.stringify(Q))}catch(_){}offMsg()};
 const saveL=c=>{try{localStorage.setItem(LS+c,JSON.stringify([...(cache[c]||[])]))}catch(_){}};
 const fromL=c=>{try{const v=localStorage.getItem(LS+c);return v?new Map(JSON.parse(v)):null}catch(_){return null}};
 const applyQ=c=>{for(const q of Q)if(q.c===c){(cache[c]??=new Map());q.op==='set'?cache[c].set(q.id,q.d):cache[c].delete(q.id)}};
 let flushing=false;const flush=async()=>{if(flushing||!Q.length||!navigator.onLine)return;flushing=true;offMsg();try{while(Q.length){const q=Q[0];const r=q.op==='set'?await sb.from('kv').upsert({coll:q.c,id:q.id,data:q.d,updated_at:new Date().toISOString()}):await sb.from('kv').delete().eq('coll',q.c).eq('id',q.id);
  if(r.error&&isNet(r.error))break;if(r.error)console.error(r.error);Q.shift();saveQ();if(!r.error)try{act(q.c,q.prev,q.op==='set'?q.d:null,q.id)}catch(_){}}}finally{flushing=false;offMsg()}};
 addEventListener('online',()=>{flush().then(()=>reload())});addEventListener('offline',offMsg);setTimeout(()=>{offMsg();flush()},1500);
 const load=c=>loading[c]??=(async()=>{if(!cache[c]){const m=fromL(c);if(m){cache[c]=m;applyQ(c);emit(c)}}const {data,error}=await bulk(c);
  if(error){if(cache[c]&&isNet(error)){delete loading[c];return}throw error}cache[c]=new Map(data.map(r=>[r.id,r.data]));applyQ(c);saveL(c);emit(c)})();
 const reload=()=>{for(const c in loading){delete loading[c];load(c).catch(()=>{})}};
 sb.channel('kv-live').on('postgres_changes',{event:'*',schema:'public',table:'kv'},p=>{const r=p.eventType==='DELETE'?p.old:p.new;const c=r?.coll;if(!c||!cache[c])return reload();if(p.eventType==='DELETE')cache[c].delete(r.id);else cache[c].set(r.id,r.data);emit(c)}).subscribe();
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)reload()});setInterval(()=>{if(!document.hidden)reload()},60000);
 const ref=(c,id)=>({id,
  async set(d){const prev=cache[c]?.get(id);const {error}=await sb.from('kv').upsert({coll:c,id,data:d,updated_at:new Date().toISOString()});if(error){if(!isNet(error))throw error;Q.push({op:'set',c,id,d,prev:prev??null,t:Date.now()});saveQ()}(cache[c]??=new Map()).set(id,d);saveL(c);emit(c);if(!error)act(c,prev,d,id)},
  async update(d){const cur=cache[c]?.get(id);if(!cur)throw {message:'Document introuvable'};await this.set({...cur,...d})},
  async delete(){const prev=cache[c]?.get(id);if(UB&&prev!==undefined&&Date.now()-UB.t<10000)UB.items.push({c,id,d:prev});const {error}=await sb.from('kv').delete().eq('coll',c).eq('id',id);if(error){if(!isNet(error))throw error;Q.push({op:'del',c,id,prev:prev??null,t:Date.now()});saveQ()}cache[c]?.delete(id);saveL(c);emit(c);if(!error)act(c,prev,null)},
  onSnapshot(cb,err){L.push({c,id,cb});if(cache[c])cb(snapDoc(c,id));else load(c).catch(e=>err&&err(e));return()=>{}}});
 return {reload,enAttente:()=>Q.length,doc:p=>{const [c,i]=p.split('/');return ref(c,i)},collection:c=>({doc:i=>ref(c,i||crypto.randomUUID()),onSnapshot(cb,err){L.push({c,id:null,cb});if(cache[c])cb(snapCol(c));else load(c).catch(e=>err&&err(e));return()=>{}}})}}
E.db=makeDb();for(const k of ['c','k','v'])E[k].set({db:E.db});
return E};
/* le mot occitan du jour : même liste et même tirage que la version classique */
window.SCEP_OC=(()=>{const OC=[['castanha','la châtaigne'],['ostal','la maison'],['pèira','la pierre'],['aiga','l’eau'],['fuòc','le feu'],['pan','le pain'],['solelh','le soleil'],['luna','la lune'],['nuèch','la nuit'],['nèu','la neige'],['vent','le vent'],['amic','l’ami'],['trabalh','le travail'],['bòsc','le bois, la forêt'],['lausa','la lauze'],['faissa','la terrasse cultivée'],['clèda','la clède, le séchoir à châtaignes'],['cabra','la chèvre'],['ase','l’âne'],['gat','le chat'],['bèl','beau'],['pichon','petit'],['ivèrn','l’hiver'],['estiu','l’été'],['prima','le printemps'],['fenèstra','la fenêtre'],['pòrta','la porte'],['teulada','la toiture'],['mercé','merci'],['adieu','bonjour, salut (oui, en occitan on dit adieu pour saluer)'],['bonjorn','bonjour'],['bona nuèch','bonne nuit'],['bon apetís','bon appétit']];
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
return d=>OC[hash('oc'+d)%OC.length]})();
/* calculateur, plans, BD, chiffres, horoscope, journal : repris de la version classique */
window.SCEP_PLUS=G=>{const {D,esc,nm,mem,today,addD,presentOn,tProgH,me}=G;
return {...(()=>{const OX={};
const lc=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const f1=n=>(Math.round(n*10)/10).toLocaleString('fr-FR');
const f2=n=>(Math.round(n*100)/100).toLocaleString('fr-FR');
const num=v=>{const x=parseFloat(String(v??'').replace(',','.'));return isFinite(x)?x:0};
const LV={g:'Vue générale',0:'Rez-de-ch.',1:'1er étage',2:'2e étage',3:'3e étage',t:'Terrain'};
const RC=['#E4EFE8','#CFE3D6','#F4D9C6','#D8D3EE','#F6E7B4','#E8F1F6','#FFF6E6','#F2F0EA','#F7D7DE','#DDEBD3'];
const area=r=>r.w*r.h/10000;
function bounds(docs){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const d of docs){if(!d)continue;for(const r of d.rooms||[]){x0=Math.min(x0,r.x);y0=Math.min(y0,r.y);x1=Math.max(x1,r.x+r.w);y1=Math.max(y1,r.y+r.h)}for(const it of d.items||[]){x0=Math.min(x0,it.x-50);y0=Math.min(y0,it.y-50);x1=Math.max(x1,it.x+50);y1=Math.max(y1,it.y+50)}if(d.bg){x0=Math.min(x0,d.bg.x);y0=Math.min(y0,d.bg.y);x1=Math.max(x1,d.bg.x+d.bg.w);y1=Math.max(y1,d.bg.y+d.bg.h)}}
 if(x0>x1){x0=0;y0=0;x1=1000;y1=700}const p=Math.max(x1-x0,y1-y0)*.06+30;return [x0-p,y0-p,x1-x0+2*p,y1-y0+2*p]}
function roomTasks(zone,r){const n=lc(r.n);return (D.ch_tasks||[]).filter(t=>t.status!=='done'&&t.zone===zone&&(t.room===r.id||(n.length>2&&lc(t.title).includes(n))))}
function planSvg(doc,o={}){const vb=o.vb||bounds([doc]),[,,W,Hh]=vb,fs=Math.max(W,Hh)/34,sw=Math.max(W,Hh)/180;let s='';
 if(doc.bg&&o.bg!==false&&(o.edit||doc.bg.show))s+=`<image data-bgp="${esc(doc.bg.path)}" x="${doc.bg.x}" y="${doc.bg.y}" width="${doc.bg.w}" height="${doc.bg.h}" opacity="${doc.bg.op??.4}" preserveAspectRatio="none"/>`;
 (doc.rooms||[]).forEach((r,i)=>{const sel=o.sel&&o.sel.t==='r'&&o.sel.i===i,a=area(r),cx=r.x+r.w/2,cy=r.y+r.h/2,small=Math.min(r.w,r.h)<fs*4;
  s+=`<g data-ri="${i}" style="cursor:pointer"><rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" fill="${r.c||RC[i%RC.length]}" stroke="${sel?'#6B3D22':'#2b302d'}" stroke-width="${sel?sw*1.6:sw}"/>`;
  s+=`<text x="${cx}" y="${cy-(small?0:fs*.15)}" font-size="${small?fs*.75:fs}" text-anchor="middle" font-weight="700" fill="#1F2A24">${esc(r.n||'Pièce')}</text>`;
  if(!small&&!r.link)s+=`<text x="${cx}" y="${cy+fs*1.05}" font-size="${fs*.82}" text-anchor="middle" fill="#456">${f1(a)} m²</text>`;
  if(r.link)s+=`<text x="${cx}" y="${cy+fs*1.05}" font-size="${fs*.75}" text-anchor="middle" fill="#6B3D22">ouvrir ›</text>`;
  if(o.counts&&!r.link){const n=roomTasks(doc.zone,r).length;if(n)s+=`<circle cx="${r.x+r.w-fs*.9}" cy="${r.y+fs*.9}" r="${fs*.62}" fill="#A9452B"/><text x="${r.x+r.w-fs*.9}" y="${r.y+fs*1.17}" font-size="${fs*.75}" fill="#fff" text-anchor="middle" font-weight="800">${n}</text>`}
  s+='</g>';
  if(sel&&o.edit){const hr=fs*.55;s+=`<g fill="#fff" stroke="#6B3D22" stroke-width="${sw}"><circle data-h="br" cx="${r.x+r.w}" cy="${r.y+r.h}" r="${hr}"/></g><text x="${cx}" y="${r.y-fs*.35}" font-size="${fs*.8}" text-anchor="middle" fill="#6B3D22" font-weight="700">${f2(r.w/100)} m</text><text x="${r.x+r.w+fs*.4}" y="${cy}" font-size="${fs*.8}" fill="#6B3D22" font-weight="700">${f2(r.h/100)} m</text>`}});
 (doc.items||[]).forEach((it,i)=>{const sel=o.sel&&o.sel.t==='i'&&o.sel.i===i,w=it.w||90,rot=it.r||0;
  if(it.t==='pt')s+=`<text data-ii="${i}" x="${it.x}" y="${it.y+fs*.35}" font-size="${fs*1.1}" text-anchor="middle" style="cursor:pointer">${esc(it.k||'⚡')}</text>`;
  else if(it.t==='door')s+=`<g data-ii="${i}" transform="rotate(${rot} ${it.x} ${it.y})"><line x1="${it.x-w/2}" y1="${it.y}" x2="${it.x+w/2}" y2="${it.y}" stroke="#fff" stroke-width="${sw*2.2}"/><path d="M${it.x-w/2} ${it.y} L${it.x-w/2} ${it.y-w} A${w} ${w} 0 0 1 ${it.x+w/2} ${it.y}" fill="none" stroke="#2b302d" stroke-width="${sw*.6}"/><rect x="${it.x-w/2}" y="${it.y-w}" width="${w}" height="${w}" fill="transparent"/></g>`;
  else if(it.t==='win')s+=`<g data-ii="${i}" transform="rotate(${rot} ${it.x} ${it.y})"><rect x="${it.x-w/2}" y="${it.y-sw*1.4}" width="${w}" height="${sw*2.8}" fill="#9fd0ea" stroke="#2b302d" stroke-width="${sw*.4}"/><rect x="${it.x-w/2}" y="${it.y-30}" width="${w}" height="60" fill="transparent"/></g>`;
  if(sel)s+=`<circle cx="${it.x}" cy="${it.y}" r="${fs*1.2}" fill="none" stroke="#6B3D22" stroke-width="${sw}" stroke-dasharray="${sw*2} ${sw}"/>`});
 if(o.cal)o.cal.forEach(p=>s+=`<circle cx="${p[0]}" cy="${p[1]}" r="${fs*.45}" fill="#A9452B"/>`);
 return `<svg viewBox="${vb.join(' ')}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`}
const OUV={
 cloison:{n:'Cloison placo',ic:'🧱',f:[['L','Longueur de la cloison (m)',4],['H','Hauteur (m)',2.5],['P','Nombre de portes',1],['F','Faces (1 ou 2)',2],['I','Isolant phonique ? (1 = oui, 0 = non)',1]],fiche:'cloison',
  c:(v,m)=>{const S=Math.max(0,v.L*v.H-v.P*1.84),SF=S*v.F,k=1+m;return [['Plaques BA13 1,20 × 2,50 m',Math.ceil(SF*k/3),'',9],['Rails R48 (3 m)',Math.ceil(v.L*2*k/3),'',4.5],['Montants M48 (longueur ≥ hauteur)',Math.ceil((v.L/0.6+1+v.P*2)*k),'',5],['Vis TTPC 25',Math.ceil(SF*20*k/1000),'boîte(s) de 1000',14],['Bande à joint',Math.ceil(SF*1.4/150),'rouleau(x) de 150 m',6],['Enduit à joint',Math.ceil(SF*0.35/25),'sac(s) de 25 kg',22],...(v.I?[['Laine 45 mm',Math.ceil(S*k/6),'rouleau(x) d’environ 6 m²',28]]:[])]}},
 doublage:{n:'Doublage isolé (mur)',ic:'🌫️',f:[['L','Longueur du mur (m)',4],['H','Hauteur (m)',2.5],['O','Ouvertures à déduire (m²)',1.5],['R','m² par rouleau de laine',4.3]],fiche:'isolation',
  c:(v,m)=>{const S=Math.max(0,v.L*v.H-v.O),k=1+m;return [['Laine de verre',Math.ceil(S*k/v.R),'rouleau(x) de '+f1(v.R)+' m²',32],['Frein-vapeur hygrovariable',Math.ceil(S*1.15/60),'rouleau(x) de 60 m²',120],['Adhésif frein-vapeur',Math.ceil((v.L*2+v.H*2)/25),'rouleau(x) de 25 m',16],['Fourrures F530 (3 m)',Math.ceil((v.L/0.6+1)*Math.ceil(v.H/3)*k),'',3.5],['Suspentes',Math.ceil(S*2.5),'',0.4],['Plaques BA13 1,20 × 2,50 m',Math.ceil(S*k/3),'',9],['Vis TTPC 25',Math.ceil(S*20/1000),'boîte(s) de 1000',14],['Bande + enduit',Math.ceil(S*0.35/25),'sac(s) de 25 kg + 1 rouleau',28]]}},
 plafond:{n:'Plafond placo',ic:'⬜',f:[['S','Surface du plafond (m²)',12],['I','Isolant ? (1 = oui, 0 = non)',1]],
  c:(v,m)=>{const k=1+m;return [['Plaques BA13 1,20 × 2,50 m',Math.ceil(v.S*k/3),'',9],['Fourrures F530 (3 m)',Math.ceil(v.S/1.5*k),'',3.5],['Suspentes',Math.ceil(v.S*2.5),'',0.4],['Vis TTPC 25',Math.ceil(v.S*22/1000),'boîte(s) de 1000',14],['Bande + enduit',Math.ceil(v.S*0.35/25),'sac(s) de 25 kg + 1 rouleau',28],...(v.I?[['Laine de verre',Math.ceil(v.S*k/4.3),'rouleau(x) de 4,3 m²',32],['Frein-vapeur hygrovariable',Math.ceil(v.S*1.15/60),'rouleau(x) de 60 m²',120]]:[])]}},
 osb:{n:'Plancher OSB',ic:'🪵',f:[['S','Surface (m²)',12],['E','Épaisseur (mm)',18]],fiche:'osb',
  c:(v,m)=>[['Panneaux OSB3 '+v.E+' mm rainurés (2,50 × 0,675 m)',Math.ceil(v.S*(1+m)/1.69),'',v.E>18?24:19],['Vis bois 4,5 × 50',Math.ceil(v.S*15/500),'boîte(s) de 500',22],['Colle PU pour les rainures',Math.ceil(v.S/8),'cartouche(s)',9]]},
 parquet:{n:'Parquet flottant',ic:'🟫',f:[['S','Surface (m²)',12],['C','m² par colis',2],['P','Périmètre de la pièce (m)',14]],
  c:(v,m)=>[['Parquet',Math.ceil(v.S*(1+m)/v.C),'colis de '+f1(v.C)+' m²',v.C*28],['Sous-couche',Math.ceil(v.S*1.05/15),'rouleau(x) de 15 m²',35],['Plinthes (2,40 m)',Math.ceil(v.P*(1+m)/2.4),'',8]]},
 carrelage:{n:'Carrelage',ic:'🔲',f:[['S','Surface (m²)',6],['M','m² par boîte',1.44],['J','Largeur du joint (mm)',3],['E','Double encollage ? (1 = oui, 0 = non)',1]],
  c:(v,m)=>[['Carrelage',Math.ceil(v.S*(1+m)/v.M),'boîte(s) de '+f2(v.M)+' m²',v.M*25],['Colle à carrelage',Math.ceil(v.S*(v.E?6:4)/25),'sac(s) de 25 kg',18],['Joint',Math.ceil(v.S*0.15*v.J/5),'sac(s) de 5 kg',14],['Croisillons',Math.ceil(v.S/10),'sachet(s)',4]]},
 peinture:{n:'Peinture',ic:'🖌️',f:[['P','Périmètre de la pièce (m)',14],['H','Hauteur (m)',2.5],['O','Ouvertures à déduire (m²)',3],['Pl','Surface du plafond (m², 0 si non)',12],['C','Nombre de couches',2]],
  c:(v,m)=>{const S=Math.max(0,v.P*v.H-v.O)+v.Pl;return [['Sous-couche',Math.ceil(S*(1+m)/10/10),'pot(s) de 10 L',55],['Peinture',Math.ceil(S*v.C*(1+m)/10/10),'pot(s) de 10 L',75],['Rouleaux + bâche + adhésif',1,'kit',25]]}},
 chaux:{n:'Enduit à la chaux',ic:'🏺',f:[['S','Surface (m²)',10],['E','Épaisseur (cm)',1.5]],fiche:'chaux',
  c:(v,m)=>{const kg=v.S*v.E*15*(1+m);return [['Enduit chaux prêt à l’emploi',Math.ceil(kg/25),'sac(s) de 25 kg ('+Math.round(kg)+' kg)',19],['Gobetis d’accroche',Math.ceil(v.S/8),'sac(s) de 25 kg',16]]}},
 chape:{n:'Chape',ic:'⬛',f:[['S','Surface (m²)',12],['E','Épaisseur (cm)',5]],
  c:(v,m)=>{const V=v.S*v.E/100*(1+m);return [['Mortier de chape',Math.ceil(V*2000/35),'sac(s) de 35 kg ('+f2(V)+' m³)',7],['Bande périphérique',Math.ceil(v.S/10),'rouleau(x) de 25 m',8],['Film polyane',Math.ceil(v.S*1.15/25),'rouleau(x) de 25 m²',18]]}}};
const LVL={1:['Facile','#6B3D22'],2:['Moyen','#B08900'],3:['Délicat','#A9452B']};
function stats(p){const t=today(),from=p==='mois'?t.slice(0,8)+'01':p==='annee'?t.slice(0,4)+'-01-01':'0000';const inP=d=>d&&d>=from&&d<=t;const ms=x=>x?new Date(x).toISOString().slice(0,10):'';
 const T=D.ch_tasks||[],done=T.filter(x=>x.status==='done'),doneP=p==='tout'?done:done.filter(x=>inP(ms(x.doneAt)||x.end||'')),prog=T.length?Math.round(T.reduce((s,x)=>s+tProgH(x),0)/T.length*100):0;
 const we=(D.ch_we||[]).filter(w=>(w.end||w.start)<=t&&inP(w.start)),logs=(D.ch_log||[]).filter(l=>inP(l.date)),photos=logs.reduce((s,l)=>s+(l.photos||[]).length,0);
 const vol=new Set([...(D.volunteers||[]).filter(v=>p==='tout'||(D.vh_gstays||[]).some(g=>lc(g.name).split(' ')[0]===lc(v.name).split(' ')[0]&&inP(g.from))).map(v=>lc(v.name)),...(D.vh_gstays||[]).filter(g=>inP(g.from)).map(g=>lc(g.name))]).size;
 const trav=(D.expenses||[]).filter(e=>e.page==='travaux'&&inP(e.date)).reduce((s,e)=>s+(+e.amount||0),0);
 const nights=(D.vh_stays||[]).filter(s=>inP(s.from)).reduce((s,x)=>s+Math.max(1,Math.round((new Date((x.to||x.from)+'T12:00')-new Date(x.from+'T12:00'))/864e5)),0);
 const dec=(D.vh_dec||[]).filter(d=>inP(ms(d.at)||d.date||'')).length;
 const months=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const k=d.toISOString().slice(0,7);months.push([d.toLocaleDateString('fr-FR',{month:'short'}),done.filter(x=>(ms(x.doneAt)||'').startsWith(k)).length+(D.ch_log||[]).filter(l=>(l.date||'').startsWith(k)).length])}
 return {prog,done:doneP.length,we:we.length,logs:logs.length,photos,vol,trav,nights,dec,months}}
function visits(v){const f=lc(v.name).split(' ')[0];const G=(D.vh_gstays||[]).filter(g=>lc(g.name).split(' ')[0]===f);return {n:G.length+(v.extra||0),last:G.map(g=>g.from).sort().pop()||v.last||'',next:G.map(g=>g.from).filter(d=>d>=today()).sort()[0]||''}}
const l=document.createElement('link');
const monday=d=>{const x=new Date(d+'T12:00'),k=(x.getDay()+6)%7;return addD(d,-k)};
const ms2=t=>!t?0:typeof t==='number'?t:(Date.parse(t)||0);
const dayName=d=>{const s=new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'long'});return s.charAt(0).toUpperCase()+s.slice(1)};
const fstn=id=>(nm(id)||'').split(/[ &]/)[0];
const cut=(t,n)=>{t=String(t||'').trim();return t.length>n?t.slice(0,n-1).replace(/\s+\S*$/,'')+'…':t};
function bdWeek(w0){const w1=addD(w0,6),inW=d=>d&&d>=w0&&d<=w1,t0=Date.parse(w0+'T00:00'),t1=Date.parse(w1+'T23:59');
 const logs=(D.ch_log||[]).filter(l=>inW(l.date)).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||ms2(a.createdAt)-ms2(b.createdAt));
 const done=(D.ch_tasks||[]).filter(t=>t.status==='done'&&ms2(t.doneAt)>=t0&&ms2(t.doneAt)<=t1);
 const exps=(D.expenses||[]).filter(e=>e.kind!=='transfer'&&inW(e.date)&&e.amount>=10000).sort((a,b)=>b.amount-a.amount);
 const iss=(D.vh_issues||[]).filter(x=>ms2(x.at)>=t0&&ms2(x.at)<=t1);
 const meals=(D.vh_meals||[]).filter(m=>inW(m.date||m.id)&&(m.cook||[]).length);
 const book=(D.vh_book||[]).filter(b=>ms2(b.at)>=t0&&ms2(b.at)<=t1+864e5);
 const ppl=new Set();for(const l of logs)(l.who||[l.by]).forEach(x=>x&&ppl.add(x));try{for(let d=w0;d<=w1;d=addD(d,1))presentOn(d).forEach(x=>ppl.add(x))}catch(_){}
 const P=[];for(const l of logs)for(const p of (l.photos||[])){const pa=p?.p||p;if(pa&&typeof pa==='string')P.push({p:pa,l})}
 // choisir jusqu'à 6 photos : d'abord le week-end, des journées et des auteurs différents
 const we=d=>{const k=new Date(d+'T12:00').getDay();return k===0||k===6},FV=new Set((D.photofav||[]).map(x=>x.p||x.id));P.sort((a,b)=>(FV.has(b.p)-FV.has(a.p))||(we(b.l.date)-we(a.l.date)));const pick=[],seen=new Set();for(const x of P){const k=x.l.id;if(seen.has(k))continue;seen.add(k);pick.push(x);if(pick.length>=6)break}for(const x of P){if(pick.length>=6)break;if(!pick.includes(x))pick.push(x)}pick.sort((a,b)=>(a.l.date||'').localeCompare(b.l.date||''));
 const T=[];if(done[0])T.push(cut(done[0].title,32));if(iss[0])T.push(cut(iss[0].title,28));if(ppl.size>=3)T.push(`${ppl.size} au hameau`);if(meals[0]&&T.length<3)T.push(`les fourneaux de ${fstn(meals[0].cook[0])}`);if(exps[0]&&T.length<3)T.push(cut(exps[0].title,24).toLowerCase());
 return {w0,w1,logs,done,exps,iss,meals,book,ppl:[...ppl].filter(x=>typeof mem!=='function'||mem(x)),pick,title:T.slice(0,3).join(' · ')||'Une semaine tranquille',empty:!logs.length&&!done.length&&!exps.length&&!iss.length&&!meals.length&&!P.length}}
function bdNum(w0){const ds=[...(D.ch_log||[]).map(l=>l.date),...(D.expenses||[]).map(e=>e.date)].filter(Boolean).sort();const f=ds[0]?monday(ds[0]):w0;return Math.max(1,Math.round((Date.parse(w0)-Date.parse(f))/(7*864e5))+1)}
OX.bdLatest=()=>{const t=today(),wd=new Date(t+'T12:00').getDay(),h=new Date().getHours();return (wd===0&&h>=18)?monday(t):addD(monday(t),-7)};
const PEINES=['3 jours de corvée de vaisselle','Le pain et les croissants pour tout le hameau un week-end','Porter tous les sacs de ciment du prochain week-end chantier','Corvée de toilettes sèches pendant un week-end','5 jours de corvées','L’apéro et le repas du samedi soir pour tout le monde','Privé de la meilleure chambre pendant un mois','10 jours d’exclusion du hameau'];
return {OUV:OUV,planSvg:planSvg,bounds:bounds,area:area,roomTasks:roomTasks,bdWeek:bdWeek,bdNum:bdNum,bdLatest:OX.bdLatest,stats:stats,PEINES:PEINES,cut:cut,dayName:dayName,LV:LV,LVL:LVL,visits:visits,num:num,f1:f1}})(),...(()=>{const VB={};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const hr=()=>new Date().getHours();
const ms=t=>!t?0:typeof t==='number'?t:(Date.parse(t)||0);
const first=id=>(nm(id)||'').split(/[ &]/)[0];
function cook(now){const m=(D.vh_meals||[]).find(x=>(x.date||x.id)===now);const c=(m?.cook||[]).filter(Boolean);if(c.length)return `Ce soir, ${c.length>1?'ce sont':'c’est'} ${esc(c.map(first).join(' et '))} aux fourneaux 🍲`;if(hr()<19)return 'Personne ne cuisine encore ce soir. <button class="lnk" data-go="venir|repas" style="margin:0;padding:0">Je m’en charge</button>';return ''}
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
const mondayOf=d=>{const x=new Date(d+'T12:00'),k=(x.getDay()+6)%7;return addD(d,-k)};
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
const ASTRO={'Bélier':'Mars','Taureau':'Vénus','Gémeaux':'Mercure','Cancer':'la Lune','Lion':'le Soleil','Vierge':'Mercure','Balance':'Vénus','Scorpion':'Pluton','Sagittaire':'Jupiter','Capricorne':'Saturne','Verseau':'Uranus','Poissons':'Neptune'};
VB.horo=(sign,w0)=>{const nm2=sign.replace(/^\S+\s/,''),pl2=ASTRO[nm2]||'Mars',r=hash(sign+w0),P=(a,i)=>a[(r>>>(i*4))%a.length];
 const zone=P(['la dalle','les enduits','la charpente','le placo','la plomberie','le jardin','les faïsses','la toiture','le doublage','l’électricité'],0);
 const T=(D.ch_tasks||[]).filter(t=>t.status!=='done'&&(t.who||[]).includes(me));const tk=T.length?T[r%T.length].title:null;
 const a=P([`${pl2} entre dans ${zone}`,`${pl2} s’aligne avec ${zone}`,`${pl2} fait un détour par ${zone}`,`${pl2} se pose sur ${zone}`],1);
 const b=tk?P([`ta patience fera des merveilles sur « ${tk} »`,`c’est la semaine pour avancer « ${tk} »`,`« ${tk} » t’appelle, ne fais pas semblant de ne pas entendre`,`les astres sont formels : « ${tk} » sera fini avant la pluie (peut-être)`],2):P(['une tâche facile t’attend, choisis-la avant les autres','tu vas retrouver un outil que tout le monde cherchait','quelqu’un aura besoin de toi pour porter quelque chose de lourd','ta bonne humeur montera le moral de toute l’équipe'],2);
 const c=P(['la taloche','le niveau à bulle','la visseuse','le seau de 10 litres','le mètre ruban','la brouette','le cutter','la pince multiprise','l’escabeau','le crayon de charpentier'],3);
 const d=P(['Évite les échelles mardi.','Bois un café avant de mesurer.','Ne prête pas ta visseuse jeudi.','Méfie-toi des chevilles de 6.','Mange une châtaigne pour la chance.','Mesure deux fois, coupe une fois.','Range ton outil, il ne reviendra pas tout seul.'],4);
 return `${a} : ${b}. Outil porte-bonheur : ${c}. ${d}`};
VB.pct=()=>{const T=(D.ch_tasks||[]).filter(t=>!/^x-/.test(t.zone||''));if(!T.length)return 0;return Math.round(T.reduce((a,t)=>a+(typeof tProgH==='function'?tProgH(t):t.status==='done'?1:0),0)*100/T.length)};
VB.capOpen=c=>c.until==='fin'?VB.pct()>=100:(c.until||'9')<=today();
return {ASTRO:ASTRO,horo:VB.horo,diary:VB.diary,pct:VB.pct,capOpen:VB.capOpen,mondayOf:mondayOf}})()}};
