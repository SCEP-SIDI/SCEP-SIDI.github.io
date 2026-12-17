/* La Scep : moteur de la démo.
   Remplace le serveur par un faux serveur local, rempli de données inventées.
   Rien n'est envoyé : tout reste dans le navigateur, à part des vraies données. */
(function(){
'use strict';
var RL=window.localStorage,PF='scepdemo:',KEY='scepdemo~db',VER=9;
function pk(){var o=[];for(var i=0;i<RL.length;i++){var k=RL.key(i);if(k&&k.indexOf(PF)===0)o.push(k)}return o}
var FS={getItem:function(k){return RL.getItem(PF+k)},setItem:function(k,v){RL.setItem(PF+k,String(v))},removeItem:function(k){RL.removeItem(PF+k)},
 clear:function(){pk().forEach(function(k){RL.removeItem(k)})},key:function(i){var k=pk()[i];return k?k.slice(PF.length):null},get length(){return pk().length}};
var iso=false;try{Object.defineProperty(window,'localStorage',{value:FS,configurable:true});iso=window.localStorage===FS}catch(_){}
if(!iso){try{sessionStorage.removeItem('scep-demo')}catch(_){}document.write('<p style="font:16px system-ui;padding:20px">La démo ne fonctionne pas sur ce navigateur. Essaie avec Chrome, Firefox ou Safari à jour.</p>');try{window.stop()}catch(_){}return}
window.SCEP_DEMO=true;
window.SCEP_DEMO_ZN={'a-tom':'Appart Nadia','a-flo':'Appart Hugo','a-antho':'Appart Paul','a-alex':'Appart Lou & Sam','a-clem':'Appart Inès & Malik','a-val':'Appart Zoé'};

// ---------- dates relatives à aujourd'hui
var T0=new Date();
function dd(n){var d=new Date(T0.getFullYear(),T0.getMonth(),T0.getDate()+n,12);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function ts(n,h){return new Date(T0.getFullYear(),T0.getMonth(),T0.getDate()+n,h==null?10:h).getTime()}
function is(n,h){return new Date(ts(n,h)).toISOString()}
var SAT=((6-T0.getDay()+7)%7)||7,SUN=SAT+1;

// ---------- données inventées
function seed(){
 var kv=[],R=function(c,id,d,u){kv.push({coll:c,id:id,data:d,updated_at:u||is(-1)})};
 var M=[['m-lou','Lou','l-ls'],['m-sam','Sam','l-ls'],['m-nadia','Nadia','l-nadia'],['m-hugo','Hugo','l-hugo'],['m-paul','Paul','l-paul'],['m-ines','Inès','l-im'],['m-malik','Malik','l-im'],['m-zoe','Zoé','l-zoe'],['m-jules','Jules','l-hugo']];
 R('config','main',{lots:[{id:'l-nadia',name:'Nadia',tant:150},{id:'l-hugo',name:'Hugo',tant:170},{id:'l-paul',name:'Paul',tant:140},{id:'l-ls',name:'Lou & Sam',tant:215},{id:'l-im',name:'Inès & Malik',tant:190,sep:true},{id:'l-zoe',name:'Zoé',tant:135}],
  members:M.map(function(m){var o={id:m[0],name:m[1],lot:m[2],email:m[0]==='m-lou'?'lou@demo.lascep.fr':m[1].toLowerCase().replace('è','e').replace('é','e')+'@demo.lascep.fr'};if(m[0]==='m-jules')o.occ=true;var AV={'m-sam':'🦊','m-nadia':'🌻','m-hugo':'🛠️','m-ines':'🦉','m-zoe':'🚲'};if(AV[m[0]])o.avatar=AV[m[0]];return o}),
  periods:{quotidien:'pq-1',charges:'pc-1',travaux:'pt-1'},chargesRule:'nouveau'},is(-90));
 R('seen','demo-lou',{at:is(-4)},is(-4));
 R('reminders','main',{on:true,min:5000,days:14,seen:{}});
 R('vh_conf','main',{beds:12});
 var n=0,E=function(page,title,eur,payer,day,cat,extra){var d={page:page,period:{quotidien:'pq-1',charges:'pc-1',travaux:'pt-1'}[page],kind:'expense',title:title,amount:Math.round(eur*100),payer:payer,date:dd(day),cat:cat,parts:[],receipt:null,url:null,createdAt:ts(day,9)+(n++),by:payer};for(var k in extra||{})d[k]=extra[k];R('expenses','e'+n,d,is(day))};
 E('quotidien','Courses Biocoop',62.40,'m-lou',-9,'Courses');E('quotidien','Pizzas du samedi soir',48,'m-hugo',-8,'Repas');E('quotidien','Bouteille de gaz',32,'m-paul',-5,'Autre');
 E('quotidien','Marché de Saint-Jean',35.60,'m-zoe',-2,'Courses');E('quotidien','Courses Intermarché',84.20,'m-nadia',-1,'Courses');
 R('expenses','tr1',{page:'quotidien',period:'pq-1',kind:'transfer',note:'remb',payer:'m-sam',to:'m-nadia',amount:4000,date:dd(-3),createdAt:ts(-3),title:''},is(-3));
 E('charges','Électricité (2 mois)',118,'m-nadia',-12,'Électricité');E('charges','Eau',64,'m-hugo',-20,'Eau');E('charges','Assurance habitation',480,'m-malik',-25,'Assurance');
 E('charges','Internet (box)',29.99,'m-lou',-Math.max(0,T0.getDate()-5),'Internet',{rec:'rc1'});
 R('recur','rc1',{page:'charges',title:'Internet (box)',amount:2999,payer:'m-lou',day:5,cat:'Internet',parts:[],last:T0.getFullYear()+'-'+String(T0.getMonth()+1).padStart(2,'0')});
 E('travaux','Fenêtres (acompte)',3400,'m-zoe',-60,'Fenêtres');E('travaux','Acompte couvreur',4500,'m-paul',-45,'Toiture');E('travaux','Placo BA13 (30 plaques) et rails',642.30,'m-hugo',-30,'Cloisons/Isolation/Peinture');
 E('travaux','Tableau électrique',1980,'m-ines',-21,'Electricité');E('travaux','Location échafaudage',380,'m-lou',-14,'Echaffaudage');E('travaux','Laine de bois 120 m²',1860,'m-sam',-10,'Cloisons/Isolation/Peinture');
 E('travaux','Repas du week-end chantier',96,'m-nadia',-7,'Livraisons/Bouffe');
 // votes aux tantièmes
 R('votes','v1',{q:'Quel couvreur pour la toiture ?',opts:['Toitures du Gard (38 400 €)','Couverture Martin (41 900 €, isolation comprise)','Attendre un 3e devis'],due:dd(5),note:'Les deux devis sont dans Documents.',status:'ouvert',by:'m-paul',at:is(-3)},is(-3));
 [['m-nadia',0],['m-hugo',1],['m-paul',1],['m-ines',0],['m-zoe',1],['m-sam',1]].forEach(function(a){R('vote_ans','v1_'+a[0],{vote:'v1',person:a[0],choice:a[1],at:is(-2)})});
 R('votes','v2',{q:'Isoler les murs en laine de bois plutôt qu’en laine de verre ?',opts:['Pour','Contre'],due:'',note:'',status:'clos',by:'m-sam',at:is(-40)},is(-38));
 ['m-lou','m-sam','m-nadia','m-hugo','m-paul','m-ines','m-malik'].forEach(function(p){R('vote_ans','v2_'+p,{vote:'v2',person:p,choice:0,at:is(-39)})});R('vote_ans','v2_m-zoe',{vote:'v2',person:'m-zoe',choice:1,at:is(-39)});
 // tâches du chantier
 var T=function(id,d){var o={title:'',zone:'',poste:'Autre',status:'todo',who:[],after:[],start:'',end:'',notes:'',urg:'',easy:false,prog:0,steps:[],photos:[],checks:[],ba:null,createdAt:ts(-60)+kv.length,by:'m-nadia'};for(var k in d)o[k]=d[k];R('ch_tasks',id,o,is(-1))};
 T('t1',{title:'Retirer l’ancien sol',zone:'a-clem',poste:'Chappes',status:'doing',who:['m-ines','m-malik','m-lou'],start:dd(-7),end:dd(6),prog:70,steps:[{d:dd(-7),by:'m-malik',p:30,note:'Chambre faite'},{d:dd(-1),by:'m-lou',p:70,note:'Salon presque fini, reste le couloir'}],photos:[{p:'demo/sol-1',k:''},{p:'demo/sol-2',k:''}],ba:{a:'demo/sol-1',b:'demo/sol-2'},notes:'Prévoir des sacs à gravats.'});
 T('t2',{title:'Doublage placo de la chambre',zone:'a-alex',poste:'Cloisons/Isolation/Peinture',status:'doing',who:['m-lou','m-sam'],start:dd(-14),end:dd(8),checks:[{t:'Rails et montants',d:true},{t:'Isolant',d:true},{t:'Plaques',d:true},{t:'Bandes et enduit',d:false},{t:'Ponçage',d:false}],photos:[{p:'demo/chantier-2',k:''},{p:'demo/placo-1',k:''}],ba:{a:'demo/chantier-2',b:'demo/placo-1'}});
 T('t3',{title:'Fuite de la gouttière nord',zone:'b-toit',poste:'Toiture',urg:'urgent',who:['m-paul'],start:dd(1),end:dd(1),notes:'Ça coule le long du mur quand il pleut fort.'});
 T('t4',{title:'Saignées électriques de la cuisine',zone:'a-flo',poste:'Électricité',who:['m-hugo'],start:dd(SAT),end:dd(SUN),after:['t5']});
 T('t5',{title:'Tableau électrique commun',zone:'b-reseaux',poste:'Électricité',status:'done',who:['m-ines'],start:dd(-24),end:dd(-20),photos:[{p:'demo/elec-1',k:''}]});
 T('t6',{title:'Peindre les volets',zone:'b-facade',poste:'Façade',easy:true,checks:[{t:'Poncer',d:false},{t:'Sous-couche',d:false},{t:'Deux couches de peinture',d:false}],start:dd(SAT),end:dd(SUN)});
 T('t7',{title:'Désherber la cour',zone:'c-jardin',poste:'Entretien',easy:true,checks:[{t:'Arracher les herbes',d:true},{t:'Ratisser',d:false},{t:'Évacuer au compost',d:false}]});
 T('t8',{title:'Carrelage de la salle d’eau',zone:'a-val',poste:'Chappes',status:'doing',who:['m-zoe'],prog:40,steps:[{d:dd(-6),by:'m-zoe',p:40,note:'Sol posé, reste la faïence'}],photos:[{p:'demo/carrelage-1',k:''}]});
 T('t9',{title:'Ranger la salle commune',zone:'c-salle',poste:'Organisation',status:'done',easy:true,who:['m-nadia','m-zoe'],end:dd(-8)});
 T('t10',{title:'Renouveler le contrat d’électricité',zone:'x-admin',poste:'Administratif',who:['m-nadia'],end:dd(10),notes:'Comparer avec une offre verte.'});
 T('t11',{title:'Isolation des combles',zone:'a-tom',poste:'Cloisons/Isolation/Peinture',status:'done',who:['m-nadia','m-hugo'],start:dd(-16),end:dd(-12),photos:[{p:'demo/toit-2',k:''},{p:'demo/combles-1',k:''}],ba:{a:'demo/toit-2',b:'demo/combles-1'}});
 T('t12',{title:'Échafaudage de la façade sud',zone:'b-facade',poste:'Échafaudage',status:'doing',who:['m-paul','m-lou'],prog:50,steps:[{d:dd(-14),by:'m-paul',p:50,note:'Montée jusqu’au premier étage'}],photos:[{p:'demo/chantier-1',k:''}]});
 // journal
 var L=function(id,day,who,zone,task,text,ph){R('ch_log',id,{date:dd(day),who:who,zone:zone,task:task,text:text,photos:ph,createdAt:ts(day,17),by:who[0]},is(day,17))};
 L('g1',-1,['m-lou','m-malik'],'a-clem','t1','Sol retiré dans le salon, reste le couloir',['demo/sol-2']);
 L('g2',-2,['m-lou','m-sam'],'a-alex','t2','Dernières plaques posées dans la chambre',['demo/placo-1']);
 L('g3',-8,['m-nadia','m-hugo','m-zoe'],'c-salle','t9','Grand rangement de la salle commune',['demo/salle-1']);
 L('g4',-12,['m-nadia','m-hugo'],'a-tom','t11','Combles isolés, 30 cm de laine de bois',['demo/combles-1']);
 L('g5',-20,['m-ines'],'b-reseaux','t5','Nouveau tableau électrique branché',['demo/elec-1']);
 L('g6',-30,['m-hugo','m-paul','m-lou'],'a-alex','','Déchargement des 30 plaques de placo',['demo/chantier-2']);
 // week-ends chantier
 R('ch_we','w1',{title:'Week-end placo et sols',start:dd(SAT),end:dd(SUN),goal:'Finir le sol chez Inès et Malik, faire les bandes chez Lou et Sam, peindre les volets.',tasks:['t1','t2','t6'],by:'m-hugo',createdAt:ts(-5)},is(-5));
 R('ch_we','w0',{title:'Week-end isolation',start:dd(SAT-14),end:dd(SUN-14),goal:'Isoler les combles de Nadia.',tasks:['t11','t2'],by:'m-nadia',createdAt:ts(-30),report:{at:ts(SUN-14,19),by:'m-nadia',auto:false}},is(SUN-14));
 [['m-hugo','oui',0],['m-nadia','oui',1],['m-paul','peut',0],['m-ines','oui',0],['m-malik','oui',0],['m-zoe','non',0],['m-sam','oui',0]].forEach(function(r){R('ch_wereg','w1_'+r[0],{we:'w1',person:r[0],state:r[1],guests:r[2],at:ts(-3)})});
 ['m-hugo','m-nadia','m-ines','m-malik','m-sam'].forEach(function(p){[SAT,SUN].forEach(function(d){R('ch_dispo',p+'_'+dd(d),{person:p,date:dd(d),state:'oui',work:true,by:p})})});
 ['m-nadia'].forEach(function(p){[0,1,2].forEach(function(d){R('ch_dispo',p+'_'+dd(d),{person:p,date:dd(d),state:'oui',work:false,by:p})})});
 // matériel
 var Mt=function(id,name,qty,zone,task,buyer,due,done,notes){R('ch_mat',id,{name:name,qty:qty,zone:zone,task:task,buyer:buyer,due:due,notes:notes||'',done:done,doneAt:done?ts(-10):null,by:'m-hugo'})};
 Mt('mt1','Bandes à joint (rouleau de 150 m)','2','a-alex','t2','m-sam',dd(SAT),false);Mt('mt2','Enduit à joint 25 kg','1 sac','a-alex','t2','',dd(SAT),false);
 Mt('mt3','Peinture volets vert olive','2 pots de 2,5 L','b-facade','t6','m-zoe',dd(SAT),false);Mt('mt4','Masques FFP2 et gants','1 boîte','','','','',false);
 Mt('mt5','Sacs à gravats','20','a-clem','t1','m-malik','',false);Mt('mt6','Laine de bois 120 m²','','a-alex','t2','m-sam','',true);Mt('mt7','Vis placo 3,5 × 25','2 boîtes de 1000','a-alex','t2','m-hugo','',true);
 R('ch_buy','b1',{title:'Perforateur pour les saignées',why:'Celui de Hugo est trop faible pour la pierre.',opts:[{name:'Bosch GBH 2-28 F',price:'289',link:'',note:'3,2 joules, mandrin interchangeable'},{name:'Makita HR2470',price:'179',link:'',note:'2,4 joules, plus léger'}],status:'vote',by:'m-hugo',at:ts(-2)},is(-2));
 [['m-hugo',0],['m-paul',0],['m-ines',1],['m-nadia',0]].forEach(function(a){R('ch_buyans','b1_'+a[0],{buy:'b1',person:a[0],choice:a[1],at:ts(-1)})});
 // réunions
 R('ch_meet','r1',{title:'Assemblée de fin d’année',agenda:'1. Budget travaux de l’an prochain\n2. Choix du couvreur\n3. Règles pour les invités',mode:'mixte',place:'Salle commune',link:'',slots:[{id:'s1',dt:dd(9)+'T18:30'},{id:'s2',dt:dd(10)+'T10:00'},{id:'s3',dt:dd(16)+'T18:30'}],status:'sondage',chosen:null,cr:null,by:'m-nadia',createdAt:ts(-4)},is(-4));
 [['m-nadia',{s1:'oui',s2:'peut',s3:'non'}],['m-hugo',{s1:'oui',s2:'oui',s3:'oui'}],['m-paul',{s1:'non',s2:'oui',s3:'oui'}]].forEach(function(a){R('ch_meetans','r1_'+a[0],{meet:'r1',person:a[0],votes:a[1],mode:'presentiel'})});
 R('ch_meet','r0',{title:'Réunion chantier d’automne',agenda:'Point travaux et organisation',mode:'presentiel',place:'Salle commune',link:'',slots:[{id:'a',dt:dd(-50)+'T10:00'}],status:'prevue',chosen:'a',cr:{present:['m-lou','m-sam','m-nadia','m-hugo','m-paul','m-ines','m-zoe'],text:'Bon avancement de l’isolation. Les week-ends chantier attirent du monde.',decisions:'On garde les tuiles anciennes pour le pan nord\nUn week-end chantier sur deux jusqu’à Noël\nChaque invité est annoncé dans les présences avant d’arriver',actions:'Paul demande deux devis de couvreur',files:[]},by:'m-nadia',createdAt:ts(-60)},is(-49));
 // vie au hameau
 R('vh_stays','st1',{person:'m-nadia',from:dd(0),to:dd(2),guests:0,note:'',by:'m-nadia',at:ts(-3)});
 R('vh_stays','st2',{person:'m-hugo',from:dd(SAT-1),to:dd(SUN),guests:2,note:'Avec mes parents',by:'m-hugo',at:ts(-2)});
 R('vh_stays','st3',{person:'m-zoe',from:dd(12),to:dd(15),guests:0,note:'',by:'m-zoe',at:ts(-1)});
 R('vh_meals',dd(0),{date:dd(0),cook:['m-nadia'],menu:'Soupe au potiron'});R('vh_meals',dd(SAT),{date:dd(SAT),cook:['m-hugo'],menu:'Raclette'});
 [['Pain','2'],['Café',''],['Lait d’avoine','3 L'],['Liquide vaisselle','']].forEach(function(x,i){R('vh_shop','sh'+i,{name:x[0],qty:x[1],by:i%2?'m-zoe':'m-nadia',at:ts(-1)+i,done:false})});
 R('vh_shop','sh9',{name:'Huile d’olive',qty:'',by:'m-hugo',at:ts(-6),done:true,doneAt:ts(-5),doneDate:dd(-5),buyer:'m-lou',exp:''});
 [['ch1','Vider les poubelles et le compost',[]],['ch2','Ménage de la salle commune',['Balayer','Serpillière','Essuyer la table']],['ch3','Fermer l’eau et les volets en partant',[]],['ch4','Ranger les outils dans l’atelier',[]]].forEach(function(c){R('vh_chores',c[0],{name:c[1],freq:7,checks:c[2],ckd:[],note:'',by:'m-nadia'})});
 R('vh_issues','i1',{title:'Fuite sous l’évier commun',where:'Cuisine de la salle commune',urg:'urgent',desc:'Ça goutte dans le placard, j’ai mis une bassine.',photos:['demo/fuite-1'],status:'open',by:'m-zoe',at:ts(-1,8)},is(-1,8));
 R('vh_issues','i2',{title:'Ampoule grillée dans l’escalier',where:'Escalier de la tour',urg:'normal',desc:'',photos:[],status:'taken',taker:'m-hugo',by:'m-paul',at:ts(-4)});
 R('vh_issues','i3',{title:'Porte de la cave qui frotte',where:'Cave',urg:'plus_tard',desc:'',photos:[],status:'fixed',fixedBy:'m-paul',fixedAt:ts(-9),by:'m-ines',at:ts(-20)});
 R('vh_polls','p1',{q:'Pizza ou raclette samedi soir ?',opts:['Pizza au feu de bois','Raclette','Les deux !'],multi:false,by:'m-hugo',at:ts(-1),closed:false},is(-1));
 [['m-nadia',[1]],['m-hugo',[0]],['m-zoe',[1]],['m-ines',[2]]].forEach(function(a){R('vh_pollans','p1_'+a[0],{poll:'p1',person:a[0],ch:a[1],at:ts(-1)})});
 R('vh_polls','p3',{q:'Une idée pour fêter la fin du chantier ?',opts:[],multi:false,free:true,by:'m-nadia',at:ts(-2),closed:false},is(-2));
 R('vh_pollans','p3_m-sam',{poll:'p3',person:'m-sam',ch:[],txt:'Un grand méchoui dans le jardin, avec tous ceux qui sont venus aider.',at:ts(-2)});R('vh_pollans','p3_m-zoe',{poll:'p3',person:'m-zoe',ch:[],txt:'Une soirée diapos de l’avant / après, puis bal !',at:ts(-1)});

 // ---- outils de la page Plus
 R('plans','site~g~auj',{zone:'site',lvl:'g',ver:'auj',rooms:[{id:'s1',n:'Appart Nadia',x:0,y:0,w:600,h:500,c:'#CFE3D6',link:'a-tom'},{id:'s2',n:'Appart Hugo',x:600,y:0,w:500,h:500,c:'#F4D9C6',link:'a-flo'},{id:'s3',n:'Appart Lou & Sam',x:1100,y:0,w:700,h:500,c:'#D8D3EE',link:'a-alex'},{id:'s4',n:'Appart Paul',x:0,y:500,w:500,h:450,c:'#F6E7B4',link:'a-antho'},{id:'s5',n:'Appart Inès & Malik',x:500,y:500,w:650,h:450,c:'#E8F1F6',link:'a-clem'},{id:'s6',n:'Appart Zoé',x:1150,y:500,w:650,h:450,c:'#F7D7DE',link:'a-val'},{id:'s7',n:'Jardin',x:0,y:950,w:1100,h:450,c:'#DDEBD3'},{id:'s8',n:'Salle commune',x:1100,y:950,w:700,h:450,c:'#FFF6E6'}],items:[{t:'pt',k:'📟',x:1750,y:1360},{t:'pt',k:'🚰',x:60,y:1360}],by:'m-nadia',at:ts(-20)},is(-20));
 R('plans','a-alex~1~auj',{zone:'a-alex',lvl:'1',ver:'auj',rooms:[{id:'r1',n:'Grange',x:0,y:0,w:760,h:420,c:'#F2F0EA',desc:'Grand volume, sol en terre battue, poutres apparentes.'},{id:'r2',n:'Remise',x:0,y:420,w:420,h:300,c:'#F2F0EA',desc:'Ancienne remise à bois.'},{id:'r3',n:'Cellier',x:420,y:420,w:340,h:300,c:'#F2F0EA'}],items:[{t:'door',x:200,y:720,w:120},{t:'win',x:380,y:0,w:100}],by:'m-sam',at:ts(-40)},is(-40));
 R('plans','a-alex~1~dem',{zone:'a-alex',lvl:'1',ver:'dem',rooms:[{id:'r1',n:'Séjour',x:0,y:0,w:560,h:420,c:'#E4EFE8',desc:'Séjour lumineux avec le poêle au centre et une grande baie vers le jardin.',was:'la grange'},{id:'r4',n:'Cuisine',x:560,y:0,w:200,h:420,c:'#F6E7B4',desc:'Cuisine ouverte sur le séjour.',was:'la grange'},{id:'r5',n:'Chambre',x:0,y:420,w:420,h:300,c:'#D8D3EE',desc:'Doublage isolé, parquet chêne, placard intégré.',was:'la remise'},{id:'r6',n:'Salle d’eau',x:420,y:420,w:210,h:300,c:'#E8F1F6',desc:'Douche à l’italienne.',was:'le cellier'},{id:'r7',n:'WC',x:630,y:420,w:130,h:300,c:'#E8F1F6',was:'le cellier'}],items:[{t:'door',x:200,y:720,w:90},{t:'door',x:420,y:560,w:80,r:90},{t:'win',x:280,y:0,w:240},{t:'win',x:120,y:720,w:100},{t:'pt',k:'🔥',x:120,y:340},{t:'pt',k:'⚡',x:730,y:60},{t:'pt',k:'🚿',x:520,y:660}],by:'m-sam',at:ts(-6)},is(-6));
 R('plans','a-alex~1~vcuis',{zone:'a-alex',lvl:'1',ver:'vcuis',verName:'Idée de Lou : cuisine en îlot',rooms:[{id:'r1',n:'Séjour-cuisine',x:0,y:0,w:760,h:420,c:'#E4EFE8',desc:'Un seul grand espace avec un îlot central.',was:'la grange'},{id:'r5',n:'Chambre',x:0,y:420,w:420,h:300,c:'#D8D3EE'},{id:'r6',n:'Salle d’eau',x:420,y:420,w:340,h:300,c:'#E8F1F6'}],items:[{t:'pt',k:'🔥',x:200,y:220}],by:'m-lou',at:ts(-3)},is(-3));
 var Fi=function(id,d){d.by=d.by||'m-hugo';d.at=ts(-30);d.photos=d.photos||[];R('fiches',id,d,is(-30))};
 Fi('fi1',{title:'Monter une cloison en placo',ic:'🧱',cat:'Cloisons',lvl:2,dur:'1 journée pour 10 m²',mat:'Rails R48, montants M48, plaques BA13, vis TTPC 25, laine 45 mm',tools:'Niveau laser, visseuse, cisaille à rails, cutter, couteau à enduire',steps:['Tracer la cloison au sol et au plafond au laser.','Fixer les rails haut et bas tous les 60 cm.','Poser les montants tous les 60 cm, ouverture vers la même direction.','Visser les plaques d’une face, joints décalés, vis tous les 30 cm.','Glisser la laine entre les montants.','Fermer l’autre face, puis bandes et enduit.'],errs:'Plaques posées jusqu’au sol : laisser 1 cm en bas.\nVis trop enfoncées : le carton ne doit pas être percé.',who:['m-hugo','m-paul'],calc:'cloison',guest:true});
 Fi('fi2',{title:'Isoler un mur avec laine et frein-vapeur',ic:'🌫️',cat:'Isolation',lvl:2,dur:'½ journée pour 10 m²',mat:'Laine de verre, frein-vapeur hygrovariable, adhésif, fourrures, suspentes',tools:'Couteau à laine, agrafeuse, visseuse',steps:['Poser les suspentes tous les 60 cm.','Embrocher la laine sur les suspentes, sans tasser.','Agrafer le frein-vapeur côté chaud, lés qui se recouvrent de 10 cm.','Scotcher tous les recouvrements et les bords.','Clipser les fourrures puis visser les plaques.'],errs:'Frein-vapeur percé ou mal scotché : l’humidité passe et la laine moisit.',who:['m-nadia'],calc:'doublage',by:'m-nadia'});
 Fi('fi3',{title:'Poser un plancher en OSB',ic:'🪵',cat:'Sols',lvl:1,dur:'½ journée pour 15 m²',mat:'OSB3 18 mm rainuré, vis 4,5 × 50, colle PU',tools:'Scie circulaire, visseuse, maillet, cales',steps:['Vérifier que les solives sont de niveau (cales si besoin).','Poser la première rangée rainure côté mur, avec 1 cm de jeu.','Coller les rainures et emboîter au maillet.','Décaler les joints d’au moins une solive.','Visser tous les 15 cm sur chaque solive.'],errs:'Oublier le jeu au mur : le plancher gondole.',who:['m-malik','m-hugo'],calc:'osb',guest:true});
 Fi('fi4',{title:'Faire les bandes et l’enduit',ic:'🖌️',cat:'Finitions',lvl:1,dur:'3 passages sur 3 jours',mat:'Bande papier, enduit à joint',tools:'Couteaux 10 et 25 cm, taloche, ponceuse',steps:['Remplir le joint d’enduit.','Noyer la bande dans l’enduit frais.','Laisser sécher 24 h, deuxième passe plus large.','Troisième passe de finition, puis ponçage léger.'],errs:'Trop d’enduit d’un coup : ça fissure et ça prend des jours à poncer.',who:['m-ines'],guest:true,by:'m-ines'});
 Fi('fi5',{title:'Enduit à la chaux sur la pierre',ic:'🏺',cat:'Finitions',lvl:3,dur:'1 journée pour 8 m²',mat:'Chaux NHL 3,5, sable, eau',tools:'Truelle, taloche, seaux, brosse, pulvérisateur',steps:['Brosser et humidifier le mur la veille.','Projeter un gobetis d’accroche.','Le lendemain, corps d’enduit de 1 à 2 cm.','Serrer à la taloche quand il tire.','Garder humide 3 jours.'],errs:'Jamais par moins de 5 °C ni en plein soleil.',safe:'La chaux brûle : gants, lunettes et manches longues.',who:['m-paul'],calc:'chaux',by:'m-paul'});
 Fi('fi6',{title:'Les règles de sécurité du chantier',ic:'🦺',cat:'Sécurité',lvl:1,dur:'5 minutes à lire',steps:['Couper le disjoncteur avant de toucher un fil, et vérifier au testeur.','Lunettes pour couper, percer, poncer ; masque FFP2 pour la poussière et la laine.','Jamais seul sur un échafaudage ou une échelle de plus de 3 m.','Trousse de secours dans la salle commune, extincteur près du tableau.','En cas d’accident : 15 (Samu) ou 112.'],who:[],guest:true,by:'m-nadia'});
 R('events','ev1',{kind:'fete',title:'Fête de fin de chantier chez Nadia',date:dd(SAT),time:'19 h',place:'Salle commune',note:'On fête les combles isolés !',bring:[{t:'Le dessert',who:'m-zoe'},{t:'Le vin',who:''},{t:'Les guirlandes',who:'m-ines'},{t:'Les chaises en plus',who:''}],by:'m-nadia',at:ts(-4)},is(-4));
 R('events','ev2',{kind:'anniv',title:'Anniversaire de l’achat du hameau',date:dd(25),year:null,note:'Deux ans déjà !',bring:[],by:'m-nadia',at:ts(-60)},is(-60));
 R('events','ev3',{kind:'anniv',title:'Hugo',date:'1990-'+dd(40).slice(5),year:1990,bring:[],by:'m-sam',at:ts(-60)},is(-60));
 [['m-nadia','oui'],['m-hugo','oui'],['m-sam','oui'],['m-zoe','oui'],['m-paul','peut']].forEach(function(r){R('evrsvp','ev1|'+r[0],{ev:'ev1',by:r[0],s:r[1]})});
 R('volunteers','v1',{name:'Julie',skills:['Peinture','Cuisine'],from:'amie de Zoé',phone:'',email:'',extra:2,by:'m-zoe',at:ts(-50)});
 R('volunteers','v2',{name:'Karim Benali',skills:['Électricité','Placo'],from:'collègue de Hugo',extra:4,by:'m-hugo',at:ts(-80)});
 R('volunteers','v3',{name:'Léa',skills:['Menuiserie','A une camionnette'],from:'cousine de Malik',extra:1,by:'m-malik',at:ts(-40)});
 R('volunteers','v4',{name:'Bastien',skills:['Maçonnerie','Enduits'],from:'voisin du village',extra:3,by:'m-paul',at:ts(-90)});
 R('ideas','i1',{title:'Un four à pain dans le jardin',text:'Pour les fêtes, et pour faire des pizzas le samedi soir.',cat:'hameau',status:'adopted',by:'m-paul',at:ts(-15)},is(-15));
 R('ideas','i2',{title:'Récupérer l’eau de pluie de la grange',text:'Une cuve de 3000 L pour arroser le potager.',cat:'hameau',status:'new',by:'m-zoe',at:ts(-6)},is(-6));
 R('ideas','i3',{title:'Une liste de courses commune dans l’appli',text:'',cat:'appli',status:'new',by:'m-sam',at:ts(-2)},is(-2));
 R('ideas','i4',{title:'Des panneaux solaires sur la remise',text:'',cat:'hameau',status:'new',by:'m-hugo',at:ts(-20)},is(-20));
 [['i1','m-paul'],['i1','m-nadia'],['i1','m-zoe'],['i1','m-sam'],['i1','m-ines'],['i2','m-zoe'],['i2','m-malik'],['i2','m-lou'],['i3','m-sam'],['i4','m-hugo'],['i4','m-paul']].forEach(function(v){R('ideavote',v[0]+'|'+v[1],{idea:v[0],by:v[1]})});
 R('vh_polls','p2',{q:'On va au marché de Noël d’Anduze ?',opts:['Oui','Non'],multi:false,by:'m-ines',at:ts(-15),closed:true},is(-12));
 [['m-ines',[0]],['m-lou',[0]],['m-sam',[0]],['m-paul',[1]]].forEach(function(a){R('vh_pollans','p2_'+a[0],{poll:'p2',person:a[0],ch:a[1],at:ts(-14)})});
 R('comments','c1',{ref:{c:'ch_tasks',id:'t2'},text:'@Lou il reste des bandes à joint chez toi ou j’en rachète ?',by:'m-hugo',at:new Date(Date.now()-3*36e5).toISOString(),mentions:['m-lou']});R('comments','c2',{ref:{c:'vh_issues',id:'i1'},text:'J’ai coupé l’eau sous l’évier en attendant. @tous qui a une clé à molette ?',by:'m-zoe',at:new Date(Date.now()-20*36e5).toISOString(),mentions:['m-lou','m-sam','m-hugo','m-nadia','m-paul','m-ines','m-malik']});R('react','cm~c2|m-sam',{k:'cm~c2',e:'👍',by:'m-sam'});R('react','cm~c2|m-nadia',{k:'cm~c2',e:'👍',by:'m-nadia'});
 R('vh_dec','d1',{text:'Pas de travaux bruyants avant 9 h le dimanche',date:dd(-80),src:'Discussion du groupe',old:false,by:'m-ines',at:ts(-80)});
 [['doc1','Règlement de copropriété','Actes et copropriété',-300,'doc-reglement','Version signée chez le notaire'],['doc2','Devis Toitures du Gard','Devis et factures',-6,'doc-devis','Couverture complète du pan nord'],['doc3','Attestation d’assurance','Assurances',-25,'doc-assurance','']].forEach(function(d){R('vh_docs',d[0],{title:d[1],cat:d[2],date:dd(d[3]),path:'demo/'+d[4],url:'',name:d[4]+'.pdf',note:d[5],by:'m-nadia',at:ts(d[3])})});
 R('vh_pros','pr1',{name:'Toitures du Gard',trade:'Couvreur',phone:'04 66 00 00 01',email:'',address:'Alès (fictif)',site:'',rating:4,used:false,note:'Devis rapide, très clair.',by:'m-paul',at:ts(-30)});
 R('vh_pros','pr2',{name:'Élec Cévennes',trade:'Électricien',phone:'04 66 00 00 02',email:'',address:'Saint-Jean-du-Gard (fictif)',site:'',rating:5,used:true,note:'A posé le tableau commun.',by:'m-ines',at:ts(-40)});
 R('vh_pros','pr3',{name:'Plomberie Durand',trade:'Plombier',phone:'04 66 00 00 03',email:'',address:'Anduze (fictif)',site:'',rating:0,used:false,note:'',by:'m-zoe',at:ts(-10)});
 R('vh_rides','rd1',{dir:'aller',city:'Montpellier',date:dd(SAT-1),time:'18:00',seats:3,driver:'m-paul',note:'Départ gare Saint-Roch',pass:['m-zoe'],by:'m-paul'});
 R('vh_hist','h1',{title:'Signature de l’achat du hameau',date:dd(-720),text:'Tout le monde chez le notaire, puis pique-nique sur place pour fêter ça.',photos:['demo/maison-1'],by:'m-nadia',at:ts(-700)});
 R('vh_hist','h2',{title:'Premier week-end tous ensemble',date:dd(-680),text:'On a dormi à neuf dans la grange.',photos:['demo/groupe-1','demo/repas-1'],by:'m-hugo',at:ts(-670)});
 R('vh_hist','h3',{title:'La toiture bâchée avant l’hiver',date:dd(-400),text:'',photos:['demo/toit-1'],by:'m-paul',at:ts(-390)});
 R('vh_hist','h4',{title:'Les combles de Nadia isolés',date:dd(-12),text:'Premier gros chantier terminé !',photos:['demo/combles-1'],by:'m-nadia',at:ts(-11)});
 R('vh_book','bk1',{name:'Julie',text:'Quel week-end ! Merci pour l’accueil, la raclette et les fous rires sur l’échafaudage. Vivement le prochain.',photo:null,uid:'g-julie',guest:true,at:ts(-9,20)},is(-9,20));
 R('vh_book','bk2',{name:'Marc',text:'Première fois que je posais du placo… et ça tient ! Bravo à toute la bande.',photo:'demo/groupe-1',uid:'g-marc',guest:true,at:ts(-20,18)},is(-20,18));
 R('vh_book','bk3',{name:'Nadia',text:'Merci à tous les copains venus nous aider cet automne, on n’y serait jamais arrivés sans vous.',by:'m-nadia',member:true,at:ts(-30,21)},is(-30,21));
 R('vh_gstays','gs1',{name:'Julie',uid:'g-julie',from:dd(SAT),to:dd(SAT),dep:dd(SUN),note:'J’arrive en train vers 18 h',guest:true,at:ts(-1)},is(-1));
 // quoi de neuf
 var A=function(id,day,h,group,text,url,app,by,extra){var d={group:group,text:text,url:url,app:app,by:by,at:is(day,h)};for(var k in extra||{})d[k]=extra[k];R('activity',id,d,is(day,h))};
 A('a1',-3,9,'Votes','Paul lance un vote : Quel couvreur pour la toiture ?','/comptes-hameau/#votes','comptes','m-paul');
 A('a2',-3,20,'Remboursements','Sam a remboursé 40,00 € à Nadia','/comptes-hameau/#quotidien','comptes','m-sam');
 A('a3',-2,11,'Matériel','Hugo propose un achat : Perforateur pour les saignées (2 options)','/chantier-hameau/#materiel','chantier','m-hugo');
 A('a4',-2,18,'Journal','Lou, Sam : Dernières plaques posées dans la chambre (Appart Lou & Sam)','/chantier-hameau/#journal','chantier','m-lou',{photos:['demo/placo-1']});
 A('a5',-2,12,'Dépenses','Zoé a payé « Marché de Saint-Jean » : 35,60 € (quotidien)','/comptes-hameau/#quotidien','comptes','m-zoe');
 A('a6',-1,8,'Problèmes','⚠️ Urgent · Zoé signale : Fuite sous l’évier commun (Cuisine de la salle commune)','/vie-hameau/#problemes','vie','m-zoe');
 A('a7',-1,10,'Sondages','Hugo demande : Pizza ou raclette samedi soir ?','/vie-hameau/#sondages','vie','m-hugo');
 A('a8',-1,17,'Tâches','Lou : « Retirer l’ancien sol » (Appart Inès & Malik) → 70 % · Salon presque fini, reste le couloir','/chantier-hameau/#taches','chantier','m-lou');
 A('a9',-1,19,'Dépenses','Nadia a payé « Courses Intermarché » : 84,20 € (quotidien)','/comptes-hameau/#quotidien','comptes','m-nadia');
 A('a10',-4,15,'Réunions','Nadia propose une réunion : Assemblée de fin d’année (3 dates possibles)','/chantier-hameau/#reunions','chantier','m-nadia');
 A('a12',-1,12,'Séjours','Julie (invité) vient arrivée le '+dd(SAT).slice(8)+'/'+dd(SAT).slice(5,7)+', départ le '+dd(SUN).slice(8)+'/'+dd(SUN).slice(5,7),'/vie-hameau/#presences','chantier','');
 A('a11',-5,9,'Week-ends','Hugo propose un week-end chantier : Week-end placo et sols','/chantier-hameau/#weekends','chantier','m-hugo');
 return {kv:kv,welcome:[],admins:[{email:'lou@demo.lascep.fr'}],push_subs:[],guest_codes:[{code:'418205',label:'Les parents de Hugo',by:'m-hugo',used:1,expires:ts(25)}],guests:[]};
}

// ---------- faux serveur
function load(){var j=null;try{j=JSON.parse(RL.getItem(KEY))}catch(_){}if(!j||j.v!==VER||!j.t)j=null;
 if(!j){j={v:VER,day:dd(0),t:seed()};save(j)}return j}
function save(j){try{RL.setItem(KEY,JSON.stringify(j))}catch(e){console.warn('Démo : stockage plein',e)}}
function clone(x){return x==null?x:JSON.parse(JSON.stringify(x))}
function keyOf(t,r){return t==='kv'?r.coll+'\u0001'+r.id:t==='push_subs'?r.endpoint:t==='admins'?r.email:t==='guest_codes'?r.code:r.id}
var subs=[],bc=null;try{bc=new BroadcastChannel('scep-demo')}catch(_){}
function fire(p){subs.forEach(function(h){if(h.table===p.table)try{h.cb(p)}catch(e){console.error(e)}})}
if(bc)bc.onmessage=function(e){fire(e.data)};
function emit(ev,table,nw,old){var p={eventType:ev,table:table,schema:'public',commit_timestamp:new Date().toISOString(),new:nw||{},old:old||{},errors:null};setTimeout(function(){fire(p)},0);if(bc)try{bc.postMessage(p)}catch(_){}}
function P(v){return new Promise(function(r){setTimeout(function(){r(v)},0)})}
function Q(table){var f=[],ord=null,lim=null,rg=null,cols=null,op='select',pay=null;
 var api={
  select:function(c){if(op==='select')cols=c||'*';return api},
  eq:function(k,v){f.push(function(r){return r[k]===v});return api},neq:function(k,v){f.push(function(r){return r[k]!==v});return api},
  in:function(k,a){f.push(function(r){return (a||[]).indexOf(r[k])>=0});return api},
  gt:function(k,v){f.push(function(r){return r[k]>v});return api},gte:function(k,v){f.push(function(r){return r[k]>=v});return api},
  lt:function(k,v){f.push(function(r){return r[k]<v});return api},lte:function(k,v){f.push(function(r){return r[k]<=v});return api},
  is:function(k,v){f.push(function(r){return (r[k]==null?null:r[k])===v});return api},
  match:function(o){Object.keys(o).forEach(function(k){f.push(function(r){return r[k]===o[k]})});return api},
  order:function(k,o){ord=[k,!o||o.ascending!==false];return api},limit:function(n){lim=n;return api},range:function(a,b){rg=[a,b];return api},
  insert:function(r){op='insert';pay=r;return api},upsert:function(r){op='upsert';pay=r;return api},update:function(r){op='update';pay=r;return api},delete:function(){op='delete';return api},
  single:function(){return run().then(function(x){if(x.error)return x;var d=x.data||[];return d.length===1?{data:d[0],error:null}:{data:null,error:{message:'Aucune ligne',code:'PGRST116'}}})},
  maybeSingle:function(){return run().then(function(x){if(x.error)return x;return {data:(x.data||[])[0]||null,error:null}})},
  then:function(a,b){return run().then(a,b)},catch:function(b){return run().catch(b)},finally:function(b){return run().finally(b)}};
 var ok=function(r){return f.every(function(fn){return fn(r)})};
 function proj(r){if(!cols||cols==='*')return clone(r);var o={};cols.split(',').forEach(function(c){c=c.trim();if(c)o[c]=clone(r[c])});return o}
 function run(){return P(null).then(exec)}
 function exec(){var j=load(),Tb=j.t[table]||(j.t[table]=[]),i;
  if(op==='select'){var r=Tb.filter(ok);if(ord)r.sort(function(a,b){var x=a[ord[0]],y=b[ord[0]];return (x>y?1:x<y?-1:0)*(ord[1]?1:-1)});if(rg)r=r.slice(rg[0],rg[1]+1);if(lim!=null)r=r.slice(0,lim);return {data:r.map(proj),error:null,count:r.length}}
  if(op==='insert'||op==='upsert'){var Ls=Array.isArray(pay)?pay:[pay],out=[];
   for(i=0;i<Ls.length;i++){var row=clone(Ls[i]);if(table==='kv'&&!row.updated_at)row.updated_at=new Date().toISOString();var k=keyOf(table,row),ix=-1;for(var x=0;x<Tb.length;x++)if(keyOf(table,Tb[x])===k){ix=x;break}
    if(ix>=0){if(op==='insert')return {data:null,error:{message:'duplicate key value violates unique constraint',code:'23505'}};out.push(['UPDATE',row,Tb[ix]]);Tb[ix]=row}else{Tb.push(row);out.push(['INSERT',row,null])}}
   save(j);out.forEach(function(o){emit(o[0],table,o[1],o[2])});return {data:cols?out.map(function(o){return proj(o[1])}):null,error:null}}
  if(op==='update'){var hit=Tb.filter(ok);hit.forEach(function(x){Object.assign(x,clone(pay))});save(j);hit.forEach(function(x){emit('UPDATE',table,x,x)});return {data:null,error:null}}
  if(op==='delete'){var keep=[],gone=[];Tb.forEach(function(x){(f.length&&ok(x)?gone:keep).push(x)});j.t[table]=keep;save(j);gone.forEach(function(x){emit('DELETE',table,null,x)});return {data:null,error:null}}
  return {data:null,error:null}}
 return api}
// fichiers : les photos de démo sont dessinées, les fichiers ajoutés restent dans le navigateur
var BL={};
function toBlob(du){var p=du.split(','),m=(p[0].match(/:(.*?);/)||[])[1]||'application/octet-stream',b=atob(p[1]),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new Blob([a],{type:m})}
function urlFor(path){if(BL[path])return BL[path];var du=null;try{du=RL.getItem('scepdemo~f:'+path)}catch(_){}
 var b=du?toBlob(du):new Blob([art(path)],{type:'image/svg+xml'});return BL[path]=URL.createObjectURL(b)}
var STOR={upload:function(path,file){return new Promise(function(res){var fr=new FileReader();fr.onload=function(){try{RL.setItem('scepdemo~f:'+path,fr.result)}catch(e){BL[path]=URL.createObjectURL(file)}res({data:{path:path},error:null})};fr.onerror=function(){res({data:null,error:{message:'Fichier illisible'}})};fr.readAsDataURL(file)})},
 createSignedUrl:function(p){return P({data:{signedUrl:urlFor(p)},error:null})},
 createSignedUrls:function(ps){return P({data:(ps||[]).map(function(p){return {path:p,signedUrl:urlFor(p),error:null}}),error:null})},
 remove:function(){return P({data:[],error:null})},list:function(){return P({data:[],error:null})},
 getPublicUrl:function(p){return {data:{publicUrl:urlFor(p)}}},
 download:function(p){return fetch(urlFor(p)).then(function(r){return r.blob()}).then(function(b){return {data:b,error:null}})}};
var USER={id:'demo-lou',email:'lou@demo.lascep.fr',user_metadata:{},app_metadata:{}},SES={access_token:'demo',token_type:'bearer',user:USER};
function exitDemo(){try{sessionStorage.removeItem('scep-demo')}catch(_){}try{top.location.href='/la-scep/'}catch(_){location.href='/la-scep/'}}
function resetDemo(){var o=[];for(var i=0;i<RL.length;i++){var k=RL.key(i);if(k&&k.indexOf('scepdemo')===0)o.push(k)}o.forEach(function(k){RL.removeItem(k)});try{top.location.href='/la-scep/?demo=1'}catch(_){location.reload()}}
var CLIENT={
 auth:{getSession:function(){return P({data:{session:SES},error:null})},getUser:function(){return P({data:{user:USER},error:null})},
  onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}}},
  signInWithPassword:function(){return P({data:{session:SES,user:USER},error:null})},signUp:function(){return P({data:{session:SES,user:USER},error:null})},
  signOut:function(){exitDemo();return P({error:null})},updateUser:function(){return P({data:{user:USER},error:null})},resetPasswordForEmail:function(){return P({data:{},error:null})}},
 from:function(t){return Q(t)},
 rpc:function(n,a){a=a||{};var j,d=null;
  if(n==='is_member')d=true;else if(n==='is_guest')d=false;else if(n==='storage_usage')d={n:42,b:18400000};
  else if(n==='guest_admin'){j=load();d={codes:clone(j.t.guest_codes||[]),guests:clone(j.t.guests||[])}}
  else if(n==='guest_code_new'){j=load();d=String(100000+Math.floor(Math.random()*900000));(j.t.guest_codes=j.t.guest_codes||[]).push({code:d,label:a.p_label||'',by:a.p_by||'',used:0,expires:Date.now()+30*864e5});save(j)}
  else if(n==='guest_code_del'){j=load();j.t.guest_codes=(j.t.guest_codes||[]).filter(function(c){return c.code!==a.p_code});save(j)}
  return P({data:d,error:null})},
 functions:{invoke:function(n,o){var b=(o&&o.body)||{};if(n==='admin-password')return P({data:b.op==='whoami'?{admin:true}:{ok:true},error:null});return P({data:{ok:true,demo:true},error:null})}},
 storage:{from:function(){return STOR}},
 channel:function(){var ch={on:function(type,flt,cb){subs.push({table:(flt&&flt.table)||'kv',cb:cb});return ch},subscribe:function(cb){if(cb)setTimeout(function(){cb('SUBSCRIBED')},0);return ch},unsubscribe:function(){return P('ok')}};return ch},
 removeChannel:function(){return P('ok')},removeAllChannels:function(){return P([])}};
