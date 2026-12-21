/* La Scep : mode intégré des applis (chargé tout en haut de chaque appli) */
(function(){
 window.SCEP_SHARE=function(o){var url=location.origin+'/la-scep/#open:'+encodeURIComponent(o.path||'/la-scep/')+(o.c&&o.id?'~'+o.c+'~'+o.id:''),tx=(o.text||o.title||'La Scep');
  if(navigator.share){navigator.share({title:'La Scep',text:tx,url:url}).catch(function(){});return}
  window.open('https://wa.me/?text='+encodeURIComponent(tx+'\n'+url),'_blank','noopener')};
 try{var ps=document.createElement('script');ps.src='/scep-ptr.js';ps.async=true;(document.head||document.documentElement).appendChild(ps)}catch(_){}
 var inFrame=false;try{inFrame=window.self!==window.top&&window.parent.location.origin===location.origin}catch(e){inFrame=false}
 if(!inFrame){
  try{if(/[?&]classic=1/.test(location.search))sessionStorage.setItem('scep-classic','1');if(sessionStorage.getItem('scep-classic'))return}catch(e){}
  if(/^\/(comptes|chantier|vie)-hameau\/(index\.html)?$/.test(location.pathname))location.replace('/la-scep/#open:'+encodeURIComponent(location.pathname+location.hash));
  return}
 window.SCEP_EMBED=true;
 var root=document.documentElement;root.classList.add('scep-embed');
 var app=(location.pathname.split('/')[1]||'').replace('-hameau','');
 var st=document.createElement('style');
 st.textContent='html.scep-embed body>header{display:none!important}html.scep-embed #fab{display:none!important}'+
 'html.scep-embed main.wrap,html.scep-embed #view{padding-top:12px;padding-bottom:120px}'+
 'html.scep-embed{--bg:light-dark(#F8F8F5,#242A2C);--page:light-dark(#ECEDE8,#1B2022);--ink:light-dark(#23292B,#ECEDE8);--mute:light-dark(#5E676A,#9AA3A5);--line:light-dark(#D6D8D1,#343C3E);--soft:light-dark(#E8EAE4,#2B3234);--acc:light-dark(#6B3D22,#C98A5A);--acc-ink:light-dark(#ffffff,#1B2022);--slate:light-dark(#6B3D22,#2B3234);--ok:light-dark(#4D6B33,#8FB06C);--pos:light-dark(#4D6B33,#8FB06C);--doing:light-dark(#A87508,#E3B54A);--neg:light-dark(#A9452B,#E07F62);--moss:light-dark(#4D6B33,#8FB06C);--broom:light-dark(#D9A430,#E3B54A);--stone2:light-dark(#B3B5AC,#4A5355)}'+
 'html.scep-embed body{background:var(--page);font-family:"DM Sans",system-ui,sans-serif}html.scep-embed h1,html.scep-embed h2,html.scep-embed h3,html.scep-embed .big{font-family:Fraunces,Georgia,serif!important;font-weight:600;letter-spacing:-.01em}html.scep-embed .big{font-weight:700}html.scep-embed .ug,html.scep-embed .tvs>b{text-transform:none!important;letter-spacing:0!important}'+
 'html.scep-embed #status{margin-top:8px}html.scep-embed [hidden]{display:none!important}html.scep-embed #hOff{display:none!important}'+
 'html.scep-embed .scep-ea{margin:4px 0 8px}html.scep-embed .scep-intro{display:none}html.scep-embed .scep-io .scep-intro{display:block}html.scep-embed .scep-i{display:inline-flex;align-items:center;justify-content:center;margin-left:8px;width:26px;height:26px;border-radius:13px;border:1.5px solid var(--mute,#5b6870);background:none;color:var(--mute,#5b6870);font:italic 700 14px/1 Georgia,serif;vertical-align:middle;cursor:pointer;padding:0}html.scep-embed .scep-io .scep-i{background:var(--acc);border-color:var(--acc);color:var(--acc-ink)}'+
 'html.scep-embed #view>section,html.scep-embed main>section{padding:20px 0}html.scep-embed .sh>.pri,html.scep-embed .sh .act>.pri{min-height:40px;padding:8px 14px}'+
 'html.scep-embed .scep-xw{position:sticky;top:0;height:0;z-index:30}html.scep-embed .scep-x{position:absolute;right:8px;top:8px;width:40px;height:40px;border-radius:20px;border:1px solid var(--line,#e1e6e9);background:var(--bg,#fff);color:var(--ink,#1b2226);font:400 26px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.12)}html.scep-embed dialog[open]>*:not(.scep-xw) h3:first-child,html.scep-embed dialog[open] form>h3:first-of-type,html.scep-embed dialog[open] .pad>h3:first-child{padding-right:44px}'+
 '@media(min-width:960px){html.scep-embed dialog[open]{position:fixed;inset:0 0 0 auto;margin:0;height:100vh;max-height:100vh;width:min(560px,50vw);max-width:none;border-radius:0;border:0;border-left:1px solid var(--line);box-shadow:-12px 0 40px rgba(0,0,0,.18)}html.scep-embed dialog::backdrop{background:rgba(0,0,0,.08)}html.scep-embed:has(dialog[open]) main.wrap{margin-left:16px;margin-right:auto;max-width:calc(100vw - min(560px,50vw) - 32px)}}';
 (document.head||root).appendChild(st);
 var fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap';(document.head||root).appendChild(fl);
 function post(m){m.scep=1;m.app=app;try{parent.postMessage(m,location.origin)}catch(e){}}
 var TC={};function deco(){var l=document.querySelectorAll('[data-thread]');for(var i=0;i<l.length;i++){var b=l[i],k=b.getAttribute('data-thread').split('|').slice(0,2).join('~'),n=TC[k]||0,t='💬 '+(n?n+' message'+(n>1?'s':''):'Discussion');if(b.textContent!==t)b.textContent=t}}
 document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-thread]');if(!b)return;e.preventDefault();e.stopPropagation();var p=b.getAttribute('data-thread').split('|');post({type:'thread',c:p[0],id:p[1]})},true);
 function view(){post({type:'view',view:location.hash.slice(1)})}
 addEventListener('hashchange',view);addEventListener('load',view);
 addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||!e.data.scep)return;var d=e.data;
  if(d.type==='go'){if(location.hash.slice(1)!==d.view)location.hash=d.view;else{try{dispatchEvent(new HashChangeEvent('hashchange'))}catch(_){}}}
  else if(d.type==='add'){var f=window.SCEP_ADD&&window.SCEP_ADD[d.what];if(f)try{f(d.opt||{})}catch(x){console.error(x)}}
  else if(d.type==='state'){var g=window.SCEP_STATE;post({type:'state',id:d.id,data:g?g():null})}
  else if(d.type==='fab'){var b=document.getElementById('fab');if(b)b.click()}
  else if(d.type==='tcounts'){TC=d.m||{};deco()}
  else if(d.type==='theme'){if(d.theme)root.dataset.theme=d.theme;else delete root.dataset.theme}
 });
 document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank')return;
  var u;try{u=new URL(a.getAttribute('href'),location.href)}catch(_){return}
  if(u.origin===location.origin&&u.pathname!==location.pathname){e.preventDefault();e.stopPropagation();post({type:'open',url:u.pathname+u.hash})}},true);
 var mo=false,lf=null;var sct=null;addEventListener('scroll',function(){var t=scrollY<8;if(t!==sct){sct=t;post({type:'scy',top:t})}},{passive:true});function chk(){deco();var o=!!document.querySelector('dialog[open],.hn-bd');if(o!==mo){mo=o;post({type:'modal',open:o})}
  document.querySelectorAll('dialog[open]').forEach(function(d){if(d.querySelector(':scope>.scep-xw'))return;var w=document.createElement('div');w.className='scep-xw';w.innerHTML='<button type="button" class="scep-x" aria-label="Fermer sans enregistrer" title="Fermer sans enregistrer">×</button>';w.firstChild.onclick=function(e){e.preventDefault();d.close()};d.insertBefore(w,d.firstChild)});
  var v=document.getElementById('view'),sec=v&&v.querySelector(':scope>section');if(sec&&!sec.hasAttribute('data-si')){sec.setAttribute('data-si','1');var h=sec.querySelector('h2'),p=Array.prototype.find.call(sec.children,function(x){return x.matches('p.sub')}),tx=p?(p.textContent||'').trim():'';
   if(h&&p&&tx.length>=80&&!/^\d/.test(tx)&&(h.compareDocumentPosition(p)&4)){p.classList.add('scep-intro');var b=document.createElement('button');b.type='button';b.className='scep-i';b.textContent='i';b.title='Explications';b.setAttribute('aria-label','Afficher les explications');b.setAttribute('aria-expanded','false');b.onclick=function(e){e.preventDefault();e.stopPropagation();var o=sec.classList.toggle('scep-io');b.setAttribute('aria-expanded',String(o))};h.appendChild(b)}}
  var ems=v?v.querySelectorAll('p.empty:not([data-ea])'):[],dn=false;Array.prototype.forEach.call(ems,function(em){em.setAttribute('data-ea','1');var ns=em.nextElementSibling;if(ns&&ns.tagName==='BUTTON')return;if(dn||!/^(Aucun|Rien|Pas encore|La liste est vide|Le carnet est vide)/.test((em.textContent||'').trim()))return;
   var isAdd=function(b){return /^\+\s/.test((b.textContent||'').trim())},sc=em.closest('section'),ab=(sc&&Array.prototype.find.call(sc.querySelectorAll('button'),isAdd))||Array.prototype.find.call(v.querySelectorAll('.sh button,.filters button'),isAdd),fb=document.getElementById('fab'),fl=fb&&!fb.hidden?(fb.textContent||'').trim():'';
   var lab=ab?(ab.textContent||'').trim():(/^\+ ./.test(fl)?fl:'');if(!lab)return;dn=true;var nb=document.createElement('button');nb.type='button';nb.className='pri scep-ea';nb.textContent=lab;nb.onclick=function(e){e.preventDefault();e.stopPropagation();if(ab)ab.click();else if(fb)fb.click()};em.insertAdjacentElement('afterend',nb)});
  var f=document.getElementById('fab'),l=f&&!f.hidden?(f.textContent||'').trim():'';if(!/^\+ ./.test(l))l='';var k=l+'|'+location.hash;if(k!==lf){lf=k;post({type:'fab',label:l,view:location.hash.slice(1)})}}
 new MutationObserver(chk).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['open','hidden']});addEventListener('hashchange',function(){setTimeout(chk,50)});
 post({type:'hello'});
})();
// ---- Petits détails d'interface communs aux trois applis (appui long, glisser, brouillons, claviers, mouvements doux, soir sombre)
(function(){var R=document.documentElement;if(!R.classList.contains('scep-embed'))return;var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 function night(){var h=new Date().getHours(),off=false;try{off=localStorage.getItem('scep-night')==='0'}catch(e){}R.style.colorScheme=(h>=21||h<7)&&!off?'dark':''}night();setInterval(night,300000);addEventListener('storage',function(e){if(e.key==='scep-night')night()});
 var st=document.createElement('style');st.textContent='@keyframes scepUp{from{transform:translateY(28px);opacity:0}to{transform:none;opacity:1}}html.scep-embed dialog[open]{animation:scepUp .24s cubic-bezier(.2,.9,.3,1.12)}.num,.amt,td:last-child{font-variant-numeric:tabular-nums}'+
  '@keyframes scepPop{0%{transform:scale(1)}45%{transform:scale(1.25)}100%{transform:scale(1)}}.scep-pop>span:first-child,.scep-pop{animation:scepPop .3s ease-out}@keyframes scepNew{0%{background:color-mix(in srgb,var(--acc) 18%,transparent)}100%{background:transparent}}'+
  '.scep-lp{position:fixed;z-index:9999;background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 12px 36px rgba(0,0,0,.28);padding:6px;min-width:210px;animation:scepUp .16s ease-out}.scep-lp b{display:block;font-size:13px;color:var(--mute);padding:6px 12px 4px;font-weight:500;max-width:260px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.scep-lp button{display:block;width:100%;text-align:left;border:0;background:none;padding:12px;border-radius:10px;font:inherit;font-size:15.5px;color:var(--ink);cursor:pointer}.scep-lp button:hover,.scep-lp button:focus{background:var(--soft)}.scep-lp .dz{color:var(--neg)}.scep-lpv{position:fixed;inset:0;z-index:9998}'+
  '.scep-draft{display:flex;gap:6px 10px;align-items:center;flex-wrap:wrap;background:var(--soft);border-radius:12px;padding:10px 12px;font-size:14px;margin:0 0 12px}.scep-draft span{flex:1;min-width:160px}.scep-draft button{border:0;background:none;color:var(--acc);font:inherit;font-weight:600;padding:6px 4px;min-height:36px;cursor:pointer}'+
  '.scep-sw{position:relative;touch-action:pan-y}.scep-swbg{position:absolute;inset:0;display:flex;align-items:center;padding-left:16px;font-weight:600;font-size:14px;color:#fff;background:var(--ok);border-radius:inherit;z-index:0}'+
  '@media(prefers-reduced-motion:reduce){html.scep-embed dialog[open],.scep-pop,.scep-pop>span:first-child,.scep-lp{animation:none}}';(document.head||R).appendChild(st);
 window.scepBuzz=function(ms){try{navigator.vibrate&&navigator.vibrate(ms||10)}catch(e){}};
 // coche : vibration et petite animation sur la case touchée
 var popK=null;document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('[data-a="ck"],[data-a="cyc"]');if(!c)return;scepBuzz(c.dataset.a==='ck'?10:14);popK=[c.dataset.a,c.dataset.id||'',c.dataset.i||''];setTimeout(function(){popK=null},2500)},true);
 // lignes qui glissent à leur nouvelle place après un changement (FLIP)
 var top0=function(e){return !e.parentElement||!e.parentElement.closest('[data-id]')};
 var snap=null,snapT=0;function take(){var els=document.querySelectorAll('[data-id]');if(els.length>500)return null;var m=new Map();for(var i=0;i<els.length;i++){var e=els[i];if(top0(e)&&!m.has(e.dataset.id)&&e.offsetParent)m.set(e.dataset.id,e.getBoundingClientRect().top)}return m}
 document.addEventListener('pointerdown',function(e){if(e.target.closest&&e.target.closest('dialog,.scep-lp'))return;snap=take();snapT=Date.now()},true);
 var mo=new MutationObserver(function(){if(popK){var q='[data-a="'+popK[0]+'"][data-id="'+CSS.escape(popK[1])+'"]'+(popK[2]?'[data-i="'+popK[2]+'"]':'');var el=document.querySelector(q);if(el&&!el.classList.contains('scep-pop')){el.classList.add('scep-pop');popK=null}}
  if(!snap||Date.now()-snapT>5000||reduce)return;var s=snap;requestAnimationFrame(function(){if(snap!==s)return;snap=null;var els=document.querySelectorAll('[data-id]'),seen={};for(var i=0;i<els.length;i++){var e=els[i];if(!top0(e)||seen[e.dataset.id]||!e.offsetParent)continue;seen[e.dataset.id]=1;var o=s.get(e.dataset.id);if(o==null)continue;var d=o-e.getBoundingClientRect().top;if(Math.abs(d)>3&&Math.abs(d)<700&&e.animate)e.animate([{transform:'translateY('+d+'px)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.3,1)'})}})});
 function obs(){if(document.body)mo.observe(document.body,{childList:true,subtree:true});else setTimeout(obs,50)}obs();
 // appui long : menu d'actions fourni par l'appli (window.SCEP_LP(el) -> [[libellé, fonction, danger?], ...])
 var lpT=null,lpX=0,lpY=0,lpEl=null,lpDone=false;function lpClose(){var m=document.querySelector('.scep-lp'),v=document.querySelector('.scep-lpv');m&&m.remove();v&&v.remove()}
 document.addEventListener('pointerdown',function(e){if(!window.SCEP_LP||!window.SCEP_LP_SEL||e.button>0)return;var el=e.target.closest&&e.target.closest(window.SCEP_LP_SEL);if(!el||e.target.closest('input,textarea,select'))return;lpEl=el;lpX=e.clientX;lpY=e.clientY;lpDone=false;clearTimeout(lpT);lpT=setTimeout(function(){var it=window.SCEP_LP(el);if(!it||!it.length)return;lpDone=true;scepBuzz(18);lpClose();
   var v=document.createElement('div');v.className='scep-lpv';v.onclick=lpClose;var m=document.createElement('div');m.className='scep-lp';m.setAttribute('role','menu');var t=(el.querySelector('b')||el).textContent||'';m.innerHTML='<b>'+t.trim().slice(0,60).replace(/</g,'&lt;')+'</b>';it.forEach(function(x){var b=document.createElement('button');b.type='button';b.setAttribute('role','menuitem');b.textContent=x[0];if(x[2])b.className='dz';b.onclick=function(){lpClose();x[1]()};m.appendChild(b)});document.body.appendChild(v);document.body.appendChild(m);
   var r=m.getBoundingClientRect(),x=Math.min(lpX,innerWidth-r.width-8),y=lpY+10;if(y+r.height>innerHeight-8)y=Math.max(8,lpY-r.height-10);m.style.left=Math.max(8,x)+'px';m.style.top=y+'px';m.querySelector('button').focus()},520)},true);
 ['pointerup','pointercancel'].forEach(function(t){document.addEventListener(t,function(){clearTimeout(lpT)},true)});document.addEventListener('pointermove',function(e){if(lpT&&(Math.abs(e.clientX-lpX)>8||Math.abs(e.clientY-lpY)>8))clearTimeout(lpT)},true);
 document.addEventListener('click',function(e){if(lpDone){lpDone=false;e.preventDefault();e.stopPropagation()}},true);document.addEventListener('contextmenu',function(e){if(window.SCEP_LP_SEL&&e.target.closest&&e.target.closest(window.SCEP_LP_SEL))e.preventDefault()},true);
 document.addEventListener('keydown',function(e){if(e.key==='Escape')lpClose()});
 // glisser une ligne vers la droite (window.SCEP_SW_SEL, window.SCEP_SW(el) -> libellé ou '' ; window.SCEP_SWGO(el))
 var sw=null;document.addEventListener('pointerdown',function(e){if(!window.SCEP_SW_SEL||e.pointerType==='mouse')return;var el=e.target.closest&&e.target.closest(window.SCEP_SW_SEL);if(!el||e.target.closest('input,textarea,select,.cki'))return;var lab=window.SCEP_SW(el);if(!lab)return;sw={el:el,x:e.clientX,y:e.clientY,dx:0,on:false,lab:lab}},true);
 document.addEventListener('pointermove',function(e){if(!sw)return;var dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(!sw.on){if(Math.abs(dy)>12){sw=null;return}if(dx>14&&dx>Math.abs(dy)*1.5){sw.on=true;clearTimeout(lpT);var bg=document.createElement('span');bg.className='scep-swbg';bg.textContent='→ '+sw.lab;sw.el.classList.add('scep-sw');sw.el.prepend(bg);sw.bg=bg;Array.prototype.forEach.call(sw.el.children,function(c){if(c!==bg){c.style.position='relative';c.style.zIndex=1}});sw.el.style.background=getComputedStyle(sw.el).backgroundColor}else return}
  sw.dx=Math.max(0,Math.min(dx,140));Array.prototype.forEach.call(sw.el.children,function(c){if(c!==sw.bg)c.style.transform='translateX('+sw.dx+'px)'});sw.bg.style.opacity=Math.min(1,sw.dx/90)},true);
 function swEnd(){if(!sw)return;var s=sw;sw=null;if(!s.on)return;lpDone=true;setTimeout(function(){lpDone=false},400);var go=s.dx>90;Array.prototype.forEach.call(s.el.children,function(c){if(c!==s.bg){c.style.transition='transform .2s';c.style.transform=''}});setTimeout(function(){s.bg&&s.bg.remove();s.el.classList.remove('scep-sw');s.el.style.background='';Array.prototype.forEach.call(s.el.children,function(c){c.style.transition='';c.style.position='';c.style.zIndex=''})},220);if(go){scepBuzz(14);window.SCEP_SWGO(s.el)}}
 document.addEventListener('pointerup',swEnd,true);document.addEventListener('pointercancel',function(){if(sw&&sw.on){sw.dx=0}swEnd()},true);
 // claviers adaptés
 document.addEventListener('focusin',function(e){var t=e.target;if(!t||!/^(INPUT|TEXTAREA)$/.test(t.tagName)||t.dataset.kb)return;t.dataset.kb=1;var lb=((t.closest('label')||{}).textContent||'')+' '+(t.name||'')+' '+(t.id||'')+' '+(t.placeholder||'')+' '+(t.getAttribute('aria-label')||'');
  if(t.tagName==='TEXTAREA'||t.type==='text'||t.type==='search'){if(!t.hasAttribute('autocapitalize')&&!/mail|lien|url|code/i.test(lb))t.setAttribute('autocapitalize','sentences')}
  if(t.type==='text'&&!t.hasAttribute('inputmode')){if(/montant|prix|€|amount|somme|co[uû]t/i.test(lb))t.setAttribute('inputmode','decimal');else if(/t[ée]l[ée]phone|phone/i.test(lb))t.setAttribute('inputmode','tel');else if(/e-?mail/i.test(lb))t.setAttribute('inputmode','email')}},true);
 // brouillons : les formulaires de création gardent ce qu'on a tapé
 var DK=function(d){return 'scep-draft:'+location.pathname+':'+(d.id||'dlg')+':'+((d.querySelector('h2,h3')||{}).textContent||'').trim().slice(0,30)};
 var fields=function(d){return Array.prototype.filter.call(d.querySelectorAll('input,textarea,select'),function(x){return x.type!=='file'&&x.type!=='hidden'&&x.type!=='button'&&x.type!=='submit'})};
 var val=function(x){return x.type==='checkbox'||x.type==='radio'?(x.checked?'1':''):x.value};
 var dState=new WeakMap();
 function onOpen(d){setTimeout(function(){var f=fields(d),tx=f.filter(function(x){return x.tagName==='TEXTAREA'||x.type==='text'});if(!tx.length)return;var fresh=tx.every(function(x){return !x.value});var init=f.map(val).join('\u0001');dState.set(d,{fresh:fresh,init:init,key:DK(d)});if(!fresh)return;var raw=null;try{raw=JSON.parse(localStorage.getItem(DK(d))||'null')}catch(e){}if(!raw||Date.now()-raw.t>3*864e5||raw.v.length!==f.length)return;
  var old=d.querySelector('.scep-draft');old&&old.remove();var bx=document.createElement('div');bx.className='scep-draft';bx.innerHTML='<span>Tu avais commencé à remplir ce formulaire.</span><button type="button" data-k="y">Reprendre</button><button type="button" data-k="n">Effacer</button>';var host=(f[0].closest('form')||d);host.insertBefore(bx,host.firstChild);
  bx.onclick=function(e){var k=e.target.dataset&&e.target.dataset.k;if(!k)return;if(k==='y'){var g=fields(d);raw.v.forEach(function(v,i){var x=g[i];if(!x)return;if(x.type==='checkbox'||x.type==='radio')x.checked=!!v;else x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}));x.dispatchEvent(new Event('change',{bubbles:true}))})}try{localStorage.removeItem(DK(d))}catch(e){}bx.remove()}},60)}
 new MutationObserver(function(ms){ms.forEach(function(m){var d=m.target;if(d.tagName==='DIALOG'&&d.open&&m.attributeName==='open')onOpen(d)})}).observe(R,{subtree:true,attributes:true,attributeFilter:['open']});
 document.addEventListener('input',function(e){var d=e.target.closest&&e.target.closest('dialog');if(!d)return;var s=dState.get(d);if(!s||!s.fresh)return;var v=fields(d).map(val);if(v.join('\u0001')===s.init)return;try{localStorage.setItem(s.key,JSON.stringify({t:Date.now(),v:v}))}catch(_){}},true);
 document.addEventListener('submit',function(e){var d=e.target.closest&&e.target.closest('dialog');if(!d)return;var s=dState.get(d);if(s){try{localStorage.removeItem(s.key)}catch(_){}s.fresh=false}},true);
})();
// ---- Fenêtre ouverte : le fond ne bouge plus, et le clavier ne cache plus ce qu'on écrit
(function(){var R=document.documentElement;if(!R.classList.contains('scep-embed'))return;
 var st=document.createElement('style');st.textContent='html.scep-lock,html.scep-lock body{overflow:hidden!important;overscroll-behavior:none!important}html.scep-embed dialog{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}html.scep-embed dialog.scep-kb{margin:6px auto auto!important;top:0!important;inset-block-start:0!important}';(document.head||R).appendChild(st);
 var PV=null,FR=null;try{PV=window.parent.visualViewport;FR=window.frameElement}catch(e){}
 var sy=0;function lock(on){if(on&&!R.classList.contains('scep-lock')){sy=window.scrollY;R.classList.add('scep-lock')}else if(!on&&R.classList.contains('scep-lock')){R.classList.remove('scep-lock');window.scrollTo(0,sy)}}
 function fit(){var d=document.querySelector('dialog[open]');lock(!!d);if(!d)return;var avail=innerHeight;try{if(PV&&FR){var top=FR.getBoundingClientRect().top;avail=Math.min(innerHeight,PV.height+PV.offsetTop-top)}else if(window.visualViewport)avail=visualViewport.height}catch(e){}
  var kb=avail<innerHeight-120;d.classList.toggle('scep-kb',kb);if(kb){d.style.maxHeight=Math.max(200,avail-12)+'px';if(getComputedStyle(d).height===innerHeight+'px'||d.id==='tv')d.style.height=Math.max(200,avail-12)+'px'}else{d.style.maxHeight='';d.style.height=''}}
 function showFocus(){var a=document.activeElement,d=document.querySelector('dialog[open]');if(a&&d&&d.contains(a)&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){try{a.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){a.scrollIntoView()}}}
 new MutationObserver(function(){setTimeout(fit,0)}).observe(R,{subtree:true,attributes:true,attributeFilter:['open']});
 try{(PV||window.visualViewport).addEventListener('resize',function(){fit();setTimeout(showFocus,60)})}catch(e){}
 addEventListener('resize',function(){fit();setTimeout(showFocus,60)});
 document.addEventListener('focusin',function(e){if(e.target.closest&&e.target.closest('dialog'))setTimeout(function(){fit();showFocus()},320)},true);
 document.addEventListener('close',function(){setTimeout(fit,0)},true);
})();
// ---- Lot UX : bouton + discret au défilement, marge en bas, « Nouveau » qui s'efface, bouton Enregistrer toujours visible, retour au même endroit
(function(){
 if(window.parent===window)return;var P;try{P=window.parent;void P.document}catch(e){return}
 var R=document.documentElement;R.classList.add('scep-emb');
 var st=document.createElement('style');st.textContent='html.scep-emb body{padding-bottom:96px}'+
  'dialog form>.btns:last-child,dialog form>.foot:last-child{position:sticky;bottom:-20px;margin:0 -20px -20px;padding:12px 20px calc(12px + env(safe-area-inset-bottom));background:var(--bg);border-top:1px solid var(--line);z-index:3}';
 (document.head||R).appendChild(st);
 // 1 · le bouton + se fait petit quand on descend
 var ly=0,sr=0;addEventListener('scroll',function(){if(!sr){sr=1;requestAnimationFrame(function(){sr=0;try{P.SCEP_SCR&&P.SCEP_SCR(scrollY)}catch(e){}})}},{passive:true});addEventListener('scroll',function(){var y=scrollY;if(Math.abs(y-ly)<12)return;try{P.SCEP_FAB&&P.SCEP_FAB(y>ly&&y>80)}catch(e){}ly=y},{passive:true});
 // 6 · « Nouveau » : seulement depuis ta dernière visite, et il s'efface une minute après avoir été vu
 var K='scep-nw',S;try{S=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){S={}}
 window.SCEP_NEW=function(id,at){var seen=0;try{seen=P.SCEP_VIBE&&P.SCEP_VIBE.seen()||0}catch(e){}at=typeof at==='number'?at:Date.parse(at)||0;if(!seen||!at||at<=seen||at<Date.now()-14*864e5||!id)return false;var now=Date.now();if(S[id]&&now-S[id]>60000)return false;if(!S[id]){S[id]=now;try{var ks=Object.keys(S);if(ks.length>400)ks.sort(function(a,b){return S[a]-S[b]}).slice(0,200).forEach(function(k){delete S[k]});localStorage.setItem(K,JSON.stringify(S))}catch(e){}}return true};
 // 32 · après une fenêtre, on revient exactement là où on était
 var saved=null;new MutationObserver(function(ms){ms.forEach(function(m){var d=m.target;if(d.tagName!=='DIALOG')return;if(d.open){if(saved==null)saved=scrollY}else if(saved!=null){var y=saved;saved=null;var back=function(){if(Math.abs(scrollY-y)>4)scrollTo(0,y)};requestAnimationFrame(back);setTimeout(back,120);setTimeout(back,450)}})}).observe(R,{subtree:true,attributes:true,attributeFilter:['open']});
})();

