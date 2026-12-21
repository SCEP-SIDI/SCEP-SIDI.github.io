// La Scep · outils de la page Plus : plan du hameau (+ éditeur), fiches pratiques, calculateur,
// fêtes, le hameau en chiffres, bénévoles, boîte à idées.
// Chargé après le script principal de /la-scep/ : utilise ses fonctions (D, me, sb, sheet, toast…).
(function(){
'use strict';
const OX={};window.SCEP_OUT=OX;
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const lc=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const f1=n=>(Math.round(n*10)/10).toLocaleString('fr-FR');
const f2=n=>(Math.round(n*100)/100).toLocaleString('fr-FR');
const num=v=>{const x=parseFloat(String(v??'').replace(',','.'));return isFinite(x)?x:0};
const H=()=>$('#home');
async function put(c,id,data){D[c]=(D[c]||[]).filter(x=>x.id!==id).concat([{id,...data}]);const {error}=await sb.from('kv').upsert({coll:c,id,data,updated_at:new Date().toISOString()});if(error){toast('Enregistrement impossible : '+error.message);throw error}}
async function del(c,id){D[c]=(D[c]||[]).filter(x=>x.id!==id);const {error}=await sb.from('kv').delete().eq('coll',c).eq('id',id);if(error)toast('Suppression impossible : '+error.message)}
const strip=o=>{const {id,...r}=o||{};return r};
const log=(group,text,url)=>{try{window.HameauNews?.log({group,text,url})}catch(_){}};
const rer=()=>{try{renderHome()}catch(_){}};
const ZNAME=z=>z==='site'?'Vue d’ensemble':(ZN[z]||z);
// --- photos (bucket « tickets », chemins signés)
const SIG={};
async function signed(p){if(!p)return '';const c=SIG[p];if(c&&c.t>Date.now()-50*60e3)return c.u;try{const {data}=await sb.storage.from('tickets').createSignedUrl(p,3600);if(data?.signedUrl){SIG[p]={u:data.signedUrl,t:Date.now()};return data.signedUrl}}catch(_){}return ''}
function hydrate(root){(root||document).querySelectorAll('img[data-p]').forEach(async im=>{if(im.dataset.ok)return;im.dataset.ok=1;const u=await signed(im.dataset.p);if(u)im.src=u})}
async function shrink(file,max=1600){if(!/^image\//.test(file.type))return file;try{const bm=await createImageBitmap(file);const k=Math.min(1,max/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(b=>r(b||file),'image/jpeg',.85))}catch(_){return file}}
async function pdfToImg(file){if(!window.pdfjsLib){await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)});window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'}
 const pdf=await window.pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;let n=1;if(pdf.numPages>1){const a=prompt(`Ce PDF a ${pdf.numPages} pages. Quelle page utiliser ?`,'1');n=Math.min(pdf.numPages,Math.max(1,parseInt(a)||1))}
 const pg=await pdf.getPage(n),vp=pg.getViewport({scale:2}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await pg.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;return await new Promise(r=>c.toBlob(r,'image/jpeg',.85))}
async function upload(file,dir){let b=file;if(file.type==='application/pdf'||/\.pdf$/i.test(file.name||''))b=await pdfToImg(file);else b=await shrink(file);const path=`${dir}/${new Date().getFullYear()}/${crypto.randomUUID()}.jpg`;const {error}=await sb.storage.from('tickets').upload(path,b,{cacheControl:'31536000',contentType:'image/jpeg'});if(error)throw error;return path}
const imgSize=p=>new Promise(r=>{signed(p).then(u=>{const i=new Image();i.onload=()=>r([i.naturalWidth,i.naturalHeight]);i.onerror=()=>r([1000,700]);i.src=u})});

OX.upload=(f,dir)=>upload(f,dir);OX.signed=p=>signed(p);
// =====================================================================  STYLES
const css=document.createElement('style');css.textContent=`
.ox{display:grid;gap:12px;max-width:900px;margin:0 auto}
.ox .oxsh{display:flex;align-items:center;justify-content:space-between;gap:10px}.ox .oxsh h2{margin:0;font:600 22px Fraunces,Georgia,serif}.ox .btn.oxadd{width:auto;margin:0;height:44px;padding:0 18px;font-size:15px}.ox .chs.chs1{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:0 14px}.ox .chs.chs1>*{flex:none}
.ox .oxh{margin:10px 0 0;font:600 17px Fraunces,Georgia,serif}
.ox .caps{display:grid;gap:8px}.ox .cap{display:flex;gap:12px;align-items:center;background:var(--card);border:1px dashed var(--stone2,var(--line));border-radius:14px;padding:12px}.ox .cap .env{font-size:28px;filter:saturate(.7)}.ox .cap div{flex:1;display:grid}.ox .cap small{color:var(--mute);font-size:13px}
.ox .capo .capt{font:400 16px/1.5 Fraunces,Georgia,serif;margin:8px 0}
.ox .enqt{margin:2px 0 0;font:600 19px/1.25 Fraunces,Georgia,serif}.ox .enq.fnd{opacity:.85}.ox .enqf{margin:8px 0 0;font-weight:600;color:var(--ok,#3E7A52)}
.ox .sus{display:flex;flex-wrap:wrap;gap:8px}.ox .sus>button,.ox .sus>label{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:64px;padding:8px 6px;border:1px solid var(--line);background:var(--card);border-radius:14px;font-weight:500;font-size:13px;font-family:inherit;color:var(--ink);cursor:pointer}.ox .sus>button.on{border-color:var(--acc);box-shadow:0 0 0 2px var(--acc) inset}.ox .sus b{font-weight:400;font-size:12px;min-height:14px}.ox .sus i{display:block;font-style:normal;color:var(--warn);font-size:11px}.ox .sus .add{justify-content:center;color:var(--mute)}.ox .sus.pick label input{position:absolute;opacity:0}.ox .sus.pick label:has(input:checked){border-color:var(--acc);box-shadow:0 0 0 2px var(--acc) inset}
.sus.pick{display:flex;flex-wrap:wrap;gap:8px}.sus.pick>button,.sus.pick>label{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:64px;padding:8px 6px;border:1px solid var(--line);background:var(--card);border-radius:14px;font-weight:500;font-size:13px;font-family:inherit;color:var(--ink);cursor:pointer;position:relative}.sus.pick label input{position:absolute;opacity:0}.sus.pick label:has(input:checked){border-color:var(--acc);box-shadow:0 0 0 2px var(--acc) inset}
.ox .clues{margin:10px 0 0;padding-left:18px;font-size:14px}
.ox .edef{margin-top:12px;padding:14px;border-radius:16px;background:var(--soft)}.ox .edh{display:flex;align-items:center;gap:8px;margin:0}.ox .edh .av{width:28px;height:28px}.ox .edt{margin:8px 0 0;font:italic 400 16px/1.45 Fraunces,Georgia,serif}.ox .edv{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:10px}.ox .edv button:not(.lnk){border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;min-height:40px;padding:0 14px;font-weight:600;font-size:14px;font-family:inherit}.ox .edv button.on{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 16%,var(--card))}.ox .edbar{height:6px;border-radius:3px;background:color-mix(in srgb,var(--warn) 35%,var(--card));overflow:hidden;margin-top:10px}.ox .edbar i{display:block;height:100%;background:var(--ok,#2E6A4A);border-radius:3px}.ox .edverd{margin:6px 0 0;font-size:13.5px;font-weight:600}
.ox .edef.law{background:color-mix(in srgb,var(--acc) 9%,var(--soft))}.ox .elaw{display:block;margin-top:10px;padding:4px 0}.ox .trib{margin-top:12px;padding:14px;border-radius:16px;border:1px solid var(--line)}.ox .pein{display:grid;gap:6px}.ox .pein button{display:flex;align-items:center;gap:10px;text-align:left;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;min-height:44px;padding:6px 12px;font-family:inherit;font-size:14px}.ox .pein button span:nth-child(2){flex:1}.ox .pein .pl{width:24px;height:24px;border-radius:12px;background:var(--soft);display:inline-flex;align-items:center;justify-content:center;font-weight:700;font-size:12px;flex:none}.ox .pein button:nth-child(n+6) .pl{background:color-mix(in srgb,var(--warn) 22%,var(--card))}.ox .pein button.on{border-color:var(--acc);background:color-mix(in srgb,var(--acc) 14%,var(--card));font-weight:600}.ox .pein button.top .pl{background:var(--acc);color:var(--acc-ink)}.ox .pein b{font-size:13px}.ox .pein button:disabled{opacity:.75}.ox .trv{margin:10px 0 0;font-size:15px}.ox .trv.ok{color:var(--ok,#2E6A4A);font-weight:600}
.ox .edef.none{background:none;border:1px dashed var(--line)}.ox .ereps{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}.ox .ereps li{display:flex;gap:8px;align-items:flex-start;font-size:14px;line-height:1.4}.ox .ereps li>div{background:var(--card);border-radius:4px 14px 14px 14px;padding:6px 10px}.ox .ereps .av,.ox .ereps img{flex:none}.ox .erep{display:inline-block;margin-top:8px;padding:4px 0}
.ox .edcall{margin-top:12px;padding:14px;border-radius:16px;border:1.5px dashed var(--acc);display:grid;gap:8px}.ox .edcall p{margin:0;font-size:14.5px}.ox .edcall .btn{justify-self:start;width:auto}
.ox .ephs{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.ox .ephs img{width:84px;height:84px;object-fit:cover;border-radius:10px;display:block;background:var(--soft)}.ox .clues li{margin:6px 0}
.ox .clues li{margin:2px 0}
.ox .dia p{margin:0 0 4px;font:italic 400 16px/1.45 Fraunces,Georgia,serif}
.ox .alb{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.ox .alb figure{margin:0}.ox .alb img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;display:block;background:var(--soft)}.ox .alb figcaption{font-size:12.5px;color:var(--mute);margin-top:3px}

.ox .bar2{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.ox .seg{display:flex;background:var(--soft);border-radius:12px;padding:3px;gap:3px;flex-wrap:wrap}
.ox .seg button{flex:1;min-width:max-content;border:0;background:none;padding:8px 10px;border-radius:9px;font-weight:600;font-size:14px;font-family:inherit;color:var(--mute);cursor:pointer}
.ox .seg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
.ox .chs{display:flex;gap:6px;flex-wrap:wrap}.ox .chs button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:6px 12px;font-weight:600;font-size:13.5px;font-family:inherit;cursor:pointer}.ox .chs button.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.ox .pv{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:8px;overflow:hidden;touch-action:manipulation}
.ox .pv svg{display:block;width:100%;height:auto;max-height:62vh}
.ox .leg{display:flex;gap:6px;flex-wrap:wrap}.ox .leg span{font-size:12.5px;border:1px solid var(--line);border-radius:999px;padding:3px 9px;background:var(--card);display:inline-flex;gap:5px;align-items:center}.ox .leg i{width:10px;height:10px;border-radius:3px;display:inline-block}
.ox .gh{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:10px 14px;font-weight:600;font-size:14.5px;font-family:inherit;cursor:pointer}
.ox .li{display:flex;gap:12px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;text-align:left;width:100%;font:inherit;color:var(--ink);cursor:pointer}
.ox .li .ic{width:46px;height:46px;border-radius:12px;background:var(--soft);display:flex;align-items:center;justify-content:center;font-size:23px;flex:none}
.ox .li b{font-size:15px}.ox .li small{display:block;color:var(--mute);font-size:12.5px;margin-top:2px}
.ox .kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.ox .kpi{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px}.ox .kpi b{display:block;font-size:26px;letter-spacing:-.02em}.ox .kpi small{color:var(--mute);font-size:12.5px}
.ox .tg{display:inline-block;font-size:12px;background:var(--soft);border-radius:999px;padding:2px 8px;margin:3px 3px 0 0}
.ox .vote{flex:none;width:54px;border:1px solid var(--line);border-radius:12px;text-align:center;padding:6px 0;font-weight:800;font-size:15px;font-family:inherit;background:var(--card);color:var(--ink);cursor:pointer}.ox .vote.on{background:color-mix(in srgb,var(--acc) 16%,var(--card));border-color:var(--acc)}.ox .vote span{display:block;font-size:17px}
.ox .pill{display:inline-block;border-radius:999px;padding:3px 9px;font-size:12px;font-weight:700;background:var(--soft)}
.ox .dt{width:52px;text-align:center;flex:none;border-radius:12px;background:color-mix(in srgb,var(--acc) 14%,var(--card));padding:6px 0;line-height:1.15}.ox .dt b{display:block;font-size:20px}.ox .dt small{font-size:11px;font-weight:700;text-transform:uppercase}
.ox ol.st{margin:0;padding:0;list-style:none;counter-reset:s;display:grid;gap:10px}.ox ol.st li{display:grid;grid-template-columns:30px 1fr;gap:8px;line-height:1.45}.ox ol.st li::before{counter-increment:s;content:counter(s);width:26px;height:26px;border-radius:13px;background:var(--acc);color:#fff;font-weight:800;display:flex;align-items:center;justify-content:center;font-size:13px}
.ox .warn{background:color-mix(in srgb,var(--warn) 10%,var(--card));border:1px solid color-mix(in srgb,var(--warn) 35%,var(--card));border-radius:12px;padding:10px 12px}
.ox .phs{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px}.ox .phs img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;background:var(--soft)}
.ox table.res{width:100%;border-collapse:collapse;font-size:14.5px}.ox table.res td{padding:8px 0;border-top:1px solid var(--line)}.ox table.res td:last-child{text-align:right;font-weight:700;white-space:nowrap}
.ox .fld{display:grid;gap:4px;font-size:13px;font-weight:600;color:var(--mute)}.ox .fld input,.ox .fld select{font:16px inherit;font-family:inherit;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card);color:var(--ink);width:100%;box-sizing:border-box}
.ox .g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.ox .cmpw{position:relative}.ox .cmpw .top{position:absolute;inset:0}
.oxf{display:grid;gap:10px}.oxf label{display:grid;gap:4px;font-size:13px;font-weight:600;color:var(--mute)}.oxf input,.oxf select,.oxf textarea{font:16px inherit;font-family:inherit;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card);color:var(--ink);width:100%;box-sizing:border-box}.oxf textarea{resize:vertical}.oxf .chk{display:flex;gap:8px;align-items:center;font-weight:500;color:var(--ink)}.oxf .chk input{width:auto}.oxf .g2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.oxf .ckl{display:flex;flex-wrap:wrap;gap:6px}.oxf .ckl label{display:flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:999px;padding:5px 10px;font-weight:500;color:var(--ink)}.oxf .ckl input{width:auto}
#oxEd{position:fixed;inset:0;z-index:2000;background:var(--bg);display:flex;flex-direction:column}
#oxEd .eh{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--line);padding-top:max(10px,env(safe-area-inset-top))}
#oxEd .eh b{flex:1;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#oxEd .eh button,#oxEd .tb button,#oxEd .ep button{border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:10px;padding:7px 10px;font-weight:600;font-size:14px;font-family:inherit;cursor:pointer}
#oxEd .eh .ok{background:var(--acc);color:#fff;border-color:var(--acc)}
#oxEd .tb{display:flex;gap:6px;padding:8px 10px;border-bottom:1px solid var(--line);overflow-x:auto}
#oxEd .tb button{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11.5px;min-width:56px;flex:none}#oxEd .tb button i{font-style:normal;font-size:19px}
#oxEd .tb button.on{background:color-mix(in srgb,var(--acc) 16%,var(--card));border-color:var(--acc)}
#oxEd .cv{flex:1;position:relative;overflow:hidden;background:#fff;touch-action:none}
#oxEd .cv [data-cvs]{position:absolute;inset:0}#oxEd .cv svg{width:100%;height:100%;display:block}
#oxEd .hint{position:absolute;left:50%;transform:translateX(-50%);top:10px;background:#1F2A24;color:#fff;border-radius:999px;padding:7px 14px;font-size:13px;pointer-events:none;max-width:90%;text-align:center}
#oxEd .zm{position:absolute;right:10px;bottom:10px;display:grid;gap:6px}#oxEd .zm button{width:42px;height:42px;border-radius:21px;border:1px solid var(--line);background:var(--card);font-size:20px}
#oxEd .ep{border-top:1px solid var(--line);padding:10px 12px;padding-bottom:max(10px,env(safe-area-inset-bottom));display:grid;gap:8px;max-height:42vh;overflow:auto;background:var(--card)}
#oxEd .ep .g3{display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:6px}#oxEd .ep label{display:grid;gap:3px;font-size:12px;color:var(--mute);font-weight:600}
#oxEd .ep input,#oxEd .ep select,#oxEd .ep textarea{font:16px inherit;font-family:inherit;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--card);color:var(--ink);width:100%;box-sizing:border-box}
#oxEd .sw{display:flex;gap:6px;flex-wrap:wrap}#oxEd .sw button{width:30px;height:30px;border-radius:15px;padding:0;border:2px solid #fff;box-shadow:0 0 0 1px var(--line)}#oxEd .sw button.on{box-shadow:0 0 0 2px var(--ink)}
#oxRetro{position:fixed;inset:0;z-index:2100;background:#14221b;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;padding:30px;cursor:pointer}
#oxRetro .sl{max-width:560px;display:grid;gap:14px}#oxRetro h2{font-size:30px;margin:0}#oxRetro .big{font-size:64px;font-weight:800;letter-spacing:-.03em}#oxRetro img{max-width:100%;max-height:60vh;border-radius:16px}#oxRetro .pg{position:absolute;bottom:20px;left:0;right:0;font-size:13px;opacity:.7}
#oxRetro .x{position:absolute;top:14px;right:16px;font-size:26px;background:none;border:0;color:#fff}
`;document.head.appendChild(css);

// =====================================================================  PLAN
const LV={g:'Vue générale',0:'Rez-de-ch.',1:'1er étage',2:'2e étage',3:'3e étage',t:'Terrain'};
const LVS=['g','0','1','2','3','t'];
const VER={auj:'Aujourd’hui',dem:'Demain ✨'};
const RC=['#E4EFE8','#CFE3D6','#F4D9C6','#D8D3EE','#F6E7B4','#E8F1F6','#FFF6E6','#F2F0EA','#F7D7DE','#DDEBD3'];
const PTS=[['⚡','Tableau électrique'],['🔌','Prise'],['💡','Point lumineux'],['🚰','Vanne d’eau'],['🔥','Poêle / chauffage'],['🚿','Évacuation'],['📟','Compteur'],['🧯','Extincteur']];
const PS={zone:'site',lvl:'',ver:'dem',cmp:false,pos:50};
const plans=()=>D.plans||[];
const pid=(z,l,v)=>`${z}~${l}~${v}`;
const zonePlans=z=>plans().filter(p=>p.zone===z);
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
async function hydrateBg(root){for(const im of (root||document).querySelectorAll('image[data-bgp]')){const u=await signed(im.dataset.bgp);if(u)im.setAttribute('href',u)}}
function pickVer(z){const vs=[...new Set(zonePlans(z).map(p=>p.ver))];if(!vs.includes(PS.ver))PS.ver=vs.includes('dem')?'dem':vs.includes('auj')?'auj':vs[0]||'dem';return vs}
function pickLvl(z,v){const ls=[...new Set(zonePlans(z).filter(p=>p.ver===v).map(p=>p.lvl))].sort((a,b)=>LVS.indexOf(a)-LVS.indexOf(b));if(!ls.includes(PS.lvl))PS.lvl=ls[0]||'';return ls}
function verName(z,v){return VER[v]||(zonePlans(z).find(p=>p.ver===v)?.verName)||v}
function renderPlan(){const el=H(),z=PS.zone,vs=pickVer(z),ls=pickLvl(z,PS.ver),doc=plans().find(p=>p.id===pid(z,PS.lvl,PS.ver));
 const zs=[...new Set(plans().map(p=>p.zone))];
 let h=`<div class="ox">`;
 if(z!=='site'&&zs.includes('site'))h+=`<button class="lnk" data-ox="pz:site" style="justify-self:start">‹ Vue d’ensemble</button>`;
 h+=`<div class="bar2"><h2 style="margin:0;flex:1;font-size:20px">${esc(ZNAME(z))}</h2>${zs.length>1?`<select data-oxz style="font:15px inherit;border:1px solid var(--line);border-radius:10px;padding:7px 8px;background:var(--card);color:var(--ink)">${zs.map(x=>`<option value="${esc(x)}"${x===z?' selected':''}>${esc(ZNAME(x))}</option>`).join('')}</select>`:''}</div>`;
 if(!plans().length){h+=`<section class="card"><p class="lab">Le plan du hameau</p><p>Aucun plan pour l’instant. Dessine le premier : la vue d’ensemble du hameau, ou directement un appartement.</p><p class="sub">Tu peux repasser par-dessus un plan existant (photo ou PDF de l’archi), dessiner sur une grille, ou entrer les mesures pièce par pièce.</p><button class="btn" data-ox="pnew">＋ Créer le premier plan</button></section></div>`;el.innerHTML=h;return}
 if(vs.length)h+=`<div class="seg">${vs.sort((a,b)=>(a==='auj'?0:a==='dem'?1:2)-(b==='auj'?0:b==='dem'?1:2)).map(v=>`<button data-ox="pv:${esc(v)}" class="${v===PS.ver&&!PS.cmp?'on':''}">${esc(verName(z,v))}</button>`).join('')}${vs.includes('auj')&&vs.includes('dem')?`<button data-ox="pcmp" class="${PS.cmp?'on':''}">⇔ Comparer</button>`:''}</div>`;
 if(ls.length>1||(ls[0]&&ls[0]!=='g'))h+=`<div class="chs">${ls.map(l=>`<button data-ox="pl:${l}" class="${l===PS.lvl?'on':''}">${esc(LV[l]||l)}</button>`).join('')}</div>`;
 if(PS.cmp){const a=plans().find(p=>p.id===pid(z,PS.lvl,'auj')),b=plans().find(p=>p.id===pid(z,PS.lvl,'dem'));
  if(a&&b){const vb=bounds([a,b]),inner=x=>x.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');h+=`<div class="pv"><svg viewBox="${vb.join(' ')}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="oxclip"><rect data-oxclip x="${vb[0]+vb[2]*PS.pos/100}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}"/></clipPath></defs><g>${inner(planSvg(a,{vb,bg:false}))}</g><g clip-path="url(#oxclip)"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="#fff"/>${inner(planSvg(b,{vb,bg:false}))}</g><line data-oxline x1="${vb[0]+vb[2]*PS.pos/100}" x2="${vb[0]+vb[2]*PS.pos/100}" y1="${vb[1]}" y2="${vb[1]+vb[3]}" stroke="#A9452B" stroke-width="${vb[2]/150}"/></svg><input data-vb="${vb.join(',')}"  type="range" min="0" max="100" value="${PS.pos}" data-oxcmp style="width:100%;margin-top:8px" aria-label="Avant / après"><div class="bar2" style="justify-content:space-between"><span class="sub">◀ Aujourd’hui</span><span class="sub">Demain ▶</span></div></div>`}
  else h+=`<p class="empty">Il faut un plan « Aujourd’hui » et un plan « Demain » pour cet étage.</p>`}
 else if(doc){h+=`<div class="pv" data-oxview>${planSvg(doc,{counts:true})}</div>`;
  const used=[...new Set((doc.items||[]).filter(i=>i.t==='pt').map(i=>i.k))];
  if(used.length)h+=`<div class="leg">${used.map(k=>`<span>${k} ${esc((PTS.find(p=>p[0]===k)||[,''])[1])}</span>`).join('')}</div>`;
  const rs=(doc.rooms||[]).filter(r=>!r.link),tot=rs.reduce((s,r)=>s+area(r),0);
  if(rs.length)h+=`<p class="sub" style="margin:0">${rs.length} pièce${rs.length>1?'s':''} · ${f1(tot)} m² · ${(doc.rooms||[]).some(r=>r.link)?'touche un bâtiment pour l’ouvrir':'touche une pièce pour sa fiche'}${doc.by?' · dessiné par '+esc(nm(doc.by)):''}</p>`;
  else if((doc.rooms||[]).some(r=>r.link))h+=`<p class="sub" style="margin:0">Touche un appartement pour voir ses pièces.</p>`;
  if(z!=='site'){const T=(D.ch_tasks||[]).filter(t=>t.zone===z);if(T.length){const pc=Math.round(T.reduce((s,t)=>s+tProgH(t),0)/T.length*100);h+=`<section class="card"><div class="bar2" style="justify-content:space-between"><div><b>Avancement de ${esc(ZNAME(z))}</b><p class="sub" style="margin:0">${(k=>k+(k>1?' tâches finies':' tâche finie'))(T.filter(t=>t.status==='done').length)} sur ${T.length} · ${pc} %</p></div></div><div class="bar" style="margin-top:8px"><i style="width:${pc}%"></i></div></section>`}}}
 else h+=`<p class="empty">Pas encore de plan ici.</p>`;
 h+=`<div class="bar2">${doc&&!PS.cmp?`<button class="gh" data-ox="pedit">✏️ Modifier ce plan</button>`:''}<button class="gh" data-ox="pnew">＋ Nouveau plan</button>${doc&&!PS.cmp?`<button class="gh" data-ox="pver">⧉ Nouvelle version</button>`:''}</div></div>`;
 el.innerHTML=h;hydrateBg(el)}
function roomSheet(doc,i){const r=doc.rooms[i],T=roomTasks(doc.zone,r),inside=(doc.items||[]).filter(it=>it.t==='pt'&&it.x>=r.x&&it.x<=r.x+r.w&&it.y>=r.y&&it.y<=r.y+r.h);
 const tids=new Set(T.map(t=>t.id)),ph=[...(D.ch_log||[]).filter(l=>tids.has(l.task)).flatMap(l=>l.photos||[]),...T.flatMap(t=>t.photos||[])].slice(-8).reverse();
 const s=sheet(`<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><h2 style="margin:0">${esc(r.n||'Pièce')}</h2><p class="sub" style="margin:2px 0 0">${f1(area(r))} m² · ${f2(r.w/100)} × ${f2(r.h/100)} m${r.z?' · '+f2(r.z/100)+' m de haut':''} · ${esc(LV[doc.lvl]||doc.lvl)} · ${esc(ZNAME(doc.zone))}</p></div><span class="pill" style="background:var(--soft);border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700">${esc(verName(doc.zone,doc.ver))}</span></div>
 ${r.desc||r.was?`<section class="card" style="margin-top:12px">${r.desc?`<p class="lab">${doc.ver==='auj'?'Aujourd’hui':'Le projet'}</p><p style="margin:0;white-space:pre-wrap">${esc(r.desc)}</p>`:''}${r.was?`<p class="sub" style="margin-top:8px">Avant : ${esc(r.was)}</p>`:''}</section>`:''}
 <p class="lab" style="margin-top:12px">Tâches dans cette pièce</p>${T.length?`<ul class="rows">${T.map(t=>`<li><button class="r" data-oxt="${esc(t.id)}"><span class="t"><b>${esc(t.title)}</b><small>${t.status==='doing'?'En cours':'À faire'}${tProgH(t)?' · '+Math.round(tProgH(t)*100)+' %':''}</small></span><span aria-hidden="true">›</span></button></li>`).join('')}</ul>`:'<p class="sub">Aucune tâche en cours. Une tâche dont le titre contient le nom de la pièce s’affiche ici.</p>'}
 ${ph.length?`<p class="lab" style="margin-top:12px">Photos</p><div class="ox"><div class="phs">${ph.map(p=>`<img data-p="${esc(p)}" alt="">`).join('')}</div></div>`:''}
 ${inside.length?`<p class="sub" style="margin-top:10px">${inside.map(it=>esc(it.k)+' '+esc((PTS.find(p=>p[0]===it.k)||[,''])[1])).join(' · ')}</p>`:''}
 <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap"><button class="btn" data-oxc="${i}" style="flex:1">🧮 Calculer les matériaux</button><button class="btn" data-oxnt="${i}" style="background:var(--card);color:var(--ink);border:1px solid var(--line)">＋ Tâche ici</button></div><button class="lnk" data-oxrd style="margin-top:14px;color:var(--warn)">🗑️ Supprimer cette pièce du plan</button>`);
 s.querySelector('[data-oxrd]').onclick=async()=>{const before=JSON.parse(JSON.stringify(doc)),{id,...data}=before;data.rooms=data.rooms.filter((_,k)=>k!==i);await put('plans',id,data);closeAll();rer();try{undoToast(`« ${r.n||'Pièce'} » supprimée`,async()=>{const {id:_i,...b}=before;await put('plans',id,b);rer()})}catch(_){toast('Pièce supprimée')}};
 hydrate(s);
 s.querySelectorAll('[data-oxt]').forEach(b=>b.onclick=()=>{closeAll();go('chantier','taches');send('chantier',{type:'add',what:'opentask',opt:{id:b.dataset.oxt}})});
 s.querySelector('[data-oxc]').onclick=()=>{closeAll();CS.room={zone:doc.zone,lvl:doc.lvl,ver:doc.ver,i,n:r.n,w:r.w/100,h:r.h/100,z:r.z?r.z/100:0};calcPrefill();go('atelier','calcul')};
 s.querySelector('[data-oxnt]').onclick=()=>{closeAll();go('chantier','taches');send('chantier',{type:'add',what:'tache',opt:{zone:doc.zone==='site'?'':doc.zone,title:(r.n||'Pièce')+' : '}})}}
function newPlanSheet(copyFrom){const zs=[['site','Vue d’ensemble du hameau'],...Object.entries(ZN)];
 const s=sheet(`<h2>${copyFrom?'Nouvelle version':'Nouveau plan'}</h2><form class="oxf" id="oxNP">
 <label>Ce plan concerne<select name="zone">${zs.map(([k,v])=>`<option value="${esc(k)}"${k===(copyFrom?.zone||PS.zone)?' selected':''}>${esc(v)}</option>`).join('')}</select></label>
 <div class="g2"><label>Étage<select name="lvl">${LVS.map(l=>`<option value="${l}"${l===(copyFrom?.lvl||(PS.zone==='site'?'g':PS.lvl||'1'))?' selected':''}>${esc(LV[l])}</option>`).join('')}</select></label>
 <label>Version<select name="ver"><option value="auj"${copyFrom?'':' selected'}>Aujourd’hui (l’existant)</option><option value="dem"${copyFrom?.ver==='auj'?' selected':''}>Demain (le projet)</option><option value="var"${copyFrom&&copyFrom.ver!=='auj'?' selected':''}>Une variante…</option></select></label></div>
 <label data-vn hidden>Nom de la variante<input name="vn" maxlength="40" placeholder="Idée de Sam : cuisine ouverte"></label>
 ${copyFrom?`<p class="sub">On part d’une copie de « ${esc(verName(copyFrom.zone,copyFrom.ver))} ».</p>`:`<fieldset style="border:0;padding:0;margin:0;display:grid;gap:8px"><legend class="sub" style="margin-bottom:6px">Comment commencer ?</legend>
 <label class="chk"><input type="radio" name="m" value="bg" checked> 📷 Repasser sur une photo ou un PDF (plan de l’archi, croquis)</label>
 <label class="chk"><input type="radio" name="m" value="vide"> ✏️ Dessiner sur une grille vide</label>
 <label class="chk"><input type="radio" name="m" value="mes"> 📐 Entrer les mesures pièce par pièce</label></fieldset>
 <label data-mes hidden>Une pièce par ligne : nom ; longueur ; largeur ; hauteur (en mètres, hauteur facultative)<textarea name="rooms" rows="5" placeholder="Séjour ; 5,6 ; 4,2 ; 2,7&#10;Chambre 1 ; 4,2 ; 2,95 ; 2,5&#10;Salle de bain ; 2,5 ; 2,1"></textarea></label>
 <label data-bgf>Fichier<input type="file" name="f" accept="image/*,application/pdf"></label>`}
 <button class="btn">Commencer</button></form>`);
 const F=s.querySelector('#oxNP');F.ver.onchange=()=>{s.querySelector('[data-vn]').hidden=F.ver.value!=='var'};F.ver.onchange();
 if(!copyFrom)s.querySelectorAll('[name=m]').forEach(x=>x.onchange=()=>{s.querySelector('[data-mes]').hidden=F.m.value!=='mes';s.querySelector('[data-bgf]').hidden=F.m.value!=='bg'});
 F.onsubmit=async e=>{e.preventDefault();const zone=F.zone.value,lvl=F.lvl.value;let ver=F.ver.value,verN='';if(ver==='var'){verN=F.vn.value.trim()||'Variante';ver='v'+nid()}
  const id=pid(zone,lvl,ver),ex=plans().find(p=>p.id===id);if(ex&&!copyFrom){closeAll();PS.zone=zone;PS.lvl=lvl;PS.ver=ver;openEditor(ex);return}
  let doc={zone,lvl,ver,verName:verN,rooms:[],items:[],by:me,at:Date.now()};
  if(copyFrom){doc.rooms=JSON.parse(JSON.stringify(copyFrom.rooms||[]));doc.items=JSON.parse(JSON.stringify(copyFrom.items||[]));if(copyFrom.bg)doc.bg={...copyFrom.bg}}
  else if(F.m.value==='mes'){let x=0,y=0,rowH=0;const L=F.rooms.value.split('\n').map(l=>l.split(/[;\t]/).map(s=>s.trim())).filter(a=>a[0]);for(const [n,a,b,c] of L){const w=Math.max(50,Math.round(num(a)*100/10)*10||300),hh=Math.max(50,Math.round(num(b)*100/10)*10||300);if(x>0&&x+w>1200){x=0;y+=rowH;rowH=0}const rm={id:nid(),n,x,y,w,h:hh};if(num(c)>0)rm.z=Math.round(num(c)*100);doc.rooms.push(rm);x+=w;rowH=Math.max(rowH,hh)}}
  else if(F.m.value==='bg'){const f=F.f.files?.[0];if(!f)return toast('Choisis un fichier');const bt=F.querySelector('.btn');bt.disabled=true;bt.textContent='Envoi…';try{const p=await upload(f,'plans');const [iw,ih]=await imgSize(p);doc.bg={path:p,x:0,y:0,w:1000,h:Math.round(1000*ih/iw),op:.45,show:false}}catch(x){bt.disabled=false;bt.textContent='Commencer';return toast('Envoi impossible : '+(x.message||x))}}
  closeAll();PS.zone=zone;PS.lvl=lvl;PS.ver=ver;openEditor({id,...doc},true)}}

// ---------------------------------------------------------------  éditeur
let ED=null;
function openEditor(src,fresh){const doc=JSON.parse(JSON.stringify(src));ED={doc,sel:null,tool:'sel',pt:'⚡',hist:[],fut:[],dirty:!!fresh,vb:null,cal:null,calP:[]};
 const w=document.createElement('div');w.id='oxEd';w.innerHTML=`<div class="eh"><button data-e="x">Annuler</button><b>${esc(ZNAME(doc.zone))} · ${esc(LV[doc.lvl]||doc.lvl)} · ${esc(verName(doc.zone,doc.ver)||VER[doc.ver]||doc.verName)}</b><button data-e="undo" aria-label="Annuler l’action">↶</button><button data-e="redo" aria-label="Rétablir">↷</button><button class="ok" data-e="save">Terminé</button></div>
 <div class="tb">${[['sel','👆','Choisir'],['room','▭','Pièce'],['door','🚪','Porte'],['win','🪟','Fenêtre'],['pt','⚡','Points'],['bg','🖼️','Fond']].map(([k,i,l])=>`<button data-tool="${k}"><i>${i}</i>${l}</button>`).join('')}</div>
 <div class="cv"><div data-cvs></div><div class="hint" data-hint hidden></div><div class="zm"><button data-e="zin" aria-label="Zoomer">＋</button><button data-e="zout" aria-label="Dézoomer">－</button><button data-e="fit" aria-label="Tout voir">⤢</button></div></div>
 <div class="ep" data-ep></div>`;document.body.appendChild(w);
 w.addEventListener('click',edClick);w.tabIndex=-1;w.addEventListener('keydown',e=>{if((e.key==='Delete'||e.key==='Backspace')&&ED?.sel&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();edClick({target:{closest:()=>({dataset:{e:ED.sel.t==='r'?'rdel':'idel'}})}})}});const cv=w.querySelector('.cv');cv.addEventListener('pointerdown',edDown);cv.addEventListener('pointermove',edMove);cv.addEventListener('pointerup',edUp);cv.addEventListener('pointercancel',edUp);cv.addEventListener('wheel',e=>{e.preventDefault();edZoom(e.deltaY<0?.85:1.18)},{passive:false});
 ED.vb=bounds([doc]);if(!(doc.rooms||[]).length&&!doc.bg)ED.vb=[-100,-100,1400,1100];edDraw();edPanel();
 if(fresh)hint(doc.bg?'Pose les pièces par-dessus le plan. Commence par « Fond › Mettre à l’échelle ».':'Choisis « Pièce » puis touche la grille pour en poser une.')}
function hint(t){const h=$('#oxEd [data-hint]');if(!h)return;h.textContent=t||'';h.hidden=!t;clearTimeout(hint.t);if(t)hint.t=setTimeout(()=>{h.hidden=true},6000)}
function snap(v){return Math.round(v/10)*10}
function edPush(){ED.hist.push(JSON.stringify(ED.doc));if(ED.hist.length>80)ED.hist.shift();ED.fut=[];ED.dirty=true}
function edDraw(){const c=$('#oxEd [data-cvs]');if(!c)return;const [x,y,w,h]=ED.vb;const g=Math.max(10,Math.pow(10,Math.round(Math.log10(Math.max(w,h)/14))));
 let svg=planSvg(ED.doc,{edit:true,sel:ED.sel,vb:ED.vb,cal:ED.calP});svg=svg.replace('<svg ',`<svg preserveAspectRatio="xMidYMid meet" `).replace('>',`><defs><pattern id="oxg" width="${g}" height="${g}" patternUnits="userSpaceOnUse"><path d="M${g} 0H0V${g}" fill="none" stroke="#e6e3dc" stroke-width="${g/30}"/></pattern></defs><rect x="${x-w*20}" y="${y-h*20}" width="${w*41}" height="${h*41}" fill="url(#oxg)"/>`);
 c.innerHTML=svg;c.querySelector('svg').style.height='100%';hydrateBg(c);
 $$('#oxEd [data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===ED.tool))}
function svgPt(e){const sv=$('#oxEd svg');const p=sv.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(sv.getScreenCTM().inverse());return [q.x,q.y]}
let DRG=null;const cap=e=>{try{e.currentTarget.setPointerCapture(e.pointerId)}catch(_){}};
function edDown(e){if(e.target.closest('.zm'))return;const [px,py]=svgPt(e),d=ED.doc,fs=Math.max(ED.vb[2],ED.vb[3])/34;
 if(ED.cal){ED.calP.push([px,py]);edDraw();if(ED.calP.length===2){const [a,b]=ED.calP,dist=Math.hypot(b[0]-a[0],b[1]-a[1]);setTimeout(()=>{const v=prompt('Quelle est la longueur réelle entre ces deux points ? (en mètres)','4,20');ED.calP=[];ED.cal=null;if(v&&num(v)>0&&dist>0){edPush();const k=num(v)*100/dist,bg=d.bg;bg.w=Math.round(bg.w*k);bg.h=Math.round(bg.h*k);bg.x=Math.round(bg.x*k);bg.y=Math.round(bg.y*k);for(const r of d.rooms){r.x=Math.round(r.x*k);r.y=Math.round(r.y*k);r.w=Math.round(r.w*k);r.h=Math.round(r.h*k)}for(const it of d.items){it.x=Math.round(it.x*k);it.y=Math.round(it.y*k)}ED.vb=bounds([d]);hint('Plan mis à l’échelle ✓')}edDraw();edPanel()},50)}return}
 if(ED.tool==='room'){edPush();const r={id:nid(),n:'Pièce '+((d.rooms||[]).length+1),x:snap(px-150),y:snap(py-150),w:300,h:300};d.rooms.push(r);ED.sel={t:'r',i:d.rooms.length-1};ED.tool='sel';edDraw();edPanel();hint('Étire la pièce par son coin, ou tape ses dimensions en bas.');return}
 if(ED.tool==='door'||ED.tool==='win'||ED.tool==='pt'){edPush();d.items.push({t:ED.tool,x:snap(px),y:snap(py),w:ED.tool==='door'?90:ED.tool==='win'?100:0,r:0,k:ED.tool==='pt'?ED.pt:undefined});ED.sel={t:'i',i:d.items.length-1};edDraw();edPanel();return}
 const hnd=e.target.closest('[data-h]');if(hnd&&ED.sel?.t==='r'){edPush();DRG={m:'rs',i:ED.sel.i};cap(e);return}
 const ii=e.target.closest('[data-ii]'),ri=e.target.closest('[data-ri]');
 if(ii){const i=+ii.dataset.ii;ED.sel={t:'i',i};edPush();DRG={m:'mi',i,dx:px-d.items[i].x,dy:py-d.items[i].y};cap(e);edDraw();edPanel();return}
 if(ri){const i=+ri.dataset.ri;ED.sel={t:'r',i};edPush();DRG={m:'mr',i,dx:px-d.rooms[i].x,dy:py-d.rooms[i].y,moved:false};cap(e);edDraw();edPanel();return}
 ED.sel=null;DRG={m:'pan',sx:e.clientX,sy:e.clientY,vb:[...ED.vb],w:e.currentTarget.clientWidth};cap(e);edDraw();edPanel()}
function edMove(e){if(!DRG)return;const d=ED.doc;
 if(DRG.m==='pan'){const k=DRG.vb[2]/DRG.w;ED.vb=[DRG.vb[0]-(e.clientX-DRG.sx)*k,DRG.vb[1]-(e.clientY-DRG.sy)*k,DRG.vb[2],DRG.vb[3]];edDraw();return}
 const [px,py]=svgPt(e);
 if(DRG.m==='mr'){const r=d.rooms[DRG.i];r.x=snap(px-DRG.dx);r.y=snap(py-DRG.dy);DRG.moved=true}
 else if(DRG.m==='rs'){const r=d.rooms[DRG.i];r.w=Math.max(50,snap(px-r.x));r.h=Math.max(50,snap(py-r.y))}
 else if(DRG.m==='mi'){const it=d.items[DRG.i];it.x=snap(px-DRG.dx);it.y=snap(py-DRG.dy)}
 edDraw();if(DRG.m==='rs')edPanel(true)}
function edUp(){if(DRG&&DRG.m==='mr'&&!DRG.moved){ED.hist.pop()}if(DRG&&DRG.m!=='pan')edPanel();DRG=null}
function edZoom(k){const [x,y,w,h]=ED.vb,cx=x+w/2,cy=y+h/2;ED.vb=[cx-w*k/2,cy-h*k/2,w*k,h*k];edDraw()}
function edPanel(light){const p=$('#oxEd [data-ep]');if(!p)return;const d=ED.doc,S=ED.sel;
 if(light&&S?.t==='r'){const r=d.rooms[S.i];const a=p.querySelector('[name=w]'),b=p.querySelector('[name=h]');if(a)a.value=f2(r.w/100);if(b)b.value=f2(r.h/100);const s=p.querySelector('[data-ar]');if(s)s.textContent=f1(area(r))+' m²';return}
 if(ED.tool==='bg'){const bg=d.bg;setTimeout(()=>{const op=p.querySelector('[data-ef=op]');if(op)op.oninput=()=>{d.bg.op=+op.value;ED.dirty=true;edDraw()};const sh=p.querySelector('[data-ef=show]');if(sh)sh.onchange=()=>{d.bg.show=sh.checked;ED.dirty=true};const fi=p.querySelector('[data-ef=file]');if(fi)fi.onchange=async()=>{const f=fi.files?.[0];if(!f)return;hint('Envoi du fichier…');try{const pth=await upload(f,'plans');const [iw,ih]=await imgSize(pth);edPush();d.bg={path:pth,x:0,y:0,w:1000,h:Math.round(1000*ih/iw),op:.45,show:false};ED.vb=bounds([d]);edDraw();edPanel();hint('Image en place. Mets-la à l’échelle.')}catch(x){hint('Envoi impossible : '+(x.message||x))}}},0);p.innerHTML=bg?`<b>Plan en fond</b><label>Transparence<input type="range" min="0.1" max="1" step="0.05" value="${bg.op??.4}" data-ef="op"></label><div style="display:flex;gap:6px;flex-wrap:wrap"><button data-e="cal">📏 Mettre à l’échelle</button><button data-e="bgnew">🔄 Changer l’image</button><button data-e="bgdel">🗑️ Retirer</button></div><label class="sub" style="display:flex;gap:8px;align-items:center;font-weight:500;color:var(--ink)"><input type="checkbox" data-ef="show" ${bg.show?'checked':''} style="width:auto"> Laisser l’image visible pour tout le monde</label><p class="sub" style="margin:0">Mettre à l’échelle : touche les deux bouts d’un mur dont tu connais la longueur, puis tape cette longueur.</p>`:`<b>Plan en fond</b><p class="sub" style="margin:0">Une photo ou un PDF (plan de l’archi, du géomètre, un croquis) sert de modèle : tu repasses dessus.</p><label>Fichier<input type="file" accept="image/*,application/pdf" data-ef="file"></label>`;return}
 if(ED.tool==='pt'&&!S){p.innerHTML=`<b>Quel point poser ?</b><div style="display:flex;gap:6px;flex-wrap:wrap">${PTS.map(([k,l])=>`<button data-pt="${k}" style="${ED.pt===k?'border-color:var(--acc);background:color-mix(in srgb,var(--acc) 16%,var(--card))':''}">${k} ${esc(l)}</button>`).join('')}</div><p class="sub" style="margin:0">Puis touche le plan à l’endroit voulu.</p>`;return}
 if(!S){const rs=d.rooms||[];p.innerHTML=`<p class="sub" style="margin:0">${rs.length?`${rs.length} pièce${rs.length>1?'s':''} · ${f1(rs.filter(r=>!r.link).reduce((s,r)=>s+area(r),0))} m². Touche une pièce pour la modifier ou la supprimer, ou glisse le fond pour te déplacer.`:'Choisis « Pièce » puis touche la grille.'}</p>`;return}
 if(S.t==='r'){const r=d.rooms[S.i];p.innerHTML=`<div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(r.n||'Pièce')}</b><span class="sub" data-ar>${f1(area(r))} m²</span></div>
  <label>Nom<input name="n" value="${esc(r.n||'')}" maxlength="40"></label><div class="g3" style="grid-template-columns:1fr 1fr 1fr"><label>Largeur (m)<input name="w" inputmode="decimal" value="${f2(r.w/100)}"></label><label>Profondeur (m)<input name="h" inputmode="decimal" value="${f2(r.h/100)}"></label><label>Hauteur (m)<input name="z" inputmode="decimal" value="${r.z?f2(r.z/100):''}" placeholder="2,50"></label></div>
  <div class="sw">${RC.map(c=>`<button data-col="${c}" class="${(r.c||'')===c?'on':''}" style="background:${c}" aria-label="Couleur"></button>`).join('')}</div>
  <label>${d.ver==='auj'?'Description':'Ce qu’elle deviendra'}<textarea name="desc" rows="2" maxlength="600">${esc(r.desc||'')}</textarea></label>
  ${d.ver!=='auj'?`<label>Ce qu’elle était avant<input name="was" value="${esc(r.was||'')}" maxlength="200"></label>`:''}
  ${d.zone==='site'?`<label>Toucher cette zone ouvre le plan de…<select name="link"><option value="">— rien —</option>${Object.entries(ZN).map(([k,v])=>`<option value="${esc(k)}"${r.link===k?' selected':''}>${esc(v)}</option>`).join('')}</select></label>`:''}
  <div style="display:flex;gap:6px"><button data-e="dup">⧉ Dupliquer</button><button data-e="rdel" style="color:var(--warn)">🗑️ Supprimer la pièce</button></div>`;
  p.querySelectorAll('input[name],textarea[name],select[name]').forEach(inp=>inp.onchange=()=>{edPush();const v=inp.value;if(inp.name==='z'){const z=Math.round(num(v)*100);if(z>0)r.z=z;else delete r.z}else if(inp.name==='w')r.w=Math.max(20,Math.round(num(v)*100));else if(inp.name==='h')r.h=Math.max(20,Math.round(num(v)*100));else if(inp.name==='link'){r.link=v||undefined;if(v&&!r.n)r.n=ZN[v]}else r[inp.name]=v;edDraw();edPanel()});return}
 if(S.t==='i'){const it=d.items[S.i];p.innerHTML=`<b>${it.t==='door'?'🚪 Porte':it.t==='win'?'🪟 Fenêtre':esc(it.k)+' '+esc((PTS.find(x=>x[0]===it.k)||[,''])[1])}</b>${it.t!=='pt'?`<div style="display:flex;gap:6px;align-items:center"><label style="flex:1">Largeur (cm)<input name="iw" inputmode="numeric" value="${it.w||90}"></label><button data-e="rot">↻ Tourner</button></div>`:''}<div style="display:flex;gap:6px"><button data-e="idel">🗑️ Supprimer</button></div>`;const iw=p.querySelector('[name=iw]');if(iw)iw.onchange=()=>{edPush();it.w=Math.max(30,Math.round(num(iw.value)));edDraw()}}}
async function edClick(e){const b=e.target.closest('[data-e],[data-tool],[data-pt],[data-col],[data-ef]');if(!b)return;const d=ED.doc,S=ED.sel;
 if(b.dataset.tool){ED.tool=b.dataset.tool;ED.sel=null;edDraw();edPanel();hint({room:'Touche la grille pour poser une pièce de 3 × 3 m.',door:'Touche un mur pour poser une porte.',win:'Touche un mur pour poser une fenêtre.',pt:'Choisis le point en bas, puis touche le plan.',bg:'',sel:''}[ED.tool]);return}
 if(b.dataset.pt){ED.pt=b.dataset.pt;edPanel();return}
 if(b.dataset.col&&S?.t==='r'){edPush();d.rooms[S.i].c=b.dataset.col;edDraw();edPanel();return}
 if(b.dataset.ef)return;
 const a=b.dataset.e;
 if(a==='x'){if(ED.dirty&&!confirm('Quitter sans enregistrer les changements ?'))return;$('#oxEd').remove();ED=null;return}
 if(a==='save'){const {id,...data}=d;data.at=Date.now();data.by=data.by||me;const existed=plans().some(p=>p.id===id);try{await put('plans',id,data);log('Plans',`${nm(me)} a ${existed?'mis à jour':'dessiné'} le plan « ${ZNAME(d.zone)} · ${LV[d.lvl]||d.lvl} · ${verName(d.zone,d.ver)} »`,'/la-scep/#lieu/plan');$('#oxEd').remove();ED=null;toast('Plan enregistré ✓');rer()}catch(_){}return}
 if(a==='undo'&&ED.hist.length){ED.fut.push(JSON.stringify(d));ED.doc=JSON.parse(ED.hist.pop());ED.sel=null;edDraw();edPanel();return}
 if(a==='redo'&&ED.fut.length){ED.hist.push(JSON.stringify(d));ED.doc=JSON.parse(ED.fut.pop());ED.sel=null;edDraw();edPanel();return}
 if(a==='zin')return edZoom(.8);if(a==='zout')return edZoom(1.25);if(a==='fit'){ED.vb=bounds([d]);return edDraw()}
 if(a==='rdel'&&S?.t==='r'){edPush();d.rooms.splice(S.i,1);ED.sel=null;edDraw();edPanel();return}
 if(a==='dup'&&S?.t==='r'){edPush();const r={...d.rooms[S.i],id:nid()};r.x+=r.w;r.n=(r.n||'Pièce')+' bis';d.rooms.push(r);ED.sel={t:'r',i:d.rooms.length-1};edDraw();edPanel();return}
 if(a==='idel'&&S?.t==='i'){edPush();d.items.splice(S.i,1);ED.sel=null;edDraw();edPanel();return}
 if(a==='rot'&&S?.t==='i'){edPush();d.items[S.i].r=((d.items[S.i].r||0)+90)%360;edDraw();return}
 if(a==='cal'){ED.cal=true;ED.calP=[];ED.tool='bg';hint('Touche le premier bout d’un mur dont tu connais la longueur…');return}
 if(a==='bgdel'){if(!confirm('Retirer l’image de fond ?'))return;edPush();delete d.bg;edDraw();edPanel();return}
 if(a==='bgnew'){edPush();delete d.bg;edDraw();edPanel();return}}

// =====================================================================  CALCULATEUR
const CS={o:'cloison',room:null,m:10,v:{}};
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
function calcPrefill(){const r=CS.room;if(!r)return;const S=r.w*r.h,P=2*(r.w+r.h),Z=r.z||2.5,HZ=r.z?{H:r.z}:{},V={cloison:{L:r.w,...HZ},doublage:{L:P,O:1.5,...HZ},plafond:{S},osb:{S},parquet:{S,P},carrelage:{S},peinture:{P,Pl:S,...HZ},chaux:{S:Math.round(P*Z*10)/10},chape:{S}}[CS.o]||{};for(const k in V)CS.v[CS.o+'.'+k]=Math.round(V[k]*100)/100}
function renderCalc(){const el=H(),O=OUV[CS.o];const val=k=>CS.v[CS.o+'.'+k]??O.f.find(x=>x[0]===k)[2];
 const rooms=[];for(const p of plans())for(const [i,r] of (p.rooms||[]).entries())if(!r.link)rooms.push([p,i,r]);
 const v={};for(const [k] of O.f)v[k]=num(val(k));const res=O.c(v,CS.m/100);
 el.innerHTML=`<div class="ox"><div class="chs">${Object.entries(OUV).map(([k,o])=>`<button data-ox="co:${k}" class="${k===CS.o?'on':''}">${o.ic} ${esc(o.n)}</button>`).join('')}</div>
 <section class="card"><div class="fld" style="margin-bottom:10px"><span>Où ?</span><select data-oxr><option value="">— Je tape les mesures —</option>${rooms.map(([p,i,r])=>`<option value="${esc(p.id)}|${i}"${CS.room&&CS.room.zone===p.zone&&CS.room.lvl===p.lvl&&CS.room.ver===p.ver&&CS.room.i===i?' selected':''}>${esc(r.n)} · ${esc(ZNAME(p.zone))} (${f1(area(r))} m²${p.ver==='dem'?', projet':''})</option>`).join('')}</select></div>
 <div class="g2">${O.f.map(([k,l])=>`<label class="fld"><span>${esc(l)}</span><input inputmode="decimal" data-oxv="${k}" value="${esc(String(val(k)).replace('.',','))}"></label>`).join('')}</div>
 <div class="fld" style="margin-top:10px"><span>Marge de chute</span><div class="seg">${[5,10,15,20].map(m=>`<button data-ox="cm:${m}" class="${m===CS.m?'on':''}">${m} %</button>`).join('')}</div></div></section>
 <section class="card"><p class="lab">Il te faut</p><table class="res">${res.map(r=>`<tr><td>${esc(r[0])}${r[2]?`<br><small class="sub">${esc(r[2])}</small>`:''}</td><td>${r[1]}</td></tr>`).join('')}</table>
 <div class="bar2" style="margin-top:12px"><button class="btn" data-ox="cadd" style="flex:1">🛒 Ajouter à la liste du matériel</button>${O.fiche&&(D.fiches||[]).some(f=>f.calc===CS.o)?`<button class="gh" data-ox="cfiche">📘 Comment faire</button>`:''}</div></section></div>`;
 el.querySelectorAll('[data-oxv]').forEach(i=>i.onchange=()=>{CS.v[CS.o+'.'+i.dataset.oxv]=num(i.value);renderCalc()});
 const rs=el.querySelector('[data-oxr]');rs.onchange=()=>{if(!rs.value){CS.room=null;return renderCalc()}const [id,i]=rs.value.split('|'),p=plans().find(x=>x.id===id),r=p.rooms[+i];CS.room={zone:p.zone,lvl:p.lvl,ver:p.ver,i:+i,n:r.n,w:r.w/100,h:r.h/100,z:r.z?r.z/100:0};calcPrefill();renderCalc()}}
async function calcAdd(){const O=OUV[CS.o],v={};for(const [k,,d] of O.f)v[k]=num(CS.v[CS.o+'.'+k]??d);const res=O.c(v,CS.m/100),where=CS.room?` · ${CS.room.n} (${ZNAME(CS.room.zone)})`:'';
 if(!confirm(`Ajouter ${res.length} article${res.length>1?'s':''} à la liste du matériel à acheter ?`))return;
 for(const r of res)await put('ch_mat',nid(),{name:r[0],qty:String(r[1])+(r[2]?' '+r[2]:''),zone:CS.room&&CS.room.zone!=='site'?CS.room.zone:'',task:'',buyer:'',due:'',notes:'Calculateur : '+O.n+where,done:false,doneAt:null,by:me||'',createdAt:Date.now()});
 toast(res.length+' articles ajoutés à la liste du matériel ✓');log('Matériel',`${nm(me)} a ajouté ${res.length} articles avec le calculateur (${O.n}${where})`,'/chantier-hameau/#materiel')}

// =====================================================================  FICHES PRATIQUES
const FCAT=['Cloisons','Isolation','Sols','Finitions','Électricité','Plomberie','Sécurité','Autre'];
const LVL={1:['Facile','#6B3D22'],2:['Moyen','#B08900'],3:['Délicat','#A9452B']};
const FS={cat:'',open:''};
function renderFiches(){const el=H(),F=(D.fiches||[]).slice().sort((a,b)=>(a.title||'').localeCompare(b.title||'','fr'));
 if(FS.open){const f=F.find(x=>x.id===FS.open);if(f)return ficheView(f);FS.open=''}
 const cats=FCAT.filter(c=>F.some(f=>f.cat===c)),L=F.filter(f=>!FS.cat||f.cat===FS.cat);
 el.innerHTML=`<div class="ox"><div class="bar2"><p class="sub" style="margin:0;flex:1">Les bonnes méthodes du hameau, une fiche par geste. Tout le monde peut en écrire.</p><button class="btn" data-ox="fnew">＋ Fiche</button></div>
 ${cats.length>1?`<div class="chs"><button data-ox="fc:" class="${!FS.cat?'on':''}">Tout</button>${cats.map(c=>`<button data-ox="fc:${esc(c)}" class="${c===FS.cat?'on':''}">${esc(c)}</button>`).join('')}</div>`:''}
 ${L.length?L.map(f=>{const lv=LVL[f.lvl]||LVL[1];return `<button class="li" data-ox="fo:${esc(f.id)}"><span class="ic">${esc(f.ic||'📘')}</span><span style="flex:1"><b>${esc(f.title)}</b><small>${esc(f.cat||'')} · <span style="color:${lv[1]}">● ${lv[0]}</span>${f.dur?' · '+esc(f.dur):''}</small><small>${(f.who||[]).length?'Sait faire : '+f.who.map(w=>esc((pav(w)?pav(w)+' ':'')+nm(w))).join(', '):'Personne d’indiqué'}${f.guest?' · visible des bénévoles':''}</small></span><span aria-hidden="true">›</span></button>`}).join(''):'<p class="empty">Aucune fiche pour l’instant.</p>'}</div>`}
function ficheView(f){const el=H(),lv=LVL[f.lvl]||LVL[1],st=(f.steps||[]).filter(Boolean);
 el.innerHTML=`<div class="ox"><button class="lnk" data-ox="fo:" style="justify-self:start">‹ Toutes les fiches</button>
 <div><h2 style="margin:0 0 6px;font-size:22px">${esc(f.ic||'📘')} ${esc(f.title)}</h2><div class="bar2"><span class="pill" style="color:${lv[1]}">● ${lv[0]}</span>${f.dur?`<span class="pill">${esc(f.dur)}</span>`:''}${f.people?`<span class="pill">${esc(f.people)}</span>`:''}<span class="pill">${esc(f.cat||'')}</span></div></div>
 ${f.mat||f.tools?`<section class="card">${f.mat?`<p class="lab">Matériel</p><p style="margin:0 0 8px;white-space:pre-wrap">${esc(f.mat)}</p>`:''}${f.tools?`<p class="lab">Outils</p><p style="margin:0;white-space:pre-wrap">${esc(f.tools)}</p>`:''}</section>`:''}
 ${st.length?`<section class="card"><p class="lab">Étapes</p><ol class="st">${st.map(s=>`<li><div>${esc(s)}</div></li>`).join('')}</ol></section>`:''}
 ${f.errs?`<div class="warn"><b>⚠️ Erreurs à éviter</b><p style="margin:4px 0 0;white-space:pre-wrap">${esc(f.errs)}</p></div>`:''}
 ${f.safe?`<div class="warn" style="background:color-mix(in srgb,#C0392B 8%,var(--card))"><b>🦺 Sécurité</b><p style="margin:4px 0 0;white-space:pre-wrap">${esc(f.safe)}</p></div>`:''}
 ${(f.photos||[]).length?`<section class="card"><p class="lab">Photos</p><div class="phs">${f.photos.map(p=>`<img data-p="${esc(p)}" alt="">`).join('')}</div></section>`:''}
 <p class="sub" style="margin:0">${(f.who||[]).length?'Qui sait faire au hameau : '+f.who.map(w=>esc(nm(w))).join(', '):'Personne d’indiqué pour l’instant.'}${f.by?' · fiche écrite par '+esc(nm(f.by)):''}</p>
 <div class="bar2">${f.calc&&OUV[f.calc]?`<button class="btn" data-ox="fcalc:${esc(f.calc)}">🧮 Calculer pour une pièce</button>`:''}<button class="gh" data-th="fiches~${esc(f.id)}">💬 Discussion</button><button class="gh" data-ox="fed:${esc(f.id)}">✏️ Modifier</button></div></div>`;hydrate(el)}
function ficheForm(f){f=f||{};const s=sheet(`<h2>${f.id?'Modifier la fiche':'Nouvelle fiche pratique'}</h2><form class="oxf" id="oxFF">
 <label>Titre<input name="title" required maxlength="80" value="${esc(f.title||'')}" placeholder="Monter une cloison en placo"></label>
 <div class="g2"><label>Thème<select name="cat">${FCAT.map(c=>`<option${c===f.cat?' selected':''}>${c}</option>`).join('')}</select></label><label>Difficulté<select name="lvl">${[1,2,3].map(n=>`<option value="${n}"${+f.lvl===n?' selected':''}>${LVL[n][0]}</option>`).join('')}</select></label></div>
 <div class="g2"><label>Durée<input name="dur" maxlength="40" value="${esc(f.dur||'')}" placeholder="½ journée / 10 m²"></label><label>Icône<input name="ic" maxlength="4" value="${esc(f.ic||'📘')}"></label></div>
 <label>Matériel<textarea name="mat" rows="2">${esc(f.mat||'')}</textarea></label>
 <label>Outils<textarea name="tools" rows="2">${esc(f.tools||'')}</textarea></label>
 <label>Étapes (une par ligne)<textarea name="steps" rows="6">${esc((f.steps||[]).join('\n'))}</textarea></label>
 <label>Erreurs à éviter<textarea name="errs" rows="2">${esc(f.errs||'')}</textarea></label>
 <label>Sécurité<textarea name="safe" rows="2">${esc(f.safe||'')}</textarea></label>
 <div><span class="sub">Qui sait le faire au hameau ?</span><div class="ckl">${mems().map(m=>`<label><input type="checkbox" name="who" value="${esc(m.id)}"${(f.who||[]).includes(m.id)?' checked':''}>${esc(m.name)}</label>`).join('')}</div></div>
 <label>Calculateur associé<select name="calc"><option value="">— aucun —</option>${Object.entries(OUV).map(([k,o])=>`<option value="${k}"${f.calc===k?' selected':''}>${esc(o.n)}</option>`).join('')}</select></label>
 <label>Ajouter des photos<input type="file" name="ph" accept="image/*" multiple></label>
 <label class="chk"><input type="checkbox" name="guest"${f.guest?' checked':''}> Visible par les bénévoles dans l’espace invités</label>
 <div class="bar2"><button class="btn" style="flex:1">Enregistrer</button>${f.id?`<button type="button" class="btn" data-fdel style="background:var(--card);color:var(--warn);border:1px solid var(--line)">Supprimer</button>`:''}</div></form>`);
 const F=s.querySelector('#oxFF');
 const dl=s.querySelector('[data-fdel]');if(dl)dl.onclick=async()=>{if(!confirm('Supprimer cette fiche ?'))return;await del('fiches',f.id);closeAll();FS.open='';rer();toast('Fiche supprimée')};
 F.onsubmit=async e=>{e.preventDefault();const bt=F.querySelector('.btn');bt.disabled=true;const ph=[...(f.photos||[])];try{for(const fl of F.ph.files||[]){bt.textContent='Envoi des photos…';ph.push(await upload(fl,'fiches'))}}catch(x){toast('Photo non envoyée : '+(x.message||x))}
  const id=f.id||nid(),data={title:F.title.value.trim(),cat:F.cat.value,lvl:+F.lvl.value,dur:F.dur.value.trim(),ic:F.ic.value.trim()||'📘',mat:F.mat.value.trim(),tools:F.tools.value.trim(),steps:F.steps.value.split('\n').map(x=>x.trim()).filter(Boolean),errs:F.errs.value.trim(),safe:F.safe.value.trim(),who:[...F.querySelectorAll('[name=who]:checked')].map(x=>x.value),calc:F.calc.value,photos:ph,guest:F.guest.checked,by:f.by||me,at:Date.now()};
  if(!data.title){bt.disabled=false;return toast('Il faut un titre')}
  await put('fiches',id,data);if(!f.id)log('Fiches',`${nm(me)} a écrit la fiche « ${data.title} »`,'/la-scep/#atelier/fiches');closeAll();FS.open=id;rer();toast('Fiche enregistrée ✓')}}

// =====================================================================  FÊTES
const ES={past:false};
function nextOcc(e){if(e.kind!=='anniv')return e.date;const t=today(),md=(e.date||'').slice(5);let y=+t.slice(0,4);let d=`${y}-${md}`;if(d<t)d=`${y+1}-${md}`;return d}
const rsv=(eid)=>(D.evrsvp||[]).filter(x=>x.ev===eid);
function renderFetes(){const el=H(),t=today(),E=(D.events||[]).map(e=>({...e,_d:nextOcc(e)})),up=E.filter(e=>e._d>=t).sort((a,b)=>a._d.localeCompare(b._d)),past=E.filter(e=>e._d<t).sort((a,b)=>b._d.localeCompare(a._d));
 const card=e=>{const d=new Date(e._d+'T12:00'),R=rsv(e.id),yes=R.filter(x=>x.s==='oui'),may=R.filter(x=>x.s==='peut'),mine=R.find(x=>x.by===me)?.s||'';const age=e.kind==='anniv'&&e.year?(+e._d.slice(0,4)-e.year):0;
  return `<section class="card"><div class="bar2" style="align-items:flex-start;flex-wrap:nowrap"><div class="dt"><small>${d.toLocaleDateString('fr-FR',{weekday:'short'})}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString('fr-FR',{month:'short'})}</small></div><div style="flex:1"><b style="font-size:16px">${e.kind==='anniv'?'🎂 ':''}${esc(e.title)}${age>0?` · ${age} ans`:''}</b><p class="sub" style="margin:2px 0 0">${[e.time?'à '+e.time:'',e.place].filter(Boolean).map(esc).join(' · ')}</p>${e.note?`<p style="margin:6px 0 0;white-space:pre-wrap;font-size:14px">${esc(e.note)}</p>`:''}
  ${e.kind!=='anniv'?`<p class="sub" style="margin:6px 0 0">${yes.length?yes.map(x=>esc(nm(x.by))).join(', ')+(yes.length>1?' viennent':' vient'):'Personne n’a encore répondu'}${may.length?' · '+may.length+' peut-être':''}</p>`:''}</div>${e.by===me?`<button class="lnk" data-ox="eed:${esc(e.id)}">Modifier</button>`:''}</div>
  ${(e.bring||[]).length?`<p class="lab" style="margin-top:12px">Qui ramène quoi</p><ul class="rows">${e.bring.map((b,i)=>`<li style="display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid var(--line)"><span>${b.who?'✓':'○'} ${esc(b.t)}</span>${b.who?`<span class="sub">${esc(nm(b.who))}${b.who===me?` · <button class="lnk" data-ox="eb:${esc(e.id)}:${i}">libérer</button>`:''}</span>`:`<button class="lnk" data-ox="eb:${esc(e.id)}:${i}">Je m’en occupe</button>`}</li>`).join('')}</ul>`:''}
  ${e.kind!=='anniv'?`<div class="bar2" style="margin-top:10px">${[['oui','Je viens'],['peut','Peut-être'],['non','Non']].map(([k,l])=>`<button class="${mine===k?'btn':'gh'}" data-ox="er:${esc(e.id)}:${k}" style="flex:1">${l}</button>`).join('')}<button class="gh" data-th="events~${esc(e.id)}">💬</button></div>`:''}</section>`};
 el.innerHTML=`<div class="ox"><div class="bar2"><p class="sub" style="margin:0;flex:1">Les fêtes et les anniversaires du hameau. Les anniversaires reviennent tout seuls chaque année.</p><button class="btn" data-ox="enew">＋ Événement</button></div>
 ${up.length?up.map(card).join(''):'<p class="empty">Rien de prévu. Lance la prochaine fête !</p>'}
 ${past.length?`<button class="lnk" data-ox="epast" style="justify-self:start">${ES.past?'Masquer':'Voir'} les fêtes passées (${past.length})</button>${ES.past?past.map(card).join(''):''}`:''}</div>`}
function eventForm(e){e=e||{};const s=sheet(`<h2>${e.id?'Modifier':'Nouvel événement'}</h2><form class="oxf" id="oxEF">
 <div class="g2"><label>Type<select name="kind"><option value="fete">🎉 Fête, repas</option><option value="anniv"${e.kind==='anniv'?' selected':''}>🎂 Anniversaire</option></select></label><label>Date<input type="date" name="date" required value="${esc(e.date||'')}"></label></div>
 <label>Titre<input name="title" required maxlength="80" value="${esc(e.title||'')}" placeholder="Réveillon au hameau"></label>
 <div class="g2" data-fete><label>Heure<input name="time" maxlength="10" value="${esc(e.time||'')}" placeholder="19 h"></label><label>Lieu<input name="place" maxlength="60" value="${esc(e.place||'')}" placeholder="Salle commune"></label></div>
 <label data-fete>Qui ramène quoi (une chose par ligne)<textarea name="bring" rows="4" placeholder="Le dessert&#10;Le vin&#10;Les guirlandes">${esc((e.bring||[]).map(b=>b.t).join('\n'))}</textarea></label>
 <label data-anniv hidden>Année de naissance (facultatif)<input name="year" inputmode="numeric" maxlength="4" value="${esc(e.year||'')}"></label>
 <label>Note<textarea name="note" rows="2">${esc(e.note||'')}</textarea></label>
 <div class="bar2"><button class="btn" style="flex:1">Enregistrer</button>${e.id?`<button type="button" class="btn" data-edel style="background:var(--card);color:var(--warn);border:1px solid var(--line)">Supprimer</button>`:''}</div></form>`);
 const F=s.querySelector('#oxEF'),tg=()=>{const a=F.kind.value==='anniv';s.querySelectorAll('[data-fete]').forEach(x=>x.hidden=a);s.querySelector('[data-anniv]').hidden=!a};F.kind.onchange=tg;tg();
 const dl=s.querySelector('[data-edel]');if(dl)dl.onclick=async()=>{if(!confirm('Supprimer cet événement ?'))return;await del('events',e.id);closeAll();rer()};
 F.onsubmit=async ev=>{ev.preventDefault();const old=e.bring||[],items=F.bring.value.split('\n').map(x=>x.trim()).filter(Boolean),bring=items.map(t=>({t,who:(old.find(b=>b.t===t)||{}).who||''}));
  const id=e.id||nid(),data={kind:F.kind.value,title:F.title.value.trim(),date:F.date.value,time:F.time.value.trim(),place:F.place.value.trim(),bring:F.kind.value==='anniv'?[]:bring,year:F.kind.value==='anniv'?+F.year.value||null:null,note:F.note.value.trim(),by:e.by||me,at:Date.now()};
  if(!data.title||!data.date)return toast('Il faut un titre et une date');await put('events',id,data);if(!e.id)log('Fêtes',`${nm(me)} propose : ${data.kind==='anniv'?'🎂 ':''}${data.title} le ${fdL(data.date,{weekday:'long',day:'numeric',month:'long'})}`,'/la-scep/#ensemble/fetes');closeAll();rer();toast('Enregistré ✓')}}

// =====================================================================  EN CHIFFRES
const CH={p:'annee'};
function stats(p){const t=today(),from=p==='mois'?t.slice(0,8)+'01':p==='annee'?t.slice(0,4)+'-01-01':'0000';const inP=d=>d&&d>=from&&d<=t;const ms=x=>x?new Date(x).toISOString().slice(0,10):'';
 const T=D.ch_tasks||[],done=T.filter(x=>x.status==='done'),doneP=p==='tout'?done:done.filter(x=>inP(ms(x.doneAt)||x.end||'')),prog=T.length?Math.round(T.reduce((s,x)=>s+tProgH(x),0)/T.length*100):0;
 const we=(D.ch_we||[]).filter(w=>(w.end||w.start)<=t&&inP(w.start)),logs=(D.ch_log||[]).filter(l=>inP(l.date)),photos=logs.reduce((s,l)=>s+(l.photos||[]).length,0);
 const vol=new Set([...(D.volunteers||[]).filter(v=>p==='tout'||(D.vh_gstays||[]).some(g=>lc(g.name).split(' ')[0]===lc(v.name).split(' ')[0]&&inP(g.from))).map(v=>lc(v.name)),...(D.vh_gstays||[]).filter(g=>inP(g.from)).map(g=>lc(g.name))]).size;
 const trav=(D.expenses||[]).filter(e=>e.page==='travaux'&&inP(e.date)).reduce((s,e)=>s+(+e.amount||0),0);
 const nights=(D.vh_stays||[]).filter(s=>inP(s.from)).reduce((s,x)=>s+Math.max(1,Math.round((new Date((x.to||x.from)+'T12:00')-new Date(x.from+'T12:00'))/864e5)),0);
 const dec=(D.vh_dec||[]).filter(d=>inP(ms(d.at)||d.date||'')).length;
 const months=[];for(let i=5;i>=0;i--){const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-i);const k=d.toISOString().slice(0,7);months.push([d.toLocaleDateString('fr-FR',{month:'short'}),done.filter(x=>(ms(x.doneAt)||'').startsWith(k)).length+(D.ch_log||[]).filter(l=>(l.date||'').startsWith(k)).length])}
 return {prog,done:doneP.length,we:we.length,logs:logs.length,photos,vol,trav,nights,dec,months}}
function renderChiffres(){const el=H(),s=stats(CH.p),mx=Math.max(1,...s.months.map(m=>m[1]));
 el.innerHTML=`<div class="ox"><div class="seg">${[['mois','Ce mois'],['annee','Cette année'],['tout','Depuis le début']].map(([k,l])=>`<button data-ox="cp:${k}" class="${k===CH.p?'on':''}">${l}</button>`).join('')}</div>
 <section class="card" style="background:var(--acc);color:#fff;border:0"><p class="lab" style="color:rgba(255,255,255,.8)">Avancement du chantier</p><b style="font-size:38px;letter-spacing:-.02em">${s.prog} %</b><div class="bar" style="background:rgba(255,255,255,.25);margin-top:8px"><i style="width:${s.prog}%;background:#fff"></i></div></section>
 <div class="kpis">${[[s.done,s.done>1?'tâches finies':'tâche finie'],[s.we,s.we>1?'week-ends de chantier':'week-end de chantier'],[s.vol,s.vol>1?'bénévoles venus aider':'bénévole venu aider'],[s.logs,s.logs>1?'entrées au journal':'entrée au journal'],[s.photos,s.photos>1?'photos du chantier':'photo du chantier'],[eur(s.trav),'dépensés en travaux'],[s.nights,s.nights>1?'nuits passées au hameau':'nuit passée au hameau'],[s.dec,s.dec>1?'décisions prises':'décision prise']].map(([v,l])=>`<div class="kpi"><b>${v}</b><small>${l}</small></div>`).join('')}</div>
 <section class="card"><p class="lab">Activité du chantier par mois</p><svg viewBox="0 0 330 110" width="100%">${s.months.map((m,i)=>{const h=Math.round(m[1]/mx*80);return `<rect x="${10+i*54}" y="${88-h}" width="38" height="${h||1}" rx="5" fill="${i===5?'var(--acc)':'#9cc3ad'}"/><text x="${29+i*54}" y="${84-h}" font-size="10" text-anchor="middle" fill="currentColor">${m[1]||''}</text><text x="${29+i*54}" y="104" font-size="10" text-anchor="middle" fill="#6B746E">${esc(m[0])}</text>`}).join('')}</svg><p class="sub" style="margin:0">Tâches finies et entrées du journal.</p></section>
 <button class="btn" data-ox="retro">🎞️ Voir la rétrospective ${CH.p==='mois'?'du mois':CH.p==='annee'?today().slice(0,4):'du chantier'}</button></div>`}
async function retro(){const s=stats(CH.p),lab=CH.p==='mois'?'Ce mois-ci':CH.p==='annee'?'L’année '+today().slice(0,4):'Depuis le début',t=today(),from=CH.p==='mois'?t.slice(0,8)+'01':CH.p==='annee'?t.slice(0,4)+'-01-01':'0000';
 const ph=(D.ch_log||[]).filter(l=>(l.date||'')>=from).flatMap(l=>(l.photos||[]).map(p=>[p,l.date,l.text])).slice(-6),hist=(D.vh_hist||[]).filter(h=>(h.date||'')>=from).sort((a,b)=>a.date.localeCompare(b.date));
 const SL=[`<h2>${esc(lab)} au hameau</h2><p>Touche pour avancer</p>`,`<div class="big">${s.prog} %</div><h2>du chantier avancé</h2>`,`<div class="big">${s.done}</div><h2>tâches finies</h2><p>${s.we} week-ends de chantier · ${s.logs} entrées au journal</p>`,`<div class="big">${s.vol}</div><h2>bénévoles venus aider</h2><p>Merci à eux 🙌</p>`,...hist.slice(-4).map(h=>`<p>${esc(fdL(h.date,{day:'numeric',month:'long',year:'numeric'}))}</p><h2>${esc(h.title)}</h2>${h.text?`<p>${esc(h.text.slice(0,180))}</p>`:''}`),...ph.map(p=>`<img data-p="${esc(p[0])}" alt=""><p>${esc(fdL(p[1],{day:'numeric',month:'long'}))}${p[2]?' · '+esc(p[2]):''}</p>`),`<h2>Et ce n’est que le début.</h2><p>🏡 La Scep</p>`];
 let i=0;const w=document.createElement('div');w.id='oxRetro';const draw=()=>{w.innerHTML=`<button class="x" aria-label="Fermer">✕</button><div class="sl">${SL[i]}</div><div class="pg">${i+1} / ${SL.length}</div>`;hydrate(w)};draw();document.body.appendChild(w);
 w.onclick=e=>{if(e.target.closest('.x')||i>=SL.length-1){w.remove();return}i++;draw()}}

// =====================================================================  BÉNÉVOLES
const VS={sk:''};
function visits(v){const f=lc(v.name).split(' ')[0];const G=(D.vh_gstays||[]).filter(g=>lc(g.name).split(' ')[0]===f);return {n:G.length+(v.extra||0),last:G.map(g=>g.from).sort().pop()||v.last||'',next:G.map(g=>g.from).filter(d=>d>=today()).sort()[0]||''}}
function renderBenev(){const el=H(),V=(D.volunteers||[]).map(v=>({...v,_v:visits(v)})).sort((a,b)=>b._v.n-a._v.n||a.name.localeCompare(b.name,'fr'));
 const sk=[...new Set(V.flatMap(v=>v.skills||[]))].sort((a,b)=>a.localeCompare(b,'fr')),L=V.filter(v=>!VS.sk||(v.skills||[]).includes(VS.sk));
 const known=new Set(V.map(v=>lc(v.name).split(' ')[0])),sug=[...new Set((D.vh_gstays||[]).map(g=>g.name).filter(n=>n&&!known.has(lc(n).split(' ')[0])))];
 el.innerHTML=`<div class="ox"><div class="bar2"><p class="sub" style="margin:0;flex:1">Celles et ceux qui viennent aider. Leurs coordonnées ne sont visibles que des membres.</p><button class="btn" data-ox="vnew">＋ Bénévole</button></div>
 ${sk.length?`<div class="chs"><button data-ox="vs:" class="${!VS.sk?'on':''}">Tous · ${V.length}</button>${sk.map(s=>`<button data-ox="vs:${esc(s)}" class="${s===VS.sk?'on':''}">${esc(s)}</button>`).join('')}</div>`:''}
 ${sug.length?`<section class="card"><p class="lab">Venus via l’espace invités</p><p class="sub" style="margin:0 0 8px">Ajoute-les pour suivre leurs venues et leurs savoir-faire.</p><div class="chs">${sug.map(n=>`<button data-ox="vadd:${esc(n)}">＋ ${esc(n)}</button>`).join('')}</div></section>`:''}
 ${L.length?L.map(v=>`<button class="li" data-ox="vo:${esc(v.id)}"><span class="ic" style="border-radius:23px;font-weight:800;font-size:15px">${esc((v.name||'?').slice(0,2).toUpperCase())}</span><span style="flex:1"><b>${esc(v.name)}</b><small>${v._v.n} venue${v._v.n>1?'s':''}${v._v.next?' · vient le '+esc(fdL(v._v.next)):v._v.last?' · dernière fois le '+esc(fdL(v._v.last)):''}${v.from?' · '+esc(v.from):''}</small><span>${(v.skills||[]).map(s=>`<span class="tg">${esc(s)}</span>`).join('')}</span></span></button>`).join(''):'<p class="empty">Personne pour l’instant.</p>'}
 <button class="btn" data-ox="vinv">📣 Inviter au prochain week-end</button></div>`}
const SKILLS=['Placo','Isolation','Électricité','Plomberie','Menuiserie','Maçonnerie','Enduits','Peinture','Carrelage','Toiture','Cuisine','Photos','A une camionnette'];
function volForm(v){v=v||{};const s=sheet(`<h2>${v.id?esc(v.name):'Nouveau bénévole'}</h2>${v.id?`<p class="sub">${visits(v).n} venue(s)${v.phone?` · <a href="tel:${esc(v.phone)}">${esc(v.phone)}</a>`:''}${v.email?` · <a href="mailto:${esc(v.email)}">${esc(v.email)}</a>`:''}</p>`:''}<form class="oxf" id="oxVF">
 <label>Prénom et nom<input name="name" required maxlength="60" value="${esc(v.name||'')}"></label>
 <div class="g2"><label>Téléphone<input name="phone" type="tel" maxlength="20" value="${esc(v.phone||'')}"></label><label>E-mail<input name="email" type="email" maxlength="80" value="${esc(v.email||'')}"></label></div>
 <label>Venu par / ami de<input name="from" maxlength="60" value="${esc(v.from||'')}" placeholder="invité par Nadia"></label>
 <div><span class="sub">Savoir-faire</span><div class="ckl">${[...new Set([...SKILLS,...(v.skills||[])])].map(k=>`<label><input type="checkbox" name="sk" value="${esc(k)}"${(v.skills||[]).includes(k)?' checked':''}>${esc(k)}</label>`).join('')}</div></div>
 <label>Autre savoir-faire<input name="sk2" maxlength="40" placeholder="Soudure"></label>
 <label>Venues avant l’appli (nombre)<input name="extra" inputmode="numeric" value="${esc(v.extra||'')}"></label>
 <label>Note<textarea name="note" rows="2">${esc(v.note||'')}</textarea></label>
 <div class="bar2"><button class="btn" style="flex:1">Enregistrer</button>${v.id?`<button type="button" class="btn" data-vdel style="background:var(--card);color:var(--warn);border:1px solid var(--line)">Retirer</button>`:''}</div></form>`);
 const F=s.querySelector('#oxVF'),dl=s.querySelector('[data-vdel]');if(dl)dl.onclick=async()=>{if(!confirm('Retirer '+v.name+' de la liste ?'))return;await del('volunteers',v.id);closeAll();rer()};
 F.onsubmit=async e=>{e.preventDefault();const sk=[...F.querySelectorAll('[name=sk]:checked')].map(x=>x.value);if(F.sk2.value.trim())sk.push(F.sk2.value.trim());const id=v.id||nid();
  await put('volunteers',id,{name:F.name.value.trim(),phone:F.phone.value.trim(),email:F.email.value.trim(),from:F.from.value.trim(),skills:sk,extra:+F.extra.value||0,note:F.note.value.trim(),by:v.by||me,at:Date.now()});closeAll();rer();toast('Enregistré ✓')}}
function invite(){const t=today(),w=(D.ch_we||[]).filter(x=>(x.end||x.start)>=t).sort((a,b)=>a.start.localeCompare(b.start))[0];
 const msg=w?`Salut ! Prochain week-end de chantier au hameau ${w.end&&w.end!==w.start?`du ${fdL(w.start,{weekday:'long',day:'numeric',month:'long'})} au ${fdL(w.end,{weekday:'long',day:'numeric',month:'long'})}`:`le ${fdL(w.start,{weekday:'long',day:'numeric',month:'long'})}`}${w.title?` : ${w.title}`:''}. Tu es le bienvenu, la bienvenue ! Dis-nous si tu viens dans l’espace invités de La Scep (onglet Bienvenue › « Tu viens quand ? »). Le gîte et le couvert sont offerts 🙂`:`Salut ! On organise bientôt un week-end de chantier au hameau. Tu es le bienvenu, la bienvenue ! Dis-nous quand tu peux venir dans l’espace invités de La Scep (onglet Bienvenue › « Tu viens quand ? »).`;
 const s=sheet(`<h2>Inviter les bénévoles</h2><p class="sub">Un message prêt à envoyer sur votre groupe ou en privé.</p><form class="oxf"><textarea rows="7" data-im>${esc(msg)}</textarea><div class="bar2"><button type="button" class="btn" data-ish style="flex:1">${navigator.share?'Partager':'Copier'}</button></div></form>`);
 s.querySelector('[data-ish]').onclick=async()=>{const m=s.querySelector('[data-im]').value;try{if(navigator.share)await navigator.share({text:m});else{await navigator.clipboard.writeText(m);toast('Message copié ✓')}}catch(_){try{await navigator.clipboard.writeText(m);toast('Message copié ✓')}catch(__){}}}}

// =====================================================================  BOÎTE À IDÉES
const IS={f:'top'};const ST2={new:['Nouvelle','var(--soft)','var(--ink)'],adopted:['Adoptée','color-mix(in srgb,var(--acc) 16%,var(--card))','var(--acc)'],doing:['En cours','#FFF2E8','#A9452B'],done:['✓ Faite','color-mix(in srgb,var(--acc) 16%,var(--card))','var(--acc)'],no:['Pas retenue','var(--soft)','var(--mute)']};
const votes=id=>(D.ideavote||[]).filter(v=>v.idea===id);
function renderIdees(){const el=H(),I=(D.ideas||[]).map(x=>({...x,_n:votes(x.id).length,_m:votes(x.id).some(v=>v.by===me)}));
 let L=I.filter(x=>IS.f==='top'||IS.f==='new'||x.cat===IS.f);L.sort(IS.f==='new'?(a,b)=>(b.at||0)-(a.at||0):(a,b)=>((a.status==='done'||a.status==='no')-(b.status==='done'||b.status==='no'))||b._n-a._n||(b.at||0)-(a.at||0));
 const TC=typeof tcMap==='function'?tcMap():{};
 el.innerHTML=`<div class="ox"><div class="oxsh"><h2>Boîte à idées</h2><button class="btn oxadd" data-ox="inew">+ Idée</button></div><p class="sub" style="margin:-6px 0 0">Une idée pour le hameau ou pour l’appli ? Propose-la, les autres votent 👍.</p>
 <div class="chs chs1">${[['top','Les plus votées'],['new','Récentes'],['hameau','Hameau'],['appli','Appli']].map(([k,l])=>`<button data-ox="if:${k}" class="${k===IS.f?'on':''}">${l}</button>`).join('')}</div>
 ${L.length?L.map(x=>{const st=ST2[x.status||'new'],nc=TC['ideas~'+x.id]||0;return `<section class="card" style="display:flex;gap:12px;align-items:flex-start;${x.status==='done'||x.status==='no'?'opacity:.65':''}"><button class="vote${x._m?' on':''}" data-ox="iv:${esc(x.id)}" aria-pressed="${x._m}" aria-label="Voter pour cette idée, ${x._n} vote(s)"><span>👍</span>${x._n}</button><div style="flex:1"><b style="font-size:15.5px">${x.bug?'🐞 ':''}${esc(x.title)}</b>${x.text?`<p style="margin:4px 0 0;font-size:14px;white-space:pre-wrap">${esc(x.text)}</p>`:''}${x.photo?`<a href="#" data-oxph="${esc(x.photo)}"><img data-p="${esc(x.photo)}" alt="Capture d’écran" style="margin-top:6px;max-width:160px;max-height:220px;border-radius:10px;border:1px solid var(--line);display:block"></a>`:''}<p class="sub" style="margin:4px 0 0">${esc(nm(x.by))} · ${x.cat==='appli'?'Appli':'Hameau'}</p><div class="bar2" style="margin-top:6px"><button class="pill" data-ox="ist:${esc(x.id)}" style="border:0;cursor:pointer;background:${st[1]};color:${st[2]}">${st[0]} ▾</button><button class="lnk" data-th="ideas~${esc(x.id)}">💬 ${nc?nc+' message'+(nc>1?'s':''):'Discuter'}</button>${x.by===me?`<button class="lnk" data-ox="ied:${esc(x.id)}">Modifier</button>`:''}</div></div></section>`}).join(''):'<p class="empty">Aucune idée pour l’instant. Lance la première !</p>'}</div>`};hydrate(H())
function ideaForm(x){x=x||{};const s=sheet(`<h2>${x.id?'Modifier l’idée':'Nouvelle idée'}</h2><form class="oxf" id="oxIF"><label>L’idée en une phrase<input name="title" required maxlength="100" value="${esc(x.title||'')}" placeholder="Un four à pain dans le jardin"></label><label>Quelques détails (facultatif)<textarea name="text" rows="3">${esc(x.text||'')}</textarea></label><label>Pour<select name="cat"><option value="hameau">🏡 Le hameau</option><option value="appli"${x.cat==='appli'?' selected':''}>📱 L’appli</option></select></label><div class="bar2"><button class="btn" style="flex:1">${x.id?'Enregistrer':'Proposer'}</button>${x.id?`<button type="button" class="btn" data-idel style="background:var(--card);color:var(--warn);border:1px solid var(--line)">Supprimer</button>`:''}</div></form>`);
 const F=s.querySelector('#oxIF'),dl=s.querySelector('[data-idel]');if(dl)dl.onclick=async()=>{if(!confirm('Supprimer cette idée ?'))return;await del('ideas',x.id);closeAll();rer()};
 F.onsubmit=async e=>{e.preventDefault();const id=x.id||nid(),d={title:F.title.value.trim(),text:F.text.value.trim(),cat:F.cat.value,status:x.status||'new',by:x.by||me,at:x.at||Date.now()};if(!d.title)return;await put('ideas',id,d);if(!x.id){await put('ideavote',id+'|'+me,{idea:id,by:me});log('Idées',`${nm(me)} propose une idée : « ${d.title} »`,'/la-scep/#decider/idees')}closeAll();rer();toast(x.id?'Enregistré ✓':'Idée proposée ✓')}}
function ideaStatus(x){const s=sheet(`<h2>Où en est cette idée ?</h2><p class="sub">${esc(x.title)}</p><div class="menu">${Object.entries(ST2).map(([k,v])=>`<button data-ist="${k}">${v[0]}${x.status===k||(!x.status&&k==='new')?' ✓':''}</button>`).join('')}</div>${x.status!=='adopted'?'':`<p class="sub">Une idée adoptée peut être mise à l’ordre du jour de la prochaine réunion.</p>`}`);
 s.onclick=async e=>{const b=e.target.closest('[data-ist]');if(!b)return;await put('ideas',x.id,{...strip(x),status:b.dataset.ist});if(b.dataset.ist!=='new')log('Idées',`L’idée « ${x.title} » est ${ST2[b.dataset.ist][0].replace('✓ ','').toLowerCase()}`,'/la-scep/#decider/idees');closeAll();rer()}}

// =====================================================================  LE HAMEAU QUI CHANGE (photo du mois)
const MS={play:''};
function renderMois(){const el=H(),S=(D.mspots||[]).slice().sort((a,b)=>(a.at||0)-(b.at||0)),m=today().slice(0,7);
 el.innerHTML=`<div class="ox"><p class="sub" style="margin:0">Chaque mois, une photo prise du même endroit et avec le même cadrage. Au bout de quelques mois, on regarde le hameau changer comme dans un film. L’accueil rappelle de prendre la photo au début du mois.</p>
 ${S.length?S.map(sp=>{const P=(D.monthly||[]).filter(x=>x.spot===sp.id).sort((a,b)=>a.month.localeCompare(b.month)),has=P.some(x=>x.month===m),last=P[P.length-1];
  return `<section class="card"><div class="bar2" style="justify-content:space-between"><b style="font:600 17px Fraunces,Georgia,serif">${esc(sp.name)}</b><span class="sub">${P.length} photo${P.length>1?'s':''}</span></div>
  ${last?`<div style="position:relative;margin-top:10px;border-radius:14px;overflow:hidden;aspect-ratio:4/3;background:var(--soft)"><img data-p="${esc(last.path)}" data-film="${esc(sp.id)}" alt="${esc(sp.name)}" style="width:100%;height:100%;object-fit:cover;display:block"><span data-filmlab="${esc(sp.id)}" style="position:absolute;left:10px;bottom:10px;background:rgba(20,24,26,.7);color:#fff;border-radius:8px;padding:3px 9px;font-size:13px">${esc(mlab(last.month))}</span></div>`:'<p class="sub">Pas encore de photo.</p>'}
  <div class="bar2" style="margin-top:10px">${P.length>1?`<button class="btn" data-ox="mplay:${esc(sp.id)}">▶ Voir le film</button>`:''}<label class="gh" style="cursor:pointer">${has?'Remplacer la photo de ce mois':'📷 Photo de ce mois'}<input type="file" accept="image/*" capture="environment" data-vbf="${esc(sp.id)}" hidden></label><button class="lnk" data-ox="mdel:${esc(sp.id)}" style="color:var(--warn)">Retirer</button></div></section>`}).join(''):'<p class="empty">Pas encore d’endroit. Choisis-en un ou deux qu’on photographiera chaque mois : la façade, le jardin, une pièce en travaux…</p>'}
 <button class="btn" data-ox="madd">＋ Un endroit à photographier</button></div>`;hydrate(el)}
const mlab=m=>{const s=new Date(m+'-15T12:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'});return s.charAt(0).toUpperCase()+s.slice(1)};
async function film(id){const P=(D.monthly||[]).filter(x=>x.spot===id).sort((a,b)=>a.month.localeCompare(b.month));const im=document.querySelector(`[data-film="${CSS.escape(id)}"]`),lab=document.querySelector(`[data-filmlab="${CSS.escape(id)}"]`);if(!im||P.length<2)return;MS.play=id;
 const U=await Promise.all(P.map(p=>signed(p.path)));U.forEach(u=>{const i=new Image();i.src=u});
 for(let k=0;k<P.length;k++){if(MS.play!==id)return;im.src=U[k];lab.textContent=mlab(P[k].month);await new Promise(r=>setTimeout(r,900))}MS.play=''}
// =====================================================================  LA BD DE LA SEMAINE
(()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Patrick+Hand&display=swap';document.head.appendChild(l);
 const c=document.createElement('style');c.textContent=`.bd .cover{background:var(--ink);color:var(--bg);border-radius:6px;padding:14px 16px;border:3px solid var(--ink)}.bd .cover small{display:block;font-size:13px;opacity:.75}.bd .cover b{display:block;font:700 24px/1.15 Fraunces,Georgia,serif;margin-top:4px}.bd .cover i{font:normal 20px 'Patrick Hand',cursive;color:#E3B54A}
.bd .bg{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bd .pan{position:relative;background:#F8F8F5;color:#23292B;border:3px solid #23292B;border-radius:6px;min-height:170px;overflow:hidden;padding:32px 10px 56px}.bd .pan.w{grid-column:1/-1}.bd .pan.ph{padding:0;min-height:230px}.bd .pan.ph.w{min-height:260px}
.bd .pan img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:contrast(1.18) saturate(1.25)}.bd .pan.ph::after{content:'';position:absolute;inset:0;background:radial-gradient(rgba(0,0,0,.16) 1px,transparent 1.4px) 0 0/5px 5px;mix-blend-mode:multiply;pointer-events:none}
.bd .cap{position:absolute;top:0;left:0;z-index:2;background:#E3B54A;border-right:3px solid #23292B;border-bottom:3px solid #23292B;padding:2px 9px;font:17px 'Patrick Hand',cursive;color:#23292B}
.bd .bub{position:relative;z-index:2;background:#fff;color:#23292B;border:2.5px solid #23292B;border-radius:16px;padding:6px 10px;font:18px/1.15 'Patrick Hand',cursive;display:inline-block;max-width:92%}.bd .bub::after{content:'';position:absolute;left:20px;bottom:-12px;border:6px solid transparent;border-top:8px solid #23292B}.bd .bub::before{content:'';position:absolute;left:22px;bottom:-7px;border:4px solid transparent;border-top:6px solid #fff;z-index:1}
.bd .pan.ph .bub{position:absolute;left:10px;right:auto;bottom:62px;max-width:80%}.bd .bdw{position:absolute;left:10px;bottom:10px;z-index:2;display:flex;gap:4px}.bd .bdw .av{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:600 16px 'DM Sans',sans-serif;color:#fff;border:2.5px solid #23292B;background:var(--c)}
.bd .sfx{position:absolute;right:10px;top:34px;z-index:2;font:700 26px Fraunces,serif;color:#A9452B;transform:rotate(-8deg);text-shadow:2px 2px 0 #fff}.bd .big{font:700 46px/1 Fraunces,serif;text-align:center;margin-top:6px}.bd .sm{font:18px/1.2 'Patrick Hand',cursive;text-align:center}.bd .end{text-align:center;font:20px 'Patrick Hand',cursive;margin:4px 0}
.bd .arch{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bd .arch button{text-align:left;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:9px 10px;font:14px inherit;font-family:inherit;cursor:pointer}.bd .arch button.on{border-color:var(--acc)}.bd .arch small{display:block;color:var(--mute)}`;document.head.appendChild(c)})();
const BDS={w:''};
const monday=d=>{const x=new Date(d+'T12:00'),k=(x.getDay()+6)%7;return addD(d,-k)};
const ms2=t=>!t?0:typeof t==='number'?t:(Date.parse(t)||0);
const dayName=d=>{const s=new Date(d+'T12:00').toLocaleDateString('fr-FR',{weekday:'long'});return s.charAt(0).toUpperCase()+s.slice(1)};
const fstn=id=>(nm(id)||'').split(/[ &]/)[0];
const avb=id=>{const a=pav(id);return `<span class="av" data-pid="${esc(id)}" style="--c:${pcol(id)}">${esc(a||(nm(id)||'?').replace(/[^\p{L}]/gu,'').slice(0,2).toUpperCase())}</span>`};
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
OX.bdTitle=w0=>bdWeek(w0).title;
function renderBD(){const el=H(),w0=BDS.w||OX.bdLatest(),B=bdWeek(w0),f=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
 const pan=[];
 const photoPan=(x,w)=>{const l=x.l,who=(l.who&&l.who.length?l.who:[l.by]).filter(Boolean).slice(0,4);return `<div class="pan ph${w?' w':''}"><img data-p="${esc(x.p)}" alt=""><span class="cap">${esc(dayName(l.date))}</span>${l.text?`<span class="bub">${esc(cut(l.text,90))}</span>`:''}<span class="bdw">${who.map(avb).join('')}</span></div>`};
 if(B.exps[0]){const e=B.exps[0];pan.push(`<div class="pan"><span class="cap">${esc(dayName(e.date))}</span><span class="bub">J’ai payé ${esc((t=>t.charAt(0).toLowerCase()+t.slice(1))(cut(e.title,40)))} !</span><span class="bdw">${avb(e.payer)}</span><span class="sm" style="position:absolute;right:10px;bottom:14px">${eur(e.amount)}</span></div>`)}
 if(B.iss[0]){const x=B.iss[0],wet=/fuite|eau|goutte|inond|tuyau/i.test(x.title+' '+(x.desc||''));pan.push(`<div class="pan"><span class="cap">${esc(dayName(new Date(ms2(x.at)).toISOString().slice(0,10)))}</span><span class="sfx">${wet?'Plic !':'Aïe !'}</span><span class="bub" style="margin-top:26px">${esc(cut(x.title,60))}…</span><span class="bdw">${avb(x.by)}</span></div>`)}
 B.pick.forEach((x,i)=>pan.push(photoPan(x,i===0||B.pick.length%2===1&&i===B.pick.length-1)));
 if(!B.pick.length&&B.ppl.length>=2)pan.push(`<div class="pan w"><span class="cap">Au hameau</span><span class="bub">${B.ppl.length} au hameau cette semaine !</span><span class="bdw">${B.ppl.slice(0,7).map(avb).join('')}</span></div>`);
 if(B.meals[0]){const m=B.meals[0];pan.push(`<div class="pan"><span class="cap">${esc(dayName(m.date||m.id))} soir</span><span class="bub">${m.menu?esc(cut(m.menu,40))+' pour tout le monde !':'À table, c’est prêt !'}</span><span class="bdw">${(m.cook||[]).slice(0,3).map(avb).join('')}</span></div>`)}
 if(B.done.length)pan.push(`<div class="pan"><span class="cap">Le chantier</span><div class="big">+${B.done.length}</div><div class="sm">pierre${B.done.length>1?'s':''} au mur<br>${esc(cut(B.done[0].title,50))}${B.done.length>1?' et la suite':''}</div></div>`);
 const bk=B.book.find(b=>b.q==='wk')||B.book[0];if(bk)pan.push(`<div class="pan w"><span class="cap">Le mot de la fin</span><span class="bub">${esc(cut(bk.text,120))}</span>${bk.by?`<span class="bdw">${avb(bk.by)}</span>`:''}</div>`);
 // nombre impair de petites cases : la dernière prend toute la largeur
 const small=pan.filter(x=>!x.includes('pan w')&&!x.includes('ph w')).length;if(small%2===1){const k=pan.map((x,i)=>[x,i]).filter(([x])=>!x.includes(' w"')).pop();if(k)pan[k[1]]=k[0].replace('class="pan','class="pan w')}
 const weeks=[];for(let k=1;k<=10;k++){const w=addD(OX.bdLatest(),-7*(k-1));if(w===w0)continue;const b=bdWeek(w);if(!b.empty)weeks.push([w,b.title]);if(weeks.length>=6)break}
 el.innerHTML=`<div class="ox bd"><div class="cover"><small>La BD de la semaine · n° ${bdNum(w0)}</small><b>${esc(B.title)}</b><i>du ${f(B.w0)} au ${f(B.w1)}</i></div>
 ${B.empty?`<div class="pan w" style="min-height:140px"><span class="cap">Cette semaine</span><span class="bub">Rien de neuf au hameau… les loirs dorment.</span></div>`:`<div class="bg">${pan.join('')}</div>`}
 <p class="end">À la semaine prochaine…</p>${typeof window.HameauNews?.rxHtml==='function'?window.HameauNews.rxHtml('bd~'+w0):''}
 ${weeks.length||BDS.w?`<p class="lab" style="margin:10px 0 0">Les numéros précédents</p><div class="arch">${BDS.w&&BDS.w!==OX.bdLatest()?`<button data-ox="bdw:">Le dernier numéro<small>${esc(OX.bdTitle(OX.bdLatest()))}</small></button>`:''}${weeks.map(([w,t])=>`<button data-ox="bdw:${w}">n° ${bdNum(w)} · ${f(w)}<small>${esc(cut(t,40))}</small></button>`).join('')}</div>`:''}
 <p class="sub" style="margin:6px 0 0">Elle se fabrique toute seule chaque dimanche à 18 h, avec les photos du journal, les dépenses, les problèmes, les repas et les mots de la semaine. Plus vous mettez de photos et de mots dans le journal, plus elle est réussie.</p></div>`;hydrate(el)}
// =====================================================================  AIGUILLAGE
// ---------------------------------------------------------------- 91 · la capsule temporelle
const CPS={};
function renderCapsule(){const el=H(),C=(D.capsule||[]).slice().sort((a,b)=>(a.at||0)-(b.at||0)),V=window.SCEP_VIBE,op=c=>V?V.capOpen(c):false,pc=V?V.pct():0;
 const O=C.filter(op),S=C.filter(c=>!op(c)),lab=c=>c.until==='fin'?`à la fin du chantier (${pc} % aujourd’hui)`:'le '+new Date(c.until+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
 el.innerHTML=`<div class="ox"><p class="sub" style="margin:0">Écris un message pour le hameau de demain. Il reste scellé jusqu’à la fin du chantier ou jusqu’à la date que tu choisis. Personne ne le lit avant, pas même toi.</p>
 <button class="btn" data-ox="capnew">💌 Écrire un message pour plus tard</button>
 ${O.length?`<h3 class="oxh">Ouvertes</h3>${O.map(c=>`<section class="card capo"><p class="sub" style="margin:0">${avb(c.by)} ${esc(fstn(c.by))} a écrit le ${new Date(c.at).toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'})}</p><p class="capt">${esc(c.text).replace(/\n/g,'<br>')}</p>${c.photo?`<img data-p="${esc(c.photo)}" alt="" style="width:100%;border-radius:12px">`:''}</section>`).join('')}`:''}
 ${S.length?`<h3 class="oxh">Scellées</h3><div class="caps">${S.map(c=>`<div class="cap"><span class="env" aria-hidden="true">✉️</span><div><b>De ${esc(fstn(c.by))}</b><small>Écrite le ${new Date(c.at).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})}<br>S’ouvrira ${esc(lab(c))}</small></div>${c.by===me?`<button class="lnk" data-ox="capdel:${esc(c.id)}" style="color:var(--warn)">Retirer</button>`:''}</div>`).join('')}</div>`:''}
 ${!C.length?'<p class="empty">Aucune capsule pour l’instant. Écris ce que tu ressens aujourd’hui, ce que tu imagines pour le hameau, une blague pour dans deux ans…</p>':''}</div>`;hydrate(el)}
function capForm(){const s=sheet(`<h2>💌 Un message pour plus tard</h2><form class="oxf" id="oxCap"><label>Ton message<textarea name="text" rows="6" required placeholder="Aujourd’hui on a coulé la dalle, il faisait 3 degrés…"></textarea></label><label>Une photo (facultatif)<input type="file" name="f" accept="image/*"></label><label>S’ouvrira<select name="u"><option value="fin">À la fin du chantier</option><option value="1y">Dans un an</option><option value="d">À une date précise</option></select></label><label data-capd hidden>Date d’ouverture<input type="date" name="d" min="${addD(today(),1)}"></label><button class="btn">Sceller le message</button></form>`);
 const F=s.querySelector('#oxCap');F.u.onchange=()=>{s.querySelector('[data-capd]').hidden=F.u.value!=='d'};
 F.onsubmit=async e=>{e.preventDefault();const t=F.text.value.trim();if(!t)return;let u=F.u.value;if(u==='1y'){const d=new Date();d.setFullYear(d.getFullYear()+1);u=d.toISOString().slice(0,10)}else if(u==='d'){u=F.d.value;if(!u||u<=today())return toast('Choisis une date à venir')}
  const bt=F.querySelector('.btn');bt.disabled=true;let photo=null;try{if(F.f.files?.[0])photo=await upload(F.f.files[0],'capsule')}catch(_){}
  await put('capsule',nid(),{text:t,by:me,at:Date.now(),until:u,photo});log('Capsule temporelle',`${nm(me)} a scellé un message dans la capsule du hameau 💌`,'/la-scep/#ensemble/capsule');closeAll();toast('Message scellé 💌');rer()}}
// ---------------------------------------------------------------- 158 · l'enquête
function renderEnq(){const el=H(),E=(D.enquetes||[]).slice().sort((a,b)=>(!!a.found-!!b.found)||(b.at||0)-(a.at||0)),V=D.enqvote||[];
 el.innerHTML=`<div class="ox"><p class="sub" style="margin:0">Un outil, une clé, une boîte de vis ont disparu ? Ouvre une enquête : chacun vote pour son suspect, ajoute des indices, et le premier qui retrouve l’objet le dit.</p><button class="btn" data-ox="qnew">🔍 Ouvrir une enquête</button>
 ${E.length?E.map(x=>{const vs=V.filter(v=>v.enq===x.id),my=vs.find(v=>v.by===me)?.sus,sus=[...new Set([...(x.suspects||[]),...vs.map(v=>v.sus)])].filter(Boolean),cnt=p=>vs.filter(v=>v.sus===p).length,mx=Math.max(0,...sus.map(cnt));
  return `<section class="card enq${x.found?' fnd':''}"><div class="bar2" style="justify-content:space-between;align-items:flex-start"><div><p class="lab" style="margin:0">${x.found?'✅ Affaire classée':'🔍 Enquête en cours'}</p><h3 class="enqt">${esc(x.title)}</h3></div>${x.by===me?`<button class="lnk" data-ox="edel:${esc(x.id)}" style="color:var(--warn)">Supprimer</button>`:''}</div>
  ${x.what?`<p style="margin:4px 0">${esc(x.what)}</p>`:''}${x.last?`<p class="sub" style="margin:2px 0">Vu pour la dernière fois : ${esc(x.last)}</p>`:''}
  ${x.found?`<p class="enqf">Retrouvé par ${esc(fstn(x.foundBy))}${x.foundWhere?` : ${esc(x.foundWhere)}`:''} 🎉</p>`:''}
  <p class="sub" style="margin:10px 0 6px">${x.found?'Les suspects étaient :':'Qui l’a ? Touche ton suspect :'}</p><div class="sus">${sus.map(p=>`<button class="${my===p?'on':''}" data-ox="evote:${esc(x.id)}:${esc(p)}"${x.found?' disabled':''}>${avb(p)}<span>${esc(fstn(p))}</span><b>${cnt(p)?'🕵️'.repeat(Math.min(3,cnt(p)))+(cnt(p)>3?' '+cnt(p):''):''}${cnt(p)&&cnt(p)===mx&&!x.found?' <i>suspect n°1</i>':''}</b></button>`).join('')}${x.found?'':`<button data-ox="esus:${esc(x.id)}" class="add">＋ Un suspect</button>`}</div>
  ${(()=>{const top=mx?sus.filter(p=>cnt(p)===mx):[],DF=x.defenses||[],DV=D.enqdef||[];let h='';
   for(const d of DF){const dv=DV.filter(v=>v.enq===x.id&&v.def===d.by),yes=dv.filter(v=>v.v>0).length,no=dv.filter(v=>v.v<0).length,mine=dv.find(v=>v.by===me)?.v||0,n=yes+no;
    h+=`<div class="edef"><p class="edh">${avb(d.by)}<b>La défense de ${esc(fstn(d.by))}</b></p><p class="edt">« ${esc(d.t).replace(/\n/g,'<br>')} »</p>${phs(d.photos)}
    <div class="edv">${d.by===me?`<span class="sub">${n?`${yes} convaincu${yes>1?'s':''}, ${no} pas convaincu${no>1?'s':''}`:'Personne n’a encore voté'}</span><button class="lnk" data-ox="edefnew:${esc(x.id)}">Modifier ma défense</button>`:`<button class="${mine>0?'on':''}" data-ox="edefv:${esc(x.id)}:${esc(d.by)}:1"${x.found?' disabled':''}>👍 Convaincant${yes?' · '+yes:''}</button><button class="${mine<0?'on':''}" data-ox="edefv:${esc(x.id)}:${esc(d.by)}:-1"${x.found?' disabled':''}>👎 Pas convaincu${no?' · '+no:''}</button>`}</div>
    ${n?`<div class="edbar" role="img" aria-label="${Math.round(yes*100/n)} % convaincus"><i style="width:${Math.round(yes*100/n)}%"></i></div><p class="edverd">${yes>no?'Le hameau est plutôt convaincu 😇':no>yes?'Le hameau n’y croit pas une seconde 🤨':'Le hameau hésite…'}</p>`:''}${reps(x.id,d.by,x.found)}</div>`}
   // suspects pas encore défendus
   for(const p of sus)if(!DF.some(d=>d.by===p)){if(p===me){if(!x.found)h+=`<div class="edcall"><p><b>${top.includes(me)?'Tu es le suspect n°1.':'Tu fais partie des suspects.'}</b> Défends-toi : les autres voteront pour dire si ta défense les convainc.</p><button class="btn sm" data-ox="edefnew:${esc(x.id)}">🛡️ Me défendre</button></div>`}else h+=`<div class="edef none"><p class="edh">${avb(p)}<b>${esc(fstn(p))}</b><span class="sub"> ne s’est pas encore défendu 🤐</span></p>${reps(x.id,p,x.found)}</div>`}
   // avocats et plaidoiries
   for(const sp of top){const law=(x.lawyers||{})[sp],pl=(x.pleas||[]).find(q=>q.for===sp);
    if(pl){const key='plea:'+pl.by,dv=DV.filter(v=>v.enq===x.id&&v.def===key),yes=dv.filter(v=>v.v>0).length,no=dv.filter(v=>v.v<0).length,mine=dv.find(v=>v.by===me)?.v||0;
     h+=`<div class="edef law"><p class="edh">${avb(pl.by)}<b>Plaidoirie de Maître ${esc(fstn(pl.by))}</b><span class="sub">, avocat de ${esc(fstn(sp))}</span></p><p class="edt">« ${esc(pl.t).replace(/\n/g,'<br>')} »</p>${phs(pl.photos)}<div class="edv">${pl.by===me?`<span class="sub">${yes+no?`${yes} convaincu${yes>1?'s':''}, ${no} pas convaincu${no>1?'s':''}`:'Personne n’a encore voté'}</span><button class="lnk" data-ox="eplea:${esc(x.id)}:${esc(sp)}">Modifier ma plaidoirie</button>`:sp===me?'<span class="sub">Ton avocat plaide pour toi.</span>':`<button class="${mine>0?'on':''}" data-ox="edefv:${esc(x.id)}:${esc(key)}:1"${x.found?' disabled':''}>👍 Convaincant${yes?' · '+yes:''}</button><button class="${mine<0?'on':''}" data-ox="edefv:${esc(x.id)}:${esc(key)}:-1"${x.found?' disabled':''}>👎 Pas convaincu${no?' · '+no:''}</button>`}</div>${reps(x.id,key,x.found)}</div>`}
    else if(law===me&&!x.found)h+=`<div class="edcall"><p><b>Tu es l’avocat de ${esc(fstn(sp))}.</b> Plaide sa cause : si ta plaidoirie convainc, sa peine baisse d’un cran.</p><div class="bar2"><button class="btn sm" data-ox="eplea:${esc(x.id)}:${esc(sp)}">⚖️ Plaider</button><button class="lnk" data-ox="elawx:${esc(x.id)}:${esc(sp)}">Me retirer</button></div></div>`;
    else if(law&&!pl)h+=`<p class="sub" style="margin:10px 0 0">⚖️ ${esc(fstn(sp))} est défendu par Maître ${esc(fstn(law))}, qui prépare sa plaidoirie.</p>`;
    else if(!law&&!x.found&&sp!==me&&mem(me))h+=`<button class="lnk elaw" data-ox="elaw:${esc(x.id)}:${esc(sp)}">⚖️ Je deviens l’avocat de ${esc(fstn(sp))}</button>`}
   // le tribunal du hameau
   for(const sp of top){const d=DF.find(q=>q.by===sp),dv=d?DV.filter(v=>v.enq===x.id&&v.def===sp):[],dy=dv.filter(v=>v.v>0).length,dn=dv.filter(v=>v.v<0).length,acq=d&&dy+dn>=2&&dy>dn;
    const pl=(x.pleas||[]).find(q=>q.for===sp),pv=pl?DV.filter(v=>v.enq===x.id&&v.def==='plea:'+pl.by):[],att=pl&&pv.filter(v=>v.v>0).length>pv.filter(v=>v.v<0).length;
    const PV=(D.enqpeine||[]).filter(v=>v.enq===x.id&&v.sus===sp),cn=i=>PV.filter(v=>v.lvl===i).length,mine=PV.find(v=>v.by===me)?.lvl,best=PV.length?PEINES.map((_,i)=>i).sort((a,b)=>cn(b)-cn(a)||a-b)[0]:-1,fin=best<0?-1:Math.max(0,best-(att?1:0));
    h+=`<div class="trib"><p class="edh"><b>⚖️ Le tribunal du hameau</b><span class="sub"> · pour ${esc(fstn(sp))}</span></p>${acq?`<p class="trv ok">Acquitté : sa défense a convaincu le hameau 😇</p>`:`<p class="sub" style="margin:4px 0 8px">${sp===me?'Le hameau vote ta peine. Courage.':'Vote la peine. La plus votée l’emporte ; à égalité, la plus douce.'}</p><div class="pein">${PEINES.map((t,i)=>`<button class="${mine===i?'on':''}${best===i?' top':''}" data-ox="epeine:${esc(x.id)}:${esc(sp)}:${i}"${sp===me||x.found&&false?' disabled':''}><span class="pl">${i+1}</span><span>${esc(t)}</span>${cn(i)?`<b>${cn(i)}</b>`:''}</button>`).join('')}</div>${fin>=0?`<p class="trv">${x.found?'Verdict final':'Peine requise'} : <b>${esc(PEINES[fin])}</b>${att&&best>0?` <span class="sub">(un cran de moins grâce à Maître ${esc(fstn(pl.by))})</span>`:''}</p>`:''}`}</div>`}
   return h})()}
  ${(x.clues||[]).length?`<p class="sub" style="margin:12px 0 4px">Les indices</p><ul class="clues">${x.clues.map(c=>`<li><b>${esc(fstn(c.by))}</b> ${esc(c.t)}${phs(c.photos)}</li>`).join('')}</ul>`:''}
  ${x.found?'':`<div class="bar2" style="margin-top:10px"><button class="btn sm" data-ox="efound:${esc(x.id)}">🎉 Retrouvé !</button><button class="gh" data-ox="eclue:${esc(x.id)}">🔎 Ajouter un indice</button></div>`}</section>`}).join(''):'<p class="empty">Aucune enquête en cours. Tout est à sa place, pour une fois.</p>'}</div>`;hydrate(el)}
const reps=(id,key,off)=>{const L=(D.enqrep||[]).filter(r=>r.enq===id&&r.def===key).sort((a,b)=>a.at-b.at);return `${L.length?`<ul class="ereps">${L.map(r=>`<li>${avb(r.by)}<div><b>${esc(fstn(r.by))}</b> ${esc(r.t)}${r.by===me?` <button class="lnk" data-ox="erepx:${esc(r.id)}">Effacer</button>`:''}</div></li>`).join('')}</ul>`:''}${off?'':`<button class="lnk erep" data-ox="erep:${esc(id)}:${esc(key)}">💬 Répondre${L.length?'':''}</button>`}`};
const PEINES=['3 jours de corvée de vaisselle','Le pain et les croissants pour tout le hameau un week-end','Porter tous les sacs de ciment du prochain week-end chantier','Corvée de toilettes sèches pendant un week-end','5 jours de corvées','L’apéro et le repas du samedi soir pour tout le monde','Privé de la meilleure chambre pendant un mois','10 jours d’exclusion du hameau'];
const phs=L=>(L||[]).length?`<span class="ephs">${L.map(p=>`<a href="#" data-oxph="${esc(p)}"><img data-p="${esc(p)}" alt="Photo"></a>`).join('')}</span>`:'';
function enqTextForm(title,intro,label,ph,cur,btn,cb){const s=sheet(`<h2>${title}</h2>${intro?`<p class="sub">${intro}</p>`:''}<form class="oxf" id="oxEt"><label>${label}<textarea name="t" rows="4" required maxlength="600" placeholder="${esc(ph)}">${esc(cur?.t||'')}</textarea></label><label>Photos (facultatif)<input type="file" name="f" accept="image/*" multiple></label>${(cur?.photos||[]).length?`<p class="sub" style="margin:0">${cur.photos.length} photo${cur.photos.length>1?'s':''} déjà jointe${cur.photos.length>1?'s':''} : les nouvelles s’ajoutent.</p>`:''}<button class="btn">${btn}</button></form>`);
 const F=s.querySelector('#oxEt');F.onsubmit=async e=>{e.preventDefault();const t=F.t.value.trim();if(!t)return;const bt=F.querySelector('.btn');bt.disabled=true;bt.textContent='Envoi…';const ph=[];try{for(const f of [...(F.f.files||[])].slice(0,4))ph.push(await upload(f,'enquetes'))}catch(x){toast('Une photo n’a pas pu partir : '+(x.message||x))}await cb(t,ph);closeAll();rer()}}
function enqForm(){const s=sheet(`<h2>🔍 Nouvelle enquête</h2><form class="oxf" id="oxEnq"><label>Qu’est-ce qui a disparu ?<input name="title" required maxlength="80" placeholder="Les tire-fonds ont disparu"></label><label>Détails (facultatif)<textarea name="what" rows="2" placeholder="La boîte de 100, en 8 × 120"></textarea></label><label>Vu pour la dernière fois (facultatif)<input name="last" maxlength="100" placeholder="Samedi, près de la grange"></label><p class="sub" style="margin:0">Premiers suspects</p><div class="sus pick">${mems().filter(m=>!m.occ).map(m=>`<label><input type="checkbox" name="s" value="${esc(m.id)}">${avb(m.id)}<span>${esc(fstn(m.id))}</span></label>`).join('')}</div><button class="btn">Ouvrir l’enquête</button></form>`);
 s.querySelector('#oxEnq').onsubmit=async e=>{e.preventDefault();const F=e.target,t=F.title.value.trim();if(!t)return;const sus=[...F.querySelectorAll('[name=s]:checked')].map(x=>x.value);await put('enquetes',nid(),{title:t,what:F.what.value.trim(),last:F.last.value.trim(),suspects:sus,by:me,at:Date.now(),clues:[]});log('L’enquête',`🔍 ${nm(me)} ouvre une enquête : ${t}`,'/la-scep/#ensemble/enquetes');closeAll();toast('L’enquête est ouverte 🔍');rer()}}
// ---------------------------------------------------------------- 116 · journal du hameau · 102 · album des photos de groupe
const JS={n:6};
function renderJournal(){const el=H(),V=window.SCEP_VIBE;if(!V){el.innerHTML='<p class="empty">Page indisponible.</p>';return}const t=today(),wd=new Date(t+'T12:00').getDay(),cur=V.mondayOf(t),last=addD(cur,-7);
 const ds=[...(D.ch_log||[]).map(l=>l.date),...(D.vh_stays||[]).map(x=>x.from)].filter(Boolean).sort(),first=ds[0]?V.mondayOf(ds[0]):last,W=[];for(let w=last;w>=first&&W.length<JS.n;w=addD(w,-7))W.push(w);
 const G=(D.groupe||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)),f=d=>new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
 el.innerHTML=`<div class="ox"><p class="sub" style="margin:0">Chaque lundi, le hameau raconte sa semaine en trois lignes. Il parle de lui, et un peu de vous.</p>
 ${G.length?`<h3 class="oxh">📸 L’album des week-ends</h3><div class="alb">${G.map(g=>`<figure><img data-p="${esc(g.path)}" alt="Photo de groupe du ${esc(f(g.date))}"><figcaption>${esc(f(g.date))}${(g.ppl||[]).length?' · '+(g.ppl.length)+' personnes':''}</figcaption></figure>`).join('')}</div>`:''}
 <h3 class="oxh">🏡 Le journal</h3>${W.map(w=>{const L=V.diary(w),g=G.find(x=>x.date>=w&&x.date<=addD(w,6));return `<section class="card jr"><p class="lab" style="margin:0 0 6px">Semaine du ${esc(f(w))}</p><div class="dia">${L.map(x=>`<p>${esc(x)}</p>`).join('')}</div>${g?`<img data-p="${esc(g.path)}" alt="Photo de groupe" style="width:100%;border-radius:12px;margin-top:8px">`:''}</section>`}).join('')}
 ${W.length>=JS.n?'<button class="gh" data-ox="jmore">Les semaines d’avant</button>':''}</div>`;hydrate(el)}
OX.render=view=>{const f={capsule:renderCapsule,enquetes:renderEnq,journal:renderJournal,plan:renderPlan,fiches:renderFiches,calcul:renderCalc,fetes:renderFetes,chiffres:renderChiffres,benevoles:renderBenev,idees:renderIdees,mois:renderMois,bd:renderBD}[view];if(f)f();else H().innerHTML='<p class="empty">Page introuvable.</p>'};
document.addEventListener('change',e=>{const z=e.target.closest('[data-oxz]');if(z){PS.zone=z.value;PS.lvl='';PS.ver='dem';PS.cmp=false;rer()}});
document.addEventListener('input',e=>{const c=e.target.closest('[data-oxcmp]');if(c){PS.pos=+c.value;const v=c.dataset.vb.split(',').map(Number),x=v[0]+v[2]*PS.pos/100,pv=c.closest('.pv');pv.querySelector('[data-oxclip]')?.setAttribute('x',x);const l=pv.querySelector('[data-oxline]');if(l){l.setAttribute('x1',x);l.setAttribute('x2',x)}}});
document.addEventListener('click',async e=>{
 const vw=e.target.closest('[data-oxview] [data-ri]');if(vw){const doc=plans().find(p=>p.id===pid(PS.zone,PS.lvl,PS.ver));if(!doc)return;const r=doc.rooms[+vw.dataset.ri];if(r.link){PS.zone=r.link;PS.lvl='';PS.ver='dem';PS.cmp=false;rer();scrollTo(0,0);return}roomSheet(doc,+vw.dataset.ri);return}
 {const ph=e.target.closest('[data-oxph]');if(ph){e.preventDefault();const u=await signed(ph.dataset.oxph);if(u)window.open(u,'_blank');return}}
 const b=e.target.closest('[data-ox]');if(!b)return;const [a,...rest]=b.dataset.ox.split(':'),v=rest.join(':');
 const doc=()=>plans().find(p=>p.id===pid(PS.zone,PS.lvl,PS.ver));
 switch(a){
  case 'pz':PS.zone=v;PS.lvl='';PS.ver='dem';PS.cmp=false;return rer();
  case 'pv':PS.ver=v;PS.cmp=false;return rer();
  case 'pl':PS.lvl=v;return rer();
  case 'pcmp':PS.cmp=!PS.cmp;if(PS.cmp&&!PS.lvl)pickLvl(PS.zone,'dem');return rer();
  case 'pnew':return newPlanSheet();
  case 'pver':return newPlanSheet(doc());
  case 'pedit':{const d=doc();if(d)openEditor(d);return}
  case 'co':CS.o=v;calcPrefill();return rer();
  case 'cm':CS.m=+v;return rer();
  case 'cadd':return calcAdd();
  case 'cfiche':{const f=(D.fiches||[]).find(x=>x.calc===CS.o);if(f){FS.open=f.id;go('atelier','fiches')}return}
  case 'fc':FS.cat=v;return rer();
  case 'fo':FS.open=v;rer();scrollTo(0,0);return;
  case 'fnew':return ficheForm(null);
  case 'fed':return ficheForm((D.fiches||[]).find(x=>x.id===v));
  case 'fcalc':CS.o=v;calcPrefill();return go('atelier','calcul');
  case 'enew':return eventForm(null);
  case 'eed':return eventForm((D.events||[]).find(x=>x.id===v));
  case 'epast':ES.past=!ES.past;return rer();
  case 'er':{const [id,s]=v.split(':'),k=id+'|'+me,cur=(D.evrsvp||[]).find(x=>x.id===k);if(cur&&cur.s===s)await del('evrsvp',k);else await put('evrsvp',k,{ev:id,by:me,s});return rer()}
  case 'eb':{const [id,i]=v.split(':'),ev=(D.events||[]).find(x=>x.id===id);if(!ev)return;const br=JSON.parse(JSON.stringify(ev.bring||[])),it=br[+i];if(!it)return;it.who=it.who===me?'':(it.who||me);await put('events',id,{...strip(ev),bring:br});return rer()}
  case 'cp':CH.p=v;return rer();
  case 'retro':return retro();
  case 'vs':VS.sk=v;return rer();
  case 'vnew':return volForm(null);
  case 'vadd':return volForm({name:v});
  case 'vo':return volForm((D.volunteers||[]).find(x=>x.id===v));
  case 'vinv':return invite();
  case 'if':IS.f=v;return rer();
  case 'inew':return ideaForm(null);
  case 'ied':return ideaForm((D.ideas||[]).find(x=>x.id===v));
  case 'ist':{const x=(D.ideas||[]).find(y=>y.id===v);if(x)ideaStatus(x);return}
  case 'capnew':return capForm();
  case 'capdel':{if(!confirm('Retirer ce message de la capsule ? Il sera supprimé.'))return;await del('capsule',v);return rer()}
  case 'qnew':return enqForm();
  case 'edel':{if(!confirm('Supprimer cette enquête ?'))return;await del('enquetes',v);for(const x of (D.enqvote||[]).filter(y=>y.enq===v))await del('enqvote',x.id);return rer()}
  case 'evote':{const [id,p]=v.split(':'),k=id+'|'+me,cur=(D.enqvote||[]).find(x=>x.id===k);if(cur&&cur.sus===p)await del('enqvote',k);else{await put('enqvote',k,{enq:id,by:me,sus:p});window.scepBuzz&&scepBuzz(8)}return rer()}
  case 'esus':{const x=(D.enquetes||[]).find(y=>y.id===v);if(!x)return;const L=mems().filter(m=>!m.occ&&!(x.suspects||[]).includes(m.id));if(!L.length)return toast('Tout le monde est déjà suspect 😅');const s=sheet(`<h2>Un nouveau suspect</h2><div class="sus pick">${L.map(m=>`<button data-sp="${esc(m.id)}">${avb(m.id)}<span>${esc(fstn(m.id))}</span></button>`).join('')}</div>`);s.onclick=async ev=>{const b2=ev.target.closest('[data-sp]');if(!b2)return;await put('enquetes',x.id,{...strip(x),suspects:[...(x.suspects||[]),b2.dataset.sp]});closeAll();rer()};return}
  case 'eclue':{const x=(D.enquetes||[]).find(y=>y.id===v);if(!x)return;return enqTextForm('🔎 Un indice','Ce que tu as vu, entendu ou trouvé. Une photo vaut mieux qu’un long discours.','Ton indice','Il y avait une boîte ouverte dans le coffre de Tom…',null,'Ajouter l’indice',async(t,ph)=>{const x2=(D.enquetes||[]).find(y=>y.id===v)||x;await put('enquetes',x2.id,{...strip(x2),clues:[...(x2.clues||[]),{by:me,t:t.slice(0,600),at:Date.now(),photos:ph}]});log('L’enquête',`🔎 Nouvel indice de ${nm(me)} dans « ${x2.title} » : ${t.slice(0,80)}${ph.length?' 📷':''}`,'/la-scep/#ensemble/enquetes');toast('Indice ajouté 🔎')})}
  case 'edefnew':{const x=(D.enquetes||[]).find(y=>y.id===v);if(!x)return;const cur=(x.defenses||[]).find(d=>d.by===me);return enqTextForm('🛡️ Ma défense','Explique où tu étais, ce que tu as fait de l’objet, ou pourquoi c’est forcément quelqu’un d’autre. Les autres voteront.','Ma défense','Samedi je n’ai même pas ouvert la grange, demandez à Flo…',cur,cur?'Mettre à jour ma défense':'Présenter ma défense',async(t,ph)=>{const x2=(D.enquetes||[]).find(y=>y.id===v)||x,old=(x2.defenses||[]).find(d=>d.by===me);const d={by:me,t:t.slice(0,600),at:Date.now(),photos:[...(old?.photos||[]),...ph]};await put('enquetes',x2.id,{...strip(x2),defenses:[...(x2.defenses||[]).filter(y=>y.by!==me),d]});if(!old)log('L’enquête',`🛡️ ${nm(me)} se défend dans « ${x2.title} ». Convaincant ou pas ? À vous de voter.`,'/la-scep/#ensemble/enquetes');toast(old?'Défense mise à jour':'Ta défense est présentée 🛡️')})}
  case 'erep':{const id=v.slice(0,v.indexOf(':')),key=v.slice(v.indexOf(':')+1),x=(D.enquetes||[]).find(y=>y.id===id);if(!x)return;const who=key.startsWith('plea:')?'la plaidoirie de Maître '+fstn(key.slice(5)):'la défense de '+fstn(key);
   const s=sheet(`<h2>💬 Répondre</h2><p class="sub">À ${esc(who)}</p><form class="oxf" id="oxRep"><textarea name="t" rows="3" required maxlength="300" placeholder="Objection ! …"></textarea><button class="btn">Envoyer</button></form>`),F=s.querySelector('#oxRep');setTimeout(()=>F.t.focus(),250);
   F.onsubmit=async e=>{e.preventDefault();const t=F.t.value.trim();if(!t)return;const rid=nid();await put('enqrep',rid,{enq:id,def:key,by:me,t:t.slice(0,300),at:Date.now()});closeAll&&closeAll();log('L’enquête',`💬 ${nm(me)} répond à ${who} : « ${t.slice(0,80)} »`,'/la-scep/#ensemble/enquetes');rer()};return}
  case 'erepx':{const r=(D.enqrep||[]).find(y=>y.id===v);if(!r||r.by!==me)return;await del('enqrep',v);return rer()}
  case 'elaw':{const [id,sp]=v.split(':'),x=(D.enquetes||[]).find(y=>y.id===id);if(!x||sp===me)return;if((x.lawyers||{})[sp])return toast('Il a déjà un avocat');await put('enquetes',x.id,{...strip(x),lawyers:{...(x.lawyers||{}),[sp]:me}});log('L’enquête',`⚖️ ${nm(me)} devient l’avocat de ${nm(sp)} dans « ${x.title} »`,'/la-scep/#ensemble/enquetes');toast('Tu es son avocat ⚖️');return rer()}
  case 'elawx':{const [id,sp]=v.split(':'),x=(D.enquetes||[]).find(y=>y.id===id);if(!x)return;const L={...(x.lawyers||{})};if(L[sp]!==me)return;delete L[sp];await put('enquetes',x.id,{...strip(x),lawyers:L,pleas:(x.pleas||[]).filter(q=>!(q.for===sp&&q.by===me))});return rer()}
  case 'eplea':{const [id,sp]=v.split(':'),x=(D.enquetes||[]).find(y=>y.id===id);if(!x||(x.lawyers||{})[sp]!==me)return;const cur=(x.pleas||[]).find(q=>q.for===sp);return enqTextForm('⚖️ Ma plaidoirie',`Tu plaides pour ${esc(fstn(sp))}. Si les autres sont convaincus, sa peine baisse d’un cran.`,'Ma plaidoirie','Mon client n’était même pas au hameau ce samedi-là…',cur,cur?'Mettre à jour':'Plaider',async(t,ph)=>{const x2=(D.enquetes||[]).find(y=>y.id===id)||x,old=(x2.pleas||[]).find(q=>q.for===sp);await put('enquetes',x2.id,{...strip(x2),pleas:[...(x2.pleas||[]).filter(q=>q.for!==sp),{by:me,for:sp,t:t.slice(0,600),at:Date.now(),photos:[...(old?.photos||[]),...ph]}]});if(!old)log('L’enquête',`⚖️ Maître ${nm(me)} plaide pour ${nm(sp)} dans « ${x2.title} ». Convaincant ?`,'/la-scep/#ensemble/enquetes');toast('Plaidoirie présentée ⚖️')})}
  case 'epeine':{const [id,sp,l]=v.split(':'),k=id+'|'+sp+'|'+me,cur=(D.enqpeine||[]).find(x=>x.id===k),n=+l;if(sp===me)return;if(cur&&cur.lvl===n)await del('enqpeine',k);else{await put('enqpeine',k,{enq:id,sus:sp,by:me,lvl:n});window.scepBuzz&&scepBuzz(8)}return rer()}
  case 'edefv':{const id=v.slice(0,v.indexOf(':')),val=v.slice(v.lastIndexOf(':')+1),by=v.slice(v.indexOf(':')+1,v.lastIndexOf(':')),k=id+'|'+by+'|'+me,cur=(D.enqdef||[]).find(x=>x.id===k),n=+val;if(by===me||by==='plea:'+me)return;{const x=(D.enquetes||[]).find(y=>y.id===id),pl=by.startsWith('plea:')&&(x?.pleas||[]).find(q=>q.by===by.slice(5));if(pl&&pl.for===me)return}if(cur&&cur.v===n)await del('enqdef',k);else{await put('enqdef',k,{enq:id,def:by,by:me,v:n});window.scepBuzz&&scepBuzz(8)}return rer()}
  case 'efound':{const x=(D.enquetes||[]).find(y=>y.id===v);if(!x)return;const w=prompt('Où était-ce ? (facultatif)','');if(w===null)return;await put('enquetes',x.id,{...strip(x),found:true,foundBy:me,foundWhere:w.trim().slice(0,120),foundAt:Date.now()});log('L’enquête',`🎉 Affaire classée : ${nm(me)} a retrouvé ${x.title.replace(/ ont disparu| a disparu/,'').toLowerCase()}${w.trim()?' ('+w.trim()+')':''}`,'/la-scep/#ensemble/enquetes');toast('Affaire classée 🎉');return rer()}
  case 'jmore':JS.n+=8;return rer();
  case 'madd':{const n=prompt('Quel endroit ? (par exemple : la façade sud, le jardin, la grange)');if(!n||!n.trim())return;const id=nid();await put('mspots',id,{name:n.trim().slice(0,60),by:me,at:Date.now()});log('Le hameau qui change',`${nm(me)} a ajouté un endroit à photographier chaque mois : ${n.trim()}`,'/la-scep/#ensemble/mois');return rer()}
  case 'mdel':{const sp=(D.mspots||[]).find(x=>x.id===v);if(!sp||!confirm(`Retirer « ${sp.name} » ? Les photos déjà prises restent enregistrées.`))return;await del('mspots',v);return rer()}
  case 'mplay':return film(v);
  case 'bdw':BDS.w=v;rer();scrollTo(0,0);return;
  case 'iv':{const k=v+'|'+me;if((D.ideavote||[]).some(x=>x.id===k))await del('ideavote',k);else await put('ideavote',k,{idea:v,by:me});return rer()}
 }});
})();
