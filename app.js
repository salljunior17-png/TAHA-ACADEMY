const letters = [
 ['ا','Alif','ا'],['ب','Bā','بَ'],['ت','Tā','تَ'],['ث','Thā','ثَ'],['ج','Jīm','جَ'],['ح','Ḥā','حَ'],['خ','Khā','خَ'],
 ['د','Dāl','دَ'],['ذ','Dhāl','ذَ'],['ر','Rā','رَ'],['ز','Zāy','زَ'],['س','Sīn','سَ'],['ش','Shīn','شَ'],['ص','Ṣād','صَ'],
 ['ض','Ḍād','ضَ'],['ط','Ṭā','طَ'],['ظ','Ẓā','ظَ'],['ع','ʿAyn','عَ'],['غ','Ghayn','غَ'],['ف','Fā','فَ'],['ق','Qāf','قَ'],
 ['ك','Kāf','كَ'],['ل','Lām','لَ'],['م','Mīm','مَ'],['ن','Nūn','نَ'],['ه','Hā','هَ'],['و','Wāw','وَ'],['ي','Yā','يَ']
];
const lessons = [
 {title:'Les piliers de l’islam',category:'Fondements',intro:'L’islam repose sur cinq piliers fondamentaux qui structurent la pratique du musulman.',steps:['L’attestation de foi : témoigner qu’il n’y a de divinité digne d’adoration qu’Allah et que Muhammad ﷺ est Son Messager.','Accomplir les cinq prières obligatoires.','S’acquitter de la zakāt lorsque ses conditions sont réunies.','Jeûner le mois de Ramadan.','Accomplir le pèlerinage à la Maison sacrée pour celui qui en a la capacité.'],note:'Apprenez les cinq piliers dans l’ordre et retenez leur sens. La capacité et les conditions propres à certains piliers sont expliquées dans les cours détaillés.'},
 {title:'Les ablutions (wuḍūʾ)',category:'Purification',intro:'Le wuḍūʾ est une purification rituelle nécessaire à la prière dans les situations où il est requis.',steps:['Avoir l’intention dans le cœur.','Laver les mains.','Rincer la bouche et le nez.','Laver le visage.','Laver les bras jusqu’aux coudes.','Passer les mains mouillées sur la tête.','Laver les pieds jusqu’aux chevilles.'],note:'Cette présentation est un aperçu pédagogique. Les obligations, sunnas et modalités détaillées sont étudiées selon le madhhab mālikite.'},
 {title:'Comment accomplir la prière',category:'Prière',intro:'La prière comporte des conditions, des piliers et des actes recommandés. Voici une première vue d’ensemble.',steps:['Se purifier et vérifier l’entrée de l’heure.','Se tourner vers la qibla et couvrir la nudité rituelle.','Formuler l’intention dans le cœur.','Commencer par le takbīr d’entrée.','Réciter, s’incliner puis se redresser.','Se prosterner, s’asseoir et poursuivre les unités de prière.','Terminer la prière par le salām selon les règles étudiées.'],note:'Les détails des piliers et obligations de la prière seront enseignés progressivement selon l’école mālikite.'},
 {title:'Les cinq prières quotidiennes',category:'Prière',intro:'Le musulman accomplit cinq prières obligatoires chaque jour et nuit.',steps:['Ṣubḥ : deux unités (rakʿāt).','Ẓuhr : quatre unités.','ʿAṣr : quatre unités.','Maghrib : trois unités.','ʿIshāʾ : quatre unités.'],note:'Les horaires varient selon la date et le lieu. Vérifiez les horaires locaux de votre ville.'},
 {title:'Les grandes ablutions (ghusl)',category:'Purification',intro:'Le ghusl est le lavage rituel complet qui est obligatoire dans des situations précises.',steps:['Avoir l’intention de lever l’état d’impureté majeure.','Faire parvenir l’eau à l’ensemble du corps.','Veiller à ne laisser aucune partie du corps sans eau.','Respecter les modalités et obligations détaillées étudiées en cours.'],note:'Les causes qui rendent le ghusl obligatoire et ses obligations précises seront détaillées dans le cours de fiqh mālikite.'},
 {title:'Le jeûne du Ramadan',category:'Adoration',intro:'Le jeûne de Ramadan est une adoration obligatoire pour le musulman remplissant les conditions requises.',steps:['Avoir l’intention du jeûne selon les règles applicables.','S’abstenir de ce qui rompt le jeûne de l’aube au coucher du soleil.','Préserver sa langue, son comportement et ses actes.','Rompre le jeûne au coucher du soleil.'],note:'Les personnes dispensées, les jours à rattraper et les actes qui invalident le jeûne sont étudiés dans une leçon spécifique.'},
 {title:'La zakāt',category:'Adoration',intro:'La zakāt est une obligation financière qui purifie les biens lorsque les conditions sont réunies.',steps:['Identifier les biens concernés par la zakāt.','Vérifier le seuil légal (niṣāb) et les conditions de temps applicables.','Calculer le montant dû selon la catégorie de biens.','Remettre la zakāt aux bénéficiaires autorisés.'],note:'Le calcul dépend du type de bien. Demandez une étude précise de votre situation avant de calculer un montant.'},
 {title:'Le pèlerinage (ḥajj)',category:'Adoration',intro:'Le ḥajj est un pilier de l’islam pour celui qui en a la capacité et remplit les conditions.',steps:['Apprendre les conditions et les rites avant le départ.','Entrer en état de sacralisation (iḥrām) au lieu prescrit.','Accomplir les rites dans leur ordre et leurs temps.','Respecter les interdictions de l’iḥrām et les règles propres à chaque rite.'],note:'Le ḥajj comporte des piliers, obligations et sunnas. Une formation complète est nécessaire avant le voyage.'},
 {title:'La prière funéraire (ṣalāt al-janāza)',category:'Prière',intro:'La prière funéraire est une prière particulière accomplie pour le musulman décédé.',steps:['Se tenir debout lorsque l’on en a la capacité.','Formuler l’intention de prier pour le défunt.','Prononcer les takbīr selon la modalité enseignée.','Faire les invocations pour le défunt.','Terminer par le salām selon la pratique étudiée.'],note:'Les formulations, positions et divergences de détail sont expliquées dans le cours de fiqh.'},
 {"title":"La profession de foi (shahāda)","category":"Foi","intro":"La shahāda est le témoignage fondamental de l’islam. Il faut apprendre ses mots et comprendre leur sens.","steps":["أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللهُ : aucune divinité ne mérite l’adoration sauf Allah.","وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللهِ : Muhammad ﷺ est le Messager d’Allah.","Comprendre que l’adoration doit être vouée à Allah seul.","Suivre le Messager ﷺ avec sincérité et conformément à la Sunna.","Mettre ce témoignage en pratique dans sa vie quotidienne."],"note":"Exemple : invoquer Allah directement et accomplir les actes d’adoration avec sincérité."},
 {"title":"Les six piliers de la foi","category":"Foi","intro":"La foi comprend six fondements que le musulman apprend et confirme.","steps":["Croire en Allah.","Croire en Ses anges.","Croire en Ses livres révélés.","Croire en Ses messagers.","Croire au Jour dernier.","Croire au destin, dans ce qui est bon et ce qui semble difficile."],"note":"Exemple : se rappeler qu’Allah connaît nos actes et que nous aurons à répondre de nos choix."},
 {"title":"La pureté : eau et impuretés","category":"Purification","intro":"La purification concerne le corps, les vêtements et le lieu de prière.","steps":["Apprendre à reconnaître une impureté réelle.","Retirer l’impureté du corps, du vêtement ou de l’endroit concerné.","Utiliser une eau appropriée selon les règles étudiées.","Vérifier la propreté avant la prière.","Demander au professeur les cas particuliers."],"note":"Exemple : si une impureté atteint un vêtement, nettoyer la zone concernée avant de prier."},
 {"title":"Ce qui annule les ablutions","category":"Purification","intro":"Connaître les causes qui imposent de renouveler le wuḍūʾ aide à préserver sa prière.","steps":["Étudier les causes d’annulation selon le madhhab mālikite.","Distinguer le doute de la certitude.","Renouveler les ablutions lorsqu’une cause certaine est survenue.","Ne pas céder aux pensées répétitives sans preuve.","Poser les questions particulières à un enseignant."],"note":"Exemple : ne pas interrompre sa prière sur la base d’un simple doute non confirmé."},
 {"title":"Les conditions de validité de la prière","category":"Prière","intro":"Avant de prier, le musulman vérifie les conditions requises.","steps":["Vérifier l’entrée du temps de la prière.","Être en état de purification rituelle.","Retirer les impuretés selon les règles.","Couvrir la nudité rituelle requise.","S’orienter vers la qibla lorsque cela est possible.","Avoir l’intention dans le cœur."],"note":"Exemple : préparer un endroit propre et vérifier l’heure avant de commencer."},
 {"title":"Les piliers de la prière","category":"Prière","intro":"Les piliers sont les éléments essentiels de la prière. Leur étude détaillée suit l’enseignement mālikite.","steps":["Apprendre la station debout pour celui qui en est capable.","Étudier le takbīr d’entrée et la récitation requise.","Apprendre l’inclinaison et le redressement.","Apprendre la prosternation et la position assise.","Étudier la salutation finale et l’ordre des actes."],"note":"Introduction pédagogique : les formulations exactes et les cas d’oubli doivent être étudiés avec un professeur mālikite."},
 {"title":"Les actes recommandés dans la prière","category":"Prière","intro":"Les actes recommandés embellissent la prière sans être confondus avec ses piliers.","steps":["Apprendre les invocations d’ouverture enseignées.","Réciter avec calme et concentration.","Respecter la quiétude dans chaque posture.","Apprendre les invocations de l’inclinaison et de la prosternation.","Éviter la précipitation et les gestes inutiles."],"note":"Exemple : prendre le temps de se stabiliser dans l’inclinaison avant de se relever."},
 {"title":"La mosquée : règles et bienséance","category":"Comportement","intro":"La mosquée est un lieu d’adoration, de connaissance et de tranquillité.","steps":["Entrer avec respect et éviter de déranger les fidèles.","Préserver la propreté et les équipements.","Mettre en silence les appareils qui dérangent.","Éviter les conversations qui troublent la prière.","Respecter les rangs et les consignes de l’imam."],"note":"Exemple : arriver tôt, ranger ses chaussures et laisser un passage libre."},
 {"title":"La bonté envers les parents","category":"Comportement","intro":"La bienfaisance envers les parents fait partie des grandes obligations morales de l’islam.","steps":["Leur parler avec douceur et respect.","Les aider dans les besoins licites du quotidien.","Éviter les paroles blessantes et l’impatience.","Faire des invocations pour eux.","Garder un comportement respectueux même en cas de désaccord."],"note":"Exemple : aider à la maison et prendre régulièrement de leurs nouvelles."},
 {"title":"Les droits du voisin","category":"Comportement","intro":"Le bon voisinage protège la paix et renforce les liens dans la communauté.","steps":["Ne pas nuire au voisin par les paroles ou les actes.","Respecter son repos et son intimité.","L’aider lorsqu’il traverse une difficulté, selon ses moyens.","Le saluer avec courtoisie.","Éviter les conflits et rechercher une réconciliation juste."],"note":"Exemple : baisser le volume sonore et proposer son aide à un voisin malade."},
 {"title":"La sincérité et l’intention","category":"Cœur et adoration","intro":"La valeur d’un acte dépend notamment de l’intention et de la sincérité envers Allah.","steps":["Rechercher l’agrément d’Allah dans ses œuvres.","Éviter d’agir uniquement pour être admiré.","Renouveler son intention lorsque l’on apprend ou enseigne.","Cacher autant que possible les bonnes œuvres volontaires.","Demander à Allah l’acceptation de ses actes."],"note":"Exemple : étudier le Coran pour se rapprocher d’Allah et appliquer ce que l’on apprend."},
 {"title":"Le repentir (tawba)","category":"Cœur et adoration","intro":"Le repentir sincère consiste à revenir vers Allah après une faute.","steps":["Cesser le péché.","Regretter sincèrement la désobéissance.","Prendre la résolution de ne pas y revenir.","Rendre les droits aux personnes lorsque la faute les concerne.","Multiplier les bonnes œuvres et demander pardon à Allah."],"note":"Exemple : si l’on a pris un bien, le restituer à son propriétaire ou rechercher une réparation juste."},
 {"title":"Les invocations : règles et exemples","category":"Cœur et adoration","intro":"L’invocation est une adoration. Le musulman demande à Allah avec humilité et confiance.","steps":["Commencer par louer Allah et prier sur le Prophète ﷺ.","Invoquer Allah avec sincérité et présence du cœur.","Demander des choses licites et bénéfiques.","Éviter la précipitation et garder espoir.","Apprendre les invocations authentiques du Coran et de la Sunna."],"note":"Exemple : رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ"},
 {"title":"Les adhkār du matin et du soir","category":"Cœur et adoration","intro":"Les évocations du matin et du soir aident le croyant à se rappeler Allah au cours de la journée.","steps":["Choisir un moment régulier le matin et le soir.","Apprendre les formulations rapportées avec leur sens.","Lire avec attention plutôt que se hâter.","Respecter les nombres indiqués dans les sources fiables.","Enseigner les invocations à la famille avec douceur."],"note":"Exemple : réciter Āyat al-Kursī et les sourates protectrices selon les textes authentiques."},
 {"title":"La lecture du Coran et sa bienséance","category":"Coran","intro":"Le Coran se lit avec respect, attention et volonté de comprendre et d’appliquer.","steps":["Se préparer dans un endroit propre et calme.","Lire correctement en respectant les règles apprises.","Écouter attentivement la récitation.","Réfléchir au sens avec une explication fiable.","Mettre en pratique les enseignements."],"note":"Exemple : apprendre quelques versets, écouter leur récitation puis lire leur explication auprès d’un enseignant fiable."},
 {"title":"L’honnêteté et la confiance","category":"Comportement","intro":"La véracité et le respect des dépôts sont des qualités essentielles du musulman.","steps":["Dire la vérité même lorsqu’elle est difficile.","Respecter les engagements licites.","Rendre les objets confiés à leur propriétaire.","Éviter la tricherie dans les études et le commerce.","Reconnaître ses erreurs et réparer le tort causé."],"note":"Exemple : rendre un objet trouvé ou signaler honnêtement une erreur dans un paiement."},
 {"title":"La patience et la gratitude","category":"Cœur et adoration","intro":"Le musulman apprend à patienter dans l’épreuve et à remercier Allah pour Ses bienfaits.","steps":["Patienter dans l’obéissance et éviter les péchés.","Garder une parole correcte pendant les difficultés.","Remercier Allah pour Ses bienfaits.","Utiliser ses bienfaits dans ce qui est bénéfique.","Chercher une aide licite et demander à Allah le secours."],"note":"Exemple : remercier pour la santé en l’utilisant pour prier, apprendre et aider les autres."},
 {"title":"La charité et l’entraide","category":"Adoration","intro":"L’entraide et la générosité soutiennent les personnes vulnérables.","steps":["Aider selon ses moyens et sans humilier le bénéficiaire.","Donner avec une intention sincère.","Accomplir les obligations financières lorsqu’elles sont dues.","Respecter la dignité des personnes aidées.","Participer aux œuvres utiles à la communauté."],"note":"Exemple : offrir un repas, aider un élève à acheter un cahier ou soutenir une personne dans le besoin."}
];
let activeLetter=0, activeLesson=0, quizIndex=1, shapeIndex=1;
const letterForms=[
['ا','ا','ـا','ـا'],['ب','بـ','ـبـ','ـب'],['ت','تـ','ـتـ','ـت'],['ث','ثـ','ـثـ','ـث'],['ج','جـ','ـجـ','ـج'],['ح','حـ','ـحـ','ـح'],['خ','خـ','ـخـ','ـخ'],
['د','د','ـد','ـد'],['ذ','ذ','ـذ','ـذ'],['ر','ر','ـر','ـر'],['ز','ز','ـز','ـز'],['س','سـ','ـسـ','ـس'],['ش','شـ','ـشـ','ـش'],['ص','صـ','ـصـ','ـص'],
['ض','ضـ','ـضـ','ـض'],['ط','طـ','ـطـ','ـط'],['ظ','ظـ','ـظـ','ـظ'],['ع','عـ','ـعـ','ـع'],['غ','غـ','ـغـ','ـغ'],['ف','فـ','ـفـ','ـف'],['ق','قـ','ـقـ','ـق'],
['ك','كـ','ـكـ','ـك'],['ل','لـ','ـلـ','ـل'],['م','مـ','ـمـ','ـم'],['ن','نـ','ـنـ','ـن'],['ه','هـ','ـهـ','ـه'],['و','و','ـو','ـو'],['ي','يـ','ـيـ','ـي']
];
const $=id=>document.getElementById(id);
function tahaWhatsAppNumber(value){let n=String(value||'').replace(/[^0-9]/g,'');if(n.startsWith('00'))n=n.slice(2);if(n.length===9&&/^[37]/.test(n))n='221'+n;return n.length>=11&&n.startsWith('221')?n:n;}
function renderLetters(){ $('letterGrid').innerHTML=letters.map((l,i)=>'<button class="letter '+(i===activeLetter?'active':'')+'" data-letter="'+i+'" aria-label="'+l[1]+'">'+l[0]+'</button>').join('');document.querySelectorAll('[data-letter]').forEach(b=>b.addEventListener('click',()=>selectLetter(+b.dataset.letter)));selectLetter(activeLetter)}
function selectLetter(i){activeLetter=i;const l=letters[i],f=letterForms[i];$('bigLetter').textContent=l[0];$('letterName').textContent=l[1];$('letterHint').textContent='La lettre '+l[1]+'. Écoutez son nom, observez ses quatre formes et entraînez-vous à les reconnaître.';document.querySelectorAll('.letter').forEach((b,n)=>b.classList.toggle('active',n===i));$('letterForms').innerHTML=[['Isolée',f[0]],['Début',f[1]],['Milieu',f[2]],['Fin',f[3]]].map(x=>'<div class="form-card"><span>'+x[0]+'</span><strong>'+x[1]+'</strong><button data-say="'+x[1]+'" aria-label="Écouter la forme">🔊 Écouter</button></div>').join('');document.querySelectorAll('[data-say]').forEach(b=>b.addEventListener('click',()=>speak(b.dataset.say)))}
function speak(text){if(!('speechSynthesis'in window)){alert('La lecture audio n’est pas disponible sur cet appareil.');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.75;const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('ar'));if(voice)u.voice=voice;speechSynthesis.speak(u)}
$('speakLetter').addEventListener('click',()=>speak(arabicLetterNames[activeLetter]));
function renderShapeQuiz(){shapeIndex=(shapeIndex+7)%28;const correct=letters[shapeIndex],form=letterForms[shapeIndex][2];$('shapeQuestion').textContent=form;$('shapePrompt').textContent='À quelle lettre appartient cette forme du milieu ?';const opts=[correct,letters[(shapeIndex+3)%28],letters[(shapeIndex+9)%28]].sort(()=>Math.random()-.5);$('shapeOptions').innerHTML=opts.map(c=>'<button data-shape="'+c[0]+'">'+c[0]+'</button>').join('');$('shapeFeedback').textContent='';document.querySelectorAll('[data-shape]').forEach(b=>b.addEventListener('click',()=>{$('shapeFeedback').textContent=b.dataset.shape===correct[0]?'Excellent ! Vous avez reconnu la forme.':'Pas encore. Regardez la lettre et réessayez.';$('shapeFeedback').style.color=b.dataset.shape===correct[0]?'#0c604c':'#9b573b';if(b.dataset.shape===correct[0])setTimeout(renderShapeQuiz,1100)}))}
function renderQuiz(){const correct=letters[quizIndex];const choices=[correct,letters[(quizIndex+4)%28],letters[(quizIndex+11)%28]].sort(()=>Math.random()-.5);$('quizPrompt').textContent='Quelle lettre correspond au nom « '+correct[1]+' » ?';$('quizOptions').innerHTML=choices.map(c=>'<button data-answer="'+c[0]+'">'+c[0]+'</button>').join('');$('quizFeedback').textContent='';document.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{$('quizFeedback').textContent=b.dataset.answer===correct[0]?'Très bien ! Bonne réponse.':'Essayez encore : relisez le nom de la lettre.';$('quizFeedback').style.color=b.dataset.answer===correct[0]?'#0c604c':'#9b573b'}))}
function renderLessonList(){$('lessonList').innerHTML=lessons.map((l,i)=>'<button class="lesson-choice '+(i===activeLesson?'active':'')+'" data-lesson="'+i+'">'+l.title+'<span>'+l.category+'</span></button>').join('');document.querySelectorAll('[data-lesson]').forEach(b=>b.addEventListener('click',()=>selectLesson(+b.dataset.lesson)))}
function selectLesson(i){activeLesson=(i+lessons.length)%lessons.length;const l=lessons[activeLesson];$('lessonCategory').textContent='LEÇON · '+l.category.toUpperCase();$('lessonTitle').textContent=l.title;$('lessonIntro').textContent=l.intro;$('lessonSteps').innerHTML=l.steps.map(s=>'<li>'+s+'</li>').join('');$('lessonNote').textContent=l.note;document.querySelectorAll('.lesson-choice').forEach((b,n)=>b.classList.toggle('active',n===i))}
$('prevLesson').addEventListener('click',()=>selectLesson(activeLesson-1));$('nextLesson').addEventListener('click',()=>selectLesson(activeLesson+1));
document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.scroll).scrollIntoView({behavior:'smooth'})));
const mobileMenuButton=$('menuToggle'),mobileMainNav=$('mainNav');
if(mobileMenuButton&&mobileMainNav){
 mobileMenuButton.setAttribute('aria-expanded','false');
 mobileMenuButton.addEventListener('click',()=>{const open=mobileMainNav.classList.toggle('open');mobileMenuButton.setAttribute('aria-expanded',String(open));});
 mobileMainNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{mobileMainNav.classList.remove('open');mobileMenuButton.setAttribute('aria-expanded','false');}));
}

const tajweedLessons=[
 {key:'fatha',name:'Fatḥa ـَ',ar:'الْفَتْحَةُ',sample:'بَ تَ جَ',arExplain:'الفتحة علامة توضع فوق الحرف وتدل على صوت قصير قريب من الألف.',fr:'La fatḥa est une petite voyelle au-dessus de la lettre. Elle donne le son bref « a ».',wo:'Fat-ha mooy màndarga ci kaw mbind mi. Dafay joxe baat bu gàtt « a ».',say:'بَ تَ جَ',question:'Quel son bref donne la fatḥa ?',answer:'a',choices:['a','i','ou']},
 {key:'kasra',name:'Kasra ـِ',ar:'الْكَسْرَةُ',sample:'بِ تِ جِ',arExplain:'الكسرة علامة توضع تحت الحرف وتدل على صوت قصير قريب من الياء.',fr:'La kasra est placée sous la lettre. Elle donne le son bref « i ».',wo:'Kasra nekk na ci suuf mbind mi. Dafay joxe baat bu gàtt « i ».',say:'بِ تِ جِ',question:'Quel son bref donne la kasra ?',answer:'i',choices:['a','i','ou']},
 {key:'damma',name:'Ḍamma ـُ',ar:'الضَّمَّةُ',sample:'بُ تُ جُ',arExplain:'الضمة علامة توضع فوق الحرف وتدل على صوت قصير قريب من الواو.',fr:'La ḍamma est placée au-dessus de la lettre. Elle donne le son bref « ou/u ».',wo:'Damma nekk na ci kaw mbind mi. Dafay joxe baat bu gàtt « ou ».',say:'بُ تُ جُ',question:'Quel son bref donne la ḍamma ?',answer:'ou',choices:['a','i','ou']},
 {key:'sukun',name:'Sukūn ـْ',ar:'السُّكُونُ',sample:'أَبْ إِبْ أُبْ',arExplain:'السكون يدل على خلو الحرف من الحركة.',fr:'Le sukūn indique que la consonne ne porte pas de voyelle brève.',wo:'Sukoon dafay wone ne mbind mi amul benn màndarga baat bu gàtt.',say:'أَبْ إِبْ أُبْ',question:'Le sukūn indique…',answer:'absence de voyelle',choices:['a long','absence de voyelle','un tanwīn']},
 {key:'tanwin',name:'Tanwīn ـً ـٍ ـٌ',ar:'التَّنْوِينُ',sample:'بًا بٍ بٌ',arExplain:'التنوين نون ساكنة زائدة تلحق آخر الاسم لفظا لا خطا.',fr:'Le tanwīn ajoute un son « n » à la fin, avec fatḥatān, kasratān ou ḍammatān.',wo:'Tanwiin dafay yokk baat « n » ci mujjeem, ak fathaataan, kasrataan walla dammataan.',say:'كِتَابٌ قَلَمٌ',question:'Le tanwīn ajoute quel son final ?',answer:'n',choices:['m','n','r']},
 {key:'madd',name:'Madd naturel',ar:'الْمَدُّ الطَّبِيعِيُّ',sample:'قَالَ · قِيلَ · يَقُولُ',arExplain:'المد الطبيعي إطالة الصوت بمقدار حركتين عند تحقق حروف المد وشروطها.',fr:'Le madd naturel allonge la voyelle de deux temps : alif après fatḥa, yāʾ sākin après kasra, wāw sākin après ḍamma.',wo:'Madd tabiiy dafay yaatal baat ñaari haraka: alif ginna fatha, yaa ginna kasra, waaw ginna damma.',say:'قَالَ قِيلَ يَقُولُ',question:'Combien de temps pour le madd naturel ?',answer:'2 temps',choices:['1 temps','2 temps','6 temps']},
 {key:'muttasil',name:'Madd muttaṣil',ar:'الْمَدُّ الْمُتَّصِلُ',sample:'جَاءَ · السَّمَاءِ',arExplain:'المد المتصل أن يأتي حرف المد وبعده همز في كلمة واحدة.',fr:'La lettre de madd et la hamza se trouvent dans un même mot. Dans la lecture de Ḥafṣ courante, il est allongé généralement de 4 ou 5 temps.',wo:'Madd muttasil: harf madd ak hamza nekk nañu ci benn baat. Ci riwaayat Hafs, ñu ngi ko yaatal lu tollu ci 4 walla 5 haraka.',say:'جَاءَ السَّمَاءِ',question:'Où se trouve la hamza dans le madd muttaṣil ?',answer:'Dans le même mot',choices:['Dans le même mot','Dans le mot suivant','Il n’y a pas de hamza']},
 {key:'munfasil',name:'Madd munfaṣil',ar:'الْمَدُّ الْمُنْفَصِلُ',sample:'يَا أَيُّهَا · إِنَّا أَعْطَيْنَاكَ',arExplain:'المد المنفصل أن يأتي حرف المد في آخر كلمة والهمز في أول الكلمة التالية.',fr:'La lettre de madd termine un mot et la hamza commence le mot suivant. Dans la lecture de Ḥafṣ courante, il est souvent allongé de 4 ou 5 temps selon la voie retenue.',wo:'Madd munfasil: harf madd jeexal baat bi, hamza tàmbali baat bi ci topp. Ci Hafs, ñu ngi ko yaatal ni tariixa jàng mi tëral.',say:'يَا أَيُّهَا',question:'Où se trouve la hamza dans le madd munfaṣil ?',answer:'Dans le mot suivant',choices:['Dans le même mot','Dans le mot suivant','Il n’y a pas de hamza']},
 {key:'shadda',name:'Shadda ـّ',ar:'الشَّدَّةُ',sample:'بَّ · رَبِّ · إِنَّ',arExplain:'الشدة تدل على حرفين متماثلين: الأول ساكن والثاني متحرك.',fr:'La shadda indique le redoublement de la consonne : on marque un arrêt très bref puis on prononce la lettre avec insistance.',wo:'Shadda dafay wone ne dañuy delloo baat bi ñaari yoon ci benn mbind: taxaw tuuti te wax ko bu dëgër.',say:'بَّ رَبِّ إِنَّ',question:'Que signifie la shadda ?',answer:'Consonne doublée',choices:['Consonne doublée','Voyelle longue','Absence de voyelle']},
 {key:'qalqalah',name:'Qalqala',ar:'الْقَلْقَلَةُ',sample:'أَحَدْ · يَجْعَلْ · الْفَلَقْ',arExplain:'القلقلة اضطراب الصوت عند النطق بحروف قطب جد إذا سكنت.',fr:'La qalqala est un léger écho sur les lettres ق ط ب ج د lorsqu’elles sont sākin. Il faut éviter d’ajouter une voyelle.',wo:'Qalqala mooy baat bu mel ni dëpp ci qaf, taa, baa, jiim ak daal bu ñu nekké sukuun. Bul yokk benn voyelle.',say:'قُطْبُ جَدٍّ',question:'Quelles lettres portent la qalqala ?',answer:'ق ط ب ج د',choices:['ق ط ب ج د','ا و ي','س ش ص']},
 {key:'madd-lazim',name:'Madd lāzim',ar:'الْمَدُّ اللَّازِمُ',sample:'الضَّالِّينَ · آلآنَ',arExplain:'المد اللازم أن يأتي بعد حرف المد سكون أصلي، ومقداره ست حركات في رواية حفص.',fr:'Le madd lāzim est suivi d’un sukūn original, dans un même mot ou une lettre isolée. Il est allongé de six temps dans la lecture de Ḥafṣ.',wo:'Madd laazim: madd bi topp ci sukuun bu sax. Ci Hafs, ñu ngi ko yaatal juróom-benn haraka.',say:'الضَّالِّينَ',question:'Combien de temps pour le madd lāzim ?',answer:'6 temps',choices:['2 temps','4 temps','6 temps']},
 {key:'madd-arid',name:'Madd ʿāriḍ li-s-sukūn',ar:'الْمَدُّ الْعَارِضُ لِلسُّكُونِ',sample:'الْعَالَمِينَ ۝ · الرَّحِيمِ ۝',arExplain:'المد العارض للسكون يكون عند الوقف على كلمة قبل آخرها حرف مد، ويجوز مده حركتين أو أربعا أو ستا.',fr:'Lorsqu’on s’arrête sur un mot et que la dernière lettre devient sākin à cause de l’arrêt, le madd précédent peut être lu de 2, 4 ou 6 temps.',wo:'Bu ñu taxaw ci baat, sukuun bu taxaw bi mën na topp ci madd. Mën nañu yaatal 2, 4 walla 6 haraka.',say:'الْعَالَمِينَ',question:'Quelles durées sont possibles à l’arrêt ?',answer:'2, 4 ou 6',choices:['1 ou 3','2, 4 ou 6','Toujours 6']},
 {key:'hamza',name:'Hamza waṣl et qaṭʿ',ar:'هَمْزَةُ الْوَصْلِ وَالْقَطْعِ',sample:'ٱهْدِنَا · أَنْعَمْتَ',arExplain:'همزة القطع تثبت ابتداء ووصلا، وهمزة الوصل تثبت ابتداء وتسقط في درج الكلام.',fr:'La hamza qaṭʿ se prononce au début et en liaison. La hamza waṣl se prononce au début, mais tombe lorsqu’on lie avec le mot précédent.',wo:'Hamza qat’ dañuy wax ko ci tàmbali ak ci jokkoo. Hamza wasl dañuy wax ko ci tàmbali, waaye dafay dal ci jokkoo ak baat bi jiitu.',say:'ٱهْدِنَا أَنْعَمْتَ',question:'La hamza waṣl se prononce-t-elle en liaison ?',answer:'Non',choices:['Oui toujours','Non','Seulement à la fin']}

];
let activeTajweed=0;
function renderTajweed(){
 const x=tajweedLessons[activeTajweed];
 $('tajweedTabs').innerHTML=tajweedLessons.map((v,i)=>'<button class="tajweed-tab '+(i===activeTajweed?'active':'')+'" data-taj="'+i+'">'+v.name+'</button>').join('');
 $('tajweedTabs').querySelectorAll('[data-taj]').forEach(b=>b.addEventListener('click',()=>{activeTajweed=Number(b.dataset.taj);renderTajweed()}));
 $('tajweedDetail').innerHTML='<div class="tajweed-ar" dir="rtl">'+x.ar+'<br><strong>'+x.sample+'</strong></div><div class="tajweed-languages"><article><b>Français</b><p>'+x.fr+'</p></article><article><b>العربية</b><p dir="rtl">تعرّف على العلامة واستمع إلى المثال ثم كرّر القراءة.</p></article><article><b>Wolof</b><p>'+x.wo+'</p></article></div><button class="secondary-btn" id="tajweedAudio">🔊 Écouter l’exemple</button>';
 $('tajweedAudio').addEventListener('click',()=>speak(x.say));
 $('tajweedDetail').insertAdjacentHTML('beforeend','<p class="tajweed-caution">Les durées exactes du madd dépendent de la riwāya et de la voie de transmission. Ces explications sont une initiation : faites vérifier la récitation par votre professeur, notamment selon Warsh ʿan Nāfiʿ.</p>');
 $('tajweedQuestion').textContent=x.question;
 $('tajweedAnswers').innerHTML=x.choices.map(v=>'<button data-taj-answer="'+v+'">'+v+'</button>').join('');
 $('tajweedFeedback').textContent='';
 $('tajweedAnswers').querySelectorAll('[data-taj-answer]').forEach(b=>b.addEventListener('click',()=>{$('tajweedFeedback').textContent=b.dataset.tajAnswer===x.answer?'Bonne réponse !':'Réessayez en observant l’exemple.';$('tajweedFeedback').style.color=b.dataset.tajAnswer===x.answer?'#0c604c':'#9b573b'}));
}

renderLetters();renderQuiz();renderShapeQuiz();renderLessonList();selectLesson(0);renderTajweed();


/* TAHA Academy: secure student workspace, Qur'an reader and multilingual learning */
const TAHA_SUPABASE_URL='https://wtxuzsycptlhzezfdulr.supabase.co';
const TAHA_SUPABASE_KEY='sb_publishable__H6smlWB3TYFqg1pAAxUMg_zUmTOYY0';
let currentTahaUser=null,currentTahaProfile=null,currentTahaStudent=null;
let tahaClient=null;
let tahaAuthListenerAttached=false;
function initializeTahaClient(){
 if(!tahaClient&&window.supabase?.createClient){tahaClient=window.supabase.createClient(TAHA_SUPABASE_URL,TAHA_SUPABASE_KEY);window.tahaClient=tahaClient}
 if(tahaClient&&!tahaAuthListenerAttached){
  tahaAuthListenerAttached=true;
  tahaClient.auth.onAuthStateChange((_event,session)=>{
   currentTahaUser=session?.user||null;
   if(!session){currentTahaProfile=null;currentTahaStudent=null;if($('authPanel'))$('authPanel').hidden=false;if($('dashboardPanel'))$('dashboardPanel').hidden=true}
  });
 }
 return tahaClient;
}
let tahaClientWaitExpired=false;
const tahaClientReady=Promise.race([window.tahaSupabaseReady||Promise.resolve(false),new Promise(resolve=>setTimeout(()=>resolve(false),7000))]).then(()=>{
 const client=initializeTahaClient();
 if(!client)tahaClientWaitExpired=true;
 return client;
});
window.addEventListener('taha-supabase-ready',()=>{if(tahaClientWaitExpired&&initializeTahaClient())loadTahaSession()});
initializeTahaClient();
let tahaReminderTimers=[];
let tahaAlarmAudioContext=null;
let tahaServiceWorkerRegistration=null;
// Le service worker est enregistré une seule fois par pwa.js afin d’éviter les versions concurrentes.
function tahaNextClass(item){
 const now=new Date(), dayNames=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 const parseDay=v=>{if(!v)return null;const z=String(v).toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'');return dayNames.findIndex(d=>d===z)};
 let date;
 if(item.class_date){const [y,m,d]=String(item.class_date).slice(0,10).split('-').map(Number);date=new Date(y,m-1,d)}
 else {date=new Date(now.getFullYear(),now.getMonth(),now.getDate());const target=parseDay(item.lesson_day);if(target<0)return null;date.setDate(date.getDate()+((target-date.getDay()+7)%7))}
 const [hh,mm]=String(item.start_at||'09:00').slice(0,5).split(':').map(Number);date.setHours(hh||0,mm||0,0,0);
 if(date<=now && !item.class_date){date.setDate(date.getDate()+7)}
 if(date<=now && item.class_date){const target=parseDay(item.lesson_day);if(target<0)return null;date=new Date(now.getFullYear(),now.getMonth(),now.getDate());date.setDate(date.getDate()+((target-date.getDay()+7)%7));date.setHours(hh||0,mm||0,0,0);if(date<=now)date.setDate(date.getDate()+7)}
 return date;
}
function playTahaAlarm(){
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;tahaAlarmAudioContext=tahaAlarmAudioContext||new C();if(tahaAlarmAudioContext.state==='suspended')tahaAlarmAudioContext.resume();[0,0.35,0.7].forEach((delay)=>{const osc=tahaAlarmAudioContext.createOscillator(),gain=tahaAlarmAudioContext.createGain();osc.type='sine';osc.frequency.value=880;gain.gain.setValueAtTime(0.0001,tahaAlarmAudioContext.currentTime+delay);gain.gain.exponentialRampToValueAtTime(0.22,tahaAlarmAudioContext.currentTime+delay+0.03);gain.gain.exponentialRampToValueAtTime(0.0001,tahaAlarmAudioContext.currentTime+delay+0.22);osc.connect(gain);gain.connect(tahaAlarmAudioContext.destination);osc.start(tahaAlarmAudioContext.currentTime+delay);osc.stop(tahaAlarmAudioContext.currentTime+delay+0.24)})}catch(e){}
}
function scheduleTahaCourseAlerts(items,students){
 tahaReminderTimers.forEach(clearTimeout);tahaReminderTimers=[];
 const names=new Map((students||[]).map(s=>[s.id,s.full_name]));
 const now=Date.now();let count=0;
 (items||[]).forEach(item=>{
  const start=tahaNextClass(item);if(!start)return;
  const student=names.get(item.student_id)||'votre cours';
  const lesson=item.title||'Cours TAHA ACADEMY';
  const surah=item.surah_name?' · Sourate '+item.surah_name:'';
  [60,5].forEach(minutes=>{
   const delay=start.getTime()-minutes*60000-now;
   if(delay<1000||delay>2140000000)return;
   const timer=setTimeout(async()=>{
    const title=minutes===5?'TAHA ACADEMY — Cours dans 5 minutes':'TAHA ACADEMY — Cours dans 1 heure';
    const body=student+' : '+lesson+surah+'. Début à '+String(item.start_at||'').slice(0,5)+'.';
    playTahaAlarm();
    try{
     if(tahaServiceWorkerRegistration)await tahaServiceWorkerRegistration.showNotification(title,{body,tag:'taha-'+item.id+'-'+minutes,requireInteraction:true,data:{url:'/#tahaOnlineCalls'}});
     else if('Notification'in window&&Notification.permission==='granted')new Notification(title,{body,tag:'taha-'+item.id+'-'+minutes});
    }catch(e){}
   },delay);
   tahaReminderTimers.push(timer);count++;
  });
 });
 return count;
}
async function activateTahaNotifications(items,students,statusNode){
 if(!('Notification'in window)){if(statusNode)statusNode.textContent='Les notifications ne sont pas prises en charge par ce navigateur.';return}
 let permission=Notification.permission;
 if(permission!=='granted')permission=await Notification.requestPermission();
 if(permission!=='granted'){if(statusNode)statusNode.textContent='Autorisez les notifications pour recevoir les rappels.';return}
 try{if('serviceWorker'in navigator)tahaServiceWorkerRegistration=await navigator.serviceWorker.ready}catch(e){}
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(AudioContextClass){tahaAlarmAudioContext=tahaAlarmAudioContext||new AudioContextClass();if(tahaAlarmAudioContext.state==='suspended')await tahaAlarmAudioContext.resume()}
 const count=scheduleTahaCourseAlerts(items,students);
 if(statusNode)statusNode.textContent=count?count+' rappel(s) programmé(s) sur cet appareil. Gardez TAHA ouvert pour les alertes et le son.':'Aucun cours à venir dans la période de programmation.';
}
const quranAudio=new Audio();
const quranFullAudio=$('quranFullAudio');
const quranApi='https://api.alquran.cloud/v1';
window.tahaSurahMeta=window.tahaSurahMeta||[];
let currentQuranSurah=null,currentQuranAyah=null;
async function loadSurahList(){
 const sel=$('surahSelect'); if(!sel)return;
 try{
  const r=await fetch(quranApi+'/surah');if(!r.ok)throw Error('HTTP '+r.status);
  const j=await r.json();if(j.code!==200||!Array.isArray(j.data)||j.data.length!==114)throw Error('Quran list incomplete');
  window.tahaSurahMeta=j.data.map(s=>({number:s.number,name:s.name,englishName:s.englishName,numberOfAyahs:s.numberOfAyahs}));
  sel.innerHTML=j.data.map(s=>'<option value="'+s.number+'">'+s.number+'. '+s.name+' — '+s.englishName+' ('+s.numberOfAyahs+' versets)</option>').join('');
  const last=Number(localStorage.getItem('taha-quran-last-surah')||1);sel.value=String(last>=1&&last<=114?last:1);
  await showSurah();
 }catch(e){sel.innerHTML='<option value="">Chargement impossible — vérifiez Internet puis réessayez</option>';$('quranReader').textContent='Le texte intégral sera disponible dès que la connexion à la bibliothèque coranique sera rétablie.'}
}
async function showSurah(){
 const n=Number($('surahSelect')?.value),box=$('quranReader');if(!n||!box)return;
 box.innerHTML='<p>Chargement de la sourate et de tous ses versets…</p>';
 try{
  const r=await fetch(quranApi+'/surah/'+n+'/quran-uthmani');if(!r.ok)throw Error('HTTP '+r.status);
  const j=await r.json();if(j.code!==200||!j.data||!Array.isArray(j.data.ayahs)||j.data.ayahs.length!==j.data.numberOfAyahs)throw Error('Réponse incomplète');
  currentQuranSurah=j.data;localStorage.setItem('taha-quran-last-surah',String(n));
  const head=document.createElement('div');head.className='surah-heading';
  const count=document.createElement('span');count.textContent=j.data.numberOfAyahs+' versets · '+j.data.number+' / 114';
  const title=document.createElement('h3');title.textContent=j.data.name;
  const sub=document.createElement('p');sub.textContent=j.data.englishName+' · '+(j.data.revelationType==='Meccan'?'مَكِّيَّة':'مَدَنِيَّة');
  head.append(count,title,sub);box.replaceChildren(head);
  const flow=document.createElement('div');flow.className='ayah-flow';
  j.data.ayahs.forEach(a=>{
   const article=document.createElement('article');article.className='ayah';article.id='ayah-'+a.numberInSurah;
   article.tabIndex=0;article.setAttribute('role','button');article.setAttribute('aria-label','Sélectionner le verset '+a.numberInSurah);
   const num=document.createElement('span');num.className='ayah-number';num.textContent=String(a.numberInSurah);
   const textNode=document.createElement('p');textNode.lang='ar';textNode.dir='rtl';textNode.textContent=a.text;
   const listen=document.createElement('button');listen.type='button';listen.className='audio-ayah';listen.textContent='▶ Écouter ce verset';
   listen.addEventListener('click',async ev=>{ev.stopPropagation();await playAyah(n,a.numberInSurah,listen)});
   article.addEventListener('click',()=>selectQuranAyah(a));
   article.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();selectQuranAyah(a)}});
   article.append(num,textNode,listen);flow.append(article);
  });
  box.append(flow);
  selectQuranAyah(j.data.ayahs[0],false);  const saved=Number(localStorage.getItem('taha-quran-last-ayah')||1);
  if(saved>1&&saved<=j.data.numberOfAyahs){const target=j.data.ayahs[saved-1];if(target)selectQuranAyah(target,false)}
 }catch(e){box.textContent='Impossible de charger tous les versets de cette sourate. Vérifiez la connexion puis réessayez.'}
}
function selectQuranAyah(a,scroll=true){
 if(!a)return;currentQuranAyah=a;
 document.querySelectorAll('#quranReader .ayah.selected').forEach(el=>el.classList.remove('selected'));
 const row=$('ayah-'+a.numberInSurah);row?.classList.add('selected');
 const model=$('quranWritingModel');if(model){model.textContent=a.text;model.dataset.ayah=String(a.numberInSurah)}
 localStorage.setItem('taha-quran-last-ayah',String(a.numberInSurah));
 if(scroll&&row)row.scrollIntoView({behavior:'smooth',block:'center'});
}
async function playAyah(surah,ayah,button){
 try{
  if(button){button.disabled=true;button.textContent='Chargement…'}
  const r=await fetch(quranApi+'/ayah/'+surah+':'+ayah+'/ar.alafasy');if(!r.ok)throw Error('Audio');
  const j=await r.json();if(!j.data?.audio)throw Error('Audio indisponible');
  quranAudio.src=j.data.audio;await quranAudio.play();
  if(button){button.textContent='▶ Lecture en cours';quranAudio.onended=()=>{button.disabled=false;button.textContent='▶ Écouter ce verset'}}
  $('quranAudioStatus').textContent='Lecture du verset '+ayah+' de la sourate '+surah+'.';
 }catch(e){if(button){button.disabled=false;button.textContent='Audio indisponible'}$('quranAudioStatus').textContent='Audio momentanément indisponible. Réessayez.'}
}
$('loadSurah')?.addEventListener('click',showSurah);
$('surahSelect')?.addEventListener('change',()=>{if(quranFullAudio){quranFullAudio.pause();quranFullAudio.removeAttribute('src')}});
$('playFullSurah')?.addEventListener('click',async()=>{
 const n=Number($('surahSelect')?.value);if(!n)return;
 const status=$('quranAudioStatus');status.textContent='Préparation de la récitation complète…';
 try{
  quranAudio.pause();
  quranFullAudio.src='https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/'+n+'.mp3';
  quranFullAudio.load();await quranFullAudio.play();
  status.textContent='Récitation complète en cours — Mishary Alafasy.';
 }catch(e){status.textContent='La récitation complète n’a pas pu démarrer. Vérifiez Internet et touchez Lecture sur le lecteur audio.'}
});
$('stopQuranAudio')?.addEventListener('click',()=>{quranAudio.pause();quranFullAudio?.pause();$('quranAudioStatus').textContent='Lecture arrêtée.'});
$('goQuranAyah')?.addEventListener('click',()=>{
 const n=Number($('quranAyahSearch')?.value),a=currentQuranSurah?.ayahs?.[n-1];
 if(!a){$('quranAudioStatus').textContent='Entrez un numéro de verset valide pour cette sourate.';return}
 selectQuranAyah(a,true);
});
$('listenWritingAyah')?.addEventListener('click',()=>{if(currentQuranSurah&&currentQuranAyah)playAyah(currentQuranSurah.number,currentQuranAyah.numberInSurah)});
function setupQuranWriting(){
 const canvas=$('quranWritingCanvas');if(!canvas)return;const ctx=canvas.getContext('2d');let drawing=false;
 const point=ev=>{const rect=canvas.getBoundingClientRect();return{x:(ev.clientX-rect.left)*canvas.width/rect.width,y:(ev.clientY-rect.top)*canvas.height/rect.height}};
 const start=ev=>{drawing=true;canvas.setPointerCapture?.(ev.pointerId);const p=point(ev);ctx.beginPath();ctx.moveTo(p.x,p.y)};
 const move=ev=>{if(!drawing)return;const p=point(ev);ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#0c604c';ctx.lineTo(p.x,p.y);ctx.stroke()};
 const stop=()=>{drawing=false;ctx.closePath()};
 canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
 $('clearQuranWriting')?.addEventListener('click',()=>ctx.clearRect(0,0,canvas.width,canvas.height));
}
setupQuranWriting();loadSurahList();

function setAuthMessage(t){const el=$('authMessage');if(el)el.textContent=t}

async function loadStudentMessages(){
 const box=$('studentMessageList');if(!box||!currentTahaUser)return;
 const {data,error}=await tahaClient.from('taha_messages').select('*').eq('sender_user_id',currentTahaUser.id).order('created_at',{ascending:false});
 if(error){box.innerHTML='<p>Impossible de charger vos messages : '+escapeTaha(error.message)+'</p>';return}
 if(!data?.length){box.innerHTML='<p>Aucun message envoyé pour le moment.</p>';return}
 box.innerHTML=data.map(m=>'<article class="taha-message-card"><div class="taha-message-meta"><strong>'+escapeTaha(m.subject)+'</strong><span>'+new Date(m.created_at).toLocaleString('fr-FR')+' · '+(m.status==='replied'?'Réponse reçue':m.status==='read'?'Lu par l’administration':'Envoyé')+'</span></div><p>'+escapeTaha(m.body).replaceAll('\n','<br>')+'</p>'+(m.admin_reply?'<div class="taha-message-reply"><b>Réponse de TAHA ACADEMY</b><p>'+escapeTaha(m.admin_reply).replaceAll('\n','<br>')+'</p><small>'+(m.replied_at?new Date(m.replied_at).toLocaleString('fr-FR'):'')+'</small></div>':'<small>En attente de réponse de l’administration.</small>')+'</article>').join('');
}
async function loadAdminMessages(){
 const box=$('adminMessageList');if(!box)return;
 const {data,error}=await tahaClient.from('taha_messages').select('*').order('created_at',{ascending:false}).limit(100);
 if(error){box.innerHTML='<p>Impossible de charger les messages : '+escapeTaha(error.message)+'</p>';return}
 const ids=[...new Set((data||[]).map(m=>m.sender_user_id))];const studentIds=[...new Set((data||[]).map(m=>m.student_id).filter(Boolean))];const [profileLookup,studentLookup]=await Promise.all([ids.length?tahaClient.from('profiles').select('user_id,email').in('user_id',ids):Promise.resolve({data:[]}),studentIds.length?tahaClient.from('students').select('id,full_name').in('id',studentIds):Promise.resolve({data:[]})]);const emails=new Map((profileLookup.data||[]).map(p=>[p.user_id,p.email]));const studentNames=new Map((studentLookup.data||[]).map(s=>[s.id,s.full_name]));const pending=(data||[]).filter(m=>m.status==='new').length;
 const count=$('adminMessageCount');if(count)count.textContent=(data||[]).length+' message(s) · '+pending+' nouveau(x)';
 if(!data?.length){box.innerHTML='<p>Aucun message reçu pour le moment.</p>';return}
 box.innerHTML=data.map(m=>'<article class="taha-message-card '+(m.status==='new'?'is-new':'')+'"><div class="taha-message-meta"><strong>'+escapeTaha(m.subject)+'</strong><span>'+new Date(m.created_at).toLocaleString('fr-FR')+' · '+(m.sender_role==='parent'?'Parent':'Élève')+'</span></div><p><b>Compte expéditeur :</b> '+escapeTaha(m.sender_user_id)+'</p><p>'+escapeTaha(m.body).replaceAll('\n','<br>')+'</p>'+(m.admin_reply?'<div class="taha-message-reply"><b>Réponse déjà envoyée</b><p>'+escapeTaha(m.admin_reply).replaceAll('\n','<br>')+'</p></div>':'')+'<form class="taha-reply-form" data-message-reply="'+m.id+'"><label>Votre réponse<textarea name="admin_reply" rows="3" maxlength="5000" required placeholder="Écrire une réponse…">'+escapeTaha(m.admin_reply||'')+'</textarea></label><div class="taha-message-actions"><button class="primary-btn" type="submit">Envoyer la réponse</button><button class="secondary-btn" type="button" data-message-read="'+m.id+'">Marquer comme lu</button><button class="secondary-btn" type="button" data-message-delete="'+m.id+'">Supprimer</button></div></form></article>').join('');
}
$('studentMessageForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget,btn=form.querySelector('button[type="submit"]'),status=$('studentMessageStatus');
 if(!currentTahaUser||!currentTahaProfile||!['student','parent'].includes(currentTahaProfile.role)){if(status)status.textContent='Connectez-vous avec un compte élève ou parent pour envoyer un message.';return}
 btn.disabled=true;if(status)status.textContent='Envoi du message…';
 const values=Object.fromEntries(new FormData(form).entries());
 const {error}=await tahaClient.from('taha_messages').insert({sender_user_id:currentTahaUser.id,student_id:currentTahaProfile.student_id,sender_role:currentTahaProfile.role,subject:values.subject,body:values.body});
 if(error){if(status)status.textContent='Envoi impossible : '+error.message;btn.disabled=false;return}
 form.reset();if(status)status.textContent='Votre message a bien été envoyé à l’administration.';await loadStudentMessages();btn.disabled=false;
});
$('adminMessageList')?.addEventListener('submit',async e=>{
 const form=e.target.closest('[data-message-reply]');if(!form)return;e.preventDefault();
 const id=form.dataset.messageReply,reply=new FormData(form).get('admin_reply')?.toString().trim();if(!reply)return;
 const btn=form.querySelector('button[type="submit"]');btn.disabled=true;
 const {error}=await tahaClient.from('taha_messages').update({admin_reply:reply,status:'replied',replied_at:new Date().toISOString()}).eq('id',id);
 if(error){alert('Réponse non envoyée : '+error.message);btn.disabled=false;return}await loadAdminMessages();
});
$('adminMessageList')?.addEventListener('click',async e=>{
 const read=e.target.closest('[data-message-read]'),del=e.target.closest('[data-message-delete]');
 if(read){const {error}=await tahaClient.from('taha_messages').update({status:'read',read_at:new Date().toISOString()}).eq('id',read.dataset.messageRead);if(error)alert(error.message);else await loadAdminMessages()}
 if(del){if(!confirm('Supprimer définitivement ce message ?'))return;const {error}=await tahaClient.from('taha_messages').delete().eq('id',del.dataset.messageDelete);if(error)alert(error.message);else await loadAdminMessages()}
});
function subscribeTahaMessages(){
 if(!tahaClient||window.tahaMessagesChannel)return;
 window.tahaMessagesChannel=tahaClient.channel('taha-internal-messages').on('postgres_changes',{event:'*',schema:'public',table:'taha_messages'},()=>{
  if(currentTahaProfile&&['admin'].includes(currentTahaProfile.role))loadAdminMessages();else if(currentTahaUser)loadStudentMessages();
 }).subscribe();
}

function tahaSetStudentOnlyView(enabled){
 document.body.classList.toggle('taha-student-mode',!!enabled);
 const allowed=new Set(['cours','coran-teacher','ctExerciseLibrary','ctReadingMastery','ctAdvancedPractice','ctWritingNotebook','alphabet','debutants','quran','quranWritingPanel','grand-groupe','tahaOnlineCalls','espace-eleves']);
 document.querySelectorAll('main > section').forEach(section=>{section.hidden=!!enabled&&!allowed.has(section.id);if(!enabled)section.hidden=false});
 const header=document.querySelector('.topbar');if(header)header.hidden=!!enabled;
 document.querySelectorAll('.callout,.payment-contact-panel,.site-footer').forEach(el=>{el.hidden=!!enabled});
 const registration=$('inscription-eleve');if(registration)registration.hidden=!!enabled;
}
async function loadTahaSession(){
 const authPanel=$('authPanel'),dashboard=$('dashboardPanel');
 if(!tahaClient)await tahaClientReady;
 initializeTahaClient();
 if(!tahaClient){setAuthMessage('Connexion sécurisée indisponible pour le moment. Vérifiez Internet puis réessayez.');return}
 try{
  const sessionResult=await tahaClient.auth.getSession();
  if(sessionResult.error)throw sessionResult.error;
  const session=sessionResult.data?.session;
  tahaSetStudentOnlyView(false);if(!session){if(authPanel)authPanel.hidden=false;if(dashboard)dashboard.hidden=true;return}
  currentTahaUser=session.user;
  const profileResult=await tahaClient.from('profiles').select('user_id,email,role,student_id').eq('user_id',session.user.id).maybeSingle();
  if(profileResult.error)throw profileResult.error;
  const profile=profileResult.data;
  if(!profile){setAuthMessage('Profil non trouvé pour ce compte. Contactez l’administrateur TAHA.');if(authPanel)authPanel.hidden=false;if(dashboard)dashboard.hidden=true;return}
  currentTahaProfile=profile;
  if(authPanel)authPanel.hidden=true;
  if(dashboard)dashboard.hidden=false;
  $('userRole').textContent='ESPACE '+String(profile.role||'').toUpperCase();
  $('welcomeName').textContent=session.user.email||'Bienvenue';
  if(['admin'].includes(profile.role)){
   tahaSetStudentOnlyView(false);
   $('adminTools').hidden=false;$('studentFolder').hidden=true;
   subscribeTahaMessages();const adminLoads=await Promise.allSettled([loadStudentDirectory(),loadCourseManager(),loadRegistrationRequests(),loadAdminMessages()]);const adminRoot=$('adminTools');if(adminRoot)[...adminRoot.children].forEach(child=>{child.hidden=!['studentDirectory','dashboardOverview','adminDataStatus'].includes(child.id)});
   if(adminLoads.some(x=>x.status==='rejected')){const status=$('adminDataStatus');if(status){status.textContent='Certaines rubriques n’ont pas pu être chargées. Vérifiez la connexion puis actualisez les données.';status.classList.add('has-errors')}}
   const requestedStudent=new URLSearchParams(window.location.search).get('student');
   if(requestedStudent){$('studentFolder').hidden=false;await loadStudentFolder(requestedStudent,true)}
  }else{
   tahaSetStudentOnlyView(true);
   $('adminTools').hidden=true;
   const quick=$('dashboardPanel')?.querySelector('.dashboard-quicklinks');
   if(quick)quick.innerHTML='<b>Mon espace élève</b><a href="#cours">📚 Mes cours</a><a href="#coran-teacher">📖 Leçons</a><a href="#tahaOnlineCalls">📞 Appels et cours en direct</a>';
   const messages=$('studentMessages');if(messages)messages.hidden=true;
   const folder=$('studentFolder');
   if(folder){
    folder.hidden=false;
    folder.innerHTML='<div class="student-folder-dashboard"><div class="student-folder-dashboard-heading"><div><span class="eyebrow">ESPACE ÉLÈVE PRIVÉ</span><h3>Bienvenue dans votre espace de cours</h3><p>Vous avez accès uniquement aux cours et leçons qui vous sont attribués, ainsi qu’aux appels publiés pour vous. Les dossiers, coordonnées et paiements des autres élèves ne sont pas accessibles.</p></div></div><div class="dashboard-quicklinks"><a href="#cours">📚 Consulter mes cours</a><a href="#coran-teacher">📖 Accéder aux leçons</a><a href="#tahaOnlineCalls">📞 Rejoindre un appel ou un cours</a></div></div>';
   }
   if(!profile.student_id){if(folder)folder.querySelector('p').textContent='Aucun cours n’est encore associé à ce compte. Contactez le professeur.';return}
   await loadStudentFolder(profile.student_id,false);
   if(typeof Notification!=='undefined'&&Notification.permission==='granted'){
    try{if('serviceWorker'in navigator)tahaServiceWorkerRegistration=await navigator.serviceWorker.ready}catch(e){}
    const ownSchedules=await tahaClient.from('student_schedules').select('*').eq('student_id',profile.student_id);
    if(!ownSchedules.error)scheduleTahaCourseAlerts(ownSchedules.data||[],[currentTahaStudent||{id:profile.student_id,full_name:session.user.email}]);
   }
  }
 }catch(err){
  console.error('TAHA session error:',err);
  const message='Une partie des données n’a pas pu être chargée : '+(err?.message||'erreur de connexion')+'. Le tableau de bord reste ouvert ; vérifiez la connexion puis actualisez les données.';
  if(currentTahaProfile){
   if(authPanel)authPanel.hidden=true;
   if(dashboard)dashboard.hidden=false;
   const isAdmin=['admin'].includes(currentTahaProfile.role);
   if($('adminTools'))$('adminTools').hidden=!isAdmin;
   if($('studentFolder'))$('studentFolder').hidden=isAdmin;
   const statusBox=$('adminDataStatus');
   if(statusBox){statusBox.textContent=message;statusBox.classList.add('has-errors')}
   else setAuthMessage(message);
  }else{
   setAuthMessage('Impossible de vérifier votre connexion : '+(err?.message||'erreur de connexion')+'. Connectez-vous de nouveau.');
   if(authPanel)authPanel.hidden=false;
   if(dashboard)dashboard.hidden=true;
  }
 }
}
$('loginForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const btn=e.currentTarget.querySelector('button[type="submit"]');if(btn)btn.disabled=true;
 setAuthMessage('Connexion sécurisée…');
 try{
  await tahaClientReady;initializeTahaClient();if(!tahaClient)throw new Error('Le service de connexion ne répond pas. Vérifiez Internet puis réessayez.');
  const identity=$('loginEmail').value.trim(),password=$('loginPassword').value;
  let result;
  if(/^TAHA-[A-Z0-9]{8}$/i.test(identity)){
   const {data,error}=await tahaClient.functions.invoke('student-code-login',{body:{student_code:identity.toUpperCase(),password}});
   if(error)throw error;if(!data?.session?.access_token||!data?.session?.refresh_token)throw new Error(data?.error||'Code élève ou mot de passe incorrect.');
   result=await tahaClient.auth.setSession({access_token:data.session.access_token,refresh_token:data.session.refresh_token});
  }else result=await tahaClient.auth.signInWithPassword({email:identity,password});
  if(result.error)throw result.error;await loadTahaSession();
 }catch(err){setAuthMessage('Connexion impossible : '+(err?.message||'vérifiez votre code ou votre mot de passe.'))}
 finally{if(btn)btn.disabled=false}
});
$('enableAdminCourseAlerts')?.addEventListener('click',async()=>{localStorage.setItem('tahaAdminRemindersEnabled','yes');await activateTahaNotifications(window.tahaAdminSchedules||[],window.tahaAdminStudents||[],$('adminReminderStatus'))});
$('logoutBtn')?.addEventListener('click',async()=>{
 const btn=$('logoutBtn');if(btn)btn.disabled=true;
 try{if(!tahaClient)throw new Error('Service de connexion indisponible.');const {error}=await tahaClient.auth.signOut();if(error)throw error;currentTahaUser=null;currentTahaProfile=null;currentTahaStudent=null;$('dashboardPanel').hidden=true;$('authPanel').hidden=false;setAuthMessage('Vous êtes déconnecté.')}
 catch(err){setAuthMessage('Déconnexion impossible : '+(err?.message||'réessayez.'))}
 finally{if(btn)btn.disabled=false}
});
async function tahaStudentPhotoUrl(path){
 if(!path)return '';
 try{const {data,error}=await tahaClient.storage.from('student-photos').createSignedUrl(path,3600);return error?'':data?.signedUrl||''}catch(_){return ''}
}
async function loadStudentDirectory(showArchived=false){
 const box=$('studentList');box.innerHTML='<p>Chargement des dossiers…</p>';
 let studentQuery=tahaClient.from('students').select('id,auth_user_id,full_name,first_name,last_name,address,city,region,country,email,login_email,student_code,phone,guardian_name,guardian_phone,start_date,status,registration_fee,registration_status,preferred_language,age,class_level,date_of_birth,monthly_fee,fee_currency,photo_path,archived_at').order('full_name');studentQuery=showArchived?studentQuery.not('archived_at','is',null):studentQuery.is('archived_at',null);const {data,error}=await studentQuery;
 if(error){box.textContent='Impossible de charger les élèves : '+error.message;return}
 const studentPhotoUrls=new Map(await Promise.all((data||[]).filter(s=>s.photo_path).map(async s=>[s.id,await tahaStudentPhotoUrl(s.photo_path)])));
 const folderCount=$('studentFolderCount');if(folderCount)folderCount.textContent=(data||[]).length+' dossier'+((data||[]).length===1?'':'s')+' élève'+((data||[]).length===1?'':'s');
 setupAdminDocumentUpload(data||[]);
 const sectionResults=await Promise.allSettled([tahaClient.from('student_schedules').select('id,student_id,title,lesson_day,class_date,start_at,end_at,reminder_minutes,surah_name,ayah_start,ayah_end,meeting_url').order('class_date',{ascending:true}).order('start_at',{ascending:true}),tahaClient.from('attendance').select('student_id,status,lesson_date'),tahaClient.from('student_progress').select('student_id,subject,surah_number,surah_name,ayah_start,ayah_end,lesson_title,progress_status,updated_at'),tahaClient.from('student_documents').select('id,student_id,title,file_type,category,description,file_path,created_at'),tahaClient.from('student_notes').select('id,student_id,title,created_at'),tahaClient.from('student_monthly_records').select('id,student_id,record_month'),tahaClient.from('payments').select('*').order('created_at',{ascending:false})]);
 const [schedules,attendanceResult,progressResult,docsResult,notesResult,monthlyResult,paymentsResult]=sectionResults.map(result=>result.status==='fulfilled'?result.value:{data:null,error:result.reason||new Error('Chargement temporairement indisponible')});
 window.tahaAdminSchedules=schedules.data||[];window.tahaAdminStudents=(data||[]).filter(x=>!x.archived_at);
 const bulkAccessButton=$('createAllStudentAccess');
 if(bulkAccessButton&&!bulkAccessButton.dataset.bound){
  bulkAccessButton.dataset.bound='yes';
  bulkAccessButton.addEventListener('click',async()=>{
   const missing=(window.tahaAdminStudents||[]).filter(x=>!x.auth_user_id);
   const output=$('bulkStudentAccessResult');
   if(!missing.length){if(output)output.textContent='Tous les élèves actifs ont déjà un compte.';return}
   if(!confirm('Créer les identifiants personnels pour les '+missing.length+' élève(s) qui n’ont pas encore de compte ? Les mots de passe provisoires seront affichés une seule fois.'))return;
   bulkAccessButton.disabled=true;bulkAccessButton.textContent='Création des accès…';
   const credentials=[],errors=[];
   for(const student of missing){
    try{
     const {data:created,error}=await tahaClient.functions.invoke('link-existing-student-account',{body:{student_id:student.id}});
     if(error)throw error;if(!created?.success)throw new Error(created?.error||'Création impossible');
     credentials.push(created);
    }catch(err){errors.push(student.full_name+': '+(err?.message||'erreur'))}
   }
   if(output){
    const rows=credentials.map(x=>({name:x.full_name,code:x.student_code,email:x.login_email,password:x.temporary_password}));
    const textRows=rows.map(x=>x.name+' | Code: '+x.code+' | Adresse: '+x.email+' | Mot de passe provisoire: '+x.password).join('\n');
    output.innerHTML=(rows.length?'<div class="credential-result"><h4>Identifiants créés — à conserver immédiatement</h4><p>Les mots de passe ne seront plus affichés après fermeture de cette page.</p><ul>'+rows.map(x=>'<li><b>'+escapeTaha(x.name)+'</b><br>Code : <code>'+escapeTaha(x.code)+'</code><br>Adresse : <code>'+escapeTaha(x.email)+'</code><br>Mot de passe : <code>'+escapeTaha(x.password)+'</code></li>').join('')+'</ul><button type="button" class="secondary-btn" id="copyAllStudentCredentials">Copier tous les identifiants</button></div>':'')+(errors.length?'<div class="folder-data-health has-errors"><b>Comptes non créés :</b><ul>'+errors.map(x=>'<li>'+escapeTaha(x)+'</li>').join('')+'</ul></div>':'');
    $('copyAllStudentCredentials')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(textRows);$('copyAllStudentCredentials').textContent='Identifiants copiés ✓'}catch(_){$('copyAllStudentCredentials').textContent='Copie indisponible'}});
   }
   await loadStudentDirectory();
   bulkAccessButton.disabled=false;bulkAccessButton.textContent='Créer les accès manquants ('+((window.tahaAdminStudents||[]).filter(x=>!x.auth_user_id).length)+')';
  });
 }
 bulkAccessButton&&(bulkAccessButton.textContent='Créer les accès manquants ('+((window.tahaAdminStudents||[]).filter(x=>!x.auth_user_id).length)+')');
 if(localStorage.getItem('tahaAdminRemindersEnabled')==='yes'&&typeof Notification!=='undefined'&&Notification.permission==='granted')scheduleTahaCourseAlerts(window.tahaAdminSchedules,data||[]);
 renderPaymentOverview(data||[],paymentsResult.data||[],paymentsResult.error);
 if(!window.tahaPaymentRealtimeChannel&&tahaClient?.channel){
  window.tahaPaymentRealtimeChannel=tahaClient.channel('taha-admin-payment-alerts')
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'payments'},payload=>{
    if(!currentTahaUser||currentTahaProfile?.role!=='admin')return;
    const p=payload.new||{},student=(data||[]).find(x=>x.id===p.student_id);
    const message='Nouvelle déclaration : '+(student?.full_name||'un élève')+' · '+Number(p.amount||0).toLocaleString('fr-FR')+' FCFA.';
    const status=$('adminDataStatus');if(status)status.textContent='🔔 '+message+' Vérifiez le transfert dans Wave avant validation.';
    if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification('TAHA ACADEMY — Paiement à vérifier',{body:message});
    loadStudentDirectory().catch(()=>{});
   }).subscribe();
 }
  const allProgress=progressResult.data||[],allAttendance=attendanceResult.data||[],allDocs=docsResult.data||[];
  renderAdminDocumentLibrary(allDocs,data||[]);
  const completed=allProgress.filter(x=>x.progress_status==='completed').length;
  const attendanceTotal=allAttendance.length,attendanceGood=allAttendance.filter(x=>['present','late'].includes(x.status)).length;
  $('statStudents').textContent=(data||[]).length;$('statActive').textContent=(data||[]).filter(x=>x.status==='active').length;
  $('statProgress').textContent=(allProgress.length?Math.round(completed/allProgress.length*100):0)+'%';
  $('statAttendance').textContent=(attendanceTotal?Math.round(attendanceGood/attendanceTotal*100):0)+'%';
  const setStat=(id,value)=>{const el=$(id);if(el)el.textContent=String(value)};
  setStat('statDocuments',allDocs.length);setStat('statSchedules',(schedules.data||[]).length);setStat('statNotes',(notesResult.data||[]).length);setStat('statMonthly',(monthlyResult.data||[]).length);setStat('statPayments',(paymentsResult.data||[]).length);setStat('statAnnualFolders',(data||[]).filter(x=>!x.archived_at).length);
  const statusBox=$('adminDataStatus');if(statusBox){const issues=[['Horaires',schedules.error],['Présences',attendanceResult.error],['Progression',progressResult.error],['Documents',docsResult.error],['Notes',notesResult.error],['Bilans mensuels',monthlyResult.error],['Paiements',paymentsResult.error]].filter(x=>x[1]);statusBox.innerHTML=issues.length?'<b>Certains renseignements n’ont pas pu être chargés :</b><ul>'+issues.map(x=>'<li>'+escapeTaha(x[0])+' : '+escapeTaha(x[1].message)+'</li>').join('')+'</ul>':'Toutes les rubriques de données sont accessibles. Les rubriques à zéro attendent encore des informations à enregistrer.';statusBox.classList.toggle('has-errors',issues.length>0)}
  renderProgressRegister(data||[],allProgress);
  const scheduleTarget=$('scheduleStudentTarget');
  if(scheduleTarget){const selected=scheduleTarget.value;scheduleTarget.innerHTML='<option value="all">Tous les élèves actifs</option>'+(data||[]).filter(x=>x.status==='active'&&!x.archived_at).map(x=>'<option value="'+x.id+'">'+escapeTaha(x.full_name)+'</option>').join('');if([...scheduleTarget.options].some(o=>o.value===selected))scheduleTarget.value=selected;}
  const progressByStudent=new Map(),attendanceByStudent=new Map(),searchByStudent=new Map();
  allProgress.forEach(x=>{progressByStudent.set(x.student_id,[...(progressByStudent.get(x.student_id)||[]),x]);searchByStudent.set(x.student_id,[...(searchByStudent.get(x.student_id)||[]),x.subject,x.surah_name,x.lesson_title].filter(Boolean));});
  allAttendance.forEach(x=>attendanceByStudent.set(x.student_id,[...(attendanceByStudent.get(x.student_id)||[]),x]));
  allDocs.forEach(x=>searchByStudent.set(x.student_id,[...(searchByStudent.get(x.student_id)||[]),x.title,x.file_type].filter(Boolean)));
 const nextByStudent={};(schedules.data||[]).forEach(x=>(nextByStudent[x.student_id]??=[]).push(x));Object.values(nextByStudent).forEach(list=>list.sort((a,b)=>(tahaNextClass(a)?.getTime()??Infinity)-(tahaNextClass(b)?.getTime()??Infinity)));
 box.innerHTML=(data||[]).map(s=>{
 const wa=tahaWhatsAppNumber(s.phone||s.guardian_phone||'');
 const parentWa=tahaWhatsAppNumber(s.guardian_phone||'');
 const sch=nextByStudent[s.id]?.[0];
 const when=sch?(sch.class_date||sch.lesson_day)+' · '+String(sch.start_at||'').slice(0,5):'Aucun cours programmé';
 const pctList=progressByStudent.get(s.id)||[],attList=attendanceByStudent.get(s.id)||[];
 const pct=pctList.length?Math.round(pctList.filter(x=>x.progress_status==='completed').length/pctList.length*100):0;
 const present=attList.length?Math.round(attList.filter(x=>['present','late'].includes(x.status)).length/attList.length*100):0;
 const portal=window.location.origin+'/?student='+encodeURIComponent(s.id)+'#tahaOnlineCalls';
 const reminder='Bonjour '+(s.full_name||'')+', rappel TAHA ACADEMY : votre cours est prévu '+when+'. '+(sch?.title||'')+(sch?.meeting_url?'\nLien du cours : '+sch.meeting_url:'')+'\nOuvrez TAHA ACADEMY Online : '+portal+'\nLe professeur vous accueillera dans la salle.';
 const searchText=[s.full_name,s.first_name,s.last_name,s.phone,s.guardian_phone,s.student_code,s.class_level,s.address,s.city].filter(Boolean).join(' ').toLocaleLowerCase('fr');
 return '<article class="student-row-card student-card-clean" data-search="'+escapeTaha(searchText)+'"><button type="button" class="student-row student-row-clean" data-student="'+s.id+'">'+(studentPhotoUrls.get(s.id)?'<img class="student-row-photo" src="'+escapeTaha(studentPhotoUrls.get(s.id))+'" alt="Photo de '+escapeTaha(s.full_name)+'">':'<span class="student-row-photo student-photo-placeholder">👤</span>')+'<span class="student-card-main"><strong>'+escapeTaha(s.full_name)+'</strong><small>'+escapeTaha(s.class_level||'Élève TAHA ACADEMY')+' · '+escapeTaha(s.student_code||'Code non attribué')+'</small><small>Prochain cours : '+escapeTaha(when)+'</small><small>Progression '+pct+'% · Présence '+present+'%</small></span><span class="student-card-open">Ouvrir la boîte →</span></button><div class="student-card-clean-actions"><button type="button" class="primary-btn" data-open-student-folder="'+s.id+'">Ouvrir la boîte</button>'+(wa?'<a class="secondary-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(reminder)+'">Rappel WhatsApp élève</a>':'<span class="meet-missing">Téléphone élève à renseigner</span>')+(parentWa&&parentWa!==wa?'<a class="text-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+parentWa+'?text='+encodeURIComponent(reminder)+'">WhatsApp parent</a>':'')+'<button type="button" class="text-btn" data-edit-student="'+s.id+'">Modifier</button>'+(s.auth_user_id?'<small>Accès élève activé ✓</small>':'<button type="button" class="text-btn" data-create-login="'+s.id+'">Créer l’accès élève</button>')+(s.archived_at?'<button type="button" class="text-btn" data-restore-student="'+s.id+'">Restaurer</button>':'<button type="button" class="text-btn" data-archive-student="'+s.id+'">Archiver</button>')+'</div></article>';
}).join('')||'<p class="empty-state">Aucun élève enregistré. Ajoutez un élève pour créer sa boîte personnelle.</p>'const letters = [
 ['ا','Alif','ا'],['ب','Bā','بَ'],['ت','Tā','تَ'],['ث','Thā','ثَ'],['ج','Jīm','جَ'],['ح','Ḥā','حَ'],['خ','Khā','خَ'],
 ['د','Dāl','دَ'],['ذ','Dhāl','ذَ'],['ر','Rā','رَ'],['ز','Zāy','زَ'],['س','Sīn','سَ'],['ش','Shīn','شَ'],['ص','Ṣād','صَ'],
 ['ض','Ḍād','ضَ'],['ط','Ṭā','طَ'],['ظ','Ẓā','ظَ'],['ع','ʿAyn','عَ'],['غ','Ghayn','غَ'],['ف','Fā','فَ'],['ق','Qāf','قَ'],
 ['ك','Kāf','كَ'],['ل','Lām','لَ'],['م','Mīm','مَ'],['ن','Nūn','نَ'],['ه','Hā','هَ'],['و','Wāw','وَ'],['ي','Yā','يَ']
];
const lessons = [
 {title:'Les piliers de l’islam',category:'Fondements',intro:'L’islam repose sur cinq piliers fondamentaux qui structurent la pratique du musulman.',steps:['L’attestation de foi : témoigner qu’il n’y a de divinité digne d’adoration qu’Allah et que Muhammad ﷺ est Son Messager.','Accomplir les cinq prières obligatoires.','S’acquitter de la zakāt lorsque ses conditions sont réunies.','Jeûner le mois de Ramadan.','Accomplir le pèlerinage à la Maison sacrée pour celui qui en a la capacité.'],note:'Apprenez les cinq piliers dans l’ordre et retenez leur sens. La capacité et les conditions propres à certains piliers sont expliquées dans les cours détaillés.'},
 {title:'Les ablutions (wuḍūʾ)',category:'Purification',intro:'Le wuḍūʾ est une purification rituelle nécessaire à la prière dans les situations où il est requis.',steps:['Avoir l’intention dans le cœur.','Laver les mains.','Rincer la bouche et le nez.','Laver le visage.','Laver les bras jusqu’aux coudes.','Passer les mains mouillées sur la tête.','Laver les pieds jusqu’aux chevilles.'],note:'Cette présentation est un aperçu pédagogique. Les obligations, sunnas et modalités détaillées sont étudiées selon le madhhab mālikite.'},
 {title:'Comment accomplir la prière',category:'Prière',intro:'La prière comporte des conditions, des piliers et des actes recommandés. Voici une première vue d’ensemble.',steps:['Se purifier et vérifier l’entrée de l’heure.','Se tourner vers la qibla et couvrir la nudité rituelle.','Formuler l’intention dans le cœur.','Commencer par le takbīr d’entrée.','Réciter, s’incliner puis se redresser.','Se prosterner, s’asseoir et poursuivre les unités de prière.','Terminer la prière par le salām selon les règles étudiées.'],note:'Les détails des piliers et obligations de la prière seront enseignés progressivement selon l’école mālikite.'},
 {title:'Les cinq prières quotidiennes',category:'Prière',intro:'Le musulman accomplit cinq prières obligatoires chaque jour et nuit.',steps:['Ṣubḥ : deux unités (rakʿāt).','Ẓuhr : quatre unités.','ʿAṣr : quatre unités.','Maghrib : trois unités.','ʿIshāʾ : quatre unités.'],note:'Les horaires varient selon la date et le lieu. Vérifiez les horaires locaux de votre ville.'},
 {title:'Les grandes ablutions (ghusl)',category:'Purification',intro:'Le ghusl est le lavage rituel complet qui est obligatoire dans des situations précises.',steps:['Avoir l’intention de lever l’état d’impureté majeure.','Faire parvenir l’eau à l’ensemble du corps.','Veiller à ne laisser aucune partie du corps sans eau.','Respecter les modalités et obligations détaillées étudiées en cours.'],note:'Les causes qui rendent le ghusl obligatoire et ses obligations précises seront détaillées dans le cours de fiqh mālikite.'},
 {title:'Le jeûne du Ramadan',category:'Adoration',intro:'Le jeûne de Ramadan est une adoration obligatoire pour le musulman remplissant les conditions requises.',steps:['Avoir l’intention du jeûne selon les règles applicables.','S’abstenir de ce qui rompt le jeûne de l’aube au coucher du soleil.','Préserver sa langue, son comportement et ses actes.','Rompre le jeûne au coucher du soleil.'],note:'Les personnes dispensées, les jours à rattraper et les actes qui invalident le jeûne sont étudiés dans une leçon spécifique.'},
 {title:'La zakāt',category:'Adoration',intro:'La zakāt est une obligation financière qui purifie les biens lorsque les conditions sont réunies.',steps:['Identifier les biens concernés par la zakāt.','Vérifier le seuil légal (niṣāb) et les conditions de temps applicables.','Calculer le montant dû selon la catégorie de biens.','Remettre la zakāt aux bénéficiaires autorisés.'],note:'Le calcul dépend du type de bien. Demandez une étude précise de votre situation avant de calculer un montant.'},
 {title:'Le pèlerinage (ḥajj)',category:'Adoration',intro:'Le ḥajj est un pilier de l’islam pour celui qui en a la capacité et remplit les conditions.',steps:['Apprendre les conditions et les rites avant le départ.','Entrer en état de sacralisation (iḥrām) au lieu prescrit.','Accomplir les rites dans leur ordre et leurs temps.','Respecter les interdictions de l’iḥrām et les règles propres à chaque rite.'],note:'Le ḥajj comporte des piliers, obligations et sunnas. Une formation complète est nécessaire avant le voyage.'},
 {title:'La prière funéraire (ṣalāt al-janāza)',category:'Prière',intro:'La prière funéraire est une prière particulière accomplie pour le musulman décédé.',steps:['Se tenir debout lorsque l’on en a la capacité.','Formuler l’intention de prier pour le défunt.','Prononcer les takbīr selon la modalité enseignée.','Faire les invocations pour le défunt.','Terminer par le salām selon la pratique étudiée.'],note:'Les formulations, positions et divergences de détail sont expliquées dans le cours de fiqh.'},
 {"title":"La profession de foi (shahāda)","category":"Foi","intro":"La shahāda est le témoignage fondamental de l’islam. Il faut apprendre ses mots et comprendre leur sens.","steps":["أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللهُ : aucune divinité ne mérite l’adoration sauf Allah.","وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللهِ : Muhammad ﷺ est le Messager d’Allah.","Comprendre que l’adoration doit être vouée à Allah seul.","Suivre le Messager ﷺ avec sincérité et conformément à la Sunna.","Mettre ce témoignage en pratique dans sa vie quotidienne."],"note":"Exemple : invoquer Allah directement et accomplir les actes d’adoration avec sincérité."},
 {"title":"Les six piliers de la foi","category":"Foi","intro":"La foi comprend six fondements que le musulman apprend et confirme.","steps":["Croire en Allah.","Croire en Ses anges.","Croire en Ses livres révélés.","Croire en Ses messagers.","Croire au Jour dernier.","Croire au destin, dans ce qui est bon et ce qui semble difficile."],"note":"Exemple : se rappeler qu’Allah connaît nos actes et que nous aurons à répondre de nos choix."},
 {"title":"La pureté : eau et impuretés","category":"Purification","intro":"La purification concerne le corps, les vêtements et le lieu de prière.","steps":["Apprendre à reconnaître une impureté réelle.","Retirer l’impureté du corps, du vêtement ou de l’endroit concerné.","Utiliser une eau appropriée selon les règles étudiées.","Vérifier la propreté avant la prière.","Demander au professeur les cas particuliers."],"note":"Exemple : si une impureté atteint un vêtement, nettoyer la zone concernée avant de prier."},
 {"title":"Ce qui annule les ablutions","category":"Purification","intro":"Connaître les causes qui imposent de renouveler le wuḍūʾ aide à préserver sa prière.","steps":["Étudier les causes d’annulation selon le madhhab mālikite.","Distinguer le doute de la certitude.","Renouveler les ablutions lorsqu’une cause certaine est survenue.","Ne pas céder aux pensées répétitives sans preuve.","Poser les questions particulières à un enseignant."],"note":"Exemple : ne pas interrompre sa prière sur la base d’un simple doute non confirmé."},
 {"title":"Les conditions de validité de la prière","category":"Prière","intro":"Avant de prier, le musulman vérifie les conditions requises.","steps":["Vérifier l’entrée du temps de la prière.","Être en état de purification rituelle.","Retirer les impuretés selon les règles.","Couvrir la nudité rituelle requise.","S’orienter vers la qibla lorsque cela est possible.","Avoir l’intention dans le cœur."],"note":"Exemple : préparer un endroit propre et vérifier l’heure avant de commencer."},
 {"title":"Les piliers de la prière","category":"Prière","intro":"Les piliers sont les éléments essentiels de la prière. Leur étude détaillée suit l’enseignement mālikite.","steps":["Apprendre la station debout pour celui qui en est capable.","Étudier le takbīr d’entrée et la récitation requise.","Apprendre l’inclinaison et le redressement.","Apprendre la prosternation et la position assise.","Étudier la salutation finale et l’ordre des actes."],"note":"Introduction pédagogique : les formulations exactes et les cas d’oubli doivent être étudiés avec un professeur mālikite."},
 {"title":"Les actes recommandés dans la prière","category":"Prière","intro":"Les actes recommandés embellissent la prière sans être confondus avec ses piliers.","steps":["Apprendre les invocations d’ouverture enseignées.","Réciter avec calme et concentration.","Respecter la quiétude dans chaque posture.","Apprendre les invocations de l’inclinaison et de la prosternation.","Éviter la précipitation et les gestes inutiles."],"note":"Exemple : prendre le temps de se stabiliser dans l’inclinaison avant de se relever."},
 {"title":"La mosquée : règles et bienséance","category":"Comportement","intro":"La mosquée est un lieu d’adoration, de connaissance et de tranquillité.","steps":["Entrer avec respect et éviter de déranger les fidèles.","Préserver la propreté et les équipements.","Mettre en silence les appareils qui dérangent.","Éviter les conversations qui troublent la prière.","Respecter les rangs et les consignes de l’imam."],"note":"Exemple : arriver tôt, ranger ses chaussures et laisser un passage libre."},
 {"title":"La bonté envers les parents","category":"Comportement","intro":"La bienfaisance envers les parents fait partie des grandes obligations morales de l’islam.","steps":["Leur parler avec douceur et respect.","Les aider dans les besoins licites du quotidien.","Éviter les paroles blessantes et l’impatience.","Faire des invocations pour eux.","Garder un comportement respectueux même en cas de désaccord."],"note":"Exemple : aider à la maison et prendre régulièrement de leurs nouvelles."},
 {"title":"Les droits du voisin","category":"Comportement","intro":"Le bon voisinage protège la paix et renforce les liens dans la communauté.","steps":["Ne pas nuire au voisin par les paroles ou les actes.","Respecter son repos et son intimité.","L’aider lorsqu’il traverse une difficulté, selon ses moyens.","Le saluer avec courtoisie.","Éviter les conflits et rechercher une réconciliation juste."],"note":"Exemple : baisser le volume sonore et proposer son aide à un voisin malade."},
 {"title":"La sincérité et l’intention","category":"Cœur et adoration","intro":"La valeur d’un acte dépend notamment de l’intention et de la sincérité envers Allah.","steps":["Rechercher l’agrément d’Allah dans ses œuvres.","Éviter d’agir uniquement pour être admiré.","Renouveler son intention lorsque l’on apprend ou enseigne.","Cacher autant que possible les bonnes œuvres volontaires.","Demander à Allah l’acceptation de ses actes."],"note":"Exemple : étudier le Coran pour se rapprocher d’Allah et appliquer ce que l’on apprend."},
 {"title":"Le repentir (tawba)","category":"Cœur et adoration","intro":"Le repentir sincère consiste à revenir vers Allah après une faute.","steps":["Cesser le péché.","Regretter sincèrement la désobéissance.","Prendre la résolution de ne pas y revenir.","Rendre les droits aux personnes lorsque la faute les concerne.","Multiplier les bonnes œuvres et demander pardon à Allah."],"note":"Exemple : si l’on a pris un bien, le restituer à son propriétaire ou rechercher une réparation juste."},
 {"title":"Les invocations : règles et exemples","category":"Cœur et adoration","intro":"L’invocation est une adoration. Le musulman demande à Allah avec humilité et confiance.","steps":["Commencer par louer Allah et prier sur le Prophète ﷺ.","Invoquer Allah avec sincérité et présence du cœur.","Demander des choses licites et bénéfiques.","Éviter la précipitation et garder espoir.","Apprendre les invocations authentiques du Coran et de la Sunna."],"note":"Exemple : رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ"},
 {"title":"Les adhkār du matin et du soir","category":"Cœur et adoration","intro":"Les évocations du matin et du soir aident le croyant à se rappeler Allah au cours de la journée.","steps":["Choisir un moment régulier le matin et le soir.","Apprendre les formulations rapportées avec leur sens.","Lire avec attention plutôt que se hâter.","Respecter les nombres indiqués dans les sources fiables.","Enseigner les invocations à la famille avec douceur."],"note":"Exemple : réciter Āyat al-Kursī et les sourates protectrices selon les textes authentiques."},
 {"title":"La lecture du Coran et sa bienséance","category":"Coran","intro":"Le Coran se lit avec respect, attention et volonté de comprendre et d’appliquer.","steps":["Se préparer dans un endroit propre et calme.","Lire correctement en respectant les règles apprises.","Écouter attentivement la récitation.","Réfléchir au sens avec une explication fiable.","Mettre en pratique les enseignements."],"note":"Exemple : apprendre quelques versets, écouter leur récitation puis lire leur explication auprès d’un enseignant fiable."},
 {"title":"L’honnêteté et la confiance","category":"Comportement","intro":"La véracité et le respect des dépôts sont des qualités essentielles du musulman.","steps":["Dire la vérité même lorsqu’elle est difficile.","Respecter les engagements licites.","Rendre les objets confiés à leur propriétaire.","Éviter la tricherie dans les études et le commerce.","Reconnaître ses erreurs et réparer le tort causé."],"note":"Exemple : rendre un objet trouvé ou signaler honnêtement une erreur dans un paiement."},
 {"title":"La patience et la gratitude","category":"Cœur et adoration","intro":"Le musulman apprend à patienter dans l’épreuve et à remercier Allah pour Ses bienfaits.","steps":["Patienter dans l’obéissance et éviter les péchés.","Garder une parole correcte pendant les difficultés.","Remercier Allah pour Ses bienfaits.","Utiliser ses bienfaits dans ce qui est bénéfique.","Chercher une aide licite et demander à Allah le secours."],"note":"Exemple : remercier pour la santé en l’utilisant pour prier, apprendre et aider les autres."},
 {"title":"La charité et l’entraide","category":"Adoration","intro":"L’entraide et la générosité soutiennent les personnes vulnérables.","steps":["Aider selon ses moyens et sans humilier le bénéficiaire.","Donner avec une intention sincère.","Accomplir les obligations financières lorsqu’elles sont dues.","Respecter la dignité des personnes aidées.","Participer aux œuvres utiles à la communauté."],"note":"Exemple : offrir un repas, aider un élève à acheter un cahier ou soutenir une personne dans le besoin."}
];
let activeLetter=0, activeLesson=0, quizIndex=1, shapeIndex=1;
const letterForms=[
['ا','ا','ـا','ـا'],['ب','بـ','ـبـ','ـب'],['ت','تـ','ـتـ','ـت'],['ث','ثـ','ـثـ','ـث'],['ج','جـ','ـجـ','ـج'],['ح','حـ','ـحـ','ـح'],['خ','خـ','ـخـ','ـخ'],
['د','د','ـد','ـد'],['ذ','ذ','ـذ','ـذ'],['ر','ر','ـر','ـر'],['ز','ز','ـز','ـز'],['س','سـ','ـسـ','ـس'],['ش','شـ','ـشـ','ـش'],['ص','صـ','ـصـ','ـص'],
['ض','ضـ','ـضـ','ـض'],['ط','طـ','ـطـ','ـط'],['ظ','ظـ','ـظـ','ـظ'],['ع','عـ','ـعـ','ـع'],['غ','غـ','ـغـ','ـغ'],['ف','فـ','ـفـ','ـف'],['ق','قـ','ـقـ','ـق'],
['ك','كـ','ـكـ','ـك'],['ل','لـ','ـلـ','ـل'],['م','مـ','ـمـ','ـم'],['ن','نـ','ـنـ','ـن'],['ه','هـ','ـهـ','ـه'],['و','و','ـو','ـو'],['ي','يـ','ـيـ','ـي']
];
const $=id=>document.getElementById(id);
function tahaWhatsAppNumber(value){let n=String(value||'').replace(/[^0-9]/g,'');if(n.startsWith('00'))n=n.slice(2);if(n.length===9&&/^[37]/.test(n))n='221'+n;return n.length>=11&&n.startsWith('221')?n:n;}
function renderLetters(){ $('letterGrid').innerHTML=letters.map((l,i)=>'<button class="letter '+(i===activeLetter?'active':'')+'" data-letter="'+i+'" aria-label="'+l[1]+'">'+l[0]+'</button>').join('');document.querySelectorAll('[data-letter]').forEach(b=>b.addEventListener('click',()=>selectLetter(+b.dataset.letter)));selectLetter(activeLetter)}
function selectLetter(i){activeLetter=i;const l=letters[i],f=letterForms[i];$('bigLetter').textContent=l[0];$('letterName').textContent=l[1];$('letterHint').textContent='La lettre '+l[1]+'. Écoutez son nom, observez ses quatre formes et entraînez-vous à les reconnaître.';document.querySelectorAll('.letter').forEach((b,n)=>b.classList.toggle('active',n===i));$('letterForms').innerHTML=[['Isolée',f[0]],['Début',f[1]],['Milieu',f[2]],['Fin',f[3]]].map(x=>'<div class="form-card"><span>'+x[0]+'</span><strong>'+x[1]+'</strong><button data-say="'+x[1]+'" aria-label="Écouter la forme">🔊 Écouter</button></div>').join('');document.querySelectorAll('[data-say]').forEach(b=>b.addEventListener('click',()=>speak(b.dataset.say)))}
function speak(text){if(!('speechSynthesis'in window)){alert('La lecture audio n’est pas disponible sur cet appareil.');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.75;const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('ar'));if(voice)u.voice=voice;speechSynthesis.speak(u)}
$('speakLetter').addEventListener('click',()=>speak(arabicLetterNames[activeLetter]));
function renderShapeQuiz(){shapeIndex=(shapeIndex+7)%28;const correct=letters[shapeIndex],form=letterForms[shapeIndex][2];$('shapeQuestion').textContent=form;$('shapePrompt').textContent='À quelle lettre appartient cette forme du milieu ?';const opts=[correct,letters[(shapeIndex+3)%28],letters[(shapeIndex+9)%28]].sort(()=>Math.random()-.5);$('shapeOptions').innerHTML=opts.map(c=>'<button data-shape="'+c[0]+'">'+c[0]+'</button>').join('');$('shapeFeedback').textContent='';document.querySelectorAll('[data-shape]').forEach(b=>b.addEventListener('click',()=>{$('shapeFeedback').textContent=b.dataset.shape===correct[0]?'Excellent ! Vous avez reconnu la forme.':'Pas encore. Regardez la lettre et réessayez.';$('shapeFeedback').style.color=b.dataset.shape===correct[0]?'#0c604c':'#9b573b';if(b.dataset.shape===correct[0])setTimeout(renderShapeQuiz,1100)}))}
function renderQuiz(){const correct=letters[quizIndex];const choices=[correct,letters[(quizIndex+4)%28],letters[(quizIndex+11)%28]].sort(()=>Math.random()-.5);$('quizPrompt').textContent='Quelle lettre correspond au nom « '+correct[1]+' » ?';$('quizOptions').innerHTML=choices.map(c=>'<button data-answer="'+c[0]+'">'+c[0]+'</button>').join('');$('quizFeedback').textContent='';document.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{$('quizFeedback').textContent=b.dataset.answer===correct[0]?'Très bien ! Bonne réponse.':'Essayez encore : relisez le nom de la lettre.';$('quizFeedback').style.color=b.dataset.answer===correct[0]?'#0c604c':'#9b573b'}))}
function renderLessonList(){$('lessonList').innerHTML=lessons.map((l,i)=>'<button class="lesson-choice '+(i===activeLesson?'active':'')+'" data-lesson="'+i+'">'+l.title+'<span>'+l.category+'</span></button>').join('');document.querySelectorAll('[data-lesson]').forEach(b=>b.addEventListener('click',()=>selectLesson(+b.dataset.lesson)))}
function selectLesson(i){activeLesson=(i+lessons.length)%lessons.length;const l=lessons[activeLesson];$('lessonCategory').textContent='LEÇON · '+l.category.toUpperCase();$('lessonTitle').textContent=l.title;$('lessonIntro').textContent=l.intro;$('lessonSteps').innerHTML=l.steps.map(s=>'<li>'+s+'</li>').join('');$('lessonNote').textContent=l.note;document.querySelectorAll('.lesson-choice').forEach((b,n)=>b.classList.toggle('active',n===i))}
$('prevLesson').addEventListener('click',()=>selectLesson(activeLesson-1));$('nextLesson').addEventListener('click',()=>selectLesson(activeLesson+1));
document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.scroll).scrollIntoView({behavior:'smooth'})));
const mobileMenuButton=$('menuToggle'),mobileMainNav=$('mainNav');
if(mobileMenuButton&&mobileMainNav){
 mobileMenuButton.setAttribute('aria-expanded','false');
 mobileMenuButton.addEventListener('click',()=>{const open=mobileMainNav.classList.toggle('open');mobileMenuButton.setAttribute('aria-expanded',String(open));});
 mobileMainNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{mobileMainNav.classList.remove('open');mobileMenuButton.setAttribute('aria-expanded','false');}));
}

const tajweedLessons=[
 {key:'fatha',name:'Fatḥa ـَ',ar:'الْفَتْحَةُ',sample:'بَ تَ جَ',arExplain:'الفتحة علامة توضع فوق الحرف وتدل على صوت قصير قريب من الألف.',fr:'La fatḥa est une petite voyelle au-dessus de la lettre. Elle donne le son bref « a ».',wo:'Fat-ha mooy màndarga ci kaw mbind mi. Dafay joxe baat bu gàtt « a ».',say:'بَ تَ جَ',question:'Quel son bref donne la fatḥa ?',answer:'a',choices:['a','i','ou']},
 {key:'kasra',name:'Kasra ـِ',ar:'الْكَسْرَةُ',sample:'بِ تِ جِ',arExplain:'الكسرة علامة توضع تحت الحرف وتدل على صوت قصير قريب من الياء.',fr:'La kasra est placée sous la lettre. Elle donne le son bref « i ».',wo:'Kasra nekk na ci suuf mbind mi. Dafay joxe baat bu gàtt « i ».',say:'بِ تِ جِ',question:'Quel son bref donne la kasra ?',answer:'i',choices:['a','i','ou']},
 {key:'damma',name:'Ḍamma ـُ',ar:'الضَّمَّةُ',sample:'بُ تُ جُ',arExplain:'الضمة علامة توضع فوق الحرف وتدل على صوت قصير قريب من الواو.',fr:'La ḍamma est placée au-dessus de la lettre. Elle donne le son bref « ou/u ».',wo:'Damma nekk na ci kaw mbind mi. Dafay joxe baat bu gàtt « ou ».',say:'بُ تُ جُ',question:'Quel son bref donne la ḍamma ?',answer:'ou',choices:['a','i','ou']},
 {key:'sukun',name:'Sukūn ـْ',ar:'السُّكُونُ',sample:'أَبْ إِبْ أُبْ',arExplain:'السكون يدل على خلو الحرف من الحركة.',fr:'Le sukūn indique que la consonne ne porte pas de voyelle brève.',wo:'Sukoon dafay wone ne mbind mi amul benn màndarga baat bu gàtt.',say:'أَبْ إِبْ أُبْ',question:'Le sukūn indique…',answer:'absence de voyelle',choices:['a long','absence de voyelle','un tanwīn']},
 {key:'tanwin',name:'Tanwīn ـً ـٍ ـٌ',ar:'التَّنْوِينُ',sample:'بًا بٍ بٌ',arExplain:'التنوين نون ساكنة زائدة تلحق آخر الاسم لفظا لا خطا.',fr:'Le tanwīn ajoute un son « n » à la fin, avec fatḥatān, kasratān ou ḍammatān.',wo:'Tanwiin dafay yokk baat « n » ci mujjeem, ak fathaataan, kasrataan walla dammataan.',say:'كِتَابٌ قَلَمٌ',question:'Le tanwīn ajoute quel son final ?',answer:'n',choices:['m','n','r']},
 {key:'madd',name:'Madd naturel',ar:'الْمَدُّ الطَّبِيعِيُّ',sample:'قَالَ · قِيلَ · يَقُولُ',arExplain:'المد الطبيعي إطالة الصوت بمقدار حركتين عند تحقق حروف المد وشروطها.',fr:'Le madd naturel allonge la voyelle de deux temps : alif après fatḥa, yāʾ sākin après kasra, wāw sākin après ḍamma.',wo:'Madd tabiiy dafay yaatal baat ñaari haraka: alif ginna fatha, yaa ginna kasra, waaw ginna damma.',say:'قَالَ قِيلَ يَقُولُ',question:'Combien de temps pour le madd naturel ?',answer:'2 temps',choices:['1 temps','2 temps','6 temps']},
 {key:'muttasil',name:'Madd muttaṣil',ar:'الْمَدُّ الْمُتَّصِلُ',sample:'جَاءَ · السَّمَاءِ',arExplain:'المد المتصل أن يأتي حرف المد وبعده همز في كلمة واحدة.',fr:'La lettre de madd et la hamza se trouvent dans un même mot. Dans la lecture de Ḥafṣ courante, il est allongé généralement de 4 ou 5 temps.',wo:'Madd muttasil: harf madd ak hamza nekk nañu ci benn baat. Ci riwaayat Hafs, ñu ngi ko yaatal lu tollu ci 4 walla 5 haraka.',say:'جَاءَ السَّمَاءِ',question:'Où se trouve la hamza dans le madd muttaṣil ?',answer:'Dans le même mot',choices:['Dans le même mot','Dans le mot suivant','Il n’y a pas de hamza']},
 {key:'munfasil',name:'Madd munfaṣil',ar:'الْمَدُّ الْمُنْفَصِلُ',sample:'يَا أَيُّهَا · إِنَّا أَعْطَيْنَاكَ',arExplain:'المد المنفصل أن يأتي حرف المد في آخر كلمة والهمز في أول الكلمة التالية.',fr:'La lettre de madd termine un mot et la hamza commence le mot suivant. Dans la lecture de Ḥafṣ courante, il est souvent allongé de 4 ou 5 temps selon la voie retenue.',wo:'Madd munfasil: harf madd jeexal baat bi, hamza tàmbali baat bi ci topp. Ci Hafs, ñu ngi ko yaatal ni tariixa jàng mi tëral.',say:'يَا أَيُّهَا',question:'Où se trouve la hamza dans le madd munfaṣil ?',answer:'Dans le mot suivant',choices:['Dans le même mot','Dans le mot suivant','Il n’y a pas de hamza']},
 {key:'shadda',name:'Shadda ـّ',ar:'الشَّدَّةُ',sample:'بَّ · رَبِّ · إِنَّ',arExplain:'الشدة تدل على حرفين متماثلين: الأول ساكن والثاني متحرك.',fr:'La shadda indique le redoublement de la consonne : on marque un arrêt très bref puis on prononce la lettre avec insistance.',wo:'Shadda dafay wone ne dañuy delloo baat bi ñaari yoon ci benn mbind: taxaw tuuti te wax ko bu dëgër.',say:'بَّ رَبِّ إِنَّ',question:'Que signifie la shadda ?',answer:'Consonne doublée',choices:['Consonne doublée','Voyelle longue','Absence de voyelle']},
 {key:'qalqalah',name:'Qalqala',ar:'الْقَلْقَلَةُ',sample:'أَحَدْ · يَجْعَلْ · الْفَلَقْ',arExplain:'القلقلة اضطراب الصوت عند النطق بحروف قطب جد إذا سكنت.',fr:'La qalqala est un léger écho sur les lettres ق ط ب ج د lorsqu’elles sont sākin. Il faut éviter d’ajouter une voyelle.',wo:'Qalqala mooy baat bu mel ni dëpp ci qaf, taa, baa, jiim ak daal bu ñu nekké sukuun. Bul yokk benn voyelle.',say:'قُطْبُ جَدٍّ',question:'Quelles lettres portent la qalqala ?',answer:'ق ط ب ج د',choices:['ق ط ب ج د','ا و ي','س ش ص']},
 {key:'madd-lazim',name:'Madd lāzim',ar:'الْمَدُّ اللَّازِمُ',sample:'الضَّالِّينَ · آلآنَ',arExplain:'المد اللازم أن يأتي بعد حرف المد سكون أصلي، ومقداره ست حركات في رواية حفص.',fr:'Le madd lāzim est suivi d’un sukūn original, dans un même mot ou une lettre isolée. Il est allongé de six temps dans la lecture de Ḥafṣ.',wo:'Madd laazim: madd bi topp ci sukuun bu sax. Ci Hafs, ñu ngi ko yaatal juróom-benn haraka.',say:'الضَّالِّينَ',question:'Combien de temps pour le madd lāzim ?',answer:'6 temps',choices:['2 temps','4 temps','6 temps']},
 {key:'madd-arid',name:'Madd ʿāriḍ li-s-sukūn',ar:'الْمَدُّ الْعَارِضُ لِلسُّكُونِ',sample:'الْعَالَمِينَ ۝ · الرَّحِيمِ ۝',arExplain:'المد العارض للسكون يكون عند الوقف على كلمة قبل آخرها حرف مد، ويجوز مده حركتين أو أربعا أو ستا.',fr:'Lorsqu’on s’arrête sur un mot et que la dernière lettre devient sākin à cause de l’arrêt, le madd précédent peut être lu de 2, 4 ou 6 temps.',wo:'Bu ñu taxaw ci baat, sukuun bu taxaw bi mën na topp ci madd. Mën nañu yaatal 2, 4 walla 6 haraka.',say:'الْعَالَمِينَ',question:'Quelles durées sont possibles à l’arrêt ?',answer:'2, 4 ou 6',choices:['1 ou 3','2, 4 ou 6','Toujours 6']},
 {key:'hamza',name:'Hamza waṣl et qaṭʿ',ar:'هَمْزَةُ الْوَصْلِ وَالْقَطْعِ',sample:'ٱهْدِنَا · أَنْعَمْتَ',arExplain:'همزة القطع تثبت ابتداء ووصلا، وهمزة الوصل تثبت ابتداء وتسقط في درج الكلام.',fr:'La hamza qaṭʿ se prononce au début et en liaison. La hamza waṣl se prononce au début, mais tombe lorsqu’on lie avec le mot précédent.',wo:'Hamza qat’ dañuy wax ko ci tàmbali ak ci jokkoo. Hamza wasl dañuy wax ko ci tàmbali, waaye dafay dal ci jokkoo ak baat bi jiitu.',say:'ٱهْدِنَا أَنْعَمْتَ',question:'La hamza waṣl se prononce-t-elle en liaison ?',answer:'Non',choices:['Oui toujours','Non','Seulement à la fin']}

];
let activeTajweed=0;
function renderTajweed(){
 const x=tajweedLessons[activeTajweed];
 $('tajweedTabs').innerHTML=tajweedLessons.map((v,i)=>'<button class="tajweed-tab '+(i===activeTajweed?'active':'')+'" data-taj="'+i+'">'+v.name+'</button>').join('');
 $('tajweedTabs').querySelectorAll('[data-taj]').forEach(b=>b.addEventListener('click',()=>{activeTajweed=Number(b.dataset.taj);renderTajweed()}));
 $('tajweedDetail').innerHTML='<div class="tajweed-ar" dir="rtl">'+x.ar+'<br><strong>'+x.sample+'</strong></div><div class="tajweed-languages"><article><b>Français</b><p>'+x.fr+'</p></article><article><b>العربية</b><p dir="rtl">تعرّف على العلامة واستمع إلى المثال ثم كرّر القراءة.</p></article><article><b>Wolof</b><p>'+x.wo+'</p></article></div><button class="secondary-btn" id="tajweedAudio">🔊 Écouter l’exemple</button>';
 $('tajweedAudio').addEventListener('click',()=>speak(x.say));
 $('tajweedDetail').insertAdjacentHTML('beforeend','<p class="tajweed-caution">Les durées exactes du madd dépendent de la riwāya et de la voie de transmission. Ces explications sont une initiation : faites vérifier la récitation par votre professeur, notamment selon Warsh ʿan Nāfiʿ.</p>');
 $('tajweedQuestion').textContent=x.question;
 $('tajweedAnswers').innerHTML=x.choices.map(v=>'<button data-taj-answer="'+v+'">'+v+'</button>').join('');
 $('tajweedFeedback').textContent='';
 $('tajweedAnswers').querySelectorAll('[data-taj-answer]').forEach(b=>b.addEventListener('click',()=>{$('tajweedFeedback').textContent=b.dataset.tajAnswer===x.answer?'Bonne réponse !':'Réessayez en observant l’exemple.';$('tajweedFeedback').style.color=b.dataset.tajAnswer===x.answer?'#0c604c':'#9b573b'}));
}

renderLetters();renderQuiz();renderShapeQuiz();renderLessonList();selectLesson(0);renderTajweed();


/* TAHA Academy: secure student workspace, Qur'an reader and multilingual learning */
const TAHA_SUPABASE_URL='https://wtxuzsycptlhzezfdulr.supabase.co';
const TAHA_SUPABASE_KEY='sb_publishable__H6smlWB3TYFqg1pAAxUMg_zUmTOYY0';
let currentTahaUser=null,currentTahaProfile=null,currentTahaStudent=null;
let tahaClient=null;
let tahaAuthListenerAttached=false;
function initializeTahaClient(){
 if(!tahaClient&&window.supabase?.createClient){tahaClient=window.supabase.createClient(TAHA_SUPABASE_URL,TAHA_SUPABASE_KEY);window.tahaClient=tahaClient}
 if(tahaClient&&!tahaAuthListenerAttached){
  tahaAuthListenerAttached=true;
  tahaClient.auth.onAuthStateChange((_event,session)=>{
   currentTahaUser=session?.user||null;
   if(!session){currentTahaProfile=null;currentTahaStudent=null;if($('authPanel'))$('authPanel').hidden=false;if($('dashboardPanel'))$('dashboardPanel').hidden=true}
  });
 }
 return tahaClient;
}
let tahaClientWaitExpired=false;
const tahaClientReady=Promise.race([window.tahaSupabaseReady||Promise.resolve(false),new Promise(resolve=>setTimeout(()=>resolve(false),7000))]).then(()=>{
 const client=initializeTahaClient();
 if(!client)tahaClientWaitExpired=true;
 return client;
});
window.addEventListener('taha-supabase-ready',()=>{if(tahaClientWaitExpired&&initializeTahaClient())loadTahaSession()});
initializeTahaClient();
let tahaReminderTimers=[];
let tahaAlarmAudioContext=null;
let tahaServiceWorkerRegistration=null;
// Le service worker est enregistré une seule fois par pwa.js afin d’éviter les versions concurrentes.
function tahaNextClass(item){
 const now=new Date(), dayNames=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 const parseDay=v=>{if(!v)return null;const z=String(v).toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'');return dayNames.findIndex(d=>d===z)};
 let date;
 if(item.class_date){const [y,m,d]=String(item.class_date).slice(0,10).split('-').map(Number);date=new Date(y,m-1,d)}
 else {date=new Date(now.getFullYear(),now.getMonth(),now.getDate());const target=parseDay(item.lesson_day);if(target<0)return null;date.setDate(date.getDate()+((target-date.getDay()+7)%7))}
 const [hh,mm]=String(item.start_at||'09:00').slice(0,5).split(':').map(Number);date.setHours(hh||0,mm||0,0,0);
 if(date<=now && !item.class_date){date.setDate(date.getDate()+7)}
 if(date<=now && item.class_date){const target=parseDay(item.lesson_day);if(target<0)return null;date=new Date(now.getFullYear(),now.getMonth(),now.getDate());date.setDate(date.getDate()+((target-date.getDay()+7)%7));date.setHours(hh||0,mm||0,0,0);if(date<=now)date.setDate(date.getDate()+7)}
 return date;
}
function playTahaAlarm(){
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;tahaAlarmAudioContext=tahaAlarmAudioContext||new C();if(tahaAlarmAudioContext.state==='suspended')tahaAlarmAudioContext.resume();[0,0.35,0.7].forEach((delay)=>{const osc=tahaAlarmAudioContext.createOscillator(),gain=tahaAlarmAudioContext.createGain();osc.type='sine';osc.frequency.value=880;gain.gain.setValueAtTime(0.0001,tahaAlarmAudioContext.currentTime+delay);gain.gain.exponentialRampToValueAtTime(0.22,tahaAlarmAudioContext.currentTime+delay+0.03);gain.gain.exponentialRampToValueAtTime(0.0001,tahaAlarmAudioContext.currentTime+delay+0.22);osc.connect(gain);gain.connect(tahaAlarmAudioContext.destination);osc.start(tahaAlarmAudioContext.currentTime+delay);osc.stop(tahaAlarmAudioContext.currentTime+delay+0.24)})}catch(e){}
}
function scheduleTahaCourseAlerts(items,students){
 tahaReminderTimers.forEach(clearTimeout);tahaReminderTimers=[];
 const names=new Map((students||[]).map(s=>[s.id,s.full_name]));
 const now=Date.now();let count=0;
 (items||[]).forEach(item=>{
  const start=tahaNextClass(item);if(!start)return;
  const student=names.get(item.student_id)||'votre cours';
  const lesson=item.title||'Cours TAHA ACADEMY';
  const surah=item.surah_name?' · Sourate '+item.surah_name:'';
  [60,5].forEach(minutes=>{
   const delay=start.getTime()-minutes*60000-now;
   if(delay<1000||delay>2140000000)return;
   const timer=setTimeout(async()=>{
    const title=minutes===5?'TAHA ACADEMY — Cours dans 5 minutes':'TAHA ACADEMY — Cours dans 1 heure';
    const body=student+' : '+lesson+surah+'. Début à '+String(item.start_at||'').slice(0,5)+'.';
    playTahaAlarm();
    try{
     if(tahaServiceWorkerRegistration)await tahaServiceWorkerRegistration.showNotification(title,{body,tag:'taha-'+item.id+'-'+minutes,requireInteraction:true,data:{url:'/#tahaOnlineCalls'}});
     else if('Notification'in window&&Notification.permission==='granted')new Notification(title,{body,tag:'taha-'+item.id+'-'+minutes});
    }catch(e){}
   },delay);
   tahaReminderTimers.push(timer);count++;
  });
 });
 return count;
}
async function activateTahaNotifications(items,students,statusNode){
 if(!('Notification'in window)){if(statusNode)statusNode.textContent='Les notifications ne sont pas prises en charge par ce navigateur.';return}
 let permission=Notification.permission;
 if(permission!=='granted')permission=await Notification.requestPermission();
 if(permission!=='granted'){if(statusNode)statusNode.textContent='Autorisez les notifications pour recevoir les rappels.';return}
 try{if('serviceWorker'in navigator)tahaServiceWorkerRegistration=await navigator.serviceWorker.ready}catch(e){}
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(AudioContextClass){tahaAlarmAudioContext=tahaAlarmAudioContext||new AudioContextClass();if(tahaAlarmAudioContext.state==='suspended')await tahaAlarmAudioContext.resume()}
 const count=scheduleTahaCourseAlerts(items,students);
 if(statusNode)statusNode.textContent=count?count+' rappel(s) programmé(s) sur cet appareil. Gardez TAHA ouvert pour les alertes et le son.':'Aucun cours à venir dans la période de programmation.';
}
const quranAudio=new Audio();
const quranFullAudio=$('quranFullAudio');
const quranApi='https://api.alquran.cloud/v1';
window.tahaSurahMeta=window.tahaSurahMeta||[];
let currentQuranSurah=null,currentQuranAyah=null;
async function loadSurahList(){
 const sel=$('surahSelect'); if(!sel)return;
 try{
  const r=await fetch(quranApi+'/surah');if(!r.ok)throw Error('HTTP '+r.status);
  const j=await r.json();if(j.code!==200||!Array.isArray(j.data)||j.data.length!==114)throw Error('Quran list incomplete');
  window.tahaSurahMeta=j.data.map(s=>({number:s.number,name:s.name,englishName:s.englishName,numberOfAyahs:s.numberOfAyahs}));
  sel.innerHTML=j.data.map(s=>'<option value="'+s.number+'">'+s.number+'. '+s.name+' — '+s.englishName+' ('+s.numberOfAyahs+' versets)</option>').join('');
  const last=Number(localStorage.getItem('taha-quran-last-surah')||1);sel.value=String(last>=1&&last<=114?last:1);
  await showSurah();
 }catch(e){sel.innerHTML='<option value="">Chargement impossible — vérifiez Internet puis réessayez</option>';$('quranReader').textContent='Le texte intégral sera disponible dès que la connexion à la bibliothèque coranique sera rétablie.'}
}
async function showSurah(){
 const n=Number($('surahSelect')?.value),box=$('quranReader');if(!n||!box)return;
 box.innerHTML='<p>Chargement de la sourate et de tous ses versets…</p>';
 try{
  const r=await fetch(quranApi+'/surah/'+n+'/quran-uthmani');if(!r.ok)throw Error('HTTP '+r.status);
  const j=await r.json();if(j.code!==200||!j.data||!Array.isArray(j.data.ayahs)||j.data.ayahs.length!==j.data.numberOfAyahs)throw Error('Réponse incomplète');
  currentQuranSurah=j.data;localStorage.setItem('taha-quran-last-surah',String(n));
  const head=document.createElement('div');head.className='surah-heading';
  const count=document.createElement('span');count.textContent=j.data.numberOfAyahs+' versets · '+j.data.number+' / 114';
  const title=document.createElement('h3');title.textContent=j.data.name;
  const sub=document.createElement('p');sub.textContent=j.data.englishName+' · '+(j.data.revelationType==='Meccan'?'مَكِّيَّة':'مَدَنِيَّة');
  head.append(count,title,sub);box.replaceChildren(head);
  const flow=document.createElement('div');flow.className='ayah-flow';
  j.data.ayahs.forEach(a=>{
   const article=document.createElement('article');article.className='ayah';article.id='ayah-'+a.numberInSurah;
   article.tabIndex=0;article.setAttribute('role','button');article.setAttribute('aria-label','Sélectionner le verset '+a.numberInSurah);
   const num=document.createElement('span');num.className='ayah-number';num.textContent=String(a.numberInSurah);
   const textNode=document.createElement('p');textNode.lang='ar';textNode.dir='rtl';textNode.textContent=a.text;
   const listen=document.createElement('button');listen.type='button';listen.className='audio-ayah';listen.textContent='▶ Écouter ce verset';
   listen.addEventListener('click',async ev=>{ev.stopPropagation();await playAyah(n,a.numberInSurah,listen)});
   article.addEventListener('click',()=>selectQuranAyah(a));
   article.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();selectQuranAyah(a)}});
   article.append(num,textNode,listen);flow.append(article);
  });
  box.append(flow);
  selectQuranAyah(j.data.ayahs[0],false);  const saved=Number(localStorage.getItem('taha-quran-last-ayah')||1);
  if(saved>1&&saved<=j.data.numberOfAyahs){const target=j.data.ayahs[saved-1];if(target)selectQuranAyah(target,false)}
 }catch(e){box.textContent='Impossible de charger tous les versets de cette sourate. Vérifiez la connexion puis réessayez.'}
}
function selectQuranAyah(a,scroll=true){
 if(!a)return;currentQuranAyah=a;
 document.querySelectorAll('#quranReader .ayah.selected').forEach(el=>el.classList.remove('selected'));
 const row=$('ayah-'+a.numberInSurah);row?.classList.add('selected');
 const model=$('quranWritingModel');if(model){model.textContent=a.text;model.dataset.ayah=String(a.numberInSurah)}
 localStorage.setItem('taha-quran-last-ayah',String(a.numberInSurah));
 if(scroll&&row)row.scrollIntoView({behavior:'smooth',block:'center'});
}
async function playAyah(surah,ayah,button){
 try{
  if(button){button.disabled=true;button.textContent='Chargement…'}
  const r=await fetch(quranApi+'/ayah/'+surah+':'+ayah+'/ar.alafasy');if(!r.ok)throw Error('Audio');
  const j=await r.json();if(!j.data?.audio)throw Error('Audio indisponible');
  quranAudio.src=j.data.audio;await quranAudio.play();
  if(button){button.textContent='▶ Lecture en cours';quranAudio.onended=()=>{button.disabled=false;button.textContent='▶ Écouter ce verset'}}
  $('quranAudioStatus').textContent='Lecture du verset '+ayah+' de la sourate '+surah+'.';
 }catch(e){if(button){button.disabled=false;button.textContent='Audio indisponible'}$('quranAudioStatus').textContent='Audio momentanément indisponible. Réessayez.'}
}
$('loadSurah')?.addEventListener('click',showSurah);
$('surahSelect')?.addEventListener('change',()=>{if(quranFullAudio){quranFullAudio.pause();quranFullAudio.removeAttribute('src')}});
$('playFullSurah')?.addEventListener('click',async()=>{
 const n=Number($('surahSelect')?.value);if(!n)return;
 const status=$('quranAudioStatus');status.textContent='Préparation de la récitation complète…';
 try{
  quranAudio.pause();
  quranFullAudio.src='https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/'+n+'.mp3';
  quranFullAudio.load();await quranFullAudio.play();
  status.textContent='Récitation complète en cours — Mishary Alafasy.';
 }catch(e){status.textContent='La récitation complète n’a pas pu démarrer. Vérifiez Internet et touchez Lecture sur le lecteur audio.'}
});
$('stopQuranAudio')?.addEventListener('click',()=>{quranAudio.pause();quranFullAudio?.pause();$('quranAudioStatus').textContent='Lecture arrêtée.'});
$('goQuranAyah')?.addEventListener('click',()=>{
 const n=Number($('quranAyahSearch')?.value),a=currentQuranSurah?.ayahs?.[n-1];
 if(!a){$('quranAudioStatus').textContent='Entrez un numéro de verset valide pour cette sourate.';return}
 selectQuranAyah(a,true);
});
$('listenWritingAyah')?.addEventListener('click',()=>{if(currentQuranSurah&&currentQuranAyah)playAyah(currentQuranSurah.number,currentQuranAyah.numberInSurah)});
function setupQuranWriting(){
 const canvas=$('quranWritingCanvas');if(!canvas)return;const ctx=canvas.getContext('2d');let drawing=false;
 const point=ev=>{const rect=canvas.getBoundingClientRect();return{x:(ev.clientX-rect.left)*canvas.width/rect.width,y:(ev.clientY-rect.top)*canvas.height/rect.height}};
 const start=ev=>{drawing=true;canvas.setPointerCapture?.(ev.pointerId);const p=point(ev);ctx.beginPath();ctx.moveTo(p.x,p.y)};
 const move=ev=>{if(!drawing)return;const p=point(ev);ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#0c604c';ctx.lineTo(p.x,p.y);ctx.stroke()};
 const stop=()=>{drawing=false;ctx.closePath()};
 canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
 $('clearQuranWriting')?.addEventListener('click',()=>ctx.clearRect(0,0,canvas.width,canvas.height));
}
setupQuranWriting();loadSurahList();

function setAuthMessage(t){const el=$('authMessage');if(el)el.textContent=t}

async function loadStudentMessages(){
 const box=$('studentMessageList');if(!box||!currentTahaUser)return;
 const {data,error}=await tahaClient.from('taha_messages').select('*').eq('sender_user_id',currentTahaUser.id).order('created_at',{ascending:false});
 if(error){box.innerHTML='<p>Impossible de charger vos messages : '+escapeTaha(error.message)+'</p>';return}
 if(!data?.length){box.innerHTML='<p>Aucun message envoyé pour le moment.</p>';return}
 box.innerHTML=data.map(m=>'<article class="taha-message-card"><div class="taha-message-meta"><strong>'+escapeTaha(m.subject)+'</strong><span>'+new Date(m.created_at).toLocaleString('fr-FR')+' · '+(m.status==='replied'?'Réponse reçue':m.status==='read'?'Lu par l’administration':'Envoyé')+'</span></div><p>'+escapeTaha(m.body).replaceAll('\n','<br>')+'</p>'+(m.admin_reply?'<div class="taha-message-reply"><b>Réponse de TAHA ACADEMY</b><p>'+escapeTaha(m.admin_reply).replaceAll('\n','<br>')+'</p><small>'+(m.replied_at?new Date(m.replied_at).toLocaleString('fr-FR'):'')+'</small></div>':'<small>En attente de réponse de l’administration.</small>')+'</article>').join('');
}
async function loadAdminMessages(){
 const box=$('adminMessageList');if(!box)return;
 const {data,error}=await tahaClient.from('taha_messages').select('*').order('created_at',{ascending:false}).limit(100);
 if(error){box.innerHTML='<p>Impossible de charger les messages : '+escapeTaha(error.message)+'</p>';return}
 const ids=[...new Set((data||[]).map(m=>m.sender_user_id))];const studentIds=[...new Set((data||[]).map(m=>m.student_id).filter(Boolean))];const [profileLookup,studentLookup]=await Promise.all([ids.length?tahaClient.from('profiles').select('user_id,email').in('user_id',ids):Promise.resolve({data:[]}),studentIds.length?tahaClient.from('students').select('id,full_name').in('id',studentIds):Promise.resolve({data:[]})]);const emails=new Map((profileLookup.data||[]).map(p=>[p.user_id,p.email]));const studentNames=new Map((studentLookup.data||[]).map(s=>[s.id,s.full_name]));const pending=(data||[]).filter(m=>m.status==='new').length;
 const count=$('adminMessageCount');if(count)count.textContent=(data||[]).length+' message(s) · '+pending+' nouveau(x)';
 if(!data?.length){box.innerHTML='<p>Aucun message reçu pour le moment.</p>';return}
 box.innerHTML=data.map(m=>'<article class="taha-message-card '+(m.status==='new'?'is-new':'')+'"><div class="taha-message-meta"><strong>'+escapeTaha(m.subject)+'</strong><span>'+new Date(m.created_at).toLocaleString('fr-FR')+' · '+(m.sender_role==='parent'?'Parent':'Élève')+'</span></div><p><b>Compte expéditeur :</b> '+escapeTaha(m.sender_user_id)+'</p><p>'+escapeTaha(m.body).replaceAll('\n','<br>')+'</p>'+(m.admin_reply?'<div class="taha-message-reply"><b>Réponse déjà envoyée</b><p>'+escapeTaha(m.admin_reply).replaceAll('\n','<br>')+'</p></div>':'')+'<form class="taha-reply-form" data-message-reply="'+m.id+'"><label>Votre réponse<textarea name="admin_reply" rows="3" maxlength="5000" required placeholder="Écrire une réponse…">'+escapeTaha(m.admin_reply||'')+'</textarea></label><div class="taha-message-actions"><button class="primary-btn" type="submit">Envoyer la réponse</button><button class="secondary-btn" type="button" data-message-read="'+m.id+'">Marquer comme lu</button><button class="secondary-btn" type="button" data-message-delete="'+m.id+'">Supprimer</button></div></form></article>').join('');
}
$('studentMessageForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget,btn=form.querySelector('button[type="submit"]'),status=$('studentMessageStatus');
 if(!currentTahaUser||!currentTahaProfile||!['student','parent'].includes(currentTahaProfile.role)){if(status)status.textContent='Connectez-vous avec un compte élève ou parent pour envoyer un message.';return}
 btn.disabled=true;if(status)status.textContent='Envoi du message…';
 const values=Object.fromEntries(new FormData(form).entries());
 const {error}=await tahaClient.from('taha_messages').insert({sender_user_id:currentTahaUser.id,student_id:currentTahaProfile.student_id,sender_role:currentTahaProfile.role,subject:values.subject,body:values.body});
 if(error){if(status)status.textContent='Envoi impossible : '+error.message;btn.disabled=false;return}
 form.reset();if(status)status.textContent='Votre message a bien été envoyé à l’administration.';await loadStudentMessages();btn.disabled=false;
});
$('adminMessageList')?.addEventListener('submit',async e=>{
 const form=e.target.closest('[data-message-reply]');if(!form)return;e.preventDefault();
 const id=form.dataset.messageReply,reply=new FormData(form).get('admin_reply')?.toString().trim();if(!reply)return;
 const btn=form.querySelector('button[type="submit"]');btn.disabled=true;
 const {error}=await tahaClient.from('taha_messages').update({admin_reply:reply,status:'replied',replied_at:new Date().toISOString()}).eq('id',id);
 if(error){alert('Réponse non envoyée : '+error.message);btn.disabled=false;return}await loadAdminMessages();
});
$('adminMessageList')?.addEventListener('click',async e=>{
 const read=e.target.closest('[data-message-read]'),del=e.target.closest('[data-message-delete]');
 if(read){const {error}=await tahaClient.from('taha_messages').update({status:'read',read_at:new Date().toISOString()}).eq('id',read.dataset.messageRead);if(error)alert(error.message);else await loadAdminMessages()}
 if(del){if(!confirm('Supprimer définitivement ce message ?'))return;const {error}=await tahaClient.from('taha_messages').delete().eq('id',del.dataset.messageDelete);if(error)alert(error.message);else await loadAdminMessages()}
});
function subscribeTahaMessages(){
 if(!tahaClient||window.tahaMessagesChannel)return;
 window.tahaMessagesChannel=tahaClient.channel('taha-internal-messages').on('postgres_changes',{event:'*',schema:'public',table:'taha_messages'},()=>{
  if(currentTahaProfile&&['admin'].includes(currentTahaProfile.role))loadAdminMessages();else if(currentTahaUser)loadStudentMessages();
 }).subscribe();
}

function tahaSetStudentOnlyView(enabled){
 document.body.classList.toggle('taha-student-mode',!!enabled);
 const allowed=new Set(['cours','coran-teacher','ctExerciseLibrary','ctReadingMastery','ctAdvancedPractice','ctWritingNotebook','alphabet','debutants','quran','quranWritingPanel','grand-groupe','tahaOnlineCalls','espace-eleves']);
 document.querySelectorAll('main > section').forEach(section=>{section.hidden=!!enabled&&!allowed.has(section.id);if(!enabled)section.hidden=false});
 const header=document.querySelector('.topbar');if(header)header.hidden=!!enabled;
 document.querySelectorAll('.callout,.payment-contact-panel,.site-footer').forEach(el=>{el.hidden=!!enabled});
 const registration=$('inscription-eleve');if(registration)registration.hidden=!!enabled;
}
async function loadTahaSession(){
 const authPanel=$('authPanel'),dashboard=$('dashboardPanel');
 if(!tahaClient)await tahaClientReady;
 initializeTahaClient();
 if(!tahaClient){setAuthMessage('Connexion sécurisée indisponible pour le moment. Vérifiez Internet puis réessayez.');return}
 try{
  const sessionResult=await tahaClient.auth.getSession();
  if(sessionResult.error)throw sessionResult.error;
  const session=sessionResult.data?.session;
  tahaSetStudentOnlyView(false);if(!session){if(authPanel)authPanel.hidden=false;if(dashboard)dashboard.hidden=true;return}
  currentTahaUser=session.user;
  const profileResult=await tahaClient.from('profiles').select('user_id,email,role,student_id').eq('user_id',session.user.id).maybeSingle();
  if(profileResult.error)throw profileResult.error;
  const profile=profileResult.data;
  if(!profile){setAuthMessage('Profil non trouvé pour ce compte. Contactez l’administrateur TAHA.');if(authPanel)authPanel.hidden=false;if(dashboard)dashboard.hidden=true;return}
  currentTahaProfile=profile;
  if(authPanel)authPanel.hidden=true;
  if(dashboard)dashboard.hidden=false;
  $('userRole').textContent='ESPACE '+String(profile.role||'').toUpperCase();
  $('welcomeName').textContent=session.user.email||'Bienvenue';
  if(['admin'].includes(profile.role)){
   tahaSetStudentOnlyView(false);
   $('adminTools').hidden=false;$('studentFolder').hidden=true;
   subscribeTahaMessages();const adminLoads=await Promise.allSettled([loadStudentDirectory(),loadCourseManager(),loadRegistrationRequests(),loadAdminMessages()]);
   if(adminLoads.some(x=>x.status==='rejected')){const status=$('adminDataStatus');if(status){status.textContent='Certaines rubriques n’ont pas pu être chargées. Vérifiez la connexion puis actualisez les données.';status.classList.add('has-errors')}}
   const requestedStudent=new URLSearchParams(window.location.search).get('student');
   if(requestedStudent){$('studentFolder').hidden=false;await loadStudentFolder(requestedStudent,true)}
  }else{
   tahaSetStudentOnlyView(true);
   $('adminTools').hidden=true;
   const quick=$('dashboardPanel')?.querySelector('.dashboard-quicklinks');
   if(quick)quick.innerHTML='<b>Mon espace élève</b><a href="#cours">📚 Mes cours</a><a href="#coran-teacher">📖 Leçons</a><a href="#tahaOnlineCalls">📞 Appels et cours en direct</a>';
   const messages=$('studentMessages');if(messages)messages.hidden=true;
   const folder=$('studentFolder');
   if(folder){
    folder.hidden=false;
    folder.innerHTML='<div class="student-folder-dashboard"><div class="student-folder-dashboard-heading"><div><span class="eyebrow">ESPACE ÉLÈVE PRIVÉ</span><h3>Bienvenue dans votre espace de cours</h3><p>Vous avez accès uniquement aux cours et leçons qui vous sont attribués, ainsi qu’aux appels publiés pour vous. Les dossiers, coordonnées et paiements des autres élèves ne sont pas accessibles.</p></div></div><div class="dashboard-quicklinks"><a href="#cours">📚 Consulter mes cours</a><a href="#coran-teacher">📖 Accéder aux leçons</a><a href="#tahaOnlineCalls">📞 Rejoindre un appel ou un cours</a></div></div>';
   }
   if(!profile.student_id){if(folder)folder.querySelector('p').textContent='Aucun cours n’est encore associé à ce compte. Contactez le professeur.';return}
   await loadStudentFolder(profile.student_id,false);
   if(typeof Notification!=='undefined'&&Notification.permission==='granted'){
    try{if('serviceWorker'in navigator)tahaServiceWorkerRegistration=await navigator.serviceWorker.ready}catch(e){}
    const ownSchedules=await tahaClient.from('student_schedules').select('*').eq('student_id',profile.student_id);
    if(!ownSchedules.error)scheduleTahaCourseAlerts(ownSchedules.data||[],[currentTahaStudent||{id:profile.student_id,full_name:session.user.email}]);
   }
  }
 }catch(err){
  console.error('TAHA session error:',err);
  const message='Une partie des données n’a pas pu être chargée : '+(err?.message||'erreur de connexion')+'. Le tableau de bord reste ouvert ; vérifiez la connexion puis actualisez les données.';
  if(currentTahaProfile){
   if(authPanel)authPanel.hidden=true;
   if(dashboard)dashboard.hidden=false;
   const isAdmin=['admin'].includes(currentTahaProfile.role);
   if($('adminTools'))$('adminTools').hidden=!isAdmin;
   if($('studentFolder'))$('studentFolder').hidden=isAdmin;
   const statusBox=$('adminDataStatus');
   if(statusBox){statusBox.textContent=message;statusBox.classList.add('has-errors')}
   else setAuthMessage(message);
  }else{
   setAuthMessage('Impossible de vérifier votre connexion : '+(err?.message||'erreur de connexion')+'. Connectez-vous de nouveau.');
   if(authPanel)authPanel.hidden=false;
   if(dashboard)dashboard.hidden=true;
  }
 }
}
$('loginForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const btn=e.currentTarget.querySelector('button[type="submit"]');if(btn)btn.disabled=true;
 setAuthMessage('Connexion sécurisée…');
 try{
  await tahaClientReady;initializeTahaClient();if(!tahaClient)throw new Error('Le service de connexion ne répond pas. Vérifiez Internet puis réessayez.');
  const identity=$('loginEmail').value.trim(),password=$('loginPassword').value;
  let result;
  if(/^TAHA-[A-Z0-9]{8}$/i.test(identity)){
   const {data,error}=await tahaClient.functions.invoke('student-code-login',{body:{student_code:identity.toUpperCase(),password}});
   if(error)throw error;if(!data?.session?.access_token||!data?.session?.refresh_token)throw new Error(data?.error||'Code élève ou mot de passe incorrect.');
   result=await tahaClient.auth.setSession({access_token:data.session.access_token,refresh_token:data.session.refresh_token});
  }else result=await tahaClient.auth.signInWithPassword({email:identity,password});
  if(result.error)throw result.error;await loadTahaSession();
 }catch(err){setAuthMessage('Connexion impossible : '+(err?.message||'vérifiez votre code ou votre mot de passe.'))}
 finally{if(btn)btn.disabled=false}
});
$('enableAdminCourseAlerts')?.addEventListener('click',async()=>{localStorage.setItem('tahaAdminRemindersEnabled','yes');await activateTahaNotifications(window.tahaAdminSchedules||[],window.tahaAdminStudents||[],$('adminReminderStatus'))});
$('logoutBtn')?.addEventListener('click',async()=>{
 const btn=$('logoutBtn');if(btn)btn.disabled=true;
 try{if(!tahaClient)throw new Error('Service de connexion indisponible.');const {error}=await tahaClient.auth.signOut();if(error)throw error;currentTahaUser=null;currentTahaProfile=null;currentTahaStudent=null;$('dashboardPanel').hidden=true;$('authPanel').hidden=false;setAuthMessage('Vous êtes déconnecté.')}
 catch(err){setAuthMessage('Déconnexion impossible : '+(err?.message||'réessayez.'))}
 finally{if(btn)btn.disabled=false}
});
async function tahaStudentPhotoUrl(path){
 if(!path)return '';
 try{const {data,error}=await tahaClient.storage.from('student-photos').createSignedUrl(path,3600);return error?'':data?.signedUrl||''}catch(_){return ''}
}
async function loadStudentDirectory(showArchived=false){
 const box=$('studentList');box.innerHTML='<p>Chargement des dossiers…</p>';
 let studentQuery=tahaClient.from('students').select('id,auth_user_id,full_name,first_name,last_name,address,city,region,country,email,login_email,student_code,phone,guardian_name,guardian_phone,start_date,status,registration_fee,registration_status,preferred_language,age,class_level,date_of_birth,monthly_fee,fee_currency,photo_path,archived_at').order('full_name');studentQuery=showArchived?studentQuery.not('archived_at','is',null):studentQuery.is('archived_at',null);const {data,error}=await studentQuery;
 if(error){box.textContent='Impossible de charger les élèves : '+error.message;return}
 const studentPhotoUrls=new Map(await Promise.all((data||[]).filter(s=>s.photo_path).map(async s=>[s.id,await tahaStudentPhotoUrl(s.photo_path)])));
 const folderCount=$('studentFolderCount');if(folderCount)folderCount.textContent=(data||[]).length+' dossier'+((data||[]).length===1?'':'s')+' élève'+((data||[]).length===1?'':'s');
 setupAdminDocumentUpload(data||[]);
 const sectionResults=await Promise.allSettled([tahaClient.from('student_schedules').select('id,student_id,title,lesson_day,class_date,start_at,end_at,reminder_minutes,surah_name,ayah_start,ayah_end,meeting_url').order('class_date',{ascending:true}).order('start_at',{ascending:true}),tahaClient.from('attendance').select('student_id,status,lesson_date'),tahaClient.from('student_progress').select('student_id,subject,surah_number,surah_name,ayah_start,ayah_end,lesson_title,progress_status,updated_at'),tahaClient.from('student_documents').select('id,student_id,title,file_type,category,description,file_path,created_at'),tahaClient.from('student_notes').select('id,student_id,title,created_at'),tahaClient.from('student_monthly_records').select('id,student_id,record_month'),tahaClient.from('payments').select('*').order('created_at',{ascending:false})]);
 const [schedules,attendanceResult,progressResult,docsResult,notesResult,monthlyResult,paymentsResult]=sectionResults.map(result=>result.status==='fulfilled'?result.value:{data:null,error:result.reason||new Error('Chargement temporairement indisponible')});
 window.tahaAdminSchedules=schedules.data||[];window.tahaAdminStudents=(data||[]).filter(x=>!x.archived_at);
 const bulkAccessButton=$('createAllStudentAccess');
 if(bulkAccessButton&&!bulkAccessButton.dataset.bound){
  bulkAccessButton.dataset.bound='yes';
  bulkAccessButton.addEventListener('click',async()=>{
   const missing=(window.tahaAdminStudents||[]).filter(x=>!x.auth_user_id);
   const output=$('bulkStudentAccessResult');
   if(!missing.length){if(output)output.textContent='Tous les élèves actifs ont déjà un compte.';return}
   if(!confirm('Créer les identifiants personnels pour les '+missing.length+' élève(s) qui n’ont pas encore de compte ? Les mots de passe provisoires seront affichés une seule fois.'))return;
   bulkAccessButton.disabled=true;bulkAccessButton.textContent='Création des accès…';
   const credentials=[],errors=[];
   for(const student of missing){
    try{
     const {data:created,error}=await tahaClient.functions.invoke('link-existing-student-account',{body:{student_id:student.id}});
     if(error)throw error;if(!created?.success)throw new Error(created?.error||'Création impossible');
     credentials.push(created);
    }catch(err){errors.push(student.full_name+': '+(err?.message||'erreur'))}
   }
   if(output){
    const rows=credentials.map(x=>({name:x.full_name,code:x.student_code,email:x.login_email,password:x.temporary_password}));
    const textRows=rows.map(x=>x.name+' | Code: '+x.code+' | Adresse: '+x.email+' | Mot de passe provisoire: '+x.password).join('\n');
    output.innerHTML=(rows.length?'<div class="credential-result"><h4>Identifiants créés — à conserver immédiatement</h4><p>Les mots de passe ne seront plus affichés après fermeture de cette page.</p><ul>'+rows.map(x=>'<li><b>'+escapeTaha(x.name)+'</b><br>Code : <code>'+escapeTaha(x.code)+'</code><br>Adresse : <code>'+escapeTaha(x.email)+'</code><br>Mot de passe : <code>'+escapeTaha(x.password)+'</code></li>').join('')+'</ul><button type="button" class="secondary-btn" id="copyAllStudentCredentials">Copier tous les identifiants</button></div>':'')+(errors.length?'<div class="folder-data-health has-errors"><b>Comptes non créés :</b><ul>'+errors.map(x=>'<li>'+escapeTaha(x)+'</li>').join('')+'</ul></div>':'');
    $('copyAllStudentCredentials')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(textRows);$('copyAllStudentCredentials').textContent='Identifiants copiés ✓'}catch(_){$('copyAllStudentCredentials').textContent='Copie indisponible'}});
   }
   await loadStudentDirectory();
   bulkAccessButton.disabled=false;bulkAccessButton.textContent='Créer les accès manquants ('+((window.tahaAdminStudents||[]).filter(x=>!x.auth_user_id).length)+')';
  });
 }
 bulkAccessButton&&(bulkAccessButton.textContent='Créer les accès manquants ('+((window.tahaAdminStudents||[]).filter(x=>!x.auth_user_id).length)+')');
 if(localStorage.getItem('tahaAdminRemindersEnabled')==='yes'&&typeof Notification!=='undefined'&&Notification.permission==='granted')scheduleTahaCourseAlerts(window.tahaAdminSchedules,data||[]);
 renderPaymentOverview(data||[],paymentsResult.data||[],paymentsResult.error);
 if(!window.tahaPaymentRealtimeChannel&&tahaClient?.channel){
  window.tahaPaymentRealtimeChannel=tahaClient.channel('taha-admin-payment-alerts')
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'payments'},payload=>{
    if(!currentTahaUser||currentTahaProfile?.role!=='admin')return;
    const p=payload.new||{},student=(data||[]).find(x=>x.id===p.student_id);
    const message='Nouvelle déclaration : '+(student?.full_name||'un élève')+' · '+Number(p.amount||0).toLocaleString('fr-FR')+' FCFA.';
    const status=$('adminDataStatus');if(status)status.textContent='🔔 '+message+' Vérifiez le transfert dans Wave avant validation.';
    if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification('TAHA ACADEMY — Paiement à vérifier',{body:message});
    loadStudentDirectory().catch(()=>{});
   }).subscribe();
 }
  const allProgress=progressResult.data||[],allAttendance=attendanceResult.data||[],allDocs=docsResult.data||[];
  renderAdminDocumentLibrary(allDocs,data||[]);
  const completed=allProgress.filter(x=>x.progress_status==='completed').length;
  const attendanceTotal=allAttendance.length,attendanceGood=allAttendance.filter(x=>['present','late'].includes(x.status)).length;
  $('statStudents').textContent=(data||[]).length;$('statActive').textContent=(data||[]).filter(x=>x.status==='active').length;
  $('statProgress').textContent=(allProgress.length?Math.round(completed/allProgress.length*100):0)+'%';
  $('statAttendance').textContent=(attendanceTotal?Math.round(attendanceGood/attendanceTotal*100):0)+'%';
  const setStat=(id,value)=>{const el=$(id);if(el)el.textContent=String(value)};
  setStat('statDocuments',allDocs.length);setStat('statSchedules',(schedules.data||[]).length);setStat('statNotes',(notesResult.data||[]).length);setStat('statMonthly',(monthlyResult.data||[]).length);setStat('statPayments',(paymentsResult.data||[]).length);setStat('statAnnualFolders',(data||[]).filter(x=>!x.archived_at).length);
  const statusBox=$('adminDataStatus');if(statusBox){const issues=[['Horaires',schedules.error],['Présences',attendanceResult.error],['Progression',progressResult.error],['Documents',docsResult.error],['Notes',notesResult.error],['Bilans mensuels',monthlyResult.error],['Paiements',paymentsResult.error]].filter(x=>x[1]);statusBox.innerHTML=issues.length?'<b>Certains renseignements n’ont pas pu être chargés :</b><ul>'+issues.map(x=>'<li>'+escapeTaha(x[0])+' : '+escapeTaha(x[1].message)+'</li>').join('')+'</ul>':'Toutes les rubriques de données sont accessibles. Les rubriques à zéro attendent encore des informations à enregistrer.';statusBox.classList.toggle('has-errors',issues.length>0)}
  renderProgressRegister(data||[],allProgress);
  const scheduleTarget=$('scheduleStudentTarget');
  if(scheduleTarget){const selected=scheduleTarget.value;scheduleTarget.innerHTML='<option value="all">Tous les élèves actifs</option>'+(data||[]).filter(x=>x.status==='active'&&!x.archived_at).map(x=>'<option value="'+x.id+'">'+escapeTaha(x.full_name)+'</option>').join('');if([...scheduleTarget.options].some(o=>o.value===selected))scheduleTarget.value=selected;}
  const progressByStudent=new Map(),attendanceByStudent=new Map(),searchByStudent=new Map();
  allProgress.forEach(x=>{progressByStudent.set(x.student_id,[...(progressByStudent.get(x.student_id)||[]),x]);searchByStudent.set(x.student_id,[...(searchByStudent.get(x.student_id)||[]),x.subject,x.surah_name,x.lesson_title].filter(Boolean));});
  allAttendance.forEach(x=>attendanceByStudent.set(x.student_id,[...(attendanceByStudent.get(x.student_id)||[]),x]));
  allDocs.forEach(x=>searchByStudent.set(x.student_id,[...(searchByStudent.get(x.student_id)||[]),x.title,x.file_type].filter(Boolean)));
 const nextByStudent={};(schedules.data||[]).forEach(x=>(nextByStudent[x.student_id]??=[]).push(x));Object.values(nextByStudent).forEach(list=>list.sort((a,b)=>(tahaNextClass(a)?.getTime()??Infinity)-(tahaNextClass(b)?.getTime()??Infinity)));
 box.innerHTML=(data||[]).map(s=>{
 const wa=tahaWhatsAppNumber(s.phone||s.guardian_phone||'');
 const sch=nextByStudent[s.id]?.[0];
 const meta=sch?(sch.lesson_day+' · '+sch.start_at+'–'+(sch.end_at||'')+' · '+(sch.surah_name||sch.title||'Cours')):'Horaire à renseigner';
 const courseLink=sch?.meeting_url&&/^https:\/\/meet\.google\.com\//i.test(sch.meeting_url)?sch.meeting_url:'';const siteLink=window.location.origin+'/?student='+encodeURIComponent(s.id)+'#espace-eleves';const message='Bonjour '+(s.guardian_name||'parent')+', rappel de TAHA ACADEMY : le cours de '+s.full_name+' est prévu '+(sch?'le '+(sch.class_date||sch.lesson_day)+' de '+sch.start_at+' à '+(sch.end_at||'')+'. Sourate : '+(sch.surah_name||sch.title||'à préciser')+'.':'bientôt. Merci de confirmer sa présence.')+(courseLink?'\nLien direct du cours : '+courseLink:'')+'\nEspace TAHA : '+siteLink+'\nQu’Allah vous récompense.';
 const studentSiteLink=window.location.origin+'/?student='+encodeURIComponent(s.id)+'#espace-eleves';const directMeet='<a class="student-site-quick" href="'+escapeTaha(studentSiteLink)+'">🌐 Ouvrir TAHA</a>'+(wa?'<a class="student-wa" href="tel:+'+wa+'">📞 Appeler</a>':'')+(sch?.meeting_url&&/^https:\/\/meet\.google\.com\//i.test(sch.meeting_url)?'<a class="student-meet-quick" href="'+escapeTaha(sch.meeting_url)+'" target="_blank" rel="noopener noreferrer">🎥 Rejoindre Google Meet</a>':'<span class="meet-missing">Lien Google Meet à ajouter</span>');
 const shortFr='Rappel TAHA ACADEMY : '+s.full_name+' a cours '+(sch?(sch.class_date||sch.lesson_day)+' à '+sch.start_at:'bientôt')+'.'+(courseLink?'\nLien direct du cours : '+courseLink:'')+'\nAccès TAHA : '+siteLink+' À tout à l’heure !';
 const shortWo='TAHA ACADEMY: fàttali coursu '+s.full_name+' '+(sch?(sch.class_date||sch.lesson_day)+' ci '+sch.start_at:'bientôt')+'.'+(courseLink?'\nDugg ci cours: '+courseLink:'')+'\nEspace TAHA: '+siteLink+' Ba suba!';
 const shortAr='تذكير طه: درس '+s.full_name+' '+(sch?(sch.class_date||sch.lesson_day)+' الساعة '+sch.start_at:'قريبًا')+'.'+(courseLink?'\nرابط الدرس: '+courseLink:'')+'\nموقع الأكاديمية: '+siteLink+' نراكم قريبًا.';
 const pList=progressByStudent.get(s.id)||[],aList=attendanceByStudent.get(s.id)||[];const pPct=pList.length?Math.round(pList.filter(x=>x.progress_status==='completed').length/pList.length*100):0;const aPct=aList.length?Math.round(aList.filter(x=>['present','late'].includes(x.status)).length/aList.length*100):0;const searchExtra=(searchByStudent.get(s.id)||[]).join(' ');return '<article class="student-row-card" data-search="'+escapeTaha([s.full_name,s.first_name,s.last_name,s.address,s.city,s.region,s.country,s.email,s.login_email,s.student_code,s.guardian_name,s.guardian_phone,s.phone,meta,searchExtra].join(' ').toLocaleLowerCase('fr'))+'"><button class="student-row" data-student="'+s.id+'">'+(studentPhotoUrls.get(s.id)?'<img class="student-row-photo" src="'+escapeTaha(studentPhotoUrls.get(s.id))+'" alt="Photo de '+escapeTaha(s.full_name)+'">':'<span class="student-row-photo student-photo-placeholder">👤</span>')+'<strong>'+escapeTaha(s.full_name)+'</strong><span>'+escapeTaha(s.class_level||'Classe à renseigner')+' · '+escapeTaha(s.age?s.age+' ans':'Âge à renseigner')+'</span><small>Contact : '+(wa?'<a class="student-phone-whatsapp" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent('Bonjour '+(s.full_name||'')+', rappel de votre cours TAHA ACADEMY. Voici votre accès : '+siteLink)+'">'+escapeTaha(s.phone||s.guardian_phone||'Ouvrir WhatsApp')+' · Ouvrir WhatsApp</a>':escapeTaha(s.phone||s.email||'Non renseigné'))+'</small><small>Parent : '+escapeTaha(s.guardian_name||'À renseigner')+' · '+escapeTaha(s.guardian_phone||'Téléphone à renseigner')+'</small><small>Adresse : '+escapeTaha([s.address,s.city,s.region].filter(Boolean).join(', ')||'À renseigner')+'</small><small>Inscription : '+escapeTaha(s.registration_status||'pending')+' · '+escapeTaha(s.registration_fee||0)+' FCFA</small><small>Mensualité : '+escapeTaha(s.monthly_fee||0)+' '+escapeTaha(s.fee_currency||'XOF')+'</small><small><b>Code élève :</b> '+escapeTaha(s.student_code||'Non attribué')+'</small><small><b>Adresse de connexion :</b> '+escapeTaha(s.login_email||'Compte à créer')+'</small><small>'+escapeTaha(meta)+'</small><small>Progression : '+pPct+'% · Présence : '+aPct+'%</small><small>Ouvrir le dossier complet →</small></button><div class="student-card-actions">'+(!s.auth_user_id?'<button type="button" class="student-wa" data-create-login="'+s.id+'">Créer l’accès élève</button>':'<small>Compte élève relié ✓</small>')+directMeet+(wa?'<a class="student-wa" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(shortFr)+'">Rappel FR + lien</a><a class="student-wa" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(shortWo)+'">Wolof</a><a class="student-wa" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(shortAr)+'">العربية</a>':'<small>WhatsApp parent non renseigné</small>')+'</div><div class="student-card-actions"><button type="button" class="student-wa" data-open-student-folder="'+s.id+'">📁 Ouvrir la boîte / classe</button><button type="button" class="student-wa" data-edit-student="'+s.id+'">✏️ Modifier la fiche</button>'+(s.archived_at?'<button type="button" class="student-wa restore-student-btn" data-restore-student="'+s.id+'">Restaurer le dossier</button>':'<button type="button" class="student-wa archive-student-btn" data-archive-student="'+s.id+'">Archiver le dossier</button>')+'</div><div class="attendance-quick"><label>Présence du jour <select data-attendance-select="'+s.id+'"><option value="present">Présent</option><option value="late">En retard</option><option value="absent">Absent</option></select></label><button type="button" class="text-btn" data-attendance-save="'+s.id+'">Enregistrer</button></div></article>';
 }).join('')||'<p>Aucun élève enregistré.</p>';
 box.querySelectorAll('[data-student]').forEach(b=>b.addEventListener('click',()=>loadStudentFolder(b.dataset.student,true)));
 box.querySelectorAll('[data-open-student-folder]').forEach(b=>b.addEventListener('click',()=>loadStudentFolder(b.dataset.openStudentFolder,true,new Date().getFullYear())));
 box.querySelectorAll('[data-create-login]').forEach(btn=>btn.addEventListener('click',async()=>{
   const id=btn.dataset.createLogin;
   if(!confirm('Créer un identifiant et un mot de passe pour cet élève ?'))return;
   btn.disabled=true;btn.textContent='Création…';
   try{
    const {data,error}=await tahaClient.functions.invoke('link-existing-student-account',{body:{student_id:id}});
    if(error)throw error;
    if(!data?.success)throw new Error(data?.error||'La création du compte a échoué.');
    const link=window.location.origin+'/#espace-eleves';
    const message='Bienvenue dans TAHA ACADEMY, '+data.full_name+' !\\n\\nLien : '+link+'\\nAdresse de connexion : '+data.login_email+'\\nCode élève : '+data.student_code+'\\nMot de passe provisoire : '+data.temporary_password+'\\n\\nConservez ces identifiants en sécurité.';
    const out=$('studentCreateMessage');
    if(out)out.innerHTML='<div class="credential-result"><h4>Accès créé pour '+escapeTaha(data.full_name)+'</h4><p><b>Adresse :</b> <code>'+escapeTaha(data.login_email)+'</code></p><p><b>Code élève :</b> <code>'+escapeTaha(data.student_code)+'</code></p><p><b>Mot de passe provisoire :</b> <code>'+escapeTaha(data.temporary_password)+'</code></p><button type="button" class="secondary-btn" id="copyLinkedStudentCredentials">Copier les identifiants</button></div>';
    $('copyLinkedStudentCredentials')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('Bienvenue dans TAHA ACADEMY, '+data.full_name+' !\nLien : '+link+'\nAdresse : '+data.login_email+'\nCode élève : '+data.student_code+'\nMot de passe provisoire : '+data.temporary_password);$('copyLinkedStudentCredentials').textContent='Identifiants copiés ✓'}catch(_){$('copyLinkedStudentCredentials').textContent='Copie indisponible'}});
    await loadStudentDirectory();
   }catch(err){alert('Impossible de créer l’accès : '+(err?.message||'erreur inconnue'));btn.disabled=false;btn.textContent='Réessayer';}
  }));
 
  box.querySelectorAll('[data-archive-student],[data-restore-student]').forEach(btn=>btn.addEventListener('click',async()=>{const restore=!!btn.dataset.restoreStudent,id=btn.dataset.restoreStudent||btn.dataset.archiveStudent;if(!confirm(restore?'Restaurer ce dossier dans la liste active ?':'Archiver ce dossier sans supprimer ses données ?'))return;btn.disabled=true;const patch=restore?{archived_at:null,archived_by:null}:{archived_at:new Date().toISOString(),archived_by:currentTahaUser.id};const {error}=await tahaClient.from('students').update(patch).eq('id',id);if(error){alert('Modification impossible : '+error.message);btn.disabled=false;return}await loadStudentDirectory(showArchived)}));
  const archiveToggle=$('toggleArchivedStudents');if(archiveToggle){archiveToggle.dataset.showArchived=showArchived?'true':'false';archiveToggle.textContent=showArchived?'Afficher les élèves actifs':'Afficher les élèves archivés';archiveToggle.onclick=()=>loadStudentDirectory(!showArchived)}
  box.querySelectorAll('[data-attendance-save]').forEach(btn=>btn.addEventListener('click',async()=>{const id=btn.dataset.attendanceSave,status=box.querySelector('[data-attendance-select="'+id+'"]').value;btn.disabled=true;const {error}=await tahaClient.from('attendance').insert({student_id:id,lesson_date:new Date().toISOString().slice(0,10),status,note:'Saisie depuis le tableau de bord TAHA'});if(error){alert('Présence non enregistrée : '+error.message);btn.disabled=false;return}await loadStudentDirectory()}));
  const broadcast=$('scheduleBroadcastForm');
  if(broadcast&&!broadcast.dataset.bound){broadcast.dataset.bound='yes';broadcast.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(broadcast),status=$('scheduleBroadcastStatus'),btn=broadcast.querySelector('button[type="submit"]');const meet=String(fd.get('meeting_url')||'').trim();if(meet&&!/^https:\/\/meet\.google\.com\/[A-Za-z0-9-]+/i.test(meet)){status.textContent='Lien invalide : utilisez un lien Google Meet HTTPS.';return}const targets=fd.get('student_id')==='all'?(data||[]).filter(x=>x.status==='active'):(data||[]).filter(x=>x.id===fd.get('student_id'));if(!targets.length){status.textContent='Aucun élève actif à inscrire.';return}btn.disabled=true;status.textContent='Enregistrement du cours dans le planning…';try{const dayNames=['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];const date=fd.get('class_date')||null;const day=date?dayNames[new Date(date+'T12:00:00').getDay()]:fd.get('lesson_day');const payload={title:fd.get('title'),lesson_day:day,start_time:fd.get('start_at'),end_time:fd.get('end_at')||null,reminder_minutes:Number(fd.get('reminder_minutes')||15),notes:fd.get('notes')||null,meeting_url:meet||null,meeting_provider:'google_meet',created_by:currentTahaUser.id,class_name:fd.get('student_id')==='all'?'Tous les élèves':targets[0].full_name,subject:fd.get('surah_name')||'Cours TAHA'};const globalSave=await tahaClient.from('schedules').insert(payload).select('id').single();if(globalSave.error)throw globalSave.error;const rows=targets.map(s=>({student_id:s.id,title:fd.get('title'),lesson_day:day,class_date:date,start_at:fd.get('start_at'),end_at:fd.get('end_at')||null,reminder_minutes:Number(fd.get('reminder_minutes')||15),surah_name:fd.get('surah_name')||null,ayah_start:fd.get('ayah_start')?Number(fd.get('ayah_start')):null,ayah_end:fd.get('ayah_end')?Number(fd.get('ayah_end')):null,meeting_url:meet||null,notes:fd.get('notes')||null,created_by:currentTahaUser.id}));const personalSave=await tahaClient.from('student_schedules').insert(rows);if(personalSave.error){await tahaClient.from('schedules').delete().eq('id',globalSave.data.id);throw personalSave.error}status.textContent='Cours ajouté au planning général et aux dossiers de '+targets.length+' élève(s).';broadcast.reset();await loadStudentDirectory();$('refreshPublicSchedule')?.click();}catch(err){status.textContent='Erreur lors de la programmation : '+(err.message||'réessayez.')}finally{btn.disabled=false}});}
 const search=$('studentSearch');
 if(search){search.oninput=()=>{const q=search.value.toLocaleLowerCase('fr').trim();box.querySelectorAll('.student-row-card').forEach(card=>card.hidden=!(card.dataset.search||card.textContent.toLocaleLowerCase('fr')).includes(q))};}
 const scheduleBox=$('allSchedules');
 if(scheduleBox){scheduleBox.innerHTML=(schedules.data||[]).map(x=>{const student=(data||[]).find(s=>s.id===x.student_id);return '<button class="schedule-line" data-student="'+x.student_id+'"><b>'+escapeTaha(student?.full_name||'Élève')+'</b><span>'+escapeTaha(x.class_date||x.lesson_day)+' · '+escapeTaha(x.start_at)+'–'+escapeTaha(x.end_at||'')+'</span><small>'+escapeTaha(x.surah_name||x.title)+' · versets '+escapeTaha(x.ayah_start||'—')+' à '+escapeTaha(x.ayah_end||'—')+'</small><small>Rappel : '+escapeTaha(x.reminder_minutes||15)+' min avant</small></button>'}).join('')||'<p class="empty-state">Aucun cours programmé.</p>';scheduleBox.querySelectorAll('[data-student]').forEach(b=>b.addEventListener('click',()=>loadStudentFolder(b.dataset.student,true)))}
}
async function loadCourseManager(){
 const courseList=$('courseAdminList'),lessonList=$('lessonAdminList'),courseSelect=$('lessonCourseSelect');
 if(!courseList||!lessonList||!courseSelect)return;
 courseList.textContent='Chargement des cours…';lessonList.textContent='Chargement des leçons…';
 const courseLoads=await Promise.allSettled([
  tahaClient.from('courses').select('id,title,description,subject,level,language,is_published,archived_at').order('created_at',{ascending:false}),
  tahaClient.from('lessons').select('id,course_id,title,content,sort_order,language,is_published,archived_at').order('sort_order')
 ]);
 const [courseResult,lessonResult]=courseLoads.map(x=>x.status==='fulfilled'?x.value:{data:null,error:x.reason||new Error('Chargement temporairement indisponible')});
 const courses=courseResult.data||[],lessons=lessonResult.data||[];
 if(courseResult.error)courseList.textContent='Impossible de charger les cours : '+courseResult.error.message;
 if(lessonResult.error)lessonList.textContent='Impossible de charger les leçons : '+lessonResult.error.message;
 courseSelect.innerHTML='<option value="">Choisir un cours</option>'+courses.filter(c=>!c.archived_at).map(c=>'<option value="'+c.id+'">'+escapeTaha(c.title)+'</option>').join('');
 courseList.innerHTML=courses.map(c=>'<article class="course-admin-row"><div><b>'+escapeTaha(c.title)+'</b><small>'+escapeTaha(c.subject||'Matière non précisée')+' · '+escapeTaha(c.level||'Tous niveaux')+' · '+(c.is_published?'Publié':'Brouillon')+(c.archived_at?' · Archivé':'')+'</small></div><div class="course-admin-actions"><button type="button" class="text-btn" data-edit-course="'+c.id+'">Modifier</button><button type="button" class="text-btn" data-course-archive="'+c.id+'">'+(c.archived_at?'Restaurer':'Archiver')+'</button></div></article>').join('')||'<p class="empty-state">Aucun cours créé.</p>';
 const courseNames=new Map(courses.map(c=>[c.id,c.title]));
 lessonList.innerHTML=lessons.map(l=>'<article class="course-admin-row"><div><b>'+escapeTaha(l.title)+'</b><small>'+escapeTaha(courseNames.get(l.course_id)||'Cours introuvable')+' · '+escapeTaha(l.language||'Français')+' · '+(l.is_published?'Publié':'Brouillon')+(l.archived_at?' · Archivée':'')+'</small></div><div class="course-admin-actions"><button type="button" class="text-btn" data-edit-lesson="'+l.id+'">Modifier</button><button type="button" class="text-btn" data-lesson-archive="'+l.id+'">'+(l.archived_at?'Restaurer':'Archiver')+'</button></div></article>').join('')||'<p class="empty-state">Aucune leçon créée.</p>';
 const courseForm=$('courseAdminForm'),lessonForm=$('lessonAdminForm');
 if(courseForm&&!courseForm.dataset.bound){courseForm.dataset.bound='yes';courseForm.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(courseForm),id=String(fd.get('course_id')||''),payload={title:String(fd.get('title')||'').trim(),subject:String(fd.get('subject')||'').trim()||null,level:String(fd.get('level')||'').trim()||null,language:String(fd.get('language')||'Français'),description:String(fd.get('description')||'').trim()||null,is_published:fd.get('is_published')==='on'};const status=$('courseAdminStatus'),button=courseForm.querySelector('button[type="submit"]');button.disabled=true;status.textContent='Enregistrement du cours…';try{const result=id?await tahaClient.from('courses').update({...payload,updated_at:new Date().toISOString()}).eq('id',id):await tahaClient.from('courses').insert({...payload,created_by:currentTahaUser.id});if(result.error)throw result.error;courseForm.reset();courseForm.elements.course_id.value='';status.textContent='Cours enregistré.';await loadCourseManager()}catch(err){status.textContent='Erreur : '+err.message}finally{button.disabled=false}})}
 if(lessonForm&&!lessonForm.dataset.bound){lessonForm.dataset.bound='yes';lessonForm.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(lessonForm),id=String(fd.get('lesson_id')||''),payload={course_id:fd.get('course_id'),title:String(fd.get('title')||'').trim(),content:String(fd.get('content')||'').trim()||null,sort_order:Number(fd.get('sort_order')||0),language:String(fd.get('language')||'Français'),is_published:fd.get('is_published')==='on'};const status=$('lessonAdminStatus'),button=lessonForm.querySelector('button[type="submit"]');button.disabled=true;status.textContent='Enregistrement de la leçon…';try{const result=id?await tahaClient.from('lessons').update(payload).eq('id',id):await tahaClient.from('lessons').insert(payload);if(result.error)throw result.error;lessonForm.reset();lessonForm.elements.lesson_id.value='';lessonForm.elements.sort_order.value='0';status.textContent='Leçon enregistrée.';await loadCourseManager()}catch(err){status.textContent='Erreur : '+err.message}finally{button.disabled=false}})}
 $('resetCourseForm').onclick=()=>{courseForm.reset();courseForm.elements.course_id.value='';$('courseAdminStatus').textContent='Nouveau cours.'};
 $('resetLessonForm').onclick=()=>{lessonForm.reset();lessonForm.elements.lesson_id.value='';lessonForm.elements.sort_order.value='0';$('lessonAdminStatus').textContent='Nouvelle leçon.'};
 courseList.querySelectorAll('[data-edit-course]').forEach(btn=>btn.addEventListener('click',()=>{const c=courses.find(x=>x.id===btn.dataset.editCourse);if(!c)return;for(const k of ['course_id','title','subject','level','language','description'])courseForm.elements[k].value=c[k]??'';courseForm.elements.is_published.checked=!!c.is_published;$('courseAdminStatus').textContent='Modification du cours : '+c.title;courseForm.scrollIntoView({behavior:'smooth',block:'center'})}));
 courseList.querySelectorAll('[data-course-archive]').forEach(btn=>btn.addEventListener('click',async()=>{const c=courses.find(x=>x.id===btn.dataset.courseArchive);if(!c)return;const restore=!!c.archived_at;if(!confirm(restore?'Restaurer ce cours ?':'Archiver ce cours sans effacer ses leçons ?'))return;btn.disabled=true;const {error}=await tahaClient.from('courses').update({archived_at:restore?null:new Date().toISOString(),archived_by:restore?null:currentTahaUser.id}).eq('id',c.id);if(error){alert('Impossible de modifier le cours : '+error.message);btn.disabled=false;return}await loadCourseManager()}));
 lessonList.querySelectorAll('[data-edit-lesson]').forEach(btn=>btn.addEventListener('click',()=>{const l=lessons.find(x=>x.id===btn.dataset.editLesson);if(!l)return;for(const k of ['lesson_id','course_id','title','content','sort_order','language'])lessonForm.elements[k].value=l[k]??'';lessonForm.elements.is_published.checked=!!l.is_published;$('lessonAdminStatus').textContent='Modification de la leçon : '+l.title;lessonForm.scrollIntoView({behavior:'smooth',block:'center'})})); lessonList.querySelectorAll('[data-lesson-archive]').forEach(btn=>btn.addEventListener('click',async()=>{const l=lessons.find(x=>x.id===btn.dataset.lessonArchive);if(!l)return;const restore=!!l.archived_at;if(!confirm(restore?'Restaurer cette leçon ?':'Archiver cette leçon sans effacer son contenu ?'))return;btn.disabled=true;const {error}=await tahaClient.from('lessons').update({archived_at:restore?null:new Date().toISOString(),archived_by:restore?null:currentTahaUser.id}).eq('id',l.id);if(error){alert('Impossible de modifier la leçon : '+error.message);btn.disabled=false;return}await loadCourseManager()}));
}
function setupAdminDocumentUpload(students){
 const form=$('adminDocumentUploadForm'),select=$('adminDocumentStudent'),status=$('adminDocumentUploadStatus');
 if(!form||!select)return;
 const previous=select.value;
 select.innerHTML='<option value="">Choisir un élève</option>'+(students||[]).filter(s=>!s.archived_at).map(s=>'<option value="'+escapeTaha(s.id)+'">'+escapeTaha(s.full_name)+'</option>').join('');
 if((students||[]).some(s=>s.id===previous&&!s.archived_at))select.value=previous;
 if(form.dataset.bound==='yes')return;
 form.dataset.bound='yes';
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();
  const fd=new FormData(form),studentId=String(fd.get('student_id')||''),file=fd.get('file');
  const button=form.querySelector('button[type="submit"]');
  try{
   if(!studentId)throw new Error('Choisissez le dossier de l’élève.');
   if(!(file instanceof File)||!file.size)throw new Error('Choisissez un fichier à déposer.');
   if(file.size>10*1024*1024)throw new Error('Le fichier dépasse la limite de 10 Mo.');
   const allowed=['application/pdf','image/jpeg','image/png','image/webp','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
   const ext=(file.name.split('.').pop()||'').toLowerCase();
   if(file.type&&!allowed.includes(file.type))throw new Error('Format non accepté. Utilisez PDF, JPG, PNG, WEBP ou Word.');
   if(!file.type&&!['pdf','jpg','jpeg','png','webp','doc','docx'].includes(ext))throw new Error('Format non accepté. Utilisez PDF, JPG, PNG, WEBP ou Word.');
   button.disabled=true;if(status)status.textContent='Envoi du document…';
   const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_'),path=studentId+'/'+Date.now()+'-'+safeName;
   const {error:uploadError}=await tahaClient.storage.from('taha-student-documents').upload(path,file,{upsert:false,contentType:file.type||undefined});
   if(uploadError)throw uploadError;
   const {error:rowError}=await tahaClient.from('student_documents').insert({student_id:studentId,title:file.name,file_path:path,file_type:file.type||ext,category:String(fd.get('category')||'administratif'),description:String(fd.get('description')||'').trim()||null,uploaded_by:currentTahaUser.id});
   if(rowError){await tahaClient.storage.from('taha-student-documents').remove([path]);throw rowError}
   form.reset();if(status)status.textContent='Document déposé et enregistré. La liste est actualisée.';
   await loadStudentDirectory();
  }catch(err){if(status)status.textContent='Envoi impossible : '+(err?.message||'vérifiez le fichier et les autorisations.')}
  finally{if(button)button.disabled=false}
 });
}
function renderAdminDocumentLibrary(documents,students){
 const box=$('adminDocumentList'),search=$('adminDocumentSearch'),category=$('adminDocumentCategory'),count=$('adminDocumentCount');
 if(!box)return;
 const studentNames=new Map((students||[]).map(s=>[s.id,s.full_name]));
 const labels={pedagogique:'Pédagogie',evaluation:'Évaluations',administratif:'Administratif',autre:'Autres'};
 const render=()=>{
  const q=(search?.value||'').trim().toLocaleLowerCase('fr'),cat=category?.value||'all';
  const rows=(documents||[]).filter(d=>(cat==='all'||(d.category||'administratif')===cat)&&[d.title,d.description,d.file_type,studentNames.get(d.student_id)||''].join(' ').toLocaleLowerCase('fr').includes(q));
  count.textContent=rows.length+' document(s) affiché(s) sur '+(documents||[]).length;
  box.innerHTML=rows.map(d=>'<article class="admin-document-row"><div class="admin-document-icon">📄</div><div class="admin-document-info"><b>'+escapeTaha(d.title||'Document sans titre')+'</b><small>'+escapeTaha(studentNames.get(d.student_id)||'Élève')+' · '+escapeTaha(labels[d.category]||'Administratif')+' · '+escapeTaha(d.created_at?new Date(d.created_at).toLocaleDateString('fr-FR'):'Date non précisée')+'</small>'+(d.description?'<small>'+escapeTaha(d.description)+'</small>':'')+'</div><button type="button" class="secondary-btn" data-admin-doc="'+escapeTaha(d.id)+'">Ouvrir</button><button type="button" class="secondary-btn" data-admin-doc-edit="'+escapeTaha(d.id)+'">Modifier</button><button type="button" class="secondary-btn" data-admin-doc-replace="'+escapeTaha(d.id)+'">Remplacer</button><button type="button" class="text-btn" data-admin-doc-student="'+escapeTaha(d.student_id)+'">Dossier élève</button><button type="button" class="text-btn" data-admin-doc-delete="'+escapeTaha(d.id)+'">Supprimer</button></article>').join('')||'<div class="admin-doc-empty"><b>Aucun document enregistré pour le moment.</b><p>Ajoute un fichier depuis le formulaire « Ajouter un document à un dossier élève ». Tu pourras ensuite le consulter, modifier ses informations, remplacer le fichier ou le supprimer ici.</p></div>';
  box.querySelectorAll('[data-admin-doc]').forEach(btn=>btn.addEventListener('click',async()=>{const doc=(documents||[]).find(x=>x.id===btn.dataset.adminDoc);if(!doc)return;btn.disabled=true;const {data,error}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(doc.file_path,300);btn.disabled=false;if(error){alert('Document non accessible : '+error.message);return}window.open(data.signedUrl,'_blank','noopener')}));
  box.querySelectorAll('[data-admin-doc-student]').forEach(btn=>btn.addEventListener('click',()=>loadStudentFolder(btn.dataset.adminDocStudent,true)));
  box.querySelectorAll('[data-admin-doc-edit]').forEach(btn=>btn.addEventListener('click',async()=>{const doc=(documents||[]).find(x=>x.id===btn.dataset.adminDocEdit);if(!doc)return;const title=prompt('Titre du document :',doc.title||'');if(title===null)return;if(!title.trim()){alert('Le titre ne peut pas être vide.');return}const category=prompt('Catégorie : pedagogique, evaluation, administratif ou autre',doc.category||'administratif');if(category===null)return;if(!['pedagogique','evaluation','administratif','autre'].includes(category.trim())){alert('Catégorie invalide.');return}const description=prompt('Description (facultatif) :',doc.description||'');if(description===null)return;btn.disabled=true;const {error}=await tahaClient.from('student_documents').update({title:title.trim(),category:category.trim(),description:description.trim()||null}).eq('id',doc.id);btn.disabled=false;if(error){alert('Modification impossible : '+error.message);return}await loadStudentDirectory()}));
  box.querySelectorAll('[data-admin-doc-replace]').forEach(btn=>btn.addEventListener('click',()=>{const doc=(documents||[]).find(x=>x.id===btn.dataset.adminDocReplace);if(!doc)return;const picker=document.createElement('input');picker.type='file';picker.accept='.pdf,.jpg,.jpeg,.png,.webp,.doc,.docx';picker.onchange=async()=>{const file=picker.files?.[0];if(!file)return;if(file.size>10*1024*1024){alert('Le fichier dépasse la limite de 10 Mo.');return}const ext=(file.name.split('.').pop()||'').toLowerCase();if(!['pdf','jpg','jpeg','png','webp','doc','docx'].includes(ext)){alert('Format non accepté.');return}btn.disabled=true;const path=doc.student_id+'/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');try{const {error:up}=await tahaClient.storage.from('taha-student-documents').upload(path,file,{upsert:false,contentType:file.type||undefined});if(up)throw up;const {error}=await tahaClient.from('student_documents').update({title:file.name,file_path:path,file_type:file.type||ext}).eq('id',doc.id);if(error){await tahaClient.storage.from('taha-student-documents').remove([path]);throw error}const {error:removeError}=await tahaClient.storage.from('taha-student-documents').remove([doc.file_path]);if(removeError)alert('Le nouveau document est enregistré, mais l’ancien fichier n’a pas pu être nettoyé : '+removeError.message);await loadStudentDirectory()}catch(err){alert('Remplacement impossible : '+(err?.message||'erreur inconnue'))}finally{btn.disabled=false}};picker.click()}));
  box.querySelectorAll('[data-admin-doc-delete]').forEach(btn=>btn.addEventListener('click',async()=>{const doc=(documents||[]).find(x=>x.id===btn.dataset.adminDocDelete);if(!doc||!confirm('Supprimer définitivement ce document et son fichier ? Cette action ne concerne que ce document.'))return;btn.disabled=true;const {error}=await tahaClient.from('student_documents').delete().eq('id',doc.id);if(error){btn.disabled=false;alert('Suppression impossible : '+error.message);return}const {error:storageError}=await tahaClient.storage.from('taha-student-documents').remove([doc.file_path]);if(storageError)alert('La fiche est supprimée, mais le fichier de stockage doit être nettoyé : '+storageError.message);await loadStudentDirectory()}));
 };
 if(search&&!search.dataset.bound){search.dataset.bound='yes';search.addEventListener('input',render)}
 if(category&&!category.dataset.bound){category.dataset.bound='yes';category.addEventListener('change',render)}
 render();
}
function renderProgressRegister(students,progressRows){
 const body=$('progressRegisterRows');if(!body)return;
 const meta=window.tahaSurahMeta||[];
 const normalize=v=>String(v||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLocaleLowerCase('fr').replace(/[^a-z0-9\\u0600-\\u06ff]/g,'');
 const latest=new Map();
 (progressRows||[]).slice().sort((a,b)=>new Date(b.updated_at||0)-new Date(a.updated_at||0)).forEach(p=>{if(!latest.has(p.student_id))latest.set(p.student_id,p)});
 const rows=(students||[]).map(s=>{
  const p=latest.get(s.id);let surahNo=Number(p?.surah_number)||0;
  if(!surahNo&&p?.surah_name){const q=normalize(p.surah_name);const match=meta.find(m=>normalize(m.name)===q||normalize(m.englishName)===q);if(match)surahNo=match.number;}
  const surah=meta.find(m=>m.number===surahNo);
  const start=Number(p?.ayah_start)||0,end=Number(p?.ayah_end)||0,total=Number(surah?.numberOfAyahs)||0;
  const percent=total&&end?Math.max(0,Math.min(100,Math.round(end/total*100))):0;
  return {name:s.full_name,surahNo,surahName:p?.surah_name||surah?.englishName||'—',start,end,percent,status:p?.progress_status||'not_started',has:!!p};
 });
 body.innerHTML=rows.length?rows.map(r=>'<tr><td><b>'+escapeTaha(r.name)+'</b></td><td>'+ (r.surahNo||'—') +'</td><td>'+escapeTaha(r.surahName)+'</td><td>'+ (r.start||'—') +'</td><td>'+ (r.end||'—') +'</td><td><div class="progress-cell"><span>'+r.percent+'%</span><div class="progress-track"><i style="width:'+r.percent+'%"></i></div></div></td><td>'+ (r.status==='completed'?'Terminé':r.status==='in_progress'?'En cours':r.has?'Non commencé':'À renseigner') +'</td></tr>').join(''):'<tr><td colspan="7">Aucun élève enregistré.</td></tr>';
 const exportBtn=$('exportProgressCsv');
 if(exportBtn&&!exportBtn.dataset.bound){exportBtn.dataset.bound='yes';exportBtn.addEventListener('click',()=>{
  const csv=[['Élève','Numéro sourate','Sourate','Verset début','Verset fin','Progression (%)','État'],...rows.map(r=>[r.name,r.surahNo||'',r.surahName,r.start||'',r.end||'',r.percent,r.status])].map(row=>row.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='TAHA-registre-progression-eleves.csv';link.style.display='none';document.body.appendChild(link);link.click();setTimeout(()=>{link.remove();URL.revokeObjectURL(url)},60000);
 });}
 const printBtn=$('printProgressRegister');
 if(printBtn&&!printBtn.dataset.bound){printBtn.dataset.bound='yes';printBtn.addEventListener('click',()=>{const section=$('progressRegister');if(!section)return;const w=window.open('','_blank');if(!w)return;w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Registre de progression — TAHA ACADEMY</title><style>body{font:14px Arial;padding:24px;color:#172923}h1{font-size:22px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #bbb;padding:8px;text-align:left}th{background:#edf3ef}.progress-track{display:none}@media print{body{padding:0}}</style></head><body><h1>TAHA ACADEMY — Registre de progression des élèves</h1><p>Suivi des sourates et des versets étudiés</p>'+section.querySelector('.register-table-wrap').innerHTML+'</body></html>');w.document.close();w.focus();w.print();});}
}
async function loadRegistrationRequests(){
 const box=$('registrationRequestList');if(!box||!tahaClient)return;
 if(!window.tahaRegistrationRealtimeChannel&&tahaClient.channel){
  window.tahaRegistrationRealtimeChannel=tahaClient.channel('taha-registration-alerts')
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'student_registration_requests'},payload=>{
    if(!currentTahaUser||!['admin'].includes(currentTahaProfile?.role))return;
    const req=payload.new||{},message='Nouvelle demande de '+(req.full_name||'un élève')+' · '+(req.student_phone||'');
    const alertBox=$('adminDataStatus');if(alertBox)alertBox.textContent='🔔 '+message+' Consultez les demandes d’inscription.';
    if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification('TAHA ACADEMY — Nouvelle inscription',{body:message});
    loadRegistrationRequests().catch(()=>{});
   }).subscribe();
 }
 box.innerHTML='<p>Chargement des demandes…</p>';
 const {data,error}=await tahaClient.from('student_registration_requests').select('*').order('created_at',{ascending:false});
 if(error){box.textContent='Impossible de charger les demandes : '+error.message;return}
 const count=$('registrationRequestCount');if(count)count.textContent=(data||[]).filter(x=>x.status==='pending').length+' en attente · '+(data||[]).length+' au total';
 if(!data?.length){box.innerHTML='<p class="empty-state">Aucune demande d’inscription pour le moment.</p>';return}
 box.innerHTML=data.map(x=>'<article class="student-list-card registration-request-card"><div><b>'+escapeTaha(x.full_name)+'</b><small>Reçue le '+escapeTaha(new Date(x.created_at).toLocaleString('fr-FR'))+' · '+escapeTaha(x.student_phone)+'</small><small>'+(x.contact_email?escapeTaha(x.contact_email)+' · ':'')+(x.guardian_name?'Parent : '+escapeTaha(x.guardian_name)+' · ':'')+(x.guardian_phone?escapeTaha(x.guardian_phone):'')+'</small><small>'+(x.date_of_birth?'Naissance : '+escapeTaha(x.date_of_birth)+' · ':'')+(x.age?'Âge : '+escapeTaha(x.age)+' · ':'')+(x.class_level?'Niveau : '+escapeTaha(x.class_level):'')+'</small><small>'+[x.address,x.city,x.region,x.country].filter(Boolean).map(escapeTaha).join(' · ')+'</small><small>Formation : '+escapeTaha(x.requested_program||'Non précisée')+' · Langue : '+escapeTaha(x.preferred_language||'fr')+'</small>'+(x.emergency_contact_name||x.emergency_contact_phone?'<small>Urgence : '+escapeTaha(x.emergency_contact_name||'')+' '+escapeTaha(x.emergency_contact_phone||'')+'</small>':'')+(x.notes?'<small>Note : '+escapeTaha(x.notes)+'</small>':'')+'<small>État : '+escapeTaha(x.status)+'</small></div><div class="student-card-actions">'+(x.status!=='converted'?'<button type="button" class="secondary-btn" data-registration-prepare="'+escapeTaha(x.id)+'">Préparer le dossier élève</button>':'<span class="payment-state paid">Compte créé</span>')+'<button type="button" class="text-btn" data-registration-delete="'+escapeTaha(x.id)+'">Supprimer</button></div></article>').join('');
 box.querySelectorAll('[data-registration-prepare]').forEach(btn=>btn.addEventListener('click',()=>{
  const x=data.find(r=>r.id===btn.dataset.registrationPrepare);if(!x)return;
  const form=$('studentForm'),set=(name,value)=>{const el=form?.elements.namedItem(name);if(el)el.value=value??''};
  const parts=String(x.full_name||'').trim().split(/\s+/),first=parts.shift()||'',last=parts.join(' ');
  set('first_name',first);set('last_name',last);set('date_of_birth',x.date_of_birth||'');set('age',x.age||'');set('class_level',x.class_level||'');set('address',x.address||'');set('city',x.city||'');set('region',x.region||'');set('country',x.country||'Sénégal');set('student_phone',x.student_phone||'');set('guardian_phone',x.guardian_phone||'');set('guardian_name',x.guardian_name||'');set('email',x.contact_email||'');set('emergency_contact_name',x.emergency_contact_name||'');set('emergency_contact_phone',x.emergency_contact_phone||'');set('preferred_language',x.preferred_language||'fr');set('notes',[x.requested_program?'Formation demandée : '+x.requested_program:'',x.notes||''].filter(Boolean).join('\n\n'));set('start_date',new Date().toISOString().slice(0,10));set('source_request_id',x.id);
  const msg=$('studentCreateMessage');if(msg)msg.textContent='Demande de '+x.full_name+' chargée. Vérifiez les informations, ajoutez les frais et créez le compte sécurisé.';
  $('studentCreate')?.scrollIntoView({behavior:'smooth',block:'start'});
 }));
 box.querySelectorAll('[data-registration-delete]').forEach(btn=>btn.addEventListener('click',async()=>{
  if(!confirm('Supprimer définitivement cette demande d’inscription ?'))return;
  btn.disabled=true;const {error}=await tahaClient.from('student_registration_requests').delete().eq('id',btn.dataset.registrationDelete);
  if(error){btn.disabled=false;alert('Suppression impossible : '+error.message);return}
  await loadRegistrationRequests();
 }));
}
function renderPaymentOverview(students,payments,error){
 const box=$('paymentOverview');if(!box)return;
 if(error){box.textContent='Impossible de charger les paiements : '+error.message;return}
 const latest=new Map();payments.forEach(p=>{if(!latest.has(p.student_id))latest.set(p.student_id,p)});
 const paid=students.filter(s=>latest.get(s.id)?.status==='paid').length;
 const pending=students.filter(s=>latest.get(s.id)?.status==='pending').length;
 const unpaid=students.length-paid-pending;
 const paidAmount=payments.filter(p=>p.status==='paid').reduce((sum,p)=>sum+Number(p.amount||0),0);
 const pendingAmount=payments.filter(p=>p.status==='pending').reduce((sum,p)=>sum+Number(p.amount||0),0);
 const rows=students.map(s=>{const p=latest.get(s.id);const status=p?.status||'unpaid';const label=status==='paid'?'Payé':status==='pending'?'À vérifier':'Non payé';return '<article class="payment-overview-row"><div><b>'+escapeTaha(s.full_name)+'</b><small>'+escapeTaha(p?.payment_month||'Aucun paiement déclaré')+' · '+(p?escapeTaha(p.amount)+' FCFA · '+escapeTaha(p.payment_method||''):'')+'</small>'+(p?.transaction_reference?'<small>Référence : '+escapeTaha(p.transaction_reference)+'</small>':'')+'</div><span class="payment-state '+status+'">'+label+'</span>'+(status==='pending'?'<div class="payment-actions"><button type="button" class="secondary-btn" data-payment-confirm="'+p.id+'">Confirmer reçu</button><button type="button" class="text-btn" data-payment-reject="'+p.id+'">Refuser</button></div>':'')+'</article>'}).join('');
 box.innerHTML='<div class="payment-summary"><div><b>'+paid+'</b><span>Élèves payés</span></div><div><b>'+pending+'</b><span>À vérifier</span></div><div><b>'+unpaid+'</b><span>Non payés</span></div></div><div class="payment-summary"><div><b>'+paidAmount.toLocaleString('fr-FR')+' FCFA</b><span>Montant encaissé confirmé</span></div><div><b>'+pendingAmount.toLocaleString('fr-FR')+' FCFA</b><span>Montant en attente</span></div><div><b>Wave + Orange Money</b><span>Suivi des deux moyens</span></div></div><div class="payment-overview-list">'+(rows||'<p>Aucun élève.</p>')+'</div>';
 box.querySelectorAll('[data-payment-confirm],[data-payment-reject]').forEach(btn=>btn.addEventListener('click',async()=>{const isConfirm=!!btn.dataset.paymentConfirm;const id=btn.dataset.paymentConfirm||btn.dataset.paymentReject;btn.disabled=true;const update={status:isConfirm?'paid':'unpaid',validated_at:isConfirm?new Date().toISOString():null};const {data:payment}=await tahaClient.from('payments').select('student_id,payment_category').eq('id',id).maybeSingle();const {error}=await tahaClient.from('payments').update(update).eq('id',id);if(error){btn.disabled=false;alert('Mise à jour impossible : '+error.message);return}if(payment?.payment_category==='registration'){const {error:studentError}=await tahaClient.from('students').update({registration_status:isConfirm?'complete':'pending'}).eq('id',payment.student_id);if(studentError){btn.disabled=false;alert('Paiement modifié, mais le statut d’inscription n’a pas pu être synchronisé : '+studentError.message);return}}await loadStudentDirectory()}));
}
function escapeTaha(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function loadStudentFolder(studentId,adminView=false,folderYear=new Date().getFullYear()){
 const folderRoot=$('studentFolder');if(folderRoot)folderRoot.hidden=false;
 folderYear=Number(folderYear)||new Date().getFullYear();const inYear=(query,column)=>query;
 if(!studentId){$('studentFolder').innerHTML='<p>Votre compte n’est pas encore associé à un dossier élève. Contactez le professeur.</p>';return}
 const {data:s,error}=await tahaClient.from('students').select('*').eq('id',studentId).maybeSingle();
 if(error||!s){$('studentFolder').textContent='Dossier non accessible.';return}
 currentTahaStudent=s;
 const profilePhotoUrl=await tahaStudentPhotoUrl(s.photo_path);
 const folderLoads=await Promise.allSettled([
  inYear(tahaClient.from('student_progress').select('*').eq('student_id',studentId),'updated_at').order('updated_at',{ascending:false}),
  inYear(tahaClient.from('student_notes').select('*').eq('student_id',studentId),'created_at').order('created_at',{ascending:false}),
  inYear(tahaClient.from('student_documents').select('*').eq('student_id',studentId),'created_at').order('created_at',{ascending:false}),
  inYear(tahaClient.from('payments').select('*').eq('student_id',studentId),'payment_month').order('payment_month',{ascending:false}),
  tahaClient.from('student_schedules').select('*').eq('student_id',studentId).order('class_date',{ascending:true}).order('start_at',{ascending:true}),
  inYear(tahaClient.from('attendance').select('*').eq('student_id',studentId),'lesson_date').order('lesson_date',{ascending:false}),
  inYear(tahaClient.from('student_monthly_records').select('*').eq('student_id',studentId),'record_month').order('record_month',{ascending:false}),
  tahaClient.from('student_lesson_records').select('*').eq('student_id',studentId).order('lesson_date',{ascending:false}),
  inYear(tahaClient.from('student_pause_periods').select('*').eq('student_id',studentId),'start_date').order('start_date',{ascending:false}),
  tahaClient.from('student_exercise_assignments').select('*').eq('student_id',studentId).order('created_at',{ascending:false}),
  tahaClient.from('student_exercise_submissions').select('*').eq('student_id',studentId).order('updated_at',{ascending:false})
 ]);
 const folderLoadLabels=['Progression','Observations','Documents','Paiements','Planning','Présences','Bilans mensuels','Leçons enregistrées','Pauses','Exercices','Réponses aux exercices'];const folderLoadIssues=folderLoads.map((result,index)=>result.status==='rejected'?folderLoadLabels[index]+': '+(result.reason?.message||'échec de chargement'):result.value?.error?folderLoadLabels[index]+': '+result.value.error.message:null).filter(Boolean);const folderDataStatusHtml=folderLoadIssues.length?'<div class="folder-data-health has-errors" role="status"><b>Attention : certaines rubriques n’ont pas pu être chargées.</b><ul>'+folderLoadIssues.map(issue=>'<li>'+escapeTaha(issue)+'</li>').join('')+'</ul><p>Réessayez de recharger cette boîte. Les autres informations restent conservées.</p></div>':'<div class="folder-data-health" role="status">✓ Toutes les rubriques du dossier ont été chargées depuis la base de données.</div>';const [progress,notes,docs,payments,schedules,attendance,monthlyRecords,lessonRecords,pausePeriods,exerciseAssignments,exerciseSubmissions]=folderLoads.map(x=>x.status==='fulfilled'?x.value:{data:null,error:x.reason||new Error('Chargement temporairement indisponible')});
 const wa=tahaWhatsAppNumber(s.guardian_phone||s.phone||'');
 const nextSchedule=schedules.data?.[0];
 const courseLink=nextSchedule?.meeting_url&&/^https:\/\/meet\.google\.com\//i.test(nextSchedule.meeting_url)?nextSchedule.meeting_url:'';
 const studentPortal=window.location.origin+'/?student='+encodeURIComponent(s.id)+'#tahaOnlineCalls';
 const reminderDate=nextSchedule?.class_date||nextSchedule?.lesson_day||'à confirmer';
 const reminderTime=nextSchedule?(nextSchedule.start_at||'')+(nextSchedule.end_at?'–'+nextSchedule.end_at:''):'';
 const surahText=nextSchedule?(nextSchedule.surah_name||nextSchedule.title||'à préciser')+(nextSchedule.ayah_start?' · versets '+nextSchedule.ayah_start+'–'+(nextSchedule.ayah_end||nextSchedule.ayah_start):''):'';
 const studentName=s.full_name;
 const reminders={fr:'Rappel TAHA ACADEMY : '+studentName+', cours '+reminderDate+(reminderTime?' à '+reminderTime:'')+(surahText?' · '+surahText:'')+'.'+(courseLink?'\nLien direct du cours : '+courseLink:'')+'\nEspace élève TAHA : '+studentPortal+'\nÀ bientôt !',wo:'TAHA ACADEMY: Ñu ngi lay fàttali coursu '+studentName+' '+reminderDate+(reminderTime?' ci '+reminderTime:'')+(surahText?' · '+surahText:'')+'.'+(courseLink?'\nLink bu dugg ci cours: '+courseLink:'')+'\nEspace élève: '+studentPortal+' Jërejëf, ba suba!',ar:'تذكير من أكاديمية طه: درس '+studentName+' يوم '+reminderDate+(reminderTime?'، الساعة '+reminderTime:'')+(surahText?'، '+surahText:'')+'.'+(courseLink?'\nرابط الدخول المباشر إلى الدرس: '+courseLink:'')+'\nفضاء الطالب: '+studentPortal+'\nنراكم على خير.'};
 const parentReminder=reminders.fr;const unpaidPayment=(payments.data||[]).find(p=>p.status==='unpaid')||null;const paymentMonthLabel=unpaidPayment?.payment_month||new Date().toISOString().slice(0,7);const paymentAmount=Number(unpaidPayment?.amount||s.monthly_fee||0);const paymentDueLabel=unpaidPayment?.due_date||'dès que possible';const paymentReminderMessage='Bonjour '+(s.guardian_name||s.full_name)+', rappel de paiement TAHA ACADEMY pour '+s.full_name+'. Mensualité : '+paymentAmount.toLocaleString('fr-FR')+' FCFA. Mois concerné : '+paymentMonthLabel+'. Échéance : '+paymentDueLabel+'. Paiement Wave ou Orange Money au +221 78 607 07 68. Si vous avez déjà payé, merci d’ignorer ce rappel et de nous transmettre la référence. Merci.';
 const lessonHistory=lessonRecords.data||[];const lessonMediaUrls=new Map(await Promise.all(lessonHistory.filter(x=>x.lesson_media_path).map(async x=>{const {data}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(x.lesson_media_path,3600);return [x.id,data?.signedUrl||'']})));const lessonAudioUrls=new Map(await Promise.all(lessonHistory.filter(x=>x.lesson_audio_path).map(async x=>{const {data}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(x.lesson_audio_path,3600);return [x.id,data?.signedUrl||'']})));const noteAudioUrls=new Map(await Promise.all((notes.data||[]).filter(x=>x.audio_path).map(async x=>{const {data}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(x.audio_path,3600);return [x.id,data?.signedUrl||'']})));const exerciseAudioUrls=new Map(await Promise.all((exerciseSubmissions.data||[]).filter(x=>x.audio_path).map(async x=>{const {data}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(x.audio_path,3600);return [x.assignment_id,data?.signedUrl||'']})));const lessonAverage=lessonHistory.length?Math.round(lessonHistory.reduce((sum,x)=>sum+Number(x.progress_percent||0),0)/lessonHistory.length):0,latestLesson=lessonHistory[0],previousLesson=lessonHistory[1],lessonTrend=latestLesson&&previousLesson?Number(latestLesson.progress_percent||0)-Number(previousLesson.progress_percent||0):0;
 const assignedExercises=exerciseAssignments.data||[],exerciseAttempts=exerciseSubmissions.data||[];
 const exerciseSubmitted=assignedExercises.filter(a=>exerciseAttempts.some(x=>x.assignment_id===a.id&&['submitted','reviewed'].includes(x.status))).length;
 const gradedAttempts=assignedExercises.map(a=>({a,sub:exerciseAttempts.find(x=>x.assignment_id===a.id)})).filter(x=>x.sub?.status==='reviewed'&&x.sub.score!==null);
 const exerciseAverage=gradedAttempts.length?Math.round(gradedAttempts.reduce((n,x)=>n+Number(x.sub.score||0)/Math.max(1,Number(x.a.max_score||100))*100,0)/gradedAttempts.length):0;
 const exercisePanelHtml='<section class="student-exercise-panel student-file-section" id="studentExercisesSection"><div class="student-exercise-heading"><div><span class="eyebrow">TRAVAIL PERSONNEL · DEVOIRS</span><h3>Exercices de cet élève</h3><p>Les exercices publiés ici sont réservés à ce dossier. Les réponses et les corrections restent enregistrées.</p></div><div class="student-exercise-stats"><b>'+exerciseSubmitted+'/'+assignedExercises.length+'</b><span>rendus</span><b>'+exerciseAverage+'%</b><span>moyenne corrigée</span></div></div>'+
 (adminView?'<form id="exerciseAssignmentForm" class="student-record-form exercise-assignment-form"><b>✍️ Programmer / modifier un exercice pour cet élève</b><input type="hidden" name="assignment_id"><label>Titre de l’exercice<input name="title" required maxlength="180" placeholder="Ex. Révision sourate Al-Mulk"></label><div class="form-pair"><label>Matière<input name="subject" placeholder="Coran, tajwīd, arabe…"></label><label>Leçon liée<input name="lesson_title" placeholder="Nom de la leçon"></label></div><label>Consignes détaillées<textarea name="instructions" rows="4" required placeholder="Expliquez exactement le travail à faire…"></textarea></label><div class="form-pair"><label>Type<select name="exercise_type"><option value="written">Écrit</option><option value="oral">Oral / audio</option><option value="memorization">Mémorisation</option><option value="quran">Lecture du Coran</option><option value="tajwid">Tajwīd</option><option value="quiz">Questions / test</option><option value="other">Autre</option></select></label><label>Date limite<input name="due_at" type="datetime-local"></label></div><div class="form-pair"><label>Rappel avant échéance<select name="reminder_minutes"><option value="0">Pas de rappel</option><option value="30">30 minutes</option><option value="60" selected>1 heure</option><option value="1440">24 heures</option><option value="2880">48 heures</option></select></label><label>Note maximale<input name="max_score" type="number" min="1" max="1000" value="100" required></label></div><button class="primary-btn" type="submit">Enregistrer l’exercice dans ce dossier</button><button class="secondary-btn" type="button" id="cancelExerciseEdit" hidden>Annuler la modification</button><p id="exerciseAssignmentStatus" role="status"></p></form>':'')+
 (assignedExercises.length?'<div class="student-exercise-list">'+assignedExercises.map(a=>{const sub=exerciseAttempts.find(x=>x.assignment_id===a.id);const done=sub&&['submitted','reviewed'].includes(sub.status);const due=a.due_at?new Date(a.due_at).toLocaleString('fr-FR'):'Sans date limite';const target=adminView?wa:'221786070768';const reminder='Bonjour, rappel TAHA ACADEMY pour '+s.full_name+' : exercice « '+a.title+' »'+(a.due_at?' à rendre avant le '+due:'')+'. '+a.instructions;const link=target?'https://wa.me/'+target+'?text='+encodeURIComponent(reminder):'';return '<article class="student-exercise-card '+(sub?.status==='reviewed'?'is-reviewed':done?'is-submitted':'')+'"><div class="student-exercise-card-head"><div><span class="eyebrow">'+escapeTaha(a.subject||'Exercice')+' · '+escapeTaha(({written:'ÉCRIT',oral:'ORAL',memorization:'MÉMORISATION',quran:'CORAN',tajwid:'TAJWĪD',quiz:'TEST',other:'AUTRE'}[a.exercise_type]||'EXERCICE'))+'</span><h4>'+escapeTaha(a.title)+'</h4></div><span class="exercise-status">'+(sub?.status==='reviewed'?'Corrigé':sub?.status==='submitted'?'Envoyé':'À faire')+'</span></div>'+(a.lesson_title?'<p><b>Leçon liée :</b> '+escapeTaha(a.lesson_title)+'</p>':'')+'<p class="exercise-instructions">'+escapeTaha(a.instructions).replaceAll('\n','<br>')+'</p><small>Échéance : '+escapeTaha(due)+' · Note maximale : '+escapeTaha(a.max_score)+'</small>'+(sub?.status==='reviewed'?'<div class="exercise-feedback"><b>Résultat : '+escapeTaha(sub.score??'—')+' / '+escapeTaha(a.max_score)+'</b><p>'+escapeTaha(sub.feedback||'Aucune observation du professeur.')+'</p></div>':'')+
 (adminView?'<div class="student-exercise-actions"><button type="button" class="text-btn" data-edit-exercise="'+a.id+'">Modifier</button><button type="button" class="text-btn" data-delete-exercise="'+a.id+'">Supprimer</button>'+(sub?'<form class="exercise-review-form" data-review-exercise="'+sub.id+'" data-max-score="'+a.max_score+'"><label>Note obtenue<input name="score" type="number" min="0" max="'+a.max_score+'" step="0.5" value="'+escapeTaha(sub.score??'')+'" required></label><label>Correction / observation<textarea name="feedback" rows="2">'+escapeTaha(sub.feedback||'')+'</textarea></label><button class="primary-btn" type="submit">Enregistrer la correction</button></form><p><b>Réponse de l’élève :</b><br>'+escapeTaha(sub.answer||'Aucune réponse écrite déposée.')+'</p>'+(exerciseAudioUrls.get(a.id)?'<audio controls preload="metadata" class="student-lesson-audio" src="'+escapeTaha(exerciseAudioUrls.get(a.id))+'"></audio>':''):'<p class="empty-state">L’élève n’a pas encore rendu cet exercice.</p>')+'</div>':(sub?.status==='reviewed'?'<p class="empty-state">Cet exercice a été corrigé. Consulte la note et les observations du professeur.</p>':'<form class="exercise-submit-form" data-submit-exercise="'+a.id+'"><label>Ma réponse / mon travail<textarea name="answer" rows="4" required placeholder="Écris ta réponse ou décris ton travail effectué…">'+escapeTaha(sub?.answer||'')+'</textarea></label><button class="primary-btn" type="submit">'+(done?'Mettre à jour ma réponse':'Envoyer mon exercice')+'</button><p class="exercise-submit-status" role="status"></p></form>'))+(link?'<a class="folder-wa-reminder exercise-wa-link" target="_blank" rel="noopener noreferrer" href="'+escapeTaha(link)+'">Rappel WhatsApp pour cet exercice</a>':'')+'</article>'}).join('')+'</div>':'<p class="empty-state">Aucun exercice n’a encore été programmé pour cet élève.</p>')+'</section>';
 const lessonEditorHtml=adminView?'<section class="student-lesson-manager"><div class="student-lesson-manager-head"><div><span class="eyebrow">DOSSIER INDIVIDUEL</span><h4>📘 Leçons et révisions</h4><p>Enregistrez chaque séance de cet élève, son contenu, sa présence et son pourcentage de maîtrise. Les anciennes séances restent dans son historique.</p></div><div class="student-lesson-manager-score"><strong>'+lessonAverage+'%</strong><span>Maîtrise moyenne</span></div></div><form id="lessonRecordForm" class="student-record-form" enctype="multipart/form-data"><b>Ajouter une leçon ou une révision</b><input type="hidden" name="lesson_record_id"><label>Date de la séance<input name="lesson_date" type="date" required></label><label>Type et matière<select name="subject" required><option value="Coran · Nouvelle leçon">Coran — Nouvelle leçon</option><option value="Coran · Révision">Coran — Révision</option><option value="Coran · Mémorisation">Coran — Mémorisation</option><option value="Coran · Récitation et correction">Coran — Récitation et correction</option><option value="Tajwīd">Tajwīd</option><option value="Arabe">Langue arabe</option><option value="Fiqh">Fiqh / jurisprudence</option><option value="Aqida">Aqida / croyance</option><option value="Hadith">Hadith</option><option value="Sira">Sira / histoire prophétique</option><option value="Adab">Adab / comportement</option><option value="Autre">Autre matière</option></select></label><label>Titre précis de la leçon ou de la révision<input name="lesson_title" required maxlength="180" placeholder="Ex. Révision de sourate Al-Fātiḥa, versets 1 à 7"></label><label>Contenu étudié : sourate, versets, chapitre ou pages<textarea name="lesson_notes" rows="3" placeholder="Indiquez exactement ce qui a été appris, récité ou révisé."></textarea></label><label>Joindre une photo ou une vidéo à cette leçon<input name="lesson_media" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime"><small>Photo : JPG, PNG, WebP (10 Mo max). Vidéo : MP4, WebM ou MOV (50 Mo max).</small></label><div class="lesson-audio-recorder"><b>🎙️ Enregistrement vocal de la leçon</b><p id="lessonRecorderStatus" role="status">Enregistrez une explication, une récitation ou la lecture du professeur.</p><div class="lesson-recorder-actions"><button type="button" class="secondary-btn" id="startLessonRecording">● Démarrer l’enregistrement</button><button type="button" class="text-btn" id="stopLessonRecording" disabled>■ Arrêter</button><button type="button" class="text-btn" id="clearLessonRecording" disabled>Effacer</button></div><audio id="lessonRecordingPreview" controls hidden></audio><input type="file" name="lesson_audio" accept="audio/*" hidden><small>Le son sera conservé dans le dossier privé de cet élève.</small></div><label class="lesson-auto-exercise"><input type="checkbox" name="auto_create_exercise" value="yes" checked> Créer automatiquement un exercice lié à cette leçon dans la boîte de cet élève.</label><div class="form-pair"><label>Présence<select name="attendance_status"><option value="present">Présent</option><option value="absent">Absent</option><option value="late">En retard</option><option value="excused">Excusé</option></select></label><label>Maîtrise / progression (%)<input name="progress_percent" type="number" min="0" max="100" step="1" value="0" required></label></div><label>Évaluation et remarques du professeur<textarea name="teacher_notes" rows="3" placeholder="Qualité de lecture, mémorisation, erreurs, points à reprendre…"></textarea></label><button class="primary-btn" type="submit">Enregistrer dans la fiche de cet élève</button><button class="text-btn" type="button" id="cancelLessonEdit" hidden>Annuler la modification</button><small>Chaque enregistrement est conservé dans le dossier personnel de cet élève et peut être modifié ultérieurement.</small></form></section>':'';
const studentPortalLink=window.location.origin+'/?student='+encodeURIComponent(s.id)+'#tahaOnlineCalls';
 $('studentFolder').innerHTML='<div class="folder-header"><div class="student-folder-hero"><div class="student-photo-preview">'+(profilePhotoUrl?'<img src="'+escapeTaha(profilePhotoUrl)+'" alt="Photo de '+escapeTaha(s.full_name)+'">':'👤')+'</div><div><span class="eyebrow">PLATEFORME DES ÉLÈVES · CLASSE ET DOSSIER PERSONNEL</span><h3>'+escapeTaha(s.full_name)+'</h3><p>'+escapeTaha(s.class_level||'Élève TAHA ACADEMY')+' · Début : '+escapeTaha(s.start_date||'À renseigner')+'</p><a class="folder-link" href="'+escapeTaha(studentPortalLink)+'">Ouvrir la plateforme de cet élève</a></div></div><div class="student-progress-summary"><div><strong>'+lessonAverage+'%</strong><span>Progression moyenne des leçons</span></div><div><strong>'+lessonHistory.length+'</strong><span>Leçons enregistrées</span></div><div><strong>'+(lessonTrend>0?'+':'')+lessonTrend+'%</strong><span>Évolution depuis la leçon précédente</span></div></div><nav class="student-file-nav" aria-label="Rubriques du dossier élève"><a href="#studentIdentityCard">Informations</a><a href="#studentLessonsSection">Leçons</a><a href="#studentExercisesSection">Exercices</a><a href="#studentScheduleCard">Planning</a><a href="#studentPaymentsCard">Paiements</a><a href="#studentDocumentsCard">Documents</a></nav><div class="student-profile-actions"><a class="primary-btn" href="'+escapeTaha(studentPortalLink)+'">🌐 Plateforme élève</a>'+(wa?'<a class="secondary-btn" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent('Bonjour, concernant le suivi de '+s.full_name+' sur TAHA ACADEMY.')+'">WhatsApp élève / parent</a>':'')+(courseLink?'<a class="secondary-btn" target="_blank" rel="noopener noreferrer" href="'+escapeTaha(courseLink)+'">🎥 Rejoindre le cours</a>':'')+(adminView?'<button type="button" class="secondary-btn" data-create-student-call="'+escapeTaha(s.id)+'">📞 Créer un appel TAHA pour cet élève</button>':'')+'</div><p id="studentCallCreateStatus" role="status"></p>'+(wa?'<div class="folder-wa-actions"><a class="primary-btn" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(reminders.fr)+'">Rappel FR</a><a class="secondary-btn" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(reminders.wo)+'">Wolof</a><a class="secondary-btn" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(reminders.ar)+'">العربية</a></div>':'')+'</div>'+
 '<div class="reminder-row"><button class="secondary-btn" id="enableClassReminders">🔔 Activer les notifications et l’alarme</button><span id="reminderStatus">Rappel avant le cours selon le délai défini par le professeur. Autorisez les notifications sur cet appareil.</span></div>'+folderDataStatusHtml+'<div class="folder-grid"><article id="studentIdentityCard"><h4>Informations personnelles</h4><p>Prénom : '+escapeTaha(s.first_name||'À renseigner')+'</p><p>Nom : '+escapeTaha(s.last_name||'À renseigner')+'</p><p>Adresse : '+escapeTaha(s.address||'À renseigner')+'</p><p>Ville : '+escapeTaha(s.city||'À renseigner')+' · '+escapeTaha(s.region||'')+' · '+escapeTaha(s.country||'Sénégal')+'</p><p>Âge : '+escapeTaha(s.age||'À renseigner')+'</p><p>Date de naissance : '+escapeTaha(s.date_of_birth||'À renseigner')+'</p><p>Classe : '+escapeTaha(s.class_level||'À renseigner')+'</p><p>Parent : '+escapeTaha(s.guardian_name||'À renseigner')+'</p><p>Téléphone du parent : '+escapeTaha(s.guardian_phone||'À renseigner')+'</p><p>Téléphone élève : '+escapeTaha(s.phone||'À renseigner')+'</p><p>E-mail de contact : '+escapeTaha(s.email||'À renseigner')+'</p><p>Adresse de connexion : '+escapeTaha(s.login_email||'À renseigner')+'</p><p>Code élève : '+escapeTaha(s.student_code||'À attribuer')+'</p><p>Inscription : '+escapeTaha(s.start_date||'À renseigner')+'</p><p>Frais d’inscription : '+escapeTaha(s.registration_fee||0)+' FCFA · '+escapeTaha(s.registration_status||'pending')+'</p><p>Contact d’urgence : '+escapeTaha(s.emergency_contact_name||'À renseigner')+' · '+escapeTaha(s.emergency_contact_phone||'')+'</p><p>Langue : '+escapeTaha(s.preferred_language||'fr')+'</p><p>Statut : '+escapeTaha(s.status)+'</p></article>'+
 '<article><h4>Sourates et progression</h4><div id="progressLinks"></div></article>'+
 '<article><h4>Suivi mensuel des études</h4>'+(monthlyRecords.data?.length?'<ul>'+monthlyRecords.data.map(x=>'<li><b>'+escapeTaha(x.record_month)+'</b> · '+escapeTaha(x.subject||'Études')+'<br>Leçons : '+escapeTaha(x.lessons||'—')+'<br>Exercices : '+escapeTaha(x.exercises||'—')+'<br>Évaluation : '+escapeTaha(x.assessment||'—')+' · Note : '+escapeTaha(x.score??'—')+'<br>Devoirs : '+escapeTaha(x.homework||'—')+'<br>Observation : '+escapeTaha(x.teacher_observation||'—')+(adminView?'<br><button type="button" class="text-btn" data-edit-month="'+escapeTaha(x.record_month)+'">Modifier ce bilan</button>':'')+'</li>').join('')+'</ul>':'<p class="empty-state">Aucun bilan mensuel enregistré.</p>')+'</article>'+
 '<article><h4>Leçons et observations</h4>'+(notes.data?.length?notes.data.map(x=>'<div class="taha-note-card"><b>'+escapeTaha(x.title)+'</b><p>'+escapeTaha(x.body)+'</p>'+(noteAudioUrls.get(x.id)?'<audio controls preload="metadata" class="student-lesson-audio" src="'+escapeTaha(noteAudioUrls.get(x.id))+'"></audio>':'')+'</div>').join(''):'<p class="empty-state">Aucune observation enregistrée.</p>')+'</article>'+
 '<article id="studentPaymentsCard"><h4>Suivi des paiements</h4><p>Mensualité : <b>'+escapeTaha(s.monthly_fee||0)+' '+escapeTaha(s.fee_currency||'XOF')+'</b> · échéance habituelle le '+escapeTaha(s.fee_due_day||5)+'</p><div class="wave-payment-box"><b>💙 Paiement Wave</b><p>Envoyez votre paiement TAHA ACADEMY avec Wave au numéro :</p><a class="wave-number" href="https://www.wave.com/" target="_blank" rel="noopener noreferrer" aria-label="Ouvrir le site officiel Wave">+221 78 607 07 68</a><button type="button" class="secondary-btn" data-payment-copy="Wave">Copier le numéro Wave</button><p class="wave-payment-help">Touchez le numéro pour ouvrir le site officiel Wave. Le transfert vers ce numéro doit ensuite être effectué et confirmé dans votre application Wave.</p><p class="wave-payment-help">Après le transfert, déclarez le paiement ci-dessous. L’administration vérifie la réception avant validation.</p><a class="primary-btn" target="_blank" rel="noreferrer" href="https://wa.me/221786070768?text='+encodeURIComponent('Bonjour TAHA ACADEMY, j’ai effectué un paiement Wave pour '+(s.full_name||'mon enfant')+'. Mois concerné : ').replace(/'/g,'%27')+'">Signaler mon paiement Wave sur WhatsApp</a></div>'+(wa?'<a class="primary-btn folder-wa-reminder" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(paymentReminderMessage)+'">🔔 Rappeler le paiement sur WhatsApp</a>':'<p class="wave-payment-help">Ajoutez un numéro WhatsApp à la fiche de cet élève pour activer le rappel de paiement.</p>')+'<div class="orange-money-payment-box"><b>🟠 Paiement Orange Money</b><p>Envoyez votre paiement TAHA ACADEMY avec Orange Money au même numéro :</p><strong class="wave-number">+221 78 607 07 68</strong><button type="button" class="secondary-btn" data-payment-copy="Orange Money">Copier le numéro Orange Money</button><p class="wave-payment-help">Après le transfert, déclarez le paiement ci-dessous. L’administration vérifie la réception avant validation.</p><a class="primary-btn" target="_blank" rel="noreferrer" href="https://wa.me/221786070768?text='+encodeURIComponent('Bonjour TAHA ACADEMY, j’ai effectué un paiement Orange Money pour '+(s.full_name||'mon enfant')+'. Mois concerné : ').replace(/'/g,'%27')+'">Signaler mon paiement Orange Money sur WhatsApp</a></div>'+(!adminView?'<form id="studentPaymentDeclaration" class="student-payment-declaration"><b>Déclarer un paiement effectué</b><label>Moyen utilisé<select name="payment_method" required><option value="Wave">Wave</option><option value="Orange Money">Orange Money</option></select></label><label>Type de paiement<select name="payment_category" required><option value="monthly">Mensualité</option><option value="registration">Inscription</option><option value="other">Autre paiement</option></select></label><label>Montant envoyé (FCFA)<input name="amount" type="number" min="1" step="1" value="'+escapeTaha(s.monthly_fee||'')+'" required></label><label>Mois payé<input name="payment_month" type="date" required></label><label>Référence du transfert (facultatif)<input name="transaction_reference" placeholder="Référence de la transaction"></label><label>Note (facultatif)<input name="payment_note" placeholder="Précision pour l’administration"></label><button class="primary-btn" type="submit">Envoyer ma déclaration</button><p class="payment-declaration-status" id="paymentDeclarationStatus" role="status"></p></form>':'')+((payments.data||[]).length?'<ul>'+payments.data.map(x=>'<li><b>'+escapeTaha(x.payment_month)+'</b> · '+escapeTaha(x.amount)+' '+escapeTaha(x.currency||'XOF')+' · '+(x.status==='paid'?'Paiement validé':x.status==='pending'?'En attente de validation':'Non payé')+(x.due_date?' · échéance : '+escapeTaha(x.due_date):'')+(x.validated_at?' · validé le '+escapeTaha(String(x.validated_at).slice(0,10)):'')+(x.transaction_reference?' · Réf. '+escapeTaha(x.transaction_reference):'')+'</li>').join('')+'</ul>':'<p class="empty-state">Aucun paiement enregistré.</p>')+'</article>'+
 '<article id="studentScheduleCard"><h4>Emploi du temps et cours en ligne</h4>'+(schedules.data?.length?'<ul>'+schedules.data.map((x,scheduleIndex)=>'<li><span class="student-schedule-number">COURS '+(scheduleIndex+1)+'</span><b>'+escapeTaha(x.class_date||x.lesson_day||'Jour à préciser')+'</b> · '+escapeTaha(x.start_at||'')+'–'+escapeTaha(x.end_at||'')+' — '+escapeTaha(x.title)+'<br>Sourate : '+escapeTaha(x.surah_name||'À préciser')+' · versets '+escapeTaha(x.ayah_start||'—')+' à '+escapeTaha(x.ayah_end||'—')+' · rappels 1 heure et 5 minutes avant'+(x.meeting_url?' · <a class="primary-btn folder-meet-btn" href="'+escapeTaha(x.meeting_url)+'" target="_blank" rel="noopener noreferrer">🎥 Rejoindre le cours (audio / vidéo)</a>':' · <span class="meet-missing">Lien Meet à ajouter par le professeur</span>')+'<br><a class="folder-wa-reminder" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent('Bonjour, rappel TAHA ACADEMY : '+s.full_name+' a cours '+(x.class_date||x.lesson_day||'')+' à '+(x.start_at||'')+' : '+(x.title||'cours')+'. '+(x.surah_name?'Sourate '+x.surah_name+'. ':'')+(x.meeting_url?'Lien du cours : '+x.meeting_url+' ':'')+'Accès : '+studentPortalLink)+'">Rappeler ce cours sur WhatsApp</a>'+(adminView?'<div class="student-profile-actions"><button type="button" class="text-btn" data-edit-student-schedule="'+x.id+'">Modifier l’horaire</button><button type="button" class="text-btn" data-delete-student-schedule="'+x.id+'">Supprimer</button></div>':'')+'</li>').join('')+'</ul>':'<p class="empty-state">Aucun cours programmé.</p>')+'</article>'+
 '<article><h4>Présences et retards</h4>'+listTaha(attendance.data,x=>(x.lesson_date||'Date à préciser')+' · '+({present:'Présent',late:'En retard',absent:'Absent',excused:'Excusé'}[x.status]||x.status)+(x.note?' · '+x.note:''))+'</article><article id="studentDocumentsCard"><h4>Documents pédagogiques et administratifs</h4><div id="documentLinks">'+renderTahaDocumentList(docs.data,adminView)+'</div></article></div>'+


 exercisePanelHtml+
 '<section class="student-history-panel student-file-section" id="studentLessonsSection"><h3>📘 Leçons et révisions de cet élève</h3>'+lessonEditorHtml+'<p>Retrouvez toutes les séances enregistrées pour cet élève. Les pourcentages représentent la maîtrise évaluée par le professeur.</p>'+(lessonRecords.data?.length?'<div class="student-lesson-history">'+lessonRecords.data.map((x,lessonIndex)=>'<article class="student-lesson-entry"><span class="student-lesson-sequence">LEÇON '+(lessonRecords.data.length-lessonIndex)+'</span><div><b>'+escapeTaha(x.lesson_title)+'</b><small>'+escapeTaha(x.lesson_date)+' · '+escapeTaha(x.subject||'Cours')+' · '+({present:'Présent',absent:'Absent',late:'En retard',excused:'Excusé'}[x.attendance_status]||x.attendance_status)+'</small></div><div class="lesson-progress-meter"><span>'+Number(x.progress_percent||0)+'% de maîtrise</span><i><em style="width:'+Number(x.progress_percent||0)+'%"></em></i></div>'+(x.lesson_notes?'<p><b>Contenu étudié :</b> '+escapeTaha(x.lesson_notes)+'</p>':'')+(x.teacher_notes?'<small><b>Évaluation :</b> '+escapeTaha(x.teacher_notes)+'</small>':'')+(lessonMediaUrls.get(x.id)?(String(x.lesson_media_type||'').startsWith('video/')?'<video class="student-lesson-media" controls playsinline preload="metadata" src="'+escapeTaha(lessonMediaUrls.get(x.id))+'"></video>':'<a class="student-lesson-media-link" href="'+escapeTaha(lessonMediaUrls.get(x.id))+'" target="_blank" rel="noopener"><img class="student-lesson-media" src="'+escapeTaha(lessonMediaUrls.get(x.id))+'" alt="Photo de la leçon"></a>'):'')+(lessonAudioUrls.get(x.id)?'<audio class="student-lesson-audio" controls preload="metadata" src="'+escapeTaha(lessonAudioUrls.get(x.id))+'"></audio>':'')+(adminView?'<div class="student-profile-actions"><button type="button" class="text-btn" data-student-lesson-edit="'+escapeTaha(x.id)+'">Modifier cette leçon</button><button type="button" class="text-btn" data-student-lesson-delete="'+escapeTaha(x.id)+'">Supprimer</button></div>':'')+'</article>').join('')+'</div>':'<p class="empty-state">Aucune leçon enregistrée pour le moment.</p>')+'</section>'+
 '<section class="student-history-panel"><h3>Pauses et suspensions des cours</h3>'+(pausePeriods.data?.length?'<ul>'+pausePeriods.data.map(x=>'<li><b>'+escapeTaha(x.start_date)+'</b> → '+escapeTaha(x.end_date||'En cours')+' · '+escapeTaha(x.status==='active'?'Pause active':x.status==='completed'?'Terminée':'Annulée')+(x.reason?' · '+escapeTaha(x.reason):'')+'</li>').join('')+'</ul>':'<p class="empty-state">Aucune pause enregistrée.</p>')+'</section>'+
 (adminView?'<section class="folder-admin-tools"><h4>Modifier les informations de cet élève</h4><form id="editStudentForm"><div class="form-pair"><label>Prénom<input name="first_name" value="'+escapeTaha(s.first_name||'')+'"></label><label>Nom<input name="last_name" value="'+escapeTaha(s.last_name||'')+'"></label></div><div class="form-pair"><label>Nom complet<input name="full_name" value="'+escapeTaha(s.full_name)+'" required></label><label>Âge<input name="age" type="number" min="3" max="100" value="'+escapeTaha(s.age||'')+'"></label></div><div class="form-pair"><label>Date de naissance<input name="date_of_birth" type="date" value="'+escapeTaha(s.date_of_birth||'')+'"></label><label>Classe / niveau<input name="class_level" value="'+escapeTaha(s.class_level||'')+'"></label></div><div class="form-pair"><label>E-mail de contact<input name="email" type="email" value="'+escapeTaha(s.email||'')+'"></label><label>Téléphone élève<input name="phone" value="'+escapeTaha(s.phone||'')+'"></label></div><div class="form-pair"><label>Nom du parent<input name="guardian_name" value="'+escapeTaha(s.guardian_name||'')+'"></label><label>Téléphone WhatsApp du parent<input name="guardian_phone" value="'+escapeTaha(s.guardian_phone||'')+'"></label></div><div class="form-pair"><label>Adresse<input name="address" value="'+escapeTaha(s.address||'')+'"></label><label>Ville<input name="city" value="'+escapeTaha(s.city||'')+'"></label></div><div class="form-pair"><label>Région<input name="region" value="'+escapeTaha(s.region||'')+'"></label><label>Pays<input name="country" value="'+escapeTaha(s.country||'Sénégal')+'"></label></div><div class="form-pair"><label>Contact d’urgence<input name="emergency_contact_name" value="'+escapeTaha(s.emergency_contact_name||'')+'"></label><label>Téléphone d’urgence<input name="emergency_contact_phone" value="'+escapeTaha(s.emergency_contact_phone||'')+'"></label></div><div class="form-pair"><label>Date d’inscription<input name="start_date" type="date" value="'+escapeTaha(s.start_date||'')+'"></label><label>Code élève<input name="student_code" value="'+escapeTaha(s.student_code||'')+'"></label></div><div class="form-pair"><label>Adresse de connexion<input name="login_email" type="email" value="'+escapeTaha(s.login_email||'')+'"></label><label>Langue<select name="preferred_language"><option value="fr" '+(s.preferred_language==='fr'?'selected':'')+'>Français</option><option value="en" '+(s.preferred_language==='en'?'selected':'')+'>English</option><option value="ar" '+(s.preferred_language==='ar'?'selected':'')+'>العربية</option><option value="wo" '+(s.preferred_language==='wo'?'selected':'')+'>Wolof</option></select></label></div><div class="form-pair"><label>Frais d’inscription (FCFA)<input name="registration_fee" type="number" min="0" step="1" value="'+escapeTaha(s.registration_fee||0)+'"></label><label>État de l’inscription<select name="registration_status"><option value="pending" '+(s.registration_status==='pending'?'selected':'')+'>En attente</option><option value="complete" '+(s.registration_status==='complete'?'selected':'')+'>Complète</option><option value="waived" '+(s.registration_status==='waived'?'selected':'')+'>Dispensée</option></select></label></div><label>Statut<select name="status"><option value="active" '+(s.status==='active'?'selected':'')+'>Actif</option><option value="pending" '+(s.status==='pending'?'selected':'')+'>En attente</option><option value="inactive" '+(s.status==='inactive'?'selected':'')+'>Inactif</option></select></label><button class="primary-btn" type="submit">Enregistrer les informations</button></form><form id="pausePeriodForm"><b>Enregistrer une pause des cours</b><label>Début de la pause<input name="start_date" type="date" required></label><label>Fin prévue (facultatif)<input name="end_date" type="date"></label><label>Motif<textarea name="reason" rows="2" placeholder="Vacances, maladie, demande de la famille…"></textarea></label><button class="secondary-btn">Enregistrer la pause</button></form><form id="noteForm"><b>Ajouter une observation</b><input name="title" placeholder="Titre de l’observation" required><textarea name="body" placeholder="Note du professeur" required></textarea><button class="secondary-btn">Enregistrer la note</button></form><form id="progressForm"><b>Progression Coran / leçon</b><input name="subject" placeholder="Matière : Coran ou leçon" required><input name="surah_number" type="number" min="1" max="114" placeholder="Numéro de sourate (1 à 114)"><input name="surah_name" placeholder="Nom de la sourate"><div class="form-pair"><input name="ayah_start" type="number" min="1" placeholder="Verset début"><input name="ayah_end" type="number" min="1" placeholder="Verset fin"></div><input name="lesson_title" placeholder="Nom de la leçon"><select name="progress_status"><option value="in_progress">En cours</option><option value="completed">Terminé</option><option value="not_started">Non commencé</option></select><textarea name="teacher_note" placeholder="Observation"></textarea><button class="secondary-btn">Enregistrer la progression</button></form><form id="paymentForm"><b>Enregistrer / suivre un paiement</b><label>Montant (FCFA)<input name="amount" type="number" min="0" step="1" value="'+escapeTaha(s.monthly_fee||'')+'" required></label><label>Mois concerné<input name="payment_month" type="date" required></label><label>Date limite<input name="due_date" type="date"></label><label>Moyen<select name="payment_method"><option>Wave</option><option>Orange Money</option><option>Espèces</option><option>Virement</option></select></label><label>Catégorie<select name="payment_category"><option value="registration">Inscription</option><option value="monthly" selected>Mensualité</option><option value="other">Autre</option></select></label><label>Statut<select name="status"><option value="pending">En attente de validation</option><option value="paid">Paiement validé / payé</option><option value="unpaid">Non payé</option></select></label><label>Référence de transaction<input name="transaction_reference" placeholder="Référence du reçu (facultatif)"></label><button class="secondary-btn">Enregistrer le paiement</button></form><form id="monthlyRecordForm"><b>Bilan mensuel des études</b><label>Mois étudié<input name="record_month" type="date" required></label><label>Matière<input name="subject" placeholder="Coran, tajwīd, fiqh…"></label><label>Leçons étudiées<textarea name="lessons" placeholder="Leçons et chapitres vus pendant le mois"></textarea></label><label>Exercices effectués<textarea name="exercises" placeholder="Exercices, devoirs et entraînements"></textarea></label><label>Évaluation / résultats<textarea name="assessment" placeholder="Résultats et acquis"></textarea></label><label>Note sur 100<input name="score" type="number" min="0" max="100" step="0.5"></label><label>Devoirs à faire<textarea name="homework"></textarea></label><label>Observation du professeur<textarea name="teacher_observation"></textarea></label><button class="secondary-btn">Enregistrer / modifier le bilan du mois</button></form><form id="feeForm"><b>Tarif mensuel de cet élève</b><input name="monthly_fee" type="number" min="0" step="1" value="'+escapeTaha(s.monthly_fee||0)+'" required><label>Jour d’échéance habituel<input name="fee_due_day" type="number" min="1" max="28" value="'+escapeTaha(s.fee_due_day||5)+'" required></label><button class="secondary-btn">Enregistrer le tarif</button></form><form id="scheduleForm"><b>Ajouter / modifier un cours à l’emploi du temps</b><input type="hidden" name="schedule_id"><input name="title" placeholder="Nom du cours" required><input name="surah_name" placeholder="Sourate étudiée"><div class="form-pair"><input name="ayah_start" type="number" min="1" placeholder="Verset début"><input name="ayah_end" type="number" min="1" placeholder="Verset fin"></div><input name="class_date" type="date" required><select name="lesson_day"><option>Lundi</option><option>Mardi</option><option>Mercredi</option><option>Jeudi</option><option>Vendredi</option><option>Samedi</option><option>Dimanche</option></select><div class="form-pair"><input name="start_at" type="time" required><input name="end_at" type="time"></div><label>Lien Google Meet (facultatif)<input name="meeting_url" type="url" placeholder="https://meet.google.com/..."></label><label>Rappel avant le cours<select name="reminder_minutes"><option value="60" selected>1 heure + 5 minutes avant</option><option value="30">30 minutes + 5 minutes avant</option><option value="15">15 minutes + 5 minutes avant</option></select></label><button class="secondary-btn">Enregistrer l’horaire</button><button class="text-btn" type="button" id="cancelScheduleEdit" hidden>Annuler la modification</button></form><form id="documentForm"><b>Ajouter un document au dossier</b><label>Catégorie<select name="category"><option value="pedagogique">Cours, fiches et ressources pédagogiques</option><option value="evaluation">Exercices, devoirs et évaluations</option><option value="administratif">Inscription, reçus, certificats et attestations</option><option value="autre">Autre document</option></select></label><label>Description (facultatif)<input name="description" maxlength="250" placeholder="Ex. Fiche de lecture — leçon 1"></label><label>Fichier (PDF, image ou document Word — 10 Mo maximum)<input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx" required></label><button class="secondary-btn" type="submit">Téléverser le document</button></form><p id="folderAdminMessage" role="status"></p></section><button class="secondary-btn" id="backStudentList">Retour à la liste des élèves</button>':'');


 const scheduleCard=$('studentScheduleCard'),scheduleEditor=$('scheduleForm');
 if(scheduleCard&&scheduleEditor){scheduleEditor.classList.add('student-schedule-editor');scheduleCard.append(scheduleEditor);}
 const reminderButton=$('enableClassReminders');
 if(reminderButton)reminderButton.addEventListener('click',async()=>{const activeItems=adminView?(window.tahaAdminSchedules||schedules.data||[]):(schedules.data||[]);const activeStudents=adminView?(window.tahaAdminStudents||[s]):[s];await activateTahaNotifications(activeItems,activeStudents,$('reminderStatus'))});
 const createCall=$('studentFolder').querySelector('[data-create-student-call]');
 if(createCall)createCall.addEventListener('click',async()=>{
  createCall.disabled=true;const out=$('studentCallCreateStatus');if(out)out.textContent='Création de la salle d’appel…';
  try{
   const scheduledAt=nextSchedule?.class_date&&nextSchedule?.start_at?new Date(nextSchedule.class_date+'T'+String(nextSchedule.start_at).slice(0,8)).toISOString():null;
   const room={title:(nextSchedule?.title||'Cours individuel — '+s.full_name),student_id:s.id,room_name:'taha-academy-'+tahaCallRandomHex(16),room_password:tahaCallRandomHex(7),mode:'video',status:'scheduled',scheduled_at:scheduledAt,created_by:currentTahaUser.id};
   const {data,error}=await tahaClient.from('taha_call_rooms').insert(room).select('id').single();if(error)throw error;
   await loadTahaCallRooms();
   const link=window.location.origin+'/?tahaCall='+encodeURIComponent(data.id)+'#tahaOnlineCalls';
   if(out)out.innerHTML='Salle créée. <a class="primary-btn" href="'+escapeTaha(link)+'" target="_blank" rel="noopener noreferrer">Ouvrir le lien du cours TAHA</a>';
  }catch(err){if(out)out.textContent='Création impossible : '+(err?.message||'erreur');}
  finally{createCall.disabled=false}
 });
 if(!adminView&&typeof Notification!=='undefined'&&Notification.permission==='granted'){
  try{if('serviceWorker'in navigator)tahaServiceWorkerRegistration=await navigator.serviceWorker.ready}catch(e){}
  scheduleTahaCourseAlerts(schedules.data||[],[s]);
 }
 const progressBox=$('progressLinks'),surahMeta=window.tahaSurahMeta||[];
 if(progressBox){progressBox.innerHTML=progress.data?.length?'<div class="progress-links">'+progress.data.map(x=>{const no=Number(x.surah_number)||0,surah=surahMeta.find(m=>m.number===no),total=Number(surah?.numberOfAyahs)||0,end=Number(x.ayah_end)||0,pct=total&&end?Math.min(100,Math.round(end/total*100)):0;return '<div class="progress-link-row"><div><b>'+(no?'Sourate '+no+' · ':'')+escapeTaha(x.surah_name||surah?.englishName||'Coran')+'</b><small>Versets '+escapeTaha(x.ayah_start||'—')+' à '+escapeTaha(x.ayah_end||'—')+' · '+pct+'% de la sourate · '+escapeTaha(x.progress_status||'')+'</small></div><button class="text-btn" data-open-surah="'+escapeTaha(x.surah_name||'')+'" data-open-surah-number="'+no+'">Ouvrir la sourate</button></div>'}).join('')+'</div>':'<p class="empty-state">Aucune progression enregistrée.</p>';progressBox.querySelectorAll('[data-open-surah]').forEach(b=>b.addEventListener('click',async()=>{const name=b.dataset.openSurah,no=Number(b.dataset.openSurahNumber)||0;const sel=$('surahSelect');const option=no?[...sel.options].find(o=>Number(o.value)===no):[...sel.options].find(o=>o.text.toLocaleLowerCase().includes(name.toLocaleLowerCase()));if(option){sel.value=option.value;await showSurah();$('quran').scrollIntoView({behavior:'smooth'})}else{$('quran').scrollIntoView({behavior:'smooth'});$('quranReader').innerHTML='<p>Choisissez la sourate « '+escapeTaha(name||no)+' » dans la liste du Coran.</p>'}}))}
 const docBox=$('documentLinks');
 if(docBox){docBox.innerHTML=renderTahaDocumentList(docs.data||[],adminView);docBox.querySelectorAll('[data-docpath]').forEach(a=>a.addEventListener('click',async ev=>{ev.preventDefault();const {data,error}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(a.dataset.docpath,300);if(error){a.textContent='Document non accessible';return}window.open(data.signedUrl,'_blank','noopener')}));docBox.querySelectorAll('[data-doc-delete]').forEach(btn=>btn.addEventListener('click',async()=>{const row=(docs.data||[]).find(x=>x.id===btn.dataset.docDelete);if(!row||!confirm('Supprimer ce document du dossier ? Cette action ne supprime aucun autre document.'))return;btn.disabled=true;const {error:storageError}=await tahaClient.storage.from('taha-student-documents').remove([row.file_path]);if(storageError){btn.disabled=false;alert('Fichier non supprimé : '+storageError.message);return}const {error}=await tahaClient.from('student_documents').delete().eq('id',row.id).eq('student_id',studentId);if(error){btn.disabled=false;alert('Fichier retiré du stockage, mais la fiche n’a pas pu être supprimée : '+error.message);return}await loadStudentFolder(studentId,adminView)}))}

 
 const declaration=$('studentPaymentDeclaration');
 if(declaration){const month=declaration.querySelector('[name="payment_month"]');if(month)month.value=new Date().toISOString().slice(0,7)+'-01';declaration.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(declaration),status=$('paymentDeclarationStatus'),button=declaration.querySelector('button[type="submit"]');button.disabled=true;status.textContent='Enregistrement de votre déclaration…';const {error}=await tahaClient.from('payments').insert({student_id:studentId,amount:Number(fd.get('amount')),currency:'XOF',payment_month:fd.get('payment_month'),payment_method:fd.get('payment_method')||'Wave',provider:fd.get('payment_method')||'Wave',transaction_reference:fd.get('transaction_reference')||null,reference:fd.get('transaction_reference')||null,payment_note:fd.get('payment_note')||null,payment_category:fd.get('payment_category')||'monthly',status:'pending',created_by:currentTahaUser.id});if(error){status.textContent='Erreur : '+error.message;button.disabled=false;return}status.textContent='Déclaration enregistrée. Votre paiement est en attente de vérification par l’administration.';await loadStudentFolder(studentId,false)})}
 if(adminView){
  const msg=$('folderAdminMessage');
  const bindForm=(id,fn)=>$('studentFolder').querySelector('#'+id)?.addEventListener('submit',async ev=>{ev.preventDefault();msg.textContent='Enregistrement…';try{await fn(new FormData(ev.currentTarget));msg.textContent='Enregistré.';await loadStudentFolder(studentId,true,folderYear)}catch(err){msg.textContent='Erreur : '+err.message}});
  bindForm('editStudentForm',async fd=>{const age=fd.get('age');const firstName=String(fd.get('first_name')||'').trim(),lastName=String(fd.get('last_name')||'').trim();const payload={first_name:firstName||null,last_name:lastName||null,full_name:(firstName||lastName)?[firstName,lastName].filter(Boolean).join(' '):fd.get('full_name').trim(),address:fd.get('address')||null,city:fd.get('city')||null,region:fd.get('region')||null,country:fd.get('country')||'Sénégal',emergency_contact_name:fd.get('emergency_contact_name')||null,emergency_contact_phone:fd.get('emergency_contact_phone')||null,registration_fee:Number(fd.get('registration_fee')||0),registration_status:fd.get('registration_status')||'pending',age:age?Number(age):null,date_of_birth:fd.get('date_of_birth')||null,class_level:fd.get('class_level')||null,email:fd.get('email')||null,phone:fd.get('phone')||null,guardian_name:fd.get('guardian_name')||null,guardian_phone:fd.get('guardian_phone')||null,start_date:fd.get('start_date')||null,student_code:fd.get('student_code')||null,login_email:fd.get('login_email')||null,preferred_language:fd.get('preferred_language'),status:fd.get('status')};const {error}=await tahaClient.from('students').update(payload).eq('id',studentId);if(error)throw error});
  bindForm('lessonRecordForm',async fd=>{const pct=Number(fd.get('progress_percent')),id=String(fd.get('lesson_record_id')||'');if(!Number.isInteger(pct)||pct<0||pct>100)throw new Error('La maîtrise doit être comprise entre 0 et 100 %.');const payload={lesson_date:fd.get('lesson_date'),lesson_title:String(fd.get('lesson_title')||'').trim(),subject:fd.get('subject')||null,attendance_status:fd.get('attendance_status'),progress_percent:pct,lesson_notes:fd.get('lesson_notes')||'',teacher_notes:fd.get('teacher_notes')||'',updated_at:new Date().toISOString()};const media=fd.get('lesson_media');let uploadedMediaPath=null;if(media instanceof File&&media.size){const imageTypes=['image/jpeg','image/png','image/webp'],videoTypes=['video/mp4','video/webm','video/quicktime'];if(!imageTypes.includes(media.type)&&!videoTypes.includes(media.type))throw new Error('Format refusé. Choisissez JPG, PNG, WebP, MP4, WebM ou MOV.');if(imageTypes.includes(media.type)&&media.size>10*1024*1024)throw new Error('La photo doit faire 10 Mo maximum.');if(videoTypes.includes(media.type)&&media.size>50*1024*1024)throw new Error('La vidéo doit faire 50 Mo maximum.');const ext=(media.name.split('.').pop()||'file').toLowerCase().replace(/[^a-z0-9]/g,'');uploadedMediaPath=studentId+'/lessons/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;const {error:uploadError}=await tahaClient.storage.from('taha-student-documents').upload(uploadedMediaPath,media,{upsert:false,contentType:media.type});if(uploadError)throw uploadError;payload.lesson_media_path=uploadedMediaPath;payload.lesson_media_type=media.type;payload.lesson_media_name=media.name;payload.lesson_media_size=media.size;}const audio=fd.get('lesson_audio');let uploadedAudioPath=null;if(audio instanceof File&&audio.size){if(!audio.type.startsWith('audio/'))throw new Error('Le fichier vocal doit être un fichier audio.');if(audio.size>50*1024*1024)throw new Error('Le fichier audio doit faire 50 Mo maximum.');const audioExt=(audio.name.split('.').pop()||'webm').toLowerCase().replace(/[^a-z0-9]/g,'');uploadedAudioPath=studentId+'/lessons/audio-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+audioExt;const {error:audioUploadError}=await tahaClient.storage.from('taha-student-documents').upload(uploadedAudioPath,audio,{upsert:false,contentType:audio.type});if(audioUploadError){if(uploadedMediaPath)await tahaClient.storage.from('taha-student-documents').remove([uploadedMediaPath]);throw audioUploadError;}payload.lesson_audio_path=uploadedAudioPath;payload.lesson_audio_type=audio.type;payload.lesson_audio_name=audio.name;payload.lesson_audio_size=audio.size;}const oldRow=id?lessonHistory.find(x=>x.id===id):null;const previousMedia=oldRow?.lesson_media_path||null,previousAudio=oldRow?.lesson_audio_path||null;let savedLesson;if(id){const result=await tahaClient.from('student_lesson_records').update(payload).eq('id',id).eq('student_id',studentId).select('id').single();if(result.error){if(uploadedMediaPath)await tahaClient.storage.from('taha-student-documents').remove([uploadedMediaPath]);if(uploadedAudioPath)await tahaClient.storage.from('taha-student-documents').remove([uploadedAudioPath]);throw result.error;}savedLesson=result.data;}else{const result=await tahaClient.from('student_lesson_records').insert({...payload,student_id:studentId,created_by:currentTahaUser.id}).select('id').single();if(result.error){if(uploadedMediaPath)await tahaClient.storage.from('taha-student-documents').remove([uploadedMediaPath]);if(uploadedAudioPath)await tahaClient.storage.from('taha-student-documents').remove([uploadedAudioPath]);throw result.error;}savedLesson=result.data;}if(uploadedMediaPath&&previousMedia)await tahaClient.storage.from('taha-student-documents').remove([previousMedia]);if(uploadedAudioPath&&previousAudio)await tahaClient.storage.from('taha-student-documents').remove([previousAudio]);if(fd.get('auto_create_exercise')==='yes'){const subject=String(fd.get('subject')||'Leçon'),title=String(fd.get('lesson_title')||'Leçon').trim(),notes=String(fd.get('lesson_notes')||'').trim();const quran=/coran|qur.?an|mémorisation|récitation/i.test(subject+' '+title);const instructions=quran?'1. Relis et récite la partie étudiée : '+title+'.\n2. Révise les versets et mémorise le passage demandé.\n3. Envoie une récitation vocale ou présente-la au prochain cours.\n4. Note les mots difficiles et les règles de tajwīd à revoir.':'1. Relis attentivement la leçon : '+title+'.\n2. Écris un résumé avec les idées principales.\n3. Réponds à trois questions sur le contenu étudié.\n4. Prépare un exemple ou une application pratique.'+(notes?'\nContenu à réviser : '+notes.slice(0,1200):'');const due=new Date(String(fd.get('lesson_date')||new Date().toISOString().slice(0,10))+'T18:00:00');due.setDate(due.getDate()+2);const exercisePayload={student_id:studentId,title:'Exercice automatique — '+title,subject,lesson_title:title,instructions,exercise_type:quran?'memorization':'written',due_at:due.toISOString(),reminder_minutes:1440,max_score:100,status:'published',updated_at:new Date().toISOString(),source_lesson_id:savedLesson.id};const {data:existingExercise}=await tahaClient.from('student_exercise_assignments').select('id').eq('source_lesson_id',savedLesson.id).maybeSingle();const exerciseResult=existingExercise?.id?await tahaClient.from('student_exercise_assignments').update(exercisePayload).eq('id',existingExercise.id):await tahaClient.from('student_exercise_assignments').insert({...exercisePayload,created_by:currentTahaUser.id});if(exerciseResult.error)throw new Error('Leçon enregistrée, mais exercice automatique non créé : '+exerciseResult.error.message);}if(lessonForm)lessonForm.reset();clearRecordedAudio();if(lessonForm?.elements.lesson_record_id)lessonForm.elements.lesson_record_id.value='';if(lessonForm?.elements.lesson_date)lessonForm.elements.lesson_date.value=new Date().toISOString().slice(0,10);const submit=lessonForm?.querySelector('button[type="submit"]');if(submit)submit.textContent='Enregistrer cette leçon';const cancel=$('cancelLessonEdit');if(cancel)cancel.hidden=true;});
  const lessonForm=$('lessonRecordForm');
  let lessonRecorder=null,lessonRecorderStream=null,lessonRecorderChunks=[];const recorderStatus=$('lessonRecorderStatus'),recordStart=$('startLessonRecording'),recordStop=$('stopLessonRecording'),recordClear=$('clearLessonRecording'),recordPreview=$('lessonRecordingPreview'),audioFileInput=lessonForm?.elements.lesson_audio;const clearRecordedAudio=()=>{if(audioFileInput)audioFileInput.value='';if(recordPreview){recordPreview.pause();recordPreview.removeAttribute('src');recordPreview.hidden=true}if(recordClear)recordClear.disabled=true;if(recorderStatus)recorderStatus.textContent='Enregistrez une explication, une récitation ou la lecture du professeur.'};recordStart?.addEventListener('click',async()=>{try{if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined')throw new Error('Cet appareil ou ce navigateur ne permet pas l’enregistrement audio. Essayez Safari/Chrome à jour et autorisez le microphone.');lessonRecorderStream=await navigator.mediaDevices.getUserMedia({audio:true});const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].find(t=>MediaRecorder.isTypeSupported?.(t));lessonRecorder=new MediaRecorder(lessonRecorderStream,mime?{mimeType:mime}:undefined);lessonRecorderChunks=[];lessonRecorder.ondataavailable=e=>{if(e.data?.size)lessonRecorderChunks.push(e.data)};lessonRecorder.onerror=()=>{if(recorderStatus)recorderStatus.textContent='Erreur pendant l’enregistrement. Vérifiez l’autorisation du microphone et réessayez.';lessonRecorderStream?.getTracks().forEach(t=>t.stop());lessonRecorderStream=null;recordStart.disabled=false;if(recordStop)recordStop.disabled=true};lessonRecorder.onstop=()=>{const type=lessonRecorder.mimeType||'audio/webm',blob=new Blob(lessonRecorderChunks,{type});if(!blob.size){if(recorderStatus)recorderStatus.textContent='Aucun son n’a été capturé. Vérifiez le microphone puis recommencez.';lessonRecorderStream?.getTracks().forEach(t=>t.stop());lessonRecorderStream=null;return}const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm',file=new File([blob],'enregistrement-lecon-'+Date.now()+'.'+ext,{type});if(audioFileInput){const dt=new DataTransfer();dt.items.add(file);audioFileInput.files=dt.files}if(recordPreview){recordPreview.src=URL.createObjectURL(blob);recordPreview.hidden=false}if(recorderStatus)recorderStatus.textContent='Enregistrement prêt. Il sera sauvegardé avec la leçon.';if(recordClear)recordClear.disabled=false;lessonRecorderStream?.getTracks().forEach(t=>t.stop());lessonRecorderStream=null};lessonRecorder.start(1000);recordStart.disabled=true;if(recordStop)recordStop.disabled=false;if(recorderStatus)recorderStatus.textContent='Enregistrement en cours… Parlez près du microphone.'}catch(err){if(recorderStatus)recorderStatus.textContent='Microphone indisponible : '+(err?.message||'autorisez son accès.')}});recordStop?.addEventListener('click',()=>{if(lessonRecorder?.state==='recording'){lessonRecorder.stop();recordStart.disabled=false;recordStop.disabled=true}});recordClear?.addEventListener('click',clearRecordedAudio);
  const resetLessonEditor=()=>{lessonForm?.reset();clearRecordedAudio();if(lessonForm?.elements.lesson_record_id)lessonForm.elements.lesson_record_id.value='';if(lessonForm?.elements.lesson_date)lessonForm.elements.lesson_date.value=new Date().toISOString().slice(0,10);const submit=lessonForm?.querySelector('button[type="submit"]');if(submit)submit.textContent='Enregistrer cette leçon';const cancel=$('cancelLessonEdit');if(cancel)cancel.hidden=true};
  if(lessonForm?.elements.lesson_date)lessonForm.elements.lesson_date.value=new Date().toISOString().slice(0,10);
  $('cancelLessonEdit')?.addEventListener('click',resetLessonEditor);
  $('studentFolder').querySelectorAll('[data-student-lesson-edit]').forEach(button=>button.addEventListener('click',()=>{const row=lessonHistory.find(x=>x.id===button.dataset.studentLessonEdit);if(!row||!lessonForm)return;for(const key of ['lesson_record_id','lesson_date','lesson_title','subject','attendance_status','progress_percent','lesson_notes','teacher_notes']){const field=lessonForm.elements[key];if(field)field.value=key==='lesson_record_id'?row.id:(row[key]??'')}const submit=lessonForm.querySelector('button[type="submit"]');if(submit)submit.textContent='Enregistrer les modifications';const cancel=$('cancelLessonEdit');if(cancel)cancel.hidden=false;lessonForm.scrollIntoView({behavior:'smooth',block:'center'})}));
  $('studentFolder').querySelectorAll('[data-student-lesson-delete]').forEach(button=>button.addEventListener('click',async()=>{const row=lessonHistory.find(x=>x.id===button.dataset.studentLessonDelete);if(!row||!confirm('Supprimer uniquement cette leçon de ce dossier ?'))return;button.disabled=true;const {error}=await tahaClient.from('student_lesson_records').delete().eq('id',row.id).eq('student_id',studentId);if(error){button.disabled=false;alert('Suppression impossible : '+error.message);return}await loadStudentFolder(studentId,true,folderYear)}));
  bindForm('pausePeriodForm',async fd=>{const start=fd.get('start_date'),end=fd.get('end_date')||null;if(end&&end<start)throw new Error('La date de fin doit être après le début.');const {error}=await tahaClient.from('student_pause_periods').insert({student_id:studentId,start_date:start,end_date:end,reason:fd.get('reason')||'',status:'active',created_by:currentTahaUser.id});if(error)throw error});
  bindForm('noteForm',async fd=>{const audio=formAudioFile($('noteForm'));let audioPath=null;if(audio){audioPath=await uploadStudentVoice(studentId,'notes',audio)}const {error}=await tahaClient.from('student_notes').insert({student_id:studentId,title:fd.get('title'),body:fd.get('body'),audio_path:audioPath,audio_type:audio?.type||null,audio_name:audio?.name||null,audio_size:audio?.size||null,created_by:currentTahaUser.id});if(error){if(audioPath)await tahaClient.storage.from('taha-student-documents').remove([audioPath]);throw error}});
  bindForm('progressForm',async fd=>{const {error}=await tahaClient.from('student_progress').insert({student_id:studentId,subject:fd.get('subject'),surah_number:fd.get('surah_number')?Number(fd.get('surah_number')):null,surah_name:fd.get('surah_name')||null,ayah_start:fd.get('ayah_start')?Number(fd.get('ayah_start')):null,ayah_end:fd.get('ayah_end')?Number(fd.get('ayah_end')):null,lesson_title:fd.get('lesson_title')||null,progress_status:fd.get('progress_status'),teacher_note:fd.get('teacher_note')||null,updated_by:currentTahaUser.id});if(error)throw error});
  bindForm('paymentForm',async fd=>{const status=fd.get('status');const {error}=await tahaClient.from('payments').insert({student_id:studentId,amount:Number(fd.get('amount')),currency:'XOF',payment_month:fd.get('payment_month'),due_date:fd.get('due_date')||null,payment_method:fd.get('payment_method'),payment_category:fd.get('payment_category')||'monthly',provider:['Wave','Orange Money'].includes(fd.get('payment_method'))?fd.get('payment_method'):null,transaction_reference:fd.get('transaction_reference')||null,status,validated_at:status==='paid'?new Date().toISOString():null,created_by:currentTahaUser.id});if(error)throw error});
  bindForm('monthlyRecordForm',async fd=>{const month=fd.get('record_month');const recordMonth=month?month.slice(0,7)+'-01':null;const {error}=await tahaClient.from('student_monthly_records').upsert({student_id:studentId,record_month:recordMonth,subject:fd.get('subject')||null,lessons:fd.get('lessons')||'',exercises:fd.get('exercises')||'',assessment:fd.get('assessment')||'',score:fd.get('score')?Number(fd.get('score')):null,homework:fd.get('homework')||'',teacher_observation:fd.get('teacher_observation')||'',recorded_by:currentTahaUser.id,updated_at:new Date().toISOString()},{onConflict:'student_id,record_month'});if(error)throw error});
  $('studentFolder').querySelectorAll('[data-edit-month]').forEach(btn=>btn.addEventListener('click',()=>{const row=(monthlyRecords.data||[]).find(x=>String(x.record_month)===btn.dataset.editMonth);if(!row)return;const form=$('monthlyRecordForm');['record_month','subject','lessons','exercises','assessment','score','homework','teacher_observation'].forEach(k=>{const field=form.elements[k];if(!field)return;const value=k==='record_month'?String(row.record_month).slice(0,10):k==='teacher_observation'?row.teacher_observation:row[k];field.value=value??''});form.scrollIntoView({behavior:'smooth',block:'center'});}));
  bindForm('feeForm',async fd=>{const {error}=await tahaClient.from('students').update({monthly_fee:Number(fd.get('monthly_fee')),fee_due_day:Number(fd.get('fee_due_day')),fee_currency:'XOF'}).eq('id',studentId);if(error)throw error});
  const scheduleForm=$('scheduleForm');
  $('studentFolder').querySelectorAll('[data-edit-student-schedule]').forEach(btn=>btn.addEventListener('click',()=>{const row=(schedules.data||[]).find(x=>x.id===btn.dataset.editStudentSchedule);if(!row||!scheduleForm)return;['title','surah_name','ayah_start','ayah_end','class_date','lesson_day','start_at','end_at','meeting_url','reminder_minutes'].forEach(k=>{if(scheduleForm.elements[k])scheduleForm.elements[k].value=row[k]??''});scheduleForm.elements.schedule_id.value=row.id;scheduleForm.querySelector('b').textContent='Modifier l’emploi du temps';$('cancelScheduleEdit').hidden=false;scheduleForm.scrollIntoView({behavior:'smooth',block:'center'});}));
  $('studentFolder').querySelectorAll('[data-delete-student-schedule]').forEach(btn=>btn.addEventListener('click',async()=>{if(!confirm('Supprimer ce cours du planning de cet élève ?'))return;btn.disabled=true;const {error}=await tahaClient.from('student_schedules').delete().eq('id',btn.dataset.deleteStudentSchedule).eq('student_id',studentId);if(error){alert('Suppression impossible : '+error.message);btn.disabled=false;return}await loadStudentFolder(studentId,true,folderYear)}));
  $('cancelScheduleEdit')?.addEventListener('click',()=>{scheduleForm.reset();scheduleForm.elements.schedule_id.value='';scheduleForm.querySelector('b').textContent='Ajouter / modifier un cours à l’emploi du temps';$('cancelScheduleEdit').hidden=true});
  bindForm('scheduleForm',async fd=>{const id=String(fd.get('schedule_id')||'');const payload={student_id:studentId,title:String(fd.get('title')||'').trim(),class_date:fd.get('class_date')||null,surah_name:fd.get('surah_name')||null,ayah_start:fd.get('ayah_start')?Number(fd.get('ayah_start')):null,ayah_end:fd.get('ayah_end')?Number(fd.get('ayah_end')):null,lesson_day:fd.get('lesson_day'),start_at:fd.get('start_at'),end_at:fd.get('end_at')||null,meeting_url:fd.get('meeting_url')||null,reminder_minutes:Number(fd.get('reminder_minutes')||60)};const result=id?await tahaClient.from('student_schedules').update(payload).eq('id',id).eq('student_id',studentId):await tahaClient.from('student_schedules').insert({...payload,created_by:currentTahaUser.id});if(result.error)throw result.error});
  bindForm('documentForm',async fd=>{const file=fd.get('file');if(!(file instanceof File)||!file.size)throw new Error('Choisissez un fichier.');if(file.size>10*1024*1024)throw new Error('Le fichier dépasse la limite de 10 Mo.');const category=String(fd.get('category')||'administratif');if(!['pedagogique','administratif','evaluation','autre'].includes(category))throw new Error('Catégorie de document invalide.');const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_');const path=studentId+'/'+Date.now()+'-'+safeName;const {error:up}=await tahaClient.storage.from('taha-student-documents').upload(path,file,{upsert:false,contentType:file.type||undefined});if(up)throw up;const {error}=await tahaClient.from('student_documents').insert({student_id:studentId,title:file.name,file_path:path,file_type:file.type,category,description:String(fd.get('description')||'').trim()||null,uploaded_by:currentTahaUser.id});if(error){await tahaClient.storage.from('taha-student-documents').remove([path]);throw error}});
 }

 const assignmentForm=$('exerciseAssignmentForm');
 if(adminView&&assignmentForm){
  assignmentForm.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(assignmentForm),id=String(fd.get('assignment_id')||''),status=$('exerciseAssignmentStatus'),button=assignmentForm.querySelector('button[type="submit"]');button.disabled=true;status.textContent='Enregistrement…';
   const payload={student_id:studentId,title:String(fd.get('title')||'').trim(),subject:fd.get('subject')||null,lesson_title:fd.get('lesson_title')||null,instructions:String(fd.get('instructions')||'').trim(),exercise_type:fd.get('exercise_type')||'written',due_at:fd.get('due_at')?new Date(fd.get('due_at')).toISOString():null,reminder_minutes:Number(fd.get('reminder_minutes')||0),max_score:Number(fd.get('max_score')||100),status:'published',updated_at:new Date().toISOString()};
   const result=id?await tahaClient.from('student_exercise_assignments').update(payload).eq('id',id).eq('student_id',studentId):await tahaClient.from('student_exercise_assignments').insert({...payload,created_by:currentTahaUser.id});
   if(result.error){status.textContent='Erreur : '+result.error.message;button.disabled=false;return}await loadStudentFolder(studentId,true,folderYear);
  });
  $('cancelExerciseEdit')?.addEventListener('click',()=>{assignmentForm.reset();assignmentForm.elements.assignment_id.value='';$('cancelExerciseEdit').hidden=true;$('exerciseAssignmentStatus').textContent='Nouvel exercice.'});
  $('studentFolder').querySelectorAll('[data-edit-exercise]').forEach(btn=>btn.addEventListener('click',()=>{const a=assignedExercises.find(x=>x.id===btn.dataset.editExercise);if(!a)return;for(const key of ['assignment_id','title','subject','lesson_title','instructions','exercise_type','reminder_minutes','max_score'])assignmentForm.elements[key].value=key==='assignment_id'?a.id:(a[key]??'');assignmentForm.elements.due_at.value=a.due_at?new Date(a.due_at).toISOString().slice(0,16):'';$('cancelExerciseEdit').hidden=false;assignmentForm.scrollIntoView({behavior:'smooth',block:'center'})}));
  $('studentFolder').querySelectorAll('[data-delete-exercise]').forEach(btn=>btn.addEventListener('click',async()=>{if(!confirm('Supprimer cet exercice et sa réponse associée ?'))return;btn.disabled=true;const {error}=await tahaClient.from('student_exercise_assignments').delete().eq('id',btn.dataset.deleteExercise).eq('student_id',studentId);if(error){btn.disabled=false;alert('Suppression impossible : '+error.message);return}await loadStudentFolder(studentId,true,folderYear)}));
  $('studentFolder').querySelectorAll('[data-review-exercise]').forEach(form=>form.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(form),score=Number(fd.get('score')),max=Number(form.dataset.maxScore);if(!Number.isFinite(score)||score<0||score>max){alert('La note doit être comprise entre 0 et '+max+'.');return}const button=form.querySelector('button[type="submit"]');button.disabled=true;const {error}=await tahaClient.from('student_exercise_submissions').update({score,feedback:fd.get('feedback')||null,status:'reviewed',reviewed_by:currentTahaUser.id,reviewed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq('id',form.dataset.reviewExercise);if(error){button.disabled=false;alert('Correction non enregistrée : '+error.message);return}await loadStudentFolder(studentId,true,folderYear)}));
 }
 if(!adminView){
  $('studentFolder').querySelectorAll('[data-submit-exercise]').forEach(form=>form.addEventListener('submit',async ev=>{ev.preventDefault();const answer=new FormData(form).get('answer')?.toString().trim();const audio=formAudioFile(form);if(!answer&&!audio)return;const button=form.querySelector('button[type="submit"]'),status=form.querySelector('.exercise-submit-status');button.disabled=true;if(status)status.textContent='Envoi…';let audioPath=null;try{if(audio)audioPath=await uploadStudentVoice(studentId,'exercises',audio);const {error}=await tahaClient.from('student_exercise_submissions').upsert({assignment_id:form.dataset.submitExercise,student_id:studentId,answer:answer||'',audio_path:audioPath,audio_type:audio?.type||null,audio_name:audio?.name||null,audio_size:audio?.size||null,submitted_at:new Date().toISOString(),status:'submitted',updated_at:new Date().toISOString()},{onConflict:'assignment_id,student_id'});if(error){if(audioPath)await tahaClient.storage.from('taha-student-documents').remove([audioPath]);throw error}if(status)status.textContent='Réponse envoyée au professeur.';await loadStudentFolder(studentId,false,folderYear)}catch(error){if(status)status.textContent='Erreur : '+error.message;button.disabled=false}}));
 }

 
 $('studentFolder').querySelector('#backStudentList')?.addEventListener('click',()=>{const folder=$('studentFolder');if(folder)folder.hidden=true;$('studentDirectory')?.scrollIntoView({behavior:'smooth',block:'start'});loadStudentDirectory()});
 $('studentFolder').querySelector('#enableClassReminders')?.addEventListener('click',async()=>{localStorage.setItem('tahaStudentReminders_'+studentId,'yes');await activateTahaNotifications(schedules.data||[],[{id:studentId,full_name:s.full_name}],$('reminderStatus'))});
 if(!adminView&&localStorage.getItem('tahaStudentReminders_'+studentId)==='yes'&&typeof Notification!=='undefined'&&Notification.permission==='granted')scheduleTahaCourseAlerts(schedules.data||[],[{id:studentId,full_name:s.full_name}]);
 if(adminView)$('studentFolder')?.scrollIntoView({behavior:'smooth',block:'start'});
}
function renderTahaDocumentList(rows,adminView){
 const labels={pedagogique:'Documents pédagogiques',administratif:'Documents administratifs',evaluation:'Évaluations et devoirs',autre:'Autres documents'};
 if(!rows?.length)return '<p class="empty-state">Aucun document enregistré pour le moment.</p>';
 return ['pedagogique','administratif','evaluation','autre'].map(category=>{const items=rows.filter(x=>(x.category||'administratif')===category);if(!items.length)return '';return '<section class="taha-document-group"><h5>'+labels[category]+' ('+items.length+')</h5>'+items.map(x=>'<div class="taha-document-row"><div><a href="#" data-docpath="'+escapeTaha(x.file_path)+'">📄 '+escapeTaha(x.title)+'</a><small>'+escapeTaha(x.description||x.file_type||'Document')+' · '+escapeTaha(new Date(x.created_at).toLocaleDateString('fr-FR'))+'</small></div>'+(adminView?'<button type="button" class="text-btn" data-doc-delete="'+escapeTaha(x.id)+'">Supprimer</button>':'')+'</div>').join('')+'</section>'}).join('')||'<p class="empty-state">Aucun document enregistré.</p>';
}
function listTaha(rows,fn){return rows?.length?'<ul>'+rows.map(x=>'<li>'+escapeTaha(fn(x))+'</li>').join('')+'</ul>':'<p class="empty-state">Aucune information enregistrée pour le moment.</p>'}
$('publicStudentRegistrationForm')?.addEventListener('submit',async e=>{
 e.preventDefault();
 const form=e.currentTarget,btn=form.querySelector('button[type="submit"]'),status=$('publicRegistrationStatus');
 const fd=new FormData(form),raw=Object.fromEntries(fd.entries());
 const digits=String(raw.student_phone||'').replace(/[^0-9]/g,'');
 if(digits.length<8||digits.length>15){status.textContent='Vérifiez le numéro de téléphone saisi.';return}
 btn.disabled=true;status.textContent='Envoi sécurisé de votre demande…';
 try{
  await tahaClientReady;initializeTahaClient();
  if(!tahaClient)throw new Error('Service momentanément indisponible. Réessayez plus tard.');
  const payload={full_name:String(raw.full_name||'').trim(),date_of_birth:raw.date_of_birth||null,age:raw.age?Number(raw.age):null,class_level:String(raw.class_level||'').trim()||null,student_phone:String(raw.student_phone||'').trim(),contact_email:String(raw.contact_email||'').trim()||null,guardian_name:String(raw.guardian_name||'').trim()||null,guardian_phone:String(raw.guardian_phone||'').trim()||null,address:String(raw.address||'').trim()||null,city:String(raw.city||'').trim()||null,region:String(raw.region||'').trim()||null,country:String(raw.country||'Sénégal').trim(),emergency_contact_name:String(raw.emergency_contact_name||'').trim()||null,emergency_contact_phone:String(raw.emergency_contact_phone||'').trim()||null,preferred_language:raw.preferred_language||'fr',requested_program:String(raw.requested_program||'').trim()||null,notes:String(raw.notes||'').trim()||null,privacy_consent:fd.get('privacy_consent')==='on',status:'pending'};
  const {error}=await tahaClient.from('student_registration_requests').insert(payload);
  if(error)throw error;
  form.reset();form.querySelector('[name="country"]').value='Sénégal';
  status.textContent='Votre demande a bien été envoyée. Elle est en attente de vérification par TAHA ACADEMY. L’administration vous contactera.';
 }catch(err){status.textContent='Envoi impossible : '+(err?.message||'réessayez plus tard.')}
 finally{btn.disabled=false}
});
$('studentForm')?.addEventListener('submit',async e=>{
 e.preventDefault();
 const f=new FormData(e.currentTarget),raw=Object.fromEntries(f.entries());
 const firstName=String(raw.first_name||'').trim(),lastName=String(raw.last_name||'').trim(),photo=raw.student_photo instanceof File&&raw.student_photo.size?raw.student_photo:null;
 if(photo&&(!['image/jpeg','image/png','image/webp'].includes(photo.type)||photo.size>5*1024*1024)){ $('studentCreateMessage').textContent='Photo refusée : choisissez JPG, PNG ou WebP, maximum 5 Mo.';return; }
 const payload={first_name:firstName,last_name:lastName,full_name:[firstName,lastName].filter(Boolean).join(' '),contact_email:String(raw.email||'').trim()||null,student_phone:String(raw.student_phone||'').replace(/[^0-9]/g,''),age:raw.age?Number(raw.age):null,address:String(raw.address||'').trim()||null,city:String(raw.city||'').trim()||null,region:String(raw.region||'').trim()||null,country:String(raw.country||'Sénégal').trim(),emergency_contact_name:String(raw.emergency_contact_name||'').trim()||null,emergency_contact_phone:String(raw.emergency_contact_phone||'').replace(/[^0-9]/g,'')||null,registration_fee:raw.registration_fee?Number(raw.registration_fee):0,guardian_phone:String(raw.guardian_phone||'').replace(/[^0-9]/g,''),guardian_name:String(raw.guardian_name||'').trim()||null,start_date:raw.start_date||null,preferred_language:raw.preferred_language||'fr'};
 const out=$('studentCreateMessage'),btn=e.currentTarget.querySelector('button[type="submit"]');
 btn.disabled=true;out.textContent='Création du dossier et du compte sécurisé…';
 try{
  const {data,error}=await tahaClient.functions.invoke('create-student-account',{body:payload});
  if(error)throw error;
  if(!data?.success)throw new Error(data?.error||'La création du compte a échoué.');
  const supplementary={monthly_fee:Number(raw.monthly_fee||0),fee_due_day:Number(raw.fee_due_day||5),class_level:String(raw.class_level||'').trim()||null,date_of_birth:raw.date_of_birth||null,notes:String(raw.notes||'').trim()||null};
  const {error:extraError}=await tahaClient.from('students').update(supplementary).eq('id',data.student_id);
  if(extraError)throw new Error('Le compte est créé, mais les détails complémentaires doivent être enregistrés : '+extraError.message);
  let photoMessage='';
  if(photo){
   const ext=photo.type==='image/png'?'png':photo.type==='image/webp'?'webp':'jpg',photoPath=data.student_id+'/profile.'+ext;
   const {error:uploadError}=await tahaClient.storage.from('student-photos').upload(photoPath,photo,{upsert:true,contentType:photo.type});
   if(uploadError)photoMessage=' La fiche est créée, mais la photo n’a pas pu être téléversée : '+uploadError.message;
   else{const {error:photoSaveError}=await tahaClient.from('students').update({photo_path:photoPath}).eq('id',data.student_id);if(photoSaveError)photoMessage=' Photo envoyée, mais son association à la fiche a échoué.';}
  }
  const requestId=String(raw.source_request_id||'').trim();
  if(requestId){
   const {error:requestError}=await tahaClient.from('student_registration_requests').update({status:'converted',reviewed_at:new Date().toISOString(),reviewed_by:currentTahaUser.id,converted_student_id:data.student_id}).eq('id',requestId);
   if(requestError)photoMessage+=' La demande initiale reste à rapprocher manuellement : '+requestError.message;
   else await loadRegistrationRequests();
  }
  const link=window.location.origin+'/?student='+encodeURIComponent(data.student_id)+'#espace-eleves';
  const message='Bienvenue dans TAHA ACADEMY, '+data.full_name+' !\n\nLien : '+link+'\nAdresse de connexion : '+data.login_email+'\nCode élève : '+data.student_code+'\nMot de passe provisoire : '+data.temporary_password+'\n\nConnectez-vous puis conservez vos identifiants en sécurité.';
  const phone=payload.guardian_phone;
  out.innerHTML='<div class="credential-result"><h4>Compte élève créé avec succès</h4><p>Fiche individuelle créée et liée au dossier élève.'+escapeTaha(photoMessage)+'</p><p><b>Nom :</b> '+escapeTaha(data.full_name)+'</p><p><b>Adresse de connexion :</b> <code>'+escapeTaha(data.login_email)+'</code></p><p><b>Code élève :</b> <code>'+escapeTaha(data.student_code)+'</code></p><p><b>Mot de passe provisoire :</b> <code>'+escapeTaha(data.temporary_password)+'</code></p><p class="credential-warning">Copiez et transmettez le mot de passe maintenant : il ne sera plus affiché après avoir quitté cet écran.</p><div class="credential-actions"><button type="button" class="secondary-btn" id="copyStudentCredentials">Copier les identifiants</button>'+(phone?'<a class="primary-btn" id="sendStudentCredentials" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+phone+'?text='+encodeURIComponent(message)+'">Envoyer par WhatsApp</a>':'')+'</div></div>';
  $('copyStudentCredentials')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(message);$('copyStudentCredentials').textContent='Identifiants copiés';}catch(_){$('copyStudentCredentials').textContent='Copie indisponible';}});
  e.currentTarget.reset();const photoPreview=$('studentPhotoPreview');if(photoPreview)photoPreview.textContent='👤';await loadStudentDirectory();
 }catch(err){out.textContent='Erreur : '+(err?.message||'Impossible de créer le compte.');}
 btn.disabled=false;
});
$('studentPhotoInput')?.addEventListener('change',e=>{const file=e.target.files?.[0],preview=$('studentPhotoPreview');if(!preview)return;if(!file){preview.textContent='👤';return}if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){e.target.value='';preview.textContent='👤';$('studentCreateMessage').textContent='Photo invalide : JPG, PNG ou WebP, maximum 5 Mo.';return}const reader=new FileReader();reader.onload=()=>preview.innerHTML='<img src="'+reader.result+'" alt="Aperçu de la photo">';reader.readAsDataURL(file)});
 $('editStudentPhotoInput')?.addEventListener('change',e=>{const file=e.target.files?.[0],preview=$('editStudentPhotoPreview');if(!preview||!file)return;if(file.size>5*1024*1024||!['image/jpeg','image/png','image/webp'].includes(file.type)){e.target.value='';$('studentEditStatus').textContent='Photo invalide : JPG, PNG ou WebP, maximum 5 Mo.';return}const reader=new FileReader();reader.onload=()=>preview.innerHTML='<img src="'+reader.result+'" alt="Aperçu de la photo">';reader.readAsDataURL(file)});
 $('studentForm')?.elements?.namedItem('first_name')?.addEventListener('input',syncStudentFullName);
 $('studentForm')?.elements?.namedItem('last_name')?.addEventListener('input',syncStudentFullName);
 function syncStudentFullName(){const form=$('studentForm');if(form?.elements.full_name_display)form.elements.full_name_display.value=[form.elements.first_name.value,form.elements.last_name.value].filter(Boolean).join(' ')}
 initializeTahaClient();
loadTahaSession();

const lessonTranslations = {
fr:[
["Les piliers de l’islam","L’islam repose sur cinq piliers fondamentaux.",["L’attestation de foi.","Accomplir les cinq prières obligatoires.","Donner la zakāt lorsque ses conditions sont réunies.","Jeûner le mois de Ramadan.","Accomplir le ḥajj si l’on en a la capacité."],"Apprenez les cinq piliers et leur sens."],
["Les ablutions (wuḍūʾ)","Le wuḍūʾ est une purification nécessaire pour la prière.",["Avoir l’intention dans le cœur.","Laver les mains.","Rincer la bouche et le nez.","Laver le visage.","Laver les bras jusqu’aux coudes.","Essuyer la tête.","Laver les pieds jusqu’aux chevilles."],"Les obligations et les sunnas sont détaillées selon le fiqh mālikite."],
["Comment accomplir la prière","La prière comporte des conditions, des piliers et des actes recommandés.",["Se purifier et vérifier l’entrée de l’heure.","Se tourner vers la qibla et couvrir la nudité rituelle.","Formuler l’intention dans le cœur.","Prononcer le takbīr d’entrée.","Réciter, s’incliner et se redresser.","Se prosterner et accomplir les unités de prière.","Terminer par le salām selon les règles apprises."],"Les détails sont enseignés selon l’école mālikite."],
["Les cinq prières quotidiennes","Cinq prières obligatoires chaque jour et nuit.",["Ṣubḥ : deux rakʿāt.","Ẓuhr : quatre rakʿāt.","ʿAṣr : quatre rakʿāt.","Maghrib : trois rakʿāt.","ʿIshāʾ : quatre rakʿāt."],"Les horaires changent selon la date et la ville."],
["Les grandes ablutions (ghusl)","Le ghusl est le lavage rituel complet dans des situations précises.",["Avoir l’intention de se purifier.","Faire parvenir l’eau à tout le corps.","Ne laisser aucune partie du corps sèche.","Apprendre les causes et modalités du ghusl."],"Étudiez les règles détaillées avec un enseignant."],
["Le jeûne du Ramadan","Le jeûne de Ramadan est une adoration obligatoire sous certaines conditions.",["Avoir l’intention du jeûne selon les règles.","S’abstenir des actes qui rompent le jeûne de l’aube au coucher du soleil.","Préserver sa langue et son comportement.","Rompre le jeûne après le coucher du soleil."],"Les dispenses et les actes qui invalident le jeûne sont étudiés séparément."],
["La zakāt","La zakāt est une obligation financière lorsque ses conditions sont réunies.",["Identifier les biens concernés.","Vérifier le niṣāb et les conditions requises.","Calculer le montant selon le type de bien.","Donner la zakāt aux bénéficiaires autorisés."],"Le calcul dépend des biens et de leurs règles."],
["Le pèlerinage (ḥajj)","Le ḥajj est un pilier pour celui qui en a la capacité.",["Apprendre les conditions et les rites.","Entrer en état d’iḥrām au lieu prescrit.","Accomplir les rites à leurs temps.","Respecter les règles de l’iḥrām."],"Le ḥajj comporte des piliers, obligations et sunnas."],
["La prière funéraire","La prière funéraire est accomplie pour le musulman décédé.",["Se tenir debout si l’on en a la capacité.","Formuler l’intention.","Prononcer les takbīr enseignés.","Faire des invocations pour le défunt.","Terminer selon la pratique enseignée."],"Les formulations sont étudiées dans le cours de fiqh."]
],
ar:[
["أركان الإسلام","يقوم الإسلام على خمسة أركان عظيمة.",["شهادة أن لا إله إلا الله وأن محمدا رسول الله ﷺ.","إقامة الصلوات الخمس.","إيتاء الزكاة عند تحقق شروطها.","صوم شهر رمضان.","حج بيت الله لمن استطاع إليه سبيلا."],"تعلّم الأركان الخمسة وافهم معانيها."],
["الوضوء","الوضوء طهارة يحتاج إليها المسلم للصلاة.",["النية بالقلب.","غسل الكفين.","المضمضة والاستنشاق.","غسل الوجه.","غسل اليدين إلى المرفقين.","مسح الرأس.","غسل الرجلين إلى الكعبين."],"تُدرس فرائض الوضوء وسننه على المذهب المالكي."],
["كيفية الصلاة","للصلاة شروط وفرائض وسنن.",["الطهارة ودخول الوقت.","استقبال القبلة وستر العورة.","النية بالقلب.","تكبيرة الإحرام.","القراءة والركوع والاعتدال.","السجود وإتمام الركعات.","السلام على الصفة المتعلمة."],"تُشرح التفاصيل وفق المذهب المالكي."],
["الصلوات الخمس","تجب خمس صلوات في اليوم والليلة.",["الصبح: ركعتان.","الظهر: أربع ركعات.","العصر: أربع ركعات.","المغرب: ثلاث ركعات.","العشاء: أربع ركعات."],"تختلف المواقيت باختلاف التاريخ والبلد."],
["الغسل","الغسل تعميم البدن بالماء في أحوال مخصوصة.",["النية لرفع الحدث الأكبر.","إيصال الماء إلى جميع البدن.","عدم ترك موضع من البدن بلا ماء.","تعلم أسباب الغسل وصفته."],"تُدرس أحكام الغسل بالتفصيل مع المعلم."],
["صيام رمضان","صيام رمضان عبادة واجبة على من توفرت فيه الشروط.",["النية وفق الأحكام.","الإمساك عن المفطرات من الفجر إلى غروب الشمس.","حفظ اللسان والجوارح.","الإفطار بعد غروب الشمس."],"تُدرس الأعذار ومفسدات الصوم في درس مستقل."],["الزكاة","الزكاة حق واجب في أموال مخصوصة عند تحقق الشروط.",["معرفة الأموال التي تجب فيها الزكاة.","التحقق من النصاب والشروط.","حساب المقدار بحسب نوع المال.","إعطاؤها لمستحقيها."],"يختلف الحساب باختلاف نوع المال وأحكامه."],
["الحج","الحج ركن على من استطاع إليه سبيلا.",["تعلم الشروط والمناسك.","الإحرام من الميقات المحدد.","أداء المناسك في أوقاتها.","اجتناب محظورات الإحرام."],"للحج أركان وواجبات وسنن."],
["صلاة الجنازة","صلاة الجنازة دعاء للميت المسلم.",["القيام مع القدرة.","نية الصلاة على الميت.","التكبيرات على الصفة المتعلمة.","الدعاء للميت.","السلام وفق الصفة المقررة."],"تُدرس صفتها وألفاظها في درس الفقه."]
],
wo:[
["Juru islam","Islam am na juróom benn yu mag.",["Seede ne amul Yàlla ju dul Allaah te Muhammad ﷺ mooy Yonnentam.","Julli juróom julli yi.","Joxe asaka bu sart yi amee.","Woor weeru koor.","Dem Haj bu nit manee ko."],"Jàngal juróom benn yi ak li ñu tekki."],
["Sang bu ndaw (Wudu)","Wudu mooy setal bu ñuy soxla ngir julli.",["Am dogal ci xol.","Raxas loxo yi.","Tàq xeeñ ak biir gémmiñ.","Raxas kanam.","Raxas loxo ba ci loket yi.","Màndu kaw bopp.","Raxas tànk ba ci toftal yi."],"Jàngal farata yi ak sunna yi ci fiqh Maliki."],
["Naka lañuy julli","Julli am na sart, farata ak sunna.",["Setal sa bopp te waxtu julli jot.","Jublu ci Qibla te nëbb awra.","Dogal ci xol.","Tambali ak takbiiru ihram.","Jàng Al-Fatiha, ruku te taxawaat.","Sujjoot te def rakka yi.","Jeexal ak salaam ni ñu la jàngale."],"Jàngal njàng mi ci tariixa Maliki."],
["Juróom julli yi","Am na juróom julli yu farata bés bu nekk.",["Suba: ñaari rakka.","Tisbaar: ñeenti rakka.","Takusaan: ñeenti rakka.","Timis: ñetti rakka.","Guée: ñeenti rakka."],"Waxtu julli yi soppeeku nañu ci bés ak dëkk."],
["Ghusl (sang bu mat)","Ghusl mooy raxas yaram wépp ci xaalis yu ñu xam.",["Dogal ci xol ngir setal.","Màndal ndox mu jot yaram wépp.","Bul bàyyi benn barab mu wow.","Jàng lu tax ñu war a def ghusl."],"Jàngal sart yi ak tariixa bi ak kilifa."],
["Woor weeru koor","Woor weeru koor mooy jaamu bu farata ci nit ku am sart yi.",["Dogal woor bi ni sart yi dëkk.","Bàyyi lekk, naan ak li yàq woor dale suba ba jant so.","Aar sa làmmiñ ak sa jëf.","Tay koor bi bu jant so."],"Jàngal ki am ndigal, ak li yàq woor."],
["Asaka","Asaka mooy xaalis bu farata bu sart yi amee.",["Xam alal yi asaka war.","Seet niṣab ak sart yi.","Xayma xaalis bi ni alal bi deme.","Jox ko ñi ko yelloo."],"Xayma asaka dafay soppeeku ci alal bi."],
["Hajj","Hajj mooy benn ci juróom yi, ci ku man a dem.",["Jàng sart yi ak manaasik yi.","Duggu ci ihram ci mikat bi.","Def manaasik yi ci waxtu yi.","Aar sa bopp ci tere yi ci ihram."],"Hajj am na farata, wajib ak sunna."],
["Julli janaza","Julli janaza mooy ñaanal musulmaan mi dee.",["Taxaw bu fekkee dangay man.","Dogal ne dangay julli janaza.","Def takbiir yi ni ñu la jàngale.","Ñaanal ki dee.","Jeexal ni tariixa bi waxe."],"Jàngal ñaan yi ak tariixa bi ci darsu fiqh."]
]
};
function renderLessonInLanguage(){
 const lang=$('lessonLanguage')?.value||'fr', row=lessonTranslations[lang]?.[activeLesson]||lessonTranslations.fr[activeLesson]||[lessons[activeLesson].title,lessons[activeLesson].intro,lessons[activeLesson].steps,lessons[activeLesson].note];
 $('lessonTitle').textContent=row[0];$('lessonIntro').textContent=row[1];
 $('lessonSteps').innerHTML=row[2].map(x=>'<li>'+x+'</li>').join('');$('lessonNote').textContent=row[3];
 $('lessonTitle').dir=lang==='ar'?'rtl':'ltr';$('lessonIntro').dir=lang==='ar'?'rtl':'ltr';$('lessonSteps').dir=lang==='ar'?'rtl':'ltr';$('lessonNote').dir=lang==='ar'?'rtl':'ltr';
}
$('lessonLanguage')?.addEventListener('change',renderLessonInLanguage);
const oldSelectLesson=selectLesson;
selectLesson=function(i){oldSelectLesson(i);renderLessonInLanguage()};
const arabicLetterNames=['أَلِف','بَاء','تَاء','ثَاء','جِيم','حَاء','خَاء','دَال','ذَال','رَاء','زَاي','سِين','شِين','صَاد','ضَاد','طَاء','ظَاء','عَيْن','غَيْن','فَاء','قَاف','كَاف','لَام','مِيم','نُون','هَاء','وَاو','يَاء'];
const wolofLetterNames=['Alif','Baa','Taa','Saa','Jiim','Haa','Khaa','Daal','Dhaal','Raa','Zaay','Siin','Shiin','Saad','Daad','Taa','Zaa','Ayn','Ghayn','Faa','Qaaf','Kaaf','Laam','Miim','Nuun','Haa','Waaw','Yaa'];
const oldSelectLetter=selectLetter;
selectLetter=function(i){oldSelectLetter(i);$('letterHint').textContent='العربية: '+arabicLetterNames[i]+' · Français : '+letters[i][1]+' · Wolof : '+wolofLetterNames[i]+'. Écoutez, regardez les formes et répétez.'};
speak=function(text){if(!('speechSynthesis'in window)){alert('La lecture vocale n’est pas disponible sur cet appareil.');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.72;const v=speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith('ar'));if(v)u.voice=v;speechSynthesis.speak(u)};

selectLesson(activeLesson);selectLetter(activeLetter);

function nextTahaClass(day,time,minutes=15,classDate=null){
 if(!day||!time)return null;
 const days=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 const key=String(day).toLocaleLowerCase('fr').trim();
 const targetDay=days.indexOf(key);
 const [hh,mm]=String(time).split(':').map(Number);
 if(!Number.isFinite(hh)||!Number.isFinite(mm))return null;
 const now=new Date();
 let target;
 if(classDate){target=new Date(classDate+'T'+String(time)+':00');if(Number.isNaN(target.getTime()))return null}
 else{if(targetDay<0)return null;target=new Date(now);let delta=(targetDay-now.getDay()+7)%7;target.setDate(now.getDate()+delta);target.setHours(hh,mm,0,0);if(target<=now)target.setDate(target.getDate()+7)}
 if(target<=now)return null;
 return target.getTime();
}


/* Progressive Arabic lessons, shared lecture hall and timetable */
(function(){
  const voiceList=()=>('speechSynthesis'in window)?speechSynthesis.getVoices():[];
  window.tahaSpeakArabic=function(text){
    if(!('speechSynthesis'in window)){alert('La lecture audio arabe n’est pas disponible sur cet appareil.');return}
    speechSynthesis.cancel();
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang='ar';
    utterance.rate=.88;
    utterance.pitch=1;
    const voice=voiceList().find(v=>/^ar([_-]|$)/i.test(v.lang));
    if(voice)utterance.voice=voice;
    speechSynthesis.speak(utterance);
  };
  const oldSelect=selectLetter;
  selectLetter=function(i){
    oldSelect(i);
    const l=letters[i], name=arabicLetterNames[i];
    const sample=l[0]==='ا'?'أَ إِ أُ':l[0]+'َ '+l[0]+'ِ '+l[0]+'ُ';
    let panel=document.getElementById('letterPractice');
    if(!panel){panel=document.createElement('div');panel.id='letterPractice';panel.className='letter-practice';document.querySelector('.letter-detail').appendChild(panel)}
    const soundTokens=l[0]==='ا'?['أَ','إِ','أُ']:[l[0]+'َ',l[0]+'ِ',l[0]+'ُ'];panel.innerHTML='<div class="practice-step"><span>ÉTAPE 1</span><b>Écoutez le nom de la lettre</b><strong lang="ar" dir="rtl">'+name+'</strong><button class="secondary-btn" id="letterNameAudio">🔊 Écouter le nom</button></div><div class="practice-step"><span>ÉTAPE 2</span><b>Choisissez une voyelle : une pression = un seul son</b><div class="letter-single-sounds" lang="ar" dir="rtl">'+soundTokens.map((t,i)=>'<button type="button" data-letter-sound="'+t+'">'+t+'</button>').join('')+'</div></div><p>Appuyez sur chaque forme séparément. La suivante ne sera pas lue automatiquement.</p>';
    document.getElementById('letterNameAudio').onclick=()=>tahaSpeakArabic(name);
    panel.querySelectorAll('[data-letter-sound]').forEach(b=>b.addEventListener('click',()=>{if('speechSynthesis'in window)speechSynthesis.cancel();tahaSpeakArabic(b.dataset.letterSound)}));
    const main=$('speakLetter');if(main)main.onclick=()=>tahaSpeakArabic(name);
  };
  const baseTajweedRender=renderTajweed;
  renderTajweed=function(){
    baseTajweedRender();
    const x=tajweedLessons[activeTajweed];
    const detail=$('tajweedDetail');
    if(!detail)return;
    const examples=x.sample.split(' · ').join('   ');
    detail.insertAdjacentHTML('beforeend','<div class="tajweed-step-box"><div><span>LEÇON '+(activeTajweed+1)+' / '+tajweedLessons.length+'</span><h4>Étudiez dans cet ordre</h4></div><ol><li>Regardez le signe ou la règle.</li><li>Lisez lentement l’exemple arabe.</li><li>Écoutez puis répétez plusieurs fois.</li><li>Répondez au petit exercice avant de continuer.</li></ol><div class="easy-example" dir="rtl" lang="ar">'+examples+'</div><button class="secondary-btn" id="tajweedRepeatAudio">🔊 Réécouter lentement</button><div class="tajweed-sequence"><button class="secondary-btn" id="tajweedPrevious" '+(activeTajweed===0?'disabled':'')+'>← Leçon précédente</button><span>Leçon '+(activeTajweed+1)+' sur '+tajweedLessons.length+'</span><button class="primary-btn" id="tajweedNext">'+(activeTajweed===tajweedLessons.length-1?'Recommencer':'Leçon suivante →')+'</button></div></div>');
    $('tajweedRepeatAudio').onclick=()=>tahaSpeakArabic(x.say);
    $('tajweedPrevious').onclick=()=>{activeTajweed=Math.max(0,activeTajweed-1);renderTajweed()};
    $('tajweedNext').onclick=()=>{activeTajweed=(activeTajweed+1)%tajweedLessons.length;renderTajweed()};
  };
  if($('refreshPublicSchedule'))$('refreshPublicSchedule').addEventListener('click',loadPublicSchedule);
  async function loadPublicSchedule(){
    const box=$('publicSchedule');if(!box)return;
    if(!tahaClient||!currentTahaUser){box.innerHTML='<p>Connectez-vous pour consulter les horaires accessibles à votre compte.</p>';return}
    box.innerHTML='<p>Chargement du planning…</p>';
    const {data,error}=await tahaClient.from('schedules').select('title,class_name,subject,lesson_day,start_time,end_time,notes,meeting_url,meeting_provider').order('lesson_day',{ascending:true}).order('start_time',{ascending:true});
    if(error){box.innerHTML='<p>Le planning n’est pas accessible pour le moment. Vérifiez les autorisations de votre compte.</p>';return}
    if(!data?.length){box.innerHTML='<p>Aucun cours collectif n’a encore été publié dans le planning.</p>';return}
    box.innerHTML=data.map(s=>'<article class="public-schedule-card"><span>'+escapeTahaText(s.lesson_day||'Jour à préciser')+'</span><h3>'+escapeTahaText(s.title)+'</h3><b>'+escapeTahaText(s.class_name||s.subject||'Cours collectif')+'</b><p>'+(s.start_time||'')+(s.end_time?' – '+s.end_time:'')+'</p>'+(s.notes?'<small>'+escapeTahaText(s.notes)+'</small>':'')+(s.meeting_url?'<p><a class="primary-btn" href="'+escapeTahaText(s.meeting_url)+'" target="_blank" rel="noreferrer">Rejoindre le cours en direct</a></p>':'<p class="meet-missing">Lien Google Meet non encore ajouté par le professeur.</p>')+'</article>').join('');
  }
  function escapeTahaText(value){return String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  const oldSessionLoader=loadTahaSession;
  loadTahaSession=async function(){await oldSessionLoader();await loadPublicSchedule()};
  loadPublicSchedule();
})();


/* Grand groupe: invitation, admin enrollment and safe student roster */
(function(){
 const groupUrl=window.location.origin+'/#grand-groupe';
 const share=$('shareGroupWhatsApp');if(share)share.href='https://wa.me/?text='+encodeURIComponent('Bienvenue dans le grand groupe TAHA ACADEMY. Ouvrez ce lien pour accéder aux cours collectifs : '+groupUrl);
 $('copyGroupLink')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(groupUrl);$('copyGroupLink').textContent='Lien copié ✓'}catch(e){window.prompt('Copiez le lien du grand groupe :',groupUrl)}});
 const originalSession=loadTahaSession;
 loadTahaSession=async function(){
   await originalSession();
   const admin=['admin'].includes(currentTahaProfile?.role);
   const panel=$('groupAdminPanel');if(panel)panel.hidden=!admin;
   if(admin)await loadGroupRoster();
 };
 async function ensureGroupCourse(){
   const title='Grand groupe TAHA ACADEMY';
   let {data,error}=await tahaClient.from('courses').select('id').eq('title',title).limit(1).maybeSingle();
   if(error)throw error;
   if(data)return data.id;
   const created=await tahaClient.from('courses').insert({title,subject:'Cours magistral collectif',level:'Tous les niveaux',description:'Cours commun destiné à tous les élèves de TAHA ACADEMY.',is_published:true,created_by:currentTahaUser.id}).select('id').single();
   if(created.error)throw created.error;
   return created.data.id;
 }
 async function loadGroupRoster(){
   if(!tahaClient||!currentTahaUser||!['admin'].includes(currentTahaProfile?.role))return;
   const choice=$('groupStudentChoices'),members=$('groupMemberList');
   if(!choice||!members)return;
   choice.textContent='Chargement des élèves…';
   const [students,courses]=await Promise.all([
     tahaClient.from('students').select('id,full_name').order('full_name'),
     tahaClient.from('courses').select('id').eq('title','Grand groupe TAHA ACADEMY').limit(1).maybeSingle()
   ]);
   if(students.error){choice.textContent='Impossible de charger les élèves.';return}
   choice.innerHTML=(students.data||[]).map(s=>'<label><input type="checkbox" value="'+s.id+'"> '+escapeTaha(s.full_name)+'</label>').join('')||'<p>Aucun élève enregistré.</p>';
   if(!courses.error&&courses.data){
     const enrolled=await tahaClient.from('enrollments').select('student_id').eq('course_id',courses.data.id);
     const ids=new Set((enrolled.data||[]).map(x=>x.student_id));
     choice.querySelectorAll('input').forEach(c=>c.checked=ids.has(c.value));
     const names=(students.data||[]).filter(s=>ids.has(s.id));
     members.innerHTML=names.map(s=>'<span class="group-member-chip">'+escapeTaha(s.full_name)+'</span>').join('')||'<p>Le groupe ne compte pas encore de membre.</p>';
   }else members.innerHTML='<p>Le grand groupe sera créé lors de la première inscription.</p>';
 }
 $('addStudentsToGroup')?.addEventListener('click',async()=>{
   const msg=$('groupAdminMessage'),selected=[...$('groupStudentChoices').querySelectorAll('input:checked')].map(x=>x.value);
   if(!selected.length){msg.textContent='Sélectionnez au moins un élève.';return}
   const btn=$('addStudentsToGroup');btn.disabled=true;msg.textContent='Enregistrement des inscriptions…';
   try{
     const courseId=await ensureGroupCourse();
     const existing=await tahaClient.from('enrollments').select('student_id').eq('course_id',courseId).in('student_id',selected);
     if(existing.error)throw existing.error;
     const already=new Set((existing.data||[]).map(x=>x.student_id));
     const rows=selected.filter(id=>!already.has(id)).map(student_id=>({student_id,course_id:courseId}));
     if(rows.length){const saved=await tahaClient.from('enrollments').insert(rows);if(saved.error)throw saved.error}
     msg.textContent='Inscription mise à jour. '+(rows.length)+' nouvel(le)(s) élève(s) ajouté(s).';
     await loadGroupRoster();
   }catch(e){msg.textContent='Enregistrement impossible : vérifiez les autorisations de la base de données. '+(e.message||'')}
   finally{btn.disabled=false}
 });
 if(currentTahaUser&&['admin'].includes(currentTahaProfile?.role))loadGroupRoster();
})();


/* Online class publishing and speech-to-text helpers */
(function(){
 const adminRoles=['admin'];
 const canAdmin=()=>!!currentTahaUser&&adminRoles.includes(currentTahaProfile?.role);
 const panel=$('onlineClassAdmin');if(panel)panel.hidden=!canAdmin();
 const form=$('onlineClassForm');
 form?.addEventListener('submit',async ev=>{
  ev.preventDefault();const msg=$('onlineClassMessage'),fd=new FormData(form),url=String(fd.get('meeting_url')||'').trim();
  if(url&&!/^https:\/\/(meet\.google\.com|[a-z0-9.-]+)\//i.test(url)){msg.textContent='Utilisez un lien HTTPS valide, de préférence Google Meet.';return}
  msg.textContent='Publication du cours…';
  const {error}=await tahaClient.from('schedules').insert({title:fd.get('title'),class_name:fd.get('class_name')||'Grand groupe TAHA',subject:fd.get('subject')||'Cours en ligne',lesson_day:fd.get('lesson_day'),start_time:fd.get('start_time'),end_time:fd.get('end_time')||null,meeting_url:url||null,meeting_provider:'google_meet',notes:fd.get('notes')||null,created_by:currentTahaUser.id});
  if(error){msg.textContent='Impossible de publier : '+error.message;return}
  msg.textContent='Cours publié. Les élèves connectés peuvent consulter l’horaire et rejoindre la réunion.';
  form.reset();$('refreshPublicSchedule')?.click();
 });
 const dictationSupported=!!(window.SpeechRecognition||window.webkitSpeechRecognition);
 function attachMic(field){
  if(field.dataset.micReady||!dictationSupported)return;field.dataset.micReady='1';
  const b=document.createElement('button');b.type='button';b.className='voice-dictation-btn';b.textContent='🎙️ Dicter';b.setAttribute('aria-label','Dicter du texte avec le microphone');
  field.insertAdjacentElement('afterend',b);
  b.addEventListener('click',()=>{
   const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition,rec=new Recognition();
   rec.lang=(field.closest('form')?.querySelector('[name="preferred_language"]')?.value==='ar')?'ar-SA':'fr-FR';
   rec.interimResults=false;rec.maxAlternatives=1;b.disabled=true;b.setAttribute('aria-pressed','true');b.textContent='🎙️ Écoute…';
   rec.onresult=e=>{const spoken=e.results?.[0]?.[0]?.transcript||'';const start=field.selectionStart??field.value.length,end=field.selectionEnd??field.value.length;field.value=field.value.slice(0,start)+(field.value&&start===field.value.length?' ':'')+spoken+field.value.slice(end);field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}))};
   rec.onerror=()=>{b.textContent='Micro indisponible';};rec.onend=()=>{b.disabled=false;b.setAttribute('aria-pressed','false');if(b.textContent==='🎙️ Écoute…')b.textContent='🎙️ Dicter'};
   try{rec.start()}catch(err){b.disabled=false;b.textContent='Réessayer'}
  });
 }
 document.querySelectorAll('#studentFolder textarea,#studentFolder input:not([type]),#studentFolder input[type="text"],#onlineClassForm textarea,#onlineClassForm input[type="text"]').forEach(attachMic);
 const observer=new MutationObserver(()=>document.querySelectorAll('#studentFolder textarea,#studentFolder input:not([type]),#studentFolder input[type="text"]').forEach(attachMic));
 const folder=$('studentFolder');if(folder)observer.observe(folder,{childList:true,subtree:true});
 const oldLoader=loadTahaSession;
 loadTahaSession=async function(){await oldLoader();if(panel)panel.hidden=!canAdmin();if(panel&&canAdmin())$('refreshPublicSchedule')?.click()};
})();

/* Wave + Orange Money: copy the configured TAHA payment number; admin verifies receipt */
document.addEventListener('click',async ev=>{
 const btn=ev.target.closest('[data-payment-copy]');if(!btn)return;
 const method=btn.dataset.paymentCopy||'paiement';
 try{await navigator.clipboard.writeText('+221786070768');btn.textContent='Numéro '+method+' copié ✓';}
 catch(e){window.prompt('Copiez le numéro '+method+' TAHA ACADEMY :','+221786070768');}
});

/* TAHA VOICE KIT — recording + dictation across student work forms */
function formAudioFile(form){return form?.__tahaAudioFile||null}
async function uploadStudentVoice(studentId,kind,file){
 if(!file||!file.type?.startsWith('audio/'))throw new Error('Aucun enregistrement audio valide.');
 if(file.size>50*1024*1024)throw new Error('Le fichier vocal dépasse 50 Mo.');
 const ext=(file.name.split('.').pop()||'webm').toLowerCase().replace(/[^a-z0-9]/g,'')||'webm';
 const path=studentId+'/'+kind+'/voice-'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
 const {error}=await tahaClient.storage.from('taha-student-documents').upload(path,file,{upsert:false,contentType:file.type});
 if(error)throw error;return path;
}
(function(){
 const selectors=['#studentFolder textarea','#studentFolder input[type="text"]','#studentFolder input:not([type])','#onlineClassForm textarea','#onlineClassForm input[type="text"]'];
 const attach=field=>{
  if(!field||field.dataset.tahaVoiceReady)return;field.dataset.tahaVoiceReady='1';
  const form=field.closest('form');if(!form)return;
  const wrap=document.createElement('div');wrap.className='taha-voice-tools';
  const dict=document.createElement('button');dict.type='button';dict.className='voice-dictation-btn';dict.textContent='🎙️ Dicter';
  const record=document.createElement('button');record.type='button';record.className='voice-record-btn';record.textContent='● Enregistrer la voix';const recordable=(form.id==='noteForm'||form.classList.contains('exercise-submit-form'))&&field.tagName==='TEXTAREA'&&!form.dataset.tahaRecorderAdded;if(!recordable)record.hidden=true;else form.dataset.tahaRecorderAdded='yes';
  const status=document.createElement('small');status.className='taha-voice-status';status.setAttribute('role','status');
  const preview=document.createElement('audio');preview.controls=true;preview.hidden=true;
  wrap.append(dict,record,status,preview);field.insertAdjacentElement('afterend',wrap);
  let recognition=null,recorder=null,stream=null,chunks=[];
  dict.addEventListener('click',()=>{
   const API=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!API){status.textContent='Dictée du navigateur indisponible. Utilisez le micro du clavier iPhone ou Gboard sur Android.';field.focus();return}
   try{recognition=new API();recognition.lang=field.closest('[dir="rtl"]')?'ar-SA':(currentTahaProfile?.preferred_language==='wo'?'fr-SN':currentTahaProfile?.preferred_language==='ar'?'ar-SA':'fr-FR');recognition.interimResults=true;recognition.continuous=false;dict.disabled=true;status.textContent='Écoute… Parlez maintenant.';recognition.onresult=e=>{let text='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)text+=e.results[i][0].transcript+' ';if(text){const start=field.selectionStart??field.value.length,end=field.selectionEnd??field.value.length;if(field.setRangeText)field.setRangeText(text,start,end,'end');else field.value+=' '+text;field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));}};recognition.onerror=e=>{status.textContent=e.error==='not-allowed'?'Autorisez le microphone dans les réglages du navigateur.':'Dictée indisponible ('+e.error+'). Essayez le micro du clavier.'};recognition.onend=()=>{dict.disabled=false;if(!status.textContent.startsWith('Dictée indisponible')&&!status.textContent.startsWith('Autorisez'))status.textContent='Dictée terminée.'};recognition.start()}catch(e){dict.disabled=false;status.textContent='Impossible de démarrer la dictée. Utilisez le micro du clavier.'}
  });
  record.addEventListener('click',async()=>{
   if(recorder?.state==='recording'){recorder.stop();record.textContent='● Enregistrer la voix';status.textContent='Finalisation…';return}
   try{
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Enregistrement audio non pris en charge ici. Ouvrez le site en HTTPS dans Safari ou Chrome et autorisez le micro.');
    stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'].find(x=>MediaRecorder.isTypeSupported?.(x));
    recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);chunks=[];
    recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data)};
    recorder.onerror=()=>{status.textContent='Erreur d’enregistrement. Vérifiez l’autorisation du micro.';stream?.getTracks().forEach(t=>t.stop());stream=null;record.disabled=false};
    recorder.onstop=()=>{const type=recorder.mimeType||'audio/webm',blob=new Blob(chunks,{type});stream?.getTracks().forEach(t=>t.stop());stream=null;if(!blob.size){status.textContent='Aucun son capturé. Réessayez.';return}const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm',file=new File([blob],'message-vocal-'+Date.now()+'.'+ext,{type});form.__tahaAudioFile=file;preview.src=URL.createObjectURL(blob);preview.hidden=false;status.textContent='Enregistrement prêt. Il sera sauvegardé avec le formulaire.';record.textContent='↻ Refaire l’enregistrement'};
    recorder.start(1000);record.textContent='■ Arrêter l’enregistrement';status.textContent='Enregistrement en cours…';
   }catch(e){status.textContent=e.message||'Microphone indisponible.'}
  });
 };
 const scan=root=>{try{root.querySelectorAll(selectors.join(',')).forEach(attach)}catch(e){}};
 scan(document);
 const observer=new MutationObserver(()=>scan(document));observer.observe(document.body,{childList:true,subtree:true});
})();

/* TAHA_AI_WIDGET_V2 — authenticated Islamic Q&A assistant */
(function(){
 const launch=$('tahaAiLaunch'),win=$('tahaAiWindow'),close=$('tahaAiClose'),form=$('tahaAiForm'),input=$('tahaAiInput'),messages=$('tahaAiMessages'),send=$('tahaAiSend');
 if(!launch||!win||!form||!input||!messages)return;
 const history=[];
 const add=(text,kind)=>{const p=document.createElement('p');p.className='ai-message '+(kind==='user'?'ai-user':'ai-answer');p.textContent=text;messages.appendChild(p);messages.scrollTop=messages.scrollHeight;return p};
 const toggle=open=>{win.hidden=!open;launch.setAttribute('aria-expanded',String(open));if(open)input.focus()};
 launch.addEventListener('click',()=>toggle(win.hidden));close?.addEventListener('click',()=>toggle(false));
 async function askQuestion(value){
  const question=String(value||'').trim();if(!question||send.disabled)return;
  if(!currentTahaUser){add('Connectez-vous à votre compte TAHA ACADEMY pour poser une question.','assistant');return}
  if(question.length>2000)return;
  add(question,'user');history.push({role:'user',content:question});input.value='';send.disabled=true;send.textContent='Réponse en cours…';const pending=add('Je prépare une réponse pédagogique…','assistant');
  try{
   const session=await tahaClient.auth.getSession();const token=session.data?.session?.access_token;if(!token)throw new Error('Votre session a expiré. Reconnectez-vous.');
   const res=await fetch('/api/assistant',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({messages:history.slice(-10)})});
   const data=await res.json();if(!res.ok)throw new Error(data.error||'Le service IA est momentanément indisponible.');
   pending.textContent=data.answer;history.push({role:'assistant',content:data.answer});
  }catch(err){pending.textContent=err.message||'Erreur de connexion. Réessayez.'}
  finally{send.disabled=false;send.textContent='Envoyer la question';input.focus()}
 }
 form.addEventListener('submit',ev=>{ev.preventDefault();askQuestion(input.value)});
 document.querySelectorAll('[data-ai-question]').forEach(button=>button.addEventListener('click',()=>{toggle(true);askQuestion(button.dataset.aiQuestion)}));
 const keyboard=$('tahaAiKeyboard');
 keyboard?.addEventListener('click',()=>{input.focus();input.scrollIntoView({behavior:'smooth',block:'center'});input.setAttribute('inputmode','text');});
 input.setAttribute('inputmode','text');input.setAttribute('autocapitalize','sentences');input.setAttribute('autocomplete','off');
 const mic=$('tahaAiMic');let activeRecognition=null;
 mic?.addEventListener('click',()=>{
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){input.focus();add('La dictée directe du navigateur n’est pas disponible ici. Sur iPhone, touchez le microphone du clavier iOS pour dicter dans cette zone.','assistant');return}
  if(activeRecognition){activeRecognition.stop();activeRecognition=null;mic.textContent='🎙️ Dicter au microphone';mic.setAttribute('aria-pressed','false');return}
  const r=new SR();activeRecognition=r;
  const lang=currentTahaProfile?.preferred_language;
  r.lang=lang==='ar'?'ar-SA':lang==='wo'?'fr-SN':(/[\u0600-\u06FF]/.test(input.value)?'ar-SA':'fr-FR');
  r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
  mic.disabled=true;mic.textContent='🎙️ Écoute…';mic.setAttribute('aria-pressed','true');
  r.onresult=e=>{let finalText='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)finalText+=e.results[i][0].transcript}if(finalText){const start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length;input.setRangeText((input.value&&start>0?' ':'')+finalText,start,end,'end');input.dispatchEvent(new Event('input',{bubbles:true}));}};
  r.onerror=e=>{const msg=e.error==='not-allowed'?'Autorisez le microphone dans les réglages du navigateur.':e.error==='no-speech'?'Aucune voix détectée. Réessayez.':'Le microphone ne répond pas. Utilisez aussi le micro du clavier iPhone.';add(msg,'assistant')};
  r.onend=()=>{activeRecognition=null;mic.disabled=false;mic.textContent='🎙️ Dicter au microphone';mic.setAttribute('aria-pressed','false');input.focus()};
  try{r.start()}catch(e){activeRecognition=null;mic.disabled=false;mic.textContent='🎙️ Dicter au microphone';mic.setAttribute('aria-pressed','false');add('Impossible de démarrer le microphone. Vérifiez les autorisations du navigateur.','assistant')}
 });
})();

/* TAHA dossier usability: safe Meet links and cross-browser voice dictation */
(function(){
 const validMeet=url=>{try{const u=new URL(url);return u.protocol==='https:'&&u.hostname==='meet.google.com'}catch{return false}};
 document.addEventListener('click',ev=>{const a=ev.target.closest('a[href]');if(a&&a.closest('#studentFolder')&&a.textContent.includes('Rejoindre le cours')&&!validMeet(a.href)){ev.preventDefault();alert('Lien Google Meet invalide. Le professeur doit vérifier le lien.')}});
 const language=field=>field.closest('[dir=rtl]')?'ar-SA':(currentTahaProfile?.preferred_language==='wo'?'fr-SN':currentTahaProfile?.preferred_language==='ar'?'ar-SA':'fr-FR');
 const insertText=(field,value)=>{const start=field.selectionStart??field.value.length,end=field.selectionEnd??field.value.length;if(typeof field.setRangeText==='function')field.setRangeText(value+' ',start,end,'end');else field.value+=(field.value?' ':'')+value;field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));};
 const attachMic=field=>{
  if(field.dataset.tahaMic==='1'||field.type==='file'||field.type==='password'||field.type==='email'||field.type==='number'||field.type==='date'||field.type==='time'||field.disabled)return;
  field.dataset.tahaMic='1';const b=document.createElement('button');b.type='button';b.className='voice-dictation-btn inline-mic';b.textContent='🎙️ Dicter';b.setAttribute('aria-label','Activer la dictée vocale dans ce champ');b.setAttribute('aria-pressed','false');field.insertAdjacentElement('afterend',b);
  const help=document.createElement('small');help.className='taha-mic-help';help.hidden=true;b.insertAdjacentElement('afterend',help);let recognition=null;
  b.addEventListener('click',()=>{
   const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!window.isSecureContext){help.hidden=false;help.textContent='La dictée exige une page HTTPS sécurisée. Ouvrez le site officiel TAHA ACADEMY.';return}
   if(!SR){field.focus();help.hidden=false;help.textContent='La dictée intégrée n’est pas prise en charge par ce navigateur. Sur iPhone, touchez le micro du clavier ; sur Android, activez la saisie vocale du clavier. Le texte sera inséré ici.';return}
   if(recognition){try{recognition.stop()}catch{}recognition=null;b.textContent='🎙️ Dicter';b.setAttribute('aria-pressed','false');return}
   try{recognition=new SR();recognition.lang=language(field);recognition.interimResults=true;recognition.continuous=false;recognition.maxAlternatives=1;b.disabled=true;b.textContent='🎙️ Autorisation…';help.hidden=false;help.textContent='Autorisez le microphone si votre téléphone le demande, puis parlez.';
    recognition.onresult=e=>{let finalText='';for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)finalText+=e.results[i][0].transcript;if(finalText)insertText(field,finalText)};
    recognition.onerror=e=>{const messages={'not-allowed':'Accès au microphone refusé. Autorisez le microphone pour ce site dans les réglages du navigateur.','service-not-allowed':'Le service de dictée du navigateur est bloqué. Utilisez le micro du clavier.','audio-capture':'Aucun microphone détecté. Vérifiez le micro du téléphone.','no-speech':'Aucune voix détectée. Touchez Dicter et recommencez.','network':'Le service de reconnaissance vocale nécessite une connexion Internet.'};help.textContent=messages[e.error]||'La dictée a échoué. Vérifiez les autorisations et réessayez.'};
    recognition.onend=()=>{recognition=null;b.disabled=false;b.textContent='🎙️ Dicter';b.setAttribute('aria-pressed','false')};recognition.start();b.textContent='🎙️ Écoute…';b.setAttribute('aria-pressed','true');
   }catch(err){recognition=null;b.disabled=false;b.textContent='🎙️ Dicter';help.textContent='Impossible de démarrer la dictée. Vérifiez les autorisations du navigateur.'}
  });
 };
 const observe=()=>document.querySelectorAll('#studentFolder input:not([type=hidden]),#studentFolder textarea,#noteForm input,#noteForm textarea,#progressForm input,#progressForm textarea,.exercise-submit-form textarea').forEach(attachMic);
 const target=document.getElementById('studentFolder');if(target)new MutationObserver(observe).observe(target,{childList:true,subtree:true});observe();document.addEventListener('focusin',observe);
})();

/* TAHA ACADEMY — four-language interface and persistent account controls */
(function(){
 const dictionaries={
  fr:{
   "Accueil":"Accueil","Parcours de cours":"Parcours de cours","Alphabet arabe":"Alphabet arabe","Tajwīd":"Tajwīd","Bases islamiques":"Bases islamiques","Coran complet":"Coran complet","Emploi du temps":"Emploi du temps","Cours collectifs":"Cours collectifs","Assistant IA":"Assistant IA","Espace élèves":"Espace élèves","Contacter le professeur":"Contacter le professeur","Se connecter":"Se connecter","Déconnexion":"Déconnexion","Apprenez le Coran.":"Apprenez le Coran.","Comprenez votre religion.":"Comprenez votre religion.","Découvrir les cours":"Découvrir les cours","Commencer l’alphabet":"Commencer l’alphabet","langues disponibles":"langues disponibles","Choisissez votre apprentissage":"Choisissez votre apprentissage","Ouvrir le cours →":"Ouvrir le cours →","Voir le parcours →":"Voir le parcours →","Dossiers des élèves et des familles":"Dossiers des élèves et des familles","Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.":"Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.","Adresse e-mail":"Adresse e-mail","Mot de passe":"Mot de passe","Connexion":"Connexion","ESPACE PERSONNEL":"ESPACE PERSONNEL","Navigation du tableau de bord":"Navigation du tableau de bord","Vue générale":"Vue générale","Planning des cours":"Planning des cours","Créer un élève":"Créer un élève","Dossiers des élèves":"Dossiers des élèves","Registre des sourates et pourcentages":"Registre des sourates et pourcentages","Paiements":"Paiements","Rappels":"Rappels","Tous les horaires":"Tous les horaires","Planning public":"Planning public","Grand groupe":"Grand groupe","Coran complet":"Coran complet","Élèves inscrits":"Élèves inscrits","Élèves actifs":"Élèves actifs","Leçons terminées":"Leçons terminées","Présence moyenne":"Présence moyenne","Programmer un cours dans le planning":"Programmer un cours dans le planning","Titre du cours":"Titre du cours","Élève concerné":"Élève concerné","Date du cours":"Date du cours","Jour habituel":"Jour habituel","Début":"Début","Fin":"Fin","Sourate / matière":"Sourate / matière","Verset début":"Verset début","Verset fin":"Verset fin","Lien du cours (Google Meet)":"Lien du cours (Google Meet)","Consignes":"Consignes","Enregistrer dans le planning":"Enregistrer dans le planning","Créer un compte et un dossier élève":"Créer un compte et un dossier élève","Nom complet":"Nom complet","Âge":"Âge","Nom du parent":"Nom du parent","Date de début":"Date de début","Langue":"Langue","Français":"Français","العربية":"العربية","Wolof":"Wolof","Créer le compte et le dossier":"Créer le compte et le dossier","Registre général de progression du Coran":"Registre général de progression du Coran","Élève":"Élève","Sourate":"Sourate","Progression":"Progression","État":"État","Exporter le registre CSV":"Exporter le registre CSV","Imprimer le document":"Imprimer le document","Bienvenue":"Bienvenue","Je prépare une réponse pédagogique…":"Je prépare une réponse pédagogique…","Envoyer la question":"Envoyer la question"
  },
  en:{
   "Accueil":"Home","Parcours de cours":"Courses","Alphabet arabe":"Arabic alphabet","Tajwīd":"Tajweed","Bases islamiques":"Islamic basics","Coran complet":"Full Quran","Emploi du temps":"Timetable","Cours collectifs":"Group classes","Assistant IA":"AI assistant","Espace élèves":"Student area","Contacter le professeur":"Contact the teacher","Se connecter":"Log in","Déconnexion":"Log out","Apprenez le Coran.":"Learn the Quran.","Comprenez votre religion.":"Understand your religion.","Découvrir les cours":"Explore courses","Commencer l’alphabet":"Start the alphabet","langues disponibles":"available languages","Choisissez votre apprentissage":"Choose your learning path","Ouvrir le cours →":"Open lesson →","Voir le parcours →":"View learning path →","Dossiers des élèves et des familles":"Student and family records","Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.":"Secure sign-in. Each student and parent can access only their assigned record.","Adresse e-mail":"Email address","Mot de passe":"Password","Connexion":"Log in","ESPACE PERSONNEL":"PERSONAL SPACE","Navigation du tableau de bord":"Dashboard navigation","Vue générale":"Overview","Planning des cours":"Class schedule","Créer un élève":"Add a student","Dossiers des élèves":"Student records","Registre des sourates et pourcentages":"Surah and progress register","Paiements":"Payments","Rappels":"Reminders","Tous les horaires":"All schedules","Planning public":"Public timetable","Grand groupe":"Group class","Élèves inscrits":"Enrolled students","Élèves actifs":"Active students","Leçons terminées":"Lessons completed","Présence moyenne":"Average attendance","Programmer un cours dans le planning":"Schedule a lesson","Titre du cours":"Lesson title","Élève concerné":"Student","Date du cours":"Lesson date","Jour habituel":"Regular day","Début":"Start","Fin":"End","Sourate / matière":"Surah / subject","Verset début":"Starting verse","Verset fin":"Ending verse","Lien du cours (Google Meet)":"Class link (Google Meet)","Consignes":"Instructions","Enregistrer dans le planning":"Save to schedule","Créer un compte et un dossier élève":"Create a student account and record","Nom complet":"Full name","Âge":"Age","Nom du parent":"Parent's name","Date de début":"Start date","Langue":"Language","Français":"French","العربية":"Arabic","Wolof":"Wolof","Créer le compte et le dossier":"Create account and record","Registre général de progression du Coran":"Quran progress register","Élève":"Student","Sourate":"Surah","Progression":"Progress","État":"Status","Exporter le registre CSV":"Export CSV register","Imprimer le document":"Print document","Bienvenue":"Welcome","Je prépare une réponse pédagogique…":"Preparing an educational answer…","Envoyer la question":"Send question"
  },
  ar:{
   "Accueil":"الرئيسية","Parcours de cours":"المسارات التعليمية","Alphabet arabe":"الحروف العربية","Tajwīd":"التجويد","Bases islamiques":"أساسيات الإسلام","Coran complet":"القرآن الكريم","Emploi du temps":"الجدول الدراسي","Cours collectifs":"الدروس الجماعية","Assistant IA":"المساعد الذكي","Espace élèves":"فضاء الطلاب","Contacter le professeur":"اتصل بالأستاذ","Se connecter":"تسجيل الدخول","Déconnexion":"تسجيل الخروج","Apprenez le Coran.":"تعلّم القرآن.","Comprenez votre religion.":"افهم دينك.","Découvrir les cours":"اكتشف الدروس","Commencer l’alphabet":"ابدأ الحروف","langues disponibles":"لغات متاحة","Choisissez votre apprentissage":"اختر مسارك التعليمي","Ouvrir le cours →":"افتح الدرس ←","Voir le parcours →":"عرض المسار ←","Dossiers des élèves et des familles":"ملفات الطلاب وأولياء الأمور","Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.":"دخول آمن. لا يستطيع كل طالب وولي أمر الوصول إلا إلى الملف المخصص له.","Adresse e-mail":"البريد الإلكتروني","Mot de passe":"كلمة المرور","Connexion":"دخول","ESPACE PERSONNEL":"المساحة الشخصية","Navigation du tableau de bord":"التنقل في لوحة التحكم","Vue générale":"نظرة عامة","Planning des cours":"جدول الدروس","Créer un élève":"إضافة طالب","Dossiers des élèves":"ملفات الطلاب","Registre des sourates et pourcentages":"سجل السور ونسب التقدم","Paiements":"المدفوعات","Rappels":"التذكيرات","Tous les horaires":"جميع المواعيد","Planning public":"الجدول العام","Grand groupe":"المجموعة الكبيرة","Élèves inscrits":"الطلاب المسجلون","Élèves actifs":"الطلاب النشطون","Leçons terminées":"الدروس المكتملة","Présence moyenne":"متوسط الحضور","Programmer un cours dans le planning":"جدولة درس","Titre du cours":"عنوان الدرس","Élève concerné":"الطالب المعني","Date du cours":"تاريخ الدرس","Jour habituel":"اليوم المعتاد","Début":"البداية","Fin":"النهاية","Sourate / matière":"السورة / المادة","Verset début":"الآية الأولى","Verset fin":"الآية الأخيرة","Lien du cours (Google Meet)":"رابط الدرس (Google Meet)","Consignes":"التوجيهات","Enregistrer dans le planning":"حفظ في الجدول","Créer un compte et un dossier élève":"إنشاء حساب وملف طالب","Nom complet":"الاسم الكامل","Âge":"العمر","Nom du parent":"اسم ولي الأمر","Date de début":"تاريخ البداية","Langue":"اللغة","Français":"الفرنسية","العربية":"العربية","Wolof":"الولوف","Créer le compte et le dossier":"إنشاء الحساب والملف","Registre général de progression du Coran":"السجل العام لتقدم القرآن","Élève":"الطالب","Sourate":"السورة","Progression":"التقدم","État":"الحالة","Exporter le registre CSV":"تصدير السجل CSV","Imprimer le document":"طباعة المستند","Bienvenue":"مرحباً","Je prépare une réponse pédagogique…":"أُعِدُّ إجابة تعليمية…","Envoyer la question":"إرسال السؤال"
  },
  wo:{
   "Accueil":"Dalal ak jàmm","Parcours de cours":"Yoonu njàng","Alphabet arabe":"Araf yi","Tajwīd":"Tajwiid","Bases islamiques":"Sàrtu diine","Coran complet":"Alxuraan bu mat","Emploi du temps":"Tàllal waxtu","Cours collectifs":"Njàngum mbooloo","Assistant IA":"Xëtalkat IA","Espace élèves":"Bérébu taalibe yi","Contacter le professeur":"Jokkoo ak jàngalekat bi","Se connecter":"Duggal","Déconnexion":"Génn","Apprenez le Coran.":"Jàngal Alxuraan.","Comprenez votre religion.":"Xam sa diine.","Découvrir les cours":"Xool njàng mi","Commencer l’alphabet":"Tambali araf yi","langues disponibles":"làkk yi am","Choisissez votre apprentissage":"Tànn li ngay jàng","Ouvrir le cours →":"Ubbi njàng mi →","Voir le parcours →":"Xool yoonu njàng →","Dossiers des élèves et des familles":"Dencukaay taalibe yi ak seeni waajur","Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.":"Duggal bu wóor. Taalibe ak waajuram dañuy gis seen dencukaay rekk.","Adresse e-mail":"Màkkaanu email","Mot de passe":"Baatu jàll","Connexion":"Duggal","ESPACE PERSONNEL":"BÉRÉBU BOPPAM","Navigation du tableau de bord":"Toppatoo tableau de bord bi","Vue générale":"Xool lépp","Planning des cours":"Tàllal njàng mi","Créer un élève":"Yokk taalibe","Dossiers des élèves":"Dencukaay taalibe yi","Registre des sourates et pourcentages":"Bindu suura yi ak prosentaaas","Paiements":"Fey yi","Rappels":"Fattaliku","Tous les horaires":"Waxtu yépp","Planning public":"Tàllal bu ñépp","Grand groupe":"Mbooloo mu mag","Élèves inscrits":"Taalibe yi bindu","Élèves actifs":"Taalibe yi jëfandikoo","Leçons terminées":"Njàng yi jeex","Présence moyenne":"Nekk ci njàng mi","Programmer un cours dans le planning":"Tàllal benn njàng","Titre du cours":"Tur njàng mi","Élève concerné":"Taalibe bi","Date du cours":"Bésu njàng mi","Jour habituel":"Bés bu ñu séddoo","Début":"Tambali","Fin":"Jeexital","Sourate / matière":"Suura / njàng","Verset début":"Aaya bu njëkk","Verset fin":"Aaya bu mujj","Lien du cours (Google Meet)":"Lëkkalekaay njàng (Google Meet)","Consignes":"Ndigal yi","Enregistrer dans le planning":"Denc ci tàllal bi","Créer un compte et un dossier élève":"Sos konto ak dencukaayu taalibe","Nom complet":"Tur wu mat","Âge":"At","Nom du parent":"Tur waajur","Date de début":"Bésu tambali","Langue":"Làkk","Français":"Farañse","العربية":"Araab","Wolof":"Wolof","Créer le compte et le dossier":"Sos konto ak dencukaay","Registre général de progression du Coran":"Bindu jëm kanam ci Alxuraan","Élève":"Taalibe","Sourate":"Suura","Progression":"Jëm kanam","État":"Nekkin","Exporter le registre CSV":" génne CSV","Imprimer le document":"Móol dokument bi","Bienvenue":"Dalal ak jàmm","Je prépare une réponse pédagogique…":"Maa ngi waajal tontu bu leer…","Envoyer la question":"Yónnee laaj bi"
  }
 };
 let current=localStorage.getItem('tahaLanguage')||'fr';
 const translations=dictionaries;
 function translate(){
  const dict=translations[current]||translations.fr;
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{const original=node.__tahaOriginal||(node.__tahaOriginal=node.nodeValue.trim());if(!original)return;const translated=dict[original];if(translated)node.nodeValue=node.nodeValue.replace(node.nodeValue.trim(),translated)});
  document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(el=>{if(!el.dataset.tahaOriginalPlaceholder)el.dataset.tahaOriginalPlaceholder=el.placeholder;const t=dict[el.dataset.tahaOriginalPlaceholder];if(t)el.placeholder=t});
  document.documentElement.lang=current;document.documentElement.dir=current==='ar'?'rtl':'ltr';
  const select=$('tahaLanguageSelect');if(select&&select.value!==current)select.value=current;
  updateHeaderAuth();
 }
 function updateHeaderAuth(){
  const b=$('headerAuthBtn');if(!b)return;
  const key=currentTahaUser?'Déconnexion':'Se connecter';const label=(translations[current]||translations.fr)[key]||key;
  if(b.textContent!==label)b.textContent=label;
  if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);
 }
 function setLanguage(lang){if(!translations[lang])return;current=lang;localStorage.setItem('tahaLanguage',lang);translate()}
 const select=$('tahaLanguageSelect');if(select){select.value=current;select.addEventListener('change',()=>setLanguage(select.value))}
 const auth=$('headerAuthBtn');auth?.addEventListener('click',async()=>{
  if(currentTahaUser){const {error}=await tahaClient.auth.signOut();if(error){alert('Impossible de fermer la session. Réessayez.');return}currentTahaUser=null;currentTahaProfile=null;currentTahaStudent=null;$('dashboardPanel').hidden=true;$('authPanel').hidden=false;setAuthMessage('Vous êtes déconnecté.');updateHeaderAuth()}
  else{$('espace-eleves').scrollIntoView({behavior:'smooth'});$('loginEmail')?.focus({preventScroll:true})}
 });
 document.addEventListener('click',ev=>{if(ev.target.closest('#logoutBtn'))setTimeout(updateHeaderAuth,0)});
 const oldLoad=loadTahaSession;
 loadTahaSession=async function(){await oldLoad();updateHeaderAuth()};
 tahaClient?.auth.onAuthStateChange((_event,session)=>{currentTahaUser=session?.user||null;updateHeaderAuth()});
 translate();
 const translationObserver=new MutationObserver(()=>translate());
 translationObserver.observe(document.body,{childList:true,subtree:true});
})();


/* TAHA 28-letter guided alphabet course */
(function(){
  const lessonWords=[
    ['أَسَدٌ','un lion'],['بَابٌ','une porte'],['تُفَّاحَةٌ','une pomme'],['ثَوْبٌ','un vêtement'],
    ['جَمَلٌ','un chameau'],['حِصَانٌ','un cheval'],['خُبْزٌ','du pain'],['دَارٌ','une maison'],
    ['ذَهَبٌ','de l’or'],['رُمَّانٌ','une grenade'],['زَيْتُونٌ','des olives'],['سَمَكٌ','un poisson'],
    ['شَمْسٌ','le soleil'],['صَبْرٌ','la patience'],['ضَوْءٌ','la lumière'],['طَائِرٌ','un oiseau'],
    ['ظَرْفٌ','une enveloppe'],['عَيْنٌ','un œil'],['غُرَابٌ','un corbeau'],['فِيلٌ','un éléphant'],
    ['قَمَرٌ','la lune'],['كِتَابٌ','un livre'],['لَبَنٌ','du lait'],['مَوْزٌ','une banane'],
    ['نَجْمٌ','une étoile'],['هِلالٌ','un croissant'],['وَرْدَةٌ','une rose'],['يَدٌ','une main']
  ];
  const harakat=['َ','ِ','ُ'];
  const harakatNames=['Fatḥa (a)','Kasra (i)','Ḍamma (ou)'];
  const nonJoining=new Set([0,7,8,9,10,26]);
  let testIndex=0, score=0, answered=false;
  const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const audio=text=>{
    if(!('speechSynthesis' in window)){const status=document.getElementById('guidedAudioStatus');if(status)status.textContent='La synthèse vocale arabe n’est pas disponible sur cet appareil.';return;}
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.78;u.pitch=1;
    const v=speechSynthesis.getVoices().find(x=>/^ar([_-]|$)/i.test(x.lang));if(v)u.voice=v;
    u.onerror=()=>{const status=document.getElementById('guidedAudioStatus');if(status)status.textContent='La voix arabe n’est pas disponible. Essayez avec une autre voix arabe dans les réglages.';};
    speechSynthesis.speak(u);
  };
  function ensurePanel(){
    const host=document.querySelector('.letter-detail');if(!host)return null;
    let panel=document.getElementById('guidedAlphabetLesson');
    if(!panel){panel=document.createElement('div');panel.id='guidedAlphabetLesson';panel.className='guided-alphabet-lesson';host.appendChild(panel);}
    return panel;
  }
  function renderGuidedLesson(i){
    const panel=ensurePanel();if(!panel)return;
    i=Math.max(0,Math.min(27,i));activeLetter=i;
    const l=letters[i],name=(typeof arabicLetterNames!=='undefined'&&arabicLetterNames[i])||l[1];
    const word=lessonWords[i], vowelForms=i===0?['أَ','إِ','أُ']:harakat.map(mark=>l[0]+mark);
    const forms=letterForms[i];
    const joining=nonJoining.has(i);
    panel.innerHTML=
      '<div class="guided-lesson-head"><span>PARCOURS COMPLET · LEÇON '+(i+1)+' / 28</span><h4>La lettre '+escapeHTML(l[1])+' · '+escapeHTML(name)+'</h4><p>Étudiez cette lettre, écoutez-la, lisez les exemples puis faites le petit test.</p></div>'+
      '<div class="guided-lesson-block"><b>1. Reconnaître la lettre</b><div class="guided-big-letter" lang="ar" dir="rtl">'+escapeHTML(l[0])+'</div><button type="button" class="secondary-btn" data-guided-audio="name">🔊 Écouter le nom</button></div>'+
      '<div class="guided-lesson-block"><b>2. Les trois voyelles courtes</b><div class="guided-vowels">'+vowelForms.map((v,n)=>'<div><strong lang="ar" dir="rtl">'+escapeHTML(v)+'</strong><span>'+harakatNames[n]+'</span><button type="button" class="secondary-btn" data-guided-audio="vowel" data-vowel="'+n+'">🔊</button></div>').join('')+'</div></div>'+
      '<div class="guided-lesson-block"><b>3. Les formes dans le mot</b><div class="guided-forms">'+[['Isolée',forms[0]],['Début',forms[1]],['Milieu',forms[2]],['Fin',forms[3]]].map(x=>'<div><span>'+x[0]+'</span><strong lang="ar" dir="rtl">'+escapeHTML(x[1])+'</strong></div>').join('')+'</div><p class="guided-note">'+(joining?'Cette lettre ne s’attache pas à la lettre qui vient après elle. Elle peut toutefois être attachée à celle qui la précède.':'Observez comment la lettre s’attache à la lettre voisine selon sa place dans le mot.')+'</p></div>'+
      '<div class="guided-lesson-block"><b>4. Lire un mot</b><div class="guided-word" lang="ar" dir="rtl">'+escapeHTML(word[0])+'</div><p>'+escapeHTML(word[1])+'</p><button type="button" class="secondary-btn" data-guided-audio="word">🔊 Écouter le mot</button></div>'+
      '<div class="guided-lesson-block"><b>5. Vérifier ce que vous avez appris</b><p id="guidedQuestion">Quelle est la lettre étudiée ?</p><div class="guided-choices" id="guidedChoices"></div><p id="guidedFeedback" role="status"></p></div>'+
      '<div class="guided-lesson-nav"><button type="button" class="secondary-btn" id="guidedPrevious" '+(i===0?'disabled':'')+'>← Précédente</button><span>Leçon '+(i+1)+' / 28</span><button type="button" class="primary-btn" id="guidedNext">'+(i===27?'Revoir la première':'Leçon suivante →')+'</button></div><p id="guidedAudioStatus" class="guided-status" role="status"></p>';
    const choices=[i,(i+5)%28,(i+13)%28].sort(()=>Math.random()-.5);
    const choiceBox=document.getElementById('guidedChoices');
    choiceBox.innerHTML=choices.map(n=>'<button type="button" data-guided-answer="'+n+'" lang="ar">'+escapeHTML(letters[n][0])+'</button>').join('');
    choiceBox.querySelectorAll('[data-guided-answer]').forEach(btn=>btn.addEventListener('click',()=>{
      const ok=Number(btn.dataset.guidedAnswer)===i;
      const feedback=document.getElementById('guidedFeedback');
      feedback.textContent=ok?'Bravo ! Bonne réponse. Vous pouvez passer à la leçon suivante.':'Ce n’est pas encore la bonne lettre. Regardez le modèle puis réessayez.';
      feedback.style.color=ok?'#0c604c':'#9b573b';
    }));
    panel.querySelectorAll('[data-guided-audio]').forEach(btn=>btn.addEventListener('click',()=>{
      const kind=btn.dataset.guidedAudio;
      if(kind==='name')audio(name);
      else if(kind==='word')audio(word[0]);
      else audio(vowelForms[Number(btn.dataset.vowel)]);
    }));
    document.getElementById('guidedPrevious').onclick=()=>renderGuidedLesson(i-1);
    document.getElementById('guidedNext').onclick=()=>renderGuidedLesson(i===27?0:i+1);
  }
  const style=document.createElement('style');
  style.textContent='#guidedAlphabetLesson{margin-top:22px;text-align:left}.guided-lesson-head,.guided-lesson-block{background:#f7f8f4;border:1px solid #e4e9e1;border-radius:16px;padding:16px;margin:12px 0}.guided-lesson-head>span{font-size:11px;letter-spacing:.08em;color:#0c604c;font-weight:800}.guided-lesson-head h4{font-size:20px;margin:7px 0}.guided-big-letter,.guided-word{font-family:Amiri,serif;font-size:58px;text-align:center;color:#0c604c;padding:8px}.guided-vowels,.guided-forms{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-top:12px}.guided-vowels>div,.guided-forms>div{background:white;border-radius:12px;padding:10px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:7px}.guided-vowels strong,.guided-forms strong{font:36px Amiri,serif}.guided-vowels span,.guided-forms span{font-size:12px;color:#66756f}.guided-vowels button{padding:6px 10px}.guided-note,.guided-status{font-size:13px;color:#66756f}.guided-choices{display:flex;gap:10px;flex-wrap:wrap}.guided-choices button{min-width:64px;min-height:56px;border:1px solid #dce4dc;border-radius:12px;background:#fff;font:30px Amiri,serif}.guided-lesson-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:14px}.guided-lesson-nav span{font-size:12px;color:#66756f}@media(max-width:480px){.guided-vowels,.guided-forms{grid-template-columns:repeat(2,minmax(0,1fr))}.guided-lesson-nav button{font-size:12px;padding:10px 8px}}';
  document.head.appendChild(style);
  const previousSelectLetter=selectLetter;
  selectLetter=function(i){previousSelectLetter(i);renderGuidedLesson(i);};
  const previousRenderLetters=renderLetters;
  renderLetters=function(){previousRenderLetters();renderGuidedLesson(activeLetter);};
  if(document.getElementById('letterGrid'))renderGuidedLesson(activeLetter);
})();


/* TAHA learning upgrade: shuffled alphabet drills, lesson audio, complete surah playback */
(function(){
 const shuffle=list=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
 const safe=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let shuffled=false,quizDeck=[],shapeDeck=[],qPos=0,sPos=0;
 function makeDeck(){quizDeck=shuffle([...Array(28).keys()]);shapeDeck=shuffle([...Array(28).keys()]);qPos=0;sPos=0;}
 function renderGrid(){
  const grid=$('letterGrid');if(!grid)return;
  const order=shuffled?shuffle([...Array(28).keys()]):[...Array(28).keys()];
  grid.innerHTML=order.map(i=>'<button type="button" class="letter '+(i===activeLetter?'active':'')+'" data-letter="'+i+'" aria-label="'+safe(letters[i][1])+'">'+letters[i][0]+'</button>').join('');
  grid.querySelectorAll('[data-letter]').forEach(b=>b.addEventListener('click',()=>selectLetter(Number(b.dataset.letter))));
 }
 const gridHost=$('letterGrid')?.parentElement;
 if(gridHost&&!$('alphabetOrderControls')){
  const controls=document.createElement('div');controls.id='alphabetOrderControls';controls.className='alphabet-order-controls';
  controls.innerHTML='<p><b>Apprendre dans l’ordre ou s’entraîner au hasard</b></p><button type="button" class="secondary-btn" id="alphabetOrdered">Ordre des 28 lettres</button> <button type="button" class="secondary-btn" id="alphabetShuffled">Ordre mélangé</button><span id="alphabetModeStatus" role="status">Ordre classique : Alif à Yā.</span>';  gridHost.parentElement.insertBefore(controls,gridHost);
  $('alphabetOrdered').onclick=()=>{shuffled=false;renderGrid();$('alphabetModeStatus').textContent='Ordre classique : Alif à Yā.';};
  $('alphabetShuffled').onclick=()=>{shuffled=true;renderGrid();$('alphabetModeStatus').textContent='Mode mélangé : les 28 lettres sont présentées dans un ordre différent.';};
 }
 const originalRenderQuiz=renderQuiz;
 renderQuiz=function(){
  if(qPos>=quizDeck.length)makeDeck();
  quizIndex=quizDeck[qPos++];
  const correct=letters[quizIndex],choices=shuffle([quizIndex,...shuffle([...Array(28).keys()].filter(i=>i!==quizIndex)).slice(0,3)]);
  $('quizPrompt').textContent='Question '+qPos+'/28 — Quelle lettre correspond au nom « '+correct[1]+' » ?';
  $('quizOptions').innerHTML=choices.map(i=>'<button type="button" data-answer="'+safe(letters[i][0])+'" aria-label="'+safe(letters[i][1])+'">'+letters[i][0]+'</button>').join('');
  $('quizFeedback').textContent='';
  $('quizOptions').querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{
   const ok=b.dataset.answer===correct[0];$('quizFeedback').textContent=ok?'Bonne réponse ! Question suivante…':'Ce n’est pas la bonne réponse. Réessayez.';
   $('quizFeedback').style.color=ok?'#0c604c':'#9b573b';
   if(ok){$('quizOptions').querySelectorAll('button').forEach(x=>x.disabled=true);setTimeout(renderQuiz,850);}
  }));
 };
 const originalRenderShape=renderShapeQuiz;
 renderShapeQuiz=function(){
  if(sPos>=shapeDeck.length)makeDeck();
  shapeIndex=shapeDeck[sPos++];
  const correct=letters[shapeIndex],place=sPos%3,form=letterForms[shapeIndex][place===0?1:place===1?2:3];
  const labels=['début','milieu','fin'];
  $('shapeQuestion').textContent=form;
  $('shapePrompt').textContent='Question '+sPos+'/28 — À quelle lettre appartient cette forme ('+labels[place]+') ?';
  const choices=shuffle([shapeIndex,...shuffle([...Array(28).keys()].filter(i=>i!==shapeIndex)).slice(0,3)]);
  $('shapeOptions').innerHTML=choices.map(i=>'<button type="button" data-shape="'+safe(letters[i][0])+'" aria-label="'+safe(letters[i][1])+'">'+letters[i][0]+'</button>').join('');
  $('shapeFeedback').textContent='';
  $('shapeOptions').querySelectorAll('[data-shape]').forEach(b=>b.addEventListener('click',()=>{
   const ok=b.dataset.shape===correct[0];$('shapeFeedback').textContent=ok?'Bravo ! Bonne forme reconnue.':'Réessayez : observez les points et la forme.';
   $('shapeFeedback').style.color=ok?'#0c604c':'#9b573b';
   if(ok){$('shapeOptions').querySelectorAll('button').forEach(x=>x.disabled=true);setTimeout(renderShapeQuiz,850);}
  }));
 };
 makeDeck();renderGrid();renderQuiz();renderShapeQuiz();
 const lessonView=document.querySelector('.lesson-view');
 if(lessonView&&!$('readCurrentLesson')){
  const btn=document.createElement('button');btn.type='button';btn.id='readCurrentLesson';btn.className='secondary-btn';btn.textContent='🔊 Écouter cette leçon';
  $('lessonNote')?.insertAdjacentElement('afterend',btn);
  const stop=document.createElement('button');stop.type='button';stop.className='secondary-btn';stop.id='stopLessonAudio';stop.textContent='■ Arrêter';btn.insertAdjacentElement('afterend',stop);
  btn.addEventListener('click',()=>{
   if(!('speechSynthesis'in window)){alert('La lecture vocale n’est pas disponible sur cet appareil.');return;}
   speechSynthesis.cancel();
   const lang=$('lessonLanguage')?.value||'fr',voiceLang={fr:'fr-FR',ar:'ar-SA',en:'en-US',wo:'fr-SN'}[lang];
   const textToRead=[$('lessonTitle')?.textContent,$('lessonIntro')?.textContent,...Array.from($('lessonSteps')?.querySelectorAll('li')||[]).map(x=>x.textContent),$('lessonNote')?.textContent].filter(Boolean).join('. ');
   const u=new SpeechSynthesisUtterance(textToRead);u.lang=voiceLang;u.rate=.88;
   const voices=speechSynthesis.getVoices();const v=voices.find(x=>x.lang.toLowerCase()===voiceLang.toLowerCase())||voices.find(x=>x.lang.toLowerCase().startsWith(lang));if(v)u.voice=v;
   speechSynthesis.speak(u);
  });
  stop.addEventListener('click',()=>speechSynthesis?.cancel());
 }
 // Quran: preserve the existing surah list and reader, while adding translation and continuous verse-by-verse recitation.
 let recitation=[],currentRecitation=0,activeSurah=0,translationByAyah=[];
 const player=new Audio();player.preload='none';
 async function loadCompleteSurah(){
  const n=Number($('surahSelect')?.value),box=$('quranReader');if(!n||!box)return;
  activeSurah=n;player.pause();recitation=[];currentRecitation=0;
  box.innerHTML='<p>Chargement du texte, de la traduction et de la récitation…</p>';
  try{
   const results=await Promise.all([
    fetch(quranApi+'/surah/'+n+'/quran-uthmani').then(x=>{if(!x.ok)throw Error('Texte indisponible');return x.json();}),
    fetch(quranApi+'/surah/'+n+'/fr.hamidullah').then(x=>x.ok?x.json():null).catch(()=>null),
    fetch(quranApi+'/surah/'+n+'/ar.alafasy').then(x=>{if(!x.ok)throw Error('Récitation indisponible');return x.json();})
   ]);
   const data=results[0]?.data,audioData=results[2]?.data;
   if(!data?.ayahs?.length||!audioData?.ayahs?.length)throw Error('Données de sourate incomplètes');
   recitation=audioData.ayahs.map(a=>a.audio).filter(Boolean);
   const translations=results[1]?.data?.ayahs||[];
   translationByAyah=translations.map(a=>a.text||'');
   if(!recitation.length)throw Error('Aucun fichier audio disponible');
   box.innerHTML='<div class="surah-heading"><span>'+data.numberOfAyahs+' versets</span><h3>'+safe(data.name)+'</h3><p>'+safe(data.englishName)+' · '+safe(data.revelationType)+'</p></div>'+
    '<div class="quran-player-controls"><button type="button" class="primary-btn" id="playWholeSurah">▶ Écouter toute la sourate</button><button type="button" class="secondary-btn" id="pauseWholeSurah">Ⅱ Pause</button><button type="button" class="secondary-btn" id="stopWholeSurah">■ Arrêter</button><p id="quranAudioStatus" role="status">Récitation de Mishary Rashid Alafasy · '+recitation.length+' versets audio.</p></div>'+
    '<div class="ayah-flow">'+data.ayahs.map((a,i)=>'<article class="ayah" id="ayah-'+a.numberInSurah+'"><span class="ayah-number">'+a.numberInSurah+'</span><p lang="ar" dir="rtl">'+safe(a.text)+'</p>'+(translationByAyah[i]?'<p class="ayah-translation">'+safe(translationByAyah[i])+'</p>':'')+'<button type="button" class="audio-ayah" data-play-ayah="'+i+'">▶ Écouter ce verset</button></article>').join('')+'</div>';
   function status(t){const el=$('quranAudioStatus');if(el)el.textContent=t;}
   function playIndex(i){
    if(i<0||i>=recitation.length){status('Fin de la sourate. Qu’Allah vous facilite la lecture.');return;}
    currentRecitation=i;player.src=recitation[i];
    player.play().then(()=>{status('Lecture du verset '+(i+1)+' / '+recitation.length);box.querySelectorAll('[data-play-ayah]').forEach(b=>b.textContent='▶ Écouter ce verset');const active=box.querySelector('[data-play-ayah="'+i+'"]');if(active)active.textContent='♫ En cours';}).catch(()=>status('Lecture bloquée par le navigateur. Appuyez de nouveau sur Écouter.'));
   }
   player.onended=()=>{if(currentRecitation+1<recitation.length)playIndex(currentRecitation+1);else status('Sourate terminée.');};
   $('playWholeSurah').onclick=()=>playIndex(0);
   $('pauseWholeSurah').onclick=()=>{if(!player.paused){player.pause();status('Lecture en pause.');}else if(player.src){player.play().then(()=>status('Lecture reprise.')).catch(()=>status('Appuyez sur Écouter pour reprendre.'));}};
   $('stopWholeSurah').onclick=()=>{player.pause();player.currentTime=0;status('Lecture arrêtée.');};
   box.querySelectorAll('[data-play-ayah]').forEach(b=>b.addEventListener('click',()=>playIndex(Number(b.dataset.playAyah))));
  }catch(err){box.innerHTML='<p role="alert">Impossible de charger la sourate complète : '+safe(err.message||'connexion indisponible')+'. Vérifiez votre connexion puis réessayez.</p><button type="button" class="secondary-btn" id="retrySurah">Réessayer</button>';$('retrySurah')?.addEventListener('click',loadCompleteSurah);}
 }
 $('loadSurah')?.removeEventListener('click',showSurah);
 $('loadSurah')?.addEventListener('click',loadCompleteSurah);
 $('surahSelect')?.addEventListener('change',loadCompleteSurah);
 const style=document.createElement('style');
 style.textContent='.alphabet-order-controls{margin:12px 0 16px;padding:14px;background:#f5f8f4;border:1px solid #e1e9e1;border-radius:14px}.alphabet-order-controls p{margin:0 0 8px}.alphabet-order-controls button{margin:3px 6px 3px 0}.alphabet-order-controls span{display:block;font-size:12px;color:#66756f;margin-top:7px}.quran-player-controls{position:sticky;top:8px;z-index:2;background:#f5f8f4;border:1px solid #dce6dc;border-radius:14px;padding:12px;margin:12px 0}.quran-player-controls button{margin:3px}.quran-player-controls p{font-size:13px;color:#53665a;margin:6px 0 0}.ayah-translation{font-size:15px;line-height:1.8;color:#52635a;text-align:left;direction:ltr;padding:8px 12px}.audio-ayah{margin:6px 0}';
 document.head.appendChild(style);
})();


/* TAHA ACADEMY — complete staged Arabic alphabet curriculum */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const ids=['ctProgressPercent','ctProgressBar','ctProgressLabel','ctExamSummary','ctLetterProgress','ctStepLabel','ctLetterDisplay','ctWritingModel','ctLetterName','ctLetterTip','ctFormsMini','ctMarkKnown','ctPrevious','ctNext','ctWritingCanvas','ctWritingFeedback','ctQuizLetter','ctQuizCounter','ctQuizFeedback','ctQuizOptions','ctLessonSelect','ctStepGuide','ctExamStatus','ctExamScore','ctExamHistory'];
 if(!ids.every(id=>$(id)))return;
 const letters=[
  ['ا','Alif','ألف','ا','ـا','ا'],['ب','Bā','باء','بـ','ـبـ','ـب'],['ت','Tā','تاء','تـ','ـتـ','ـت'],['ث','Thā','ثاء','ثـ','ـثـ','ـث'],
  ['ج','Jīm','جيم','جـ','ـجـ','ـج'],['ح','Ḥā','حاء','حـ','ـحـ','ـح'],['خ','Khā','خاء','خـ','ـخـ','ـخ'],
  ['د','Dāl','دال','د','ـد','ـد'],['ذ','Dhāl','ذال','ذ','ـذ','ـذ'],['ر','Rā','راء','ر','ـر','ـر'],['ز','Zāy','زاي','ز','ـز','ـز'],
  ['س','Sīn','سين','سـ','ـسـ','ـس'],['ش','Shīn','شين','شـ','ـشـ','ـش'],['ص','Ṣād','صاد','صـ','ـصـ','ـص'],['ض','Ḍād','ضاد','ضـ','ـضـ','ـض'],
  ['ط','Ṭā','طاء','طـ','ـطـ','ـط'],['ظ','Ẓā','ظاء','ظـ','ـظـ','ـظ'],['ع','ʿAyn','عين','عـ','ـعـ','ـع'],['غ','Ghayn','غين','غـ','ـغـ','ـغ'],
  ['ف','Fā','فاء','فـ','ـفـ','ـف'],['ق','Qāf','قاف','قـ','ـقـ','ـق'],['ك','Kāf','كاف','كـ','ـكـ','ـك'],['ل','Lām','لام','لـ','ـلـ','ـل'],
  ['م','Mīm','ميم','مـ','ـمـ','ـم'],['ن','Nūn','نون','نـ','ـنـ','ـن'],['ه','Hā','هاء','هـ','ـهـ','ـه'],['و','Wāw','واو','و','ـو','ـو'],['ي','Yā','ياء','يـ','ـيـ','ـي']
 ];
 const lessonNames=['Découvrir les lettres','Écouter les noms','Écouter les sons','Reconnaître les lettres','Distinguer les lettres proches','Reconnaître les points','Formes isolées','Formes au début','Formes au milieu','Formes à la fin','Écrire les lettres','Les voyelles courtes','Fatḥa, kasra et ḍamma','Sukūn et shadda','Allongements (madd)','Former des syllabes','Assembler les lettres','Lire des mots simples','Dictée et lecture','Révision générale et maîtrise'];
 const guides=[
  ['Je découvre','Regarde les 28 lettres. Apprends leur nom une par une.'],
  ['J’écoute les noms','Écoute le nom de chaque lettre et répète clairement.'],
  ['J’écoute les sons','Écoute le son de la lettre sans ajouter de voyelle.'],
  ['Je reconnais','Retrouve chaque lettre parmi plusieurs lettres proches.'],
  ['Je distingue','Compare ب ت ث, ج ح خ, د ذ, ر ز, س ش et ص ض.'],
  ['Je compte les points','Observe le nombre et la position des points au-dessus ou au-dessous.'],
  ['La forme isolée','Apprends la lettre lorsqu’elle est seule.'],
  ['La forme initiale','Observe comment la lettre s’écrit au début d’un mot.'],
  ['La forme médiane','Observe comment elle s’attache des deux côtés.'],
  ['La forme finale','Observe la lettre à la fin d’un mot.'],
  ['J’écris','Reproduis les lettres en respectant leur forme et leur sens d’écriture.'],
  ['Les voyelles courtes','Découvre fatḥa, kasra et ḍamma.'],
  ['Je lis les voyelles','Lis بَ بِ بُ et les mêmes signes sur plusieurs lettres.'],
  ['Sukūn et shadda','Apprends à lire les lettres sans voyelle et les lettres doublées.'],
  ['Les allongements','Découvre les sons longs avec ا و ي.'],
  ['Les syllabes','Lis des syllabes simples puis plus longues.'],
  ['J’assemble','Relie les lettres qui peuvent s’attacher et respecte les lettres qui coupent la liaison.'],
  ['Je lis des mots','Lis des mots vocalisés, lentement et correctement.'],
  ['Dictée et lecture','Écoute un son, retrouve sa lettre puis lis la forme affichée.'],
  ['Je maîtrise','Révise les 28 lettres et passe un examen complet.']
 ];
 const key='taha_coran_teacher_progress_v2';
 let progress={known:[],completed:[],order:'ordered',lesson:0,score:0,level:'starter',examHistory:[]};
 try{progress=Object.assign(progress,JSON.parse(localStorage.getItem(key)||localStorage.getItem('taha_coran_teacher_progress_v1')||'{}'))}catch(e){}
 if(!Array.isArray(progress.known))progress.known=[];
 if(!Array.isArray(progress.completed))progress.completed=[];
 if(!Array.isArray(progress.examHistory))progress.examHistory=[];
 let order=letters.map((_,i)=>i),index=0,quiz=0,answered=false,exam=[],examIndex=0,examScore=0,examAnswered=false;
 const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(progress))}catch(e){};renderProgress()};
 function speak(text){if(!('speechSynthesis'in window)){const f=$('ctWritingFeedback');if(f)f.textContent='La lecture vocale n’est pas disponible dans ce navigateur.';return}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.78;const voices=window.speechSynthesis.getVoices();const v=voices.find(x=>/^ar([-_]|$)/i.test(x.lang));if(v)u.voice=v;window.speechSynthesis.speak(u)}
 function renderProgress(){const n=progress.known.length,p=Math.round(n/28*100);$('ctProgressPercent').textContent=p+'%';$('ctProgressBar').style.width=p+'%';$('ctLetterProgress').textContent=n+' / 28 lettres étudiées';$('ctProgressLabel').textContent=progress.completed.length+' étape(s) validée(s) · '+(progress.level==='starter'?'Débutant':progress.level==='middle'?'Intermédiaire':'Avancé');$('ctExamSummary').textContent=progress.examHistory.length?'Dernier examen : '+progress.examHistory[progress.examHistory.length-1].score+'/10':'Aucun examen effectué';$('ctExamHistory').textContent=progress.examHistory.length?progress.examHistory.slice(-5).reverse().map(x=>new Date(x.date).toLocaleDateString('fr-FR')+' — '+x.score+'/10 ('+x.level+')').join(' · '):'Aucun résultat pour le moment.'}
 function current(){return letters[order[index]]}
 function renderLetter(){const l=current();$('ctStepLabel').textContent='LETTRE '+(index+1)+' SUR 28';$('ctLetterDisplay').textContent=l[0];$('ctWritingModel').textContent=l[0];$('ctLetterName').textContent=l[1]+' · '+l[2];$('ctLetterTip').textContent='Observe '+l[1]+'. Écoute le nom, puis compare les quatre formes.';$('ctFormsMini').innerHTML=[['Isolée',l[0]],['Début',l[3]],['Milieu',l[4]],['Fin',l[5]]].map(x=>'<div><small>'+x[0]+'</small><b lang="ar" dir="rtl">'+x[1]+'</b></div>').join('');$('ctMarkKnown').textContent=progress.known.includes(l[0])?'Lettre étudiée ✓':'J’ai appris cette lettre ✓';$('ctPrevious').disabled=index===0;$('ctNext').disabled=index===27;renderProgress();clearCanvas();renderQuiz()}
 function clearCanvas(){const c=$('ctWritingCanvas');if(!c)return;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height)}
 function sizeCanvas(){const c=$('ctWritingCanvas');if(!c)return;const r=c.getBoundingClientRect(),d=window.devicePixelRatio||1;c.width=Math.max(300,Math.round(r.width*d));c.height=Math.max(180,Math.round(r.height*d));const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.lineWidth=4;x.lineCap='round';x.lineJoin='round';x.strokeStyle='#174b3b'}
 function setupCanvas(){const c=$('ctWritingCanvas');if(!c)return;sizeCanvas();let drawing=false;const pos=e=>{const r=c.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};c.addEventListener('pointerdown',e=>{drawing=true;c.setPointerCapture(e.pointerId);const p=pos(e),x=c.getContext('2d');x.beginPath();x.moveTo(p.x,p.y)});c.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e),x=c.getContext('2d');x.lineTo(p.x,p.y);x.stroke()});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>c.addEventListener(ev,()=>drawing=false));window.addEventListener('resize',sizeCanvas)}
 function renderQuiz(){quiz=Math.floor(Math.random()*28);answered=false;$('ctQuizLetter').textContent=letters[quiz][0];$('ctQuizCounter').textContent='Question aléatoire';$('ctQuizFeedback').textContent='Choisis le nom correct.';const opts=shuffle([quiz,...shuffle(letters.map((_,i)=>i).filter(i=>i!==quiz)).slice(0,3)]);$('ctQuizOptions').innerHTML=opts.map(i=>'<button type="button" data-answer="'+i+'">'+letters[i][0]+'</button>').join('');$('ctQuizOptions').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(answered)return;answered=true;const ok=Number(b.dataset.answer)===quiz;if(ok){progress.score++;$('ctQuizFeedback').textContent='Bonne réponse ! '+letters[quiz][1]+'.';b.classList.add('correct')}else{$('ctQuizFeedback').textContent='Réponse à revoir : '+letters[quiz][1]+'.';b.classList.add('wrong');$('ctQuizOptions').querySelector('[data-answer="'+quiz+'"]')?.classList.add('correct')}save()}))}
 function move(n){index=Math.max(0,Math.min(27,n));renderLetter()}
 function setLevel(level){progress.level=level;document.querySelectorAll('[data-level]').forEach(b=>b.classList.toggle('active',b.dataset.level===level));const max=level==='starter'?8:level==='middle'?14:20;$('ctLessonSelect').value=String(Math.min(Number(progress.lesson)||0,max-1));progress.lesson=Number($('ctLessonSelect').value);renderGuide();save()}
 function renderGuide(){const n=Number($('ctLessonSelect').value)||0;$('ctStepGuide').innerHTML='<b>Étape '+(n+1)+' — '+guides[n][0]+'.</b><span>'+guides[n][1]+'</span>';const level=progress.level;const limit=level==='starter'?8:level==='middle'?14:20;$('ctLessonSelect').querySelectorAll('option').forEach(o=>o.disabled=Number(o.value)>=limit)}
 $('ctLessonSelect').addEventListener('change',e=>{progress.lesson=Number(e.target.value);renderGuide();save()});
 document.querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>setLevel(b.dataset.level)));
 $('ctOrdered').addEventListener('click',()=>{order=letters.map((_,i)=>i);progress.order='ordered';index=0;$('ctOrdered').classList.add('active');$('ctRandom').classList.remove('active');save();renderLetter()});
 $('ctRandom').addEventListener('click',()=>{order=shuffle(letters.map((_,i)=>i));progress.order='random';index=0;$('ctRandom').classList.add('active');$('ctOrdered').classList.remove('active');save();renderLetter()});
 $('ctPrevious').addEventListener('click',()=>move(index-1));$('ctNext').addEventListener('click',()=>move(index+1));
 $('ctListen').addEventListener('click',()=>speak(current()[2]));$('ctSound').addEventListener('click',()=>speak(current()[0]+'َ'));
 $('ctMarkKnown').addEventListener('click',()=>{const l=current()[0];if(!progress.known.includes(l))progress.known.push(l);save();renderLetter()});
 $('ctClearCanvas').addEventListener('click',clearCanvas);$('ctWritingDone').addEventListener('click',()=>{$('ctWritingFeedback').textContent='Bravo ! Compare ton tracé au modèle. Tu peux passer à la lettre suivante.';if(!progress.known.includes(current()[0]))progress.known.push(current()[0]);save();$('ctMarkKnown').textContent='Lettre étudiée ✓'});
 $('ctNewQuestion').addEventListener('click',renderQuiz);$('ctFinishLesson').addEventListener('click',()=>{const n=Number($('ctLessonSelect').value);if(!progress.completed.includes(n))progress.completed.push(n);$('ctQuizFeedback').textContent='Étape validée. Continue : '+(lessonNames[n+1]||'Examen final')+'.';save()});
 document.querySelectorAll('[data-syllable]').forEach(b=>b.addEventListener('click',()=>speak(b.dataset.syllable)));
 
 const practiceKey='taha_alphabet_exercise_history_v1';
 let practiceHistory=[];try{practiceHistory=JSON.parse(localStorage.getItem(practiceKey)||'[]');if(!Array.isArray(practiceHistory))practiceHistory=[]}catch(e){practiceHistory=[]}
 let practiceSet=[],practiceIndex=0,practiceScore=0,practiceAnswered=false,practiceDifficulty='medium',practiceType='mixed',practiceCount=15;
 const difficultyNames={'very-easy':'Très facile',easy:'Facile',medium:'Moyen',hard:'Difficile','very-hard':'Très difficile'};
 const signs=[{s:'َ',n:'fatḥa',sound:'a'},{s:'ِ',n:'kasra',sound:'i'},{s:'ُ',n:'ḍamma',sound:'ou'},{s:'ْ',n:'sukūn',sound:'sans voyelle'},{s:'ّ',n:'shadda',sound:'lettre doublée'}];
 function makePracticeQuestion(type,diff){
  const i=Math.floor(Math.random()*28),l=letters[i],other=shuffle(letters.map((x,j)=>j).filter(j=>j!==i));
  const pick=(correct,wrong,prompt,extra={})=>{const vals=shuffle([correct,...shuffle(wrong.filter(x=>x!==correct)).slice(0,3)]);return {prompt,options:vals,answer:vals.indexOf(correct),...extra}};
  if(type==='mixed'){const pool=diff==='very-easy'?['recognition','names']:diff==='easy'?['recognition','names','forms']:diff==='medium'?['recognition','names','forms','vowels']:diff==='hard'?['forms','vowels','reading','sequence','names']:['forms','vowels','reading','sequence','recognition'];type=shuffle(pool)[0]}
  if(type==='recognition'){
  if(diff==='very-hard'){const groups=[['ب','ت','ث'],['ج','ح','خ'],['د','ذ'],['ر','ز'],['س','ش'],['ص','ض'],['ط','ظ'],['ع','غ'],['ف','ق']];const group=groups.find(g=>g.includes(l[0]));if(group)return pick(l[0],group.filter(x=>x!==l[0]),'Parmi les lettres de la même famille de forme, retrouve exactement : '+l[0]+' (observe les points).')}
  return pick(l[0],other.map(j=>letters[j][0]),diff==='hard'||diff==='very-hard'?'Identifie précisément cette lettre et distingue ses points : '+l[0]:'Quelle est cette lettre ?',{detail:l[1]});
 }
  if(type==='names')return pick(l[2],other.map(j=>letters[j][2]),'Quel est le nom arabe de la lettre '+l[0]+' ?');
  if(type==='forms'){const form=diff==='very-easy'?0:Math.floor(Math.random()*4),v=[l[0],l[3],l[4],l[5]][form],labels=['isolée','initiale','médiane','finale'];return pick(v,letters.map(x=>x[Math.min(3+form,5)]).filter(x=>x!==v),'Choisis la forme '+labels[form]+' de '+l[0]+'.')}
  if(type==='vowels'){const sign=signs[Math.floor(Math.random()*signs.length)];return pick(sign.n,signs.map(x=>x.n),'Quel est le nom de ce signe : '+l[0]+sign.s+' ?')}
  if(type==='reading'){const sign=signs[Math.floor(Math.random()*3)],shown=l[0]+sign.s;return pick(sign.sound,['a','i','ou'].filter(x=>x!==sign.sound),'Comment lit-on '+shown+' ?',{arabic:shown})}
  const next=(i+1)%28;return pick(letters[next][0],other.map(j=>letters[j][0]),'Quelle lettre vient après '+l[0]+' dans l’alphabet ?');
 }
 function renderPracticeHistory(){
  const box=$('ctPracticeHistory');if(!box)return;
  if(!practiceHistory.length){box.textContent='Aucune séance terminée pour le moment.';return}
  box.innerHTML=practiceHistory.slice(-12).reverse().map(x=>'<div class="ct-history-row"><span><b>'+x.level+'</b><small>'+new Date(x.date).toLocaleString('fr-FR')+' · '+x.type+'</small></span><strong>'+x.score+'/'+x.total+' · '+Math.round(x.score/x.total*100)+'%</strong></div>').join('');
 }
 function finishPractice(){
  const record={date:new Date().toISOString(),level:difficultyNames[practiceDifficulty],type:practiceType==='mixed'?'Mélange':practiceType,total:practiceSet.length,score:practiceScore};
  practiceHistory.push(record);practiceHistory=practiceHistory.slice(-100);
  try{localStorage.setItem(practiceKey,JSON.stringify(practiceHistory))}catch(e){$('ctPracticeStatus').textContent='Impossible d’enregistrer : mémoire du navigateur pleine.'}
  $('ctPracticeStatus').textContent='Séance terminée : '+practiceScore+'/'+practiceSet.length+'. Résultat enregistré.';
  $('ctPracticePrompt').textContent='Bravo ! Séance terminée.';
  $('ctPracticeChoices').innerHTML='';
  $('ctPracticeFeedback').textContent='Ton résultat a été conservé dans l’historique de cet appareil.';
  $('ctPracticeNext').textContent='Recommencer';$('ctPracticeNext').disabled=false;$('ctPracticeNext').dataset.restart='1';
  renderPracticeHistory();
 }
 function renderPracticeQuestion(){
  const q=practiceSet[practiceIndex];practiceAnswered=false;
  $('ctPracticeCounter').textContent='Question '+(practiceIndex+1)+'/'+practiceSet.length;
  $('ctPracticePrompt').textContent=q.prompt;
  $('ctPracticeChoices').innerHTML=q.options.map((v,i)=>'<button type="button" data-practice-answer="'+i+'" lang="'+(/[\u0600-\u06FF]/.test(v)?'ar':'fr')+'">'+v+'</button>').join('');
  $('ctPracticeFeedback').textContent='Choisis une réponse.';
  $('ctPracticeNext').disabled=true;$('ctPracticeNext').textContent=practiceIndex===practiceSet.length-1?'Terminer la séance':'Question suivante';delete $('ctPracticeNext').dataset.restart;
  $('ctPracticeChoices').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
   if(practiceAnswered)return;practiceAnswered=true;const ok=Number(b.dataset.practiceAnswer)===q.answer;
   if(ok)practiceScore++;b.classList.add(ok?'correct':'wrong');
   $('ctPracticeChoices').querySelector('[data-practice-answer="'+q.answer+'"]')?.classList.add('correct');
   $('ctPracticeFeedback').textContent=ok?'Très bien ! Bonne réponse.':'À retenir : la bonne réponse est « '+q.options[q.answer]+' ».';
   $('ctPracticeNext').disabled=false;
  }));
 }
 function startPractice(){
  practiceDifficulty=$('ctDifficulty').value;practiceType=$('ctExerciseType').value;practiceCount=Number($('ctExerciseCount').value)||15;
  practiceSet=Array.from({length:practiceCount},()=>makePracticeQuestion(practiceType,practiceDifficulty));
  practiceIndex=0;practiceScore=0;$('ctPracticeArea').hidden=false;
  $('ctPracticeLevel').textContent='Niveau '+difficultyNames[practiceDifficulty]+' · '+(practiceType==='mixed'?'Tous les types':practiceType);
  $('ctPracticeStatus').textContent='Séance en cours. Réponds à chaque question.';
  $('ctPracticeNext').dataset.restart='';renderPracticeQuestion();
 }
 if($('ctStartPractice')){$('ctStartPractice').addEventListener('click',startPractice);
 $('ctPracticeNext').addEventListener('click',()=>{if($('ctPracticeNext').dataset.restart==='1'){startPractice();return}if(!practiceAnswered)return;if(practiceIndex<practiceSet.length-1){practiceIndex++;renderPracticeQuestion()}else finishPractice()});
 $('ctClearPracticeHistory').addEventListener('click',()=>{if(!confirm('Effacer tout l’historique des exercices sur cet appareil ?'))return;practiceHistory=[];try{localStorage.removeItem(practiceKey)}catch(e){}renderPracticeHistory();$('ctPracticeStatus').textContent='Historique effacé sur cet appareil.'});
 renderPracticeHistory();}
  function examQuestion(){const q=exam[examIndex];examAnswered=false;$('ctExamStatus').textContent='Question '+(examIndex+1)+' / 10';$('ctExamPrompt').textContent=q.prompt;$('ctExamOptions').innerHTML=q.options.map((v,i)=>'<button type="button" data-exam-answer="'+i+'" lang="ar">'+v+'</button>').join('');$('ctExamOptions').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(examAnswered)return;examAnswered=true;const ok=Number(b.dataset.examAnswer)===q.answer;if(ok)examScore++;b.classList.add(ok?'correct':'wrong');$('ctExamFeedback').textContent=ok?'Bonne réponse !':'Réponse correcte : '+q.options[q.answer];$('ctNextExam').hidden=false;$('ctNextExam').textContent=examIndex===9?'Voir mon résultat':'Question suivante'}))}
 $('ctStartExam').addEventListener('click',()=>{exam=shuffle(letters.map((l,i)=>{const options=shuffle([l[0],...shuffle(letters.filter((_,j)=>j!==i).map(x=>x[0])).slice(0,3)]);return {prompt:'Choisis la lettre '+l[1]+' ('+l[2]+').',options,answer:options.indexOf(l[0])}})).slice(0,10);examIndex=0;examScore=0;$('ctExamQuestion').hidden=false;$('ctNextExam').hidden=true;$('ctExamScore').textContent='Examen en cours';examQuestion()});
 $('ctNextExam').addEventListener('click',()=>{if(!examAnswered)return;if(examIndex<9){examIndex++;examQuestion();$('ctNextExam').hidden=true}else{const record={date:new Date().toISOString(),score:examScore,level:progress.level};progress.examHistory.push(record);$('ctExamScore').textContent=examScore+'/10';$('ctExamStatus').textContent=examScore>=8?'Réussi':'À réviser';$('ctExamFeedback').textContent=examScore>=8?'Félicitations ! Tu as réussi.':'Continue les révisions et recommence lorsque tu es prêt.';$('ctExamQuestion').hidden=true;$('ctNextExam').hidden=true;save()}});
 if(progress.order==='random'){$('ctRandom').classList.add('active');$('ctOrdered').classList.remove('active');order=shuffle(order)}else{$('ctOrdered').classList.add('active')}
 $('ctLessonSelect').value=String(progress.lesson||0);setLevel(progress.level||'starter');renderGuide();renderLetter();setupCanvas();renderProgress();
})(); 

/* TAHA ACADEMY — authenticated published course catalogue.
   Supabase RLS remains authoritative: admins see published courses; students see only courses they are enrolled in. */
async function loadPublishedCourseCatalog(){
 const box=$('publishedCourseCatalog');if(!box)return;
 if(!tahaClient)await tahaClientReady;
 if(!tahaClient){box.innerHTML='<p class="catalog-empty">Le service de connexion est temporairement indisponible. Réessayez dans un instant.</p>';return}
 const {data:{session},error:sessionError}=await tahaClient.auth.getSession();
 if(sessionError||!session){box.innerHTML='<p class="catalog-empty">Connectez-vous pour consulter les cours publiés autorisés pour votre compte. Les dossiers des élèves et les paiements restent privés.</p><a class="secondary-btn" href="#espace-eleves">Ouvrir la connexion</a>';return}
 box.innerHTML='<p class="catalog-empty">Chargement de vos cours et leçons…</p>';
 const results=await Promise.allSettled([
  tahaClient.from('courses').select('id,title,description,subject,level,language').eq('is_published',true).is('archived_at',null).order('created_at',{ascending:false}),
  tahaClient.from('lessons').select('id,course_id,title,content,sort_order,language').eq('is_published',true).is('archived_at',null).order('sort_order')
 ]);
 const courseResult=results[0].status==='fulfilled'?results[0].value:{data:null,error:results[0].reason};
 const lessonResult=results[1].status==='fulfilled'?results[1].value:{data:null,error:results[1].reason};
 if(courseResult.error||lessonResult.error){
  const issue=courseResult.error||lessonResult.error;
  box.innerHTML='<p class="catalog-empty">Impossible de charger les cours pour le moment : '+escapeTaha(issue.message||'erreur de connexion')+'. Vérifiez votre connexion puis réessayez.</p><button type="button" class="secondary-btn" id="retryPublishedCourses">Réessayer</button>';
  $('retryPublishedCourses')?.addEventListener('click',loadPublishedCourseCatalog);return;
 }
 const courses=courseResult.data||[],lessons=lessonResult.data||[];
 if(!courses.length){box.innerHTML='<p class="catalog-empty">Aucun cours publié n’est encore accessible à ce compte. Pour un élève, demandez à l’administration de vérifier son inscription au cours.</p>';return}
 const byCourse=new Map();lessons.forEach(lesson=>{if(!byCourse.has(lesson.course_id))byCourse.set(lesson.course_id,[]);byCourse.get(lesson.course_id).push(lesson)});
 box.innerHTML=courses.map(course=>{
  const rows=byCourse.get(course.id)||[];
  const lessonHtml=rows.length?rows.map(lesson=>'<details class="published-lesson-item"><summary>'+escapeTaha(lesson.title)+' <small>· '+escapeTaha(lesson.language||course.language||'Français')+'</small></summary><div class="lesson-catalog-content">'+escapeTaha(lesson.content||'Le contenu détaillé de cette leçon sera ajouté par le professeur.')+'</div></details>').join(''):'<p class="catalog-empty">Aucune leçon publiée dans ce cours pour le moment.</p>';
  return '<details class="published-course-item"><summary>'+escapeTaha(course.title)+' <small>· '+rows.length+' leçon(s)</small></summary>'+(course.description?'<p>'+escapeTaha(course.description)+'</p>':'')+'<div class="published-lesson-list">'+lessonHtml+'</div></details>';
 }).join('');
}
const previousSessionLoaderForCatalog=loadTahaSession;
loadTahaSession=async function(){await previousSessionLoaderForCatalog();await loadPublishedCourseCatalog()};
tahaClientReady.then(client=>{if(client){client.auth.onAuthStateChange(()=>setTimeout(loadPublishedCourseCatalog,0));loadPublishedCourseCatalog()}});

/* Student profile editor and secure class group manager */
(function(){
 const isAdmin=()=>!!currentTahaUser&&['admin'].includes(currentTahaProfile?.role);
 const dialog=$('studentEditDialog'),form=$('studentEditForm');
 const closeDialog=()=>{if(dialog?.open)dialog.close()};
 $('closeStudentEdit')?.addEventListener('click',closeDialog);$('cancelStudentEdit')?.addEventListener('click',closeDialog);
 $('studentList')?.addEventListener('click',async ev=>{
  const btn=ev.target.closest('[data-edit-student]');if(!btn||!isAdmin())return;btn.disabled=true;
  try{const {data,error}=await tahaClient.from('students').select('*').eq('id',btn.dataset.editStudent).single();if(error)throw error;
   const vals={id:data.id,first_name:data.first_name||'',last_name:data.last_name||'',age:data.age??'',phone:data.phone||'',email:data.email||'',guardian_name:data.guardian_name||'',guardian_phone:data.guardian_phone||'',start_date:data.start_date||'',address:data.address||'',city:data.city||'',region:data.region||'',country:data.country||'Sénégal',class_level:data.class_level||'',preferred_language:data.preferred_language||'fr',registration_fee:data.registration_fee??0,monthly_fee:data.monthly_fee??0,registration_status:data.registration_status||'pending',status:data.status||'active',notes:data.notes||''};const editPhoto=$('editStudentPhotoPreview');if(editPhoto){const photoUrl=await tahaStudentPhotoUrl(data.photo_path);editPhoto.innerHTML=photoUrl?'<img src="'+escapeTaha(photoUrl)+'" alt="Photo actuelle">':'👤';}
   Object.entries(vals).forEach(([k,v])=>{if(form.elements.namedItem(k))form.elements.namedItem(k).value=v});$('studentEditStatus').textContent='';dialog.showModal();
  }catch(err){alert('Impossible d’ouvrir cette fiche : '+(err.message||'erreur inconnue'))}finally{btn.disabled=false}
 });
 form?.addEventListener('submit',async ev=>{
  ev.preventDefault();if(!isAdmin())return;const editData=new FormData(form),v=Object.fromEntries(editData.entries()),photo=v.student_photo instanceof File&&v.student_photo.size?v.student_photo:null,first=String(v.first_name||'').trim(),last=String(v.last_name||'').trim();
  if(photo&&(!['image/jpeg','image/png','image/webp'].includes(photo.type)||photo.size>5*1024*1024)){$('studentEditStatus').textContent='Photo refusée : JPG, PNG ou WebP, maximum 5 Mo.';return}
  if(!first||!last){$('studentEditStatus').textContent='Le prénom et le nom sont obligatoires.';return}
  const payload={first_name:first,last_name:last,full_name:first+' '+last,age:v.age?Number(v.age):null,phone:String(v.phone||'').trim()||null,email:String(v.email||'').trim()||null,guardian_name:String(v.guardian_name||'').trim()||null,guardian_phone:String(v.guardian_phone||'').replace(/[^0-9]/g,'')||null,start_date:v.start_date||null,address:String(v.address||'').trim()||null,city:String(v.city||'').trim()||null,region:String(v.region||'').trim()||null,country:String(v.country||'').trim()||'Sénégal',class_level:String(v.class_level||'').trim()||null,preferred_language:v.preferred_language||'fr',registration_fee:Number(v.registration_fee||0),monthly_fee:Number(v.monthly_fee||0),registration_status:v.registration_status||'pending',status:v.status||'active',notes:String(v.notes||'').trim()||null};
  const save=$('saveStudentEdit');save.disabled=true;$('studentEditStatus').textContent='Enregistrement…';
  try{const {error}=await tahaClient.from('students').update(payload).eq('id',v.id);if(error)throw error;
   if(photo){const ext=photo.type==='image/png'?'png':photo.type==='image/webp'?'webp':'jpg',photoPath=v.id+'/profile.'+ext;const {error:upError}=await tahaClient.storage.from('student-photos').upload(photoPath,photo,{upsert:true,contentType:photo.type});if(upError)throw upError;const {error:savePhotoError}=await tahaClient.from('students').update({photo_path:photoPath}).eq('id',v.id);if(savePhotoError)throw savePhotoError;}
   $('studentEditStatus').textContent='Fiche mise à jour.';await loadStudentDirectory();setTimeout(closeDialog,350)}
  catch(err){$('studentEditStatus').textContent='Modification impossible : '+(err.message||'erreur inconnue')}finally{save.disabled=false}
 });
 const classForm=$('classForm'),classList=$('classList'),memberEditor=$('classMemberEditor');let currentClass=null,activeStudents=[];
 function resetClassForm(){classForm?.reset();if(classForm?.elements.class_id)classForm.elements.class_id.value='';$('saveClassButton').textContent='Créer la classe';$('classFormStatus').textContent=''}
 $('resetClassForm')?.addEventListener('click',resetClassForm);$('closeClassMembers')?.addEventListener('click',()=>{memberEditor.hidden=true;currentClass=null});
 async function loadClasses(){
  if(!isAdmin()||!classList)return;classList.textContent='Chargement des classes…';
  const [cr,sr]=await Promise.all([tahaClient.from('classes').select('id,name,level,language,teacher_name,description,meeting_room,archived_at').order('created_at',{ascending:false}),tahaClient.from('students').select('id,full_name,status,archived_at').is('archived_at',null).order('full_name')]);
  if(cr.error){classList.textContent='Impossible de charger les classes : '+cr.error.message;return}if(sr.error){classList.textContent='Impossible de charger les élèves : '+sr.error.message;return}
  activeStudents=(sr.data||[]).filter(s=>s.status==='active');
  classList.innerHTML=(cr.data||[]).map(c=>'<article class="class-card"><h5>'+escapeTaha(c.name)+'</h5><p>'+escapeTaha(c.level||'Niveau à préciser')+' · '+escapeTaha(c.language||'Français')+'</p><small>Professeur : '+escapeTaha(c.teacher_name||'À préciser')+'</small>'+(c.description?'<p>'+escapeTaha(c.description)+'</p>':'')+(c.archived_at?'<p>Classe archivée</p>':'')+(tahaGoogleMeetLink(c.meeting_room)?'<p><a class="primary-btn" target="_blank" rel="noopener noreferrer" href="'+escapeTaha(tahaGoogleMeetLink(c.meeting_room))+'">🎥 Ouvrir Google Meet</a> <a class="secondary-btn" target="_blank" rel="noreferrer" href="https://wa.me/?text='+encodeURIComponent('Cours TAHA ACADEMY — '+c.name+'\n'+tahaGoogleMeetLink(c.meeting_room))+'">Partager sur WhatsApp</a></p>':'<p class="meet-missing">Lien Google Meet non renseigné.</p>')+'<div class="class-card-actions"><button type="button" data-open-class-box="'+c.id+'">📂 Ouvrir la boîte de classe</button><button type="button" data-class-edit="'+c.id+'">Modifier</button><button type="button" data-class-members="'+c.id+'">Gérer les élèves</button><button type="button" data-class-archive="'+c.id+'" data-archived="'+(c.archived_at?'true':'false')+'">'+(c.archived_at?'Restaurer':'Archiver')+'</button></div></article>').join('')||'<p>Aucune classe créée pour le moment.</p>';
  classList.querySelectorAll('[data-class-edit]').forEach(b=>b.addEventListener('click',()=>{const c=cr.data.find(x=>x.id===b.dataset.classEdit);if(!c)return;Object.entries({class_id:c.id,name:c.name,level:c.level||'',language:c.language||'Français',teacher_name:c.teacher_name||'',meeting_room:c.meeting_room||'',description:c.description||''}).forEach(([k,v])=>{if(classForm.elements.namedItem(k))classForm.elements.namedItem(k).value=v});$('saveClassButton').textContent='Enregistrer la classe';$('classFormStatus').textContent='Modification de : '+c.name;classForm.scrollIntoView({behavior:'smooth',block:'center'})}));
  classList.querySelectorAll('[data-class-members]').forEach(b=>b.addEventListener('click',()=>openMembers(b.dataset.classMembers,cr.data.find(x=>x.id===b.dataset.classMembers)?.name||'Classe')));
  classList.querySelectorAll('[data-open-class-box]').forEach(b=>b.addEventListener('click',()=>{const c=cr.data.find(x=>x.id===b.dataset.openClassBox);if(c)openClassBox(c)}));
  classList.querySelectorAll('[data-class-archive]').forEach(b=>b.addEventListener('click',async()=>{const restore=b.dataset.archived==='true';if(!confirm(restore?'Restaurer cette classe ?':'Archiver cette classe ? Les inscriptions seront conservées.'))return;b.disabled=true;const {error}=await tahaClient.from('classes').update({archived_at:restore?null:new Date().toISOString(),archived_by:restore?null:currentTahaUser.id}).eq('id',b.dataset.classArchive);if(error){alert('Action impossible : '+error.message);b.disabled=false;return}await loadClasses()}));
 }

 const classBoxPanel=$('classBoxPanel'),lessonComposer=$('classLessonComposer'),exerciseComposer=$('classExerciseComposer');
 let openedClass=null,classBoxLessons=[];
 function resetClassLesson(){lessonComposer?.reset();if(lessonComposer?.elements.lesson_id)lessonComposer.elements.lesson_id.value='';if(lessonComposer?.elements.is_published)lessonComposer.elements.is_published.checked=true;$('classLessonStatus').textContent=''}
 function resetClassExercise(){exerciseComposer?.reset();if(exerciseComposer?.elements.exercise_id)exerciseComposer.elements.exercise_id.value='';if(exerciseComposer?.elements.max_score)exerciseComposer.elements.max_score.value='100';if(exerciseComposer?.elements.is_published)exerciseComposer.elements.is_published.checked=true;$('classExerciseStatus').textContent=''}
 $('resetClassLesson')?.addEventListener('click',resetClassLesson);$('resetClassExercise')?.addEventListener('click',resetClassExercise);
 $('closeClassBox')?.addEventListener('click',()=>{classBoxPanel.hidden=true;openedClass=null});
 async function openClassBox(c){openedClass=c.id;classBoxPanel.hidden=false;$('classBoxTitle').textContent='📂 Boîte de classe — '+c.name;$('classBoxSubtitle').textContent=(c.level||'Niveau à préciser')+' · '+(c.teacher_name||'Professeur TAHA')+' · Leçons, photos, planning et exercices';classBoxPanel.scrollIntoView({behavior:'smooth',block:'start'});await loadClassBox()}
 async function loadClassBox(){
  if(!openedClass)return;$('classLessonList').textContent='Chargement des leçons…';$('classExerciseList').textContent='Chargement des exercices…';
  const [lr,er]=await Promise.all([tahaClient.from('class_lesson_resources').select('id,class_id,title,subject,lesson_date,start_at,end_at,content,media_path,media_type,sort_order,is_published,created_at').eq('class_id',openedClass).order('lesson_date',{ascending:false}).order('sort_order'),tahaClient.from('class_exercise_assignments').select('id,class_id,lesson_id,title,subject,instructions,due_at,max_score,is_published,created_at').eq('class_id',openedClass).order('created_at',{ascending:false})]);
  if(lr.error){$('classLessonList').textContent='Erreur : '+lr.error.message;return}if(er.error){$('classExerciseList').textContent='Erreur : '+er.error.message;return}
  classBoxLessons=lr.data||[];const exs=er.data||[];const signed=await Promise.all(classBoxLessons.filter(x=>x.media_path).map(async l=>{const {data,error}=await tahaClient.storage.from('taha-class-materials').createSignedUrl(l.media_path,3600);return [l.id,error?null:data?.signedUrl]}));const urls=new Map(signed);
  $('classExerciseLesson').innerHTML='<option value="">Aucune leçon précise</option>'+classBoxLessons.map(l=>'<option value="'+l.id+'">'+escapeTaha(l.title)+'</option>').join('');
  $('classLessonList').innerHTML=classBoxLessons.map(l=>'<article class="class-box-item"><div class="class-box-item-head"><div><b>'+escapeTaha(l.title)+'</b><small>'+escapeTaha(l.subject||'Cours')+' · '+escapeTaha(l.lesson_date||'Date non précisée')+(l.start_at?' · '+String(l.start_at).slice(0,5):'')+(l.end_at?'–'+String(l.end_at).slice(0,5):'')+' · '+(l.is_published?'Publié':'Brouillon')+'</small></div><span class="class-box-state">'+(l.is_published?'Visible':'Brouillon')+'</span></div>'+(l.content?'<p>'+escapeTaha(l.content)+'</p>':'')+(urls.get(l.id)?(String(l.media_type||'').startsWith('image/')?'<a class="class-box-media-link" target="_blank" rel="noopener" href="'+escapeTaha(urls.get(l.id))+'"><img class="class-box-media" src="'+escapeTaha(urls.get(l.id))+'" alt="Support de '+escapeTaha(l.title)+'"></a>':'<a class="secondary-btn" target="_blank" rel="noopener" href="'+escapeTaha(urls.get(l.id))+'">📎 Ouvrir le support PDF</a>'):'')+'<div class="class-box-item-actions"><button type="button" data-class-lesson-edit="'+l.id+'">Modifier</button><button type="button" data-class-lesson-delete="'+l.id+'">Supprimer</button></div></article>').join('')||'<p class="empty-state">Aucune leçon. Utilise le formulaire ci-dessus pour ajouter la première.</p>';
  $('classExerciseList').innerHTML=exs.map(e=>'<article class="class-box-item"><div class="class-box-item-head"><div><b>'+escapeTaha(e.title)+'</b><small>'+escapeTaha(e.subject||'Exercice')+' · Échéance : '+(e.due_at?new Date(e.due_at).toLocaleString('fr-FR'):'Non définie')+' · Note sur '+escapeTaha(e.max_score)+'</small></div><span class="class-box-state">'+(e.is_published?'Publié':'Brouillon')+'</span></div><p>'+escapeTaha(e.instructions)+'</p><div class="class-box-item-actions"><button type="button" data-class-exercise-edit="'+e.id+'">Modifier</button><button type="button" data-class-exercise-delete="'+e.id+'">Supprimer</button></div></article>').join('')||'<p class="empty-state">Aucun exercice programmé pour cette classe.</p>';
  $('classLessonList').querySelectorAll('[data-class-lesson-edit]').forEach(b=>b.addEventListener('click',()=>{const l=classBoxLessons.find(x=>x.id===b.dataset.classLessonEdit);if(!l)return;for(const k of ['lesson_id','title','subject','lesson_date','start_at','end_at','content'])lessonComposer.elements[k].value=l[k]||'';lessonComposer.elements.is_published.checked=!!l.is_published;$('classLessonStatus').textContent='Modification de la leçon. Choisis un nouveau fichier uniquement si tu veux remplacer le support.';lessonComposer.scrollIntoView({behavior:'smooth',block:'center'})}));
  $('classLessonList').querySelectorAll('[data-class-lesson-delete]').forEach(b=>b.addEventListener('click',async()=>{const l=classBoxLessons.find(x=>x.id===b.dataset.classLessonDelete);if(!l||!confirm('Supprimer cette leçon de la boîte de classe ?'))return;b.disabled=true;const {error}=await tahaClient.from('class_lesson_resources').delete().eq('id',l.id);if(error){alert('Suppression impossible : '+error.message);b.disabled=false;return}if(l.media_path)await tahaClient.storage.from('taha-class-materials').remove([l.media_path]);await loadClassBox()}));
  $('classExerciseList').querySelectorAll('[data-class-exercise-edit]').forEach(b=>b.addEventListener('click',()=>{const e=exs.find(x=>x.id===b.dataset.classExerciseEdit);if(!e)return;for(const k of ['exercise_id','title','subject','lesson_id','instructions','max_score'])exerciseComposer.elements[k].value=e[k]??'';exerciseComposer.elements.due_at.value=e.due_at?new Date(e.due_at).toISOString().slice(0,16):'';exerciseComposer.elements.is_published.checked=!!e.is_published;$('classExerciseStatus').textContent='Modification de l’exercice.';exerciseComposer.scrollIntoView({behavior:'smooth',block:'center'})}));
  $('classExerciseList').querySelectorAll('[data-class-exercise-delete]').forEach(b=>b.addEventListener('click',async()=>{const e=exs.find(x=>x.id===b.dataset.classExerciseDelete);if(!e||!confirm('Supprimer cet exercice programmé ?'))return;b.disabled=true;const {error}=await tahaClient.from('class_exercise_assignments').delete().eq('id',e.id);if(error){alert('Suppression impossible : '+error.message);b.disabled=false;return}await loadClassBox()}));
 }
 lessonComposer?.addEventListener('submit',async ev=>{ev.preventDefault();if(!isAdmin()||!openedClass)return;const fd=new FormData(lessonComposer),id=String(fd.get('lesson_id')||''),file=fd.get('media');let mediaPath=null,mediaType=null,old=classBoxLessons.find(l=>l.id===id);
  try{if(file instanceof File&&file.size){if(file.size>10*1024*1024)throw new Error('Le fichier dépasse 10 Mo.');if(!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type))throw new Error('Format non accepté.');const ext=(file.name.split('.').pop()||'file').toLowerCase(),path=openedClass+'/'+Date.now()+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;const up=await tahaClient.storage.from('taha-class-materials').upload(path,file,{upsert:false,contentType:file.type});if(up.error)throw up.error;mediaPath=path;mediaType=file.type}
   const payload={class_id:openedClass,title:String(fd.get('title')||'').trim(),subject:String(fd.get('subject')||'').trim()||null,lesson_date:fd.get('lesson_date'),start_at:fd.get('start_at')||null,end_at:fd.get('end_at')||null,content:String(fd.get('content')||'').trim()||null,sort_order:0,is_published:fd.get('is_published')==='on',updated_at:new Date().toISOString(),...(mediaPath?{media_path:mediaPath,media_type:mediaType}:{})};if(!payload.title||!payload.lesson_date)throw new Error('Le titre et la date sont obligatoires.');
   const result=id?await tahaClient.from('class_lesson_resources').update(payload).eq('id',id):await tahaClient.from('class_lesson_resources').insert({...payload,created_by:currentTahaUser.id});if(result.error)throw result.error;if(mediaPath&&old?.media_path)await tahaClient.storage.from('taha-class-materials').remove([old.media_path]);resetClassLesson();$('classLessonStatus').textContent='Leçon enregistrée dans la boîte de classe.';await loadClassBox();
  }catch(err){if(mediaPath)await tahaClient.storage.from('taha-class-materials').remove([mediaPath]);$('classLessonStatus').textContent='Enregistrement impossible : '+(err.message||'erreur inconnue')}
 });
 exerciseComposer?.addEventListener('submit',async ev=>{ev.preventDefault();if(!isAdmin()||!openedClass)return;const fd=new FormData(exerciseComposer),id=String(fd.get('exercise_id')||''),payload={class_id:openedClass,title:String(fd.get('title')||'').trim(),subject:String(fd.get('subject')||'').trim()||null,lesson_id:fd.get('lesson_id')||null,instructions:String(fd.get('instructions')||'').trim(),due_at:fd.get('due_at')?new Date(fd.get('due_at')).toISOString():null,max_score:Number(fd.get('max_score')||100),is_published:fd.get('is_published')==='on',updated_at:new Date().toISOString()};const btn=exerciseComposer.querySelector('button[type="submit"]');btn.disabled=true;try{if(!payload.title||!payload.instructions)throw new Error('Le titre et les consignes sont obligatoires.');const result=id?await tahaClient.from('class_exercise_assignments').update(payload).eq('id',id):await tahaClient.from('class_exercise_assignments').insert({...payload,created_by:currentTahaUser.id});if(result.error)throw result.error;resetClassExercise();$('classExerciseStatus').textContent='Exercice programmé pour cette classe.';await loadClassBox()}catch(err){$('classExerciseStatus').textContent='Enregistrement impossible : '+(err.message||'erreur inconnue')}finally{btn.disabled=false}});
 async function openMembers(id,name){
  currentClass=id;$('classMemberTitle').textContent='Élèves — '+name;$('classMemberStatus').textContent='Chargement…';$('classMemberChoices').textContent='Chargement…';memberEditor.hidden=false;
  const {data,error}=await tahaClient.from('class_memberships').select('student_id').eq('class_id',id);if(error){$('classMemberStatus').textContent='Impossible de charger les inscriptions : '+error.message;return}
  const members=new Set((data||[]).map(x=>x.student_id));$('classMemberChoices').innerHTML=activeStudents.map(s=>'<label><input type="checkbox" value="'+s.id+'" '+(members.has(s.id)?'checked':'')+'> '+escapeTaha(s.full_name)+'</label>').join('')||'<p>Aucun élève actif à inscrire.</p>';$('classMemberStatus').textContent=members.size+' élève(s) actuellement inscrit(s).';
 }
 $('saveClassMembers')?.addEventListener('click',async()=>{
  if(!isAdmin()||!currentClass)return;const selected=[...$('classMemberChoices').querySelectorAll('input:checked')].map(x=>x.value),msg=$('classMemberStatus'),btn=$('saveClassMembers');btn.disabled=true;msg.textContent='Enregistrement…';
  try{const {data,error}=await tahaClient.from('class_memberships').select('student_id').eq('class_id',currentClass);if(error)throw error;const existing=new Set((data||[]).map(x=>x.student_id)),wanted=new Set(selected);
   for(const id of existing){if(!wanted.has(id)){const d=await tahaClient.from('class_memberships').delete().eq('class_id',currentClass).eq('student_id',id);if(d.error)throw d.error}}
   const add=selected.filter(id=>!existing.has(id)).map(student_id=>({class_id:currentClass,student_id,created_by:currentTahaUser.id}));if(add.length){const ins=await tahaClient.from('class_memberships').insert(add);if(ins.error)throw ins.error}
   msg.textContent='Classe mise à jour : '+selected.length+' élève(s) inscrit(s).';
  }catch(err){msg.textContent='Enregistrement impossible : '+(err.message||'erreur inconnue')}finally{btn.disabled=false}
 });
 classForm?.addEventListener('submit',async ev=>{
  ev.preventDefault();if(!isAdmin())return;const v=Object.fromEntries(new FormData(classForm).entries()),id=v.class_id,payload={name:String(v.name||'').trim(),level:String(v.level||'').trim()||null,language:v.language||'Français',teacher_name:String(v.teacher_name||'').trim()||null,meeting_room:String(v.meeting_room||'').trim()||null,description:String(v.description||'').trim()||null};
  if(!payload.name){$('classFormStatus').textContent='Le nom de la classe est obligatoire.';return}const btn=$('saveClassButton');btn.disabled=true;$('classFormStatus').textContent='Enregistrement…';
  try{const result=id?await tahaClient.from('classes').update(payload).eq('id',id):await tahaClient.from('classes').insert({...payload,created_by:currentTahaUser.id});if(result.error)throw result.error;$('classFormStatus').textContent=id?'Classe modifiée.':'Classe créée.';resetClassForm();await loadClasses()}
  catch(err){$('classFormStatus').textContent='Enregistrement impossible : '+(err.message||'erreur inconnue')}finally{btn.disabled=false}
 });
 loadClasses();const prior=loadTahaSession;loadTahaSession=async function(){await prior();if(isAdmin())await loadClasses()};
 tahaClientReady.then(async client=>{if(client){await loadTahaSession();client.auth.onAuthStateChange(()=>setTimeout(()=>{if(isAdmin())loadClasses()},0));if(isAdmin())loadClasses()}});
})();


/* TAHA ACADEMY — virtual class access and WhatsApp sharing */
function tahaGoogleMeetLink(value){
 const raw=String(value||'').trim();if(!raw)return '';
 try{const u=new URL(raw);if(u.protocol!=='https:'||u.hostname.toLowerCase()!=='meet.google.com')return '';if(!/^\/[a-z]{3}-[a-z]{4}-[a-z]{3}\/?$/i.test(u.pathname))return '';return u.href}catch(_){return ''}
}
(function(){
 const originalLoadStudentFolder=loadStudentFolder;
 loadStudentFolder=async function(studentId,adminView=false){
  await originalLoadStudentFolder(studentId,adminView);
  const host=$('studentFolder');if(!host||!studentId||!currentTahaStudent)return;
  const membership=await tahaClient.from('class_memberships').select('class_id').eq('student_id',studentId);
  if(membership.error){const warning=document.createElement('p');warning.className='catalog-empty';warning.textContent='Les classes de ce compte ne sont pas disponibles pour le moment.';host.append(warning);return}
  const ids=[...new Set((membership.data||[]).map(x=>x.class_id).filter(Boolean))];if(!ids.length)return;
  const result=await tahaClient.from('classes').select('id,name,level,language,teacher_name,meeting_room').in('id',ids).is('archived_at',null).order('name');if(result.error)return;
  const rows=result.data||[];if(!rows.length)return;
  const phone=String(currentTahaStudent.guardian_phone||currentTahaStudent.phone||'').replace(/[^0-9]/g,'');
  const section=document.createElement('section');section.className='student-class-access';
  section.innerHTML='<h3>Mes classes et cours virtuels</h3><p>Les groupes auxquels votre compte est inscrit apparaissent ici.</p>'+rows.map(c=>{const link=tahaGoogleMeetLink(c.meeting_room);const msg='TAHA ACADEMY — '+c.name+'\n'+(link?'Lien Google Meet : '+link:'Lien Meet à confirmer')+'\nEspace élève : '+location.origin+'/#espace-eleves';return '<article class="class-card"><h4>'+escapeTaha(c.name)+'</h4><p>'+escapeTaha(c.level||'')+' · '+escapeTaha(c.language||'')+'</p><small>Professeur : '+escapeTaha(c.teacher_name||'À préciser')+'</small><div class="class-card-actions">'+(link?'<a class="primary-btn" target="_blank" rel="noopener noreferrer" href="'+escapeTaha(link)+'">🎥 Rejoindre Google Meet</a>':'<span class="meet-missing">Lien Meet à ajouter par le professeur</span>')+(phone?'<a class="secondary-btn" target="_blank" rel="noreferrer" href="https://wa.me/'+phone+'?text='+encodeURIComponent(msg)+'">Partager sur WhatsApp</a>':'<a class="secondary-btn" target="_blank" rel="noreferrer" href="https://wa.me/?text='+encodeURIComponent(msg)+'">Partager sur WhatsApp</a>')+'</div></article>'}).join('');host.append(section);
 };
})();


/* TAHA ACADEMY — official course and Wave contact number */
(function(){const init=()=>{const button=document.getElementById('copyTahaPaymentNumber');if(!button||button.dataset.ready)return;button.dataset.ready='true';button.addEventListener('click',async()=>{const status=document.getElementById('tahaPaymentCopyStatus');try{await navigator.clipboard.writeText('+221786070768');status.textContent='Numéro Wave copié : +221 78 607 07 68';}catch(_){status.textContent='Copie non disponible sur cet appareil. Numéro : +221 78 607 07 68';}})};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init()})();


/* TAHA — vowel/tanwin/shadda master lessons, expert drills and saved writing notebook */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const speak=t=>{if(!('speechSynthesis'in window))return;window.speechSynthesis.cancel();const tokens=String(t).trim().split(/[\\s·]+/).filter(Boolean);tokens.forEach(token=>{const u=new SpeechSynthesisUtterance(token);u.lang='ar-SA';u.rate=.76;const v=speechSynthesis.getVoices().find(x=>/^ar([-_]|$)/i.test(x.lang));if(v)u.voice=v;speechSynthesis.speak(u)})};
 document.querySelectorAll('[data-ct-speak]').forEach(b=>b.addEventListener('click',()=>speak(b.dataset.ctSpeak)));
 const items=[
  {q:'بَ',a:'fatḥa — a bref',o:['fatḥa — a bref','kasra — i bref','ḍamma — ou bref','sukūn — sans voyelle'],t:'diacritic'},
  {q:'بِ',a:'kasra — i bref',o:['fatḥa — a bref','kasra — i bref','ḍamma — ou bref','sukūn — sans voyelle'],t:'diacritic'},
  {q:'بُ',a:'ḍamma — ou bref',o:['fatḥa — a bref','kasra — i bref','ḍamma — ou bref','sukūn — sans voyelle'],t:'diacritic'},
  {q:'بْ',a:'sukūn — consonne sans voyelle brève',o:['shadda — consonne doublée','sukūn — consonne sans voyelle brève','fatḥa — a bref','tanwīn — an'],t:'diacritic'},
  {q:'بً',a:'fatḥatayn — an',o:['fatḥatayn — an','kasratayn — in','ḍammatayn — oun','shadda'],t:'tanwin'},
  {q:'بٍ',a:'kasratayn — in',o:['fatḥatayn — an','kasratayn — in','ḍammatayn — oun','sukūn'],t:'tanwin'},
  {q:'بٌ',a:'ḍammatayn — oun',o:['fatḥatayn — an','kasratayn — in','ḍammatayn — oun','shadda'],t:'tanwin'},
  {q:'مُعَلِّمٌ',a:'Shadda sur ل + kasra ; tanwīn ḍamm à la fin',o:['Shadda sur ل + kasra ; tanwīn ḍamm à la fin','Fatḥa uniquement','Sukūn sur toutes les lettres','Tanwīn fatḥ à la fin'],t:'shadda'},
  {q:'الشَّمْسُ',a:'Shadda sur ش et sukūn sur م',o:['Shadda sur ش et sukūn sur م','Kasra sur ش et fatḥa sur م','Tanwīn sur ش','Sukūn sur ش et shadda sur م'],t:'shadda'},
  {q:'كَتَبَ',a:'ka-ta-ba',o:['ka-ta-ba','ki-ti-bi','ku-tu-bu','kat-b'],t:'reading'},
  {q:'يَكْتُبُ',a:'yak-tu-bu',o:['ya-kat-ba','yak-tu-bu','yi-ki-ti','yuk-ta-ba'],t:'reading'},
  {q:'كِتَابًا',a:'Tanwīn fatḥ — an',o:['Tanwīn fatḥ — an','Tanwīn kasr — in','Tanwīn ḍamm — oun','Sukūn final'],t:'word'},
  {q:'كِتَابٍ',a:'Tanwīn kasr — in',o:['Tanwīn fatḥ — an','Tanwīn kasr — in','Tanwīn ḍamm — oun','Shadda'],t:'word'},
  {q:'كِتَابٌ',a:'Tanwīn ḍamm — oun',o:['Tanwīn fatḥ — an','Tanwīn kasr — in','Tanwīn ḍamm — oun','Sukūn'],t:'word'},
  {q:'قَلَمًا',a:'qalaman',o:['qalamun','qalaman','qalamin','qallama'],t:'word'},
  {q:'بَيْتٌ',a:'baytoun',o:['baytan','baytin','baytoun','biyyat'],t:'reading'},
  {q:'Which has shadda?',a:'رَبَّ',o:['رَبَ','رَبِ','رَبَّ','رَبْ'],t:'shadda'},
  {q:'Which has sukūn?',a:'مَكْتَبٌ',o:['كَتَبَ','مَكْتَبٌ','كِتَابًا','مُعَلِّمٌ'],t:'correction'},
  {q:'Choisis la vocalisation avec kasra sur ت',a:'تِ',o:['تَ','تِ','تُ','تْ'],t:'correction'},
  {q:'Choisis la vocalisation avec ḍamma sur م',a:'مُ',o:['مَ','مِ','مُ','مْ'],t:'correction'},
  {q:'Quel mot contient une shadda et une kasra ?',a:'مُعَلِّمٌ',o:['كَتَبَ','مُعَلِّمٌ','بَيْتٌ','قَلَمًا'],t:'shadda'},
  {q:'Lis : سَيَّارَةٌ',a:'sayyāratoun (shadda sur ي)',o:['sayāratoun sans redoublement','sayyāratoun (shadda sur ي)','siyāratan','sayyaratin'],t:'reading'},
  {q:'Lis : نُورٌ',a:'nūroun — voyelle longue ū + tanwīn ḍamm',o:['nūroun — voyelle longue ū + tanwīn ḍamm','naran — fatḥatayn','nīrin — kasratayn','nawrun — sukūn'],t:'reading'},
  {q:'Quelle forme porte deux kasras ?',a:'ـٍ',o:['ـً','ـٍ','ـٌ','ـّ'],t:'tanwin'},
  {q:'Quelle forme porte deux ḍammas ?',a:'ـٌ',o:['ـً','ـٍ','ـٌ','ـْ'],t:'tanwin'}
 ];
 const labels={easy:'Facile',medium:'Moyen',hard:'Difficile','very-hard':'Très très difficile',expert:'Expert',master:'Maître — défi extrême'};
 const key='taha_alphabet_master_history_v1';let history=[];try{history=JSON.parse(localStorage.getItem(key)||'[]')}catch(_){history=[]}if(!Array.isArray(history))history=[];
 let set=[],at=0,score=0,answered=false,level='medium';
 const shuffle=a=>{const x=a.slice();for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]]}return x};
 const hist=()=>{const el=$('ctMasterHistory');if(!el)return;el.innerHTML=history.length?history.slice(-10).reverse().map(x=>'<div class="ct-history-row"><span><b>'+x.level+'</b><small>'+new Date(x.date).toLocaleString('fr-FR')+'</small></span><strong>'+x.score+'/'+x.total+' · '+Math.round(100*x.score/x.total)+'%</strong></div>').join(''):'Aucun défi terminé.'};
 function draw(){const q=set[at];answered=false;$('ctMasterCounter').textContent='Question '+(at+1)+'/'+set.length;$('ctMasterPrompt').textContent=q.q;$('ctMasterChoices').innerHTML=shuffle(q.o).map(v=>'<button type="button" lang="'+(/[؀-ۿ]/.test(v)?'ar':'fr')+'">'+v+'</button>').join('');$('ctMasterFeedback').textContent='Choisis la réponse correcte.';$('ctMasterNext').disabled=true;$('ctMasterNext').textContent=at===set.length-1?'Terminer':'Question suivante';$('ctMasterChoices').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(answered)return;answered=true;const ok=b.textContent===q.a;if(ok)score++;b.classList.add(ok?'correct':'wrong');[...$('ctMasterChoices').children].find(x=>x.textContent===q.a)?.classList.add('correct');$('ctMasterFeedback').textContent=ok?'Bonne réponse !':'Réponse correcte : '+q.a;$('ctMasterNext').disabled=false}))}
 function finish(){const r={date:new Date().toISOString(),level:labels[level],score,total:set.length};history.push(r);history=history.slice(-100);try{localStorage.setItem(key,JSON.stringify(history))}catch(_){}$('ctMasterStatus').textContent='Défi terminé : '+score+'/'+set.length+'. Résultat enregistré sur cet appareil.';$('ctMasterPrompt').textContent='Bravo ! Défi terminé.';$('ctMasterChoices').innerHTML='';$('ctMasterFeedback').textContent='Ton résultat est dans ton historique.';$('ctMasterNext').textContent='Recommencer';$('ctMasterNext').disabled=false;$('ctMasterNext').dataset.restart='1';hist()}
 function start(){level=$('ctMasterLevel').value;const type=$('ctMasterType').value,n=Number($('ctMasterCount').value)||20;let pool=items.filter(x=>type==='mixed'||x.t===type);if(!pool.length)pool=items;const difficult=level==='expert'||level==='master';set=Array.from({length:n},(_,i)=>{let q=pool[(i+Math.floor(Math.random()*pool.length))%pool.length];if(difficult&&i%4===0)q=pool.filter(x=>['word','shadda','reading','correction'].includes(x.t))[Math.floor(Math.random()*pool.filter(x=>['word','shadda','reading','correction'].includes(x.t)).length)]||q;return {...q,o:q.o.slice()}});at=0;score=0;$('ctMasterArea').hidden=false;$('ctMasterLevelLabel').textContent='Niveau '+labels[level];$('ctMasterStatus').textContent='Défi en cours…';delete $('ctMasterNext').dataset.restart;draw()}
 if($('ctMasterStart')){$('ctMasterStart').addEventListener('click',start);$('ctMasterNext').addEventListener('click',()=>{if($('ctMasterNext').dataset.restart==='1'){start();return}if(!answered)return;if(at<set.length-1){at++;draw()}else finish()});hist()}
 const notebookKey='taha_alphabet_writing_notebook_v1';let notes=[];try{notes=JSON.parse(localStorage.getItem(notebookKey)||'[]')}catch(_){notes=[]}if(!Array.isArray(notes))notes=[];
 function renderNotes(){const box=$('ctNotebookHistory');if(!box)return;box.innerHTML=notes.length?notes.slice(-20).reverse().map((n,i)=>'<article class="ct-notebook-entry"><div><b>'+String(n.title||'Exercice sans titre').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</b><small>'+new Date(n.date).toLocaleString('fr-FR')+'</small></div><p lang="ar" dir="rtl">'+String(n.text).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))+'</p><button type="button" data-note-delete="'+(notes.length-1-i)+'">Supprimer</button></article>').join(''):'Aucun travail enregistré.';box.querySelectorAll('[data-note-delete]').forEach(b=>b.addEventListener('click',()=>{notes.splice(Number(b.dataset.noteDelete),1);persist()}))}
 function persist(){try{localStorage.setItem(notebookKey,JSON.stringify(notes));$('ctNotebookStatus').textContent='Écriture enregistrée sur cet appareil.'}catch(_){$('ctNotebookStatus').textContent='Mémoire du navigateur insuffisante : impossible d’enregistrer.'}renderNotes()}
 $('ctNotebookSave')?.addEventListener('click',()=>{const value=$('ctNotebookText').value.trim();if(!value){$('ctNotebookStatus').textContent='Écris d’abord tes lettres ou tes mots.';return}notes.push({title:$('ctNotebookTitle').value.trim()||'Exercice sans titre',text:value,date:new Date().toISOString()});notes=notes.slice(-100);persist()});
 $('ctNotebookClear')?.addEventListener('click',()=>{$('ctNotebookText').value='';$('ctNotebookStatus').textContent='Zone effacée.'});renderNotes();
})();
/* Persist handwritten canvas drawings in the local alphabet notebook */
(function(){
 const canvas=document.getElementById('ctWritingCanvas'),save=document.getElementById('ctSaveDrawing'),box=document.getElementById('ctDrawingHistory');if(!canvas||!save||!box)return;
 const key='taha_alphabet_drawing_history_v1';let drawings=[];try{drawings=JSON.parse(localStorage.getItem(key)||'[]')}catch(_){}if(!Array.isArray(drawings))drawings=[];
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 function render(){box.innerHTML=drawings.length?drawings.slice().reverse().map((d,i)=>'<article class="ct-drawing-entry"><b>'+esc(d.title)+'</b><small>'+new Date(d.date).toLocaleString('fr-FR')+'</small><img src="'+d.image+'" alt="Tracé arabe enregistré"><button type="button" data-remove-drawing="'+(drawings.length-1-i)+'">Supprimer</button></article>').join(''):'Aucun tracé enregistré.';box.querySelectorAll('[data-remove-drawing]').forEach(b=>b.addEventListener('click',()=>{drawings.splice(Number(b.dataset.removeDrawing),1);persist()}))}
 function persist(){try{localStorage.setItem(key,JSON.stringify(drawings));render()}catch(_){box.textContent='Stockage insuffisant pour enregistrer ce tracé. Efface quelques anciens dessins.'}}
 save.addEventListener('click',()=>{if(!canvas.width||!canvas.height){box.textContent='La zone d’écriture n’est pas prête.';return}const image=canvas.toDataURL('image/png');drawings.push({title:'Lettre '+(document.getElementById('ctLetterName')?.textContent||'arabe'),date:new Date().toISOString(),image});drawings=drawings.slice(-12);persist()});render();
})();

/* TAHA — single ordered accordion curriculum for Arabic reading */
(function(){
 'use strict';
 const host=document.getElementById('ctTapReadingContent');if(!host||host.dataset.ready)return;host.dataset.ready='1';
 const letters=['ا','ب','ت','ث','ج','ح','خ','د','ذ','ر','ز','س','ش','ص','ض','ط','ظ','ع','غ','ف','ق','ك','ل','م','ن','ه','و','ي'];
 const groups=[
  {id:'fatha',name:'1. Fatḥa',ar:'الْفَتْحَةُ',sign:'ـَ',desc:'La fatḥa se place au-dessus de la lettre et donne le son bref « a ». Lis chaque lettre séparément : بَ = ba.',kind:'vowel',mark:'َ',samples:['بَ','تَ','ثَ','جَ','حَ','خَ'],question:'Quel son donne la fatḥa ?',answer:'a',choices:['a','i','ou'],words:['كَتَبَ','ذَهَبَ','فَتَحَ']},
  {id:'kasra',name:'2. Kasra',ar:'الْكَسْرَةُ',sign:'ـِ',desc:'La kasra se place sous la lettre et donne le son bref « i ». Exemple : بِ = bi.',kind:'vowel',mark:'ِ',question:'Quel son donne la kasra ?',answer:'i',choices:['a','i','ou'],words:['كِتَابٌ','مِفْتَاحٌ','بِسْمِ']},
  {id:'damma',name:'3. Ḍamma',ar:'الضَّمَّةُ',sign:'ـُ',desc:'La ḍamma se place au-dessus de la lettre et donne le son bref « ou/u ». Exemple : بُ = bou.',kind:'vowel',mark:'ُ',question:'Quel son donne la ḍamma ?',answer:'ou',choices:['a','i','ou'],words:['كُتُبٌ','رُسُلٌ','نُورٌ']},
  {id:'sukun',name:'4. Sukūn',ar:'السُّكُونُ',sign:'ـْ',desc:'Le sukūn indique que la consonne ne porte pas de voyelle brève. Lis la consonne sans ajouter « a », « i » ou « ou ».',kind:'sukun',mark:'ْ',question:'Que signifie le sukūn ?',answer:'Pas de voyelle brève',choices:['Voyelle longue','Pas de voyelle brève','Son « an »'],words:['أَبْ','مِنْ','يَكْتُبُ']},
  {id:'tanwin',name:'5. Tanwīn',ar:'التَّنْوِينُ',sign:'ـً ـٍ ـٌ',desc:'Trois formes à apprendre dans l’ordre : fatḥatayn « an », kasratayn « in », ḍammatayn « oun ». Le tanwīn s’entend à la fin du nom.',kind:'tanwin',question:'Quels sont les trois sons du tanwīn ?',answer:'an · in · oun',choices:['a · i · ou','an · in · oun','a · aa · ou'],subgroups:[{label:'Fatḥatayn ـً · an',mark:'ً',samples:['بًا','تًا','ثًا','جًا'],words:['كِتَابًا','قَلَمًا']},{label:'Kasratayn ـٍ · in',mark:'ٍ',samples:['بٍ','تٍ','ثٍ','جٍ'],words:['كِتَابٍ','قَلَمٍ']},{label:'Ḍammatayn ـٌ · oun',mark:'ٌ',samples:['بٌ','تٌ','ثٌ','جٌ'],words:['كِتَابٌ','قَلَمٌ']}],words:['كِتَابًا','كِتَابٍ','كِتَابٌ']},
  {id:'shadda',name:'6. Shadda',ar:'الشَّدَّةُ',sign:'ـّ',desc:'La shadda indique une consonne doublée. Apprends à lire la shadda avec chacune des trois voyelles courtes.',kind:'shadda',question:'Que signifie la shadda ?',answer:'Une consonne doublée',choices:['Une consonne doublée','Une voyelle longue','Une absence de son'],subgroups:[{label:'Shadda + fatḥa',mark:'َّ',samples:['بَّ','تَّ','ثَّ','جَّ'],words:['رَبَّنَا','إِنَّ']},{label:'Shadda + kasra',mark:'ِّ',samples:['بِّ','تِّ','ثِّ','جِّ'],words:['مُعَلِّمٌ','إِنِّي']},{label:'Shadda + ḍamma',mark:'ُّ',samples:['بُّ','تُّ','ثُّ','جُّ'],words:['حُبُّ','رُبُّ']}],words:['رَبَّنَا','مُعَلِّمٌ','إِنَّ']},
  {id:'madd',name:'7. Madd naturel',ar:'الْمَدُّ الطَّبِيعِيُّ',sign:'ا · و · ي',desc:'Le madd naturel allonge le son de deux temps : alif après fatḥa, wāw sākin après ḍamma, yāʾ sākin après kasra.',kind:'madd',question:'Combien de temps dure le madd naturel ?',answer:'Deux temps',choices:['Un temps','Deux temps','Six temps'],subgroups:[{label:'Alif après fatḥa · ā',mark:'ا',samples:['بَا','تَا','ثَا','جَا'],words:['قَالَ','بَابٌ']},{label:'Wāw après ḍamma · ū',mark:'و',samples:['بُو','تُو','ثُو','جُو'],words:['يَقُولُ','نُورٌ']},{label:'Yāʾ après kasra · ī',mark:'ي',samples:['بِي','تِي','ثِي','جِي'],words:['قِيلَ','كَبِيرٌ']}],words:['قَالَ','قِيلَ','يَقُولُ']},
  {id:'reading',name:'8. Syllabes et mots',ar:'الْمَقَاطِعُ وَالْكَلِمَاتُ',sign:'بَ بِ بُ',desc:'Assemble progressivement les lettres et les signes. Lis d’abord les syllabes, puis les mots entièrement vocalisés.',kind:'word',question:'Comment lit-on كَتَبَ ?',answer:'ka-ta-ba',choices:['ka-ta-ba','ki-ti-bi','kou-tou-bou'],subgroups:[{label:'Syllabes',mark:'',samples:['بَ','بِ','بُ','بَا','بِي','بُو'],words:['بَ · بِ · بُ','بَا · بِي · بُو']},{label:'Mots simples',mark:'',samples:['كَتَبَ','ذَهَبَ','فَتَحَ','جَلَسَ'],words:['كَتَبَ','ذَهَبَ','فَتَحَ','جَلَسَ']},{label:'Lecture progressive',mark:'',samples:['يَكْتُبُ','مَكْتَبٌ','مُعَلِّمٌ'],words:['يَكْتُبُ','مَكْتَبٌ','مُعَلِّمٌ']}],words:['كَتَبَ','يَكْتُبُ','مَكْتَبٌ']}
 ];
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const play=token=>{if(!('speechSynthesis'in window)){status.textContent='La lecture vocale arabe n’est pas disponible sur cet appareil.';return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(token);u.lang='ar-SA';u.rate=.68;const voice=speechSynthesis.getVoices().find(v=>/^ar([-_]|$)/i.test(v.lang));if(voice)u.voice=voice;speechSynthesis.speak(u);status.textContent='Écoute individuelle : '+token};
 const status=document.createElement('p');status.className='ct-folder-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.textContent='Choisis un dossier pour ouvrir la leçon. Chaque bouton audio lit un seul exemple.';
 const intro=document.createElement('div');intro.className='ct-folder-intro';intro.innerHTML='<h3>Parcours unique de lecture arabe</h3><p>Huit dossiers, dans l’ordre pédagogique. Ouvre uniquement la leçon que tu étudies : exemples, écoute et exercice sont réunis dans le même dossier.</p>';intro.append(status);host.append(intro);
 const renderSamples=(items,kind)=>'<div class="ct-folder-samples" lang="ar" dir="rtl">'+items.map((token,i)=>'<button type="button" data-play="'+esc(token)+'" aria-label="Écouter '+esc(token)+'"><span>'+esc(token)+'</span><small>'+String(i+1).padStart(2,'0')+' · Écouter</small></button>').join('')+'</div>';
 groups.forEach((g,index)=>{
  const details=document.createElement('details');details.className='ct-lesson-folder';details.dataset.folder=g.id;
  const summary=document.createElement('summary');summary.innerHTML='<span class="ct-folder-number">'+String(index+1).padStart(2,'0')+'</span><span class="ct-folder-title"><b>'+g.name+'</b><small lang="ar" dir="rtl">'+g.ar+' · '+g.sign+'</small></span><span class="ct-folder-open">Ouvrir</span>';
  const body=document.createElement('div');body.className='ct-folder-body';
  let content='<p class="ct-folder-explain">'+g.desc+'</p>';
  if(g.subgroups){content+=g.subgroups.map(sub=>{const mark=g.id==='madd'?(sub.mark==='ا'?'َا':sub.mark==='و'?'ُو':'ِي'):sub.mark;const tokens=letters.map(l=>l+mark);return '<section class="ct-folder-subgroup"><h5>'+sub.label+'</h5>'+renderSamples(tokens)+ '<div class="ct-folder-word-row" lang="ar" dir="rtl">'+sub.words.map(w=>'<button type="button" data-play="'+esc(w)+'">'+esc(w)+' 🔊</button>').join('')+'</div></section>'}).join('')}
  else if(g.kind==='madd'){content+=renderSamples(['بَا','تَا','بُو','تُو','بِي','تِي'])}
  else {const tokens=letters.map(l=>g.kind==='sukun'?(l==='ا'?'':l+'ْ'):l+(g.mark||'' )).filter(Boolean);content+='<h5>Les 28 lettres dans le même ordre</h5>'+renderSamples(tokens)}
  if(!g.subgroups)content+='<div class="ct-folder-word-row" lang="ar" dir="rtl">'+g.words.map(w=>'<button type="button" data-play="'+esc(w)+'">'+esc(w)+' 🔊</button>').join('')+'</div>';
  const exercise=document.createElement('div');exercise.className='ct-folder-exercise';exercise.innerHTML='<b>Exercice rapide</b><p>'+g.question+'</p><div class="ct-folder-choices">'+g.choices.map(choice=>'<button type="button" data-choice="'+esc(choice)+'">'+esc(choice)+'</button>').join('')+'</div><p class="ct-folder-feedback" role="status">Choisis une réponse.</p>';
  content+=exercise.outerHTML;body.innerHTML=content;details.append(summary,body);host.append(details);
 });
 host.addEventListener('click',ev=>{
  const audio=ev.target.closest('[data-play]');if(audio&&host.contains(audio)){play(audio.dataset.play);return}
  const choice=ev.target.closest('[data-choice]');if(choice&&host.contains(choice)){const folder=choice.closest('.ct-lesson-folder'),group=groups.find(g=>g.id===folder?.dataset.folder),feedback=folder?.querySelector('.ct-folder-feedback');if(!group||!feedback)return;const correct=choice.dataset.choice===group.answer;feedback.textContent=correct?'Très bien ! Bonne réponse.':'Réessaie. Relis l’explication et les exemples.';feedback.classList.toggle('is-correct',correct);folder.querySelectorAll('[data-choice]').forEach(b=>b.classList.toggle('is-selected',b===choice));}
 });
 host.querySelectorAll('.ct-lesson-folder').forEach(folder=>folder.addEventListener('toggle',()=>{if(folder.open)host.querySelectorAll('.ct-lesson-folder').forEach(other=>{if(other!==folder)other.open=false});}));
 const style=document.createElement('style');style.textContent='.ct-folder-intro{margin:12px 0 16px;padding:16px 18px;border-radius:14px;background:#eef7f2}.ct-folder-intro h3{margin:0 0 6px;color:var(--deep)}.ct-folder-intro p,.ct-folder-status{font-size:13px;line-height:1.65;color:var(--muted);margin:5px 0}.ct-lesson-folder{margin:9px 0;border:1px solid #d9e6dc;border-radius:14px;background:#fff;overflow:hidden}.ct-lesson-folder>summary{display:flex;align-items:center;gap:12px;list-style:none;cursor:pointer;padding:13px 15px;min-height:68px}.ct-lesson-folder>summary::-webkit-details-marker{display:none}.ct-folder-number{display:grid;place-items:center;flex:0 0 34px;height:34px;border-radius:10px;background:#e8f2e9;color:#145b43;font-weight:850}.ct-folder-title{display:grid;gap:3px;flex:1;min-width:0}.ct-folder-title b{color:var(--deep);font-size:14px}.ct-folder-title small{font:15px Amiri,serif;color:#6b7b70}.ct-folder-open{font-size:11px;color:#176044;font-weight:800}.ct-folder-open:after{content:"＋";margin-left:7px}.ct-lesson-folder[open]>summary{background:#f0f7f1;border-bottom:1px solid #d9e6dc}.ct-lesson-folder[open] .ct-folder-open:after{content:"−"}.ct-folder-body{padding:14px}.ct-folder-explain{margin:0 0 12px;font-size:13px;line-height:1.7;color:#53665a}.ct-folder-body h5{margin:12px 0 7px;color:var(--deep);font-size:13px}.ct-folder-samples{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:9px 0}.ct-folder-samples button{min-width:0;min-height:58px;display:grid;place-content:center;gap:2px;border:1px solid #e0e9e1;border-radius:10px;background:#fbfdfb}.ct-folder-samples button span{font:26px/1.35 Amiri,serif;color:#174b3b}.ct-folder-samples button small{font-size:9px;color:#758279}.ct-folder-word-row{display:flex;flex-wrap:wrap;gap:7px;margin:9px 0}.ct-folder-word-row button{padding:7px 10px;border:1px solid #dce8df;border-radius:9px;background:#f8fbf8;font:22px Amiri,serif;color:#174b3b}.ct-folder-subgroup{margin:12px 0;padding:10px;border:1px solid #e3ece4;border-radius:11px;background:#fbfdfb}.ct-folder-exercise{margin-top:16px;padding:13px;border-radius:12px;background:#eef6ef}.ct-folder-exercise>b{color:#145b43}.ct-folder-exercise p{font-size:13px;line-height:1.6}.ct-folder-choices{display:flex;flex-wrap:wrap;gap:7px}.ct-folder-choices button{padding:9px 13px;border:1px solid #cbded0;border-radius:9px;background:white;color:#174b3b;font-weight:700}.ct-folder-choices button.is-selected{border-color:#176044;background:#e0f0e4}.ct-folder-feedback{margin:8px 0 0;font-weight:700}.ct-folder-feedback.is-correct{color:#176044}@media(max-width:600px){.ct-folder-samples{grid-template-columns:repeat(4,minmax(0,1fr))}.ct-lesson-folder>summary{padding:11px 10px;gap:9px}.ct-folder-body{padding:11px}}';document.head.appendChild(style);
})();/* TAHA ACADEMY ONLINE — integrated Jitsi classrooms */
let tahaJitsiApi = null;
let tahaActiveCallRoom = null;
let tahaCallRoomsCache = [];
let tahaJitsiLoadPromise = null;

function tahaCallRandomHex(bytes=12){
 const values=new Uint8Array(bytes);
 crypto.getRandomValues(values);
 return Array.from(values,v=>v.toString(16).padStart(2,'0')).join('');
}
function tahaCallRoomUrl(room){
 return 'https://meet.jit.si/'+encodeURIComponent(room.room_name);
}
function tahaStudentCallLink(room){
 const url=new URL(window.location.origin+window.location.pathname);
 url.searchParams.set('tahaCall',room.id);
 url.hash='tahaOnlineCalls';
 return url.toString();
}
function tahaShareCallOnWhatsApp(room){
 const link=tahaStudentCallLink(room);
 const message='Bonjour, votre cours TAHA ACADEMY est prêt : '+(room.title||'Cours en direct')+'. Ouvrez ce lien, connectez-vous à votre compte élève TAHA ACADEMY, puis appuyez sur « Accéder au cours » : '+link;
 window.open('https://wa.me/?text='+encodeURIComponent(message),'_blank','noopener');
}
let tahaAutoJoinCallHandled=false;
function tahaCallEscape(value){
 return typeof escapeTaha==='function' ? escapeTaha(String(value??'')) : String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

let tahaLessonRecorder=null,tahaLessonChunks=[],tahaLessonStartedAt=null,tahaLessonCaptureStream=null;
async function tahaToggleLessonRecording(){
 const status=$('tahaCallStageStatus'),button=$('tahaLessonRecordButton');
 if(!currentTahaProfile||currentTahaProfile.role!=='admin'||!tahaActiveCallRoom){alert('Seul le professeur peut enregistrer une séance active.');return}
 if(tahaLessonRecorder&&tahaLessonRecorder.state==='recording'){button.disabled=true;button.textContent='Sauvegarde…';tahaLessonRecorder.stop();return}
 if(!navigator.mediaDevices?.getDisplayMedia||!window.MediaRecorder){alert('Enregistrement d’écran non pris en charge. Utilisez Chrome ou Edge sur ordinateur.');return}
 try{
  if(!confirm('Informez les participants et obtenez leur accord. Pour enregistrer le son, choisissez l’onglet du cours et activez « Partager le son de l’onglet » si proposé. Continuer ?'))return;
  tahaLessonCaptureStream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:20},audio:true});
  const mime=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'].find(x=>MediaRecorder.isTypeSupported(x))||'';
  tahaLessonChunks=[];tahaLessonStartedAt=new Date();
  tahaLessonRecorder=new MediaRecorder(tahaLessonCaptureStream,mime?{mimeType:mime}:undefined);
  tahaLessonRecorder.ondataavailable=e=>{if(e.data&&e.data.size)tahaLessonChunks.push(e.data)};
  tahaLessonRecorder.onerror=()=>{if(status)status.textContent='Erreur pendant l’enregistrement.'};
  tahaLessonRecorder.onstop=async()=>{
   const room=tahaActiveCallRoom,started=tahaLessonStartedAt;
   const blob=new Blob(tahaLessonChunks,{type:tahaLessonRecorder.mimeType||'video/webm'});
   tahaLessonCaptureStream?.getTracks().forEach(t=>t.stop());tahaLessonCaptureStream=null;tahaLessonRecorder=null;tahaLessonChunks=[];
   button.disabled=true;button.textContent='Sauvegarde…';
   try{
    if(!room)throw new Error('La séance est fermée.');
    const recipients=room.student_id?[room.student_id]:(window.tahaAdminStudents||[]).map(student=>student.id).filter(Boolean);
    if(!recipients.length)throw new Error('Aucun élève actif n’est disponible pour recevoir ce replay.');
    const folder=room.student_id?room.student_id:'group';
    const path=folder+'/'+room.id+'/taha-'+Date.now()+'.webm';
    const {error:upErr}=await tahaClient.storage.from('taha-course-recordings').upload(path,blob,{contentType:blob.type||'video/webm'});
    if(upErr)throw upErr;
    const rows=recipients.map(studentId=>({call_room_id:room.id,student_id:studentId,title:room.title||'Cours TAHA ACADEMY',recorded_at:started.toISOString(),duration_seconds:Math.round((Date.now()-started.getTime())/1000),storage_path:path,mime_type:blob.type||'video/webm',file_size_bytes:blob.size,created_by:currentTahaUser.id}));
    const {error:rowErr}=await tahaClient.from('taha_lesson_recordings').insert(rows);
    if(rowErr){await tahaClient.storage.from('taha-course-recordings').remove([path]);throw rowErr}
    if(status)status.textContent='Cours enregistré et sauvegardé dans le dossier de l’élève.';
    await loadTahaCallRooms();
   }catch(err){if(status)status.textContent='Sauvegarde impossible : '+(err.message||'erreur');alert('La vidéo n’a pas été sauvegardée : '+(err.message||''))}
   finally{button.disabled=false;button.textContent='● Enregistrer le cours'}
  };
  tahaLessonRecorder.start(1000);button.textContent='■ Arrêter et sauvegarder';
  if(status)status.textContent='Enregistrement actif. Partagez l’onglet du cours avec son audio si disponible.';
  tahaLessonCaptureStream.getVideoTracks()[0]?.addEventListener('ended',()=>{if(tahaLessonRecorder?.state==='recording')tahaLessonRecorder.stop()},{once:true});
 }catch(err){if(status)status.textContent='Enregistrement non démarré : '+(err.message||'autorisation refusée')}
}

function tahaLoadJitsiApi(){
 if(window.JitsiMeetExternalAPI)return Promise.resolve();
 if(tahaJitsiLoadPromise)return tahaJitsiLoadPromise;
 tahaJitsiLoadPromise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://meet.jit.si/external_api.js';
  script.async=true;
  script.dataset.tahaJitsi='true';
  script.onload=()=>window.JitsiMeetExternalAPI?resolve():reject(new Error('L’interface d’appel n’a pas pu être initialisée.'));
  script.onerror=()=>reject(new Error('Le service Jitsi est inaccessible. Vérifiez Internet puis réessayez.'));
  document.head.appendChild(script);
 });
 return tahaJitsiLoadPromise;
}
function tahaCallDisplayName(){
 const email=currentTahaUser?.email||'Participant TAHA';
 return email.includes('@')?email.split('@')[0]:email;
}
function tahaDisposeJitsi(){
 if(tahaJitsiApi){
  try{tahaJitsiApi.executeCommand('hangup')}catch(_){}
  try{tahaJitsiApi.dispose()}catch(_){}
 }
 tahaJitsiApi=null;
 tahaActiveCallRoom=null;
 const stage=$('tahaCallStage');
 if(stage)stage.hidden=true;
 const mount=$('tahaCallMount');
 if(mount)mount.innerHTML='';
}
async function tahaOpenJitsiRoom(room,isHost){
 const status=$('tahaCallStageStatus');
 const recordButton=$('tahaLessonRecordButton');
 const shareScreenButton=$('tahaCallShareScreen');
 if(shareScreenButton)shareScreenButton.hidden=room.mode==='audio';
 if(recordButton)recordButton.hidden=!isHost;
 const stage=$('tahaCallStage');
 const mount=$('tahaCallMount');
 if(!currentTahaUser||!currentTahaProfile){alert('Connectez-vous à votre compte TAHA ACADEMY pour accéder à cette salle.');return}
 tahaDisposeJitsi();
 $('tahaCallStageTitle').textContent=room.title||'Cours TAHA ACADEMY';
 stage.hidden=false;
 mount.innerHTML='<div class="taha-call-loading">Préparation de la salle d’appel…</div>';
 stage.scrollIntoView({behavior:'smooth',block:'start'});
 try{
  await tahaLoadJitsiApi();
  mount.innerHTML='';
  const audioOnly=room.mode==='audio';
  tahaActiveCallRoom=room;
  tahaJitsiApi=new window.JitsiMeetExternalAPI('meet.jit.si',{
   roomName:room.room_name,
   parentNode:mount,
   width:'100%',
   height:'100%',
   lang:'fr',
   userInfo:{displayName:tahaCallDisplayName()},
   configOverwrite:{
    prejoinPageEnabled:false,
    startWithAudioMuted:true,
    startWithVideoMuted:audioOnly,
    startAudioOnly:audioOnly,
    disableDeepLinking:true,
    enableWelcomePage:false,
    enableLobby:true,
    toolbarButtons:['microphone','camera','desktop','chat','raisehand','tileview','participants-pane','settings','hangup']
   },
   interfaceConfigOverwrite:{
    SHOW_JITSI_WATERMARK:true,
    SHOW_WATERMARK_FOR_GUESTS:true
   }
  });
  if(status)status.textContent=audioOnly?'Appel audio — activez votre microphone lorsque vous êtes prêt.':'Cours vidéo — vérifiez votre caméra et votre microphone.';
  tahaJitsiApi.addEventListener('videoConferenceJoined',()=>{
   if(status)status.textContent='Vous êtes connecté à la salle TAHA ACADEMY ONLINE.';
  });
  tahaJitsiApi.addEventListener('participantRoleChanged',event=>{
   if(isHost&&event?.role==='moderator'&&tahaJitsiApi){
    try{tahaJitsiApi.executeCommand('password',room.room_password);if(status)status.textContent='Salle lancée. Le code d’accès est affiché aux élèves autorisés dans leur tableau de bord.'}catch(_){}
   }
  });
  tahaJitsiApi.addEventListener('passwordRequired',()=>{
   if(status)status.textContent='Cette salle demande son code d’accès. Copiez le code affiché sur la fiche de séance et saisissez-le dans la fenêtre Jitsi.';
  });
  tahaJitsiApi.addEventListener('readyToClose',tahaDisposeJitsi);
  tahaJitsiApi.addEventListener('videoConferenceLeft',tahaDisposeJitsi);
 }catch(err){
  if(status)status.textContent='Intégration indisponible : '+(err?.message||'erreur de connexion');
  mount.innerHTML='<p class="taha-call-error">La salle intégrée ne répond pas. Vous pouvez réessayer ou ouvrir le service d’appel dans un nouvel onglet.</p><a class="primary-btn" href="'+tahaCallRoomUrl(room)+'" target="_blank" rel="noopener noreferrer">Ouvrir la salle Jitsi</a>';
 }
}
async function loadTahaCallRooms(){
 const list=$('tahaCallRoomList');
 if(!list||!tahaClient||!currentTahaUser||!currentTahaProfile)return;
 const isAdmin=['admin'].includes(currentTahaProfile.role);
 const adminBox=$('tahaCallAdmin');
 if(adminBox)adminBox.hidden=!isAdmin;
 const select=$('tahaCallStudentTarget');
 if(isAdmin&&select){
  const current=select.value;
  const students=window.tahaAdminStudents||[];
  select.innerHTML='<option value="">Tous les élèves actifs</option>'+students.map(s=>'<option value="'+tahaCallEscape(s.id)+'">'+tahaCallEscape(s.full_name||'Élève')+'</option>').join('');
  if(students.some(s=>s.id===current))select.value=current;
 }
 list.innerHTML='<p>Chargement des séances…</p>';
 const {data,error}=await tahaClient.from('taha_call_rooms')
  .select('id,title,student_id,room_name,room_password,mode,status,scheduled_at,started_at,ended_at,created_at,recording_provider,recording_status,recording_url,duration_seconds,recording_consent_required')
  .order('created_at',{ascending:false}).limit(60);
 if(error){list.innerHTML='<p class="taha-call-error">Impossible de charger les appels : '+tahaCallEscape(error.message)+'</p>';return}
 tahaCallRoomsCache=data||[];
 const roomIds=tahaCallRoomsCache.map(r=>r.id);
 let lessonRecordings=[];
 if(roomIds.length){
  const {data:recs}=await tahaClient.from('taha_lesson_recordings').select('id,call_room_id,student_id,title,recorded_at,storage_path').in('call_room_id',roomIds).order('recorded_at',{ascending:false});
  lessonRecordings=recs||[];
  for(const rec of lessonRecordings){const {data:signed}=await tahaClient.storage.from('taha-course-recordings').createSignedUrl(rec.storage_path,3600);rec.play_url=signed?.signedUrl||null}
 }
 const recordingsByRoom=new Map();
 lessonRecordings.forEach(rec=>{if(!recordingsByRoom.has(rec.call_room_id))recordingsByRoom.set(rec.call_room_id,[]);recordingsByRoom.get(rec.call_room_id).push(rec)});
 const studentNames=new Map((window.tahaAdminStudents||[]).map(s=>[s.id,s.full_name]));
 const visible=isAdmin?tahaCallRoomsCache:tahaCallRoomsCache.filter(r=>r.status!=='ended'||(recordingsByRoom.get(r.id)||[]).length>0);
 if(!visible.length){list.innerHTML='<div class="taha-call-empty"><span>🎓</span><b>Aucun cours en direct pour le moment</b><p>Votre professeur publiera ici le lien d’accès à votre prochaine séance.</p></div>';return}
 list.innerHTML=visible.map(room=>{
  const date=room.scheduled_at?new Date(room.scheduled_at).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'}):'Date à définir';
  const actualStart=room.started_at?new Date(room.started_at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'';
  const actualEnd=room.ended_at?new Date(room.ended_at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}):'';
  const elapsed=Number(room.duration_seconds||0);
  const durationLabel=elapsed?Math.floor(elapsed/60)+' min '+(elapsed%60)+' s':'';
  const recordingLabel=room.recording_status==='available'&&room.recording_url?'Enregistrement disponible':room.recording_status==='failed'?'Enregistrement échoué':'Vidéo non configurée';
  const savedRecordings=recordingsByRoom.get(room.id)||[];
  const uniqueSavedRecordings=[...new Map(savedRecordings.map(rec=>[rec.storage_path,rec])).values()];
  const recordingLink=uniqueSavedRecordings.map(rec=>rec.play_url?'<a class="secondary-btn" href="'+tahaCallEscape(rec.play_url)+'" target="_blank" rel="noopener noreferrer">▶ Réviser le cours ('+new Date(rec.recorded_at).toLocaleDateString('fr-FR')+')</a>':'').join('');
  const mode=room.mode==='audio'?'Appel audio':'Appel vidéo';
  const target=room.student_id?(studentNames.get(room.student_id)||'Cours individuel'):'Tous les élèves';
  const statusLabel=room.status==='live'?'En direct':room.status==='ended'?'Terminée':'Programmée';
  const action=isAdmin
   ? (room.status==='ended'?'':'<button class="primary-btn" type="button" data-call-launch="'+room.id+'">'+(room.status==='live'?'Rejoindre la salle':'Lancer le cours')+'</button><button class="secondary-btn" type="button" data-call-share="'+room.id+'">Partager sur WhatsApp</button><button class="secondary-btn" type="button" data-call-end="'+room.id+'">Terminer</button>')
   : (room.status==='live'?'<button class="primary-btn" type="button" data-call-join="'+room.id+'">Accéder au cours</button>':'<span class="taha-call-wait">En attente du professeur</span>');
  return '<article class="taha-call-room-card"><div class="taha-call-room-top"><span class="taha-call-status '+room.status+'">'+statusLabel+'</span><span>'+mode+'</span></div><h5>'+tahaCallEscape(room.title)+'</h5><p>'+tahaCallEscape(date)+' · '+tahaCallEscape(target)+'</p><p class="taha-call-session-time">'+(actualStart?'Début réel : '+actualStart:'')+(actualEnd?' · Fin : '+actualEnd:'')+(durationLabel?' · Durée : '+durationLabel:'')+'</p><p class="taha-call-recording-state">'+tahaCallEscape(recordingLabel)+'</p>'+recordingLink+'<div class="taha-call-passcode"><span>Code de la salle</span><b>'+tahaCallEscape(room.room_password)+'</b><button class="text-btn" type="button" data-call-copy="'+room.id+'">Copier le code</button></div><div class="taha-call-room-actions">'+action+'</div></article>';
 }).join('');
 list.querySelectorAll('[data-call-launch]').forEach(btn=>btn.addEventListener('click',async()=>{
  const room=tahaCallRoomsCache.find(x=>x.id===btn.dataset.callLaunch);if(!room)return;
  btn.disabled=true;
  const {error:updateError}=await tahaClient.from('taha_call_rooms').update({status:'live',started_at:room.started_at||new Date().toISOString()}).eq('id',room.id);
  if(updateError){btn.disabled=false;alert('Impossible de lancer la séance : '+updateError.message);return}
  room.status='live';room.started_at=room.started_at||new Date().toISOString();
  await loadTahaCallRooms();
  await tahaOpenJitsiRoom(room,true);
 }));
 list.querySelectorAll('[data-call-join]').forEach(btn=>btn.addEventListener('click',async()=>{
  const room=tahaCallRoomsCache.find(x=>x.id===btn.dataset.callJoin);if(!room)return;
  await tahaOpenJitsiRoom(room,false);
 }));
 list.querySelectorAll('[data-call-share]').forEach(btn=>btn.addEventListener('click',()=>{
  const room=tahaCallRoomsCache.find(x=>x.id===btn.dataset.callShare);if(room)tahaShareCallOnWhatsApp(room);
 }));
 const requestedCallId=new URLSearchParams(window.location.search).get('tahaCall');
 if(!isAdmin&&requestedCallId&&!tahaAutoJoinCallHandled){
  const requestedRoom=tahaCallRoomsCache.find(x=>x.id===requestedCallId);
  if(requestedRoom){
   tahaAutoJoinCallHandled=true;
   if(requestedRoom.status==='live')setTimeout(()=>tahaOpenJitsiRoom(requestedRoom,false),350);
   else{const s=$('tahaCallListHelp');if(s)s.textContent='Le lien est reconnu. Le professeur doit d’abord lancer cette séance ; revenez sur ce lien ensuite.';}
  }else{
   const s=$('tahaCallListHelp');if(s)s.textContent='Ce lien ne correspond à aucune séance accessible avec ce compte. Vérifiez que vous êtes connecté au bon compte élève.';
  }
 }
 list.querySelectorAll('[data-call-end]').forEach(btn=>btn.addEventListener('click',async()=>{
  const room=tahaCallRoomsCache.find(x=>x.id===btn.dataset.callEnd);if(!room||!confirm('Terminer et fermer cette séance dans TAHA ACADEMY ?'))return;
  btn.disabled=true;
  const {error:updateError}=await tahaClient.from('taha_call_rooms').update({status:'ended',ended_at:new Date().toISOString(),duration_seconds:room.started_at?Math.max(0,Math.round((Date.now()-new Date(room.started_at).getTime())/1000)):null}).eq('id',room.id);
  if(updateError){btn.disabled=false;alert('Impossible de terminer la séance : '+updateError.message);return}
  if(tahaActiveCallRoom?.id===room.id)tahaDisposeJitsi();
  await loadTahaCallRooms();
 }));
 list.querySelectorAll('[data-call-copy]').forEach(btn=>btn.addEventListener('click',async()=>{
  const room=tahaCallRoomsCache.find(x=>x.id===btn.dataset.callCopy);if(!room)return;
  try{await navigator.clipboard.writeText(room.room_password);btn.textContent='Code copié';}
  catch(_){alert('Code de la salle : '+room.room_password)}
 }));
}
$('tahaCallCreateForm')?.addEventListener('submit',async event=>{
 event.preventDefault();
 if(!currentTahaUser||!currentTahaProfile||!['admin'].includes(currentTahaProfile.role)){alert('Seul l’administrateur peut organiser une séance.');return}
 const form=event.currentTarget,button=$('tahaCallCreateButton'),status=$('tahaCallCreateStatus');
 const values=Object.fromEntries(new FormData(form).entries());
 if(button)button.disabled=true;if(status)status.textContent='Création de la séance…';
 const scheduled=values.scheduled_at?new Date(values.scheduled_at).toISOString():null;
 const room={
  title:String(values.title||'Cours TAHA ACADEMY').trim(),
  student_id:values.student_id||null,
  room_name:'taha-academy-'+tahaCallRandomHex(16),
  room_password:tahaCallRandomHex(7),
  mode:values.mode==='audio'?'audio':'video',
  status:'scheduled',
  scheduled_at:scheduled,
  created_by:currentTahaUser.id
 };
 const {error}=await tahaClient.from('taha_call_rooms').insert(room);
 if(error){if(status)status.textContent='Création impossible : '+error.message;}
 else{form.reset();if(status)status.textContent='Séance créée. Appuyez sur « Lancer le cours » pour ouvrir la salle ; les élèves verront ensuite le bouton « Accéder au cours ». Vous devez lancer la salle en premier.';await loadTahaCallRooms();}
 if(button)button.disabled=false;
});
$('tahaCallRefresh')?.addEventListener('click',loadTahaCallRooms);
$('tahaCallLeave')?.addEventListener('click',tahaDisposeJitsi);
$('tahaCallShareScreen')?.addEventListener('click',()=>{
 if(!tahaJitsiApi||!tahaActiveCallRoom){const s=$('tahaCallStageStatus');if(s)s.textContent='Rejoignez d’abord une salle de cours.';return}
 if(!navigator.mediaDevices?.getDisplayMedia){const s=$('tahaCallStageStatus');if(s)s.textContent='Le partage d’écran n’est pas pris en charge par ce navigateur. Essayez Chrome ou Edge sur ordinateur.';return}
 try{tahaJitsiApi.executeCommand('toggleShareScreen');const s=$('tahaCallStageStatus');if(s)s.textContent='Demande de partage d’écran envoyée. Choisissez la fenêtre ou l’onglet à partager.';}
 catch(err){const s=$('tahaCallStageStatus');if(s)s.textContent='Partage indisponible : '+(err?.message||'vérifiez les autorisations du navigateur')}
});
const tahaOriginalLoadSession=loadTahaSession;
loadTahaSession=async function(...args){
 await tahaOriginalLoadSession(...args);
 if(currentTahaUser&&currentTahaProfile)await loadTahaCallRooms();
 else if($('tahaOnlineCalls'))$('tahaOnlineCalls').hidden=true;
};
$('tahaLessonRecordButton')?.addEventListener('click',tahaToggleLessonRecording);
window.addEventListener('beforeunload',()=>{if(tahaLessonRecorder?.state==='recording')tahaLessonRecorder.stop();tahaDisposeJitsi()});

/* Compact dashboard drawer and single-module navigation */
(function(){
 const drawer=$('dashboardSidebar'),toggle=$('dashboardMenuToggle'),backdrop=$('dashboardSidebarBackdrop');
 const close=()=>{if(drawer)drawer.hidden=true;if(backdrop)backdrop.hidden=true;if(toggle)toggle.setAttribute('aria-expanded','false')};
 const open=()=>{if(drawer)drawer.hidden=false;if(backdrop)backdrop.hidden=false;if(toggle)toggle.setAttribute('aria-expanded','true')};
 toggle?.addEventListener('click',()=>drawer?.hidden?open():close());
 $('dashboardMenuClose')?.addEventListener('click',close);
 backdrop?.addEventListener('click',close);
 document.querySelectorAll('[data-dashboard-link]').forEach(link=>link.addEventListener('click',()=>{
  const target=$(link.dataset.dashboardLink),admin=$('adminTools');
  if(target&&admin){if(admin.contains(target)){const root=[...admin.children].find(child=>child===target||child.contains(target));if(root)[...admin.children].forEach(child=>{child.hidden=child!==root});}else{[...admin.children].forEach(child=>{child.hidden=true});}}
  close();
  if(target){setTimeout(()=>target.scrollIntoView({behavior:'smooth',block:'start'}),80)}
 }));
 $('dashboardShowAll')?.addEventListener('click',()=>{const admin=$('adminTools');if(admin)[...admin.children].forEach(child=>child.hidden=false);close();admin?.scrollIntoView({behavior:'smooth',block:'start'})});
 document.querySelectorAll('.dashboard-quicklinks a').forEach(link=>link.addEventListener('click',()=>{
  const id=(link.getAttribute('href')||'').slice(1),target=$(id),admin=$('adminTools');
  if(target&&admin?.contains(target)){const root=[...admin.children].find(child=>child===target||child.contains(target));if(root)[...admin.children].forEach(child=>child.hidden=child!==root)}
 }));
})();
