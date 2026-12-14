/* La Scep : mode intégré des applis (chargé tout en haut de chaque appli) */
(function(){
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
 'html.scep-embed{--acc:light-dark(#2E6A4E,#6FC79A);--acc-ink:light-dark(#ffffff,#0f1f17);--slate:light-dark(#2E6A4E,#1b2a23)}'+
 'html.scep-embed #status{margin-top:8px}html.scep-embed [hidden]{display:none!important}html.scep-embed #hOff{display:none!important}'+
 'html.scep-embed .scep-xw{position:sticky;top:0;height:0;z-index:30}html.scep-embed .scep-x{position:absolute;right:8px;top:8px;width:40px;height:40px;border-radius:20px;border:1px solid var(--line,#e1e6e9);background:var(--bg,#fff);color:var(--ink,#1b2226);font:400 26px/1 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.12)}html.scep-embed dialog[open]>*:not(.scep-xw) h3:first-child,html.scep-embed dialog[open] form>h3:first-of-type,html.scep-embed dialog[open] .pad>h3:first-child{padding-right:44px}'+
 '@media(min-width:960px){html.scep-embed dialog[open]{position:fixed;inset:0 0 0 auto;margin:0;height:100vh;max-height:100vh;width:min(560px,50vw);max-width:none;border-radius:0;border:0;border-left:1px solid var(--line);box-shadow:-12px 0 40px rgba(0,0,0,.18)}html.scep-embed dialog::backdrop{background:rgba(0,0,0,.08)}html.scep-embed:has(dialog[open]) main.wrap{margin-left:16px;margin-right:auto;max-width:calc(100vw - min(560px,50vw) - 32px)}}';
 (document.head||root).appendChild(st);
 function post(m){m.scep=1;m.app=app;try{parent.postMessage(m,location.origin)}catch(e){}}
 function view(){post({type:'view',view:location.hash.slice(1)})}
 addEventListener('hashchange',view);addEventListener('load',view);
 addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||!e.data.scep)return;var d=e.data;
  if(d.type==='go'){if(location.hash.slice(1)!==d.view)location.hash=d.view;else{try{dispatchEvent(new HashChangeEvent('hashchange'))}catch(_){}}}
  else if(d.type==='add'){var f=window.SCEP_ADD&&window.SCEP_ADD[d.what];if(f)try{f(d.opt||{})}catch(x){console.error(x)}}
  else if(d.type==='state'){var g=window.SCEP_STATE;post({type:'state',id:d.id,data:g?g():null})}
  else if(d.type==='fab'){var b=document.getElementById('fab');if(b)b.click()}
  else if(d.type==='theme'){if(d.theme)root.dataset.theme=d.theme;else delete root.dataset.theme}
 });
 document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank')return;
  var u;try{u=new URL(a.getAttribute('href'),location.href)}catch(_){return}
  if(u.origin===location.origin&&u.pathname!==location.pathname){e.preventDefault();e.stopPropagation();post({type:'open',url:u.pathname+u.hash})}},true);
 var mo=false,lf=null;function chk(){var o=!!document.querySelector('dialog[open],.hn-bd');if(o!==mo){mo=o;post({type:'modal',open:o})}
  document.querySelectorAll('dialog[open]').forEach(function(d){if(d.querySelector(':scope>.scep-xw'))return;var w=document.createElement('div');w.className='scep-xw';w.innerHTML='<button type="button" class="scep-x" aria-label="Fermer sans enregistrer" title="Fermer sans enregistrer">×</button>';w.firstChild.onclick=function(e){e.preventDefault();d.close()};d.insertBefore(w,d.firstChild)});
  var f=document.getElementById('fab'),l=f&&!f.hidden?(f.textContent||'').trim():'';if(!/^\+ ./.test(l))l='';var k=l+'|'+location.hash;if(k!==lf){lf=k;post({type:'fab',label:l,view:location.hash.slice(1)})}}
 new MutationObserver(chk).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['open','hidden']});addEventListener('hashchange',function(){setTimeout(chk,50)});
 post({type:'hello'});
})();