var MOCK={createClient:function(){return CLIENT}};
try{Object.defineProperty(window,'supabase',{get:function(){return MOCK},set:function(){},configurable:false})}catch(_){window.supabase=MOCK}
window.SCEP_DEMO_RESET=resetDemo;window.SCEP_DEMO_EXIT=exitDemo;

// ---------- photos de démo dessinées
function rnd(seed){var s=0;for(var i=0;i<seed.length;i++)s=(s*31+seed.charCodeAt(i))|0;return function(){s=(s*1103515245+12345)|0;return ((s>>>16)&0x7fff)/32768}}
function stones(x,y,w,h,r){var o='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#a8977f"/>';for(var yy=y+6;yy<y+h;yy+=22)for(var xx=x+4+((yy/22|0)%2)*14;xx<x+w-10;xx+=30){var c=['#bfae94','#9c8a70','#b4a286','#cbbca3','#8f7e66'][Math.floor(r()*5)];o+='<rect x="'+xx+'" y="'+yy+'" width="'+(22+r()*8|0)+'" height="'+(14+r()*5|0)+'" rx="5" fill="'+c+'"/>'}return o}
var SKY='<defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc0e3"/><stop offset="1" stop-color="#e6f0f5"/></linearGradient></defs><rect width="800" height="600" fill="url(#k)"/>';
var HILLS='<path d="M0 380 Q150 290 300 350 T600 320 T800 340 V600 H0z" fill="#7f9a5a"/><path d="M0 430 Q200 370 420 420 T800 400 V600 H0z" fill="#5f7d43"/>';
function house(r){return stones(220,280,360,220,r)+'<polygon points="200,285 400,170 600,285" fill="#b0573a"/><rect x="255" y="330" width="60" height="70" fill="#3b2f25"/><rect x="245" y="330" width="10" height="70" fill="#4d7a5a"/><rect x="315" y="330" width="10" height="70" fill="#4d7a5a"/><rect x="470" y="330" width="60" height="70" fill="#3b2f25"/><rect x="460" y="330" width="10" height="70" fill="#4d7a5a"/><rect x="530" y="330" width="10" height="70" fill="#4d7a5a"/><path d="M370 500 V430 a30 30 0 0 1 60 0 V500z" fill="#5b3c26"/>'}
function people(n,r){var o='';for(var i=0;i<n;i++){var x=110+i*(600/(n-1||1)),c=['#e8893a','#2E6A4E','#3E7C86','#6B5B8A','#B5541F','#2C4A6B','#c9671c','#8C7B66','#4A5A52'][i%9];o+='<circle cx="'+x+'" cy="'+(395-r()*20)+'" r="26" fill="#f1c9a5"/><rect x="'+(x-34)+'" y="'+(425-r()*20)+'" width="68" height="120" rx="30" fill="'+c+'"/>'}return o}
function art(path){var k=(String(path).split('/').pop()||'').split('-')[0],r=rnd(String(path)),s='';
 switch(k){
 case 'maison':s=SKY+HILLS+house(r)+'<circle cx="680" cy="110" r="45" fill="#f6d36b"/>';break;
 case 'groupe':s=SKY+HILLS+house(r)+'<rect y="470" width="800" height="130" fill="#6c8b4c"/>'+people(7,r);break;
 case 'toit':s=SKY+'<polygon points="0,600 0,260 800,120 800,600" fill="#9e4a31"/>';for(var y=0;y<12;y++)for(var x=0;x<20;x++){var yy=260-x*7+y*32+(y*12);s+='<path d="M'+(x*42)+' '+yy+' q21 -16 42 0" stroke="#7d3824" stroke-width="5" fill="none"/>'}s+=(path.indexOf('toit-1')>=0?'<polygon points="80,600 80,330 760,200 760,600" fill="#3d6fa0" opacity=".85"/><text x="420" y="420" font-family="system-ui" font-size="30" fill="#fff" text-anchor="middle">bâche</text>':'')+'<rect x="560" y="70" width="60" height="110" fill="#8a7a66"/>';break;
 case 'combles':s='<rect width="800" height="600" fill="#6b5640"/><polygon points="0,600 400,60 800,600" fill="#c9a66b"/>';for(var i=0;i<14;i++)s+='<path d="M'+(60+i*50)+' 600 q10 -40 25 -10 t25 -20" stroke="#b08a50" stroke-width="6" fill="none"/>';s+='<polygon points="0,600 400,60 410,60 20,600" fill="#5a442f"/><polygon points="800,600 400,60 390,60 780,600" fill="#5a442f"/>';break;
 case 'placo':s='<rect width="800" height="600" fill="#ddd9d2"/>';for(var i=0;i<6;i++)s+='<rect x="'+(i*135+5)+'" y="20" width="130" height="470" fill="#e9e7e2" stroke="#c4c0b8" stroke-width="3"/><path d="M'+(i*135+70)+' 60 v400" stroke="#d6d2ca" stroke-dasharray="4 18" stroke-width="4"/>';s+='<rect y="490" width="800" height="110" fill="#8b6c4c"/><path d="M600 600 L660 260 M700 600 L750 260 M640 470 h80 M650 400 h80 M660 330 h80" stroke="#a37a3a" stroke-width="10"/>';break;
 case 'chantier':s=SKY+stones(60,120,680,480,r);for(var i=0;i<5;i++)s+='<rect x="'+(90+i*150)+'" y="100" width="10" height="500" fill="#c0c4c8"/>';for(var j=0;j<4;j++)s+='<rect x="80" y="'+(180+j*110)+'" width="640" height="12" fill="#d7a64a"/>';s+='<path d="M90 160 L240 270 M240 160 L390 270 M390 290 L540 380" stroke="#c0c4c8" stroke-width="6"/>';
  if(path.indexOf('chantier-2')>=0){s=SKY+HILLS+'<rect x="120" y="330" width="420" height="150" fill="#f2f0ea" stroke="#bbb" stroke-width="4"/>';for(var i=0;i<8;i++)s+='<rect x="'+(130+i*6)+'" y="'+(318-i*12)+'" width="400" height="12" fill="#eceae4" stroke="#c4c0b8"/>';s+=people(3,r)}break;
 case 'sol':s='<rect width="800" height="600" fill="#cfc6b6"/>';var lim=path.indexOf('sol-2')>=0?560:240;for(var y=0;y<8;y++)for(var x=0;x<11;x++){var xx=x*75,yy=y*75;if(xx>lim)s+='<rect x="'+(xx+3)+'" y="'+(yy+3)+'" width="69" height="69" fill="'+(x%2^y%2?'#b8644a':'#c47658')+'"/>';else s+='<circle cx="'+(xx+r()*70)+'" cy="'+(yy+r()*70)+'" r="'+(3+r()*8)+'" fill="#a99f8e"/>'}s+='<rect x="'+(lim-80)+'" y="380" width="90" height="110" rx="10" fill="#2f6f9f"/><path d="M'+(lim-80)+' 380 q45 -50 90 0" stroke="#333" stroke-width="5" fill="none"/>';break;
 case 'carrelage':s='<rect width="800" height="600" fill="#e9eef0"/>';for(var y=0;y<10;y++)for(var x=0;x<14;x++)s+='<rect x="'+(x*60+2)+'" y="'+(280+y*34)+'" width="56" height="30" fill="'+(r()>.5?'#cfdde3':'#bfd1d9')+'"/>';s+='<rect x="0" y="0" width="800" height="270" fill="#f7f7f5"/>';for(var x=0;x<16;x++)s+='<rect x="'+(x*50+2)+'" y="150" width="46" height="46" fill="#d9e4e8"/>';break;
 case 'elec':s='<rect width="800" height="600" fill="#d8d3cb"/><rect x="230" y="90" width="340" height="420" rx="14" fill="#f4f4f2" stroke="#999" stroke-width="4"/>';for(var y=0;y<4;y++)for(var x=0;x<9;x++)s+='<rect x="'+(255+x*34)+'" y="'+(130+y*90)+'" width="26" height="60" rx="3" fill="#fff" stroke="#888"/><rect x="'+(262+x*34)+'" y="'+(140+y*90)+'" width="12" height="18" fill="'+(r()>.85?'#d33':'#2E6A4E')+'"/>';break;
 case 'salle':s='<rect width="800" height="600" fill="#efe4d0"/><rect y="440" width="800" height="160" fill="#9b7a55"/><rect x="150" y="330" width="500" height="30" fill="#6b4a2f"/><rect x="170" y="360" width="20" height="120" fill="#6b4a2f"/><rect x="610" y="360" width="20" height="120" fill="#6b4a2f"/><rect x="560" y="80" width="160" height="200" fill="#a9d1ea" stroke="#6b4a2f" stroke-width="10"/>';break;
 case 'repas':s='<rect width="800" height="600" fill="#6c8b4c"/><rect x="80" y="160" width="640" height="300" rx="16" fill="#e9dcc2"/>';for(var i=0;i<8;i++){var x=150+(i%4)*165,y=i<4?220:400;s+='<circle cx="'+x+'" cy="'+y+'" r="38" fill="#fff" stroke="#ccc" stroke-width="3"/><circle cx="'+x+'" cy="'+y+'" r="22" fill="'+['#e8893a','#c9671c','#7f9a5a','#d9b24c'][i%4]+'"/>'}s+='<ellipse cx="400" cy="310" rx="80" ry="40" fill="#b0573a"/>';break;
 case 'fuite':s='<rect width="800" height="600" fill="#e8e2d6"/><rect x="150" y="170" width="500" height="380" fill="#c9b79b" stroke="#8b7355" stroke-width="6"/><rect x="160" y="180" width="480" height="360" fill="#3b342c"/><path d="M400 180 V300 q0 40 -50 40 H300" stroke="#bbb" stroke-width="22" fill="none"/>';for(var i=0;i<5;i++)s+='<path d="M'+(330+r()*40)+' '+(370+i*30)+' q-8 14 0 20 q8 -6 0 -20" fill="#4aa3df"/>';s+='<ellipse cx="340" cy="510" rx="90" ry="22" fill="#2f6f9f"/>';break;
 case 'doc':s='<rect width="800" height="600" fill="#d9dde0"/><rect x="230" y="40" width="340" height="520" fill="#fff" stroke="#bbb" stroke-width="3"/><rect x="265" y="80" width="200" height="18" fill="#2c4a6b"/>';for(var i=0;i<16;i++)s+='<rect x="265" y="'+(125+i*24)+'" width="'+(200+r()*70|0)+'" height="8" fill="#c9cfd4"/>';break;
 default:s=SKY+HILLS+house(r)}
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" width="800" height="600">'+s+'<rect x="616" y="560" width="176" height="30" rx="15" fill="rgba(255,255,255,.75)"/><text x="704" y="581" text-anchor="middle" font-family="system-ui,sans-serif" font-size="15" fill="#333">Photo de démo</text></svg>'}

// ---------- bandeau et visite guidée (uniquement dans la page principale)
if(window.top!==window||!/^\/la-scep\/?$/.test(location.pathname))return;
var ST=[
 ['accueil','Bienvenue dans la démo','Tout est inventé ici : un hameau fictif, huit habitants et quelques mois de chantier. Tu joues Lou, qui vit dans l’appart Lou & Sam. Ce que tu fais reste sur ton appareil : clique partout, rien ne casse.'],
 ['accueil','La barre du bas','Quatre onglets pour l’essentiel : l’Accueil, Je viens (présences, repas, corvées), le Chantier et l’Argent. Tous les autres outils, comme les votes, les sondages, les problèmes ou les documents, sont rangés dans Plus. Une pastille rouge compte ce qui attend ta réponse ; en entrant, une carte liste ces choses une par une : touche-en une pour y aller.',{top:'#bot:not([hidden]),#side'}],
 ['accueil','Le mur du chantier','En haut de l’accueil, l’avancement du chantier se monte comme un mur en pierres sèches : une pierre de plus à chaque tâche avancée. Touche-le pour voir les tâches, ou « Voir le plan ». Pendant un week-end chantier, l’accueil change : d’abord qui est là, les tâches du jour et qui cuisine.',{top:'#hc-avancement'}],
 ['accueil','À faire pour toi','Tout ce qui t’attend, dans une seule liste triée : en rouge les urgences, en jaune les questions et les réponses à donner, en vert tes tâches. Lou n’a pas encore voté pour le couvreur ni répondu au sondage : on peut répondre directement d’ici.',{top:'#hc-todo'}],
 ['accueil','Annoncer sa venue','La carte du week-end permet de dire en deux gestes quel jour tu arrives, quand tu repars et si tu viens avec des invités.',{txt:'week-end'}],
 ['accueil','Le bouton +','Il ajoute n’importe quoi depuis n’importe où : une dépense, des courses, une tâche, une présence, une réunion. Pour une photo, ton téléphone te laisse choisir : en prendre une ou en reprendre dans ta galerie.',{top:'#fab'}],
 ['accueil','La dernière photo','La photo la plus récente du journal de chantier s’affiche en grand, avec sa légende. Touche-la pour voir toutes les photos, de la plus récente à la plus ancienne.',{top:'#hc-photo'}],
 ['accueil','Ton accueil, à ta façon','Tout en bas, « Personnaliser l’accueil » : choisis les cartes à afficher et leur ordre. Ça ne change rien pour les autres.',{top:'[data-hp]'}],
 ['accueil','Actualiser','Sur téléphone, tire n’importe quelle page vers le bas depuis tout en haut : une flèche apparaît, et la page se recharge quand tu lâches.'],
 ['accueil','Quoi de neuf et recherche','La cloche résume tout ce qui s’est passé depuis ta dernière visite, rangé par rubrique. La loupe cherche partout : une dépense, une tâche, un artisan, une décision, une discussion. Sous les nouvelles, les messages et les photos, 🙂 permet de réagir sans écrire.',{top:'#bBell'}],
 ['argent/soldes','Qui doit quoi','Le solde de chacun et de chaque appartement. Positif : on te doit de l’argent. « Qui doit quoi » calcule le plus petit nombre de virements pour tout équilibrer.'],
 ['argent/quotidien','Les dépenses du quotidien','Courses, repas, gaz : partagés à parts égales entre les personnes cochées. Les habitués sont cochés d’office, Jules (occasionnel) ne l’est pas. Ajoute une dépense et regarde les soldes bouger.'],
 ['argent/travaux','Les travaux','Les achats du chantier sont partagés aux tantièmes de chaque appartement, et suivis à part des dépenses du quotidien.'],
 ['argent/budget','Le budget des travaux','Poste par poste, ce qui a été dépensé face à ce qui était prévu. Tout le monde est prévenu quand un poste dépasse 90 %.'],
 ['chantier/taches','Les tâches du chantier','Rangées par zone : chaque appartement, les parties communes, l’administratif. Une tâche peut partir d’un modèle (placo, carrelage…) avec ses étapes à cocher, et être marquée urgente ou facile.'],
 ['chantier/taches','Dire où on en est','Sur une tâche sans étapes, « Où on en est ? » note l’avancement en pourcentage, avec un mot sur ce qui a été fait. Chez Inès et Malik, le sol est retiré à 70 %.',{app:'chantier',sel:'[data-a="tprog"]',pick:'a-clem'}],
 ['chantier/taches','La fiche d’une tâche','Touche une tâche : sa fiche s’ouvre avec qui s’en occupe, quand, l’avancement, les photos avant/après, le matériel et le journal. Le bouton « Modifier » ouvre le formulaire. Et si tu supprimes par erreur, « Annuler » rattrape tout pendant quelques secondes.',{app:'chantier',sel:'li[data-a="task"]',pick:'a-alex'}],
 ['outils','La page Plus','Tous les autres outils, rangés en tuiles : Le lieu, Chantier, Vie ensemble, Décider, Au quotidien, Réglages. Les tuiles orange marquées NOUVEAU viennent d’arriver. Une pastille montre où quelque chose t’attend.',{top:'#home .tools'}],
 ['lieu/plan','Le plan du hameau','Touche un appartement pour voir ses pièces. Chez Lou et Sam, passe de « Aujourd’hui » à « Demain ✨ » pour voir ce que deviendra la grange, ou « Comparer » pour glisser de l’un à l’autre. Une pastille orange compte les tâches en cours dans chaque pièce.',{top:'#home .pv'}],
 ['lieu/plan','Dessiner un plan','« Modifier ce plan » ouvre l’éditeur : on pose des pièces, on les étire du doigt ou on tape leurs mesures, on ajoute portes, fenêtres, prises et poêle. On peut repasser par-dessus le PDF de l’archi après l’avoir mis à l’échelle.'],
 ['atelier/fiches','Les fiches pratiques','Les bonnes méthodes du hameau, étape par étape, avec les erreurs à éviter et qui sait faire. Certaines sont visibles des bénévoles.'],
 ['atelier/calcul','Le calculateur','Choisis un ouvrage et une pièce du plan : les mesures se remplissent toutes seules, et la liste du matériel part en un geste dans les achats.'],
 ['ensemble/fetes','Les fêtes','Qui vient, et qui ramène quoi : touche « Je m’en occupe ». Les anniversaires reviennent tout seuls chaque année.'],
 ['ensemble/chiffres','Le hameau en chiffres','L’avancement, les week-ends, les bénévoles, les dépenses… Et une rétrospective à montrer à tout le monde.'],
 ['atelier/benevoles','Les bénévoles','Leurs savoir-faire, leurs venues, et un message tout prêt pour les inviter au prochain week-end.'],
 ['decider/idees','La boîte à idées','Propose une idée pour le hameau ou pour l’appli, vote 👍 pour celles des autres, et suis ce qu’elles deviennent.'],
 ['decider/discussions','Les discussions','Chaque tâche, problème, achat et réunion a son bouton 💬 Discussion. Écris @prénom pour poser une question : la personne est prévenue, et la question apparaît en haut de son accueil. Ici, toutes les discussions, les plus récentes d’abord.'],
 ['chantier/weekends','Les week-ends chantier','Chacun dit s’il vient. « Préparer le week-end » rassemble les tâches, le matériel et qui sera là, puis un compte rendu garde la trace de ce qui a été fait.'],
 ['chantier/photos','Photos et journal','Les photos racontent l’avancement. Pour chaque tâche, on choisit une photo « avant » et une « après », et on peut tout télécharger par période.'],
 ['chantier/materiel','Le matériel','La liste d’achat, le calculateur de quantités (placo, carrelage, isolant, enduit…) et les achats à valider : ici, chacun vote pour choisir le perforateur.',{app:'chantier',sel:'[data-a="calc"]'}],
 ['vie/presences','Qui est là ?','Un seul calendrier pour les présences, les séjours, les invités et les jours de chantier. Touche un jour pour dire si tu es là.'],
 ['vie/repas','Repas et courses','On se propose pour cuisiner, on note le menu, et la liste de courses se remplit au fil de la semaine.'],
 ['vie/corvees','Les corvées du dimanche','Un binôme fait toutes les corvées du dimanche. L’appli le choisit parmi les présents, en tournant pour que tout le monde y passe.'],
 ['vie/problemes','Signaler un problème','Une fuite, une panne : on le signale avec une photo, tout le monde est prévenu, et on voit qui s’en occupe jusqu’à la réparation.'],
 ['vie/livre','Le livre d’or','Les mots laissés par les invités depuis leur espace, et les vôtres. Un souvenir, un merci, une anecdote du chantier.'],
 ['vie/histoire','L’histoire du hameau','Les grandes étapes du projet en photos. Le diaporama est fait pour montrer le hameau aux visiteurs : essaie-le.',{app:'vie',sel:'[data-a="histshow"]'}],
 ['decider/sondages','Les sondages','Pour les petites questions du quotidien : une personne, une voix. Pizza ou raclette samedi soir ?'],
 ['decider/votes','Les votes aux tantièmes','Pour les décisions de la copro : chaque voix pèse les tantièmes de son appartement. On peut changer d’avis jusqu’à la clôture.'],
 ['decider/reunions','Les réunions','On propose plusieurs dates, chacun dit ce qui lui convient, et le compte rendu alimente le registre des décisions.'],
 ['decider/decisions','Le registre des décisions','Toutes les décisions au même endroit. Quand on en écrit une nouvelle, l’appli rappelle ce qui a déjà été décidé sur le même sujet.'],
 ['vie/invites','Les invités','Un code à 6 chiffres ouvre aux invités un espace simple : la fiche d’accueil, les photos et les avant / après, les tâches faciles, le livre d’or, les courses et le covoiturage.'],
 ['vie/presences','Quand les invités viennent','Les invités annoncent eux-mêmes leur venue depuis leur espace. Ici, Julie vient ce week-end : elle apparaît avec la mention « invité » dans le calendrier, les lits, les repas et sur l’accueil.',{app:'vie',sel:'tr.gst'}],
 ['accueil','Ton menu','En touchant ton prénom : les réglages, ta couleur et ton avatar (une cinquantaine au choix, ou ton propre emoji), les notifications et les sauvegardes Excel de toutes les données.',{top:'#bWho'}],
 ['accueil','À toi de jouer','La visite est finie. Ajoute une dépense, coche une étape, signale un problème : rien ne quitte ton appareil. Le bandeau « Démo » en haut permet de relancer la visite, de tout remettre à zéro ou de quitter la démo.']];
var CSS='.dmB{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2100;display:flex;gap:4px;align-items:center;background:#e8893a;color:#2a1405;border-radius:20px;padding:3px 4px 3px 12px;font:700 13px/1 system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.2)}.dmB button{border:0;background:rgba(255,255,255,.55);color:#2a1405;border-radius:16px;padding:6px 10px;font:600 12px system-ui,sans-serif;cursor:pointer}'+
 '.dmM{position:fixed;top:44px;left:50%;transform:translateX(-50%);z-index:2101;background:#fff;color:#1b2226;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:6px;display:grid;min-width:230px}.dmM button{border:0;background:none;text-align:left;padding:12px 14px;font:15px system-ui,sans-serif;border-radius:10px;cursor:pointer;color:inherit}.dmM button:hover{background:#f1f4f5}'+
 '.dmT{position:fixed;left:50%;transform:translateX(-50%);bottom:88px;width:min(460px,calc(100vw - 20px));z-index:2000;background:#1b2226;color:#fff;border-radius:16px;padding:14px 16px 12px;box-shadow:0 12px 34px rgba(0,0,0,.4);font:15px/1.45 system-ui,sans-serif}.dmT h3{margin:0 0 4px;font-size:17px}.dmT p{margin:0 0 10px}.dmT .dmR{display:flex;gap:8px;align-items:center}.dmT small{opacity:.6;margin-right:auto}.dmT button{border:0;border-radius:10px;padding:9px 14px;font:600 14px system-ui,sans-serif;cursor:pointer}.dmT .n{background:#e8893a;color:#2a1405}.dmT .g{background:rgba(255,255,255,.14);color:#fff}.dmT .x{position:absolute;top:6px;right:8px;background:none;color:#fff;font-size:22px;padding:4px 8px}'+
 '@media(min-width:900px){.dmT{bottom:24px}}';
var DH='.dmHi{outline:3px solid #e8893a!important;outline-offset:3px;border-radius:10px;box-shadow:0 0 0 9px rgba(232,137,58,.3)!important;transition:box-shadow .3s}';
function css(doc,t,id){if(doc.getElementById(id))return;var s=doc.createElement('style');s.id=id;s.textContent=t;(doc.head||doc.documentElement).appendChild(s)}
var cur=-1,card=null,hiEl=null,tmr=0;
var keep=0;function unhi(){if(hiEl)try{hiEl.classList.remove('dmHi')}catch(_){}hiEl=null;clearTimeout(tmr);clearInterval(keep)}
function appFrame(app){var l=document.querySelectorAll('iframe');for(var i=0;i<l.length;i++)if((l[i].src||'').indexOf('/'+app+'-hameau/')>=0)return l[i];return null}
function findHi(h){if(!h)return null;var el=null,i,l;
 if(h.top){l=h.top.split(',');for(i=0;i<l.length&&!el;i++){var c=document.querySelector(l[i]);if(c&&c.getClientRects().length)el=c}}
 else if(h.txt){l=document.querySelectorAll('#home .card');for(i=0;i<l.length;i++)if(l[i].getClientRects().length&&l[i].textContent.indexOf(h.txt)>=0){el=l[i];break}}
 else if(h.app){var f=appFrame(h.app);try{var d=f&&f.contentDocument;if(d){css(d,DH,'dmHiCss');if(h.pick){var se=[].slice.call(d.querySelectorAll('select')).filter(function(x){return x.querySelector('option[value="'+h.pick+'"]')})[0];if(se&&se.value!==h.pick){se.value=h.pick;se.dispatchEvent(new Event('change',{bubbles:true}));se.dispatchEvent(new Event('input',{bubbles:true}))}}el=d.querySelector(h.sel)}}catch(_){}}
 return el}
function hilite(h,tries){unhi();if(!h)return;var el=findHi(h);if(!el){if((tries||0)<14)tmr=setTimeout(function(){hilite(h,(tries||0)+1)},300);return}
 hiEl=el;el.classList.add('dmHi');try{el.scrollIntoView({block:'center',behavior:'smooth'})}catch(_){}
 keep=setInterval(function(){if(hiEl&&hiEl.isConnected)return;var e2=findHi(h);if(e2){hiEl=e2;e2.classList.add('dmHi')}},700)}
function show(i){cur=i;var s=ST[i];if(!s)return endTour();try{FS.setItem('demo-tour',String(i))}catch(_){}
 var want='#'+s[0];if(location.hash!==want)location.hash=want;
 if(!card){card=document.createElement('div');card.className='dmT';card.setAttribute('role','dialog');card.setAttribute('aria-live','polite');document.body.appendChild(card);
  card.addEventListener('click',function(e){var b=e.target.closest('[data-t]');if(!b)return;var a=b.dataset.t;if(a==='n')show(cur+1);else if(a==='p')show(cur-1);else if(a==='x')endTour();else if(a==='r')resetDemo()})}
 var last=i===ST.length-1;
 card.innerHTML='<button class="x" data-t="x" aria-label="Fermer la visite">×</button><h3>'+s[1]+'</h3><p>'+s[2]+'</p><div class="dmR"><small>'+(i+1)+' / '+ST.length+'</small>'+(i?'<button class="g" data-t="p">Précédent</button>':'')+(last?'<button class="g" data-t="r">Remettre à zéro</button><button class="n" data-t="x">Terminer</button>':'<button class="n" data-t="n">Suivant</button>')+'</div>';
 unhi();tmr=setTimeout(function(){hilite(s[3],0)},700)}
function endTour(){unhi();if(card){card.remove();card=null}cur=-1;try{FS.setItem('demo-tour','done')}catch(_){}}
window.SCEP_DEMO_TOUR=function(i){show(i||0)};
function bar(){var b=document.createElement('div');b.className='dmB';b.innerHTML='Démo<button data-d="menu" aria-haspopup="true">Options</button>';document.body.appendChild(b);var m=null;
 b.addEventListener('click',function(e){if(!e.target.closest('[data-d]'))return;if(m){m.remove();m=null;return}m=document.createElement('div');m.className='dmM';
  m.innerHTML='<button data-o="tour">Lancer la visite guidée</button><button data-o="reset">Remettre la démo à zéro</button><button data-o="exit">Quitter la démo</button>';document.body.appendChild(m);
  m.addEventListener('click',function(ev){var o=ev.target.closest('[data-o]');if(!o)return;m.remove();m=null;if(o.dataset.o==='tour')show(0);else if(o.dataset.o==='reset')resetDemo();else exitDemo()})})}
function boot(){css(document,CSS+DH,'dmCss');bar();var t=null;try{t=FS.getItem('demo-tour')}catch(_){}if(t==='done')return;var w=0;(function wait(){var hn=document.querySelector('.hn-bd');if(w++<60&&(w<8||hn&&hn.getClientRects().length)){setTimeout(wait,500);return}show(t&&!isNaN(+t)?+t:0)})()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
