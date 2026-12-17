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
 'html.scep-embed body{background:var(--page);font-family:"Fira Sans",system-ui,sans-serif}html.scep-embed h1,html.scep-embed h2,html.scep-embed h3,html.scep-embed .big{font-family:Bitter,Georgia,serif!important;font-weight:600;letter-spacing:-.01em}html.scep-embed .big{font-weight:700}html.scep-embed .ug,html.scep-embed .tvs>b{text-transform:none!important;letter-spacing:0!important}'+
 'html.scep-embed #status{margin-top:8px}html.scep-embed [hidden]{display:none!important}html.scep-embed #hOff{display:none!important}'+
 'html.scep-embed .scep-ea{margin:4px 0 8px}html.scep-embed .scep-intro{display:none}html.scep-embed .scep-io .scep-intro{display:block}html.scep-embed .scep-i{display:inline-flex;align-items:center;justify-content:center;margin-left:8px;width:26px;height:26px;border-radius:13px;border:1.5px solid var(--mute,#5b6870);background:none;color:var(--mute,#5b6870);font:italic 700 14px/1 Georgia,serif;vertical-align:middle;cursor:pointer;padding:0}html.scep-embed .scep-io .scep-i{background:var(--acc);border-color:var(--acc);color:var(--acc-ink)}'+
 'html.scep-embed #view>section,html.scep-embed main>section{padding:20px 0}html.scep-embed .sh>.pri,html.scep-embed .sh .act>.pri{min-height:40px;padding:8px 14px}'+
 'html.scep-embed .scep-xw{position:sticky;top:0;height:0;z-index:30}html.scep-embed .scep-x{position:absolute;right:8px;top:8px;width:40px;height:40px;border-radius:20px;border:1px solid var(--line,#e1e6e9);background:var(--bg,#fff);color:var(--ink,#1b2226);font:400 26px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.12)}html.scep-embed dialog[open]>*:not(.scep-xw) h3:first-child,html.scep-embed dialog[open] form>h3:first-of-type,html.scep-embed dialog[open] .pad>h3:first-child{padding-right:44px}'+
 '@media(min-width:960px){html.scep-embed dialog[open]{position:fixed;inset:0 0 0 auto;margin:0;height:100vh;max-height:100vh;width:min(560px,50vw);max-width:none;border-radius:0;border:0;border-left:1px solid var(--line);box-shadow:-12px 0 40px rgba(0,0,0,.18)}html.scep-embed dialog::backdrop{background:rgba(0,0,0,.08)}html.scep-embed:has(dialog[open]) main.wrap{margin-left:16px;margin-right:auto;max-width:calc(100vw - min(560px,50vw) - 32px)}}';
 (document.head||root).appendChild(st);
 var fl=document.createElement('link');fl.rel='stylesheet';fl.href='https://fonts.googleapis.com/css2?family=Bitter:wght@500;600;700&family=Fira+Sans:wght@400;500;600&display=swap';(document.head||root).appendChild(fl);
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
 var mo=false,lf=null;function chk(){deco();var o=!!document.querySelector('dialog[open],.hn-bd');if(o!==mo){mo=o;post({type:'modal',open:o})}
  document.querySelectorAll('dialog[open]').forEach(function(d){if(d.querySelector(':scope>.scep-xw'))return;var w=document.createElement('div');w.className='scep-xw';w.innerHTML='<button type="button" class="scep-x" aria-label="Fermer sans enregistrer" title="Fermer sans enregistrer">×</button>';w.firstChild.onclick=function(e){e.preventDefault();d.close()};d.insertBefore(w,d.firstChild)});
  var v=document.getElementById('view'),sec=v&&v.querySelector(':scope>section');if(sec&&!sec.hasAttribute('data-si')){sec.setAttribute('data-si','1');var h=sec.querySelector('h2'),p=Array.prototype.find.call(sec.children,function(x){return x.matches('p.sub')}),tx=p?(p.textContent||'').trim():'';
   if(h&&p&&tx.length>=80&&!/^\d/.test(tx)&&(h.compareDocumentPosition(p)&4)){p.classList.add('scep-intro');var b=document.createElement('button');b.type='button';b.className='scep-i';b.textContent='i';b.title='Explications';b.setAttribute('aria-label','Afficher les explications');b.setAttribute('aria-expanded','false');b.onclick=function(e){e.preventDefault();e.stopPropagation();var o=sec.classList.toggle('scep-io');b.setAttribute('aria-expanded',String(o))};h.appendChild(b)}}
  var ems=v?v.querySelectorAll('p.empty:not([data-ea])'):[],dn=false;Array.prototype.forEach.call(ems,function(em){em.setAttribute('data-ea','1');if(dn||!/^(Aucun|Rien|Pas encore|La liste est vide|Le carnet est vide)/.test((em.textContent||'').trim()))return;
   var isAdd=function(b){return /^\+\s/.test((b.textContent||'').trim())},sc=em.closest('section'),ab=(sc&&Array.prototype.find.call(sc.querySelectorAll('button'),isAdd))||Array.prototype.find.call(v.querySelectorAll('.sh button,.filters button'),isAdd),fb=document.getElementById('fab'),fl=fb&&!fb.hidden?(fb.textContent||'').trim():'';
   var lab=ab?(ab.textContent||'').trim():(/^\+ ./.test(fl)?fl:'');if(!lab)return;dn=true;var nb=document.createElement('button');nb.type='button';nb.className='pri scep-ea';nb.textContent=lab;nb.onclick=function(e){e.preventDefault();e.stopPropagation();if(ab)ab.click();else if(fb)fb.click()};em.insertAdjacentElement('afterend',nb)});
  var f=document.getElementById('fab'),l=f&&!f.hidden?(f.textContent||'').trim():'';if(!/^\+ ./.test(l))l='';var k=l+'|'+location.hash;if(k!==lf){lf=k;post({type:'fab',label:l,view:location.hash.slice(1)})}}
 new MutationObserver(chk).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['open','hidden']});addEventListener('hashchange',function(){setTimeout(chk,50)});
 post({type:'hello'});
})();
