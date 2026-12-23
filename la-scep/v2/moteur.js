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
const POSTES=['Électricité','Plomberie','Toiture','Ouvertures','Chappes','Cloisons/Isolation/Peinture','Fenêtres','Façade','Échafaudage','Administratif','Organisation','Entretien','Autre'];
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