// ---- Lot « grosse appli » : hiérarchie des boutons, chiffres alignés, statuts unifiés, illustrations, bouton + contextuel
window.SCEP_ILL=[
// la maison aux lauzes
'<svg viewBox="0 0 160 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 86h132"/><path d="M34 86V48l34-26 34 26v38"/><path d="M26 54 68 20l42 34"/><path d="M40 46h56M46 40h44M52 34h32"/><rect x="58" y="62" width="18" height="24" rx="2"/><rect x="84" y="56" width="12" height="12" rx="1.5"/><path d="M90 56v12M84 62h12"/><path d="M110 86V70q8-14 16 0v16"/><circle cx="128" cy="30" r="7"/><path d="M128 16v4M128 40v4M114 30h4M138 30h4"/></svg>',
// la brouette
'<svg viewBox="0 0 160 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 86h140"/><path d="M30 44h70l-12 24H44z"/><path d="M100 44l26-14h12"/><circle cx="60" cy="76" r="9"/><path d="M60 68l-6-24M66 68l22-0"/><path d="M42 40q10-14 22-4 12-12 24 2"/><path d="M118 86V58M112 64l6-6 6 6"/></svg>',
// le châtaignier
'<svg viewBox="0 0 160 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 86h140"/><path d="M80 86V56M80 66l-12-8M80 62l12-10"/><path d="M50 50q-14-22 10-30 6-14 22-8 18-8 26 8 20 4 12 26-6 14-24 10-10 8-24 2-16 6-22-8z"/><path d="M118 80q4-8 10 0M124 74v-4"/><circle cx="40" cy="80" r="3"/><circle cx="48" cy="82" r="2"/></svg>',
// la tasse et le carnet
'<svg viewBox="0 0 160 96" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 86h140"/><rect x="34" y="40" width="52" height="46" rx="4"/><path d="M42 52h36M42 62h30M42 72h22"/><path d="M98 58h28v18a10 10 0 0 1-10 10h-8a10 10 0 0 1-10-10z"/><path d="M126 62h4a6 6 0 0 1 0 12h-4"/><path d="M106 50q-4-6 0-12M116 50q-4-6 0-12"/></svg>'];

