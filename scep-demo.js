/* La Scep : mode démo (?demo=1). Hors démo, ce fichier ne fait rien. */
(function(){try{var s=location.search,ss=sessionStorage;
 if(/[?&]demo=0\b/.test(s))ss.removeItem('scep-demo');
 if(/[?&]demo=1\b/.test(s))ss.setItem('scep-demo','1');
 if(ss.getItem('scep-demo')==='1')document.write('<script src="/scep-demo-full.js?v=10"><\/script>')}catch(_){}})();
