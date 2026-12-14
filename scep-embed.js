/* La Scep : mode intégré des applis (chargé tout en haut de chaque appli) */
(function(){
 var inFrame=false;try{inFrame=window.self!==window.top&&window.parent.location.origin===location.origin}catch(e){inFrame=false}
 if(!inFrame)return;
 window.SCEP_EMBED=true;
 var root=document.documentElement;root.classList.add('scep-embed');
 var app=(location.pathname.split('/')[1]||'').replace('-hameau','');
 var st=document.createElement('style');
 st.textContent='html.scep-embed body>header{display:none!important}html.scep-embed #fab{display:none!important}'+
 'html.scep-embed main.wrap,html.scep-embed #view{padding-top:12px;padding-bottom:120px}'+
 'html.scep-embed{--acc:light-dark(#2E6A4E,#6FC79A);--acc-ink:light-dark(#ffffff,#0f1f17);--slate:light-dark(#2E6A4E,#1b2a23)}'+
 'html.scep-embed #status{margin-top:8px}html.scep-embed [hidden]{display:none!important}';
 (document.head||root).appendChild(st);
 function post(m){m.scep=1;m.app=app;try{parent.postMessage(m,location.origin)}catch(e){}}
 function view(){post({type:'view',view:location.hash.slice(1)})}
 addEventListener('hashchange',view);addEventListener('load',view);
 addEventListener('message',function(e){if(e.origin!==location.origin||!e.data||!e.data.scep)return;var d=e.data;
  if(d.type==='go'){if(location.hash.slice(1)!==d.view)location.hash=d.view;else{try{dispatchEvent(new HashChangeEvent('hashchange'))}catch(_){}}}
  else if(d.type==='add'){var f=window.SCEP_ADD&&window.SCEP_ADD[d.what];if(f)try{f(d.opt||{})}catch(x){console.error(x)}}
  else if(d.type==='state'){var g=window.SCEP_STATE;post({type:'state',id:d.id,data:g?g():null})}
  else if(d.type==='theme'){if(d.theme)root.dataset.theme=d.theme;else delete root.dataset.theme}
 });
 document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank')return;
  var u;try{u=new URL(a.getAttribute('href'),location.href)}catch(_){return}
  if(u.origin===location.origin&&u.pathname!==location.pathname){e.preventDefault();e.stopPropagation();post({type:'open',url:u.pathname+u.hash})}},true);
 var mo=false;function chk(){var o=!!document.querySelector('dialog[open],.hn-bd');if(o!==mo){mo=o;post({type:'modal',open:o})}}
 new MutationObserver(chk).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
 post({type:'hello'});
})();