(function(){
 var inEmb=window.parent!==window;
 var st=document.createElement('style');st.textContent=
  (inEmb?'html.scep-emb :is(.sh,.act,.filters,.chh,.mat,.wk,.dh,ul,ol) .pri:not(.scep-ea):not(.mdates),html.scep-emb .sh .pri{background:color-mix(in srgb,var(--acc) 15%,var(--card));color:var(--ink);border-color:color-mix(in srgb,var(--acc) 38%,transparent)}html.scep-emb .scep-hadd{display:none!important}':'')+
  ':root{--card:var(--bg)}'+
  '.num,.amt,td.r,.big,.big2,.big3{font-variant-numeric:tabular-nums}'+
  '.pill,.tag.open,.tag.taken,.tag.fixed{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;font-size:12.5px;font-weight:600;letter-spacing:.01em;background:var(--soft);color:var(--ink)}.pill::before,.tag.open::before,.tag.taken::before,.tag.fixed::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--mute);flex:none}'+
  '.pill.doing,.tag.taken{background:color-mix(in srgb,#E3B54A 24%,var(--card))!important;color:var(--ink)!important}.pill.doing::before,.tag.taken::before{background:#D9A32E}'+
  '.pill.done,.tag.fixed{background:color-mix(in srgb,var(--ok) 20%,var(--card))!important;color:var(--ink)!important}.pill.done::before,.tag.fixed::before{background:var(--ok)}'+
  '.tag.open{background:color-mix(in srgb,var(--neg,#C0392B) 14%,var(--card))!important;color:var(--ink)!important}.tag.open::before{background:var(--neg,#C0392B)}'+
  '.scep-ill{display:block;width:150px;max-width:50%;margin:14px auto 2px;color:color-mix(in srgb,var(--mute) 70%,transparent)}.scep-ill svg{width:100%;height:auto;display:block}p.empty{text-align:center}';
 (document.head||document.documentElement).appendChild(st);
 var h=function(t){var x=0;for(var i=0;i<t.length;i++)x=(x*31+t.charCodeAt(i))>>>0;return x};
 var deco=function(){
  document.querySelectorAll('p.empty:not([data-ill])').forEach(function(p){p.setAttribute('data-ill','1');var pv=p.previousElementSibling;if(pv&&pv.classList&&pv.classList.contains('scep-ill'))return;var d=document.createElement('div');d.className='scep-ill';d.setAttribute('aria-hidden','true');d.innerHTML=window.SCEP_ILL[h(p.textContent||'')%window.SCEP_ILL.length];p.before(d)});
  if(inEmb){var f=document.getElementById('fab'),lab=f&&!f.hidden?(f.textContent||'').trim().replace(/^[+＋]\s*/,''):'';document.querySelectorAll('.scep-hadd').forEach(function(b){if(!lab||(b.textContent||'').trim().replace(/^[+＋]\s*/,'')!==lab)b.classList.remove('scep-hadd')});
   if(lab){var b=Array.prototype.find.call(document.querySelectorAll('.sh button,.sh label'),function(x){return (x.textContent||'').trim().replace(/^[+＋]\s*/,'')===lab});if(b)b.classList.add('scep-hadd')}}};
 var q=0;new MutationObserver(function(){if(q)return;q=1;requestAnimationFrame(function(){q=0;deco()})}).observe(document.documentElement,{childList:true,subtree:true,characterData:true});
 setTimeout(deco,300);
})();

