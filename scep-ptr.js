/* La Scep : glisser vers le bas en haut d'une page pour l'actualiser (écrans tactiles) */
(function(){
 if(window.SCEP_PTR)return;window.SCEP_PTR=1;
 if(!('ontouchstart' in window)&&!(navigator.maxTouchPoints>0))return;
 var inFrame=false;try{inFrame=window.self!==window.top&&window.parent.location.origin===location.origin}catch(e){inFrame=false}
 var TH=70,y0=null,x0=0,dy=0,dir=0,el=null,busy=false;
 function ind(){if(el)return el;var s=document.createElement('style');
  s.textContent='.scep-ptr{position:fixed;left:50%;top:0;z-index:3000;width:40px;height:40px;margin-left:-20px;border-radius:20px;background:#fff;color:#2E6A4E;box-shadow:0 3px 12px rgba(0,0,0,.25);display:flex;align-items:center;justify-content:center;font:700 20px/1 system-ui,sans-serif;opacity:0;transform:translateY(-50px);pointer-events:none}.scep-ptr.go{background:#2E6A4E;color:#fff}.scep-ptr.spin span{animation:scepspin .8s linear infinite}@keyframes scepspin{to{transform:rotate(360deg)}}';
  document.head.appendChild(s);el=document.createElement('div');el.className='scep-ptr';el.setAttribute('aria-hidden','true');el.innerHTML='<span>↓</span>';document.body.appendChild(el);return el}
 function atTop(t){var se=document.scrollingElement||document.documentElement;if(se&&se.scrollTop>0)return false;
  for(var n=t;n&&n.nodeType===1&&n!==document.body;n=n.parentElement)if(n.scrollTop>0)return false;return true}
 function blocked(t){if(!t||!t.closest)return true;
  if(document.querySelector('dialog[open],.slide'))return true;
  var hn=document.querySelector('.hn-bd');if(hn&&hn.getClientRects().length)return true;
  return !!t.closest('input,textarea,select,[contenteditable],.frise,.cmp,.phs,.hph,[role=dialog],dialog,.hn,.dmT,.dmM,[data-noptr]')}
 function hide(){if(!el)return;el.style.opacity=0;el.style.transform='translateY(-50px)';el.classList.remove('go')}
 addEventListener('touchstart',function(e){y0=null;if(busy||e.touches.length!==1||blocked(e.target)||!atTop(e.target))return;y0=e.touches[0].clientY;x0=e.touches[0].clientX;dy=0;dir=0},{passive:true});
 addEventListener('touchmove',function(e){if(y0==null)return;var t=e.touches[0],ddx=t.clientX-x0;dy=t.clientY-y0;
  if(!dir&&(Math.abs(ddx)>8||Math.abs(dy)>8))dir=Math.abs(ddx)>Math.abs(dy)?2:1;
  if(dir===2||dy<=0){hide();if(dir===2)y0=null;return}
  var d=Math.min(120,dy*.5),i=ind();i.style.opacity=Math.min(1,d/40);i.style.transform='translateY('+(d-44)+'px)';
  i.classList.toggle('go',d>=TH);i.firstChild.style.transform='rotate('+(d>=TH?180:d*2.5)+'deg)'},{passive:true});
 function end(){if(y0==null)return;y0=null;var d=Math.min(120,dy*.5);if(d<TH||dir!==1){hide();return}
  busy=true;var i=ind();i.classList.remove('go');i.classList.add('spin');i.firstChild.style.transform='';i.firstChild.textContent='↻';i.style.transform='translateY(26px)';
  if(inFrame){try{parent.postMessage({scep:1,type:'refresh'},location.origin)}catch(_){}}
  setTimeout(function(){location.reload()},250)}
 addEventListener('touchend',end,{passive:true});addEventListener('touchcancel',function(){y0=null;hide()},{passive:true});
})();