(function(){if(window.parent===window)return;var P;try{P=window.parent;void P.document}catch(e){return}
 (function(){var t=null,x0=0,y0=0,fired=0;function stop(){if(t){clearTimeout(t);t=null}}document.addEventListener('pointerdown',function(e){var a=e.target.closest&&e.target.closest('[data-pid]');stop();fired=0;if(!a||!P.SCEP_PROFILE)return;x0=e.clientX;y0=e.clientY;t=setTimeout(function(){t=null;fired=Date.now();try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}P.SCEP_PROFILE(a.getAttribute('data-pid'));},520)},true);document.addEventListener('pointermove',function(e){if(t&&Math.hypot(e.clientX-x0,e.clientY-y0)>10)stop()},true);['pointerup','pointercancel','scroll'].forEach(function(n){document.addEventListener(n,stop,true)});document.addEventListener('click',function(e){if(fired&&Date.now()-fired<1500){fired=0;e.preventDefault();e.stopPropagation()}},true);document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('[data-pid]'))e.preventDefault()},true)})();
 try{P.SCEP_AVCSS&&P.SCEP_AVCSS(document)}catch(e){}
 var st=document.createElement('style');st.textContent='[data-pid]{cursor:pointer;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}';(document.head||document.documentElement).appendChild(st)})();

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
// ===== Schiste & genêt : couleurs, typo et sensation dans les pages
(function(){
 var st=document.createElement('style');st.textContent=
 'html:root:root{--bg:light-dark(#FFFFFF,#1A221E);--card:var(--bg);--page:light-dark(#EEF0EA,#101513);--ink:light-dark(#18201C,#EEF0EA);--mute:light-dark(#5C6660,#9AA49E);--line:light-dark(#DCE0D8,#26302B);--soft:light-dark(#E9ECE5,#222B27);--acc:light-dark(#234A37,#F2C230);--acc-ink:light-dark(#FFFFFF,#18201C);--slate:light-dark(#234A37,#222B27);--ok:light-dark(#2E6A4A,#7FB08F);--pos:light-dark(#2E6A4A,#7FB08F);--doing:light-dark(#B58A0E,#F2C230);--neg:light-dark(#C2472A,#E4785E);--moss:light-dark(#234A37,#7FB08F);--broom:#F2C230;--stone2:light-dark(#C3C8BF,#3A4540)}'+
 'body{font-family:"DM Sans",system-ui,sans-serif!important;-webkit-font-smoothing:antialiased}'+
 'h1,h2,h3,.lab{font-family:Fraunces,Georgia,serif;letter-spacing:-.015em}'+
 'h2{font-weight:600}'+
 'button,.pri,.ghost,label.ghost,.chip,.fc{-webkit-tap-highlight-color:transparent}'+
 'button:not(:disabled),.pri,.ghost{transition:transform .22s cubic-bezier(.2,1.5,.4,1),background-color .2s,color .2s,box-shadow .2s,border-color .2s}'+
 'button:not(:disabled):active,label.ghost:active{transform:scale(.96)}'+
 '.pri{border-radius:14px}.ghost{border-radius:12px}'+
 'dialog[open]{animation:dlgin .42s cubic-bezier(.2,1.12,.35,1)}@keyframes dlgin{from{opacity:0;transform:translateY(24px) scale(.97)}}'+
 'dialog::backdrop{background:rgba(10,14,12,.5);animation:bdin .25s ease-out}@keyframes bdin{from{opacity:0}}'+
 'html,body{background:var(--page)!important} #view>section:not(.foot):not(.filters){background:var(--bg);border:0!important;border-radius:22px;padding:18px 16px;margin:12px 0;box-shadow:light-dark(0 1px 2px rgba(16,21,19,.05),none),light-dark(0 10px 28px rgba(16,21,19,.05),none)} #view>section.filters{border:0!important;padding:10px 0 2px} #view>section.foot{border:0!important;padding:8px 0 20px} #view>section:first-child{margin-top:14px} h2{font-size:22px;line-height:1.2} h3{font-weight:600} .bar1,.tvbar{height:8px!important;border-radius:4px!important} .bar1 i,.tvbar i{background:var(--acc)!important;border-radius:4px} .sum .big,.big{font-family:Fraunces,Georgia,serif;font-weight:600;letter-spacing:-.02em} .pri{border-radius:999px!important;background:var(--acc)!important;color:var(--acc-ink)!important;border:0!important;font-weight:700;padding-inline:18px} .ghost{border-radius:999px!important;background:var(--soft)!important;border:0!important} .chip,.chipb{border-radius:999px!important} ul.exp>li,.rows>li{border-color:var(--line)} .tantl{background:transparent!important;border:0!important;border-radius:0!important} .tantl .tr3{padding:12px 0}'+
 '@media (prefers-reduced-motion:reduce){dialog[open],dialog::backdrop{animation:none}button:active{transform:none!important}}';
 (document.head||document.documentElement).appendChild(st);
})();
