
// Synchronisation Quran : minutages exacts des lettres, puis mots, puis versets.
function buildEstimatedQuranLetterTimings(reader,surah,ayahRows,startVerse,endVerse,wordRows=[]){
 const rows=[],ayahMap=new Map(),wordMap=new Map();
 const values=(x,kind)=>Array.isArray(x)?x:kind==='ayah'?[x.ayah??x.ayah_number??x.number,x.start_ms??x.start??x.from,x.end_ms??x.end??x.to]:[x.ayah??x.ayah_number,x.word_position??x.word,x.start_ms??x.start??x.from,x.end_ms??x.end??x.to];
 (Array.isArray(ayahRows)?ayahRows:[]).forEach(x=>{const a=values(x,'ayah'),n=Number(a[0]),s=Number(a[1]),e=Number(a[2]);if(Number.isInteger(n)&&n>=startVerse&&n<=endVerse&&Number.isFinite(s)&&Number.isFinite(e)&&e>s)ayahMap.set(n,[s,e]);});
 (Array.isArray(wordRows)?wordRows:[]).forEach(x=>{const a=values(x,'word'),n=Number(a[0]),w=Number(a[1]),s=Number(a[2]),e=Number(a[3]);if(Number.isInteger(n)&&n>=startVerse&&n<=endVerse&&Number.isInteger(w)&&Number.isFinite(s)&&Number.isFinite(e)&&e>s)wordMap.set(n+':'+w,[s,e]);});
 const nums=new Set([...ayahMap.keys(),...Array.from(wordMap.keys(),k=>Number(k.split(':')[0]))]);
 for(const ayah of nums){const verse=reader?.querySelector('[data-quran-surah="'+surah+'"][data-quran-ayah="'+ayah+'"]');if(!verse)continue;const words=[...verse.querySelectorAll('.quran-live-word')];words.forEach((node,i)=>{const w=Number(node.dataset.quranWord)||i+1;let range=wordMap.get(ayah+':'+w);if(!range&&ayahMap.has(ayah)){const whole=ayahMap.get(ayah),count=Math.max(1,words.length);range=[whole[0]+(whole[1]-whole[0])*i/count,whole[0]+(whole[1]-whole[0])*(i+1)/count];}if(!range)return;const letters=[...node.querySelectorAll('.quran-live-letter')],letterCount=Math.max(1,letters.length||splitTahaArabicGraphemes(node.textContent).length),duration=range[1]-range[0];for(let letter=0;letter<letterCount;letter++)rows.push([ayah,w,letter,range[0]+duration*letter/letterCount,range[0]+duration*(letter+1)/letterCount]);});}
 return rows;
}
async function loadQuranRecitationSync(code,surah,startVerse,endVerse,reader,preferredStyle,reciterCode){
 const api='https://api.mp3quran.net/v4';
 const asArray=value=>Array.isArray(value)?value:[];
 const read=async selectedCode=>{
  const recitationPath=String(selectedCode).split('/').map(part=>encodeURIComponent(part)).join('/');
  const base=api+'/recitations/'+recitationPath+'/surahs/'+surah;
  const range='ayah='+startVerse+'-'+endVerse+'&all=true';const requests=await Promise.allSettled([fetch(base),fetch(base+'/letter-timings?'+range),fetch(base+'/word-timings?'+range),fetch(base+'/ayah-timings?'+range)]);
  const json=async r=>r.status==='fulfilled'&&r.value.ok?await r.value.json().catch(()=>({data:{}})):{data:{}};
  const [audio,letters,words,ayahs]=await Promise.all(requests.map(json));
  const letterData=letters.data||{},wordData=words.data||{},ayahData=ayahs.data||{};
  const rawLetters=asArray(letterData.letters||letterData.timings||letterData.rows);
  let rows=rawLetters.map(x=>Array.isArray(x)?x:[x.ayah??x.ayah_number,x.word_position??x.word,x.letter_index??x.letter,x.start_ms??x.start,x.end_ms??x.end]).filter(x=>Number(x[0])>=startVerse&&Number(x[0])<=endVerse&&Number.isFinite(Number(x[3]))&&Number.isFinite(Number(x[4]))&&Number(x[4])>Number(x[3]));
  if(!rows.length)rows=buildEstimatedQuranLetterTimings(reader,surah,ayahData.ayahs||ayahData.timings||[],startVerse,endVerse,wordData.words||wordData.timings||[]);
  const file=audio.data?.files?.original?.url||audio.data?.file?.url||audio.data?.url||'';
  return {audioUrl:file,rows,code:selectedCode};
 };
 const result=await read(code);
 if(result.audioUrl&&result.rows.length)return result;
 // Le catalogue peut omettre coverage.surahs : on essaie les versions du même réciteur
 // sans éliminer prématurément celles dont les métadonnées de couverture sont absentes.
 try{
  const person=String(reciterCode||String(code||'').split('/')[0]);
  const urls=[api+'/recitations?reciter='+encodeURIComponent(person)+'&all=true',api+'/recitations?reciter='+encodeURIComponent(person)+'&has=ayah_timings&all=true'];
  const catalogues=await Promise.all(urls.map(url=>fetch(url).then(r=>r.ok?r.json():null).catch(()=>null)));
  const items=catalogues.flatMap(p=>asArray(p?.data));
  const unique=[...new Map(items.map(item=>[item.code||item.recitation_code,item])).values()].filter(item=>item.code||item.recitation_code);
  unique.sort((a,b)=>Number(b.style===preferredStyle)-Number(a.style===preferredStyle));
  for(const item of unique){const candidate=item.code||item.recitation_code;if(candidate===code)continue;const alt=await read(candidate);if(alt.audioUrl&&alt.rows.length)return {...alt,autoSelected:true};}
 }catch(error){console.warn('Recherche de récitation synchronisée impossible',error);}
 return result;
}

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
 {title:'La prière funéraire (ṣalāt al-janāza)',category:'Prière',intro:'La prière funéraire est une prière particulière accomplie pour le musulman décédé.',steps:['Se tenir debout lorsque l’on en a la capacité.','Formuler l’intention de prier pour le défunt.','Prononcer les takbīr selon la modalité enseignée.','Faire les invocations pour le défunt.','Terminer par le salām selon la pratique étudiée.'],note:'Les formulations, positions et divergences de détail sont expliquées dans le cours de fiqh.'}
];
let activeLetter=0, activeLesson=0, quizIndex=1, shapeIndex=1, activeLetterGroup='all';
const letterForms=[
['ا','ا','ـا','ـا'],['ب','بـ','ـبـ','ـب'],['ت','تـ','ـتـ','ـت'],['ث','ثـ','ـثـ','ـث'],['ج','جـ','ـجـ','ـج'],['ح','حـ','ـحـ','ـح'],['خ','خـ','ـخـ','ـخ'],
['د','د','ـد','ـد'],['ذ','ذ','ـذ','ـذ'],['ر','ر','ـر','ـر'],['ز','ز','ـز','ـز'],['س','سـ','ـسـ','ـس'],['ش','شـ','ـشـ','ـش'],['ص','صـ','ـصـ','ـص'],
['ض','ضـ','ـضـ','ـض'],['ط','طـ','ـطـ','ـط'],['ظ','ظـ','ـظـ','ـظ'],['ع','عـ','ـعـ','ـع'],['غ','غـ','ـغـ','ـغ'],['ف','فـ','ـفـ','ـف'],['ق','قـ','ـقـ','ـق'],
['ك','كـ','ـكـ','ـك'],['ل','لـ','ـلـ','ـل'],['م','مـ','ـمـ','ـم'],['ن','نـ','ـنـ','ـن'],['ه','هـ','ـهـ','ـه'],['و','و','ـو','ـو'],['ي','يـ','ـيـ','ـي']
];
const $=id=>document.getElementById(id);
const tahaStudentEntryParams=new URLSearchParams(window.location.search);
// Une validation du code élève n'est valable que pour le chargement courant de la page.
let tahaStudentCodeVerifiedThisLoad=false;

// Sur la page d'accueil, un code élève doit pouvoir être validé sans mot de passe.
// Le champ est rendu facultatif dès la saisie, avant la validation native du formulaire.
function syncTahaStudentCodeLogin(){
 const identifier=$('loginEmail'),password=$('loginPassword');
 if(!identifier||!password)return;
 const value=identifier.value.trim();
 const studentCodeMode=tahaStudentEntryParams.get('espace')==='eleve'||/^\d{6}$/.test(value)||/^TAHA-[A-Z0-9]{8}$/i.test(value);
 const passwordLabel=password.closest('label');
 if(passwordLabel)passwordLabel.hidden=studentCodeMode;
 password.required=!studentCodeMode;
 if(studentCodeMode)password.value='';
}
$('loginEmail')?.addEventListener('input',syncTahaStudentCodeLogin);
syncTahaStudentCodeLogin();
if(tahaStudentEntryParams.has('student_code')||tahaStudentEntryParams.has('call')||tahaStudentEntryParams.get('espace')==='eleve'){
 document.body.classList.add('taha-student-entry');
 if(tahaStudentEntryParams.has('call'))document.body.classList.add('taha-call-entry');
}


// Connexion prioritaire : enregistrée avant les autres initialisations de la page.
$('loginForm')?.addEventListener('submit',async e=>{
 e.preventDefault();
 const form=e.currentTarget,button=form.querySelector('button[type="submit"]');
 const rawIdentifier=$('loginEmail').value.trim();
 const studentPortalEntry=tahaStudentEntryParams.get('espace')==='eleve';
 const isSixDigitPin=/^\d{6}$/.test(rawIdentifier);
 const isLegacyStudentCode=/^TAHA-[A-Z0-9]{8}$/i.test(rawIdentifier);
 // Keep the two panels mutually exclusive while authentication is in progress.
 $('dashboardPanel').hidden=true;
 $('authPanel').hidden=false;
 if(studentPortalEntry||isSixDigitPin||isLegacyStudentCode)$('loginEmail').value='';
 if(button)button.disabled=true;
 setAuthMessage('Connexion sécurisée en cours…');
 try{
  await ensureTahaClient();
  if(studentPortalEntry&&!isSixDigitPin&&!isLegacyStudentCode)throw new Error('Saisissez votre code secret à 6 chiffres.');
  const phoneDigits=rawIdentifier.replace(/\D/g,'');
  const normalizedPhone=phoneDigits.startsWith('221')?phoneDigits.slice(3):phoneDigits;
  const isFounderPhone=normalizedPhone==='786070768';
  const identifier=isFounderPhone?'salljunior17@gmail.com':(isSixDigitPin?rawIdentifier:(isLegacyStudentCode?rawIdentifier.toUpperCase():rawIdentifier.toLowerCase()));
  const password=$('loginPassword').value;
  if(studentPortalEntry||isSixDigitPin||isLegacyStudentCode){
   const response=await fetch(TAHA_SUPABASE_URL+'/functions/v1/student-code-login',{
    method:'POST',
    headers:{'Content-Type':'application/json','apikey':TAHA_SUPABASE_KEY},
    body:JSON.stringify({student_code:identifier})
   });
   const result=await response.json().catch(()=>({}));
   if(!response.ok||!result.success||!result.session)throw new Error(result.error||'Code élève incorrect.');
   // Déverrouiller uniquement après validation serveur du code élève, dans cet onglet et ce chargement.
   tahaStudentCodeVerifiedThisLoad=true;
   const {data,error}=await tahaClient.auth.setSession({access_token:result.session.access_token,refresh_token:result.session.refresh_token});
   if(error)throw error;
   if(!data?.session)throw new Error('La session élève n’a pas pu être ouverte. Réessayez.');
  }else{
   const {data,error}=await tahaClient.auth.signInWithPassword({email:identifier,password});
   if(error)throw error;
   if(!data?.session)throw new Error('Aucune session n’a été créée. Réessayez.');
  }
  await loadTahaSession();
  if(!currentTahaProfile){
   $('dashboardPanel').hidden=true;$('authPanel').hidden=false;
   setAuthMessage('Connexion reçue, mais votre profil TAHA n’est pas associé. Contactez l’administrateur.');
  }else if(['student','parent'].includes(currentTahaProfile.role)){
   // After a verified student code, remove every trace of the credential and show only the personal workspace.
   $('loginEmail').value='';$('loginPassword').value='';
   $('authPanel').hidden=true;$('dashboardPanel').hidden=false;
   const authMessage=$('authMessage');if(authMessage)authMessage.textContent='';
  }
 }catch(err){
  $('dashboardPanel').hidden=true;$('authPanel').hidden=false;
  const message=String(err?.message||'Erreur inconnue');
  setAuthMessage('Connexion impossible : '+message);
 }finally{if(button)button.disabled=false}
});

function tahaWhatsAppNumber(value){let n=String(value||'').replace(/[^0-9]/g,'');if(n.startsWith('00'))n=n.slice(2);if(n.length===9&&/^[37]/.test(n))n='221'+n;return n.length>=11&&n.startsWith('221')?n:n;}
function buildTahaStudentAccessUrl(studentCode){
 // Lien d'accès sans code dans l'URL : l'élève saisit lui-même son code puis le vérifie.
 return 'https://taha-academy-sigma.vercel.app/?espace=eleve#espace-eleves';
}
(function configureStudentLogin(){
 const studentEntry=tahaStudentEntryParams.get('espace')==='eleve';
 if(studentEntry){
  const label=$('loginIdentifierLabel');
  if(label){const labelText=Array.from(label.childNodes).find(node=>node.nodeType===Node.TEXT_NODE);if(labelText)labelText.nodeValue='Code élève ';else label.insertBefore(document.createTextNode('Code élève '),label.firstChild);label.setAttribute('aria-label','Code élève');}
  const field=$('loginEmail');
  if(field){field.value='';field.placeholder='Code secret à 6 chiffres';field.autocomplete='one-time-code';field.inputMode='text';field.maxLength=13;field.removeAttribute('pattern');field.setAttribute('aria-label','Code secret à 6 chiffres');}
  const password=$('loginPassword');
  if(password){password.required=false;password.disabled=true;password.closest('label')?.setAttribute('hidden','');}
  const submit=$('loginForm')?.querySelector('button[type="submit"]');
  if(submit)submit.textContent='Vérifier le code et accéder';
  const form=$('loginForm');
  if(form&&!$('studentCodeOnlyNote')){const note=document.createElement('p');note.id='studentCodeOnlyNote';note.className='student-code-only-note';note.textContent='Saisissez votre code secret à 6 chiffres. Vous pouvez aussi le coller directement depuis WhatsApp. Après validation, votre boîte personnelle s’ouvre.';form.insertBefore(note,submit);}
  if(form&&field&&!$('studentCodePasteBtn')){
   const paste=document.createElement('button');paste.type='button';paste.id='studentCodePasteBtn';paste.className='secondary-btn';paste.textContent='📋 Coller mon code élève';
   paste.addEventListener('click',async()=>{
    try{
     if(!navigator.clipboard?.readText)throw new Error('paste');
     const copied=(await navigator.clipboard.readText()).trim();
     if(!copied)throw new Error('empty');
     field.value=copied.replace(/[^0-9A-Za-z-]/g,'').slice(0,13);
     field.dispatchEvent(new Event('input',{bubbles:true}));
     field.focus();
     const message=$('authMessage');if(message)message.textContent='Code collé. Appuyez sur « Vérifier le code et accéder ».';
    }catch(_){
     field.focus();field.select();
     const message=$('authMessage');if(message)message.textContent='Appuyez dans le champ du code, maintenez votre doigt, puis choisissez « Coller ».';
    }
   });
   field.parentElement.insertAdjacentElement('afterend',paste);
  }
  if(form&&submit&&!$('studentInstallAppBtn')){const install=document.createElement('button');install.type='button';install.id='studentInstallAppBtn';install.className='secondary-btn';install.textContent='Installer l’application TAHA';install.addEventListener('click',()=>window.installTahaApp?.());form.insertBefore(install,submit);}
  if(form)form.scrollIntoView({block:'center'});
  // Aucune connexion automatique : le code doit être saisi et validé par l'élève.
 }
})();

function renderLetters(){
 const grid=$('letterGrid'),tabs=$('alphabetClassTabs');
 const ranges=activeLetterGroup==='all'?[0,28]:[Number(activeLetterGroup)*7,Number(activeLetterGroup)*7+7];
 const shown=letters.map((l,i)=>({l,i})).filter(x=>x.i>=ranges[0]&&x.i<ranges[1]);
 grid.innerHTML=shown.map(({l,i})=>'<button type="button" class="letter '+(i===activeLetter?'active':'')+'" data-letter="'+i+'" aria-label="Lettre '+(i+1)+' : '+l[1]+'" aria-pressed="'+(i===activeLetter)+'"><span class="letter-order">'+(i+1)+'</span>'+l[0]+'</button>').join('');
 grid.querySelectorAll('[data-letter]').forEach(b=>b.addEventListener('click',()=>selectLetter(+b.dataset.letter)));
 if(tabs&&!tabs.dataset.bound){
  tabs.dataset.bound='1';
  tabs.addEventListener('click',event=>{
   const button=event.target.closest('[data-letter-group]');
   if(!button)return;
   activeLetterGroup=button.dataset.letterGroup;
   if(activeLetterGroup!=='all'){
    const first=Number(activeLetterGroup)*7;
    if(activeLetter<first||activeLetter>=first+7)activeLetter=first;
   }
   tabs.querySelectorAll('[data-letter-group]').forEach(tab=>{const active=tab===button;tab.classList.toggle('active',active);tab.setAttribute('aria-pressed',String(active));});
   renderLetters();
  });
 }
 tabs?.querySelectorAll('[data-letter-group]').forEach(b=>{const active=b.dataset.letterGroup===activeLetterGroup;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
 $('alphabetGroupLabel').textContent=activeLetterGroup==='all'?'Les 28 lettres, dans l’ordre':'Classe '+(Number(activeLetterGroup)+1)+' · lettres '+(ranges[0]+1)+' à '+ranges[1];
 $('alphabetGroupCount').textContent=shown.length+' lettres';
 selectLetter(activeLetter);
}
function selectLetter(i){activeLetter=i;const l=letters[i],f=letterForms[i];$('bigLetter').textContent=l[0];$('letterName').textContent=l[1];$('letterHint').textContent='Lettre '+(i+1)+' sur 28 : '+l[1]+'. Écoutez son nom, observez ses quatre formes et entraînez-vous à les reconnaître.';document.querySelectorAll('.letter').forEach(b=>{const active=Number(b.dataset.letter)===i;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});$('letterForms').innerHTML=[['Isolée',f[0]],['Début',f[1]],['Milieu',f[2]],['Fin',f[3]]].map(x=>'<div class="form-card"><span>'+x[0]+'</span><strong>'+x[1]+'</strong><button type="button" data-say="'+x[1]+'" aria-label="Écouter la forme">🔊 Écouter</button></div>').join('');document.querySelectorAll('[data-say]').forEach(b=>b.addEventListener('click',()=>speak(b.dataset.say)));}
function speak(text){if(!('speechSynthesis'in window)){alert('La lecture audio n’est pas disponible sur cet appareil.');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.75;const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('ar'));if(voice)u.voice=voice;speechSynthesis.speak(u)}
$('speakLetter').addEventListener('click',()=>speak(letters[activeLetter][2]));
function renderShapeQuiz(){shapeIndex=(shapeIndex+7)%28;const correct=letters[shapeIndex],form=letterForms[shapeIndex][2];$('shapeQuestion').textContent=form;$('shapePrompt').textContent='À quelle lettre appartient cette forme du milieu ?';const opts=[correct,letters[(shapeIndex+3)%28],letters[(shapeIndex+9)%28]].sort(()=>Math.random()-.5);$('shapeOptions').innerHTML=opts.map(c=>'<button data-shape="'+c[0]+'">'+c[0]+'</button>').join('');$('shapeFeedback').textContent='';document.querySelectorAll('[data-shape]').forEach(b=>b.addEventListener('click',()=>{$('shapeFeedback').textContent=b.dataset.shape===correct[0]?'Excellent ! Vous avez reconnu la forme.':'Pas encore. Regardez la lettre et réessayez.';$('shapeFeedback').style.color=b.dataset.shape===correct[0]?'#0c604c':'#9b573b';if(b.dataset.shape===correct[0])setTimeout(renderShapeQuiz,1100)}))}
function renderQuiz(){const correct=letters[quizIndex];const choices=[correct,letters[(quizIndex+4)%28],letters[(quizIndex+11)%28]].sort(()=>Math.random()-.5);$('quizPrompt').textContent='Quelle lettre correspond au nom « '+correct[1]+' » ?';$('quizOptions').innerHTML=choices.map(c=>'<button data-answer="'+c[0]+'">'+c[0]+'</button>').join('');$('quizFeedback').textContent='';document.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{$('quizFeedback').textContent=b.dataset.answer===correct[0]?'Très bien ! Bonne réponse.':'Essayez encore : relisez le nom de la lettre.';$('quizFeedback').style.color=b.dataset.answer===correct[0]?'#0c604c':'#9b573b'}))}
function renderLessonList(){$('lessonList').innerHTML=lessons.map((l,i)=>'<button class="lesson-choice '+(i===activeLesson?'active':'')+'" data-lesson="'+i+'">'+l.title+'<span>'+l.category+'</span></button>').join('');document.querySelectorAll('[data-lesson]').forEach(b=>b.addEventListener('click',()=>selectLesson(+b.dataset.lesson)))}
function selectLesson(i){activeLesson=(i+lessons.length)%lessons.length;const l=lessons[activeLesson];$('lessonCategory').textContent='LEÇON · '+l.category.toUpperCase();$('lessonTitle').textContent=l.title;$('lessonIntro').textContent=l.intro;$('lessonSteps').innerHTML=l.steps.map(s=>'<li>'+s+'</li>').join('');$('lessonNote').textContent=l.note;document.querySelectorAll('.lesson-choice').forEach((b,n)=>b.classList.toggle('active',n===i))}
$('prevLesson').addEventListener('click',()=>selectLesson(activeLesson-1));$('nextLesson').addEventListener('click',()=>selectLesson(activeLesson+1));
document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.scroll).scrollIntoView({behavior:'smooth'})));
$('menuToggle').addEventListener('click',()=>{
 const nav=$('mainNav'),open=!nav.classList.contains('open');
 nav.classList.toggle('open',open);
 $('menuToggle').setAttribute('aria-expanded',String(open));
});
$('mainNav').querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
 $('mainNav').classList.remove('open');
 $('menuToggle').setAttribute('aria-expanded','false');
}));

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

/* Initialisation déplacée en fin de fichier pour que l'authentification soit toujours enregistrée avant le rendu des leçons. */


/* TAHA Academy: secure student workspace, Qur'an reader and multilingual learning */
const TAHA_SUPABASE_URL='https://wtxuzsycptlhzezfdulr.supabase.co';
const TAHA_SUPABASE_KEY='sb_publishable__H6smlWB3TYFqg1pAAxUMg_zUmTOYY0';
const tahaValidCallInviteUrl=url=>{try{const u=new URL(url,location.origin);if(u.protocol!=='https:')return false;if(u.hostname==='meet.google.com')return /^\/(?:[a-z]{3}-[a-z]{4}-[a-z]{3}|lookup\/[a-z0-9-]+)\/?$/i.test(u.pathname);return u.origin===location.origin&&/^[a-f0-9]{64}$/i.test(u.searchParams.get('call')||'')}catch{return false}};
let tahaClient=window.supabase?.createClient(TAHA_SUPABASE_URL,TAHA_SUPABASE_KEY);
if(tahaClient)window.tahaClient=tahaClient;
let currentTahaUser=null,currentTahaProfile=null,currentTahaStudent=null;
const tahaBoxOpenNotified=new Set();
window.tahaProfilePhotoContext=()=>({client:tahaClient,user:currentTahaUser,profile:currentTahaProfile});

// Alertes personnelles : un élève ne s'abonne qu'aux nouvelles leçons de son propre dossier.
let tahaStudentLessonChannel=null,tahaAdminLessonReceiptChannel=null;
function stopTahaAdminLessonReceiptAlerts(){if(tahaAdminLessonReceiptChannel&&tahaClient){tahaClient.removeChannel(tahaAdminLessonReceiptChannel).catch(()=>{});tahaAdminLessonReceiptChannel=null;}}
async function tahaHasBackgroundPushSubscription(){
 try{const reg=tahaServiceWorkerRegistration||await navigator.serviceWorker.ready;return !!(await reg.pushManager.getSubscription());}
 catch(_){return false;}
}
async function sendTahaStudentActivityPush(event,studentId,lessonId=null){
 try{const {data,error}=await tahaClient.functions.invoke('taha-student-activity-push',{body:{event,student_id:studentId,lesson_id:lessonId}});if(error)throw error;if(!data?.ok)throw new Error(data?.error||'Notification non confirmée');return data;}
 catch(error){console.warn('Notification activité élève non confirmée:',event,error);return null;}
}
function startTahaAdminLessonReceiptAlerts(){
 stopTahaAdminLessonReceiptAlerts();
 if(!tahaClient||!currentTahaProfile||!['admin','director'].includes(currentTahaProfile.role))return;
 tahaAdminLessonReceiptChannel=tahaClient.channel('taha-admin-lesson-listening-receipts')
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'student_lesson_receipts'},async payload=>{
   const receipt=payload.new||{};if(!receipt.lesson_id||!receipt.student_id)return;
   try{
    const [lessonResult,studentResult]=await Promise.all([
     tahaClient.from('student_lesson_records').select('lesson_title,subject').eq('id',receipt.lesson_id).maybeSingle(),
     tahaClient.from('students').select('full_name').eq('id',receipt.student_id).maybeSingle()
    ]);
    const lesson=lessonResult.data||{},student=studentResult.data||{};
    const title='TAHA ACADEMY — Leçon écoutée';
    const body=(student.full_name||'Un élève')+' a confirmé avoir écouté : '+(lesson.lesson_title||lesson.subject||'la leçon')+'.';
    playTahaAlarm();
    if(await tahaHasBackgroundPushSubscription())return;
    if(tahaServiceWorkerRegistration)await tahaServiceWorkerRegistration.showNotification(title,{body,tag:'taha-listened-'+receipt.lesson_id,renotify:true,requireInteraction:true,icon:'/icons/taha-icon.svg',data:{url:'/?student='+encodeURIComponent(receipt.student_id)+'&lesson_id='+encodeURIComponent(receipt.lesson_id)+'#espace-eleves'}});
    else if('Notification'in window&&Notification.permission==='granted'){
     const n=new Notification(title,{body,tag:'taha-listened-'+receipt.lesson_id});
     n.onclick=()=>{window.focus();location.href='/?student='+encodeURIComponent(receipt.student_id)+'&lesson_id='+encodeURIComponent(receipt.lesson_id)+'#espace-eleves';n.close();};
    }
   }catch(error){console.warn('Alerte de leçon écoutée indisponible',error);}
  }).subscribe();
}
let tahaLessonMasteryAdminChannel=null;
function stopTahaLessonMasteryAdminAlerts(){if(tahaLessonMasteryAdminChannel&&tahaClient){tahaClient.removeChannel(tahaLessonMasteryAdminChannel).catch(()=>{});tahaLessonMasteryAdminChannel=null;}}
function startTahaLessonMasteryAdminAlerts(profile){
 stopTahaLessonMasteryAdminAlerts();if(!tahaClient||!profile||!['admin','director'].includes(profile.role))return;
 tahaLessonMasteryAdminChannel=tahaClient.channel('taha-admin-lesson-mastery-requests').on('postgres_changes',{event:'*',schema:'public',table:'student_lesson_mastery_requests'},async payload=>{
  const row=payload.new||{};try{const [{data:student},{data:lesson}]=await Promise.all([tahaClient.from('students').select('full_name').eq('id',row.student_id).maybeSingle(),tahaClient.from('student_lesson_records').select('lesson_title,subject').eq('id',row.lesson_id).maybeSingle()]);const title='TAHA ACADEMY — Demande « Je maîtrise » reçue',body=(student?.full_name||'Un élève')+' a envoyé sa récitation au micro pour validation : '+(lesson?.lesson_title||'une leçon')+'.';if(payload.eventType==='DELETE')return;if(payload.eventType==='UPDATE'&&row.status!=='pending')return;playTahaAlarm();void loadTahaAdminStudentInbox();if(await tahaHasBackgroundPushSubscription())return;const url='/?student='+encodeURIComponent(row.student_id)+'&lesson_id='+encodeURIComponent(row.lesson_id)+'#espace-eleves',options={body,tag:'taha-mastery-request-'+row.id,renotify:true,requireInteraction:true,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',vibrate:[450,180,450,180,850],data:{url}};if(tahaServiceWorkerRegistration?.showNotification)await tahaServiceWorkerRegistration.showNotification(title,options);else if('Notification'in window&&Notification.permission==='granted'){const n=new Notification(title,options);n.onclick=()=>{window.focus();location.href=url;n.close();};}}catch(error){console.warn('Notification demande de maîtrise indisponible',error);}
 }).subscribe(status=>{if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')console.warn('Canal des demandes de maîtrise indisponible:',status);});
}
let tahaExerciseAdminChannel=null,tahaExerciseStudentChannel=null;
function stopTahaExerciseAlerts(){if(tahaExerciseAdminChannel&&tahaClient){tahaClient.removeChannel(tahaExerciseAdminChannel).catch(()=>{});tahaExerciseAdminChannel=null;}if(tahaExerciseStudentChannel&&tahaClient){tahaClient.removeChannel(tahaExerciseStudentChannel).catch(()=>{});tahaExerciseStudentChannel=null;}}
function startTahaExerciseAlerts(profile){stopTahaExerciseAlerts();if(!tahaClient||!profile)return;const isAdmin=['admin','director'].includes(profile.role);if(isAdmin){tahaExerciseAdminChannel=tahaClient.channel('taha-admin-exercise-submissions').on('postgres_changes',{event:'INSERT',schema:'public',table:'student_exercise_submissions'},async payload=>{const row=payload.new||{};try{const [{data:student},{data:assignment}]=await Promise.all([tahaClient.from('students').select('full_name').eq('id',row.student_id).maybeSingle(),tahaClient.from('student_exercise_assignments').select('title').eq('id',row.assignment_id).maybeSingle()]);const title='TAHA ACADEMY — Exercice reçu';const body=(student?.full_name||'Un élève')+' a remis : '+(assignment?.title||'un exercice')+'.';playTahaAlarm();const url='/?student='+encodeURIComponent(row.student_id)+'#espace-eleves';if(tahaServiceWorkerRegistration)await tahaServiceWorkerRegistration.showNotification(title,{body,tag:'taha-exercise-submitted-'+row.id,renotify:true,requireInteraction:true,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',vibrate:[400,180,400,180,800],data:{url}});else if('Notification'in window&&Notification.permission==='granted'){const n=new Notification(title,{body,tag:'taha-exercise-submitted-'+row.id});n.onclick=()=>{window.focus();location.href=url;n.close();};}}catch(error){console.warn('Notification exercice reçue indisponible',error);}}).subscribe();}else if(['student','parent'].includes(profile.role)&&profile.student_id){const studentId=profile.student_id;tahaExerciseStudentChannel=tahaClient.channel('taha-student-exercise-results-'+studentId).on('postgres_changes',{event:'INSERT',schema:'public',table:'student_exercise_assignments',filter:'student_id=eq.'+studentId},async payload=>{const row=payload.new||{};try{const title='TAHA ACADEMY — Nouvel exercice';const body=(row.title||'Un nouvel exercice')+' est prêt. Appuyez pour le faire.';const url='/?espace=eleve&exercise='+encodeURIComponent(row.id)+'#espace-eleves';if(tahaServiceWorkerRegistration)await tahaServiceWorkerRegistration.showNotification(title,{body,tag:'taha-exercise-assigned-'+row.id,renotify:true,requireInteraction:true,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',vibrate:[400,180,400,180,800],data:{url}});else if('Notification'in window&&Notification.permission==='granted'){const n=new Notification(title,{body,tag:'taha-exercise-assigned-'+row.id});n.onclick=()=>{window.focus();location.href=url;n.close();};}}catch(error){console.warn('Notification nouvel exercice indisponible',error);}}).on('postgres_changes',{event:'UPDATE',schema:'public',table:'student_exercise_submissions',filter:'student_id=eq.'+studentId},async payload=>{const row=payload.new||{};if(!row.reviewed_at)return;try{const {data:assignment}=await tahaClient.from('student_exercise_assignments').select('title').eq('id',row.assignment_id).maybeSingle();const title='TAHA ACADEMY — Votre exercice est corrigé';const body=(assignment?.title||'Votre exercice')+' : note '+(row.score??'—')+'. Ouvrez votre boîte pour voir les corrections.';playTahaAlarm();const url='/#espace-eleves';if(tahaServiceWorkerRegistration)await tahaServiceWorkerRegistration.showNotification(title,{body,tag:'taha-exercise-reviewed-'+row.id,renotify:true,requireInteraction:true,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',vibrate:[350,180,350,180,700],data:{url}});else if('Notification'in window&&Notification.permission==='granted'){const n=new Notification(title,{body,tag:'taha-exercise-reviewed-'+row.id});n.onclick=()=>{window.focus();location.href=url;n.close();};}}catch(error){console.warn('Notification de note indisponible',error);}}).subscribe();}}
let tahaAdminPaymentChannel=null;
let tahaStudentPaymentChannel=null;
function stopTahaStudentPaymentAlerts(){
 if(tahaStudentPaymentChannel&&tahaClient){tahaClient.removeChannel(tahaStudentPaymentChannel).catch(()=>{});tahaStudentPaymentChannel=null;}
}
function startTahaStudentPaymentAlerts(profile){
 stopTahaStudentPaymentAlerts();
 const studentId=profile?.student_id;
 if(!tahaClient||!studentId||!['student','parent'].includes(profile.role))return;
 tahaStudentPaymentChannel=tahaClient.channel('taha-student-payment-status-'+studentId)
  .on('postgres_changes',{event:'UPDATE',schema:'public',table:'payments',filter:'student_id=eq.'+studentId},async payload=>{
   const payment=payload.new||{},previous=payload.old||{};
   if(!payment.validated_at||!['paid','unpaid'].includes(payment.status)||previous.status===payment.status)return;
   const approved=payment.status==='paid';
   const title=approved?'TAHA ACADEMY — Paiement confirmé':'TAHA ACADEMY — Paiement refusé';
   const month=payment.payment_month?new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric'}).format(new Date(payment.payment_month+'T12:00:00')):'ce mois';
   const amount=Number(payment.amount||0).toLocaleString('fr-FR')+' '+(payment.currency||'XOF');
   const body=approved?'Votre paiement de '+amount+' pour '+month+' a été confirmé par le professeur.':'Votre paiement de '+amount+' pour '+month+' n’a pas été confirmé. Le professeur n’a pas reçu le paiement ou n’a pas pu le vérifier.';
   try{
    if(tahaServiceWorkerRegistration?.showNotification)await tahaServiceWorkerRegistration.showNotification(title,{body,tag:'taha-payment-result-'+payment.id,renotify:true,requireInteraction:true,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',vibrate:[350,180,350,180,700],data:{url:'/#espace-eleves'}});
    else if('Notification'in window&&Notification.permission==='granted'){const n=new Notification(title,{body,tag:'taha-payment-result-'+payment.id});n.onclick=()=>{window.focus();location.hash='espace-eleves';n.close();};}
   }catch(error){console.warn('Notification résultat paiement indisponible',error);}
   try{await loadStudentFolder(studentId,false);}catch(error){console.warn('Actualisation du statut paiement impossible',error);}
  }).subscribe(status=>{if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')console.warn('Canal de statut de paiement indisponible:',status);});
}
function stopTahaAdminPaymentAlerts(){
 if(tahaAdminPaymentChannel&&tahaClient){tahaClient.removeChannel(tahaAdminPaymentChannel).catch(()=>{});tahaAdminPaymentChannel=null;}
}
function startTahaAdminPaymentAlerts(){
 stopTahaAdminPaymentAlerts();
 if(!tahaClient||!currentTahaProfile||!['admin','director'].includes(currentTahaProfile.role))return;
 tahaAdminPaymentChannel=tahaClient.channel('taha-admin-payment-alerts')
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'payments'},async payload=>{
   const payment=payload.new||{};
   if(payment.status!=='pending')return;
   try{
    const [{data:student},{data:profile}]=await Promise.all([
     tahaClient.from('students').select('full_name').eq('id',payment.student_id).maybeSingle(),
     tahaClient.from('profiles').select('role').eq('user_id',currentTahaUser.id).maybeSingle()
    ]);
    if(!['admin','director'].includes(profile?.role))return;
    const name=student?.full_name||'Un élève';
    const method=payment.payment_method||payment.provider||'Mobile Money';
    const amount=Number(payment.amount||0).toLocaleString('fr-FR')+' '+(payment.currency||'XOF');
    const title='TAHA ACADEMY — Paiement à vérifier';
    const body=name+' déclare un paiement '+method+' de '+amount+'. Vérifiez votre compte avant de confirmer.';
    playTahaAlarm();
    const options={body,tag:'taha-payment-'+payment.id,renotify:true,requireInteraction:true,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',vibrate:[400,180,400,180,700],data:{url:'/?student='+encodeURIComponent(payment.student_id)+'#espace-eleves'}};
    if(tahaServiceWorkerRegistration?.showNotification)await tahaServiceWorkerRegistration.showNotification(title,options);
    else if('Notification'in window&&Notification.permission==='granted'){
     const n=new Notification(title,options);n.onclick=()=>{window.focus();location.href=options.data.url;n.close();};
    }
   }catch(error){console.warn('Alerte de paiement TAHA indisponible',error);}
  }).subscribe(status=>{if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')console.warn('Canal temps réel des paiements indisponible:',status);});
}

let tahaAdminAttendanceChannel=null;
function stopTahaAdminAttendanceAlerts(){
 if(tahaAdminAttendanceChannel&&tahaClient){tahaClient.removeChannel(tahaAdminAttendanceChannel).catch(()=>{});tahaAdminAttendanceChannel=null;}
}
function startTahaAdminAttendanceAlerts(){
 stopTahaAdminAttendanceAlerts();
 if(!tahaClient||!currentTahaProfile||!['admin','director'].includes(currentTahaProfile.role))return;
 tahaAdminAttendanceChannel=tahaClient.channel('taha-admin-attendance-alerts')
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'attendance'},async payload=>{
   const row=payload.new||{};if(!['present','absent'].includes(row.status))return;
   try{
    const {data:student}=await tahaClient.from('students').select('full_name').eq('id',row.student_id).maybeSingle();
    const label=row.status==='present'?'PRÉSENT':'ABSENT',name=student?.full_name||'Un élève';
    const title='Pointage élève · TAHA ACADEMY';
    const body=name+' a indiqué '+label+' pour le '+String(row.lesson_date||'').slice(0,10)+'.';
    playTahaAlarm();
    const url='/?student='+encodeURIComponent(row.student_id)+'#espace-eleves';
    const options={body,tag:'taha-attendance-'+row.id,renotify:true,requireInteraction:true,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',vibrate:[350,180,350,180,700],data:{url}};
    if(tahaServiceWorkerRegistration?.showNotification)await tahaServiceWorkerRegistration.showNotification(title,options);
    else if('Notification'in window&&Notification.permission==='granted'){
     const n=new Notification(title,options);n.onclick=()=>{window.focus();location.href=url;n.close();};
    }
   }catch(error){console.warn('Alerte de présence TAHA indisponible',error);}
  }).subscribe(status=>{if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')console.warn('Canal temps réel des présences indisponible:',status);});
}

function stopTahaStudentLessonAlerts(){
 if(tahaStudentLessonChannel&&tahaClient){tahaClient.removeChannel(tahaStudentLessonChannel).catch(()=>{});tahaStudentLessonChannel=null;}
}
function startTahaStudentLessonAlerts(studentId){
 stopTahaStudentLessonAlerts();
 if(!studentId||!tahaClient||!currentTahaProfile||!['student','parent'].includes(currentTahaProfile.role))return;
 tahaStudentLessonChannel=tahaClient.channel('taha-private-lessons-'+studentId)
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'student_lesson_records',filter:'student_id=eq.'+studentId},payload=>{
   const lesson=payload.new||{};
   if(String(lesson.student_id)!==String(studentId))return;
   const title='TAHA ACADEMY — Nouvelle leçon enregistrée';
   const body=(lesson.lesson_title||lesson.subject||'Une nouvelle leçon')+' est disponible dans votre boîte personnelle.';
   // Actualise immédiatement la boîte de l'élève : le nouvel enregistrement apparaît sans rechargement manuel.
   void loadStudentFolder(studentId).then(()=>{
    const target=document.getElementById('student-lesson-'+String(lesson.id));
    if(target){const detail=target.closest('details');if(detail)detail.open=true;target.scrollIntoView({behavior:'smooth',block:'center'});}
   }).catch(error=>console.warn('Actualisation de la nouvelle leçon impossible :',error));
   playTahaAlarm();
   const url='/'+ '?lesson_id='+encodeURIComponent(lesson.id)+'#espace-eleves';
   try{
    if(tahaServiceWorkerRegistration)tahaServiceWorkerRegistration.showNotification(title,{body,tag:'taha-lesson-'+lesson.id,renotify:true,requireInteraction:true,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',vibrate:[350,180,350,180,650],data:{url}});
    else if('Notification'in window&&Notification.permission==='granted'){
     const notification=new Notification(title,{body,tag:'taha-lesson-'+lesson.id});
     notification.onclick=()=>{window.focus();location.href=url;notification.close();};
    }
   }catch(error){console.warn('Notification de leçon indisponible',error);}
  }).subscribe();
}


// Charge une seconde source du SDK si le CDN principal est bloqué sur le téléphone.
let tahaClientPromise=null;
async function ensureTahaClient(){
 if(tahaClient)return tahaClient;
 if(tahaClientPromise)return tahaClientPromise;
 tahaClientPromise=(async()=>{
  let lastError=null;
  if(!window.supabase?.createClient){
   const sources=[
    'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
    'https://unpkg.com/@supabase/supabase-js@2'
   ];
   for(const src of sources){
    try{
     await new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      let settled=false;
      const finish=(fn,value)=>{if(settled)return;settled=true;clearTimeout(timer);fn(value)};
      const timer=setTimeout(()=>{script.remove();finish(reject,new Error('Le module sécurisé met trop de temps à répondre.'))},7000);
      script.src=src;script.async=true;script.onload=()=>finish(resolve);script.onerror=()=>finish(reject,new Error('Source Supabase indisponible.'));
      document.head.appendChild(script);
     });
     if(window.supabase?.createClient)break;
    }catch(error){lastError=error}
   }
  }
  if(!window.supabase?.createClient)throw lastError||new Error('Le module sécurisé Supabase est indisponible. Vérifiez Internet puis réessayez.');
  tahaClient=window.supabase.createClient(TAHA_SUPABASE_URL,TAHA_SUPABASE_KEY);
  return tahaClient;
 })();
 try{return await tahaClientPromise}finally{tahaClientPromise=null}
}

let tahaReminderTimers=[];
let tahaAlarmAudioContext=null;
let tahaServiceWorkerRegistration=null;
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/service-worker.js').then(r=>{tahaServiceWorkerRegistration=r}).catch(()=>{}))}
function tahaNextClass(item){
 const now=new Date(),dayNames=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 const parseDay=v=>{if(!v)return -1;const z=String(v).toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'');return dayNames.findIndex(d=>d===z)};
 const target=parseDay(item.lesson_day);let date;
 const [hh,mm]=String(item.start_at||'09:00').slice(0,5).split(':').map(Number);
 if(item.is_recurring){
  if(target<0)return null;
  const anchor=item.class_date?new Date(String(item.class_date).slice(0,10)+'T00:00:00'):new Date(now.getFullYear(),now.getMonth(),now.getDate());
  date=new Date(Math.max(now.getFullYear(),anchor.getFullYear()),now.getMonth(),now.getDate());
  if(date<anchor)date=new Date(anchor);
  date.setDate(date.getDate()+((target-date.getDay()+7)%7));date.setHours(hh||0,mm||0,0,0);
  if(date<=now)date.setDate(date.getDate()+7);
  if(item.recurrence_end_date&&date>new Date(String(item.recurrence_end_date).slice(0,10)+'T23:59:59'))return null;
  return date;
 }
 if(item.class_date){const [y,m,d]=String(item.class_date).slice(0,10).split('-').map(Number);date=new Date(y,m-1,d)}
 else {if(target<0)return null;date=new Date(now.getFullYear(),now.getMonth(),now.getDate());date.setDate(date.getDate()+((target-date.getDay()+7)%7))}
 date.setHours(hh||0,mm||0,0,0);
 if(date<=now&&!item.class_date)date.setDate(date.getDate()+7);
 if(date<=now&&item.class_date){if(target<0)return null;date=new Date(now.getFullYear(),now.getMonth(),now.getDate());date.setDate(date.getDate()+((target-date.getDay()+7)%7));date.setHours(hh||0,mm||0,0,0);if(date<=now)date.setDate(date.getDate()+7)}
 return date;
}
function playTahaAlarm(){
 try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;tahaAlarmAudioContext=tahaAlarmAudioContext||new C();if(tahaAlarmAudioContext.state==='suspended')tahaAlarmAudioContext.resume();[0,0.35,0.7].forEach((delay)=>{const osc=tahaAlarmAudioContext.createOscillator(),gain=tahaAlarmAudioContext.createGain();osc.type='sine';osc.frequency.value=880;gain.gain.setValueAtTime(0.0001,tahaAlarmAudioContext.currentTime+delay);gain.gain.exponentialRampToValueAtTime(0.22,tahaAlarmAudioContext.currentTime+delay+0.03);gain.gain.exponentialRampToValueAtTime(0.0001,tahaAlarmAudioContext.currentTime+delay+0.22);osc.connect(gain);gain.connect(tahaAlarmAudioContext.destination);osc.start(tahaAlarmAudioContext.currentTime+delay);osc.stop(tahaAlarmAudioContext.currentTime+delay+0.24)})}catch(e){}
}
async function refreshTahaCourseReminderJobs(){const session=await tahaClient.auth.getSession(),token=session.data?.session?.access_token;if(!token)throw new Error('Session expirée : reconnectez-vous pour actualiser les rappels.');const response=await fetch(TAHA_SUPABASE_URL+'/functions/v1/taha-spiritual-push',{method:'POST',headers:{'Content-Type':'application/json','apikey':TAHA_SUPABASE_KEY,'Authorization':'Bearer '+token},body:JSON.stringify({action:'refresh'})});const result=await response.json().catch(()=>({}));if(!response.ok||!result.ok)throw new Error(result.error||'Le service de rappels n’a pas confirmé la mise à jour.');return result;}
function scheduleTahaCourseAlerts(items,students){
 tahaReminderTimers.forEach(clearTimeout);tahaReminderTimers=[];
 const names=new Map((students||[]).map(s=>[s.id,s.full_name]));let count=0;
 (items||[]).forEach(item=>{
  const start=tahaNextClass(item);if(!start)return;
  const minutes=Math.max(1,Number(item.reminder_minutes||15)),student=names.get(item.student_id)||'votre cours',lesson=item.title||'Cours TAHA ACADEMY',surah=item.surah_name?' · Sourate '+item.surah_name:'';
  const notify=async()=>{const title='TAHA ACADEMY — Cours dans '+minutes+' minutes';const body=student+' : '+lesson+surah+'. Début à '+String(item.start_at||'').slice(0,5)+'.';playTahaAlarm();try{if(tahaServiceWorkerRegistration)await tahaServiceWorkerRegistration.showNotification(title,{body,tag:'taha-'+item.id,renotify:true,requireInteraction:true,data:{url:'/#espace-eleves'}});else if('Notification'in window&&Notification.permission==='granted')new Notification(title,{body,tag:'taha-'+item.id})}catch(e){}};
  const arm=occurrence=>{const delay=occurrence.getTime()-minutes*60000-Date.now();if(delay<1000||delay>2140000000)return;const timer=setTimeout(async()=>{await notify();if(item.is_recurring){const next=new Date(occurrence);next.setDate(next.getDate()+7);if(!item.recurrence_end_date||next<=new Date(String(item.recurrence_end_date).slice(0,10)+'T23:59:59'))arm(next)}},delay);tahaReminderTimers.push(timer);};
  arm(start);count++;
 });
 return count;
}
async function activateTahaNotifications(items,students,statusNode){
 if(!('Notification'in window)){if(statusNode)statusNode.textContent='Les notifications ne sont pas prises en charge par ce navigateur.';return}
 let permission=Notification.permission;
 if(permission!=='granted')permission=await Notification.requestPermission();
 if(permission!=='granted'){if(statusNode)statusNode.textContent='Autorisez les notifications pour recevoir les rappels.';return}
 try{if('serviceWorker'in navigator)tahaServiceWorkerRegistration=await navigator.serviceWorker.register('/service-worker.js')}catch(e){}
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;if(AudioContextClass){tahaAlarmAudioContext=tahaAlarmAudioContext||new AudioContextClass();if(tahaAlarmAudioContext.state==='suspended')await tahaAlarmAudioContext.resume()}
 const count=scheduleTahaCourseAlerts(items,students);
 if(statusNode)statusNode.textContent=count?count+' rappel(s) programmé(s) sur cet appareil. Gardez TAHA ouvert pour les alertes et le son.':'Aucun cours à venir dans la période de programmation.';
}
const quranAudio=new Audio();
const quranApi='https://api.alquran.cloud/v1';
window.tahaSurahMeta=window.tahaSurahMeta||[];
async function loadSurahList(){
 const sel=$('surahSelect'); if(!sel)return;
 try{const r=await fetch(quranApi+'/surah');const j=await r.json();if(!j.data)throw Error('Quran unavailable');
 window.tahaSurahMeta=j.data.map(s=>({number:s.number,name:s.name,englishName:s.englishName,numberOfAyahs:s.numberOfAyahs}));
 sel.innerHTML=j.data.map(s=>'<option value="'+s.number+'">'+s.number+'. '+s.name+' — '+s.englishName+' ('+s.numberOfAyahs+' versets)</option>').join('');
 }catch(e){sel.innerHTML='<option value="">Chargement impossible — vérifiez la connexion</option>'}
}
let tahaQuranTranslationEnabled=false;
let tahaQuranTafsirEnabled=false;
let tahaQuranTafsirEdition=localStorage.getItem('tahaQuranTafsirEdition')||'ar-tafsir-al-tabari';
const tahaQuranTafsirCache=new Map();
let tahaQuranTranslationEdition=localStorage.getItem('tahaQuranTranslationEdition')||'fr.hamidullah';
function tahaQuranTranslationLabel(edition){
 return edition==='ar.muyassar'?'التفسير الميسّر · Explication en arabe':'Traduction française · Muhammad Hamidullah';
}
function syncTahaQuranTranslationControls(){
 const button=$('quranTranslationToggle'),select=$('quranTranslationLanguage'),options=$('quranTranslationOptions');
 const tafsirButton=$('quranTafsirToggle'),tafsirSelect=$('quranTafsirEdition');
 if(button){button.classList.toggle('active',tahaQuranTranslationEnabled);button.setAttribute('aria-pressed',String(tahaQuranTranslationEnabled));button.textContent=tahaQuranTranslationEnabled?'Masquer la traduction':'Afficher la traduction';}
 if(select)select.value=tahaQuranTranslationEdition;
 if(options)options.hidden=!tahaQuranTranslationEnabled;
 if(tafsirButton){tafsirButton.classList.toggle('active',tahaQuranTafsirEnabled);tafsirButton.setAttribute('aria-pressed',String(tahaQuranTafsirEnabled));tafsirButton.textContent=tahaQuranTafsirEnabled?'Masquer le tafsir':'Afficher le tafsir';}
 if(tafsirSelect)tafsirSelect.value=tahaQuranTafsirEdition;
}
const tahaQuranTafsirNames={'ar-tafsir-al-tabari':'تفسير الطبري — At-Tabari','ar-tafsir-ibn-kathir':'تفسير ابن كثير — Ibn Kathir','al-kashshaf-al-zamakhshari':'الكشاف — Az-Zamakhshari'};
async function fetchTahaQuranTafsir(surah,ayah,edition){
 const key=edition+'/'+surah+'/'+ayah;if(tahaQuranTafsirCache.has(key))return tahaQuranTafsirCache.get(key);
 const response=await fetch('https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@v1.2.3/tafsir/'+edition+'/'+surah+'/'+ayah+'.json');
 if(!response.ok)throw new Error('Tafsir indisponible ('+response.status+')');
 const result=await response.json(),value=result?.text||result?.tafsir||'';
 if(!value)throw new Error('Texte du tafsir indisponible');tahaQuranTafsirCache.set(key,value);return value;
}
async function fetchTahaPageTafsir(ayahs,edition){
 return new Map(await Promise.all(ayahs.map(async ayah=>{try{return [Number(ayah.number),await fetchTahaQuranTafsir(Number(ayah.surah?.number||0),Number(ayah.numberInSurah),edition)];}catch(error){return [Number(ayah.number),'تعذّر تحميل هذا الموضع من التفسير.'];}})));
}
async function fetchTahaSurahWithTranslation(number){
 const edition=tahaQuranTranslationEdition;
 const response=await fetch(quranApi+'/surah/'+number+'/editions/quran-uthmani,'+edition);
 if(!response.ok)throw new Error('Service de traduction indisponible ('+response.status+')');
 const payload=await response.json(),editions=payload?.data;
 if(!Array.isArray(editions)||editions.length<2)throw new Error('La traduction demandée est indisponible.');
 const arabic=editions.find(item=>item.edition?.identifier==='quran-uthmani')||editions[0];
 const translated=editions.find(item=>item.edition?.identifier===edition)||editions[1];
 const translations=new Map((translated.ayahs||[]).map(ayah=>[Number(ayah.numberInSurah),ayah.text]));
 return {data:arabic,translations};
}
async function showSurah(){
 const n=$('surahSelect')?.value,box=$('quranReader');if(!n||!box)return;
 box.innerHTML='<p>Chargement de la sourate…</p>';
 try{
  let data,translations=new Map();
  if(tahaQuranTranslationEnabled){const result=await fetchTahaSurahWithTranslation(n);data=result.data;translations=result.translations;}
  else{const r=await fetch(quranApi+'/surah/'+n+'/quran-uthmani');if(!r.ok)throw Error('API');const j=await r.json();if(!j.data)throw Error('API');data=j.data;}
  box.innerHTML='<div class="surah-heading"><span>'+data.numberOfAyahs+' versets</span><h3>'+escapeTaha(data.name)+'</h3><p>'+escapeTaha(data.englishName)+' · '+escapeTaha(data.revelationType)+'</p>'+(tahaQuranTranslationEnabled?'<small class="quran-translation-source">'+tahaQuranTranslationLabel(tahaQuranTranslationEdition)+'</small>':'')+'</div><div class="ayah-flow">'+data.ayahs.map(ayah=>'<article class="ayah" id="ayah-'+ayah.numberInSurah+'"><span class="ayah-number">'+ayah.numberInSurah+'</span><p lang="ar" dir="rtl">'+escapeTaha(ayah.text)+'</p>'+(tahaQuranTranslationEnabled?'<div class="quran-ayah-translation" '+(tahaQuranTranslationEdition==='ar.muyassar'?'lang="ar" dir="rtl"':'lang="fr" dir="ltr')+'><span>'+(tahaQuranTranslationEdition==='ar.muyassar'?'التفسير الميسّر':'Traduction')+'</span><p>'+(translations.has(Number(ayah.numberInSurah))?escapeTaha(translations.get(Number(ayah.numberInSurah))):'Traduction non disponible pour ce verset.')+'</p></div>':'')+'<button class="audio-ayah" data-ayah="'+n+':'+ayah.numberInSurah+'">▶ Écouter ce verset</button></article>').join('')+'</div>';
  box.querySelectorAll('[data-ayah]').forEach(b=>b.addEventListener('click',async()=>{b.disabled=true;b.textContent='Chargement audio…';try{const ar=await fetch(quranApi+'/ayah/'+b.dataset.ayah+'/ar.alafasy');const aj=await ar.json();quranAudio.src=aj.data.audio;quranAudio.play();b.textContent='▶ Lecture en cours';quranAudio.onended=()=>{b.disabled=false;b.textContent='▶ Écouter ce verset'}}catch(e){b.disabled=false;b.textContent='Audio indisponible'}}));
 }catch(e){box.innerHTML='<p>Impossible de charger cette sourate ou sa traduction pour le moment. Vérifiez votre connexion puis réessayez.</p>'}
}

$('quranTranslationToggle')?.addEventListener('click',()=>{
 tahaQuranTranslationEnabled=!tahaQuranTranslationEnabled;syncTahaQuranTranslationControls();
 if($('quranSurahMode')?.hidden)void loadTahaQuranPage(tahaQuranCurrentPage);
 else if($('surahSelect')?.value)void showSurah();
});
$('quranTafsirToggle')?.addEventListener('click',()=>{tahaQuranTafsirEnabled=!tahaQuranTafsirEnabled;syncTahaQuranTranslationControls();if($('quranSurahMode')?.hidden)void loadTahaQuranPage(tahaQuranCurrentPage);});
$('quranTafsirEdition')?.addEventListener('change',event=>{const allowed=['ar-tafsir-al-tabari','ar-tafsir-ibn-kathir','al-kashshaf-al-zamakhshari'];tahaQuranTafsirEdition=allowed.includes(event.target.value)?event.target.value:'ar-tafsir-al-tabari';localStorage.setItem('tahaQuranTafsirEdition',tahaQuranTafsirEdition);tahaQuranTafsirCache.clear();if(tahaQuranTafsirEnabled&&$('quranSurahMode')?.hidden)void loadTahaQuranPage(tahaQuranCurrentPage);});
$('quranTranslationLanguage')?.addEventListener('change',event=>{
 tahaQuranTranslationEdition=event.target.value==='ar.muyassar'?'ar.muyassar':'fr.hamidullah';
 localStorage.setItem('tahaQuranTranslationEdition',tahaQuranTranslationEdition);
 if(tahaQuranTranslationEnabled){
  if($('quranSurahMode')?.hidden)void loadTahaQuranPage(tahaQuranCurrentPage);
  else if($('surahSelect')?.value)void showSurah();
 }
});
syncTahaQuranTranslationControls();
$('loadSurah')?.addEventListener('click',showSurah);loadSurahList();

/* Lecture du Mushaf : pagination standard de 604 pages, séparée du lecteur par sourate existant. */
let tahaQuranCurrentPage=Math.max(1,Math.min(604,Number(localStorage.getItem('tahaQuranLastPage')||1)));
async function loadTahaQuranPage(page){
 const reader=$('quranMushafPage'),status=$('quranPageStatus'),input=$('quranPageInput');
 if(!reader)return;
 const number=Math.max(1,Math.min(604,Number(page)||1));tahaQuranCurrentPage=number;
 if(input)input.value=String(number);
 if(status)status.textContent='Chargement de la page '+number+' sur 604…';
 reader.innerHTML='<div class="quran-mushaf-loading">جاري تحميل الصفحة…</div>';
 try{
  const response=await fetch(quranApi+'/page/'+number+'/quran-uthmani');
  if(!response.ok)throw new Error('Réponse du service Coran : '+response.status);
  const result=await response.json(),ayahs=result?.data?.ayahs||[];
  if(!ayahs.length)throw new Error('Cette page ne contient aucun verset disponible.');
  let translationMap=new Map(),tafsirMap=new Map();
  if(tahaQuranTranslationEnabled){
   const translationResponse=await fetch(quranApi+'/page/'+number+'/'+tahaQuranTranslationEdition);
   if(!translationResponse.ok)throw new Error('La traduction de cette page est indisponible ('+translationResponse.status+').');
   const translationResult=await translationResponse.json();
   translationMap=new Map((translationResult?.data?.ayahs||[]).map(item=>[Number(item.number),item.text]));
  }
  if(tahaQuranTafsirEnabled)tafsirMap=await fetchTahaPageTafsir(ayahs,tahaQuranTafsirEdition);
  let lastSurah=null,content='';
  ayahs.forEach(ayah=>{
   const surah=ayah.surah||{},surahNumber=Number(surah.number||0);
   if(surahNumber!==lastSurah){
    const surahName=surah.name||'سورة';
    content+='<div class="quran-mushaf-surah-heading"><span>سُورَةُ</span><b lang="ar" dir="rtl">'+escapeTaha(surahName)+'</b><small>'+escapeTaha(surah.englishName||'')+'</small></div>';
    if(Number(ayah.numberInSurah)===1&&surahNumber!==1&&surahNumber!==9)content+='<div class="quran-mushaf-basmala" lang="ar" dir="rtl">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>';
    lastSurah=surahNumber;
   }
   const arabic='<span class="quran-mushaf-ayah" lang="ar" dir="rtl">'+escapeTaha(ayah.text)+' <span class="quran-mushaf-ayah-number">﴿'+Number(ayah.numberInSurah)+'﴾</span> </span>';
   if(tahaQuranTranslationEnabled||tahaQuranTafsirEnabled){
    const translated=translationMap.get(Number(ayah.number));
    const translationHtml=tahaQuranTranslationEnabled?'<div class="quran-mushaf-translation" '+(tahaQuranTranslationEdition==='ar.muyassar'?'lang="ar" dir="rtl"':'lang="fr" dir="ltr')+'><span>'+(tahaQuranTranslationEdition==='ar.muyassar'?'التفسير الميسّر · شرح المعاني':'Traduction française')+'</span><p>'+(translated?escapeTaha(translated):'Traduction non disponible pour ce verset.')+'</p></div>':'';
    const tafsir=tafsirMap.get(Number(ayah.number));
    const tafsirHtml=tahaQuranTafsirEnabled?'<div class="quran-mushaf-tafsir" lang="ar" dir="rtl"><span>'+escapeTaha(tahaQuranTafsirNames[tahaQuranTafsirEdition]||'التفسير')+'</span><p>'+(tafsir?escapeTaha(tafsir):'التفسير غير متوفر لهذه الآية.')+'</p></div>':'';
    content+='<div class="quran-mushaf-ayah-block">'+arabic+translationHtml+tafsirHtml+'</div>';
   }else content+=arabic;
  });
  reader.innerHTML='<div class="quran-mushaf-page-top"><span>الْقُرْآنُ الْكَرِيمُ</span><span>۞ '+number+' ۞</span></div><div class="quran-mushaf-text" lang="ar" dir="rtl">'+content+'</div><div class="quran-mushaf-page-bottom"><span>صَفْحَةُ '+number+'</span><span>الْقُرْآنُ الْكَرِيمُ</span></div>';
  if(status)status.textContent='Page '+number+' sur 604 · '+ayahs.length+' verset(s)';
  const previous=$('quranPreviousPage'),next=$('quranNextPage');
  if(previous)previous.disabled=number<=1;if(next)next.disabled=number>=604;
  localStorage.setItem('tahaQuranLastPage',String(number));
 }catch(error){
  reader.innerHTML='<div class="quran-mushaf-error">La page du Coran n’a pas pu être chargée. Vérifiez votre connexion puis réessayez.<br><button type="button" class="secondary-btn" id="retryQuranPage">Réessayer</button></div>';
  $('retryQuranPage')?.addEventListener('click',()=>loadTahaQuranPage(number));
  if(status)status.textContent='Chargement impossible · page '+number;
 }
}
$('quranPreviousPage')?.addEventListener('click',()=>loadTahaQuranPage(tahaQuranCurrentPage-1));
$('quranNextPage')?.addEventListener('click',()=>loadTahaQuranPage(tahaQuranCurrentPage+1));
$('quranGoPage')?.addEventListener('click',()=>loadTahaQuranPage($('quranPageInput')?.value));
$('quranPageInput')?.addEventListener('keydown',event=>{if(event.key==='Enter')loadTahaQuranPage($('quranPageInput').value);});
$('quranModePages')?.addEventListener('click',()=>{
 $('quranPageReader').hidden=false;$('quranSurahMode').hidden=true;
 $('quranModePages').classList.add('active');$('quranModeSurah')?.classList.remove('active');
 if(tahaQuranTranslationEnabled)void loadTahaQuranPage(tahaQuranCurrentPage);
});
$('quranModeSurah')?.addEventListener('click',()=>{
 $('quranPageReader').hidden=true;$('quranSurahMode').hidden=false;
 $('quranModeSurah').classList.add('active');$('quranModePages')?.classList.remove('active');
 if(tahaQuranTranslationEnabled&&$('surahSelect')?.value)void showSurah();
});
void loadTahaQuranPage(tahaQuranCurrentPage);

/* Lecture continue du Mushaf avec synchronisation mot par mot à partir des
   segments audio de Quran Foundation. Les mots actifs sont colorés pendant la récitation. */
let tahaQuranFollowChunks=[],tahaQuranFollowChunkIndex=0,tahaQuranFollowActive=false,tahaQuranFollowLoading=false,tahaQuranFollowCompleting=false,tahaQuranFollowPreparedPage=0,tahaQuranFollowPrepared=false;
const tahaQuranFollowAudio=$('quranFollowAudio');
const tahaQuranFollowStatus=$('quranFollowStatus');
function setTahaQuranFollowStatus(message){if(tahaQuranFollowStatus)tahaQuranFollowStatus.textContent=message;}
function splitTahaArabicGraphemes(value){
 const text=String(value||'');
 try{
  if(typeof Intl!=='undefined'&&Intl.Segmenter)return [...new Intl.Segmenter('ar',{granularity:'grapheme'}).segment(text)].map(item=>item.segment);
 }catch(_){}
 const clusters=[];
 for(const char of Array.from(text)){
  const cp=char.codePointAt(0);
  const isArabicMark=(cp>=0x064B&&cp<=0x065F)||cp===0x0670||(cp>=0x06D6&&cp<=0x06ED);
  if(isArabicMark&&clusters.length)clusters[clusters.length-1]+=char;
  else clusters.push(char);
 }
 return clusters;
}
function clearTahaQuranWordHighlights(){
 $('quranMushafPage')?.querySelectorAll('.quran-follow-word.is-speaking,.quran-follow-letter.is-speaking').forEach(node=>node.classList.remove('is-speaking'));
}
function clearTahaQuranCompletedVerses(){
 $('quranMushafPage')?.querySelectorAll('.quran-follow-verse-complete').forEach(node=>node.classList.remove('quran-follow-verse-complete'));
}
function renderTahaQuranFollowWords(verses){
 const reader=$('quranMushafPage');if(!reader)return;
 const pageAyahNodes=[...reader.querySelectorAll('.quran-mushaf-ayah')];
 for(let verseIndex=0;verseIndex<verses.length;verseIndex++){
  const verse=verses[verseIndex];
  const key=String(verse.verse_key||((verse.chapter_id||verse.chapter?.id)+':'+(verse.verse_number||verse.verse_number_in_chapter)));
  const target=pageAyahNodes[verseIndex];
  if(!target||!Array.isArray(verse.words)||!verse.words.length)continue;
  target.dataset.quranVerseKey=key;
  const marker=target.querySelector('.quran-mushaf-ayah-number');
  const markerHtml=marker?marker.outerHTML:'';
  const wordHtml=verse.words.map((word,index)=>{
   const wordText=word.text_uthmani||word.text||'';
   if(!wordText)return '';
   if(word.char_type_name==='end')return '<span class="quran-follow-end">'+escapeTaha(wordText)+'</span> ';
   const position=Number(word.position||index+1);
   const letterParts=splitTahaArabicGraphemes(wordText);
   const lettersHtml=letterParts.map((letter,letterIndex)=>'<span class="quran-follow-letter" data-quran-follow-letter="'+letterIndex+'">'+escapeTaha(letter)+'</span>').join('');
   return '<span class="quran-follow-word" data-quran-follow-word="'+escapeTaha(key+':'+position)+'">'+lettersHtml+'</span> ';
  }).join('');
  target.innerHTML=wordHtml+markerHtml;
 }
}
async function fetchTahaQuranFollowPage(page){
 const url='https://api.quran.com/api/v4/verses/by_page/'+page+'?words=true&word_fields=text_uthmani&per_page=50';
 const response=await fetch(url,{headers:{Accept:'application/json'}});
 if(!response.ok)throw new Error('Le texte synchronisé est indisponible ('+response.status+').');
 const payload=await response.json(),verses=payload?.verses||[];
 if(!verses.length)throw new Error('Aucun mot synchronisable n’a été reçu pour cette page.');
 return verses;
}
async function fetchTahaQuranChapterTrack(chapter){
 const url='https://api.quran.com/api/v4/chapter_recitations/7/'+chapter+'?segments=true';
 const response=await fetch(url,{headers:{Accept:'application/json'}});
 if(!response.ok)throw new Error('La piste audio du récitateur est indisponible pour la sourate '+chapter+' ('+response.status+').');
 const payload=await response.json();
 const file=payload?.audio_file||payload?.audio_files?.[0]||payload?.audioFile;
 const audioUrl=file?.audio_url||file?.url;
 if(!audioUrl)throw new Error('Aucune adresse audio valide pour la sourate '+chapter+'.');
 return {chapter,audioUrl,timestamps:file.timestamps||payload.timestamps||[]};
}
async function prepareTahaQuranFollowPage(page){
 const verses=await fetchTahaQuranFollowPage(page);
 renderTahaQuranFollowWords(verses);
 const tracks=new Map(),sequence=[];
 for(const verse of verses){
  const chapter=Number(verse.chapter_id||String(verse.verse_key).split(':')[0]);
  const verseKey=String(verse.verse_key||chapter+':'+verse.verse_number);
  if(!tracks.has(chapter))tracks.set(chapter,await fetchTahaQuranChapterTrack(chapter));
  const track=tracks.get(chapter);
  const timing=(track.timestamps||[]).find(item=>String(item.verse_key)===verseKey);
  if(!timing||!Number.isFinite(Number(timing.timestamp_from))||!Number.isFinite(Number(timing.timestamp_to)))throw new Error('Les repères audio du verset '+verseKey+' sont indisponibles.');
  if(!Array.isArray(timing.segments)||!timing.segments.length)throw new Error('Le coloriage lettre par lettre n’est pas disponible pour le réciteur de ce passage : les repères mot par mot sont absents.');
  const verseWords=[...($('quranMushafPage')?.querySelectorAll('.quran-follow-word[data-quran-follow-word^="'+CSS.escape(verseKey)+':"]')||[])];
  const letterSchedule=[];
  for(const segment of timing.segments){
   const wordIndex=Number(segment?.[0]),wordStart=Number(segment?.[1]),wordEnd=Number(segment?.[2]);
   if(!Number.isFinite(wordIndex)||!Number.isFinite(wordStart)||!Number.isFinite(wordEnd)||wordEnd<=wordStart)continue;
   const wordNode=verseWords.find(node=>Number((node.dataset.quranFollowWord||'').split(':').pop())===wordIndex);
   if(!wordNode)continue;
   const letters=[...wordNode.querySelectorAll('.quran-follow-letter')];
   if(!letters.length)continue;
   letters.forEach((letter,letterIndex)=>{
    const duration=wordEnd-wordStart;
    letterSchedule.push({letter,startMs:wordStart+duration*letterIndex/letters.length,endMs:wordStart+duration*(letterIndex+1)/letters.length,wordNode});
   });
  }
  if(!letterSchedule.length)throw new Error('Les repères de lettres de ce verset sont incomplets. Essayez un autre réciteur ou un autre passage.');
  sequence.push({chapter,verseKey,audioUrl:track.audioUrl,timing,startMs:Number(timing.timestamp_from),endMs:Number(timing.timestamp_to),letterSchedule});
 }
 if(!sequence.length)throw new Error('Aucun verset audio disponible sur cette page.');
 return sequence;
}
function highlightTahaQuranFollowLetter(chunk,playbackMs){
 const reader=$('quranMushafPage');if(!reader)return;
 reader.querySelectorAll('.quran-follow-letter.is-speaking,.quran-follow-word.is-speaking').forEach(node=>node.classList.remove('is-speaking'));
 const active=(chunk.letterSchedule||[]).filter(item=>playbackMs>=item.startMs&&playbackMs<item.endMs).slice(-1)[0];
 if(active){
  active.letter.classList.add('is-speaking');
  active.wordNode.classList.add('is-speaking');
  const verseNode=active.letter.closest('.quran-mushaf-ayah');
  verseNode?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
 }
}
function highlightTahaQuranFollowVerse(chunk){
 const reader=$('quranMushafPage');if(!reader)return;
 const verseWords=[...reader.querySelectorAll('.quran-follow-word[data-quran-follow-word^="'+CSS.escape(chunk.verseKey)+':"]')];
 const verseNode=verseWords[0]?.closest('.quran-mushaf-ayah');
 if(!verseNode)return;
 reader.querySelectorAll('.quran-follow-letter.is-speaking,.quran-follow-word.is-speaking').forEach(node=>node.classList.remove('is-speaking'));
 verseNode.classList.add('quran-follow-verse-complete');
 verseNode.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
}
async function startTahaQuranFollowChunk(index){
 const chunk=tahaQuranFollowChunks[index];
 if(!chunk){finishTahaQuranFollow();return;}
 tahaQuranFollowChunkIndex=index;
 const audio=tahaQuranFollowAudio;if(!audio)throw new Error('Lecteur audio introuvable.');
 audio.pause();
 if(audio.src!==chunk.audioUrl){audio.src=chunk.audioUrl;audio.load();}
 if(audio.readyState<1){
  await new Promise((resolve,reject)=>{
   const done=()=>{cleanup();resolve();},fail=()=>{cleanup();reject(new Error('Impossible de charger le fichier audio.'));};
   const cleanup=()=>{audio.removeEventListener('loadedmetadata',done);audio.removeEventListener('error',fail);};
   audio.addEventListener('loadedmetadata',done,{once:true});audio.addEventListener('error',fail,{once:true});
  });
 }
 audio.currentTime=Math.max(0,chunk.startMs/1000);
 await audio.play();
 if($('quranFollowStop'))$('quranFollowStop').disabled=false;
 setTahaQuranFollowStatus('Écoute du verset '+chunk.verseKey+'… Il sera coloré uniquement après la fin complète de son audio.');
}
function finishTahaQuranFollow(){
 tahaQuranFollowActive=false;tahaQuranFollowLoading=false;tahaQuranFollowCompleting=false;
 if(tahaQuranFollowAudio)tahaQuranFollowAudio.pause();
 if($('quranFollowPlay'))$('quranFollowPlay').disabled=false;
 if($('quranFollowStop'))$('quranFollowStop').disabled=true;
 setTahaQuranFollowStatus('Lecture terminée. Les versets entièrement écoutés restent coloriés.');
}
function completeTahaQuranFollowVerse(){
 const chunk=tahaQuranFollowChunks[tahaQuranFollowChunkIndex];if(!chunk||!tahaQuranFollowActive||tahaQuranFollowCompleting)return;
 tahaQuranFollowCompleting=true;
 highlightTahaQuranFollowVerse(chunk);
 if(tahaQuranFollowChunkIndex<tahaQuranFollowChunks.length-1){
  void startTahaQuranFollowChunk(tahaQuranFollowChunkIndex+1).then(()=>{tahaQuranFollowCompleting=false;}).catch(error=>{tahaQuranFollowCompleting=false;finishTahaQuranFollow();setTahaQuranFollowStatus(error.message||'Lecture impossible.');});
 }else{tahaQuranFollowCompleting=false;finishTahaQuranFollow();}
}
if(tahaQuranFollowAudio){
 tahaQuranFollowAudio.addEventListener('timeupdate',()=>{
  if(!tahaQuranFollowActive)return;
  const chunk=tahaQuranFollowChunks[tahaQuranFollowChunkIndex];if(!chunk)return;
  const ms=tahaQuranFollowAudio.currentTime*1000;
  highlightTahaQuranFollowLetter(chunk,ms);
  if(ms>=chunk.endMs-60)completeTahaQuranFollowVerse();
 });
 tahaQuranFollowAudio.addEventListener('ended',()=>{
  if(tahaQuranFollowActive)completeTahaQuranFollowVerse();
 });
}
$('quranFollowPlay')?.addEventListener('click',async()=>{
 const button=$('quranFollowPlay');if(tahaQuranFollowLoading)return;
 button.disabled=true;tahaQuranFollowLoading=true;
 try{
  if(tahaQuranFollowPrepared&&tahaQuranFollowPreparedPage===tahaQuranCurrentPage){
   tahaQuranFollowPrepared=false;tahaQuranFollowActive=true;tahaQuranFollowLoading=false;
   await startTahaQuranFollowChunk(0);
   button.textContent='▶ Écouter puis colorer chaque verset';
   return;
  }
  clearTahaQuranCompletedVerses();
  setTahaQuranFollowStatus('Préparation de l’audio du premier verset…');
  tahaQuranFollowChunks=await prepareTahaQuranFollowPage(tahaQuranCurrentPage);
  tahaQuranFollowPreparedPage=tahaQuranCurrentPage;
  tahaQuranFollowActive=true;tahaQuranFollowLoading=false;
  try{
   await startTahaQuranFollowChunk(0);
   button.textContent='▶ Écouter puis colorer chaque verset';
  }catch(playError){
   if(playError?.name!=='NotAllowedError')throw playError;
   tahaQuranFollowActive=false;
   const first=tahaQuranFollowChunks[0],audio=tahaQuranFollowAudio;
   audio.src=first.audioUrl;audio.load();
   if(audio.readyState<1)await new Promise((resolve,reject)=>{
    const done=()=>{cleanup();resolve();},fail=()=>{cleanup();reject(new Error('Impossible de préparer le fichier audio.'));};
    const cleanup=()=>{audio.removeEventListener('loadedmetadata',done);audio.removeEventListener('error',fail);};
    audio.addEventListener('loadedmetadata',done,{once:true});audio.addEventListener('error',fail,{once:true});
   });
   audio.currentTime=Math.max(0,first.startMs/1000);
   tahaQuranFollowPrepared=true;
   button.disabled=false;button.textContent='▶ Démarrer l’écoute';
   setTahaQuranFollowStatus('Le premier audio est prêt. Touchez encore une fois « Démarrer l’écoute » pour lancer la lecture. Aucun verset ne sera coloré avant sa fin.');
  }
 }catch(error){
  tahaQuranFollowActive=false;tahaQuranFollowLoading=false;tahaQuranFollowPrepared=false;button.disabled=false;
  button.textContent='▶ Écouter puis colorer chaque verset';
  setTahaQuranFollowStatus('Lecture impossible : '+(error?.message||'erreur inconnue')+' Vérifiez la connexion puis réessayez.');
 }
});
/* Microphone mode: record the teacher/student voice and use live Arabic speech
   recognition to follow the spoken letters on the currently displayed Mushaf page. */
let tahaQuranMicRecognition=null,tahaQuranMicRecorder=null,tahaQuranMicStream=null,tahaQuranMicParts=[],tahaQuranMicUrl=null,tahaQuranMicActive=false,tahaQuranMicCursor=0,tahaQuranMicStartedAt=0,tahaQuranMicTimeline=[];
function normalizeTahaQuranSpeech(value){
 return Array.from(String(value||'').normalize('NFD').replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي')).filter(ch=>/[\u0621-\u064A]/.test(ch));
}
function resetTahaQuranMicLetters(){
 $('quranMushafPage')?.querySelectorAll('.quran-follow-letter.is-speaking,.quran-follow-word.is-speaking').forEach(el=>el.classList.remove('is-speaking'));
}
function mapTahaQuranMicTranscript(transcript,startCursor,atMs,commit){
 const spoken=normalizeTahaQuranSpeech(transcript);
 const nodes=[...($('quranMushafPage')?.querySelectorAll('.quran-follow-letter')||[])];
 if(!nodes.length||!commit)return {cursor:startCursor,mapped:0};
 const expected=nodes.map(node=>(normalizeTahaQuranSpeech(node.textContent)||'')[0]||'');
 let cursor=startCursor,mapped=0;const matches=[];
 for(const char of spoken){
  let found=-1;
  for(let i=cursor;i<Math.min(expected.length,cursor+36);i++){if(expected[i]===char){found=i;break;}}
  if(found<0)continue;matches.push(found);cursor=found+1;mapped++;
 }
 const spacing=Math.min(90,Math.max(35,Math.round(360/Math.max(1,matches.length))));
 matches.forEach((index,i)=>{
  const node=nodes[index],verseNode=node.closest('.quran-mushaf-ayah');
  const nextVerseNode=nodes[index+1]?.closest('.quran-mushaf-ayah');
  const verseKey=verseNode?.dataset.quranVerseKey||'';
  const completesVerse=!!verseNode&&nextVerseNode!==verseNode;
  tahaQuranMicTimeline.push({index,verse_key:completesVerse?verseKey:'',at_ms:Math.max(0,Math.round(atMs-(matches.length-i-1)*spacing))});
  if(completesVerse)verseNode.classList.add('quran-follow-verse-complete');
 });
 tahaQuranMicTimeline.sort((a,b)=>a.at_ms-b.at_ms);tahaQuranMicCursor=cursor;
 return {cursor,mapped};
}
function followTahaQuranMicTranscript(transcript,isFinal){
 if(!isFinal)return;
 const now=Math.max(0,Math.round(performance.now()-tahaQuranMicStartedAt));
 const result=mapTahaQuranMicTranscript(transcript,tahaQuranMicCursor,now,true);
 if(!result.mapped)return;
 setTahaQuranFollowStatus('Verset reconnu et terminé : sa couleur apparaît seulement après la fin de la récitation.');
}
async function stopTahaQuranMicFollow(){
 if(!tahaQuranMicActive&&(!tahaQuranMicRecorder||tahaQuranMicRecorder.state==='inactive'))return;
 tahaQuranMicActive=false;
 try{tahaQuranMicRecognition?.stop();}catch(_){}
 const recorder=tahaQuranMicRecorder;
 if(recorder&&recorder.state!=='inactive'){
  await new Promise(resolve=>{
   const previous=recorder.onstop;
   recorder.onstop=event=>{try{previous?.call(recorder,event);}finally{resolve();}};
   try{recorder.stop();}catch(_){resolve();}
  });
 }
 if(tahaQuranMicStream)tahaQuranMicStream.getTracks().forEach(track=>track.stop());
 tahaQuranMicStream=null;
 const start=$('quranMicFollowStart');if(start){start.disabled=false;start.textContent='🎙️ Recommencer ma récitation';}
 if($('quranMicFollowStop'))$('quranMicFollowStop').disabled=true;
}
$('quranMicFollowStart')?.addEventListener('click',async()=>{
 if(tahaQuranMicActive){void stopTahaQuranMicFollow();return;}
 const start=$('quranMicFollowStart'),stop=$('quranMicFollowStop');
 const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){setTahaQuranFollowStatus('Enregistrement indisponible dans ce navigateur. Ouvrez TAHA dans Chrome ou Safari récent, en HTTPS, puis autorisez le microphone.');return;}
 if(![...($('quranMushafPage')?.querySelectorAll('.quran-follow-letter')||[])].length){setTahaQuranFollowStatus('Ouvrez d’abord une page du Mushaf et attendez le chargement du texte.');return;}
 try{
  start.disabled=true;setTahaQuranFollowStatus('Préparation des versets et des lettres…');
  const micVerses=await fetchTahaQuranFollowPage(tahaQuranCurrentPage);
  renderTahaQuranFollowWords(micVerses);
  tahaQuranMicStream=await navigator.mediaDevices.getUserMedia({audio:true});
  tahaQuranMicParts=[];tahaQuranMicCursor=0;tahaQuranMicTimeline=[];tahaQuranMicStartedAt=performance.now();resetTahaQuranMicLetters();
  tahaQuranMicRecorder=new MediaRecorder(tahaQuranMicStream);
  tahaQuranMicRecorder.ondataavailable=e=>{if(e.data&&e.data.size)tahaQuranMicParts.push(e.data);};
  tahaQuranMicRecorder.onstop=()=>{
   if(tahaQuranMicUrl)URL.revokeObjectURL(tahaQuranMicUrl);
   tahaQuranMicUrl=URL.createObjectURL(new Blob(tahaQuranMicParts,{type:tahaQuranMicRecorder?.mimeType||'audio/webm'}));
   const player=$('quranFollowAudio');if(player){player.src=tahaQuranMicUrl;player.hidden=false;player.load();}
   setTahaQuranFollowStatus('Récitation enregistrée. Réécoutez-la : chaque verset se colore seulement après sa fin complète.');
  };
  tahaQuranMicRecorder.start();
  tahaQuranMicActive=true;
  if(SpeechRecognition){
   tahaQuranMicRecognition=new SpeechRecognition();
   tahaQuranMicRecognition.lang='ar-SA';tahaQuranMicRecognition.continuous=true;tahaQuranMicRecognition.interimResults=true;tahaQuranMicRecognition.maxAlternatives=1;
   tahaQuranMicRecognition.onresult=event=>{
    for(let i=event.resultIndex;i<event.results.length;i++){
     const result=event.results[i];
     followTahaQuranMicTranscript(result[0]?.transcript||'',result.isFinal);
    }
   };
   tahaQuranMicRecognition.onerror=event=>setTahaQuranFollowStatus('Enregistrement audio actif. Suivi vocal indisponible : '+(event.error==='not-allowed'?'autorisez aussi la reconnaissance vocale.':event.error||'erreur'));
   tahaQuranMicRecognition.onend=()=>{if(tahaQuranMicActive){try{tahaQuranMicRecognition.start();}catch(_){}}};
   try{tahaQuranMicRecognition.start();}catch(error){setTahaQuranFollowStatus('Enregistrement audio actif, mais suivi vocal non disponible sur cet appareil.');}
  }
  stop.disabled=false;start.textContent='■ Terminer ma récitation';
  if(SpeechRecognition)setTahaQuranFollowStatus('Micro actif : récitez le passage affiché.');
  else setTahaQuranFollowStatus('Audio enregistré localement. Le suivi vocal en direct n’est pas pris en charge par ce navigateur.');
 }catch(error){
  start.disabled=false;start.textContent='🎙️ Commencer ma récitation';stop.disabled=true;
  if(tahaQuranMicStream)tahaQuranMicStream.getTracks().forEach(track=>track.stop());
  setTahaQuranFollowStatus('Impossible de démarrer le microphone : '+(error?.message||'vérifiez les autorisations du navigateur.'));
 }
});
$('quranMicFollowStop')?.addEventListener('click',()=>{void stopTahaQuranMicFollow();});
const tahaQuranMicAudio=$('quranFollowAudio');
if(tahaQuranMicAudio){
 const sync=()=>{
  const ms=tahaQuranMicAudio.currentTime*1000;
  resetTahaQuranMicLetters();
  clearTahaQuranCompletedVerses();
  let last=null;
  for(const item of tahaQuranMicTimeline){
   if(item.at_ms>ms)break;
   if(!item.verse_key)continue;
   const verseNode=$('quranMushafPage')?.querySelector('.quran-mushaf-ayah[data-quran-verse-key="'+CSS.escape(item.verse_key)+'"]');
   if(!verseNode)continue;
   verseNode.classList.add('quran-follow-verse-complete');last=verseNode;
  }
  if(last)last.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
 };
 tahaQuranMicAudio.addEventListener('timeupdate',sync);
 tahaQuranMicAudio.addEventListener('seeked',sync);
 tahaQuranMicAudio.addEventListener('play',sync);
 // Les lettres confirmées restent colorées même après la fin de la réécoute.
 tahaQuranMicAudio.addEventListener('loadedmetadata',()=>{tahaQuranMicAudio.currentTime=0;sync();});
}

$('quranFollowStop')?.addEventListener('click',()=>{
 tahaQuranFollowActive=false;tahaQuranFollowCompleting=false;if(tahaQuranFollowAudio)tahaQuranFollowAudio.pause();
 if($('quranFollowPlay'))$('quranFollowPlay').disabled=false;
 if($('quranFollowStop'))$('quranFollowStop').disabled=true;
 setTahaQuranFollowStatus('Lecture arrêtée. Seuls les versets entièrement écoutés restent soulignés.');
});

/* Registre privé des 114 sourates apprises par chaque élève. */
let tahaAdminQuranStudents=[],tahaAdminQuranRows=[],tahaAdminQuranSelectedStudentId='';
async function applyTahaQuranLessonMastery(studentId,lesson,teacherId){
 const refs=lesson?.quran_reference?.selected_ayahs||[];if(!refs.length)return;
 const unique=new Map(refs.map(item=>[Number(item.surah_number)+':'+Number(item.ayah_number),item]));
 const rows=[...unique.values()].filter(item=>item.surah_number>=1&&item.surah_number<=114&&item.ayah_number>=1&&item.ayah_number<=286).map(item=>({student_id:studentId,surah_number:item.surah_number,ayah_number:item.ayah_number,lesson_id:lesson.id,validated_by:teacherId,validated_at:new Date().toISOString()}));
 if(!rows.length)return;
 const {error}=await tahaClient.from('student_quran_ayah_mastery').upsert(rows,{onConflict:'student_id,surah_number,ayah_number'});if(error)throw error;
 for(const surahNumber of [...new Set(rows.map(row=>Number(row.surah_number)))]){const meta=(window.tahaSurahMeta||[]).find(item=>Number(item.number)===surahNumber);if(!meta)continue;const {count,error:countError}=await tahaClient.from('student_quran_ayah_mastery').select('ayah_number',{count:'exact',head:true}).eq('student_id',studentId).eq('surah_number',surahNumber);if(countError)throw countError;if(Number(count)>=Number(meta.numberOfAyahs)){const {error:progressError}=await tahaClient.from('student_quran_surah_progress').upsert({student_id:studentId,surah_number:surahNumber,surah_name:meta.name,is_memorized:true,marked_by:teacherId,updated_at:new Date().toISOString()},{onConflict:'student_id,surah_number'});if(progressError)throw progressError;}}
}
async function loadTahaAdminQuranProgress(students){
 const section=$('quranSurahProgressAdmin');if(!section)return;
 tahaAdminQuranStudents=(students||[]).slice();
 const select=$('quranProgressStudentSelect'),status=$('quranProgressSaveStatus');
 if(!tahaAdminQuranStudents.length){
  if(select)select.innerHTML='<option value="">Aucun élève actif</option>';
  $('quranProgressSurahGrid').innerHTML='<p>Aucun élève à afficher.</p>';renderTahaQuranProgressSummary([]);renderTahaQuranRanking([],[]);return;
 }
 if(!window.tahaSurahMeta?.length)await loadSurahList();
 const prior=tahaAdminQuranSelectedStudentId;
 if(select){
  select.innerHTML=tahaAdminQuranStudents.map(student=>'<option value="'+escapeTaha(student.id)+'">'+escapeTaha(student.full_name||'Élève sans nom')+'</option>').join('');
  tahaAdminQuranSelectedStudentId=tahaAdminQuranStudents.some(student=>String(student.id)===String(prior))?String(prior):String(tahaAdminQuranStudents[0]?.id||'');
  select.value=tahaAdminQuranSelectedStudentId;
  if(!select.dataset.bound){select.dataset.bound='yes';select.addEventListener('change',()=>{tahaAdminQuranSelectedStudentId=select.value;renderTahaQuranSurahEditor();});}
 }
 const {data,error}=await tahaClient.from('student_quran_surah_progress').select('student_id,surah_number,surah_name,is_memorized,teacher_note,marked_by,updated_at').in('student_id',tahaAdminQuranStudents.map(student=>student.id));
 if(error){
  if(status)status.textContent='Lecture du suivi impossible : '+error.message;
  $('quranProgressSurahGrid').innerHTML='<p>Le registre de progression n’a pas pu être chargé. Actualisez la page ou contactez l’administration.</p>';
  return;
 }
 tahaAdminQuranRows=data||[];
 renderTahaQuranRanking(tahaAdminQuranStudents,tahaAdminQuranRows);
 renderTahaQuranSurahEditor();
 const save=$('saveQuranSurahProgress');
 if(save&&!save.dataset.bound){
  save.dataset.bound='yes';
  save.addEventListener('click',async()=>{
   const studentId=$('quranProgressStudentSelect')?.value;if(!studentId)return;
   const surahs=window.tahaSurahMeta||[];if(surahs.length!==114){alert('La liste des 114 sourates n’est pas encore disponible.');return;}
   const previousRows=tahaAdminQuranRows.filter(row=>String(row.student_id)===String(studentId));
   const previousMap=new Map(previousRows.map(row=>[Number(row.surah_number),row]));
   const selected=new Set([...$('quranProgressSurahGrid').querySelectorAll('[data-quran-surah]:checked')].map(input=>Number(input.dataset.quranSurah)));
   const now=new Date().toISOString();
   const payload=surahs.map(surah=>({student_id:studentId,surah_number:Number(surah.number),surah_name:surah.name,is_memorized:selected.has(Number(surah.number)),marked_by:currentTahaUser?.id||null,updated_at:now}));
   save.disabled=true;save.textContent='Enregistrement…';if(status)status.textContent='Enregistrement des 114 sourates…';
   try{
    const {error:saveError}=await tahaClient.from('student_quran_surah_progress').upsert(payload,{onConflict:'student_id,surah_number'});
    if(saveError)throw saveError;
    await loadTahaAdminQuranProgress(tahaAdminQuranStudents);
    if(status)status.textContent='Progression enregistrée : '+selected.size+' sourate(s) apprise(s) sur 114.';
   }catch(error){if(status)status.textContent='Enregistrement impossible : '+(error.message||'Erreur inconnue');}
   finally{save.disabled=false;save.textContent='Enregistrer la progression';}
  });
 }
 if(status)status.textContent='Choisissez les sourates entièrement apprises, puis enregistrez.';
}
function renderTahaQuranProgressSummary(selectedNumbers){
 const count=selectedNumbers.length,percent=Math.round(count/114*100),summary=$('quranProgressLiveSummary');if(!summary)return;
 summary.innerHTML='<strong>'+percent+' %</strong><span>'+count+' sourate(s) apprise(s) sur 114</span><i><em style="width:'+percent+'%"></em></i>';
}
function renderTahaQuranSurahEditor(){
 const grid=$('quranProgressSurahGrid');if(!grid)return;
 const studentId=tahaAdminQuranSelectedStudentId;
 const rows=tahaAdminQuranRows.filter(row=>String(row.student_id)===String(studentId));
 const learned=new Set(rows.filter(row=>row.is_memorized===true).map(row=>Number(row.surah_number)));
 const surahs=window.tahaSurahMeta||[];
 if(!surahs.length){grid.innerHTML='<p>Chargement de la liste des sourates…</p>';return;}
 grid.innerHTML=surahs.map(surah=>'<label class="quran-progress-surah-item"><input type="checkbox" data-quran-surah="'+Number(surah.number)+'" '+(learned.has(Number(surah.number))?'checked':'')+'><span class="quran-progress-surah-number">'+Number(surah.number)+'</span><span class="quran-progress-surah-names"><b lang="ar" dir="rtl">'+escapeTaha(surah.name)+'</b><small>'+escapeTaha(surah.englishName||'')+'</small></span></label>').join('');
 renderTahaQuranProgressSummary([...learned]);
 if(!grid.dataset.bound){
  grid.dataset.bound='yes';
  grid.addEventListener('change',()=>renderTahaQuranProgressSummary([...grid.querySelectorAll('[data-quran-surah]:checked')].map(input=>Number(input.dataset.quranSurah))));
 }
}
function renderTahaQuranRanking(students,rows){
 const target=$('quranJourneyRows');if(!target)return;
 const ranked=(students||[]).map(student=>{
  const completed=(rows||[]).filter(row=>String(row.student_id)===String(student.id)&&row.is_memorized===true);
  const first=completed.reduce((min,row)=>Math.min(min,Number(row.surah_number)||999),999);
  const latest=completed.slice().sort((x,y)=>new Date(y.updated_at||0)-new Date(x.updated_at||0))[0];
  return {name:student.full_name||'Élève sans nom',count:completed.length,percent:Math.round(completed.length/114*100),first,last:latest?.surah_name||''};
 }).sort((x,y)=>y.count-x.count||x.first-y.first||x.name.localeCompare(y.name,'fr'));
 target.innerHTML=ranked.length?ranked.map((row,index)=>'<li class="journey-student-row"><span class="journey-student-rank">'+(index+1)+'</span><span class="journey-student-name">'+escapeTaha(row.name)+'<small>'+row.count+' / 114 sourates'+(row.last?' · dernière validation : '+escapeTaha(row.last):'')+'</small></span><span class="journey-student-percent"><b>'+row.percent+'%</b><i><em style="width:'+row.percent+'%"></em></i></span></li>').join(''):'<li class="journey-empty">Aucun élève enregistré.</li>';
}


function setAuthMessage(t){const el=$('authMessage');if(el)el.textContent=t}

/* Demandes publiques de renseignements et boîte de réception administrateur. */
let tahaCourseInquiryChannel=null;
let tahaCourseInquiryItems=[];
let tahaSelectedInquiryId=null;
function tahaEscapeHtml(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function tahaFormatInquiryDate(value){try{return new Date(value).toLocaleString('fr-FR',{dateStyle:'medium',timeStyle:'short'});}catch(e){return '';}}
let tahaCourseInboxView='inbox';
function renderCourseInquiryList(){
 const list=$('courseInquiryList');if(!list)return;
 const inbox=tahaCourseInquiryItems.filter(x=>!x.archived_at),trash=tahaCourseInquiryItems.filter(x=>!!x.archived_at);
 const unread=inbox.filter(x=>x.status==='new').length;
 const count=$('courseInquiryCount');if(count)count.textContent=inbox.length+' message'+(inbox.length>1?'s':'')+' · '+unread+' non lu'+(unread>1?'s':'');
 $('courseInboxTabInbox')?.classList.toggle('active',tahaCourseInboxView==='inbox');
 $('courseInboxTabTrash')?.classList.toggle('active',tahaCourseInboxView==='trash');
 const items=tahaCourseInboxView==='trash'?trash:inbox;
 if(!items.length){list.innerHTML='<div class="inbox-empty-state"><span>'+(tahaCourseInboxView==='trash'?'🗑️':'✉️')+'</span><b>'+(tahaCourseInboxView==='trash'?'La corbeille est vide':'Aucun message reçu')+'</b><p>'+(tahaCourseInboxView==='trash'?'Les messages classés apparaîtront ici.':'Les demandes envoyées depuis le site apparaîtront ici.')+'</p></div>';return;}
 list.innerHTML=items.map(x=>'<div class="course-inquiry-row"><button type="button" class="course-inquiry-item '+(x.id===tahaSelectedInquiryId?'active':'')+'" data-inquiry-open="'+tahaEscapeHtml(x.id)+'"><span class="course-inquiry-item-top"><strong>'+tahaEscapeHtml(x.full_name)+'</strong><em class="inquiry-status '+tahaEscapeHtml(x.status)+'">'+(x.archived_at?'Corbeille':x.status==='new'?'Non lu':x.status==='read'?'Lu':'Répondu')+'</em></span><small>'+tahaEscapeHtml(tahaFormatInquiryDate(x.created_at))+'</small><span>'+tahaEscapeHtml(x.course_mode)+' · '+tahaEscapeHtml(x.courses_per_week)+' / semaine</span><p>'+tahaEscapeHtml(x.message||'Demande de renseignements sur les cours.')+'</p></button><details class="inquiry-item-menu"><summary aria-label="Actions du message">⋮</summary><div class="inquiry-item-menu-panel">'+(x.archived_at?'<button type="button" data-inquiry-restore="'+tahaEscapeHtml(x.id)+'">↶ Restaurer</button>':'<button type="button" data-inquiry-read="'+tahaEscapeHtml(x.id)+'">'+(x.status==='new'?'✓ Marquer comme lu':'◉ Marquer comme non lu')+'</button><button type="button" class="is-danger" data-inquiry-archive="'+tahaEscapeHtml(x.id)+'">🗑 Supprimer</button>')+'</div></details></div>').join('');
 list.querySelectorAll('[data-inquiry-open]').forEach(btn=>btn.addEventListener('click',()=>openCourseInquiry(btn.dataset.inquiryOpen)));
 list.querySelectorAll('[data-inquiry-read]').forEach(btn=>btn.addEventListener('click',async()=>{const item=tahaCourseInquiryItems.find(x=>x.id===btn.dataset.inquiryRead);if(!item)return;const status=item.status==='new'?'read':'new';const patch={status,read_at:status==='read'?new Date().toISOString():null};const {error}=await tahaClient.from('course_inquiries').update(patch).eq('id',item.id);if(error){alert('Modification impossible : '+error.message);return;}Object.assign(item,patch);renderCourseInquiryList();}));
 list.querySelectorAll('[data-inquiry-archive]').forEach(btn=>btn.addEventListener('click',async()=>{const item=tahaCourseInquiryItems.find(x=>x.id===btn.dataset.inquiryArchive);if(!item)return;const now=new Date().toISOString();const {error}=await tahaClient.from('course_inquiries').update({archived_at:now}).eq('id',item.id);if(error){alert('Classement impossible : '+error.message);return;}item.archived_at=now;if(tahaSelectedInquiryId===item.id){tahaSelectedInquiryId=null;$('courseInboxWorkspace')?.classList.remove('is-reading');$('courseInquiryDetail').innerHTML='<div class="inbox-detail-placeholder"><span>🗑️</span><b>Message placé dans la corbeille</b><p>Vous pourrez le restaurer depuis l’onglet Corbeille.</p></div>';}renderCourseInquiryList();}));
 list.querySelectorAll('[data-inquiry-restore]').forEach(btn=>btn.addEventListener('click',async()=>{const item=tahaCourseInquiryItems.find(x=>x.id===btn.dataset.inquiryRestore);if(!item)return;const {error}=await tahaClient.from('course_inquiries').update({archived_at:null}).eq('id',item.id);if(error){alert('Restauration impossible : '+error.message);return;}item.archived_at=null;renderCourseInquiryList();}));
}
function openCourseInquiry(id){
 const item=tahaCourseInquiryItems.find(x=>x.id===id);if(!item)return;
 tahaSelectedInquiryId=id;renderCourseInquiryList();
 const workspace=$('courseInboxWorkspace');workspace?.classList.add('is-reading');
 const detail=$('courseInquiryDetail');if(!detail)return;
 const digits=tahaWhatsAppNumber(item.phone||'');
 const defaultReply='Assalâmou alaykoum '+(item.full_name||'')+',\n\nBienvenue sur le site de TAHA ACADEMY ! Nous vous remercions sincèrement de l’intérêt que vous portez à notre établissement. Nous avons bien reçu votre demande concernant '+(item.course_mode||'nos cours')+'.\n\nNotre équipe sera heureuse de vous présenter nos cours, nos horaires et les modalités d’inscription, puis de vous accompagner dans votre apprentissage du Coran et des sciences islamiques.\n\nVous pouvez découvrir notre site : https://taha-academy-sigma.vercel.app\nPour un échange direct, répondez à ce message sur WhatsApp.\n\nQu’Allah vous bénisse et vous facilite.\nL’équipe TAHA ACADEMY — Dakar, Sénégal.';
 const reply=item.admin_reply||defaultReply;
 detail.innerHTML='<div class="inquiry-detail-top"><div><span class="eyebrow">MESSAGE · TAHA ACADEMY</span><h4>'+tahaEscapeHtml(item.full_name)+'</h4><p>'+tahaEscapeHtml(tahaFormatInquiryDate(item.created_at))+'</p></div><span class="inquiry-status '+tahaEscapeHtml(item.status)+'">'+(item.archived_at?'Dans la corbeille':item.status==='new'?'Nouveau':item.status==='read'?'Lu':'Répondu')+'</span></div><button type="button" class="inbox-back-button" id="courseInboxBack">← Retour aux messages</button><dl class="inquiry-facts"><div><dt>Téléphone</dt><dd>'+tahaEscapeHtml(item.phone)+'</dd></div><div><dt>Formule demandée</dt><dd>'+tahaEscapeHtml(item.course_mode)+'</dd></div><div><dt>Rythme</dt><dd>'+tahaEscapeHtml(item.courses_per_week)+' · '+tahaEscapeHtml(item.hours_per_week)+'</dd></div></dl><div class="inquiry-message"><b>Message reçu</b><p>'+tahaEscapeHtml(item.message||'La personne demande des renseignements sur les cours.')+'</p></div>'+(item.archived_at?'<div class="inbox-trash-actions"><p>Ce message est conservé dans la corbeille. Vous pouvez le restaurer à tout moment.</p><button type="button" class="primary-btn" id="restoreCourseInquiry">↶ Restaurer dans la réception</button></div>':'<form id="courseInquiryReplyForm" class="inquiry-reply-form"><label for="courseInquiryReply">Votre réponse (déjà préparée, modifiable)</label><textarea id="courseInquiryReply" rows="5" maxlength="4000">'+tahaEscapeHtml(reply)+'</textarea><div class="inquiry-reply-actions"><button class="secondary-btn" type="submit">Enregistrer la réponse</button><details class="inquiry-send-menu"><summary>Envoyer / ouvrir ▾</summary><div class="inquiry-send-menu-panel"><button class="primary-btn" type="button" id="sendAndArchiveInquiry">WhatsApp · envoyer la réponse</button><button class="secondary-btn" type="button" id="openTahaAcademyFromInquiry">Ouvrir le site TAHA Academy</button></div></details></div><p class="inquiry-reply-note">Le menu vous permet d’ouvrir WhatsApp avec le message prérempli ou d’ouvrir le site TAHA Academy. Dans WhatsApp, appuyez sur « Envoyer » pour transmettre réellement le texte.</p><p id="courseInquiryReplyFeedback" role="status"></p></form>')+(item.admin_reply?'<div class="saved-inquiry-reply"><b>Dernière réponse enregistrée</b><p>'+tahaEscapeHtml(item.admin_reply)+'</p></div>':'');
 $('courseInboxBack')?.addEventListener('click',()=>{workspace?.classList.remove('is-reading');tahaSelectedInquiryId=null;detail.innerHTML='<p>Sélectionnez un message pour le lire.</p>';renderCourseInquiryList();});
 $('restoreCourseInquiry')?.addEventListener('click',async()=>{
  const btn=$('restoreCourseInquiry');btn.disabled=true;btn.textContent='Restauration…';
  const {error}=await tahaClient.from('course_inquiries').update({archived_at:null}).eq('id',id);
  if(error){btn.disabled=false;btn.textContent='↶ Restaurer dans la réception';alert('Restauration impossible : '+error.message);return;}
  tahaSelectedInquiryId=null;tahaCourseInboxView='inbox';workspace?.classList.remove('is-reading');await loadCourseInquiries();
 });
 const form=$('courseInquiryReplyForm');
 form?.addEventListener('submit',async e=>{
  e.preventDefault();const field=$('courseInquiryReply'),reply=field.value.trim(),feedback=$('courseInquiryReplyFeedback');
  if(!reply){feedback.textContent='Écrivez votre réponse avant de l’enregistrer.';return;}
  const btn=form.querySelector('button[type="submit"]');btn.disabled=true;feedback.textContent='Enregistrement…';
  const {error}=await tahaClient.from('course_inquiries').update({admin_reply:reply,status:'replied',replied_at:new Date().toISOString()}).eq('id',id);
  btn.disabled=false;
  if(error){feedback.textContent='Impossible d’enregistrer la réponse : '+error.message;return;}
  feedback.textContent='Réponse enregistrée. Vous pouvez maintenant ouvrir WhatsApp pour l’envoyer.';
  const row=tahaCourseInquiryItems.find(x=>x.id===id);if(row){row.admin_reply=reply;row.status='replied';row.replied_at=new Date().toISOString();}
  renderCourseInquiryList();
 });
 $('openTahaAcademyFromInquiry')?.addEventListener('click',()=>{window.open('https://taha-academy-sigma.vercel.app','_blank','noopener');});
 $('sendAndArchiveInquiry')?.addEventListener('click',async()=>{
  const field=$('courseInquiryReply'),reply=field.value.trim(),feedback=$('courseInquiryReplyFeedback'),btn=$('sendAndArchiveInquiry');
  if(!reply){feedback.textContent='Écrivez votre réponse avant de continuer.';return;}
  if(!digits){feedback.textContent='Le numéro du demandeur est invalide : impossible d’ouvrir WhatsApp.';return;}
  const waUrl='https://wa.me/'+digits+'?text='+encodeURIComponent(reply);
  window.open(waUrl,'_blank','noopener');
  btn.disabled=true;btn.textContent='Classement…';feedback.textContent='Ouverture de WhatsApp et classement du message…';
  const now=new Date().toISOString();
  const {error}=await tahaClient.from('course_inquiries').update({admin_reply:reply,status:'replied',replied_at:now,archived_at:now}).eq('id',id);
  if(error){btn.disabled=false;btn.textContent='Répondre sur WhatsApp et classer';feedback.textContent='WhatsApp est ouvert, mais le classement a échoué : '+error.message;return;}
  tahaSelectedInquiryId=null;workspace?.classList.remove('is-reading');tahaCourseInboxView='inbox';await loadCourseInquiries();
 });
 if(item.status==='new'&&!item.archived_at){
  tahaClient.from('course_inquiries').update({status:'read',read_at:new Date().toISOString()}).eq('id',id).then(({error})=>{if(!error){const row=tahaCourseInquiryItems.find(x=>x.id===id);if(row)row.status='read';renderCourseInquiryList();}});
 }
}
async function loadCourseInquiries(){ const list=$('courseInquiryList');if(list)list.innerHTML='<p>Chargement des messages…</p>';
 const {data,error}=await tahaClient.from('course_inquiries').select('*').order('created_at',{ascending:false}).limit(200);
 if(error){if(list)list.textContent='Impossible de charger les messages : '+error.message;return;}
 tahaCourseInquiryItems=data||[];renderCourseInquiryList();
 if(tahaSelectedInquiryId&&tahaCourseInquiryItems.some(x=>x.id===tahaSelectedInquiryId))openCourseInquiry(tahaSelectedInquiryId);
 else if($('courseInquiryDetail')&&!$('courseInboxWorkspace')?.classList.contains('is-reading'))$('courseInquiryDetail').innerHTML='<div class="inbox-detail-placeholder"><span>✉️</span><b>Vos messages, en un seul endroit</b><p>Choisissez un message dans la liste pour lire son contenu et répondre.</p></div>';
}

function notifyNewCourseInquiry(row){
 if(typeof Notification==='undefined'||Notification.permission!=='granted')return;
 const title='Nouvelle demande · TAHA ACADEMY';
 const body=(row.full_name||'Un visiteur')+' : '+(row.course_mode||'Renseignements sur les cours');
 const options={body,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',tag:'taha-inquiry-'+row.id,data:{url:'/#courseInquiryInbox'}};
 if(tahaServiceWorkerRegistration?.showNotification)tahaServiceWorkerRegistration.showNotification(title,options).catch(()=>{});
 else {try{const n=new Notification(title,options);n.onclick=()=>{window.focus();location.hash='courseInquiryInbox';n.close();};}catch(e){}}
}
function subscribeCourseInquiryRealtime(){
 if(!tahaClient||tahaCourseInquiryChannel)return;
 tahaCourseInquiryChannel=tahaClient.channel('taha-course-inquiries-admin').on('postgres_changes',{event:'INSERT',schema:'public',table:'course_inquiries'},payload=>{
  loadCourseInquiries();
  notifyNewCourseInquiry(payload.new||{});
 }).subscribe();
}
$('refreshCourseInquiries')?.addEventListener('click',loadCourseInquiries);
$('openCourseInbox')?.addEventListener('click',()=>{$('courseInboxWorkspace').hidden=false;$('openCourseInbox').hidden=true;tahaCourseInboxView='inbox';tahaSelectedInquiryId=null;$('courseInboxWorkspace')?.classList.remove('is-reading');loadCourseInquiries();});
$('closeCourseInbox')?.addEventListener('click',()=>{$('courseInboxWorkspace').hidden=true;$('openCourseInbox').hidden=false;tahaSelectedInquiryId=null;});
$('courseInboxTabInbox')?.addEventListener('click',()=>{tahaCourseInboxView='inbox';tahaSelectedInquiryId=null;$('courseInboxWorkspace')?.classList.remove('is-reading');$('courseInquiryDetail').innerHTML='<p>Sélectionnez un message pour le lire.</p>';renderCourseInquiryList();});
$('courseInboxTabTrash')?.addEventListener('click',()=>{tahaCourseInboxView='trash';tahaSelectedInquiryId=null;$('courseInboxWorkspace')?.classList.remove('is-reading');$('courseInquiryDetail').innerHTML='<p>Sélectionnez un message pour le lire.</p>';renderCourseInquiryList();});
async function activateTahaBackgroundPush(statusNode){
 const setStatus=message=>{if(statusNode)statusNode.textContent=message;};
 try{
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const installed=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  // iOS/iPadOS autorise Web Push uniquement depuis une web app ajoutée à l’écran d’accueil.
  // Tester ce prérequis avant les API évite d'afficher à tort « navigateur non pris en charge »
  // lorsque l'élève ouvre TAHA dans un navigateur intégré ou un onglet Safari.
  if(isIOS&&!installed)throw new Error('Pour recevoir les notifications sur iPhone/iPad : ouvrez cette adresse dans Safari, touchez Partager → Sur l’écran d’accueil → Ajouter, puis ouvrez TAHA avec sa nouvelle icône. Revenez ensuite ici et activez les notifications.');
  if(!window.isSecureContext)throw new Error('Les notifications TAHA exigent une connexion HTTPS sécurisée. Ouvrez https://taha-academy-sigma.vercel.app.');
  if(!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window)){
   throw new Error('Ce navigateur intégré ne permet pas les notifications push. Ouvrez TAHA dans Safari (iPhone/iPad) ou dans Chrome/Firefox/Edge (Android et ordinateur), puis réessayez. Sur iPhone/iPad, ajoutez d’abord TAHA à l’écran d’accueil.');
  }
  if(!currentTahaUser)throw new Error('Connectez-vous à votre compte TAHA.');
  let permission=Notification.permission;if(permission!=='granted')permission=await Notification.requestPermission();
  if(permission!=='granted')throw new Error('Autorisation refusée. Activez les notifications dans les réglages du téléphone.');
  tahaServiceWorkerRegistration=await navigator.serviceWorker.register('/service-worker.js');
  const ready=await navigator.serviceWorker.ready,edge=TAHA_SUPABASE_URL+'/functions/v1/taha-spiritual-push';
  const keyResponse=await fetch(edge+'?action=public-key',{headers:{apikey:TAHA_SUPABASE_KEY}});
  const keyData=await keyResponse.json();if(!keyResponse.ok||!keyData.publicKey)throw new Error('Clé de notification indisponible.');
  const b64=keyData.publicKey,pad='='.repeat((4-b64.length%4)%4),raw=atob(b64.replace(/-/g,'+').replace(/_/g,'/')+pad);
  const applicationServerKey=Uint8Array.from(raw,c=>raw.charCodeAt(0));
  let subscription=await ready.pushManager.getSubscription();
  if(!subscription)subscription=await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
  const session=await tahaClient.auth.getSession(),token=session.data?.session?.access_token;
  if(!token)throw new Error('Session TAHA expirée. Reconnectez-vous.');
  const headers={'Content-Type':'application/json','apikey':TAHA_SUPABASE_KEY,'Authorization':'Bearer '+token};
  const saved=await fetch(edge,{method:'POST',headers,body:JSON.stringify({action:'subscribe',subscription:subscription.toJSON()})});
  const result=await saved.json().catch(()=>({}));if(!saved.ok||!result.subscribed)throw new Error(result.error||'Impossible d’enregistrer cet appareil.');
  const refreshed=await fetch(edge,{method:'POST',headers,body:JSON.stringify({action:'refresh'})});
  const refreshResult=await refreshed.json().catch(()=>({}));if(!refreshed.ok||!refreshResult.ok)throw new Error(refreshResult.error||'Programmation des rappels impossible.');
  const test=await fetch(edge,{method:'POST',headers,body:JSON.stringify({action:'test_push'})});
  const testResult=await test.json().catch(()=>({}));if(!test.ok||!testResult.ok)throw new Error(testResult.error||'Le test de notification a échoué.');
  setStatus('Appareil enregistré. Le service push a accepté le test ('+testResult.accepted+' appareil(s)). Les demandes et rappels sont envoyés en arrière-plan lorsque les autorisations et la connexion du téléphone le permettent.');
  const a=$('adminReminderStatus'),i=$('courseInquiryNotificationStatus');
  if(a&&statusNode!==a)a.textContent='Notifications push activées. Rappels de cours programmés côté serveur.';
  if(i&&statusNode!==i)i.textContent='Notifications push activées sur cet appareil.';
 }catch(error){setStatus(error.message||'Activation des notifications impossible.');return false;}
 return true;
}
$('enableCourseInquiryNotifications')?.addEventListener('click',()=>activateTahaBackgroundPush($('courseInquiryNotificationStatus')));
$('tahaMasterclassEnablePush')?.addEventListener('click',()=>activateTahaBackgroundPush($('tahaMasterclassPushStatus')));
$('enrollmentForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const form=e.currentTarget,button=form.querySelector('button[type="submit"]'),feedback=$('enrollmentFeedback');
 const values=new FormData(form),fullName=String(values.get('name')||'').trim(),phone=String(values.get('phone')||'').trim();
 if(!values.get('consent')){if(feedback)feedback.textContent='Veuillez accepter l’utilisation de ces informations pour recevoir une réponse.';return;}
 if(button)button.disabled=true;if(feedback)feedback.textContent='Envoi sécurisé de votre demande…';
 try{
  const response=await fetch(TAHA_SUPABASE_URL+'/functions/v1/taha-spiritual-push',{
   method:'POST',headers:{'Content-Type':'application/json','apikey':TAHA_SUPABASE_KEY},
   body:JSON.stringify({action:'submit_inquiry',full_name:fullName,student_phone:phone,mode:String(values.get('mode')||''),frequency:String(values.get('frequency')||''),hours:String(values.get('hours')||''),notes:String(values.get('note')||'').trim(),privacy_consent:true,website:''})
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.ok)throw new Error(result.error||'Impossible d’enregistrer votre demande.');
  form.reset();if(feedback)feedback.textContent='Votre demande est enregistrée. Une notification a été envoyée aux appareils administrateur disponibles. TAHA ACADEMY pourra vous répondre au numéro indiqué.';
 }catch(error){if(feedback)feedback.textContent='Votre demande n’a pas pu être enregistrée : '+(error.message||'Vérifiez votre connexion puis réessayez.');}
 finally{if(button)button.disabled=false;}
});


let tahaPresenceChannel=null;
function updateTahaOnlineCards(){
 const online=window.tahaOnlineUserIds||new Set();
 document.querySelectorAll('[data-student-card]').forEach(card=>{
  const uid=card.dataset.studentAuthUser||'';
  const dot=card.querySelector('[data-student-online]');
  if(!dot)return;
  const isOnline=!!uid&&online.has(uid);
  dot.classList.toggle('is-online',isOnline);
  dot.classList.toggle('is-offline',!isOnline);
  dot.textContent=isOnline?'En ligne':'Hors ligne';
  dot.setAttribute('aria-label',isOnline?'Élève connecté actuellement':'Élève hors ligne');
 });
}
async function startTahaPresence(profile,user){
 if(tahaPresenceChannel){await tahaClient.removeChannel(tahaPresenceChannel);tahaPresenceChannel=null;}
 const channel=tahaClient.channel('taha-presence-global',{config:{presence:{key:user.id}}});
 channel.on('presence',{event:'sync'},()=>{
  const state=channel.presenceState(),ids=new Set();
  Object.entries(state).forEach(([uid,rows])=>{if((rows||[]).some(row=>row.online===true))ids.add(uid);});
  window.tahaOnlineUserIds=ids;updateTahaOnlineCards();
 }).subscribe(async status=>{
  if(status==='SUBSCRIBED') await channel.track({online:true,role:profile.role,student_id:profile.student_id||null,joined_at:new Date().toISOString()});
 });
 tahaPresenceChannel=channel;
}
async function stopTahaPresence(){
 if(tahaPresenceChannel&&tahaClient)await tahaClient.removeChannel(tahaPresenceChannel);
 tahaPresenceChannel=null;window.tahaOnlineUserIds=new Set();updateTahaOnlineCards();
}

async function loadTahaSession(){
 if(!tahaClient)return;
 const {data,error:sessionError}=await tahaClient.auth.getSession();
 if(sessionError){
  await tahaClient.auth.signOut({scope:'local'}).catch(()=>{});
  currentTahaUser=null;currentTahaProfile=null;currentTahaStudent=null;
  $('authPanel').hidden=false;$('dashboardPanel').hidden=true;
  setAuthMessage('Votre ancienne session a expiré. Connectez-vous à nouveau avec vos identifiants habituels.');
  return;
 }
 const session=data?.session;
 if(!session){await stopTahaPresence();$('authPanel').hidden=false;$('dashboardPanel').hidden=true;return}
 currentTahaUser=session.user;
 const {data:profile,error}=await tahaClient.from('profiles').select('user_id,email,role,student_id,photo_path').eq('user_id',session.user.id).maybeSingle();
 if(error||!profile){
  currentTahaUser=null;currentTahaProfile=null;currentTahaStudent=null;
  $('dashboardPanel').hidden=true;$('authPanel').hidden=false;
  setAuthMessage('Profil non trouvé. Contactez l’administrateur TAHA.');
  return;
 }
 // Une session élève déjà vérifiée est conservée de façon sécurisée par Supabase.
 // L'élève ne ressaisit son code qu'après une déconnexion volontaire ou l'expiration réelle de sa session.
 currentTahaProfile=profile;
  await startTahaPresence(profile,session.user);
  // Fail closed: never let an unlinked student account open an unassigned or shared student folder.
  if(['student','parent'].includes(profile.role)&&!profile.student_id){
   $('dashboardPanel').hidden=true;$('authPanel').hidden=false;
   setAuthMessage('Ce compte élève n’est pas encore relié à une boîte pédagogique personnelle. Contactez l’administrateur TAHA pour associer le bon dossier.');
   return;
  }
  const isTahaAdmin=['admin','director'].includes(profile.role);
  document.body.classList.toggle('taha-student-entry',['student','parent'].includes(profile.role)||tahaStudentEntryParams.has('student_code')||tahaStudentEntryParams.has('call')||tahaStudentEntryParams.get('espace')==='eleve');
  document.body.classList.toggle('taha-student-authenticated',['student','parent'].includes(profile.role));
  document.body.classList.toggle('taha-call-entry',tahaStudentEntryParams.has('call'));
  $('authPanel').hidden=true;$('dashboardPanel').hidden=false;
 $('userRole').textContent='ESPACE '+profile.role.toUpperCase();$('welcomeName').textContent=session.user.email||'Bienvenue';
 if(['admin','director'].includes(profile.role)){
    document.body.classList.remove('taha-student-entry','taha-call-entry');
    // Garder le flux de connexion normal; le défilement vers les dossiers se fait après leur chargement.
   startTahaAdminLessonReceiptAlerts();
   startTahaAdminPaymentAlerts();
   startTahaAdminAttendanceAlerts();
   startTahaExerciseAlerts(profile);startTahaLessonMasteryAdminAlerts(profile);
  $('adminTools').hidden=false;$('studentFolder').hidden=true;$('studentPortalQuicklinks').hidden=true;
  try{await loadStudentDirectory()}catch(err){const list=$('studentList');if(list)list.innerHTML='<div class="folder-error" role="alert"><b>Le tableau de bord des élèves n’a pas pu se charger.</b><p>'+escapeTaha(err?.message||'Erreur inconnue')+'</p><button type="button" class="secondary-btn" onclick="location.reload()">Recharger le tableau de bord</button></div>';}
  if(!new URLSearchParams(window.location.search).has('student')) requestAnimationFrame(()=> $('dashboardPanel')?.scrollIntoView({behavior:'smooth',block:'start'}));
  try{await loadTahaAdminStudentInbox()}catch(err){const list=$('tahaAdminStudentInboxItems');if(list)list.textContent='Boîte indisponible : '+(err?.message||'');}
  try{await loadCourseInquiries();subscribeCourseInquiryRealtime()}catch(err){const inbox=$('courseInquiryList');if(inbox)inbox.textContent='La boîte de réception est temporairement indisponible : '+(err?.message||'');}try{await initTahaVideoStudioAdmin()}catch(err){console.warn('TAHA Studio vidéo admin:',err);}
  const requestedStudent=new URLSearchParams(window.location.search).get('student');
  if(requestedStudent){$('studentFolder').hidden=false;try{await loadStudentFolder(requestedStudent,true)}catch(err){$('studentFolder').innerHTML='<div class="folder-error" role="alert"><b>Impossible d’ouvrir le dossier.</b><p>'+escapeTaha(err?.message||'Erreur inconnue')+'</p><button type="button" class="secondary-btn" onclick="location.reload()">Réessayer</button></div>';}}
 }else{
  $('adminTools').hidden=true;$('studentPortalQuicklinks').hidden=false;$('studentFolder').hidden=false;
  const studentQuicklinks=$('studentPortalQuicklinks');
  if(studentQuicklinks&&!$('tahaStudentEnablePush')){
   const pushCard=document.createElement('div');pushCard.className='student-portal-push-card';
   pushCard.style.cssText='margin:12px 0;padding:14px;border:1px solid #d9e7df;border-radius:14px;background:#f5faf7;';
   const pushButton=document.createElement('button');pushButton.type='button';pushButton.id='tahaStudentEnablePush';pushButton.className='secondary-btn';pushButton.textContent='🔔 Activer les notifications et rappels';
   const pushStatus=document.createElement('p');pushStatus.id='tahaStudentPushStatus';pushStatus.style.cssText='margin:8px 0 0;font-size:13px;';pushStatus.textContent='Activez les notifications sur ce téléphone pour recevoir les rappels de cours et de paiement.';
   pushCard.append(pushButton,pushStatus);studentQuicklinks.prepend(pushCard);
   pushButton.addEventListener('click',()=>activateTahaBackgroundPush(pushStatus));
  }
  try{await loadStudentFolder(profile.student_id);await loadTahaStudentStudioMedia(profile.student_id);const requestedExercise=new URLSearchParams(window.location.search).get('exercise');if(requestedExercise){const target=$('studentFolder').querySelector('#student-exercise-'+CSS.escape(requestedExercise));if(target){target.scrollIntoView({behavior:'smooth',block:'center'});target.style.outline='3px solid #2b8a59';target.style.outlineOffset='5px';}}}catch(err){$('studentFolder').innerHTML='<div class="folder-error" role="alert"><b>Votre dossier élève ne peut pas être chargé.</b><p>'+escapeTaha(err?.message||'Erreur inconnue')+'</p><button type="button" class="secondary-btn" onclick="location.reload()">Réessayer</button></div>';}if(profile.student_id){startTahaStudentLessonAlerts(profile.student_id);startTahaExerciseAlerts(profile);startTahaStudentPaymentAlerts(profile);}
 }
 const tahaSessionContext={client:tahaClient,profile,user:currentTahaUser,student:currentTahaStudent};
  window.tahaClient=tahaClient;
  window.tahaCallContext=tahaSessionContext;
  window.tahaMessengerSetContext?.(tahaSessionContext);
  window.initTahaOnlineCalls?.(tahaSessionContext);
}

/* Bibliothèque TAHA — livres et documents PDF partagés avec les comptes connectés. */
let tahaBooksBound=false;
let tahaBooksCache=[];
function tahaBookEscape(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}

let tahaPdfModule=null,tahaPdfDocument=null,tahaPdfZoom=1,tahaPdfCurrentUrl='';
async function openTahaPdfInSite(url){
 const pages=$('tahaPdfPages'),toolbar=document.querySelector('.taha-pdf-toolbar'),frame=$('tahaBookReaderFrame'),fallback=$('tahaBookReaderFallback'),info=$('tahaPdfPageInfo');
 if(!pages)throw new Error('Le lecteur intégré est indisponible.');
 pages.hidden=false;if(toolbar)toolbar.hidden=false;if(frame)frame.hidden=true;if(fallback)fallback.hidden=true;
 pages.innerHTML='<p class="taha-pdf-loading">Ouverture du livre…</p>';if(info)info.textContent='Chargement de la première page…';
 tahaPdfCurrentUrl=url;tahaPdfZoom=1;tahaPdfDocument=null;
 try{
  if(!tahaPdfModule)tahaPdfModule=await import('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.min.mjs');
  tahaPdfModule.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs';
  const task=tahaPdfModule.getDocument({url,withCredentials:false,disableAutoFetch:false,disableStream:false,rangeChunkSize:65536});
  tahaPdfDocument=await task.promise;
  await renderTahaPdfPages();
 }catch(error){
  console.warn('Lecteur PDF avancé indisponible, bascule vers le lecteur intégré du navigateur:',error);
  if(frame){
   pages.hidden=true;if(toolbar)toolbar.hidden=true;frame.hidden=false;frame.src=url;
   if(info)info.textContent='Ouverture avec le lecteur PDF du navigateur';
   if(fallback){
    fallback.hidden=false;fallback.textContent='Mode de lecture compatible activé. ';
    const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.textContent='Ouvrir le PDF dans un nouvel onglet';fallback.appendChild(link);
   }
   return;
  }
  pages.innerHTML='<p class="taha-pdf-loading">Ce PDF ne peut pas être affiché dans ce navigateur.</p>';
  if(info)info.textContent='Lecture impossible';
  throw error;
 }
}
async function renderTahaPdfPages(){
 if(!tahaPdfDocument)return;
 const doc=tahaPdfDocument,pages=$('tahaPdfPages'),info=$('tahaPdfPageInfo');
 pages.innerHTML='';
 const width=Math.max(260,Math.min((pages.clientWidth||window.innerWidth)-24,900));
 const ratio=Math.min(window.devicePixelRatio||1,1.5);
 const pending=[];
 const first=await doc.getPage(1);
 const firstBase=first.getViewport({scale:1});
 const estimatedHeight=Math.ceil(width*(firstBase.height/firstBase.width)*tahaPdfZoom);
 const makeHolder=(n)=>{
  const holder=document.createElement('div');
  holder.className='taha-pdf-page-holder';holder.dataset.page=String(n);
  holder.style.width='100%';holder.style.minHeight=estimatedHeight+'px';
  const canvas=document.createElement('canvas');
  canvas.className='taha-pdf-page';canvas.setAttribute('aria-label','Page '+n);
  canvas.style.width='100%';canvas.style.maxWidth='100%';canvas.style.height='auto';
  holder.appendChild(canvas);pages.appendChild(holder);
  return {n,holder,canvas,done:false,loading:false};
 };
 const firstItem=makeHolder(1);
 for(let n=2;n<=doc.numPages;n++)pending.push(makeHolder(n));
 const renderOne=async item=>{
  if(item.done||item.loading)return;
  item.loading=true;
  try{
   const page=item.n===1?first:await doc.getPage(item.n);
   const base=page.getViewport({scale:1});
   const available=Math.max(260,Math.min((pages.clientWidth||window.innerWidth)-24,900));
   const scale=Math.max(.35,Math.min(2.5,(available/base.width)*tahaPdfZoom));
   const viewport=page.getViewport({scale});
   const canvas=item.canvas,ctx=canvas.getContext('2d',{alpha:false});
   canvas.width=Math.floor(viewport.width*ratio);canvas.height=Math.floor(viewport.height*ratio);
   canvas.style.width=viewport.width+'px';canvas.style.height='auto';
   item.holder.style.minHeight=Math.ceil(viewport.height)+'px';
   ctx.setTransform(ratio,0,0,ratio,0,0);
   await page.render({canvasContext:ctx,viewport}).promise;
   item.done=true;
   if(info)info.textContent='Page '+item.n+' / '+doc.numPages;
  }finally{item.loading=false;}
 };
 if(info)info.textContent='Affichage de la première page…';
 await renderOne(firstItem);
 if(info)info.textContent='Page 1 / '+doc.numPages+' · chargement au défilement';
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
   entries.forEach(entry=>{
    if(entry.isIntersecting){
     const item=pending[Number(entry.target.dataset.page)-2];
     if(item)renderOne(item).catch(err=>{console.warn('Page PDF non rendue',err);if(info)info.textContent='Erreur sur la page '+item.n;});
     observer.unobserve(entry.target);
    }
   });
  },{root:pages,rootMargin:'1100px 0px'});
  pending.forEach(item=>observer.observe(item.holder));
 }else{
  for(const item of pending)await renderOne(item);
 }
}
$('tahaPdfZoomIn')?.addEventListener('click',async()=>{if(tahaPdfDocument){tahaPdfZoom=Math.min(2.2,tahaPdfZoom+.15);await renderTahaPdfPages();}});
$('tahaPdfZoomOut')?.addEventListener('click',async()=>{if(tahaPdfDocument){tahaPdfZoom=Math.max(.55,tahaPdfZoom-.15);await renderTahaPdfPages();}});

async function loadTahaBooksLibrary(){
 const list=$('tahaBooksList'),form=$('tahaBookUploadForm');if(!list||!tahaClient)return;
 const canManage=['admin','director'].includes(currentTahaProfile?.role);
 if(form)form.hidden=!canManage||!form.dataset.expanded;
 $('toggleTahaBookUpload')?.toggleAttribute('hidden',!canManage);
 list.innerHTML='<p>Chargement des livres…</p>';
 const {data,error}=await tahaClient.from('taha_library_documents').select('id,title,description,category,file_path,file_name,file_size,external_url,created_at').order('created_at',{ascending:false}).limit(300);
 if(error){list.innerHTML='<p class="taha-books-error">La bibliothèque est momentanément indisponible : '+tahaBookEscape(error.message)+'</p>';return;}
 tahaBooksCache=data||[];
 if(!tahaBooksCache.length){list.innerHTML='<div class="taha-books-empty"><span>📖</span><b>Aucun livre pour le moment</b><p>Ajoutez votre premier livre avec le bouton « Ajouter un livre ».</p></div>';}
 else list.innerHTML=tahaBooksCache.map(book=>'<article class="taha-book-card" data-taha-book-open="'+book.id+'" role="button" tabindex="0" aria-label="Ouvrir '+tahaBookEscape(book.title)+'"><div class="taha-book-icon">PDF</div><div class="taha-book-info"><span class="taha-book-category">'+tahaBookEscape(book.category||'Livre')+'</span><h4>'+tahaBookEscape(book.title)+'</h4><p>'+tahaBookEscape(book.description||book.file_name||'Document PDF')+'</p><small>'+tahaBookEscape(book.file_name||'PDF')+(book.file_size?' · '+(book.file_size/1048576).toFixed(1)+' Mo':'')+'</small></div><details class="taha-book-menu"><summary aria-label="Options du livre">⋮</summary><div class="taha-book-menu-panel"><button type="button" data-taha-book-open="'+book.id+'">Ouvrir le livre</button>'+(canManage?'<button type="button" class="is-danger" data-taha-book-delete="'+book.id+'">Supprimer le document</button>':'')+'</div></details></article>').join('');
 if(tahaBooksBound)return;tahaBooksBound=true;
 form?.addEventListener('submit',async event=>{
  event.preventDefault();const fd=new FormData(form),file=fd.get('file'),status=$('tahaBookUploadStatus'),button=form.querySelector('button[type="submit"]');
  if(!file||!file.size){status.textContent='Choisissez un fichier PDF.';return;}
  if(file.type!=='application/pdf'&&!file.name.toLowerCase().endsWith('.pdf')){status.textContent='Seuls les fichiers PDF sont acceptés.';return;}
  if(file.size>50*1024*1024){status.textContent='Ce PDF dépasse la nouvelle limite de 50 Mo. Réduisez sa taille ou choisissez un fichier plus léger.';return;}
  button.disabled=true;status.textContent='Envoi du PDF en cours…';
  const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_'),path=crypto.randomUUID()+'/'+safeName;
  try{
   const uploaded=await tahaClient.storage.from('taha-library-books').upload(path,file,{contentType:'application/pdf',upsert:false});
   if(uploaded.error)throw uploaded.error;
   const saved=await tahaClient.from('taha_library_documents').insert({title:String(fd.get('title')||file.name).trim(),description:String(fd.get('description')||'').trim()||null,category:String(fd.get('category')||'Livre'),file_path:path,file_name:file.name,mime_type:'application/pdf',file_size:file.size,uploaded_by:currentTahaUser?.id}).select('id').single();
   if(saved.error){await tahaClient.storage.from('taha-library-books').remove([path]);throw saved.error;}
   form.reset();form.dataset.expanded='';form.hidden=true;status.textContent='PDF ajouté à la bibliothèque.';await loadTahaBooksLibrary();
  }catch(err){status.textContent='Erreur : '+(err.message||'ajout impossible');}
  finally{button.disabled=false;}
 });
 list.addEventListener('click',async event=>{
  const menuOpenBtn=event.target.closest('.taha-book-menu [data-taha-book-open]');
  const openBtn=menuOpenBtn||(!event.target.closest('.taha-book-menu')?event.target.closest('.taha-book-card[data-taha-book-open]'):null);
  const downloadBtn=event.target.closest('[data-taha-book-download]');
  const actionBtn=openBtn||downloadBtn;
  if(actionBtn){
   const book=tahaBooksCache.find(x=>x.id===(actionBtn.dataset.tahaBookOpen||actionBtn.dataset.tahaBookDownload));if(!book)return;
   actionBtn.disabled=true;
   try{
    const reader=$('tahaBookReader'),frame=$('tahaBookReaderFrame'),title=$('tahaBookReaderTitle');
    if(!downloadBtn){
     title.textContent=book.title||'Livre';
     reader.hidden=false;
     reader.scrollIntoView({behavior:'smooth',block:'start'});
     frame.srcdoc='<html><body style="margin:0;padding:24px;font:16px system-ui;color:#315346;background:#f5f8f5">Ouverture du livre…</body></html>';
    }
    let url=book.external_url||'';
    if(url){try{const u=new URL(url);u.searchParams.delete('dl');u.searchParams.delete('download');url=u.toString();}catch{}}
    if(!url){const {data,error}=await tahaClient.storage.from('taha-library-books').createSignedUrl(book.file_path,3600,{download:downloadBtn?book.file_name||true:false});if(error)throw error;url=data.signedUrl;}
    if(downloadBtn){const link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noopener';link.download=book.file_name||'';document.body.appendChild(link);link.click();link.remove();}
    else{
     await openTahaPdfInSite(url);
    }
   }catch(err){alert('Impossible d’ouvrir le PDF : '+(err.message||'erreur inconnue'));}
   finally{actionBtn.disabled=false;}
  }
  const deleteBtn=event.target.closest('[data-taha-book-delete]');
  if(deleteBtn){
   const book=tahaBooksCache.find(x=>x.id===deleteBtn.dataset.tahaBookDelete);if(!book||!confirm('Supprimer le document « '+book.title+' » de la bibliothèque ?'))return;
   deleteBtn.disabled=true;
   try{if(!book.external_url){const removed=await tahaClient.storage.from('taha-library-books').remove([book.file_path]);if(removed.error)throw removed.error;}const row=await tahaClient.from('taha_library_documents').delete().eq('id',book.id).select('id');if(row.error)throw row.error;if(!row.data?.length)throw new Error('Suppression non confirmée dans la base de données.');await loadTahaBooksLibrary();}
   catch(err){alert('Suppression impossible : '+(err.message||'erreur inconnue'));deleteBtn.disabled=false;}
  }
 });
}
$('toggleTahaBookUpload')?.addEventListener('click',()=>{
 const form=$('tahaBookUploadForm');if(!form)return;
 const show=form.hidden;form.hidden=!show;form.dataset.expanded=show?'1':'';if(show)form.scrollIntoView({behavior:'smooth',block:'center'});
});
$('closeTahaBookReader')?.addEventListener('click',()=>{
 const reader=$('tahaBookReader'),frame=$('tahaBookReaderFrame'),pages=$('tahaPdfPages');if(frame)frame.src='about:blank';if(pages)pages.innerHTML='';tahaPdfDocument=null;if(reader)reader.hidden=true;
});

function openTahaBooksLibrary(){
 const section=$('tahaBooksLibrary');if(!section)return;
 section.hidden=false;
 $('openTahaBooks')?.setAttribute('aria-expanded','true');
 section.scrollIntoView({behavior:'smooth',block:'start'});
 loadTahaBooksLibrary();
}
$('openTahaBooks')?.addEventListener('click',openTahaBooksLibrary);
document.querySelector('.student-portal-quicklinks a[href="#tahaBooksLibrary"]')?.addEventListener('click',event=>{event.preventDefault();openTahaBooksLibrary();});
$('closeTahaBooks')?.addEventListener('click',()=>{
 const section=$('tahaBooksLibrary');if(section)section.hidden=true;
 $('openTahaBooks')?.setAttribute('aria-expanded','false');
 $('openTahaBooks')?.scrollIntoView({behavior:'smooth',block:'center'});
});

$('enableAdminCourseAlerts')?.addEventListener('click',()=>activateTahaBackgroundPush($('adminReminderStatus')));
$('logoutBtn')?.addEventListener('click',async()=>{tahaStudentCodeVerifiedThisLoad=false;await stopTahaPresence();await tahaClient.auth.signOut();stopTahaStudentLessonAlerts();stopTahaLessonMasteryAdminAlerts();stopTahaAdminLessonReceiptAlerts();currentTahaUser=null;currentTahaProfile=null;currentTahaStudent=null;document.body.classList.remove('taha-student-authenticated');$('dashboardPanel').hidden=true;$('authPanel').hidden=false;setAuthMessage('Vous êtes déconnecté.')});
async function loadStudentDirectory(){
 const box=$('studentList');
 if(!box||!tahaClient)return;
 box.innerHTML='<p>Chargement des dossiers…</p>';
 const {data,error}=await tahaClient.from('students').select('id,auth_user_id,full_name,email,login_email,student_code,phone,guardian_name,guardian_phone,start_date,status,preferred_language,age,class_level,date_of_birth,monthly_fee,fee_currency,photo_path').order('full_name').limit(200);
 if(error){box.innerHTML='<div class="folder-error" role="alert"><b>Impossible de charger les élèves.</b><p>'+escapeTaha(error.message)+'</p><button type="button" class="secondary-btn" id="retryStudentDirectory">Réessayer</button></div>';box.querySelector('#retryStudentDirectory')?.addEventListener('click',loadStudentDirectory);return}
 const students=data||[],ids=students.map(s=>s.id);
 window.tahaAdminStudents=students;
 window.tahaAdminSchedules=window.tahaAdminSchedules||[];
 $('statStudents').textContent=students.length;
 $('statActive').textContent=students.filter(x=>x.status==='active').length;
 const scheduleTarget=$('scheduleStudentTarget');
 if(scheduleTarget){const selected=scheduleTarget.value;scheduleTarget.innerHTML='<option value="all">Tous les élèves actifs</option>'+students.filter(x=>x.status==='active').map(x=>'<option value="'+x.id+'">'+escapeTaha(x.full_name)+'</option>').join('');if([...scheduleTarget.options].some(o=>o.value===selected))scheduleTarget.value=selected;}
 const shortFr='Bonjour, je vous contacte au sujet du suivi pédagogique de votre enfant à TAHA ACADEMY.';
 box.innerHTML=students.map(s=>{
  const wa=tahaWhatsAppNumber(s.guardian_phone||s.phone||'');
  const initials=(s.full_name||'É').trim().split(/\s+/).map(part=>part.charAt(0)).slice(0,2).join('').toLocaleUpperCase('fr');
  return '<article class="student-row-card student-profile-card" data-student-card="'+escapeTaha(s.id)+'">'+
   '<div class="student-card-photo"><img data-student-photo="'+escapeTaha(s.id)+'" alt="Photo de '+escapeTaha(s.full_name)+'" hidden><span class="student-avatar-fallback">'+escapeTaha(initials)+'</span><span class="student-profile-status '+(s.status==='active'?'is-active':'is-inactive')+'">'+(s.status==='active'?'Actif':'Archivé')+'</span><span class="student-online-indicator is-offline" data-student-online>Hors ligne</span></div>'+
   '<div class="student-profile-identity"><span class="student-profile-kicker">BOÎTE PÉDAGOGIQUE INDIVIDUELLE</span><h4>'+escapeTaha(s.full_name)+'</h4><p>'+escapeTaha(s.class_level||'Classe à renseigner')+' · '+escapeTaha(s.age?s.age+' ans':'Âge à renseigner')+'</p></div>'+
   '<div class="student-profile-details"><span>Parent : '+escapeTaha(s.guardian_name||'À renseigner')+'</span><span>Contact : '+escapeTaha(s.guardian_phone||s.phone||s.email||'Non renseigné')+'</span><span>Code : '+escapeTaha(s.student_code||'Non attribué')+'</span></div>'+
   '<div class="student-access-share"><a class="secondary-btn" href="'+escapeTaha(buildTahaStudentAccessUrl(s.student_code))+'" target="_blank" rel="noreferrer">Lien individuel →</a><button type="button" class="secondary-btn" data-share-student="'+escapeTaha(s.id)+'">Envoyer sur WhatsApp</button></div>'+

   '<div class="student-box-live-actions"><button type="button" data-student-messenger-open="'+escapeTaha(s.auth_user_id||'')+'">💬 Message</button><button type="button" data-student-messenger-audio="'+escapeTaha(s.auth_user_id||'')+'">☎ Audio</button><button type="button" data-student-messenger-video="'+escapeTaha(s.auth_user_id||'')+'">▣ Vidéo</button></div>'+

   '<div class="student-inner-boxes" aria-label="Sous-boîtes de '+escapeTaha(s.full_name)+'">'+
    '<button type="button" class="student-inner-box student-inner-info" data-student="'+escapeTaha(s.id)+'" data-student-section="info"><span>01</span><b>Informations</b><small>Inscription et photo</small></button>'+
    '<button type="button" class="student-inner-box student-inner-lessons" data-student="'+escapeTaha(s.id)+'" data-student-section="lessons"><span>02</span><b>Leçons</b><small>Préparer et enregistrer</small></button>'+
    '<button type="button" class="student-inner-box student-inner-schedule" data-student="'+escapeTaha(s.id)+'" data-student-section="schedule"><span>03</span><b>Emploi du temps</b><small>Horaires individuels</small></button>'+
    '<button type="button" class="student-inner-box student-inner-exercises" data-student="'+escapeTaha(s.id)+'" data-student-section="exercises"><span>04</span><b>Exercices</b><small>Attribuer et corriger</small></button>'+
    '<button type="button" class="student-inner-box student-inner-payments" data-student="'+escapeTaha(s.id)+'" data-student-section="payments"><span>05</span><b>Paiements</b><small>Inscription et mensualités</small></button>'+
    '<button type="button" class="student-inner-box student-inner-media" data-student="'+escapeTaha(s.id)+'" data-student-section="media"><span>06</span><b>Audio / vidéo</b><small>Enregistrements du cours</small></button>'+
    '<button type="button" class="student-inner-box student-inner-messages" data-student="'+escapeTaha(s.id)+'" data-student-section="messages"><span>07</span><b>Messages privés</b><small>Échanger avec l’élève</small></button>'+
   '</div>'+
   '<div class="student-profile-stats"><div><b data-stat="progress">—</b><small>Progression</small></div><div><b data-stat="attendance">—</b><small>Présence</small></div><div><b data-stat="lessons">—</b><small>Leçons</small></div><div><b data-stat="payments">—</b><small>Paiements</small></div></div>'+
   '<div class="student-profile-contact">'+(wa?'<a class="student-wa" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(shortFr)+'">Contacter le parent sur WhatsApp</a>':'<small>WhatsApp parent non renseigné</small>')+'</div>'+
   '<button type="button" class="primary-btn student-open-full" data-student="'+escapeTaha(s.id)+'" data-student-section="info">Ouvrir le dossier complet →</button>'+
   '<details class="student-card-menu"><summary aria-label="Gérer la boîte de '+escapeTaha(s.full_name)+'" title="Gérer cette boîte">⋮</summary><div class="student-card-menu-panel"><button type="button" data-student-menu-edit="'+escapeTaha(s.id)+'">Modifier la boîte</button><button type="button" data-student-menu-add="'+escapeTaha(s.id)+'">Ajouter une leçon</button><button type="button" data-student-menu-pin="'+escapeTaha(s.id)+'">Épingler</button><button type="button" class="is-danger" data-student-menu-archive="'+escapeTaha(s.id)+'">Archiver la boîte</button></div></details></article>';
 }).join('')||'<p class="empty-state">Aucun élève enregistré. Utilisez « Ajouter un élève » pour créer sa boîte pédagogique.</p>';
 updateTahaOnlineCards();
 const pinnedIds=new Set(JSON.parse(localStorage.getItem('tahaPinnedStudents')||'[]').map(String));
 box.querySelectorAll('.student-card').forEach(card=>{const pin=card.querySelector('[data-student-menu-pin]');if(pin&&pinnedIds.has(String(pin.dataset.studentMenuPin))){card.classList.add('is-pinned');pin.textContent='Désépingler';}});
 const openStudentBox=async(studentId,section='info')=>{
  const folder=$('studentFolder');
 // Délégation au conteneur : les boutons de chaque boîte restent fonctionnels même après
 // le rechargement dynamique de la liste des élèves ou le remplacement de ses cartes.
 if(!box.dataset.tahaDelegatedBoxOpen){
  box.dataset.tahaDelegatedBoxOpen='1';
  box.addEventListener('click',event=>{
   const trigger=event.target.closest('button[data-student][data-student-section]');
   if(!trigger||!box.contains(trigger))return;
   event.preventDefault();event.stopPropagation();
   const id=String(trigger.dataset.student||'').trim();
   const section=String(trigger.dataset.studentSection||'info').trim()||'info';
   if(id)void openStudentBox(id,section);
  },true);
 }

  folder.hidden=false;
  folder.innerHTML='<div class="folder-loading" role="status">Ouverture de la boîte de l’élève…</div>';
  folder.scrollIntoView({behavior:'smooth',block:'start'});
  try{
   await loadStudentFolder(studentId,true);
   const target=folder.querySelector('#student-box-'+section);
   if(target)target.scrollIntoView({behavior:'smooth',block:'start'});
   else if(!folder.querySelector('.folder-header'))throw new Error('La boîte ne contient pas son en-tête.');
  }catch(err){
   console.error('TAHA student folder full render failed; loading safe admin fallback:',studentId,err,err?.stack);
   try{
    const {data:student,error:studentError}=await tahaClient.from('students').select('*').eq('id',studentId).maybeSingle();
    if(studentError)throw studentError;
    if(!student)throw new Error('Fiche élève introuvable ou accès refusé.');
    const safe=value=>escapeTaha(value??'—');
    folder.innerHTML='<div class="folder-header"><div class="folder-student-identity"><div class="folder-student-photo"><span>'+safe((student.full_name||'É').split(/\s+/).map(part=>part.charAt(0)).slice(0,2).join('').toUpperCase())+'</span></div><div><span class="eyebrow">BOÎTE PÉDAGOGIQUE · MODE ADMINISTRATEUR</span><h3>'+safe(student.full_name)+'</h3><p>Fiche élève ouverte · '+safe(student.class_level||'TAHA ACADEMY')+'</p></div></div></div><section class="folder-query-warning" role="status"><b>La fiche élève est accessible.</b><p>Une rubrique avancée a rencontré une erreur pendant son affichage. Les données enregistrées ne sont pas supprimées. Détail technique : '+safe(err?.message||'Erreur de chargement')+'</p><button type="button" class="secondary-btn" id="retryStudentBox">Réessayer le chargement complet</button></section><div class="folder-grid"><article><h4>Informations de l’élève</h4><p>Nom : '+safe(student.full_name)+'</p><p>Classe : '+safe(student.class_level)+'</p><p>Code élève : '+safe(student.student_code)+'</p><p>Téléphone : '+safe(student.phone)+'</p><p>Parent : '+safe(student.guardian_name)+'</p><p>Téléphone parent : '+safe(student.guardian_phone)+'</p><p>Adresse de connexion : '+safe(student.login_email)+'</p><p>Inscription : '+safe(student.start_date)+'</p><p>Statut : '+safe(student.status)+'</p></article></div>';
    folder.querySelector('#retryStudentBox')?.addEventListener('click',()=>openStudentBox(studentId,section));
   }catch(fallbackError){
    folder.innerHTML='<div class="folder-error" role="alert"><b>Impossible d’ouvrir cette boîte.</b><p>'+escapeTaha(fallbackError?.message||err?.message||'Erreur de chargement')+'</p><button type="button" class="secondary-btn" id="retryStudentBox">Réessayer</button></div>';
    folder.querySelector('#retryStudentBox')?.addEventListener('click',()=>openStudentBox(studentId,section));
   }
  }
 };

 // Liaison directe des boutons d'ouverture : le premier clic fonctionne aussi
 // avant qu'un autre événement ait initialisé la délégation.
 box.querySelectorAll('button[data-student][data-student-section]').forEach(trigger=>{
  trigger.addEventListener('click',event=>{
   event.preventDefault();
   event.stopPropagation();
   const id=String(trigger.dataset.student||'').trim();
   const section=String(trigger.dataset.studentSection||'info').trim()||'info';
   if(id)void openStudentBox(id,section);
  });
 });

 box.querySelectorAll('[data-student-messenger-open],[data-student-messenger-audio],[data-student-messenger-video]').forEach(btn=>btn.addEventListener('click',async()=>{
  const uid=btn.dataset.studentMessengerOpen||btn.dataset.studentMessengerAudio||btn.dataset.studentMessengerVideo;
  if(!uid){alert('Ce compte élève n’est pas encore associé à un compte TAHA Messenger.');return;}
  const mode=btn.hasAttribute('data-student-messenger-audio')?'audio':btn.hasAttribute('data-student-messenger-video')?'video':'';
  if(typeof window.tahaMessengerOpenUser!=='function'){alert('TAHA MESSENGER est en cours de chargement. Réessayez dans quelques secondes.');return;}
  btn.disabled=true;try{await window.tahaMessengerOpenUser(uid,mode);}catch(err){alert('Ouverture de la communication impossible : '+(err.message||'réessayez.'));}finally{btn.disabled=false;}
 }));

 box.querySelectorAll('[data-share-student]').forEach(btn=>btn.addEventListener('click',()=>{
  const s=students.find(x=>String(x.id)===String(btn.dataset.shareStudent));if(!s)return;
  const link=buildTahaStudentAccessUrl(s.student_code);
  const code=s.student_code||'À attribuer';
  const message='Bonjour '+(s.first_name||s.full_name||'')+', voici votre lien personnel TAHA ACADEMY.\\n\\nOuvrez simplement ce lien : '+link+'\\nVotre code sera déjà renseigné et la connexion ouvrira votre propre boîte pédagogique. Ne transférez pas ce lien à une autre personne.';
  const phone=tahaWhatsAppNumber(s.phone||s.guardian_phone||'');
  if(!s.student_code){alert('Aucun code élève n’est attribué à cet élève. Attribuez d’abord son code dans sa fiche.');return;}
  if(phone)window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(message),'_blank','noopener');
  else if(navigator.clipboard?.writeText){navigator.clipboard.writeText(message).then(()=>alert('Le message contenant le lien et le code a été copié. Aucun numéro WhatsApp élève/parent n’est renseigné dans cette fiche.')).catch(()=>alert(message));}
  else alert(message);
 }));
 // Toute la carte de l'élève ouvre aussi son dossier; les boutons et liens internes gardent leur action propre.
 box.querySelectorAll('.student-profile-card[data-student-card]').forEach(card=>{
  card.style.cursor='pointer';
  card.addEventListener('click',event=>{
   if(event.target.closest('button,a,input,select,textarea,summary,details,[data-student]'))return;
   openStudentBox(card.dataset.studentCard,'info');
  });
 });
 box.querySelectorAll('[data-student-menu-edit]').forEach(btn=>btn.addEventListener('click',async()=>{
  const id=btn.dataset.studentMenuEdit;btn.closest('.student-card-menu')?.removeAttribute('open');
  await openStudentBox(id,'info');
  const form=$('editStudentForm');if(form){form.scrollIntoView({behavior:'smooth',block:'center'});form.querySelector('[name=full_name]')?.focus();}
 }));
 box.querySelectorAll('[data-student-menu-add]').forEach(btn=>btn.addEventListener('click',async()=>{
  const id=btn.dataset.studentMenuAdd;btn.closest('.student-card-menu')?.removeAttribute('open');
  await openStudentBox(id,'lessons');
  const form=$('studentLessonRecordForm');if(form){form.scrollIntoView({behavior:'smooth',block:'center'});form.querySelector('[name=lesson_title]')?.focus();}
 }));
 box.querySelectorAll('[data-student-menu-pin]').forEach(btn=>btn.addEventListener('click',()=>{
  const id=btn.dataset.studentMenuPin,key='tahaPinnedStudents',set=new Set(JSON.parse(localStorage.getItem(key)||'[]').map(String)),card=btn.closest('.student-card');
  if(set.has(String(id))){set.delete(String(id));btn.textContent='Épingler';card?.classList.remove('is-pinned');}else{set.add(String(id));btn.textContent='Désépingler';card?.classList.add('is-pinned');}
  localStorage.setItem(key,JSON.stringify([...set]));btn.closest('.student-card-menu')?.removeAttribute('open');
 }));
 box.querySelectorAll('[data-student-menu-delete]').forEach(btn=>btn.addEventListener('click',async()=>{
  const id=btn.dataset.studentMenuDelete,student=students.find(x=>String(x.id)===String(id));if(!student)return;
  if(!confirm('Supprimer définitivement la boîte de « '+student.full_name+' » et uniquement ses données (leçons, paiements, horaires, exercices et documents) ? Les autres élèves ne seront pas touchés. Cette action est irréversible.'))return;
  btn.disabled=true;btn.textContent='Suppression…';
  const childTables=['student_exercise_submissions','submissions','student_exercise_assignments','student_lesson_records','student_monthly_records','student_notes','student_pause_periods','student_progress','student_schedules','attendance','class_memberships','enrollments','student_documents','taha_call_rooms','taha_lesson_recordings','payments'];
  try{
   const {data:docs,error:docError}=await tahaClient.from('student_documents').select('file_path').eq('student_id',id);
   if(docError)throw docError;
   for(const table of childTables){const {error}=await tahaClient.from(table).delete().eq('student_id',id);if(error)throw new Error('Échec dans '+table+' : '+error.message);}
   const paths=(docs||[]).map(x=>x.file_path).filter(Boolean);
   if(paths.length){const {error:storageError}=await tahaClient.storage.from('taha-student-documents').remove(paths);if(storageError)console.warn('Fichiers conservés dans le stockage, nettoyage à vérifier :',storageError);}
   const {data:deletedStudent,error}=await tahaClient.from('students').delete().eq('id',id).select('id').maybeSingle();if(error)throw error;if(!deletedStudent?.id)throw new Error('La base de données n’a confirmé aucune suppression de cette boîte. Vérifiez les droits administrateur et réessayez.');
   const folder=$('studentFolder');if(folder&&!folder.hidden){folder.hidden=true;folder.innerHTML='';}
   await loadStudentDirectory();
   alert('La boîte « '+student.full_name+' » et ses données associées ont été supprimées. Les autres élèves et leurs dossiers n’ont pas été modifiés.');
  }catch(err){alert('Suppression non terminée : '+(err.message||'Erreur inconnue')+'. Vérifiez le dossier avant de réessayer.');btn.disabled=false;btn.textContent='Supprimer définitivement cette boîte';}
 }));
 box.querySelectorAll('[data-student-menu-archive]').forEach(btn=>btn.addEventListener('click',async()=>{
  const id=btn.dataset.studentMenuArchive,student=students.find(x=>String(x.id)===String(id));if(!student)return;
  if(!confirm('Archiver la boîte de '+student.full_name+' ? Elle sera retirée de la liste active, mais toutes ses leçons, paiements, horaires et documents seront conservés.'))return;
  btn.disabled=true;btn.textContent='Archivage…';
  const {error}=await tahaClient.from('students').update({status:'inactive',archived_at:new Date().toISOString(),archived_by:currentTahaUser.id}).eq('id',id);
  if(error){alert('Archivage impossible : '+error.message);btn.disabled=false;btn.textContent='Archiver ce doublon';return;}
  await loadStudentDirectory();
  const folder=$('studentFolder');if(folder&&!folder.hidden){folder.hidden=true;folder.innerHTML='';}
  alert('Boîte archivée. Toutes les données sont conservées.'); }));
 students.filter(s=>s.photo_path).forEach(async s=>{
  try{const {data,error}=await tahaClient.storage.from('student-photos').createSignedUrl(s.photo_path,3600);if(error)throw error;const img=box.querySelector('[data-student-photo="'+s.id+'"]');if(img&&data?.signedUrl){img.src=data.signedUrl;img.hidden=false;img.nextElementSibling.hidden=true;}}catch(err){console.warn('Photo élève indisponible:',s.id,err);}
 });
 if(!ids.length){renderStudentJourney([],[]);renderPaymentOverview([],[],null);return}
 // Les cartes sont déjà visibles. Les statistiques secondaires sont chargées en parallèle.
 Promise.all([
  tahaClient.from('student_schedules').select('id,student_id,title,lesson_day,class_date,start_at,end_at,reminder_minutes,is_recurring,recurrence_end_date,surah_name,ayah_start,ayah_end,meeting_url').in('student_id',ids).order('class_date',{ascending:true}).order('start_at',{ascending:true}),
  tahaClient.from('attendance').select('student_id,status,lesson_date').in('student_id',ids),
  tahaClient.from('student_progress').select('student_id,subject,surah_number,surah_name,ayah_start,ayah_end,lesson_title,progress_status,updated_at').in('student_id',ids),
  tahaClient.from('student_documents').select('student_id,title,file_type').in('student_id',ids),
  tahaClient.from('student_lesson_records').select('id,student_id,lesson_media_path,lesson_audio_path,lesson_title,subject').in('student_id',ids),
  tahaClient.from('student_lesson_mastery_requests').select('id,student_id,lesson_id,method,response_text,audio_path,status,validated_at').in('student_id',ids),
  tahaClient.from('student_exercise_assignments').select('id,student_id,subject,title,lesson_title,source_lesson_id,exercise_type').in('student_id',ids),
  tahaClient.from('student_exercise_submissions').select('id,student_id,assignment_id,mastery_track,mastery_validated_at,mastery_validated_by').in('student_id',ids),
  tahaClient.from('payments').select('id,student_id,status,amount,currency,payment_month,payment_method,payment_category,transaction_reference,reference,created_at,received_at,validated_at,receipt_path,receipt_name,receipt_type,due_date,payment_note').in('student_id',ids).order('created_at',{ascending:false}).limit(5000)
 ]).then(results=>{
  const [schedules,attendanceResult,progressResult,docsResult,lessonCountResult,lessonMasteryResult,exerciseAssignmentsResult,exerciseSubmissionsResult,paymentsResult]=results;
  const failed=results.find(r=>r.error);
  if(failed)console.warn('TAHA student summary partially unavailable:',failed.error);
  const allProgress=progressResult.data||[],allAttendance=attendanceResult.data||[],allDocs=docsResult.data||[],allLessonRecords=lessonCountResult.data||[],allLessonMastery=lessonMasteryResult.data||[],allExerciseAssignments=exerciseAssignmentsResult.data||[],allExerciseSubmissions=exerciseSubmissionsResult.data||[],allPayments=paymentsResult.data||[];
  window.tahaAdminSchedules=schedules.data||[];
  if(localStorage.getItem('tahaAdminRemindersEnabled')==='yes'&&typeof Notification!=='undefined'&&Notification.permission==='granted')scheduleTahaCourseAlerts(window.tahaAdminSchedules,students);
  const completed=allProgress.filter(x=>x.progress_status==='completed').length;
  $('statProgress').textContent=(allProgress.length?Math.round(completed/allProgress.length*100):0)+'%';
  const attendanceGood=allAttendance.filter(x=>['present','late'].includes(x.status)).length;
  $('statAttendance').textContent=(allAttendance.length?Math.round(attendanceGood/allAttendance.length*100):0)+'%';
  renderStudentJourney(students,allExerciseSubmissions,allExerciseAssignments,allLessonMastery,allLessonRecords);
  void loadTahaAdminQuranProgress(students);
  renderPaymentOverview(students,allPayments,paymentsResult.error);
  const by=(rows)=>{const m=new Map();(rows||[]).forEach(x=>m.set(x.student_id,[...(m.get(x.student_id)||[]),x]));return m};
  const progressBy=by(allProgress),attendanceBy=by(allAttendance),scheduleBy=by(schedules.data),lessonBy=by(allLessonRecords),paymentBy=by(allPayments);
  students.forEach(s=>{
   const card=box.querySelector('[data-student-card="'+CSS.escape(String(s.id))+'"]');if(!card)return;
   const p=progressBy.get(s.id)||[],a=attendanceBy.get(s.id)||[],sc=scheduleBy.get(s.id)||[],lr=lessonBy.get(s.id)||[],pay=paymentBy.get(s.id)||[];
   const media=lr.filter(x=>x.lesson_media_path||x.lesson_audio_path).length;
   const set=(key,value)=>{const el=card.querySelector('[data-stat="'+key+'"]');if(el)el.textContent=value};
   set('progress',(p.length?Math.round(p.filter(x=>x.progress_status==='completed').length/p.length*100):0)+'%');
   set('attendance',(a.length?Math.round(a.filter(x=>['present','late'].includes(x.status)).length/a.length*100):0)+'%');
   set('schedules',sc.length);set('lessons',lr.length);set('payments',pay.length);set('media',media);
   sc.sort((x,y)=>(tahaNextClass(x)?.getTime()??Infinity)-(tahaNextClass(y)?.getTime()??Infinity));
   const next=card.querySelector('[data-student-next]'),pending=card.querySelector('[data-student-pending]');
   if(next)next.textContent=sc[0]?(sc[0].title||sc[0].surah_name||'Cours programmé')+' · '+(sc[0].lesson_day||sc[0].class_date||'')+' · '+(sc[0].start_at||''):'Aucun cours programmé pour le moment';
   if(pending)pending.textContent=pay.filter(x=>x.status==='pending').length+' paiement(s) à vérifier · '+media+' enregistrement(s) disponible(s)';
  });
 }).catch(err=>console.error('TAHA student summaries:',err));
 box.querySelectorAll('[data-attendance-save]').forEach(btn=>btn.addEventListener('click',async()=>{const id=btn.dataset.attendanceSave,status=box.querySelector('[data-attendance-select="'+id+'"]').value;btn.disabled=true;const {error}=await tahaClient.from('attendance').insert({student_id:id,lesson_date:new Date().toISOString().slice(0,10),status,note:'Saisie depuis le tableau de bord TAHA'});if(error){alert('Présence non enregistrée : '+error.message);btn.disabled=false;return}await loadStudentDirectory()}));
}
function tahaMasteryTrack(subject){
 const value=String(subject||'').toLocaleLowerCase('fr');
 if(/sira|sirah|سيرة/.test(value))return 'sirah';
 if(/fiqh|akhdari|akhdary/.test(value))return 'akhdari';
 if(/coran|quran|hourane|alquran|tajw/.test(value))return 'quran';

 return null;
}
function renderStudentJourney(students,submissionRows,assignmentRows,lessonMasteryRows=[],lessonRows=[]){
 const tracks=[{key:'quran',target:'quranJourneyRows'},{key:'akhdari',target:'akhdariJourneyRows'},{key:'sirah',target:'sirahJourneyRows'}],assignments=new Map((assignmentRows||[]).map(row=>[String(row.id),row])),lessons=new Map((lessonRows||[]).map(row=>[String(row.id),row]));
 tracks.forEach(track=>{const target=$(track.target);if(!target)return;const rows=(students||[]).map(student=>{const mastered=new Set();
 (submissionRows||[]).filter(row=>String(row.student_id)===String(student.id)&&row.mastery_track===track.key&&!!row.mastery_validated_at).forEach(row=>{const a=assignments.get(String(row.assignment_id));mastered.add(String(a?.source_lesson_id||row.assignment_id||row.id));});
 (lessonMasteryRows||[]).filter(row=>String(row.student_id)===String(student.id)&&row.status==='approved'&&row.validated_at).forEach(row=>{const lesson=lessons.get(String(row.lesson_id));if(lesson&&tahaMasteryTrack(lesson.subject)===track.key)mastered.add(String(row.lesson_id));});
 return {name:student.full_name||'Élève sans nom',masteredCount:mastered.size,percent:Math.min(100,mastered.size)};}).sort((a,b)=>b.masteredCount-a.masteredCount||b.percent-a.percent||a.name.localeCompare(b.name,'fr'));
 target.innerHTML=rows.length?rows.map((row,index)=>'<li class="journey-student-row"><span class="journey-student-rank">'+(index+1)+'</span><span class="journey-student-name">'+escapeTaha(row.name)+'<small>'+row.masteredCount+' leçon(s) maîtrisée(s)</small></span><span class="journey-student-percent"><b>'+row.percent+'%</b><i><em style="width:'+row.percent+'%"></em></i></span></li>').join(''):'<li class="journey-empty">Aucun élève enregistré.</li>';});
 const refresh=$('refreshStudentJourney');if(refresh&&!refresh.dataset.bound){refresh.dataset.bound='yes';refresh.addEventListener('click',async()=>{refresh.disabled=true;refresh.textContent='Actualisation…';try{await loadStudentDirectory();}finally{refresh.disabled=false;refresh.textContent='Actualiser';}});}
}
function renderPaymentOverview(students,payments,error){
 const box=$('paymentOverview');if(!box)return;
 if(error){box.textContent='Impossible de charger les paiements : '+error.message;return}
 const rows=(payments||[]).slice().sort((a,b)=>new Date(b.created_at||b.payment_month||0)-new Date(a.created_at||a.payment_month||0));
 const studentRows=students||[];
 const names=new Map(studentRows.map(st=>[String(st.id),st.full_name||'Élève sans nom']));
 const paidRows=rows.filter(p=>p.status==='paid');
 const pendingRows=rows.filter(p=>p.status==='pending');
 const unpaidRows=rows.filter(p=>p.status!=='paid'&&p.status!=='pending');
 const fmt=n=>Number(n||0).toLocaleString('fr-FR',{maximumFractionDigits:2});
 const money=(n,c='XOF')=>'<span class="payment-sensitive-amount">'+fmt(n)+' '+escapeTaha(c)+'</span>';
 const sumByCurrency=list=>{
  const totals={};
  list.forEach(p=>{const code=p.currency||'XOF';totals[code]=(totals[code]||0)+Number(p.amount||0)});
  const parts=Object.entries(totals).sort((a,b)=>a[0].localeCompare(b[0])).map(([code,total])=>money(total,code));
  return parts.length?parts.join(' · '):'—';
 };
 const categoryLabel=p=>p.payment_category==='registration'?'Inscription':p.payment_category==='monthly'?'Mensualité':p.payment_category==='other'?'Autre':'Paiement';
 const statusLabel=p=>p.status==='paid'?'Confirmé':p.status==='pending'?'En attente':p.validated_at?'Refusé':'Non payé';
 const renderPayment=p=>{
  const created=p.created_at?new Date(p.created_at).toLocaleDateString('fr-FR'):'Date non renseignée';
  const month=p.payment_month?new Date(String(p.payment_month).slice(0,10)+'T12:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'}):'Mois non renseigné';
  const method=p.payment_method||p.provider||'Moyen non précisé';
  const ref=p.transaction_reference||p.reference||'';
  const receipt=p.receipt_name?'<small class="payment-record-extra">Justificatif : '+escapeTaha(p.receipt_name)+'</small>':'';
  return '<article class="payment-student-record"><div class="payment-record-main"><div class="payment-record-title"><b>'+money(p.amount,p.currency||'XOF')+'</b><span class="payment-state '+escapeTaha(p.status||'unpaid')+'">'+escapeTaha(statusLabel(p))+'</span></div><small>'+escapeTaha(categoryLabel(p))+' · '+escapeTaha(month)+'</small><small>'+escapeTaha(method)+' · enregistré le '+escapeTaha(created)+'</small>'+(ref?'<small>Référence : '+escapeTaha(ref)+'</small>':'')+receipt+'</div><div class="payment-actions">'+(p.status==='pending'?'<button type="button" class="secondary-btn" data-payment-confirm="'+escapeTaha(p.id)+'">Confirmer reçu</button><button type="button" class="text-btn" data-payment-reject="'+escapeTaha(p.id)+'">Refuser</button>':'')+'<button type="button" class="payment-delete-btn" data-payment-delete="'+escapeTaha(p.id)+'">Supprimer</button></div></article>';
 };
 const cards=studentRows.map(st=>{
  const own=rows.filter(p=>String(p.student_id)===String(st.id));
  const confirmed=own.filter(p=>p.status==='paid');
  const waiting=own.filter(p=>p.status==='pending');
  const ownHistory=own.map(renderPayment).join('');
  return '<details class="payment-student-card"><summary class="payment-student-card-head"><span class="payment-student-identity"><b>'+escapeTaha(st.full_name||'Élève sans nom')+'</b><small>'+own.length+' paiement(s) enregistré(s)</small></span><span class="payment-student-amounts"><span><b>'+sumByCurrency(confirmed)+'</b><small>Confirmé</small></span><span><b>'+sumByCurrency(waiting)+'</b><small>En attente</small></span></span><span class="payment-student-chevron" aria-hidden="true">＋</span></summary><div class="payment-student-card-body">'+(own.length?'<div class="payment-student-history">'+ownHistory+'</div>':'<p class="empty-state">Aucun paiement enregistré pour cet élève.</p>')+'</div></details>';
 }).join('');
 const history=rows.map(p=>'<div class="payment-global-record"><b>'+escapeTaha(names.get(String(p.student_id))||'Élève non identifié')+'</b>'+renderPayment(p)+'</div>').join('');
 box.classList.remove('payment-hide-amounts');
 box.innerHTML='<div class="payment-dashboard-heading"><div><span class="eyebrow">GESTION FINANCIÈRE</span><h3>Suivi des paiements</h3><p>Chaque élève possède son dossier personnel. Ouvrez une fiche pour consulter ses paiements.</p></div><div class="payment-heading-actions"><button type="button" class="secondary-btn" id="togglePaymentAmounts" aria-pressed="false">Masquer les montants</button><button type="button" class="secondary-btn" id="refreshPaymentOverview">↻ Actualiser</button></div></div><div class="payment-dashboard-totals"><article><small>Total encaissé</small><b>'+sumByCurrency(paidRows)+'</b><span>'+paidRows.length+' paiement(s) confirmé(s)</span></article><article><small>Montants en attente</small><b>'+sumByCurrency(pendingRows)+'</b><span>'+pendingRows.length+' à vérifier</span></article><article><small>Élèves inscrits</small><b>'+studentRows.length+'</b><span>Dossiers personnels</span></article><article><small>Historique</small><b>'+rows.length+'</b><span>'+unpaidRows.length+' non payé(s) / refusé(s)</span></article></div><div class="payment-students-heading"><h4>Dossiers personnels des élèves</h4><span>'+studentRows.length+' dossier(s)</span></div><div class="payment-student-cards">'+(cards||'<p class="empty-state">Aucun élève enregistré.</p>')+'</div><details class="payment-global-archive"><summary><span><b>Historique général</b><small>Archives de tous les paiements · '+rows.length+' enregistrement(s)</small></span><span class="payment-student-chevron">＋</span></summary><div class="payment-global-archive-body">'+(history||'<p class="empty-state">Aucun paiement enregistré.</p>')+'</div></details>';
 $('refreshPaymentOverview')?.addEventListener('click',()=>loadStudentDirectory());
 $('togglePaymentAmounts')?.addEventListener('click',event=>{
  const hidden=box.classList.toggle('payment-hide-amounts');
  event.currentTarget.textContent=hidden?'Afficher les montants':'Masquer les montants';
  event.currentTarget.setAttribute('aria-pressed',String(hidden));
 });
 box.querySelectorAll('[data-payment-confirm],[data-payment-reject]').forEach(btn=>btn.addEventListener('click',async()=>{
  const isConfirm=!!btn.dataset.paymentConfirm,id=btn.dataset.paymentConfirm||btn.dataset.paymentReject;
  if(!confirm(isConfirm?'Confirmer que ce paiement a bien été reçu ?':'Refuser cette déclaration de paiement ?'))return;
  btn.disabled=true;
  const now=new Date().toISOString();
  const update={status:isConfirm?'paid':'unpaid',validated_at:now,...(isConfirm?{received_at:now}:{})};
  const {error}=await tahaClient.from('payments').update(update).eq('id',id);
  if(error){btn.disabled=false;alert('Mise à jour impossible : '+error.message);return}
  await loadStudentDirectory();
 }));
 box.querySelectorAll('[data-payment-delete]').forEach(btn=>btn.addEventListener('click',async()=>{
  const id=btn.dataset.paymentDelete,record=rows.find(p=>String(p.id)===String(id));
  if(!record)return;
  const studentName=names.get(String(record.student_id))||'cet élève';
  if(!confirm('Supprimer définitivement ce paiement de '+studentName+' ('+fmt(record.amount)+' '+(record.currency||'XOF')+') ? Cette action ne peut pas être annulée.'))return;
  btn.disabled=true;
  const {error}=await tahaClient.from('payments').delete().eq('id',id).eq('student_id',record.student_id);
  if(error){btn.disabled=false;alert('Suppression impossible : '+error.message);return}
  if(record.receipt_path){
   const {error:storageError}=await tahaClient.storage.from('taha-student-documents').remove([record.receipt_path]);
   if(storageError)alert('Le paiement est supprimé, mais le justificatif stocké n’a pas pu être supprimé : '+storageError.message);
  }
  await loadStudentDirectory();
 }));
}
function escapeTaha(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function renderTahaStudentMessages(folderRoot,studentId,adminView){
 const section=document.createElement('section');section.className='taha-student-messages student-box-section';section.id='student-box-messages';
 section.innerHTML='<div class="taha-messages-heading"><span class="eyebrow">MESSAGERIE PRIVÉE</span><h4>Messages TAHA ACADEMY</h4><p>Échangez directement avec le professeur dans cette boîte personnelle.</p></div><div class="taha-message-thread" aria-live="polite">Chargement des messages…</div><form class="taha-message-compose"><label>Votre message<textarea name="body" rows="3" maxlength="4000" required placeholder="Écrivez votre message ici…"></textarea></label><label>Objet<input name="subject" maxlength="160" placeholder="Objet du message"></label><button class="primary-btn" type="submit">'+(adminView?'Envoyer dans la boîte de l’élève':'Envoyer au professeur')+'</button><p class="taha-message-status" role="status"></p></form>';
 const grid=folderRoot.querySelector('.folder-grid');if(grid)grid.prepend(section);else folderRoot.appendChild(section);
 const thread=section.querySelector('.taha-message-thread'),form=section.querySelector('form'),status=section.querySelector('.taha-message-status');
 const load=async()=>{
  const {data,error}=await tahaClient.from('taha_messages').select('*').eq('student_id',studentId).order('created_at',{ascending:true}).limit(100);
  if(error){thread.textContent='Messagerie indisponible : '+error.message;return;}
  const rows=data||[];
  if(!rows.length){thread.innerHTML='<p class="empty-state">Aucun message pour le moment. Vous pouvez écrire ici.</p>';return;}
  thread.innerHTML=rows.map(m=>'<article class="taha-message-bubble '+(m.sender_role==='admin'?'from-admin':'from-student')+'"><div><b>'+(m.sender_role==='admin'?'TAHA ACADEMY':'Élève')+'</b><small>'+escapeTaha(tahaFormatInquiryDate(m.created_at))+'</small></div><strong>'+escapeTaha(m.subject||'Message')+'</strong><p>'+escapeTaha(m.body)+'</p>'+(m.status==='new'&&((adminView&&m.sender_role==='student')||(!adminView&&m.sender_role!=='student'))?'<small class="taha-message-unread">Nouveau message</small>':'')+'</article>').join('');
  const unread=rows.filter(m=>m.status==='new'&&((adminView&&m.sender_role==='student')||(!adminView&&m.sender_role!=='student')));
  for(const m of unread){const {error:readError}=await tahaClient.from('taha_messages').update({status:'read',read_at:new Date().toISOString()}).eq('id',m.id);if(readError)console.warn('Lecture du message non actualisée',readError.message);}
  thread.scrollTop=thread.scrollHeight;
 };
 await load();
 form.addEventListener('submit',async ev=>{
  ev.preventDefault();const fd=new FormData(form),body=String(fd.get('body')||'').trim();if(!body)return;
  const button=form.querySelector('button[type=submit]');button.disabled=true;status.textContent='Envoi du message…';
  const payload={student_id:studentId,sender_user_id:currentTahaUser.id,sender_role:adminView?'admin':'student',subject:String(fd.get('subject')||'').trim()||'Message TAHA ACADEMY',body,status:'new'};
  const {data:savedMessage,error}=await tahaClient.from('taha_messages').insert(payload).select('id').single();
  button.disabled=false;
  if(error){status.textContent='Envoi impossible : '+error.message;return;}
  form.reset();
  if(adminView){
   status.textContent='Message enregistré. Envoi de la notification à l’élève…';
   try{
    const {data:pushResult,error:pushError}=await tahaClient.functions.invoke('taha-spiritual-push',{body:{action:'box_message_submitted',message_id:savedMessage.id}});
    if(pushError)throw pushError;
    if(!pushResult?.ok)throw new Error(pushResult?.error||'Notification non confirmée.');
    status.textContent=pushResult.delivered>0
     ? 'Message envoyé et notification transmise à '+pushResult.delivered+' appareil(s) de l’élève.'
     : 'Message enregistré. Aucun appareil de cet élève n’a encore activé les notifications push. Demandez-lui d’appuyer sur « Activer les notifications et rappels » dans sa boîte.';
   }catch(pushError){
    console.warn('Message enregistré mais notification élève non confirmée:',pushError);
    status.textContent='Message enregistré dans la boîte, mais notification non confirmée : '+(pushError.message||'vérifiez la connexion push de l’élève.');
   }
  }else{
   status.textContent='Message envoyé au professeur. Vous recevrez sa réponse ici.';
  }
  await load();
 });
}
function bindTahaAdminRecitationNoticeButtons(items){
 items.querySelectorAll('[data-admin-open-recitation]').forEach(btn=>btn.addEventListener('click',async()=>{
  const id=btn.dataset.adminOpenRecitation,lessonId=btn.dataset.recitationLesson,folder=$('studentFolder');
  if(!id||!folder)return;folder.hidden=false;folder.innerHTML='<div class="folder-loading">Ouverture de la récitation…</div>';folder.scrollIntoView({behavior:'smooth',block:'start'});
  try{await window.loadStudentFolder(id,true);const target=folder.querySelector('[data-subject-recitation-lesson="'+CSS.escape(String(lessonId))+'"]');const subject=target?.closest('[data-subject-recitation]');if(subject)subject.open=true;if(target){target.open=true;target.scrollIntoView({behavior:'smooth',block:'center'});}else folder.querySelector('#student-box-recitation')?.scrollIntoView({behavior:'smooth',block:'start'});}
  catch(err){folder.innerHTML='<div class="folder-error">Ouverture impossible : '+escapeTaha(err?.message||'Erreur')+'</div>';}
 }));
}
async function loadTahaAdminStudentInbox(){
 const wrap=$('tahaAdminStudentInboxList'),items=$('tahaAdminStudentInboxItems'),count=$('tahaStudentMessageCount'),launch=$('openTahaStudentInbox');
 if(!wrap||!items||!tahaClient)return;
 const [messagesResult,recitationsResult]=await Promise.all([
  tahaClient.from('taha_messages').select('id,student_id,sender_role,subject,body,status,created_at').order('created_at',{ascending:false}).limit(200),
  tahaClient.from('student_lesson_mastery_requests').select('id,student_id,lesson_id,submitted_at,status').eq('status','pending').order('submitted_at',{ascending:false}).limit(500)
 ]);
 const {data,error}=messagesResult;
 if(error){items.innerHTML='<p class="folder-error">Impossible de charger les messages : '+escapeTaha(error.message)+'</p>';return;}
 const pendingRecitations=recitationsResult.data||[];
 if(recitationsResult.error)console.warn('TAHA récitations en attente indisponibles:',recitationsResult.error.message);
 const students=window.tahaAdminStudents||[];
 const names=new Map(students.map(s=>[String(s.id),s.full_name]));
 const rows=data||[],unread=rows.filter(m=>m.status==='new'&&m.sender_role==='student').length;
 const newCount=unread+pendingRecitations.length;
 if(count)count.textContent=rows.length+' message'+(rows.length>1?'s':'')+(unread?' · '+unread+' nouveau(x)':'')+(pendingRecitations.length?' · '+pendingRecitations.length+' récitation(s) à écouter':'');
 if(launch){launch.classList.toggle('has-new-student-activity',newCount>0);launch.setAttribute('aria-label',newCount?'Boîte de réception : '+unread+' nouveau(x) message(s) et '+pendingRecitations.length+' récitation(s) à écouter':'Boîte de réception des élèves');}
 if(!rows.length&&!pendingRecitations.length){items.innerHTML='<p class="empty-state">Aucun message ou récitation en attente pour le moment.</p>';return;}
 const recitationCards=pendingRecitations.map(r=>'<article class="taha-admin-message-row taha-admin-recitation-notice"><div class="taha-admin-message-meta"><b>'+escapeTaha(names.get(String(r.student_id))||'Élève')+'</b><small>'+escapeTaha(tahaFormatInquiryDate(r.submitted_at))+'</small></div><strong>🎙️ Nouvelle récitation à écouter</strong><p>Une récitation attend votre écoute et votre évaluation.</p><div class="taha-admin-message-actions"><span class="taha-message-unread">● Nouveau</span><button type="button" class="secondary-btn" data-admin-open-recitation="'+escapeTaha(r.student_id)+'" data-recitation-lesson="'+escapeTaha(r.lesson_id)+'">Écouter et noter →</button></div></article>').join('');
 if(!rows.length){items.innerHTML=recitationCards;bindTahaAdminRecitationNoticeButtons(items);return;}
 items.innerHTML=recitationCards+rows.map(m=>'<article class="taha-admin-message-row" data-admin-message-row="'+escapeTaha(m.id)+'"><div class="taha-admin-message-meta"><b>'+escapeTaha(names.get(String(m.student_id))||'Élève non identifié')+'</b><small>'+escapeTaha(tahaFormatInquiryDate(m.created_at))+'</small></div><strong>'+escapeTaha(m.subject||'Message')+'</strong><p>'+escapeTaha(m.body||'')+'</p><div class="taha-admin-message-actions"><span class="'+(m.status==='new'&&m.sender_role==='student'?'taha-message-unread':'')+'">'+(m.status==='new'&&m.sender_role==='student'?'Nouveau':'Message')+'</span><button type="button" class="secondary-btn" data-admin-open-student-message="'+escapeTaha(m.student_id)+'">Ouvrir la conversation →</button><button type="button" class="secondary-btn" data-admin-delete-student-message="'+escapeTaha(m.id)+'">Supprimer</button></div><form class="taha-admin-inbox-reply" data-admin-reply-form="'+escapeTaha(m.id)+'"><label>Répondre à '+escapeTaha(names.get(String(m.student_id))||'cet élève')+'<textarea name="reply" rows="2" maxlength="4000" required placeholder="Écrivez votre réponse…"></textarea></label><button type="submit" class="primary-btn">Envoyer la réponse</button><small class="taha-admin-reply-status" role="status"></small></form></article>').join('');
 bindTahaAdminRecitationNoticeButtons(items);
 items.innerHTML=recitationCards+rows.map(m=>'<article class="taha-admin-message-row" data-admin-message-row="'+escapeTaha(m.id)+'"><div class="taha-admin-message-meta"><b>'+escapeTaha(names.get(String(m.student_id))||'Élève non identifié')+'</b><small>'+escapeTaha(tahaFormatInquiryDate(m.created_at))+'</small></div><strong>'+escapeTaha(m.subject||'Message')+'</strong><p>'+escapeTaha(m.body||'')+'</p><div class="taha-admin-message-actions"><span class="'+(m.status==='new'&&m.sender_role==='student'?'taha-message-unread':'')+'">'+(m.status==='new'&&m.sender_role==='student'?'Nouveau':'Message')+'</span><button type="button" class="secondary-btn" data-admin-open-student-message="'+escapeTaha(m.student_id)+'">Ouvrir la conversation →</button><button type="button" class="secondary-btn" data-admin-delete-student-message="'+escapeTaha(m.id)+'">Supprimer</button></div><form class="taha-admin-inbox-reply" data-admin-reply-form="'+escapeTaha(m.id)+'"><label>Répondre à '+escapeTaha(names.get(String(m.student_id))||'cet élève')+'<textarea name="reply" rows="2" maxlength="4000" required placeholder="Écrivez votre réponse…"></textarea></label><button type="submit" class="primary-btn">Envoyer la réponse</button><small class="taha-admin-reply-status" role="status"></small></form></article>').join('');
 items.querySelectorAll('[data-admin-open-student-message]').forEach(btn=>btn.addEventListener('click',async()=>{
  const id=btn.dataset.adminOpenStudentMessage,folder=$('studentFolder');
  if(!id)return;folder.hidden=false;folder.innerHTML='<div class="folder-loading">Ouverture de la conversation…</div>';folder.scrollIntoView({behavior:'smooth',block:'start'});
  try{await loadStudentFolder(id,true);const target=folder.querySelector('#student-box-messages');if(target)target.scrollIntoView({behavior:'smooth',block:'start'});}
  catch(err){folder.innerHTML='<div class="folder-error">Ouverture impossible : '+escapeTaha(err?.message||'Erreur')+'</div>';}
 }));
 items.querySelectorAll('[data-admin-reply-form]').forEach(form=>form.addEventListener('submit',async ev=>{
  ev.preventDefault();const message=rows.find(row=>String(row.id)===String(form.dataset.adminReplyForm));
  const field=form.querySelector('textarea[name="reply"]'),button=form.querySelector('button[type="submit"]'),feedback=form.querySelector('.taha-admin-reply-status'),body=String(field?.value||'').trim();
  if(!message||!body)return;if(!currentTahaUser?.id){feedback.textContent='Session administrateur introuvable. Reconnectez-vous.';return;}
  button.disabled=true;feedback.textContent='Envoi…';
  const {error:sendError}=await tahaClient.from('taha_messages').insert({student_id:message.student_id,sender_user_id:currentTahaUser.id,sender_role:'admin',subject:'Réponse · '+String(message.subject||'Message').slice(0,145),body,status:'new'});
  button.disabled=false;
  if(sendError){feedback.textContent='Réponse impossible : '+sendError.message;return;}
  field.value='';feedback.textContent='Réponse envoyée à l’élève.';await loadTahaAdminStudentInbox();
 }));
 items.querySelectorAll('[data-admin-delete-student-message]').forEach(btn=>btn.addEventListener('click',async()=>{
  if(!confirm('Supprimer définitivement ce message de la boîte ? Cette action ne supprimera pas les autres messages de la conversation.'))return;
  btn.disabled=true;const {error:deleteError}=await tahaClient.from('taha_messages').delete().eq('id',btn.dataset.adminDeleteStudentMessage);
  if(deleteError){alert('Suppression impossible : '+deleteError.message);btn.disabled=false;return;}
  await loadTahaAdminStudentInbox();
 }));
}
$('openTahaStudentInbox')?.addEventListener('click',async()=>{
 const panel=$('tahaAdminStudentInboxList');if(!panel)return;panel.hidden=!panel.hidden;
 if(!panel.hidden)await loadTahaAdminStudentInbox();
});
$('refreshTahaStudentInbox')?.addEventListener('click',loadTahaAdminStudentInbox);

// Global helper shared by the teacher's Quran preview and the student's lesson reader.
function splitArabicLetters(value){
 const chars=Array.from(String(value||'').normalize('NFC')),out=[];
 for(const ch of chars){
  if(/[\u06D6-\u06ED\u06DD-\u06DF]/.test(ch))continue;
  if(/[\u0610-\u061A\u064B-\u065F\u0670]/.test(ch)&&out.length){out[out.length-1]+=ch;continue;}
  if(ch==='\u0640')continue;
  if(/\s/.test(ch)){if(out[out.length-1]!==' ')out.push(' ');continue;}
  out.push(ch);
 }
 return out;
}

function normalizeArabicSpeechToken(value){
 return String(value||'').normalize('NFD')
  .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'')
  .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي')
  .replace(/[۞۩،؛؟.!:,؛ـ]/g,'').trim();
}
function normalizeArabicSpeechUnits(value){
 const names={
  'الف':'ا','الفا':'ا','باء':'ب','تا':'ت','تاء':'ت','ثاء':'ث','جيم':'ج','حاء':'ح','خاء':'خ',
  'دال':'د','ذال':'ذ','راء':'ر','زاي':'ز','زين':'ز','سين':'س','شين':'ش','صاد':'ص','ضاد':'ض',
  'طاء':'ط','ظاء':'ظ','عين':'ع','غين':'غ','فاء':'ف','قاف':'ق','كاف':'ك','لام':'ل','ميم':'م',
  'نون':'ن','هاء':'ه','واو':'و','ياء':'ي','همزه':'ء','همزة':'ء'
 };
 return String(value||'').split(/[\s]+/).flatMap(part=>{
  const token=normalizeArabicSpeechToken(part);
  if(!token)return [];
  if(names[token])return [names[token]];
  return Array.from(token).filter(ch=>/^[\u0621-\u064A]$/.test(ch));
 });
}
function findExactArabicLetterRun(expectedLetters,spokenUnits,cursor=0,searchAhead=8){
 const target=expectedLetters.join(''),heard=spokenUnits.join('');
 if(!target||!heard)return [];
 const from=Math.max(0,cursor),found=target.indexOf(heard,from),allowedAhead=heard.length===1?64:searchAhead;
 if(found>=0&&found<=from+allowedAhead)return Array.from({length:heard.length},(_,i)=>found+i);
 // Reconnaissance vocale : tolérer les lettres omises ou confondues sans décaler
 // toute la suite de la récitation. On conserve l'ordre et la progression du texte.
 const matches=[];let pos=from;
 const windowSize=heard.length===1?64:Math.max(12,Math.min(28,Math.ceil(heard.length*1.8)));
 for(const unit of Array.from(heard)){
  let at=-1;
  for(let i=pos;i<Math.min(expectedLetters.length,pos+windowSize);i++){
   if(expectedLetters[i]===unit){at=i;break;}
  }
  if(at>=0){matches.push(at);pos=at+1;}
 }
 const minimum=Math.min(3,Math.max(1,Math.ceil(Array.from(heard).length*.45)));
 return matches.length>=minimum?matches:[];
}

let tahaStudentLessonInboxChannel=null;
async function loadStudentFolder(studentId,adminView=false){
 window.loadStudentFolder=loadStudentFolder;
 const quranSyncStyleId='taha-quran-sync-visual-styles';
 if(!document.getElementById(quranSyncStyleId)){
  const style=document.createElement('style');style.id=quranSyncStyleId;
  style.textContent='.quran-live-spoken{color:inherit!important;background:transparent!important;box-shadow:none!important;text-decoration:none!important;outline:none!important}.quran-lesson-letter-spoken{color:#087f45!important;background:#d9f7e7!important;border-radius:4px;box-shadow:0 0 0 1px rgba(8,127,69,.16)}.quran-live-ayah-spoken,.quran-lesson-verse-spoken{text-decoration:underline!important;text-decoration-thickness:2px!important;text-underline-offset:.28em!important;text-decoration-color:#13865b!important}.quran-lesson-ayah-text [data-quran-letter]{transition:background-color .08s,color .08s}.quran-lesson-ayah-text.quran-audio-following{scroll-margin-top:24px}';
  document.head.appendChild(style);
 }
 const sameStudentView=String(window.tahaCurrentStudentId||'')===String(studentId||'');
 const previousPanelKey=sameStudentView?document.querySelector('#studentFolder .taha-student-content-panel:not([hidden])')?.dataset.studentPanel||'':'';
 const previousScrollY=sameStudentView?window.scrollY:0;
 if(!studentId){$('studentFolder').innerHTML='<p>Votre compte n’est pas encore associé à un dossier élève. Contactez le professeur.</p>';return}
 const {data:s,error}=await tahaClient.from('students').select('*').eq('id',studentId).maybeSingle();
 if(error)throw new Error('Lecture de la fiche élève impossible : '+error.message);
 if(!s)throw new Error('Aucune fiche ne correspond à cet élève. Actualisez la liste et réessayez.');
 currentTahaStudent=s;window.tahaCurrentStudentId=studentId;
 if(!adminView&&!tahaBoxOpenNotified.has(String(studentId))){tahaBoxOpenNotified.add(String(studentId));void sendTahaStudentActivityPush('box_opened',studentId);}
 let folderPhotoUrl='';
 if(s.photo_path){const photoResult=await tahaClient.storage.from('student-photos').createSignedUrl(s.photo_path,3600);if(!photoResult.error)folderPhotoUrl=photoResult.data?.signedUrl||'';}
 const [progress,notes,docs,payments,schedules,attendance,monthlyRecords,lessonRecords,lessonMasteryRequests,exerciseAssignments,exerciseSubmissions,quranSurahProgress]=await Promise.all([
 tahaClient.from('student_progress').select('*').eq('student_id',studentId).order('updated_at',{ascending:false}),
 tahaClient.from('student_notes').select('*').eq('student_id',studentId).order('created_at',{ascending:false}),
 tahaClient.from('student_documents').select('*').eq('student_id',studentId).order('created_at',{ascending:false}),
 tahaClient.from('payments').select('*').eq('student_id',studentId).order('payment_month',{ascending:false}),
 tahaClient.from('student_schedules').select('*').eq('student_id',studentId).order('lesson_day').order('start_at'),
 tahaClient.from('attendance').select('*').eq('student_id',studentId).order('lesson_date',{ascending:false}),
 tahaClient.from('student_monthly_records').select('*').eq('student_id',studentId).order('record_month',{ascending:false}),
  tahaClient.from('student_lesson_records').select('*').eq('student_id',studentId).order('lesson_date',{ascending:false}),
  tahaClient.from('student_lesson_mastery_requests').select('*').eq('student_id',studentId).order('submitted_at',{ascending:false}),
  tahaClient.from('student_exercise_assignments').select('*').eq('student_id',studentId).order('created_at',{ascending:false}),
  tahaClient.from('student_exercise_submissions').select('*').eq('student_id',studentId).order('created_at',{ascending:false}),
  tahaClient.from('student_quran_surah_progress').select('surah_number,surah_name,is_memorized,updated_at').eq('student_id',studentId).order('surah_number',{ascending:true})
 ]);
 const {data:subjectReadRows=[],error:subjectReadError}=await tahaClient.from('student_subject_inbox_reads').select('subject,read_at').eq('student_id',studentId);
 const subjectReadMap=new Map((subjectReadRows||[]).map(row=>[row.subject,row]));
 if(subjectReadError)console.warn('TAHA matières: état des notifications indisponible',subjectReadError.message);
 const folderQueryErrors=[progress,notes,docs,payments,schedules,attendance,monthlyRecords,lessonRecords,lessonMasteryRequests,exerciseAssignments,exerciseSubmissions,quranSurahProgress].filter(result=>result?.error);
 if(folderQueryErrors.length){
  console.warn('TAHA dossier: certaines rubriques sont indisponibles',folderQueryErrors.map(result=>result.error.message));
 }
 const folderQueryWarning=folderQueryErrors.length?'<div class="folder-query-warning" role="status"><b>Chargement partiel du dossier.</b> Certaines rubriques n’ont pas répondu : '+escapeTaha(folderQueryErrors.map(result=>result.error.message).join(' · '))+'</div>':'';
 const scheduleAudioUrls=new Map();
 await Promise.all((schedules.data||[]).filter(row=>row.lesson_audio_path).map(async row=>{
  try{const signed=await tahaClient.storage.from('taha-student-documents').createSignedUrl(row.lesson_audio_path,3600);if(signed.error)throw signed.error;if(signed.data?.signedUrl)scheduleAudioUrls.set(String(row.id),signed.data.signedUrl);}
  catch(error){console.warn('Audio du cours programmé indisponible:',row.id,error);}
 }));
 const wa=(s.guardian_phone||s.phone||'').replace(/[^0-9]/g,'');
 const nextSchedule=(schedules.data||[]).slice().sort((a,b)=>(tahaNextClass(a)?.getTime()??Infinity)-(tahaNextClass(b)?.getTime()??Infinity))[0];
 const courseLink=nextSchedule?.meeting_url&&tahaValidCallInviteUrl(nextSchedule.meeting_url)?nextSchedule.meeting_url:'';
 const studentPortal=window.location.origin+'/#espace-eleves';
 const reminderDate=nextSchedule?.class_date||nextSchedule?.lesson_day||'à confirmer';
 const reminderTime=nextSchedule?(nextSchedule.start_at||'')+(nextSchedule.end_at?'–'+nextSchedule.end_at:''):'';
 const surahText=nextSchedule?(nextSchedule.surah_name||nextSchedule.title||'à préciser')+(nextSchedule.ayah_start?' · versets '+nextSchedule.ayah_start+'–'+(nextSchedule.ayah_end||nextSchedule.ayah_start):''):'';
 const studentName=s.full_name;
 const reminders={fr:'Rappel TAHA ACADEMY : '+studentName+', cours '+reminderDate+(reminderTime?' à '+reminderTime:'')+(surahText?' · '+surahText:'')+'.'+(courseLink?'\nLien direct du cours : '+courseLink:'')+'\nEspace élève TAHA : '+studentPortal+'\nÀ bientôt !',wo:'TAHA ACADEMY: Ñu ngi lay fàttali coursu '+studentName+' '+reminderDate+(reminderTime?' ci '+reminderTime:'')+(surahText?' · '+surahText:'')+'.'+(courseLink?'\nLink bu dugg ci cours: '+courseLink:'')+'\nEspace élève: '+studentPortal+' Jërejëf, ba suba!',ar:'تذكير من أكاديمية طه: درس '+studentName+' يوم '+reminderDate+(reminderTime?'، الساعة '+reminderTime:'')+(surahText?'، '+surahText:'')+'.'+(courseLink?'\nرابط الدخول المباشر إلى الدرس: '+courseLink:'')+'\nفضاء الطالب: '+studentPortal+'\nنراكم على خير.'};

 const parentReminder=reminders.fr;
 const journeyTracks=[{key:'quran',label:'Coran'},{key:'akhdari',label:'Fiqh'},{key:'sirah',label:'Sīrah du Prophète Muhammad ﷺ'}];
 const journeyHtml='<section class="student-personal-journey"><div class="student-personal-journey-heading"><span class="eyebrow">SUIVI INDIVIDUEL</span><h4>'+(adminView?'Parcours de cet élève':'Mon parcours par matière')+'</h4><p>Chaque pourcentage est calculé uniquement avec les leçons et exercices de cette matière dans ce dossier.</p></div><div class="student-personal-journey-grid">'+journeyTracks.map(track=>{
  const total=new Set(),mastered=new Set();
  (lessonRecords.data||[]).filter(row=>tahaMasteryTrack(row.subject)===track.key).forEach(row=>total.add(String(row.id)));
  (exerciseAssignments.data||[]).filter(row=>tahaMasteryTrack(row.subject||row.lesson_title||row.title)===track.key).forEach(row=>total.add(String(row.source_lesson_id||row.id)));
  (lessonMasteryRequests.data||[]).filter(row=>row.status==='approved'&&row.validated_at).forEach(row=>{const lesson=(lessonRecords.data||[]).find(item=>String(item.id)===String(row.lesson_id));if(lesson&&tahaMasteryTrack(lesson.subject)===track.key)mastered.add(String(row.lesson_id));});
  (exerciseSubmissions.data||[]).filter(row=>row.mastery_track===track.key&&row.mastery_validated_at).forEach(row=>{const assignment=(exerciseAssignments.data||[]).find(item=>String(item.id)===String(row.assignment_id));mastered.add(String(assignment?.source_lesson_id||assignment?.id||row.assignment_id||row.id));});
  const count=total.size,done=[...mastered].filter(id=>total.has(id)).length,percent=count?Math.min(100,Math.round(done/count*100)):0;
  return '<article class="student-personal-journey-card"><div><b>'+track.label+'</b><strong>'+percent+'%</strong></div><i><em style="width:'+percent+'%"></em></i><small>'+done+' maîtrisée(s) sur '+count+' leçon(s)/exercice(s)</small></article>';
 }).join('')+'</div></section>';
 const quranLearnedRows=(quranSurahProgress.data||[]).filter(row=>row.is_memorized===true);
 const quranLearnedCount=quranLearnedRows.length;
 const quranLearnedPercent=Math.round(quranLearnedCount/114*100);
 const quranSurahPersonalHtml='<section class="taha-student-quran-progress"><div class="taha-student-quran-progress-heading"><div><span class="eyebrow">الْقُرْآنُ الْكَرِيمُ · MON PARCOURS</span><h4>Mes sourates apprises</h4><p>Suivi validé par le professeur dans mon dossier pédagogique.</p></div><strong>'+quranLearnedPercent+'%</strong></div><div class="taha-student-quran-progress-bar"><i style="width:'+quranLearnedPercent+'%"></i></div><div class="taha-student-quran-progress-meta"><b>'+quranLearnedCount+' / 114 sourates</b><span>Progression du Coran</span></div><div class="taha-student-quran-learned-list">'+(quranLearnedRows.length?quranLearnedRows.map(row=>'<span>'+Number(row.surah_number)+'. '+escapeTaha(row.surah_name||'Sourate')+'</span>').join(''):'<p>Aucune sourate n’a encore été validée. Votre professeur actualisera cette liste au fur et à mesure de votre apprentissage.</p>')+'</div></section>';
 const currentPaymentYear=new Date().getFullYear();
 const paymentYears=[...new Set([currentPaymentYear,currentPaymentYear+1,...(payments.data||[]).map(row=>Number(String(row.payment_month||'').slice(0,4))).filter(year=>Number.isInteger(year)&&year>=2000&&year<=currentPaymentYear+1)])].sort((a,b)=>a===currentPaymentYear?-1:b===currentPaymentYear?1:b-a);
 const allPaymentMonths=paymentYears.flatMap(year=>Array.from({length:12},(_,index)=>year+'-'+String(index+1).padStart(2,'0')));
 const paymentMonthOptions=allPaymentMonths.map(key=>'<option value="'+key+'-01"'+(key===currentPaymentYear+'-'+String(new Date().getMonth()+1).padStart(2,'0')?' selected':'')+'>'+escapeTaha(new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric'}).format(new Date(key+'-01T12:00:00')) )+'</option>').join('');
 const paymentLedgerHtml=(()=>{
  const rows=payments.data||[],byMonth=new Map();
  rows.forEach(row=>{const key=String(row.payment_month||'').slice(0,7);if(!key)return;const prior=byMonth.get(key);if(!prior||row.status==='paid'||(prior.status!=='paid'&&row.status==='pending'))byMonth.set(key,row);});
  return paymentYears.map(year=>{
   const months=Array.from({length:12},(_,index)=>year+'-'+String(index+1).padStart(2,'0')).reverse();
   return '<section class="student-payment-year"><h5 class="student-payment-year-title">FICHE DE PAIEMENT '+year+'</h5><ul class="student-payment-history student-payment-ledger">'+months.map(key=>{
    const row=byMonth.get(key),label=new Intl.DateTimeFormat('fr-FR',{month:'long',year:'numeric'}).format(new Date(key+'-01T12:00:00'));
    const paid=row?.status==='paid',pending=row?.status==='pending',rejected=row?.status==='unpaid'&&!!row?.validated_at,status=paid?'☑ PAYÉ · confirmé':pending?'⏳ En attente de validation':rejected?'✕ Paiement refusé':row?'À régulariser':'☐ NON PAYÉ';
    return '<li class="student-payment-month '+(paid?'is-paid':pending?'is-pending':'is-unpaid')+'"><div class="student-payment-month-main"><b>'+escapeTaha(label)+'</b><span class="student-payment-status">'+status+'</span></div>'+(row?'<small>'+escapeTaha(row.amount)+' '+escapeTaha(row.currency||'XOF')+(row.validated_at?' · confirmé le '+escapeTaha(String(row.validated_at).slice(0,10)):'')+(row.transaction_reference?' · Réf. '+escapeTaha(row.transaction_reference):'')+'</small>'+(row.receipt_path?'<button type="button" class="text-btn payment-receipt-open" data-payment-receipt="'+escapeTaha(row.receipt_path)+'" data-payment-receipt-type="'+escapeTaha(row.receipt_type||'application/octet-stream')+'">📎 Voir le justificatif'+(row.receipt_name?' · '+escapeTaha(row.receipt_name):'')+'</button>':''):'<small>Aucun paiement validé pour ce mois.</small>')+(adminView&&pending?'<div class="payment-actions"><button type="button" class="secondary-btn" data-folder-payment-confirm="'+escapeTaha(row.id)+'">Confirmer reçu</button><button type="button" class="text-btn" data-folder-payment-reject="'+escapeTaha(row.id)+'">Refuser</button></div>':'')+'</li>';
   }).join('')+'</ul></section>';
  }).join('');
 })();
 const paymentHistoryHtml=(()=>{const rows=(payments.data||[]).slice().sort((a,b)=>new Date(b.created_at||b.payment_month||0)-new Date(a.created_at||a.payment_month||0)),fmt=n=>Number(n||0).toLocaleString('fr-FR'),statusLabel=row=>row.status==='paid'?'☑ PAYÉ · confirmé':row.status==='pending'?'⏳ En attente':row.validated_at?'✕ Refusé':'Non payé';return '<section class="student-payment-year student-payment-full-history"><h5 class="student-payment-year-title">HISTORIQUE COMPLET · TOUS LES PAIEMENTS ('+rows.length+')</h5>'+(rows.length?'<ul class="student-payment-history">'+rows.map(row=>{const date=row.created_at?new Date(row.created_at).toLocaleDateString('fr-FR'):'Date non renseignée',month=row.payment_month?new Date(String(row.payment_month).slice(0,10)+'T12:00:00').toLocaleDateString('fr-FR',{month:'long',year:'numeric'}):'Mois non renseigné',category=row.payment_category==='registration'?'Inscription':row.payment_category==='monthly'?'Mensualité':row.payment_category==='other'?'Autre':'Paiement',ref=row.transaction_reference||row.reference||'';return '<li class="student-payment-month '+(row.status==='paid'?'is-paid':row.status==='pending'?'is-pending':'is-unpaid')+'"><div class="student-payment-month-main"><b>'+escapeTaha(date)+' · '+escapeTaha(category)+' · '+escapeTaha(month)+'</b><span class="student-payment-status">'+statusLabel(row)+'</span></div><small><b>'+fmt(row.amount)+' '+escapeTaha(row.currency||'XOF')+'</b> · '+escapeTaha(row.payment_method||row.provider||'Moyen non précisé')+'</small>'+(ref?'<small>Référence : '+escapeTaha(ref)+'</small>':'')+(row.receipt_path?'<button type="button" class="text-btn payment-receipt-open" data-payment-receipt="'+escapeTaha(row.receipt_path)+'" data-payment-receipt-type="'+escapeTaha(row.receipt_type||'application/octet-stream')+'">📎 Voir le justificatif'+(row.receipt_name?' · '+escapeTaha(row.receipt_name):'')+'</button>':'')+(adminView&&row.status==='pending'?'<div class="payment-actions"><button type="button" class="secondary-btn" data-folder-payment-confirm="'+escapeTaha(row.id)+'">Confirmer reçu</button><button type="button" class="text-btn" data-folder-payment-reject="'+escapeTaha(row.id)+'">Refuser</button></div>':'')+'</li>'}).join('')+'</ul>':'<p class="empty-state">Aucun paiement enregistré dans cette boîte.</p>')+'</section>'})();
 $('studentFolder').innerHTML=folderQueryWarning+'<div class="folder-header"><div class="folder-student-identity"><div class="folder-student-photo">'+(folderPhotoUrl?'<img src="'+escapeTaha(folderPhotoUrl)+'" alt="Photo de '+escapeTaha(s.full_name)+'">':'<span>'+escapeTaha((s.full_name||'É').split(/\s+/).map(part=>part.charAt(0)).slice(0,2).join('').toUpperCase())+'</span>')+'</div><div><span class="eyebrow">BOÎTE PÉDAGOGIQUE PERSONNELLE</span><h3>'+escapeTaha(s.full_name)+'</h3><p>'+escapeTaha(s.class_level||'Élève TAHA ACADEMY')+' · Début : '+escapeTaha(s.start_date||'À renseigner')+'</p><a class="folder-link" target="_blank" rel="noreferrer" href="'+escapeTaha(buildTahaStudentAccessUrl(s.student_code))+'">Lien personnel de connexion de cet élève →</a></div></div>'+(wa?'<div class="folder-wa-actions"><a class="primary-btn" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(reminders.fr)+'">Rappel FR</a><a class="secondary-btn" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(reminders.wo)+'">Wolof</a><a class="secondary-btn" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(reminders.ar)+'">العربية</a></div>':'')+'</div>'+journeyHtml+quranSurahPersonalHtml+(!adminView?'<section class="taha-folder-call-launch taha-student-box-call"><div><span class="eyebrow">TAHA ACADEMY ONLINE</span><h4>Votre cours en direct</h4><p>Vous pouvez demander un appel au professeur, ou rejoindre un cours déjà lancé pour votre boîte.</p></div><div class="taha-folder-call-actions"><button type="button" class="primary-btn" id="tahaStudentBoxRequestVideoCall">📹 Appeler le professeur en vidéo</button><button type="button" class="secondary-btn" id="tahaStudentBoxRequestAudioCall">🎙️ Appeler le professeur en audio</button><button type="button" class="secondary-btn" id="tahaStudentBoxJoinCall">Rejoindre mon cours en direct</button></div><p class="taha-call-status" id="tahaStudentBoxCallStatus" role="status">Choisissez audio ou vidéo pour envoyer une demande au professeur. Il recevra une notification et pourra accepter l’appel.</p></section>':'')+(adminView?'<section class="taha-folder-call-launch"><div><span class="eyebrow">TAHA ACADEMY ONLINE</span><h4>Appel direct avec cet élève</h4><p>Lancez une salle audio ou vidéo privée et préparez son invitation WhatsApp.</p></div><div class="taha-folder-call-actions"><button type="button" class="primary-btn" data-folder-call="video">🎥 Appeler en vidéo</button><button type="button" class="secondary-btn" data-folder-call="audio">🎙️ Appeler en audio</button></div><p class="taha-call-status" id="tahaFolderCallStatus" role="status">L’invitation sera liée uniquement à ce dossier élève.</p></section>':'')+
 '<div class="student-portal-actions"><a class="primary-btn" target="_blank" rel="noreferrer" href="https://wa.me/221786070768?text='+encodeURIComponent('Bonjour TAHA ACADEMY, je souhaite des informations pour l’inscription de '+(s.full_name||'mon enfant')+'.')+'">Contacter pour l’inscription</a><a class="secondary-btn" target="_blank" rel="noreferrer" href="https://wa.me/221786070768?text='+encodeURIComponent('Bonjour TAHA ACADEMY, je vous contacte au sujet du paiement de '+(s.full_name||'mon enfant')+'. Merci de me confirmer les modalités.')+'">Contacter pour un paiement</a></div><div class="reminder-row"><button class="secondary-btn" id="enableClassReminders">🔔 Activer toutes les notifications sur ce téléphone</button><span id="reminderStatus">Rappel avant le cours selon le délai défini par le professeur.</span></div><div class="folder-grid"><article><h4>Informations</h4><p>Âge : '+escapeTaha(s.age||'À renseigner')+'</p><p>Date de naissance : '+escapeTaha(s.date_of_birth||'À renseigner')+'</p><p>Classe : '+escapeTaha(s.class_level||'À renseigner')+'</p><p>Parent : '+escapeTaha(s.guardian_name||'À renseigner')+'</p><p>Téléphone du parent : '+escapeTaha(s.guardian_phone||'À renseigner')+'</p><p>Téléphone élève : '+escapeTaha(s.phone||'À renseigner')+'</p><p>E-mail de contact : '+escapeTaha(s.email||'À renseigner')+'</p><p>Adresse de connexion : '+escapeTaha(s.login_email||'À renseigner')+'</p><p>Code élève : '+escapeTaha(s.student_code||'À attribuer')+'</p><p>Inscription : '+escapeTaha(s.start_date||'À renseigner')+'</p><p>Langue : '+escapeTaha(s.preferred_language||'fr')+'</p><p>Statut : '+escapeTaha(s.status)+'</p></article>'+
 '<article><h4>Sourates et progression</h4><div id="progressLinks"></div></article>'+
 '<article><h4>Suivi mensuel des études</h4>'+(monthlyRecords.data?.length?'<ul>'+monthlyRecords.data.map(x=>'<li><b>'+escapeTaha(x.record_month)+'</b> · '+escapeTaha(x.subject||'Études')+'<br>Leçons : '+escapeTaha(x.lessons||'—')+'<br>Exercices : '+escapeTaha(x.exercises||'—')+'<br>Évaluation : '+escapeTaha(x.assessment||'—')+' · Note : '+escapeTaha(x.score??'—')+'<br>Devoirs : '+escapeTaha(x.homework||'—')+'<br>Observation : '+escapeTaha(x.teacher_observation||'—')+'</li>').join('')+'</ul>':'<p class="empty-state">Aucun bilan mensuel enregistré.</p>')+'</article>'+
 '<article><h4>Leçons et observations</h4>'+listTaha(notes.data,x=>x.title+' : '+x.body)+'</article>'+
 '<article><h4>Suivi des paiements</h4><p>Mensualité : <b>'+escapeTaha(s.monthly_fee||0)+' '+escapeTaha(s.fee_currency||'XOF')+'</b> · échéance habituelle le '+escapeTaha(s.fee_due_day||5)+'</p><div class="wave-payment-box"><b>💙 Paiement Wave personnel</b><p>Appuyez sur le bouton pour ouvrir directement le lien Wave du professeur. Le bénéficiaire est déjà sélectionné : saisissez le montant dans Wave et confirmez le transfert.</p><a class="primary-btn wave-open-app" href="https://qr.wave.com/iVVNfc25feFpFUHZQMmx2eDky/BrKdt3/AMxfg6/p" target="_self" rel="noopener noreferrer">💙 Ouvrir Wave et payer</a><strong class="wave-number">El Hadji Malick Sall · +221 78 607 07 68</strong><button type="button" class="secondary-btn" data-payment-copy="Wave">Copier le numéro Wave</button><p class="wave-payment-help">Dans Wave : vérifier le nom du bénéficiaire et le montant, puis confirmer le transfert dans l’application.</p></div><div class="orange-money-payment-box"><b>🟠 Paiement Orange Money personnel</b><p>Transférez au numéro personnel du professeur :</p><strong class="wave-number">+221 78 607 07 68</strong><button type="button" class="secondary-btn" data-payment-copy="Orange Money">Copier le numéro Orange Money</button><a class="secondary-btn orange-ussd-link" href="tel:%23144%23">Ouvrir le menu Orange Money (#144#)</a><p class="wave-payment-help">Dans le menu, choisissez transfert national, saisissez le numéro, vérifiez le nom et le montant, puis confirmez avec votre code secret dans le téléphone. Ne communiquez jamais votre code.</p></div>'+(!adminView?'<form id="studentPaymentDeclaration" class="student-payment-declaration"><b>Déclarer mon paiement</b><p>Effectuez d’abord le transfert avec les coordonnées de paiement communiquées par le professeur. Choisissez la devise et le moyen réellement utilisé, puis indiquez le montant exact envoyé. Une déclaration ne vaut pas confirmation : le professeur vérifiera la réception avant validation.</p><label>Moyen de transfert<select name="payment_method" required><option value="Wave">Wave (Sénégal)</option><option value="Orange Money">Orange Money (Sénégal)</option><option value="Virement bancaire international">Virement bancaire international</option><option value="Autre transfert">Autre transfert</option></select></label><label>Mois concerné<select name="payment_month" required>'+paymentMonthOptions+'</select></label><label>Devise du transfert<select name="currency" required><option value="XOF">Franc CFA (XOF)</option><option value="EUR">Euro (EUR)</option><option value="USD">Dollar américain (USD)</option><option value="SAR">Riyal saoudien (SAR)</option><option value="AED">Dirham des Émirats (AED)</option></select></label><label>Montant envoyé (<span id="paymentCurrencyLabel">XOF</span>)<input name="amount" type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="Saisir le montant réellement envoyé" required></label><label>Référence de transaction (facultatif)<input name="transaction_reference" maxlength="160" placeholder="Référence affichée dans Wave"></label><label>Justificatif (facultatif)<input name="receipt_file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf"></label><button class="primary-btn" type="submit">J’ai effectué le transfert — prévenir le professeur</button><p class="payment-declaration-status" id="paymentDeclarationStatus" role="status" aria-live="polite"></p></form>':'')+(adminView?'<div class="student-payment-admin-summary"><b>Historique et validation des paiements</b><p>Déclarations : '+(payments.data||[]).length+' · À vérifier : '+(payments.data||[]).filter(x=>x.status==='pending').length+'</p></div>':'')+paymentLedgerHtml+paymentHistoryHtml+'</article>'+
 '<article><h4>Emploi du temps et cours en ligne</h4>'+(schedules.data?.length?'<ul>'+schedules.data.map(x=>'<li><b>'+escapeTaha(x.is_recurring?'Chaque '+x.lesson_day+' · hebdomadaire':(x.class_date||x.lesson_day||'Jour à préciser'))+'</b> · '+escapeTaha(x.start_at||'')+'–'+escapeTaha(x.end_at||'')+' — '+escapeTaha(x.title)+'<br>Sourate : '+escapeTaha(x.surah_name||'À préciser')+' · versets '+escapeTaha(x.ayah_start||'—')+' à '+escapeTaha(x.ayah_end||'—')+' · rappel '+escapeTaha(x.reminder_minutes||15)+' min avant'+(x.is_recurring?' · chaque semaine':'')+(x.notes?'<br>Consignes : '+escapeTaha(x.notes):'')+(x.meeting_url&&tahaValidCallInviteUrl(x.meeting_url)?' · <a class="primary-btn folder-meet-btn" href="'+escapeTaha(x.meeting_url)+'" target="_blank" rel="noopener noreferrer">🎥 Rejoindre Google Meet</a>':' · <span class="taha-call-link-missing">Lien sécurisé à recevoir du professeur</span>')+(scheduleAudioUrls.get(String(x.id))?'<div class="taha-scheduled-course-audio"><b>🎧 Écouter l’audio de ce cours</b><audio controls preload="metadata" playsinline webkit-playsinline src="'+escapeTaha(scheduleAudioUrls.get(String(x.id)))+'" style="display:block;width:100%;margin:8px 0"></audio><small>Audio synchronisé avec ce cours programmé.</small></div>':'')+'<br><a class="folder-wa-reminder" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent(reminders.fr)+'">Rappeler ce cours sur WhatsApp</a></li>').join('')+'</ul>':'<p class="empty-state">Aucun cours programmé.</p>')+'</article>'+
 '<article><h4>Présences et retards</h4>'+listTaha(attendance.data,x=>(x.lesson_date||'Date à préciser')+' · '+({present:'Présent',late:'En retard',absent:'Absent',excused:'Excusé'}[x.status]||x.status)+(x.note?' · '+x.note:''))+'</article><article><h4>Documents de cet élève</h4><div id="documentLinks">'+((docs.data||[]).length?'<ul class="student-document-list">'+docs.data.map(x=>'<li><button type="button" class="text-btn" data-open-student-document="'+escapeTaha(x.file_path)+'" data-document-type="'+escapeTaha(x.file_type||'application/octet-stream')+'">📄 '+escapeTaha(x.title)+'</button><small>'+escapeTaha(x.category||'Document')+' · '+escapeTaha(String(x.created_at||'').slice(0,10))+'</small></li>').join('')+'</ul>':'<p class="empty-state">Aucun document enregistré pour le moment.</p>')+'</div>'+(!adminView?'<form id="studentDocumentUpload" class="student-box-form"><b>📄 Ajouter un document PDF depuis mon téléphone</b><label>Choisir un document PDF<input name="file" type="file" accept="application/pdf,.pdf" required></label><small>Formats acceptés : PDF uniquement · 20 Mo maximum par document.</small><label>Titre du document<input name="title" maxlength="160" placeholder="Ex. Devoir de fiqh, attestation…" required></label><button type="submit" class="secondary-btn">📁 Ajouter mon PDF</button><p id="studentDocumentStatus" role="status" aria-live="polite"></p></form>':'')+'</article></div>'+


 (adminView?'<section class="folder-admin-tools"><h4>Modifier les informations de cet élève</h4><form id="editStudentForm"><label class="student-photo-upload-label">Photo de l’élève<input name="student_photo" type="file" accept="image/*"><small>Appuyez ici pour ouvrir la galerie de votre iPhone ou Android. La photo choisie sera enregistrée dans le dossier de cet élève.</small></label><div class="form-pair"><label>Prénom<input name="first_name" value="'+escapeTaha(s.first_name||'')+'"></label><label>Nom<input name="last_name" value="'+escapeTaha(s.last_name||'')+'"></label></div><label>Nom complet<input name="full_name" value="'+escapeTaha(s.full_name)+'" required></label><label>Âge<input name="age" type="number" min="3" max="100" value="'+escapeTaha(s.age||'')+'"></label><div class="form-pair"><label>Date de naissance<input name="date_of_birth" type="date" value="'+escapeTaha(s.date_of_birth||'')+'"></label><label>Classe / niveau<input name="class_level" value="'+escapeTaha(s.class_level||'')+'"></label></div><div class="form-pair"><label>E-mail de contact<input name="email" type="email" value="'+escapeTaha(s.email||'')+'"></label><label>Téléphone élève<input name="phone" value="'+escapeTaha(s.phone||'')+'"></label></div><div class="form-pair"><label>Nom du parent<input name="guardian_name" value="'+escapeTaha(s.guardian_name||'')+'"></label><label>Téléphone WhatsApp du parent<input name="guardian_phone" value="'+escapeTaha(s.guardian_phone||'')+'"></label></div><div class="form-pair"><label>Adresse<input name="address" value="'+escapeTaha(s.address||'')+'"></label><label>Ville<input name="city" value="'+escapeTaha(s.city||'')+'"></label></div><div class="form-pair"><label>Région<input name="region" value="'+escapeTaha(s.region||'')+'"></label><label>Pays<input name="country" value="'+escapeTaha(s.country||'Sénégal')+'"></label></div><div class="form-pair"><label>Contact d’urgence<input name="emergency_contact_name" value="'+escapeTaha(s.emergency_contact_name||'')+'"></label><label>Téléphone d’urgence<input name="emergency_contact_phone" value="'+escapeTaha(s.emergency_contact_phone||'')+'"></label></div><div class="form-pair"><label>Date d’inscription<input name="start_date" type="date" value="'+escapeTaha(s.start_date||'')+'"></label><label>Code élève<input name="student_code" value="'+escapeTaha(s.student_code||'')+'"></label></div><div class="form-pair"><label>Adresse de connexion<input name="login_email" type="email" value="'+escapeTaha(s.login_email||'')+'"></label><label>Langue<select name="preferred_language"><option value="fr" '+(s.preferred_language==='fr'?'selected':'')+'>Français</option><option value="ar" '+(s.preferred_language==='ar'?'selected':'')+'>العربية</option><option value="wo" '+(s.preferred_language==='wo'?'selected':'')+'>Wolof</option></select></label></div><div class="form-pair"><label>Frais d’inscription (FCFA)<input name="registration_fee" type="number" min="0" step="1" value="'+escapeTaha(s.registration_fee||0)+'"></label><label>État de l’inscription<select name="registration_status"><option value="pending" '+(s.registration_status==='pending'?'selected':'')+'>En attente</option><option value="complete" '+(s.registration_status==='complete'?'selected':'')+'>Complète</option><option value="waived" '+(s.registration_status==='waived'?'selected':'')+'>Dispensée</option></select></label></div><label>Statut<select name="status"><option value="active" '+(s.status==='active'?'selected':'')+'>Actif</option><option value="pending" '+(s.status==='pending'?'selected':'')+'>En attente</option><option value="inactive" '+(s.status==='inactive'?'selected':'')+'>Inactif</option></select></label><button class="primary-btn" type="submit">Enregistrer les informations</button></form><h4>Ajouter une observation</h4><form id="noteForm"><b>Ajouter une observation</b><input name="title" placeholder="Titre de l’observation" required><textarea name="body" placeholder="Note du professeur" required></textarea><button class="secondary-btn">Enregistrer la note</button></form><form id="progressForm"><b>Progression Coran / leçon</b><input name="subject" placeholder="Matière : Coran ou leçon" required><input name="surah_number" type="number" min="1" max="114" placeholder="Numéro de sourate (1 à 114)"><input name="surah_name" placeholder="Nom de la sourate"><div class="form-pair"><input name="ayah_start" type="number" min="1" placeholder="Verset début"><input name="ayah_end" type="number" min="1" placeholder="Verset fin"></div><input name="lesson_title" placeholder="Nom de la leçon"><select name="progress_status"><option value="in_progress">En cours</option><option value="completed">Terminé</option><option value="not_started">Non commencé</option></select><textarea name="teacher_note" placeholder="Observation"></textarea><button class="secondary-btn">Enregistrer la progression</button></form><form id="paymentForm"><b>Enregistrer / suivre un paiement</b><label>Montant (FCFA)<input name="amount" type="number" min="0" step="1" value="'+escapeTaha(s.monthly_fee||'')+'" required></label><label>Mois concerné<input name="payment_month" type="date" required></label><label>Date limite<input name="due_date" type="date"></label><label>Moyen<select name="payment_method"><option>Wave</option><option>Orange Money</option><option>Espèces</option><option>Virement</option></select></label><label>Catégorie<select name="payment_category"><option value="registration">Inscription</option><option value="monthly" selected>Mensualité</option><option value="other">Autre</option></select></label><label>Statut<select name="status"><option value="pending">En attente de validation</option><option value="paid">Paiement validé / payé</option><option value="unpaid">Non payé</option></select></label><label>Référence de transaction<input name="transaction_reference" placeholder="Référence du reçu (facultatif)"></label><button class="secondary-btn">Enregistrer le paiement</button></form><form id="monthlyRecordForm"><b>Bilan mensuel des études</b><label>Mois étudié<input name="record_month" type="date" required></label><label>Matière / nom de l’espace<input name="subject" list="tahaLessonSubjects" placeholder="Ex. Coran, Fiqh, Hadith…" required></label><datalist id="tahaLessonSubjects"><option value="Coran"></option><option value="Tajwid"></option><option value="Fiqh"></option><option value="Hadith"></option><option value="Aqida"></option><option value="Langue arabe"></option><option value="Éducation islamique"></option><option value="Autres matières"></option></datalist><label>Leçons étudiées<textarea name="lessons" placeholder="Leçons et chapitres vus pendant le mois"></textarea></label><label>Exercices effectués<textarea name="exercises" placeholder="Exercices, devoirs et entraînements"></textarea></label><label>Évaluation / résultats<textarea name="assessment" placeholder="Résultats et acquis"></textarea></label><label>Note sur 100<input name="score" type="number" min="0" max="100" step="0.5"></label><label>Devoirs à faire<textarea name="homework"></textarea></label><label>Observation du professeur<textarea name="teacher_observation"></textarea></label><button class="secondary-btn">Enregistrer / modifier le bilan du mois</button></form><form id="feeForm"><b>Tarif mensuel de cet élève</b><input name="monthly_fee" type="number" min="0" step="1" value="'+escapeTaha(s.monthly_fee||0)+'" required><label>Jour d’échéance habituel<input name="fee_due_day" type="number" min="1" max="28" value="'+escapeTaha(s.fee_due_day||5)+'" required></label><button class="secondary-btn">Enregistrer le tarif</button></form><form id="documentForm" class="student-box-form"><b>Ajouter depuis mon téléphone</b><label>Titre<input name="title" maxlength="160" placeholder="Nom du document" required></label><label>Fichier PDF, photo, audio ou document<input name="file" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx,.mp3,.m4a,.wav,.ogg,.webm,audio/*" required></label><label>Écriture / description<textarea name="description" rows="3" placeholder="Ajouter une consigne ou un texte avec le document…"></textarea></label><button class="secondary-btn" type="submit">📁 Enregistrer le document</button><button class="secondary-btn" type="button" id="documentVoiceRecord">🎙️ Enregistrer un vocal</button><p id="documentVoiceStatus" role="status" aria-live="polite">Vous pouvez aussi enregistrer un message vocal directement depuis le téléphone.</p></form><p id="folderAdminMessage" role="status"></p></section><button class="secondary-btn" id="backStudentList">Retour à la liste des élèves</button>':'');

 const folderPaymentActions=$('studentFolder');
 folderPaymentActions?.querySelectorAll('[data-folder-payment-confirm],[data-folder-payment-reject]').forEach(btn=>btn.addEventListener('click',async()=>{
  const confirmPayment=!!btn.dataset.folderPaymentConfirm;
  const paymentId=btn.dataset.folderPaymentConfirm||btn.dataset.folderPaymentReject;
  if(!confirm(confirmPayment?'Confirmer que le paiement a bien été reçu ?':'Refuser cette déclaration de paiement ?'))return;
  btn.disabled=true;
  const now=new Date().toISOString();const {error}=await tahaClient.from('payments').update({status:confirmPayment?'paid':'unpaid',validated_at:now,...(confirmPayment?{received_at:now}:{})}).eq('id',paymentId).eq('student_id',studentId);
  if(error){btn.disabled=false;alert('Mise à jour impossible : '+error.message);return}
  await loadStudentFolder(studentId,adminView);
 }));
 const folderRoot=$('studentFolder'),folderGrid=folderRoot.querySelector('.folder-grid');
 folderRoot.querySelector('#tahaStudentBoxJoinCall')?.addEventListener('click',()=>{if(courseLink){window.open(courseLink,'_blank','noopener,noreferrer');return;}window.joinTahaStudentActiveCall?.();});
 folderRoot.querySelector('#tahaStudentBoxRequestVideoCall')?.addEventListener('click',event=>window.requestTahaTeacherCall?.('video',event.currentTarget));
 folderRoot.querySelector('#tahaStudentBoxRequestAudioCall')?.addEventListener('click',event=>window.requestTahaTeacherCall?.('audio',event.currentTarget));
 folderRoot.querySelectorAll('[data-folder-call]').forEach(btn=>btn.addEventListener('click',()=>window.createTahaStudentCallInvite?.(s,btn.dataset.folderCall)));
 if(adminView&&folderGrid){
  const access=document.createElement('section');access.className='student-access-admin-card';
  const accessUrl=buildTahaStudentAccessUrl(s.student_code);
  const accessPhone=tahaWhatsAppNumber(s.guardian_phone||s.phone||'');
  access.innerHTML='<span class="eyebrow">ACCÈS INDIVIDUEL · ADMINISTRATEUR</span><h4>Lien personnel de cet élève</h4><p>Adresse de connexion : <b>'+escapeTaha(s.login_email||s.email||'Non renseignée')+'</b></p><p>Code élève : <b>'+escapeTaha(s.student_code||'Non attribué')+'</b></p><p>Ce lien préremplit le code. Le mot de passe doit être remis séparément à l’élève ou à son parent.</p><div class="student-access-admin-actions"><a class="primary-btn" href="'+escapeTaha(accessUrl)+'" target="_blank" rel="noreferrer">Ouvrir son lien individuel</a><button type="button" class="secondary-btn" data-copy-student-access>Copier le lien personnel</button><button type="button" class="secondary-btn" data-copy-student-code>Copier le code élève</button>'+(accessPhone?'<button type="button" class="secondary-btn" data-whatsapp-student-access>Envoyer le lien sur WhatsApp</button>':'<span class="student-access-no-phone">Numéro WhatsApp de l’élève ou du parent à renseigner.</span>')+'</div>';
  folderGrid.prepend(access);
  access.querySelector('[data-copy-student-access]')?.addEventListener('click',async()=>{
   try{await navigator.clipboard.writeText(accessUrl);alert('Lien individuel copié.');}catch{prompt('Copiez le lien individuel :',accessUrl);}
  });
  access.querySelector('[data-copy-student-code]')?.addEventListener('click',async()=>{
   const code=String(s.student_code||'').trim().toUpperCase();if(!code){alert('Aucun code élève attribué.');return;}
   try{await navigator.clipboard.writeText(code);access.querySelector('[data-copy-student-code]').textContent='Code copié ✓';}catch{window.prompt('Copiez le code élève :',code);}
  });
  access.querySelector('[data-whatsapp-student-access]')?.addEventListener('click',()=>{
   const message='Bonjour '+(s.first_name||s.full_name||'')+', voici votre lien personnel TAHA ACADEMY.\\nOuvrez simplement ce lien : '+accessUrl+'\\nVotre code élève est déjà renseigné et votre boîte pédagogique s’ouvrira automatiquement. Ne transférez pas ce lien à une autre personne.';
   window.open('https://wa.me/'+accessPhone+'?text='+encodeURIComponent(message),'_blank','noopener');
  });
 }
 try{
  await renderTahaStudentMessages(folderRoot,studentId,adminView);
 }catch(messageError){
  console.warn('TAHA dossier: messagerie indisponible, les leçons restent accessibles.',messageError);
  const warning=document.createElement('p');
  warning.className='folder-query-warning';
  warning.setAttribute('role','status');
  warning.textContent='La messagerie de cette boîte est momentanément indisponible. Les leçons et les autres rubriques restent accessibles.';
  folderRoot.querySelector('.folder-header')?.after(warning);
 }
 // Admin timetable tracker: edit an existing lesson without recreating it.
 if(adminView){
  const tracker=document.createElement('section');tracker.className='student-timetable-tracker';
  tracker.innerHTML='<div class="student-timetable-heading"><span class="eyebrow">BOÎTE HORAIRE PERSONNELLE</span><h4>Emploi du temps de cet élève</h4><p>Ajoutez ses cours ici. Chaque horaire reste attaché à ce dossier, peut être modifié et déclenche le recalcul des rappels.</p></div><form class="student-timetable-create"><h5>＋ Ajouter un cours à cet élève</h5><div class="student-timetable-edit-grid"><label>Titre du cours<input name="title" placeholder="Ex. Lecture du Coran" required></label><label>Leçon / matière<input name="surah_name" placeholder="Ex. Sourate Al-Fātiḥa"></label><label>Jour<select name="lesson_day" required><option value="">Choisir le jour</option>'+['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'].map(d=>'<option>'+d+'</option>').join('')+'</select></label><label>Date de début / du cours (facultative)<input name="class_date" type="date"></label><div class="form-pair"><label>Début<input name="start_at" type="time" required></label><label>Fin · 1 heure<input name="end_at" type="time" required></label></div><label>Lien Google Meet du cours<input name="meeting_url" type="url" placeholder="https://meet.google.com/xxx-xxxx-xxx"><button type="button" class="secondary-btn" data-taha-open-meet>＋ Créer / ouvrir Google Meet</button><small>Ouvrez Meet, créez la réunion, puis copiez son lien dans ce champ et enregistrez le cours. Le lien apparaîtra dans la boîte de cet élève et dans le rappel WhatsApp.</small></label><label>Rappel avant le cours<select name="reminder_minutes"><option value="5">5 minutes</option><option value="10">10 minutes</option><option value="15" selected>15 minutes</option></select></label><label class="schedule-repeat-toggle"><input name="is_recurring" type="checkbox" checked> Répéter chaque semaine</label><label>Fin de répétition (facultative)<input name="recurrence_end_date" type="date"></label><label>Consignes (facultatif)<input name="notes" placeholder="Préparation, pages à revoir…"></label><div class="taha-schedule-audio-editor"><b>🎙️ Audio du cours</b><label>Importer un audio depuis le téléphone<input name="schedule_audio_file" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm"></label><div class="taha-schedule-audio-actions"><button type="button" class="secondary-btn" data-schedule-audio-record>🎙️ Enregistrer avec le micro</button><button type="button" class="secondary-btn" data-schedule-audio-stop disabled>⏹ Arrêter</button></div><audio data-schedule-audio-preview controls playsinline hidden style="width:100%"></audio><small data-schedule-audio-status role="status">Enregistrez ou importez le vocal : il sera joint au cours et visible par cet élève.</small></div></div><div class="student-timetable-edit-actions"><button class="primary-btn" type="submit">Enregistrer ce cours</button><small role="status" aria-live="polite" data-schedule-form-status></small></div></form><div class="student-timetable-edit-list">'+((schedules.data||[]).length?(schedules.data||[]).map((x,i)=>'<form class="student-timetable-edit" data-schedule-id="'+escapeTaha(x.id)+'"><div class="student-timetable-edit-title"><b>Séance '+(i+1)+' · '+escapeTaha(x.title||'Cours')+'</b><span>'+escapeTaha(x.is_recurring?'Hebdomadaire':'Ponctuelle')+'</span></div><div class="student-timetable-edit-grid"><label>Titre du cours<input name="title" value="'+escapeTaha(x.title||'')+'" required></label><label>Leçon / sourate<input name="surah_name" value="'+escapeTaha(x.surah_name||'')+'"></label><label>Jour<select name="lesson_day">'+['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'].map(d=>'<option '+(x.lesson_day===d?'selected':'')+'>'+d+'</option>').join('')+'</select></label><label>Date (si cours ponctuel)<input name="class_date" type="date" value="'+escapeTaha(x.class_date||'')+'"></label><div class="form-pair"><label>Début<input name="start_at" type="time" value="'+escapeTaha(x.start_at||'')+'" required></label><label>Fin · 1 heure<input name="end_at" type="time" value="'+escapeTaha(x.end_at||'')+'" required></label></div><label>Rappel avant le cours<select name="reminder_minutes"><option value="5" '+(Number(x.reminder_minutes)===5?'selected':'')+'>5 minutes</option><option value="10" '+(Number(x.reminder_minutes)===10?'selected':'')+'>10 minutes</option><option value="15" '+(![5,10].includes(Number(x.reminder_minutes))?'selected':'')+'>15 minutes</option></select></label><label class="schedule-repeat-toggle"><input name="is_recurring" type="checkbox" '+(x.is_recurring?'checked':'')+'> Répéter chaque semaine</label><label>Lien TAHA Academy Online (facultatif)<input name="meeting_url" type="url" value="'+escapeTaha(x.meeting_url||'')+'"></label><label>Consignes (facultatif)<input name="notes" value="'+escapeTaha(x.notes||'')+'"></label><label>Fin de répétition (facultative)<input name="recurrence_end_date" type="date" value="'+escapeTaha(x.recurrence_end_date||'')+'"></label><div class="taha-schedule-audio-editor"><b>🎙️ Audio du cours</b><label>Remplacer l’audio depuis le téléphone<input name="schedule_audio_file" type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm"></label><div class="taha-schedule-audio-actions"><button type="button" class="secondary-btn" data-schedule-audio-record>🎙️ Enregistrer un nouvel audio</button><button type="button" class="secondary-btn" data-schedule-audio-stop disabled>⏹ Arrêter</button></div><audio data-schedule-audio-preview controls playsinline '+(x.lesson_audio_path?'':'hidden')+' style="width:100%"></audio><small data-schedule-audio-status role="status">'+(x.lesson_audio_path?'Un audio est déjà associé à ce cours. Vous pouvez le remplacer.':'Aucun audio joint pour le moment.')+'</small></div></div><div class="student-timetable-edit-actions"><button class="secondary-btn" type="submit">Enregistrer les modifications</button><button class="text-btn" type="button" data-schedule-delete="'+escapeTaha(x.id)+'">Retirer ce cours</button><small role="status" data-schedule-form-status></small></div></form>').join(''):'<p class="empty-state student-timetable-empty">Aucun cours pour cet élève. Utilisez le formulaire ci-dessus pour ajouter son premier horaire.</p>')+'</div>';
  folderGrid.insertBefore(tracker,folderGrid.firstChild);
  const createForm=tracker.querySelector('.student-timetable-create');
  const scheduleAudioStates=new WeakMap();
  const bindScheduleAudioForm=form=>{
   if(!form||scheduleAudioStates.has(form))return;
   const state={blob:null,recorder:null,stream:null,chunks:[],finalizing:false};scheduleAudioStates.set(form,state);
   const record=form.querySelector('[data-schedule-audio-record]'),stop=form.querySelector('[data-schedule-audio-stop]'),fileInput=form.querySelector('[name="schedule_audio_file"]'),preview=form.querySelector('[data-schedule-audio-preview]'),status=form.querySelector('[data-schedule-audio-status]'),submitButton=form.querySelector('button[type="submit"]');
   const showFile=file=>{if(!preview||!file)return;preview.src=URL.createObjectURL(file);preview.hidden=false;};
   fileInput?.addEventListener('change',()=>{state.blob=null;const file=fileInput.files?.[0];if(file){showFile(file);if(status)status.textContent='Fichier audio sélectionné : '+file.name;}});
   record?.addEventListener('click',async()=>{
    if(state.recorder&&state.recorder.state!=='inactive')return;
    try{
     if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Le microphone n’est pas disponible. Autorisez-le dans le navigateur.');
     state.stream=await navigator.mediaDevices.getUserMedia({audio:true});
     const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(type=>MediaRecorder.isTypeSupported(type))||'';
     state.recorder=new MediaRecorder(state.stream,mime?{mimeType:mime}:{});state.chunks=[];
     state.recorder.ondataavailable=event=>{if(event.data?.size)state.chunks.push(event.data);};
     state.recorder.onerror=event=>{if(status)status.textContent='Erreur microphone : '+(event.error?.message||'enregistrement interrompu');};
     state.recorder.onstop=()=>{
      state.finalizing=false;if(submitButton)submitButton.disabled=false;
      state.stream?.getTracks().forEach(track=>track.stop());state.stream=null;
      state.blob=new Blob(state.chunks,{type:state.recorder?.mimeType||'audio/webm'});
      if(!state.blob.size){if(status)status.textContent='Aucun son enregistré. Recommencez.';if(record){record.disabled=false;record.textContent='🎙️ Réessayer l’enregistrement';}if(stop)stop.disabled=true;return;}
      if(fileInput)fileInput.value='';
      showFile(state.blob);if(status)status.textContent='✓ Audio enregistré sur cet appareil. Il sera envoyé avec le cours lorsque vous enregistrerez le formulaire.';
      if(record){record.disabled=false;record.textContent='↻ Refaire l’enregistrement';}if(stop)stop.disabled=true;
     };
     state.recorder.start(500);record.disabled=true;record.textContent='🎙️ Micro actif…';if(stop)stop.disabled=false;if(status)status.textContent='Enregistrement en cours. Parlez clairement, puis appuyez sur Arrêter.';
    }catch(error){if(status)status.textContent=error.message||'Impossible de démarrer le microphone.';if(record)record.disabled=false;if(stop)stop.disabled=true;}
   });
   stop?.addEventListener('click',()=>{if(state.recorder&&state.recorder.state!=='inactive'){state.finalizing=true;stop.disabled=true;if(status)status.textContent='Finalisation du fichier audio… attendez la confirmation avant d’enregistrer le cours.';state.recorder.stop();}});
   form.addEventListener('submit',event=>{if(state.finalizing||(state.recorder&&state.recorder.state!=='inactive')){event.preventDefault();event.stopImmediatePropagation();if(state.recorder&&state.recorder.state!=='inactive'){state.finalizing=true;state.recorder.stop();}if(status)status.textContent='Finalisation du fichier audio… attendez la confirmation, puis enregistrez le cours.';stop?.focus();}});
  };
  const getScheduleAudioFile=form=>{
   const state=scheduleAudioStates.get(form),selected=form.querySelector('[name="schedule_audio_file"]')?.files?.[0];
   if(selected)return selected;
   if(state?.blob?.size){const type=state.blob.type||'audio/webm',ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm';return new File([state.blob],'audio-cours.'+ext,{type});}
   return null;
  };
  const uploadScheduleAudio=async(form,scheduleId)=>{
   const file=getScheduleAudioFile(form);if(!file)return null;
   if(!String(file.type||'').startsWith('audio/'))throw new Error('Choisissez un fichier audio valide.');
   if(file.size>100*1024*1024)throw new Error('Le fichier audio dépasse 100 Mo. Choisissez un fichier plus léger.');
   const safeName=String(file.name||'audio-cours').replace(/[^a-zA-Z0-9._-]/g,'_');
   const path=studentId+'/scheduled-courses/'+scheduleId+'/'+Date.now()+'-'+safeName;
   const {error}=await tahaClient.storage.from('taha-student-documents').upload(path,file,{contentType:file.type||'audio/webm',upsert:false});
   if(error)throw error;
   return {lesson_audio_path:path,lesson_audio_type:file.type||'audio/webm',lesson_audio_name:file.name||safeName,lesson_audio_size:file.size};
  };
  bindScheduleAudioForm(createForm);
  tracker.querySelectorAll('.student-timetable-edit').forEach(bindScheduleAudioForm);
  tracker.querySelector('[data-taha-open-meet]')?.addEventListener('click',()=>{const meet=window.open('https://meet.new','_blank','noopener,noreferrer');if(!meet)window.location.href='https://meet.new';});
  createForm?.addEventListener('submit',async ev=>{
   ev.preventDefault();const fd=new FormData(createForm),button=createForm.querySelector('button[type="submit"]'),status=createForm.querySelector('[data-schedule-form-status]'),start=String(fd.get('start_at')||''),end=String(fd.get('end_at')||''),mins=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
   if(!start||!end||((mins(end)-mins(start)+1440)%1440)!==60){status.textContent='Chaque cours doit durer exactement une heure.';return}
   button.disabled=true;status.textContent='Enregistrement du cours et synchronisation audio…';
   const recurring=fd.get('is_recurring')==='on',title=String(fd.get('title')||'').trim(),subject=String(fd.get('surah_name')||'').trim()||null,day=String(fd.get('lesson_day')||''),reminder=Number(fd.get('reminder_minutes')||15),date=fd.get('class_date')||null,meetingUrl=String(fd.get('meeting_url')||'').trim();if(!recurring&&!date){status.textContent='Choisissez la date du cours ponctuel.';button.disabled=false;return}if(meetingUrl&&!tahaValidCallInviteUrl(meetingUrl)){status.textContent='Le lien du cours est invalide.';button.disabled=false;return}
   const scheduleId=crypto.randomUUID();let uploadedScheduleAudio=null;
   const personal={id:scheduleId,student_id:studentId,title,lesson_day:day,class_date:date,start_at:start,end_at:end,reminder_minutes:reminder,is_recurring:recurring,recurrence_end_date:recurring?(fd.get('recurrence_end_date')||null):null,surah_name:subject,ayah_start:null,ayah_end:null,meeting_url:meetingUrl||null,notes:String(fd.get('notes')||'').trim()||null,created_by:currentTahaUser.id};
   try{
    uploadedScheduleAudio=await uploadScheduleAudio(createForm,scheduleId);
    const saved=await tahaClient.from('student_schedules').insert({...personal,...(uploadedScheduleAudio||{})}).select('id').single();if(saved.error)throw saved.error;
    // Cet horaire appartient uniquement à cet élève; aucun doublon dans le planning général.
    let reminderMessage='';try{await refreshTahaCourseReminderJobs()}catch(pushError){reminderMessage=' Le cours est sauvegardé, mais le serveur n’a pas confirmé le recalcul des notifications : '+pushError.message}
    status.textContent='Cours enregistré dans la boîte de cet élève.'+(reminderMessage||' Les notifications avant le cours sont actualisées.');await loadStudentFolder(studentId,true);await loadStudentDirectory();
   }catch(err){if(uploadedScheduleAudio?.lesson_audio_path){const cleanup=await tahaClient.storage.from('taha-student-documents').remove([uploadedScheduleAudio.lesson_audio_path]);if(cleanup.error)console.warn('Nettoyage audio de cours non associé impossible:',cleanup.error.message);}status.textContent='Erreur : '+(err.message||'enregistrement impossible');button.disabled=false}
  });
  tracker.querySelectorAll('[data-schedule-delete]').forEach(btn=>btn.addEventListener('click',async()=>{if(!confirm('Retirer ce cours de l’emploi du temps de cet élève ?'))return;btn.disabled=true;const id=btn.dataset.scheduleDelete;try{const removed=await tahaClient.from('student_schedules').delete().eq('id',id).eq('student_id',studentId).select('id');if(removed.error)throw removed.error;if(!removed.data?.length)throw new Error('Aucun cours supprimé. Vérifiez les droits administrateur.');try{await refreshTahaCourseReminderJobs()}catch(e){console.warn('Horaire retiré, recalcul des rappels non confirmé',e)}await loadStudentFolder(studentId,true);await loadStudentDirectory();alert('Cours retiré de l’emploi du temps.')}catch(err){alert('Suppression impossible : '+(err.message||'erreur inconnue'));btn.disabled=false}}));
  tracker.querySelectorAll('.student-timetable-edit').forEach(form=>form.addEventListener('submit',async ev=>{
   ev.preventDefault();const fd=new FormData(form),button=form.querySelector('button[type="submit"]'),status=form.querySelector('[data-schedule-form-status]'),start=String(fd.get('start_at')||''),end=String(fd.get('end_at')||''),minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3,5));
   if(!start||!end||((minutes(end)-minutes(start)+1440)%1440)!==60){status.textContent='Chaque cours doit durer exactement une heure.';return}
   button.disabled=true;status.textContent='Enregistrement et synchronisation audio…';
   const recurring=fd.get('is_recurring')==='on',date=fd.get('class_date')||null,meetingUrl=String(fd.get('meeting_url')||'').trim();if(!recurring&&!date){status.textContent='Choisissez la date du cours ponctuel.';button.disabled=false;return}if(meetingUrl&&!tahaValidCallInviteUrl(meetingUrl)){status.textContent='Le lien du cours est invalide.';button.disabled=false;return}const patch={title:String(fd.get('title')||'').trim(),surah_name:String(fd.get('surah_name')||'').trim()||null,lesson_day:String(fd.get('lesson_day')),class_date:date,start_at:start,end_at:end,reminder_minutes:Number(fd.get('reminder_minutes')||15),is_recurring:recurring,recurrence_end_date:recurring?(fd.get('recurrence_end_date')||null):null,meeting_url:meetingUrl||null,notes:String(fd.get('notes')||'').trim()||null};
   let uploadedScheduleAudio=null,oldScheduleAudioPath=null;
   try{
    uploadedScheduleAudio=await uploadScheduleAudio(form,form.dataset.scheduleId);
    if(uploadedScheduleAudio){oldScheduleAudioPath=(schedules.data||[]).find(row=>String(row.id)===String(form.dataset.scheduleId))?.lesson_audio_path||null;Object.assign(patch,uploadedScheduleAudio);}
    const {error}=await tahaClient.from('student_schedules').update(patch).eq('id',form.dataset.scheduleId).eq('student_id',studentId);if(error)throw error;
    if(oldScheduleAudioPath&&uploadedScheduleAudio?.lesson_audio_path){const removed=await tahaClient.storage.from('taha-student-documents').remove([oldScheduleAudioPath]);if(removed.error)console.warn('Ancien audio conservé après remplacement:',removed.error.message);}
    let reminderMessage='';try{await refreshTahaCourseReminderJobs()}catch(pushError){reminderMessage=' Le cours est sauvegardé, mais le recalcul des notifications n’a pas été confirmé : '+pushError.message}
    status.textContent='Modifications enregistrées.'+(reminderMessage||' Les notifications avant le cours sont actualisées.');await loadStudentFolder(studentId,true);await loadStudentDirectory();
   }catch(err){if(uploadedScheduleAudio?.lesson_audio_path){const cleanup=await tahaClient.storage.from('taha-student-documents').remove([uploadedScheduleAudio.lesson_audio_path]);if(cleanup.error)console.warn('Nettoyage audio de cours non associé impossible:',cleanup.error.message);}status.textContent='Erreur : '+(err.message||'enregistrement impossible');button.disabled=false}
  }));
 }
 // Shared reference between the lesson builder and the dashboard panel builder.
 let lessonSection=null;
 // Structured student box: tabs, lesson history, exercises, and recordings.
 if(folderGrid){
  const {data:lessonReceiptRows}=await tahaClient.from('student_lesson_receipts').select('lesson_id,listened_at').eq('student_id',studentId);
  const lessonRows=lessonRecords.data||[],masteryRequestRows=lessonMasteryRequests.data||[],masteryRequests=new Map(masteryRequestRows.map(r=>[String(r.lesson_id),r])),masteredLessonRows=lessonRows.filter(row=>masteryRequests.get(String(row.id))?.status==='approved'),activeLessonRows=lessonRows.filter(row=>masteryRequests.get(String(row.id))?.status!=='approved'),assignmentRows=exerciseAssignments.data||[],submissionRows=exerciseSubmissions.data||[];const lessonReceipts=new Map((lessonReceiptRows||[]).map(r=>[String(r.lesson_id),r]));
  const safeDate=v=>v?escapeTaha(String(v).slice(0,10)):'—';
  const mediaDateTime=v=>{if(!v)return 'Date non renseignée';const d=new Date(v);if(Number.isNaN(d.getTime()))return safeDate(v);return new Intl.DateTimeFormat('fr-FR',{timeZone:'Africa/Dakar',dateStyle:'short',timeStyle:'short'}).format(d)};
  const mediaRows=lessonRows.filter(x=>x.lesson_media_path||x.lesson_audio_path||x.lesson_video_path).sort((a,b)=>new Date(b.created_at||b.lesson_date||0)-new Date(a.created_at||a.lesson_date||0));
  const mediaIndexByLessonId=new Map(mediaRows.map((row,index)=>[String(row.id),index]));
  const mediaKind=x=>x.lesson_audio_path?'vocal':String(x.lesson_media_type||'').startsWith('video/')?'video':String(x.lesson_media_type||'').startsWith('image/')?'photo':String(x.lesson_media_type||'').startsWith('audio/')?'audio':'file';
  const renderMasteryControl=x=>{
   const mastery=masteryRequests.get(String(x.id));
   if(adminView){
    if(!mastery)return '<details class="taha-recitation-box"><summary>📦 Récitation de l’élève</summary><p class="lesson-listen-status">Aucune récitation envoyée pour le moment.</p></details>';
    const methodLabel=mastery.method==='voice'?'Récitation vocale':mastery.method==='video'?'Récitation vidéo':mastery.method==='text'?'Récitation écrite':'Demande de validation';
    const isApproved=mastery.status==='approved',isRetry=mastery.status==='needs_practice';
    const statusTitle=isApproved?'✓ RÉCITATION VALIDÉE':isRetry?'↻ À REPRENDRE':'📥 RÉCITATION À ÉVALUER';
    return '<details class="taha-recitation-box" '+(!isRetry?'open':'')+'><summary>'+statusTitle+' · '+methodLabel+'</summary><div class="lesson-mastery-panel"><b>'+(isApproved?'Validation du professeur':isRetry?'Correction précédente':'🔔 Nouvelle récitation reçue')+'</b>'+(mastery.response_text?'<p class="mastery-student-text">'+escapeTaha(mastery.response_text)+'</p>':'')+(mastery.audio_path?'<button type="button" class="secondary-btn" data-play-mastery-audio="'+escapeTaha(mastery.audio_path)+'">🎧 Écouter la récitation</button>':'')+(mastery.video_path?'<button type="button" class="secondary-btn" data-play-mastery-video="'+escapeTaha(mastery.video_path)+'">🎥 Regarder la récitation</button>':'')+(isApproved?'<p class="lesson-mastery-approved">✓ Leçon maîtrisée et validée.</p>':isRetry?'<p class="lesson-mastery-needs-practice">À reprendre — '+escapeTaha(mastery.review_note||'L’élève doit reprendre cette leçon.')+'</p>':'')+(isApproved?'':'<label>Retour à l’élève<textarea rows="2" maxlength="500" data-mastery-review-note placeholder="Ex. Reprends la fin du verset et travaille la prononciation.">'+escapeTaha(mastery.review_note||'')+'</textarea></label><div class="lesson-mastery-review-actions"><button type="button" class="primary-btn" data-approve-lesson-mastery="'+escapeTaha(mastery.id)+'">✓ Bon · Valider la récitation</button><button type="button" class="secondary-btn" data-reject-lesson-mastery="'+escapeTaha(mastery.id)+'">✗ Pas bon · Non validée, à reprendre</button></div>')+'</div></details>';
   }
   if(mastery?.status==='approved')return '<div class="lesson-mastery-approved">✓ Votre professeur a validé cette leçon : vous l’avez maîtrisée !</div>';
   if(mastery?.status==='pending')return '<div class="lesson-mastery-pending">📨 Votre récitation a été envoyée. Votre professeur doit encore l’écouter et la valider.</div>';
   const retry=mastery?.status==='needs_practice';
   return '<details class="taha-recitation-box" '+(retry?'open':'')+'><summary>📦 Réciter ma leçon</summary><div class="lesson-mastery-student" data-lesson-mastery="'+escapeTaha(x.id)+'">'+(retry?'<div class="lesson-mastery-needs-practice"><b>↻ Leçon à reprendre</b><p>'+escapeTaha(mastery.review_note||'Votre professeur vous demande de reprendre cette leçon.')+'</p></div>':'<p>'+(normalizeLessonFolder(x.subject)==='Sīrah du Prophète'?'1. Écoutez et lisez la leçon dans la langue choisie. 2. Enregistrez votre propre explication au micro. 3. Arrêtez puis envoyez votre vocal au professeur pour correction.':'1. Appuyez sur le micro et récitez toute la leçon. 2. Arrêtez l’enregistrement. 3. Appuyez sur « Je maîtrise » pour envoyer votre vocal au professeur. Votre progression sera actualisée après validation du professeur.')+'</p>')+'<label>'+(normalizeLessonFolder(x.subject)==='Sīrah du Prophète'?'Explication écrite':'Récitation écrite')+'<textarea rows="3" maxlength="3000" data-mastery-text placeholder="'+(normalizeLessonFolder(x.subject)==='Sīrah du Prophète'?'Expliquez avec vos propres mots ce que vous avez appris…':'Écrivez votre récitation ici…')+'"></textarea></label><div class="lesson-mastery-student-actions"><button type="button" class="secondary-btn" data-send-mastery-text="'+escapeTaha(x.id)+'">✍️ Envoyer l’écrit</button><button type="button" class="secondary-btn" data-record-mastery-voice="'+escapeTaha(x.id)+'">'+(normalizeLessonFolder(x.subject)==='Sīrah du Prophète'?'🎙️ Enregistrer mon explication':'🎙️ Commencer ma récitation au micro')+'</button><button type="button" class="mastery-bell-btn" data-submit-mastery-voice="'+escapeTaha(x.id)+'" disabled>'+(normalizeLessonFolder(x.subject)==='Sīrah du Prophète'?'📨 Envoyer mon explication au professeur':'✓ Je maîtrise — envoyer au professeur')+'</button><label class="mastery-video-upload">🎥 Choisir une vidéo depuis le téléphone<input type="file" accept="video/*" capture="user" data-mastery-video-file></label><button type="button" class="secondary-btn" data-send-mastery-video="'+escapeTaha(x.id)+'">Envoyer la vidéo</button></div><small data-mastery-status role="status">Votre professeur sera averti après l’envoi.</small></div></details>';
  };
  const renderSubjectMedia=(rows,kind)=>{
   const items=rows.map(x=>({x,index:mediaRows.indexOf(x)})).filter(({x})=>{
    const type=String(x.lesson_media_type||'');
    if(kind==='photo')return type.startsWith('image/');
    if(kind==='audio')return !!x.lesson_audio_path||type.startsWith('audio/');
    if(kind==='video')return type.startsWith('video/');
    return false;
   }).sort((a,b)=>new Date(b.x.created_at||b.x.lesson_date||0)-new Date(a.x.created_at||a.x.lesson_date||0));
   const label=kind==='photo'?'Photos':kind==='audio'?'Audios':'Vidéos';
   const empty=kind==='photo'?'photo':kind==='audio'?'audio':'vidéo';
   return '<section class="student-subject-media-group"><h6>'+label+' ('+items.length+')</h6>'+(items.length?'<div class="student-subject-media-list">'+items.map(({x,index},i)=>{
    const receipt=lessonReceipts.get(String(x.id));
    const listenControl=adminView?'<p class="lesson-listen-status '+(receipt?'lesson-listen-alert':'')+'">'+(receipt?'❗ Élève a confirmé l’écoute le '+safeDate(receipt.listened_at):'En attente de confirmation d’écoute.')+'</p>':(receipt?'<p class="lesson-listen-status">✓ Vous avez confirmé avoir écouté cette leçon.</p>':'<div class="lesson-listen-control"><button type="button" class="secondary-btn" data-confirm-lesson-listened="'+escapeTaha(x.id)+'">J’ai écouté cette leçon</button><small class="lesson-listen-feedback" role="status"></small></div>');
    const signedAudio=kind==='audio'?(linkedLessonUrls.get(String(x.id))?.audioUrl||''):'';return '<article id="student-lesson-'+escapeTaha(x.id)+'-'+kind+'" class="student-subject-media-item"><b><span class="student-item-number">'+String(i+1).padStart(2,'0')+'.</span> '+escapeTaha(x.lesson_title||label)+'</b><small>'+mediaDateTime(x.created_at||x.lesson_date)+'</small>'+(signedAudio?'<audio controls preload="metadata" playsinline style="display:block;width:100%;margin:10px 0" src="'+escapeTaha(signedAudio)+'">Votre navigateur ne prend pas en charge la lecture audio.</audio>':'')+'<div class="student-subject-media-actions"><button type="button" class="secondary-btn" data-media-kind="'+kind+'" data-open-subject-media="'+index+'">Ouvrir '+(kind==='photo'?'la photo':kind==='audio'?'l’audio':'la vidéo')+'</button>'+(adminView?'<button type="button" class="secondary-btn" data-share-lesson="'+escapeTaha(x.id)+'">↗ Partager</button><button type="button" class="secondary-btn student-media-delete" data-delete-media-kind="'+kind+'" data-delete-subject-media="'+index+'" aria-label="Supprimer ce média">⋮ Supprimer</button>':'')+'</div>'+listenControl+renderMasteryControl(x)+'</article>';
   }).join('')+'</div>':'<p class="empty-state">Aucun '+empty+' enregistré ici.</p>')+'</section>';
  };
  lessonSection=document.createElement('article');lessonSection.className='student-box-section taha-learning-status-card taha-learning-pending-card';lessonSection.style.cssText='display:block;width:100%;box-sizing:border-box;margin:18px 0;padding:18px;border:2px solid #e6b64f;border-radius:22px;background:linear-gradient(145deg,#fffaf0 0%,#ffffff 82%);box-shadow:0 8px 24px rgba(31,70,52,.07);';
  // Trois matières visibles dans la boîte élève. Les anciennes matières non classées restent en base, sans suppression.
  const subjectOrder=['Coran','Fiqh','Sīrah du Prophète'];
  const normalizeLessonFolder=value=>{
   const v=String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').trim();
   if(/coran|quran|tajwid|tajw|sourate|surah|recitation|memorisation|hourane|alhourane/.test(v))return 'Coran';
   if(/fiqh|akhdari|akhdary|purification|ablution|priere|salat|jeune|zakat/.test(v))return 'Fiqh';
   if(/sira|sirah|سيرة/.test(v))return 'Sīrah du Prophète';
   return null;
  };
  const lessonSubjects=new Map(subjectOrder.map(name=>[name,[]]));
  activeLessonRows.forEach(row=>{const subject=normalizeLessonFolder(row.subject);if(subject)lessonSubjects.get(subject).push(row);});
  const subjectFolders=subjectOrder.map(name=>[name,lessonSubjects.get(name)]);
  const lessonChronology=row=>{const value=row.lesson_date||row.created_at;const time=value?new Date(value).getTime():0;return Number.isFinite(time)?time:0;};
  subjectFolders.forEach(([,rows])=>rows.sort((a,b)=>lessonChronology(b)-lessonChronology(a)||String(b.id).localeCompare(String(a.id))));
  const linkedLessonUrls=new Map();
  await Promise.all(mediaRows.map(async row=>{
   const entry={photoUrl:'',audioUrl:'',videoUrl:''};
   try{if(row.lesson_media_path&&String(row.lesson_media_type||'').startsWith('image/')){const result=await tahaClient.storage.from('taha-student-documents').createSignedUrl(row.lesson_media_path,3600);if(result.error)throw result.error;entry.photoUrl=result.data?.signedUrl||'';}}catch(error){console.warn('Photo de leçon indisponible:',row.id,error);}
   try{if(row.lesson_audio_path){const result=await tahaClient.storage.from('taha-student-documents').createSignedUrl(row.lesson_audio_path,3600);if(result.error)throw result.error;entry.audioUrl=result.data?.signedUrl||'';}}catch(error){console.warn('Audio de leçon indisponible:',row.id,error);}
   try{if(row.lesson_video_path){const result=await tahaClient.storage.from('taha-student-documents').createSignedUrl(row.lesson_video_path,3600);if(result.error)throw result.error;entry.videoUrl=result.data?.signedUrl||'';}}catch(error){console.warn('Vidéo de leçon indisponible:',row.id,error);}
   linkedLessonUrls.set(String(row.id),entry);
  }));
  const renderLessonCard=x=>{
   const linked=linkedLessonUrls.get(String(x.id))||{};
   let readerLetterIndex=0;
   const renderQuranLetters=value=>String(value||'').trim().split(/\s+/).filter(Boolean).map((word,wordIndex)=>{
    // Keep a whole Arabic word in one text run: per-character spans break contextual joining.
    const letterCount=splitArabicLetters(word).filter(ch=>ch!==' ').length;
    const start=readerLetterIndex,end=start+letterCount-1;readerLetterIndex=end+1;
    const letterMarkup=splitArabicLetters(word).filter(letter=>letter!==' ').map((letter,letterIndex)=>'<span class="quran-live-letter" data-quran-word-letter="'+letterIndex+'" data-quran-letter="'+(start+letterIndex)+'" data-quran-letter-index="'+(start+letterIndex)+'">'+escapeTaha(letter.normalize('NFC'))+'</span>').join('');
    return '<span class="quran-live-word" data-quran-word="'+(wordIndex+1)+'" data-quran-letter-start="'+start+'" data-quran-letter-end="'+end+'">'+letterMarkup+'</span>';
   }).join(' ');
   const receipt=lessonReceipts.get(String(x.id));
   const isSirahLesson=normalizeLessonFolder(x.subject)==='Sīrah du Prophète';
   const sirahTextMarkup=(!adminView&&isSirahLesson)?(()=>{
    const raw=String(x.lesson_notes||x.teacher_notes||'');
    const lines=raw.split(/\r?\n/),sections={fr:'',en:'',wo:'',ar:''};
    const markers=[
     {key:'ar',re:/^(?:النَّصُّ الْعَرَبِيُّ|النص العربي|العَرَبِيَّة|ARABE)\s*$/i},
     {key:'fr',re:/^(?:COURS EN FRANÇAIS|LEÇON EN FRANÇAIS|LECON EN FRANCAIS|FRANÇAIS)\s*:?$/i},
     {key:'en',re:/^(?:LESSON IN ENGLISH|COURSE IN ENGLISH|ENGLISH)\s*:?$/i},
     {key:'wo',re:/^(?:JÀNG CI WOLOF|JANG CI WOLOF|WOLOF)\s*:?$/i}
    ];
    let active=null;
    lines.forEach(line=>{const marker=markers.find(item=>item.re.test(line.trim()));if(marker){active=marker.key;return;}if(active)sections[active]+=(sections[active]?'\n':'')+line;});
    Object.keys(sections).forEach(key=>sections[key]=sections[key].trim());
    if(!Object.values(sections).some(Boolean))sections.fr=raw.trim();
    const safe=(key)=>escapeTaha(sections[key]||sections.fr||raw);
    const initial=sections.fr||sections.en||sections.wo||sections.ar||raw;
    return '<section class="student-sirah-lesson-text" data-sirah-lesson-text="'+escapeTaha(x.id)+'"><label class="student-sirah-language-label">🌍 Langue de la leçon<select data-sirah-language="'+escapeTaha(x.id)+'"><option value="fr">Français</option><option value="en">English</option><option value="ar">العربية</option><option value="wo">Wolof</option></select></label><div class="student-sirah-text-content" data-sirah-content="'+escapeTaha(x.id)+'" lang="fr" dir="ltr">'+escapeTaha(initial)+'</div><div class="student-sirah-speech-actions"><button type="button" class="secondary-btn" data-sirah-speak="'+escapeTaha(x.id)+'">🔊 Écouter le texte</button><button type="button" class="secondary-btn" data-sirah-speech-stop="'+escapeTaha(x.id)+'">⏹ Arrêter</button></div><small data-sirah-speech-status="'+escapeTaha(x.id)+'" role="status">Choisissez votre langue puis écoutez la leçon. Le vocal du professeur se trouve juste après.</small><span hidden data-sirah-fr="'+safe('fr')+'" data-sirah-en="'+safe('en')+'" data-sirah-ar="'+safe('ar')+'" data-sirah-wo="'+safe('wo')+'"></span></section>';
   })():'';
   if(!adminView){
    const ref=x.quran_reference,verses=Array.isArray(ref?.selected_ayahs)?ref.selected_ayahs:[];
    const studentAudio=linked.audioUrl?'<div class="student-lesson-inline-audio"><b>🎧 Écouter le vocal du professeur en suivant le Coran</b><audio data-lesson-audio="'+escapeTaha(x.id)+'" controls preload="metadata" playsinline webkit-playsinline style="display:block;width:100%;margin:10px 0" src="'+escapeTaha(linked.audioUrl)+'"></audio><p data-lesson-audio-status="'+escapeTaha(x.id)+'" role="status" aria-live="polite">Préparation de l’audio et des repères de récitation…</p></div>':'';
    const studentVideo=linked.videoUrl?'<div class="student-lesson-inline-video"><b>🎥 Regarder la vidéo complète de la leçon</b><video data-lesson-video="'+escapeTaha(x.id)+'" controls playsinline webkit-playsinline preload="metadata" style="display:block;width:100%;max-height:440px;border-radius:12px;margin:10px 0;background:#000" src="'+escapeTaha(linked.videoUrl)+'">Votre navigateur ne prend pas en charge la vidéo.</video><p data-lesson-video-status="'+escapeTaha(x.id)+'" role="status" aria-live="polite">Vidéo prête à être lue.</p></div>':'';
    const studentQuran=verses.length?'<section class="student-quran-reciter-lesson student-quran-reciter-card-reader"><b>📖 Votre leçon du Coran · '+escapeTaha(x.quran_reference_label||ref.surah_name||'Mushaf')+' · '+escapeTaha(ref.reciter_style_label||'Murattal')+'</b><div class="quran-lesson-ayah-text" id="quran-reader-'+escapeTaha(x.id)+'" lang="ar" dir="rtl">'+verses.map((item,index)=>'<span class="quran-lesson-verse" data-quran-verse="'+index+'" data-quran-surah="'+Number(item.surah_number||ref.surah_number||0)+'" data-quran-ayah="'+Number(item.ayah_number||0)+'">'+renderQuranLetters(item.text||'')+' <small>﴿'+Number(item.ayah_number||0)+'﴾</small></span>').join(' ')+'</div>'+((ref.reciter_code||ref.reciter_folder)?'<button type="button" class="primary-btn" data-play-quran-reciter-lesson="'+escapeTaha(x.id)+'">▶ Écouter '+escapeTaha(ref.reciter_name||'Mahmoud Khalil Al-Hussary')+'</button>':'')+'</section>':'';
    return '<article class="student-box-record student-quran-reciter-card" id="student-lesson-'+escapeTaha(x.id)+'"><b>'+escapeTaha(x.lesson_title||'Leçon sans titre')+'</b><small>'+mediaDateTime(x.created_at||x.lesson_date)+'</small>'+studentQuran+sirahTextMarkup+studentAudio+studentVideo+renderMasteryControl(x)+'</article>';
   }
   const photoMarkup=linked.photoUrl?'<img class="student-lesson-inline-photo" style="display:block;width:100%;max-width:100%;max-height:420px;object-fit:contain;border-radius:12px;margin:10px 0;background:#f4f4f4" src="'+escapeTaha(linked.photoUrl)+'" alt="Photo de la leçon '+escapeTaha(x.lesson_title||'')+'" loading="lazy">':'';
   const audioMarkup=linked.audioUrl?'<div class="student-lesson-inline-audio" style="display:block;width:100%;margin:10px 0"><b>🎧 Écouter la leçon en suivant les lettres</b><audio data-lesson-audio="'+escapeTaha(x.id)+'" controls preload="auto" playsinline webkit-playsinline style="display:block;width:100%;margin-top:8px" src="'+escapeTaha(linked.audioUrl)+'">Votre navigateur ne prend pas en charge la lecture audio.</audio><p data-lesson-audio-status="'+escapeTaha(x.id)+'" role="status" aria-live="polite">Préparation de l’audio…</p><button type="button" class="secondary-btn" data-finish-quran-lesson="'+escapeTaha(x.id)+'">⏹ Terminer la leçon et fermer la page</button><small>Les lettres d’un verset se colorent seulement lorsque l’enregistrement atteint la fin de ce verset et que ses repères de récitation ont été enregistrés. Sans repères fiables, aucune coloration automatique n’est affichée.</small></div>':'';
   const videoMarkup=linked.videoUrl?'<div class="student-lesson-inline-video" style="display:block;width:100%;margin:12px 0"><b>🎥 Regarder la vidéo complète de la leçon</b><video data-lesson-video="'+escapeTaha(x.id)+'" controls playsinline webkit-playsinline preload="metadata" style="display:block;width:100%;max-height:440px;border-radius:12px;margin-top:8px;background:#000" src="'+escapeTaha(linked.videoUrl)+'">Votre navigateur ne prend pas en charge la vidéo.</video><p data-lesson-video-status="'+escapeTaha(x.id)+'" role="status" aria-live="polite">Préparation de la vidéo…</p></div>':'';
   const listenMarkup=!adminView?(receipt?'<p class="lesson-listen-status">✓ Écoute confirmée le '+safeDate(receipt.listened_at)+'.</p>':'<div class="lesson-listen-control"><button type="button" class="secondary-btn" data-confirm-lesson-listened="'+escapeTaha(x.id)+'" '+(linked.audioUrl?'disabled':'')+'>'+(linked.audioUrl?'Écoutez le vocal jusqu’au bout':'J’ai étudié cette leçon')+'</button><small class="lesson-listen-feedback" role="status">'+(linked.audioUrl?'La confirmation sera activée à la fin de l’audio.':'Confirmez après avoir étudié la leçon.')+'</small></div>'):'';
   return '<div class="student-box-record" id="student-lesson-'+escapeTaha(x.id)+'" data-lesson-record="'+escapeTaha(x.id)+'"><b>'+escapeTaha(x.lesson_title||'Leçon sans titre')+'</b><small>'+mediaDateTime(x.created_at||x.lesson_date)+' · '+escapeTaha(x.subject||'Autres matières')+'</small>'+(x.quran_reference_label?'<div class="quran-lesson-reference">📖 '+escapeTaha(x.quran_reference_label)+'</div>':'')+(x.quran_reference?.selected_ayahs?.length?'<div class="quran-student-reader-actions"><button type="button" class="primary-btn" data-open-quran-lesson="'+escapeTaha(x.id)+'">📖 Ouvrir le Coran · page '+escapeTaha(x.quran_reference.selected_ayahs[0]?.page||x.quran_reference.page_number||'de la leçon')+'</button>'+(linked.audioUrl?'<button type="button" class="secondary-btn" data-play-quran-lesson="'+escapeTaha(x.id)+'">▶ Écouter et suivre la lecture</button>':'')+((x.quran_reference?.reciter_code||x.quran_reference?.reciter_folder)?'<button type="button" class="primary-btn" data-play-quran-reciter-lesson="'+escapeTaha(x.id)+'">🎧 Écouter '+escapeTaha(x.quran_reference?.reciter_name||'le réciteur choisi')+'</button>':'')+'<button type="button" class="secondary-btn" data-student-quran-follow="'+escapeTaha(x.id)+'">🎙️ '+(adminView?'Suivre la récitation au micro, verset par verset':'Suivre ma récitation, verset par verset')+'</button>' + (!adminView?'<button type="button" class="primary-btn" data-student-quran-record="'+escapeTaha(x.id)+'">🎤 Enregistrer ma récitation</button>':'') + '<small data-student-quran-status="'+escapeTaha(x.id)+'" role="status">Autorisez le microphone pour suivre votre récitation verset par verset.</small>'+'</div><div class="quran-lesson-ayah-text" id="quran-reader-'+escapeTaha(x.id)+'" lang="ar" dir="rtl">'+(x.quran_reference.preamble_heard?'<div class="quran-lesson-preamble-spoken">✓ أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ <small>Formule d’ouverture repérée dans le vocal</small></div>':'')+x.quran_reference.selected_ayahs.map((item,index)=>'<span class="quran-lesson-verse" data-quran-verse="'+index+'" data-quran-surah="'+Number(item.surah_number||ref.surah_number||0)+'" data-quran-ayah="'+Number(item.ayah_number||0)+'">'+renderQuranLetters(item.text||'')+' <small>﴿'+Number(item.ayah_number||0)+'﴾</small></span>').join(' ')+'</div>':'')+sirahTextMarkup+'<p>'+(!isSirahLesson?escapeTaha(x.lesson_notes||x.teacher_notes||''):'')+'</p>'+(photoMarkup||audioMarkup||videoMarkup?'<div class="student-lesson-linked-media"><b>Supports de cette même leçon</b>'+photoMarkup+audioMarkup+videoMarkup+'</div>':'')+listenMarkup+(!adminView?'<div class="student-lesson-mastery-actions"><button type="button" class="secondary-btn student-lesson-recitation-shortcut" data-open-lesson-recitation="'+escapeTaha(x.id)+'">🎙️ Micro · Réciter cette leçon</button><button type="button" class="primary-btn student-lesson-mastery-bell" data-open-lesson-recitation="'+escapeTaha(x.id)+'">🔔 Je maîtrise · envoyer au professeur</button></div>':'')+(adminView?'<div class="student-box-record-actions"><button type="button" class="secondary-btn" data-share-lesson="'+escapeTaha(x.id)+'">↗ Partager avec mes élèves</button></div>':'')+'<div class="student-box-progress"><span>Progression</span><b>'+Math.max(0,Math.min(100,Number(x.progress_percent)||0))+'%</b><i><em style="width:'+Math.max(0,Math.min(100,Number(x.progress_percent)||0))+'%"></em></i></div><small>Présence : '+escapeTaha(x.attendance_status||'Non renseignée')+'</small></div>';
  };
  lessonSection.innerHTML='<section class="student-mastery-library"><div class="student-mastery-library-heading"><span class="eyebrow">APPRENTISSAGE GUIDÉ</span><h4>📚 Leçons à apprendre</h4><p>Ouvrez une leçon avec « Lire » : la page du Coran, la photo, la vidéo et le vocal associés sont regroupés. Écoutez le professeur en suivant les lettres, puis récitez au micro et envoyez votre demande avec la cloche.</p><b>'+activeLessonRows.length+' leçon(s) à apprendre</b></div>'+(activeLessonRows.length?'<div class="student-mastery-library-list">'+activeLessonRows.map((row,index)=>'<details class="student-mastery-library-item" data-mastery-library-item="'+escapeTaha(row.id)+'"><summary><span class="student-item-number">'+String(index+1).padStart(2,'0')+'.</span><b>'+escapeTaha(row.lesson_title||'Leçon sans titre')+'</b><small>'+escapeTaha(row.subject||'Autres matières')+' · '+mediaDateTime(row.created_at||row.lesson_date)+'</small><span class="student-mastery-read-label">▶ Lire</span></summary>'+renderLessonCard(row)+'</details>').join('')+'</div>':'<p class="empty-state">Aucune leçon à maîtriser pour le moment. Votre professeur ajoutera ici les leçons à apprendre.</p>')+'<div class="student-mastery-subjects"><h4>Leçons classées par matière</h4>'+(subjectFolders.length?'<div class="student-subject-folders">'+subjectFolders.map(([subject,rows])=>{const readMarker=subjectReadMap.get(subject);const unreadCount=rows.filter(row=>new Date(row.created_at||row.lesson_date||0).getTime()>new Date(readMarker?.read_at||0).getTime()).length;return '<details class="student-subject-folder" data-subject-folder="'+escapeTaha(subject)+'"><summary class="student-subject-folder-summary"><div class="student-subject-folder-title"><h5>'+escapeTaha(subject)+'</h5><span>'+rows.length+' leçon(s)</span></div><div class="student-subject-folder-actions">'+(!adminView&&unreadCount?'<span class="subject-unread-badge">● '+unreadCount+' nouveau(x)</span>':'')+(adminView?'<button type="button" class="secondary-btn" data-share-subject="'+escapeTaha(subject)+'">↗ Partager cette matière</button><button type="button" class="secondary-btn" data-add-subject-lesson="'+escapeTaha(subject)+'">'+(subject==='Sīrah du Prophète'?'📚 Préparer les leçons de Sīrah':'＋ Ajouter une leçon')+'</button>':'')+'</div></summary>'+(adminView?'<div class="student-subject-recorder"><label>Titre du vocal / vidéo<input type="text" maxlength="160" data-subject-record-title placeholder="Ex. Lecture et explication"></label><div class="student-subject-recorder-actions"><button type="button" class="secondary-btn" data-subject-record-video="user">🤳 Vidéo selfie · caméra avant</button><button type="button" class="secondary-btn" data-subject-record-video="environment">📷 Vidéo tableau · caméra arrière</button><label class="secondary-btn subject-video-upload-label">⬆️ Choisir une vidéo à envoyer<input type="file" accept="video/*" data-subject-video-upload hidden></label><div class="student-subject-audio-pair" style="display:grid;gap:10px;width:100%;padding:12px;border:1px solid #d7e4dc;border-radius:12px;margin:10px 0"><b>🎧 Audio de la leçon · photo facultative</b><label class="secondary-btn subject-photo-upload-label">📷 Associer une photo (facultatif)<input type="file" accept="image/*" data-subject-photo-upload></label><button type="button" class="secondary-btn" data-subject-record-audio>🎙️ Appuyer pour enregistrer le vocal</button><label class="secondary-btn subject-audio-upload-label">⬆️ Importer un audio depuis le téléphone<input type="file" accept="audio/*" data-subject-audio-upload hidden></label><small data-subject-pair-status>Enregistrez ou importez un audio. Vous pouvez associer une photo, mais ce n’est pas obligatoire.</small><img data-subject-pair-preview alt="Aperçu de la photo associée à l’audio" hidden style="display:none;max-width:100%;max-height:180px;object-fit:contain;border-radius:10px"></div><label class="secondary-btn subject-file-upload-label">📁 Mes fichiers · PDF / document<input type="file" accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" data-subject-file-upload hidden></label><button type="button" class="secondary-btn" data-subject-stop-recording disabled>⏹ Arrêter et enregistrer</button></div><video data-subject-live-preview playsinline autoplay muted hidden style="display:none;width:100%;max-height:360px;object-fit:contain;background:#000;border-radius:10px;margin-top:10px"></video><small data-subject-recorder-status role="status">La caméra arrière s’affichera ici en direct. La vidéo enregistrée pourra ensuite être relue dans cette matière.</small></div>':'')+(rows.length?'<section class="student-subject-media-group"><h6>Leçons et supports associés ('+rows.length+')</h6><div class="student-box-record-list">'+rows.map((x,i)=>'<details class="student-item-numbered student-lesson-detail" data-lesson-detail="'+escapeTaha(x.id)+'"><summary class="student-lesson-detail-summary"><span class="student-item-number">'+String(i+1).padStart(2,'0')+'.</span><b>'+escapeTaha(x.lesson_title||'Leçon sans titre')+'</b><small>'+mediaDateTime(x.created_at||x.lesson_date)+'</small><span aria-hidden="true">＋</span></summary>'+renderLessonCard(x)+'</details>').join('')+'</div></section>':'<section class="student-subject-media-group"><h6>Leçons et supports associés (0)</h6><p class="empty-state">Aucune leçon enregistrée ici.</p></section>')+'<details class="student-subject-recitation-folder" data-subject-recitation="'+escapeTaha(subject)+'"><summary>🎙️ Récitations · '+rows.length+' leçon(s) <span>Ouvrir la boîte de récitation</span></summary>'+(rows.length?'<div class="student-subject-recitation-list">'+rows.map((row,index)=>'<details class="student-subject-recitation-item" data-subject-recitation-lesson="'+escapeTaha(row.id)+'"><summary><b>'+String(index+1).padStart(2,'0')+'. '+escapeTaha(row.lesson_title||'Leçon sans titre')+'</b><small>'+mediaDateTime(row.created_at||row.lesson_date)+'</small></summary>'+renderMasteryControl(row)+'</details>').join('')+'</div>':'<p class="empty-state">Aucune leçon disponible pour la récitation dans cette matière.</p>')+'</details>'+'<div class="student-subject-media-library">'+
'<details class="student-subject-media-folder"><summary>📷 Photos</summary>'+renderSubjectMedia(rows,'photo')+'</details>'+
'<details class="student-subject-media-folder"><summary>🎧 Audios</summary>'+renderSubjectMedia(rows,'audio')+'</details>'+
'<details class="student-subject-media-folder"><summary>🎥 Vidéos</summary>'+renderSubjectMedia(rows,'video')+'</details>'+
'</div></details>';}).join('')+'</div>':'<p class="empty-state">Aucune leçon détaillée enregistrée.</p>')+'</div></section>';
  if(!adminView){
   lessonSection.querySelectorAll('[data-sirah-language]').forEach(select=>{
    const panel=select.closest('[data-sirah-lesson-text]'),content=panel?.querySelector('[data-sirah-content]'),data=panel?.querySelector('[data-sirah-fr]');
    const values={fr:data?.dataset.sirahFr||'',en:data?.dataset.sirahEn||'',ar:data?.dataset.sirahAr||'',wo:data?.dataset.sirahWo||''};
    const render=()=>{const lang=select.value||'fr',text=values[lang]||values.fr||values.en||values.wo||values.ar||'';if(content){content.textContent=text;content.lang=lang;content.dir=lang==='ar'?'rtl':'ltr';content.style.textAlign=lang==='ar'?'right':'left';}const speak=panel?.querySelector('[data-sirah-speak]');if(speak)speak.textContent=lang==='ar'?'🔊 اِسْتَمِعْ إِلَى الدَّرْسِ':lang==='en'?'🔊 Listen to the lesson':lang==='wo'?'🔊 Déglu njàng mi':'🔊 Écouter le texte';};
    select.addEventListener('change',()=>{try{speechSynthesis.cancel();}catch(_){}render();});render();
    panel?.querySelector('[data-sirah-speak]')?.addEventListener('click',()=>{const text=values[select.value]||values.fr||'';const status=panel.querySelector('[data-sirah-speech-status]');if(!text){if(status)status.textContent='Le texte dans cette langue n’est pas disponible pour cette leçon.';return;}if(!('speechSynthesis'in window)){if(status)status.textContent='La lecture vocale n’est pas prise en charge par ce navigateur.';return;}speechSynthesis.cancel();if(select.value==='wo'){const wolofVoice=speechSynthesis.getVoices().find(voice=>String(voice.lang||'').toLowerCase().startsWith('wo'));if(!wolofVoice){if(status)status.textContent='Aucune voix Wolof n’est disponible sur cet appareil. Écoutez le vocal Wolof enregistré par le professeur.';return;}}const utterance=new SpeechSynthesisUtterance(text);utterance.lang=select.value==='fr'?'fr-FR':select.value==='en'?'en-US':select.value==='ar'?'ar-SA':'wo-SN';if(select.value==='wo')utterance.voice=speechSynthesis.getVoices().find(voice=>String(voice.lang||'').toLowerCase().startsWith('wo'))||null;utterance.onend=()=>{if(status)status.textContent='Lecture terminée.';};utterance.onerror=()=>{if(status)status.textContent='Lecture vocale indisponible sur cet appareil.';};speechSynthesis.speak(utterance);if(status)status.textContent='Lecture en cours…';});
    panel?.querySelector('[data-sirah-speech-stop]')?.addEventListener('click',()=>{try{speechSynthesis.cancel();}catch(_){}const status=panel?.querySelector('[data-sirah-speech-status]');if(status)status.textContent='Lecture arrêtée.';});
   });
   const studentBoxStyle=document.createElement('style');
   studentBoxStyle.textContent='.student-mastery-subjects>h4,.student-subject-recitation-folder,.student-subject-media-library{display:none!important}.student-mastery-library{display:block;margin:0 0 18px;padding:16px;border:1px solid #d9e8dc;border-radius:18px;background:#fff;box-shadow:0 8px 24px rgba(20,70,45,.06)}.student-mastery-library-heading{display:grid;gap:6px;margin-bottom:12px}.student-mastery-library-heading h4{margin:4px 0;color:#075b3b;font-size:20px}.student-mastery-library-heading p{margin:0;color:#52675a;font-size:13px;line-height:1.6}.student-mastery-library-list{display:grid;gap:9px}.student-mastery-library-item{border:1px solid #dce8dd;border-radius:13px;background:#fbfdf9;overflow:hidden}.student-mastery-library-item>summary{display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:12px;cursor:pointer;list-style:none}.student-mastery-library-item>summary::-webkit-details-marker{display:none}.student-mastery-library-item>summary b{flex:1 1 180px;color:#173f2c}.student-mastery-library-item>summary small{color:#63756a}.student-mastery-read-label{padding:6px 10px;border-radius:9px;background:#e8f3e9;color:#075b3b;font-weight:800;font-size:12px}.student-mastery-library-item[open]>summary{background:#edf6ee}.student-mastery-library-item .student-box-record{padding:12px}.student-mastery-library audio{display:block;width:100%;max-width:100%;margin:10px 0}.student-subject-folder{display:block;margin:12px 0;border:1px solid #d6e5db;border-radius:14px;background:#fff;overflow:hidden}.student-subject-folder>summary{padding:16px;cursor:pointer;list-style:none}.student-subject-folder>summary::-webkit-details-marker{display:none}.student-subject-folder[open]>summary{background:#edf7f0}.student-subject-folder-title h5{font-size:18px;margin:0 0 4px}.student-subject-folder-title span{font-size:13px}.student-subject-folder-actions{display:none!important}.student-subject-media-group{padding:10px 12px}.student-subject-media-group h6{font-size:15px}.student-lesson-detail{margin:8px 0}.student-lesson-detail-summary{display:flex;flex-wrap:wrap;gap:7px;align-items:center;padding:12px}.student-audio-only-lesson{padding:12px;border-radius:12px;background:#f7faf8}.student-audio-only-lesson>small{display:block;margin:5px 0 10px}.student-audio-only-lesson textarea,.student-audio-only-lesson input[type=text],.student-audio-only-lesson input[type=file],.student-audio-only-lesson video{display:none!important}.student-audio-only-lesson .lesson-mastery-student-actions{display:grid;gap:9px}.student-audio-only-lesson button{width:100%;min-height:44px}.student-subject-folder[data-subject-folder="Laayanté biir"]{display:none!important}';
   lessonSection.prepend(studentBoxStyle);
  }
  /* Ouvrir automatiquement la matière Sīrah lorsqu'elle contient des leçons publiées. Les élèves ne voient que les lignes réellement enregistrées dans student_lesson_records. */
  const sirahFolder=lessonSection.querySelector('.student-subject-folder[data-subject-folder="Sīrah du Prophète"]');
  if(sirahFolder&&lessonSubjects.get('Sīrah du Prophète')?.length){sirahFolder.open=true;sirahFolder.classList.add('taha-sirah-has-published-lessons');}
  const bindLessonMediaFollow=(media,lessonId)=>{
   const reader=lessonSection.querySelector('#quran-reader-'+CSS.escape(lessonId)),status=lessonSection.querySelector('[data-lesson-'+(media.tagName==='VIDEO'?'video':'audio')+'-status="'+CSS.escape(lessonId)+'"]');
   const lesson=lessonRows.find(row=>String(row.id)===String(lessonId));
   const rawWordTimeline=lesson?.quran_reference?.word_timeline;
   const wordTimeline=Array.isArray(rawWordTimeline)?rawWordTimeline:[];
   const wordTimes=new Map(wordTimeline.map(item=>[Number(item.ayah)+':'+Number(item.word),{start:Number(item.start_ms),end:Number(item.end_ms)}]));
   const rawLetterTimeline=lesson?.quran_reference?.letter_timeline;
   const letterTimeline=Array.isArray(rawLetterTimeline)?rawLetterTimeline:[];
   const letterTimes=new Map(letterTimeline.map(item=>[Number(item.index),Number(item.at_ms)]));
   const hasReliableLetterTimeline=letterTimeline.length>0&&letterTimeline.every(item=>Number.isInteger(Number(item.index))&&Number.isFinite(Number(item.at_ms))&&Number(item.at_ms)>=0);
   const hasReliableWordTimeline=wordTimeline.length>0&&wordTimeline.every(item=>Number.isFinite(Number(item.start_ms))&&Number.isFinite(Number(item.end_ms))&&Number(item.end_ms)>Number(item.start_ms));
   // Si le minutage disponible est par mots (récitations du catalogue), répartir
   // chaque mot sur ses lettres pour conserver un suivi lettre par lettre à l'écoute.
   if(!hasReliableLetterTimeline&&hasReliableWordTimeline&&reader){
    reader.querySelectorAll('[data-quran-verse]').forEach(verse=>{
     const ayah=Number(verse.dataset.quranAyah);
     verse.querySelectorAll('[data-quran-word]').forEach(word=>{
      const timing=wordTimes.get(ayah+':'+Number(word.dataset.quranWord));
      if(!timing)return;
      const start=Number(word.dataset.quranLetterStart),end=Number(word.dataset.quranLetterEnd),count=Math.max(0,end-start+1);
      for(let index=0;index<count;index++){
       const at=timing.start+(timing.end-timing.start)*(index+1)/Math.max(1,count);
       if(!letterTimes.has(start+index))letterTimes.set(start+index,at);
      }
     });
    });
   }
   const hasEstimatedLetterTimeline=!hasReliableLetterTimeline&&hasReliableWordTimeline&&letterTimes.size>0;
   const hasLetterPlaybackTimeline=letterTimes.size>0;
   const hasReliableTimeline=hasLetterPlaybackTimeline||hasReliableWordTimeline;
   const syncVerses=()=>{
    if(!reader)return;
    const verses=[...reader.querySelectorAll('[data-quran-verse]')],elapsed=Math.max(0,Number(media.currentTime)||0)*1000;
    verses.forEach(verse=>{
     const ayah=Number(verse.dataset.quranAyah),words=[...verse.querySelectorAll('[data-quran-word]')];
     let anySpoken=false,allSpoken=words.length>0;
     words.forEach(word=>{
      let spoken=false,current=false;
      if(hasLetterPlaybackTimeline){
       const start=Number(word.dataset.quranLetterStart),end=Number(word.dataset.quranLetterEnd);
       const times=Array.from({length:Math.max(0,end-start+1)},(_,offset)=>letterTimes.get(start+offset));
       const complete=times.length>0&&times.every(Number.isFinite);
       const firstAt=complete?Math.min(...times):NaN,lastAt=complete?Math.max(...times):NaN;
       spoken=complete&&elapsed>=lastAt;
       current=complete&&elapsed>=firstAt&&elapsed<lastAt;
      }else{
       const timing=wordTimes.get(ayah+':'+Number(word.dataset.quranWord));
       spoken=!!(hasReliableWordTimeline&&timing&&elapsed>=timing.end);
       current=!!(hasReliableWordTimeline&&timing&&elapsed>=timing.start&&elapsed<timing.end);
      }
      word.classList.toggle('quran-lesson-word-spoken',spoken);
      word.classList.toggle('quran-lesson-word-current',current);
      word.style.color=spoken?'#087443':current?'#8a4b00':'';
      word.style.backgroundColor=spoken?'rgba(30,166,102,.13)':current?'#ffe08a':'';
      word.style.borderRadius=spoken||current?'5px':'';
      word.style.fontWeight=spoken||current?'800':'';
      anySpoken=anySpoken||spoken||current;allSpoken=allSpoken&&spoken;
     });
     verse.classList.toggle('quran-lesson-verse-spoken',hasReliableTimeline&&allSpoken);
     if(hasReliableTimeline&&media.paused===false&&anySpoken)verse.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});
    });
   };
   media.addEventListener('loadedmetadata',()=>{if(status)status.textContent=hasReliableLetterTimeline?'Repères lettre par lettre du professeur chargés. Chaque lettre suivra l’audio.':hasEstimatedLetterTimeline?'Minutage des mots disponible : les lettres sont réparties progressivement à l’intérieur de chaque mot.':'Audio chargé, mais aucun repère de récitation n’est enregistré : le coloriage automatique est indisponible.';syncVerses();});
   media.addEventListener('canplay',()=>{if(status)status.textContent=hasReliableTimeline?'Prêt : les lettres se coloreront progressivement pendant l’audio.':'Prêt à écouter. Aucun repère de synchronisation n’est disponible pour cette leçon.';});
   media.addEventListener('error',()=>{const code=media.error?.code;const message=code===2?'problème réseau':code===3?'fichier audio/vidéo illisible':code===4?'format ou adresse du média non pris en charge':'erreur de chargement';if(status)status.textContent='Impossible de lire ce média : '+message+'. Réessayez avec une connexion stable ou demandez au professeur de renvoyer le fichier.';console.error('TAHA media error',lessonId,code,media.currentSrc);});
   media.addEventListener('timeupdate',syncVerses);media.addEventListener('seeked',syncVerses);media.addEventListener('play',()=>{if(reader){reader.classList.add('quran-audio-following');reader.scrollIntoView({behavior:'smooth',block:'center'});}if(status)status.textContent=hasReliableLetterTimeline?'Lecture en cours · coloration lettre par lettre selon la récitation enregistrée.':hasEstimatedLetterTimeline?'Lecture en cours · coloration lettre par lettre estimée à partir des minutages des mots.':'Lecture en cours · aucun repère de synchronisation disponible.';syncVerses();});media.addEventListener('pause',()=>{if(reader)reader.classList.remove('quran-audio-following');syncVerses();});
   media.addEventListener('ended',()=>{syncVerses();if(reader)reader.classList.remove('quran-audio-following');
    if(media.tagName==='AUDIO'){const button=lessonSection.querySelector('[data-confirm-lesson-listened="'+CSS.escape(lessonId)+'"]');if(button){button.disabled=false;button.textContent='J’ai écouté entièrement cette leçon';}const feedback=button?.parentElement?.querySelector('.lesson-listen-feedback');if(feedback)feedback.textContent='Audio terminé. Vous pouvez confirmer votre écoute.';}
   });
  };
  lessonSection.querySelectorAll('audio[data-lesson-audio]').forEach(media=>bindLessonMediaFollow(media,media.dataset.lessonAudio));
  lessonSection.querySelectorAll('video[data-lesson-video]').forEach(media=>bindLessonMediaFollow(media,media.dataset.lessonVideo));
  lessonSection.querySelectorAll('[data-finish-quran-lesson]').forEach(button=>button.addEventListener('click',()=>{const id=button.dataset.finishQuranLesson,audio=lessonSection.querySelector('audio[data-lesson-audio="'+CSS.escape(id)+'"]'),reader=lessonSection.querySelector('#quran-reader-'+CSS.escape(id));if(audio){audio.pause();try{audio.currentTime=0;}catch{}}if(reader){reader.classList.remove('quran-audio-following','quran-reader-focused');reader.querySelectorAll('[data-quran-letter]').forEach(letter=>letter.classList.remove('quran-lesson-letter-spoken'));}const detail=button.closest('details[data-lesson-detail],details[data-mastery-library-item]');if(detail)detail.open=false;button.textContent='✓ Leçon terminée';}));
  lessonSection.querySelectorAll('[data-open-lesson-recitation]').forEach(button=>button.addEventListener('click',()=>{const target=recitationSection?.querySelector('[data-lesson-mastery="'+CSS.escape(button.dataset.openLessonRecitation)+'"]');if(target){target.scrollIntoView({behavior:'smooth',block:'center'});const details=target.closest('details');if(details)details.open=true;}else{recitationSection?.scrollIntoView({behavior:'smooth',block:'center'});}}));
  lessonSection.querySelectorAll('[data-student-quran-follow]').forEach(button=>{
   let recognition=null;
   button.addEventListener('click',()=>{
    const id=button.dataset.studentQuranFollow,reader=lessonSection.querySelector('#quran-reader-'+CSS.escape(id)),status=lessonSection.querySelector('[data-student-quran-status="'+CSS.escape(id)+'"]'),Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(button.dataset.listening==='yes'){try{recognition?.stop();}catch{}button.dataset.listening='';button.textContent='🎙️ Suivre ma récitation, verset par verset';return;}
    if(!Speech){if(status)status.textContent='Reconnaissance arabe indisponible dans ce navigateur. Essayez Chrome à jour.';return;}
    if(!reader){if(status)status.textContent='Le texte du Coran de cette leçon est introuvable.';return;}
    const letters=[...reader.querySelectorAll('[data-quran-letter]')];if(!letters.length){if(status)status.textContent='Aucune lettre à suivre dans cette page.';return;}
    letters.forEach(el=>el.classList.remove('quran-lesson-letter-spoken'));let cursor=0,provisional=[];
     const expected=letters.map(el=>(normalizeArabicSpeechToken(el.textContent)||'')[0]||'');
     const mapSpoken=(text,commit)=>{
      const spoken=normalizeArabicSpeechUnits(text),foundIndexes=findExactArabicLetterRun(expected,spoken,cursor,8);
      provisional.forEach(index=>{if(!foundIndexes.includes(index))letters[index]?.classList.remove('quran-lesson-letter-spoken')});
      if(commit&&foundIndexes.length){cursor=foundIndexes[foundIndexes.length-1]+1;provisional=[];reader.querySelectorAll('[data-quran-verse]').forEach(verse=>{const verseLetters=[...verse.querySelectorAll('[data-quran-letter]')];const allIndexes=verseLetters.map(letter=>letters.indexOf(letter));verse.classList.toggle('quran-lesson-verse-spoken',allIndexes.length>0&&allIndexes.every(index=>index>=0&&index<cursor));});}
      else{provisional=foundIndexes;foundIndexes.forEach(index=>letters[index]?.classList.add('quran-lesson-letter-spoken'));}
      if(status)status.textContent='Suivi en direct : '+cursor+' lettre(s) confirmée(s)'+(provisional.length?' · '+provisional.length+' en cours de reconnaissance':'')+'.';
     };
     try{
     recognition=new Speech();recognition.lang='ar-SA';recognition.continuous=true;recognition.interimResults=true;recognition.maxAlternatives=1;
     recognition.onresult=event=>{let interim='';for(let i=event.resultIndex;i<event.results.length;i++){const result=event.results[i],spokenText=result[0]?.transcript||'';if(!spokenText)continue;if(result.isFinal)mapSpoken(spokenText,true);else interim+=' '+spokenText;}if(interim.trim())mapSpoken(interim,false);};
     recognition.onerror=event=>{if(status)status.textContent='Micro / reconnaissance : '+(event.error==='not-allowed'?'autorisez le micro.':event.error||'erreur');button.dataset.listening='';button.textContent='🎙️ Suivre ma récitation, verset par verset';};
     recognition.onend=()=>{button.dataset.listening='';button.textContent='🎙️ Suivre ma récitation, verset par verset';};
     recognition.start();button.dataset.listening='yes';button.textContent='⏹ Arrêter le suivi';if(status)status.textContent='Écoute en arabe activée. Récitez la page à voix claire.';
    }catch(error){if(status)status.textContent='Impossible de démarrer le micro : '+(error.message||'réessayez.');}
   });
  });
  lessonSection.querySelectorAll('[data-student-quran-record]').forEach(button=>button.addEventListener('click',()=>{
   const id=button.dataset.studentQuranRecord,panel=lessonSection.querySelector('[data-lesson-mastery="'+CSS.escape(id)+'"]'),record=panel?.querySelector('[data-record-mastery-voice]');
   if(panel){panel.closest('details')?.setAttribute('open','');panel.scrollIntoView({behavior:'smooth',block:'center'});record?.click();}
   else{const status=lessonSection.querySelector('[data-student-quran-status="'+CSS.escape(id)+'"]');if(status)status.textContent='Ouvrez « Réciter ma leçon » pour enregistrer votre vocal.';}
  }));
  lessonSection.querySelectorAll('[data-open-quran-lesson]').forEach(button=>button.addEventListener('click',()=>{const card=button.closest('details[data-lesson-detail]');if(card)card.open=true;const reader=lessonSection.querySelector('#quran-reader-'+CSS.escape(button.dataset.openQuranLesson));reader?.scrollIntoView({behavior:'smooth',block:'center'});reader?.classList.add('quran-reader-focused');const audio=lessonSection.querySelector('audio[data-lesson-audio="'+CSS.escape(button.dataset.openQuranLesson)+'"]');if(audio)audio.scrollIntoView({behavior:'smooth',block:'center'});}));
  lessonSection.querySelectorAll('[data-play-quran-reciter-lesson]').forEach(button=>button.addEventListener('click',async()=>{
   if(button.dataset.quranReciterReady)return;button.dataset.quranReciterReady='1';
   const id=button.dataset.playQuranReciterLesson,lesson=lessonRows.find(row=>String(row.id)===String(id)),ref=lesson?.quran_reference,reader=lessonSection.querySelector('#quran-reader-'+CSS.escape(id));
   const verses=ref?.selected_ayahs||[],code=ref?.reciter_code||'mahmoud-husary/r1';
   if(!verses.length||!reader){delete button.dataset.quranReciterReady;alert('Le texte de la leçon coranique est indisponible.');return;}
   let player=lessonSection.querySelector('audio[data-reciter-audio="'+CSS.escape(id)+'"]');
   if(!player){player=document.createElement('audio');player.controls=true;player.playsInline=true;player.preload='none';player.dataset.reciterAudio=id;player.className='quran-student-reciter-audio';button.insertAdjacentElement('afterend',player);}
   let groups=[...new Set(verses.map(v=>Number(v.surah_number||ref.surah_number)))].map(surah=>({surah,items:verses.filter(v=>Number(v.surah_number||ref.surah_number)===surah)}));
   let groupIndex=0,active=false,currentRows=[],stopAt=null,letterWordMinIndexes=new Map();
   const clearMarks=()=>{
    reader.querySelectorAll('.quran-reciter-current,.quran-reciter-letter-current,.quran-reciter-letter-spoken,.quran-reciter-word-current,.quran-reciter-word-spoken').forEach(el=>el.classList.remove('quran-reciter-current','quran-reciter-letter-current','quran-reciter-letter-spoken','quran-reciter-word-current','quran-reciter-word-spoken'));
    reader.querySelectorAll('.quran-live-word,.quran-live-letter').forEach(el=>{el.style.color='';el.style.backgroundColor='';el.style.borderRadius='';el.style.fontWeight='';el.style.textShadow='';el.style.outline='';});
   };
   // Rendre le suivi lettre par lettre très visible dans la boîte de l'élève.
   reader.querySelectorAll('.quran-live-letter').forEach(el=>{el.style.display='inline';el.style.padding='0';el.style.transition='color .08s,background-color .08s';});
   const playGroup=async()=>{
    if(!active)return;
    if(groupIndex>=groups.length){active=false;button.textContent='✓ Récitation terminée · lettres coloriées';return;}
    const group=groups[groupIndex],start=Math.min(...group.items.map(v=>Number(v.ayah_number))),end=Math.max(...group.items.map(v=>Number(v.ayah_number)));
    button.textContent='Recherche des minutages de récitation…';
    const synced=await loadQuranRecitationSync(code,group.surah,start,end,reader,ref.reciter_style,ref.reciter_person_code||String(code).split('/')[0]);
    const audioUrl=synced.audioUrl;currentRows=synced.rows;
    if(!audioUrl)throw new Error('Aucun fichier audio disponible pour la sourate '+group.surah+'.');
    if(synced.autoSelected)button.textContent='Version synchronisée trouvée · préparation…';
    letterWordMinIndexes=new Map();currentRows.forEach(row=>{const key=Number(row[0])+':'+Number(row[1]),idx=Number(row[2]);if(!letterWordMinIndexes.has(key)||idx<letterWordMinIndexes.get(key))letterWordMinIndexes.set(key,idx);});
    if(!audioUrl)throw new Error('Audio indisponible pour la sourate '+group.surah+'.');
    const hasLetterTiming=currentRows.length>0;
    const first=hasLetterTiming?Math.min(...currentRows.map(row=>Number(row[3])))/1000:0;
    const last=hasLetterTiming?Math.max(...currentRows.map(row=>Number(row[4])))/1000:null;
    const recitationPath=String(synced.code||code).split('/').map(part=>encodeURIComponent(part)).join('/');
    const audioSource=hasLetterTiming?audioUrl:'https://api.mp3quran.net/v4/recitations/'+recitationPath+'/surahs/'+group.surah+'/clip?ayah='+start+'-'+end;
    player.pause();player.removeAttribute('src');player.src=audioSource;player.controls=true;player.playbackRate=Number(ref.reciter_speed)||0.85;
    stopAt=last;
    player.onloadedmetadata=async()=>{try{if(hasLetterTiming&&first>0.02){await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Le début du passage n’a pas pu être atteint.')),8000);player.addEventListener('seeked',()=>{clearTimeout(timer);resolve();},{once:true});player.currentTime=first;});}await player.play();button.textContent='⏹ Arrêter la récitation';}catch(error){button.textContent='▶ Appuyez sur Lecture dans le lecteur audio';console.warn(error);}};
    player.onended=()=>{if(!active)return;groupIndex++;playGroup().catch(error=>{active=false;delete button.dataset.quranReciterReady;button.textContent='Erreur de lecture · Réessayer';console.warn(error);});};
    player.load();
   };
   let syncFrame=0;
   const syncPlayback=()=>{
    if(!active)return;
    if(stopAt!==null&&player.currentTime>=stopAt+0.08){player.pause();groupIndex++;playGroup().catch(error=>{active=false;delete button.dataset.quranReciterReady;button.textContent='Erreur de lecture · Réessayer';console.warn(error);});return;}
    const t=player.currentTime*1000,row=currentRows.find(item=>Number(item[3])<=t&&t<Number(item[4]));
    // Rejouer les repères sans effacer les lettres à chaque image : les lettres déjà prononcées restent vertes,
    // la lettre actuellement prononcée devient dorée, les suivantes restent neutres.
    const wordRanges=new Map();
    currentRows.forEach(item=>{
     const ayah=Number(item[0]),word=Number(item[1]),letterIndex=Number(item[2]),startMs=Number(item[3]),endMs=Number(item[4]);
     const key=ayah+':'+word,range=wordRanges.get(key)||{ayah,word,start:Infinity,end:-Infinity};
     range.start=Math.min(range.start,startMs);range.end=Math.max(range.end,endMs);wordRanges.set(key,range);
     const verse=reader.querySelector('.quran-lesson-verse[data-quran-surah="'+group.surah+'"][data-quran-ayah="'+ayah+'"]');
     const wordNode=verse?.querySelector('.quran-live-word[data-quran-word="'+word+'"]');
     const firstLetterIndex=letterWordMinIndexes.get(ayah+':'+word)??0,indexBase=firstLetterIndex===0?0:1,localLetterIndex=letterIndex-indexBase;
     const letterNode=wordNode?.querySelector('.quran-live-letter[data-quran-word-letter="'+localLetterIndex+'"]');
     if(letterNode){
      const spoken=t>=endMs,current=t>=startMs&&t<endMs;
      letterNode.classList.toggle('quran-reciter-letter-spoken',spoken);
      letterNode.classList.toggle('quran-reciter-letter-current',current);
      if(spoken){letterNode.style.color='#087443';letterNode.style.backgroundColor='rgba(30,166,102,.20)';letterNode.style.fontWeight='800';}
      else if(current){verse?.classList.add('quran-reciter-current');letterNode.style.color='#8a4b00';letterNode.style.backgroundColor='#ffe08a';letterNode.style.fontWeight='900';}
      else{letterNode.style.color='';letterNode.style.backgroundColor='';letterNode.style.fontWeight='';}
     }
    });
    wordRanges.forEach(range=>{
     const verse=reader.querySelector('.quran-lesson-verse[data-quran-surah="'+group.surah+'"][data-quran-ayah="'+range.ayah+'"]');
     const wordNode=verse?.querySelector('.quran-live-word[data-quran-word="'+range.word+'"]');if(!wordNode)return;
     const spoken=t>=range.end,current=t>=range.start&&t<range.end;
     wordNode.classList.toggle('quran-reciter-word-spoken',spoken);
     wordNode.classList.toggle('quran-reciter-word-current',current);
    });
    if(row){const verse=reader.querySelector('.quran-lesson-verse[data-quran-surah="'+group.surah+'"][data-quran-ayah="'+Number(row[0])+'"]');verse?.scrollIntoView({behavior:'auto',block:'nearest'});}
   };
   player.ontimeupdate=syncPlayback;
   player.onplay=()=>{cancelAnimationFrame(syncFrame);const frame=()=>{if(player.paused||player.ended)return;syncPlayback();syncFrame=requestAnimationFrame(frame);};syncFrame=requestAnimationFrame(frame);};
   player.onpause=()=>cancelAnimationFrame(syncFrame);
   player.onseeking=clearMarks;
   player.onerror=()=>{active=false;delete button.dataset.quranReciterReady;button.textContent='Audio indisponible · Réessayer';};
   button.onclick=()=>{if(active){active=false;player.pause();clearMarks();button.textContent='▶ Reprendre la récitation';}else{active=true;groupIndex=0;playGroup().catch(error=>{active=false;delete button.dataset.quranReciterReady;button.textContent='Erreur de lecture · Réessayer';alert(error.message||'Erreur de lecture');});}};
   active=true;groupIndex=0;try{await playGroup();}catch(error){active=false;delete button.dataset.quranReciterReady;button.textContent='▶ Réessayer';alert(error.message||'Impossible de charger la récitation.');}
  }));
  lessonSection.querySelectorAll('[data-play-quran-lesson]').forEach(button=>button.addEventListener('click',async()=>{const id=button.dataset.playQuranLesson,audio=lessonSection.querySelector('audio[data-lesson-audio="'+CSS.escape(id)+'"]'),status=lessonSection.querySelector('[data-lesson-audio-status="'+CSS.escape(id)+'"]');if(!audio){if(status)status.textContent='Aucun fichier audio n’est associé à cette leçon.';return;}try{audio.preload='auto';audio.playsInline=true;if(audio.readyState===0)audio.load();const reader=lessonSection.querySelector('#quran-reader-'+CSS.escape(id));reader?.scrollIntoView({behavior:'smooth',block:'center'});await audio.play();if(status)status.textContent='Lecture en cours · le texte se colore au fil de l’audio.';}catch(error){if(status)status.textContent='Lecture impossible : '+(error?.name==='NotAllowedError'?'touchez directement le bouton ▶ du lecteur pour autoriser le son.':error?.message||'fichier inaccessible');console.error('TAHA audio play failed',id,error);}}));
  folderGrid.appendChild(lessonSection);
  // Boîte autonome « Réciter ma leçon » au même niveau que les autres sous-boîtes.
  const recitationSection=document.createElement('article');
  recitationSection.className='student-box-section student-box-recitation taha-recitation-launcher';
  recitationSection.id='student-box-recitation';
  const recitationRows=[...lessonRows].sort((x,y)=>new Date(y.created_at||y.lesson_date||0)-new Date(x.created_at||x.lesson_date||0));
  const recitationCounts=recitationRows.reduce((count,row)=>{const state=masteryRequests.get(String(row.id))?.status;if(state==='pending')count.pending++;else if(state==='approved')count.approved++;else if(state==='needs_practice')count.retry++;return count;},{pending:0,approved:0,retry:0});
  recitationSection.innerHTML='<div class="taha-recitation-launcher-heading"><span class="eyebrow">'+(adminView?'ESPACE ADMINISTRATEUR · ÉVALUATION DES RÉCITATIONS':'RÉCITATION ET VALIDATION')+'</span><h4>🎙️ Réciter ma leçon</h4><p>'+(adminView?'Consultez les récitations de cet élève, écoutez les vocaux ou regardez les vidéos, puis notez chaque leçon : validée ou à reprendre.':'Choisissez une leçon pour envoyer votre récitation écrite, vocale ou vidéo au professeur. Vous pourrez recommencer si une correction est demandée.')+'</p>'+(adminView?'<div class="taha-recitation-admin-counts"><span>📥 À évaluer : <b>'+recitationCounts.pending+'</b></span><span>✓ Validées : <b>'+recitationCounts.approved+'</b></span><span>↻ À reprendre : <b>'+recitationCounts.retry+'</b></span></div>':'')+'</div><div class="taha-recitation-launcher-list">'+(recitationRows.length?recitationRows.map((row,index)=>{const state=masteryRequests.get(String(row.id))?.status;const status=state==='pending'?'📥 À évaluer':state==='approved'?'✓ Validée':state==='needs_practice'?'↻ À reprendre':'En attente de récitation';return '<div class="taha-recitation-launcher-item"><div><b>'+String(index+1).padStart(2,'0')+'. '+escapeTaha(row.lesson_title||'Leçon sans titre')+'</b><small>'+escapeTaha(row.subject||'Matière non précisée')+' · '+mediaDateTime(row.created_at||row.lesson_date)+'</small>'+(adminView?'<span class="taha-recitation-state">'+status+'</span>':'')+'</div><button type="button" class="secondary-btn" data-open-recitation-lesson="'+escapeTaha(row.id)+'">'+(adminView?(state==='pending'?'Écouter et évaluer':state==='approved'?'Voir la validation':state==='needs_practice'?'Voir la correction':'Voir la récitation'):'Réciter cette leçon')+' →</button></div>'}).join(''):'<p class="empty-state">Aucune leçon n’est encore disponible pour la récitation. Votre professeur ajoutera les leçons ici.</p>')+'</div>';
  folderGrid.insertBefore(recitationSection,lessonSection.nextSibling);
  // Boîte d'archives non destructive : les leçons approuvées restent dans leur table et leurs médias.
  const masteredSection=document.createElement('article');
  masteredSection.className='student-box-section taha-mastered-lessons taha-learning-status-card taha-learning-approved-card';masteredSection.style.cssText='display:block;width:100%;box-sizing:border-box;margin:18px 0;padding:18px;border:2px solid #70c98a;border-radius:22px;background:linear-gradient(145deg,#effbf1 0%,#ffffff 82%);box-shadow:0 8px 24px rgba(31,70,52,.07);';
  masteredSection.id='student-box-mastered-lessons';
  const masteredBySubject=new Map(subjectOrder.map(name=>[name,[]]));
  masteredLessonRows.forEach(row=>{const subject=normalizeLessonFolder(row.subject);if(subject)masteredBySubject.get(subject).push(row);});
  masteredBySubject.forEach(rows=>rows.sort((a,b)=>lessonChronology(b)-lessonChronology(a)||String(b.id).localeCompare(String(a.id))));
  masteredSection.innerHTML='<div class="taha-mastered-heading"><span class="eyebrow">ARCHIVE DE RÉVISION</span><h4>📦 Leçons déjà maîtrisées</h4><p>'+(adminView?'Retrouvez ici les leçons validées par le professeur. Elles restent conservées et consultables dans le dossier de l’élève.':'Toutes les leçons que votre professeur a validées sont conservées ici. Ouvrez-les à tout moment pour réécouter, revoir les supports et réviser.')+'</p><b>'+masteredLessonRows.length+' leçon(s) maîtrisée(s)</b></div>'+(masteredLessonRows.length?subjectOrder.map(subject=>{const rows=masteredBySubject.get(subject);return rows.length?'<details class="student-subject-folder" open><summary class="student-subject-folder-summary"><div class="student-subject-folder-title"><h5>'+escapeTaha(subject)+'</h5><span>'+rows.length+' leçon(s)</span></div></summary><div class="student-box-record-list">'+rows.map((row,index)=>'<div class="student-item-numbered"><span class="student-item-number">'+String(index+1).padStart(2,'0')+'.</span>'+renderLessonCard(row)+'</div>').join('')+'</div></details>':''}).join(''):'<p class="empty-state">Aucune leçon n’a encore été validée. Lorsqu’une leçon sera maîtrisée et validée par le professeur, elle apparaîtra ici automatiquement.</p>');
  folderGrid.insertBefore(masteredSection,recitationSection);
  recitationSection.querySelectorAll('[data-open-recitation-lesson]').forEach(button=>button.addEventListener('click',()=>{
   const lessonId=button.dataset.openRecitationLesson;
   const recitationItem=lessonSection.querySelector('[data-subject-recitation-lesson="'+CSS.escape(String(lessonId))+'"]');
   const subjectFolder=recitationItem?.closest('[data-subject-recitation]');
   if(subjectFolder){subjectFolder.open=true;recitationItem.open=true;recitationItem.scrollIntoView({behavior:'smooth',block:'center'});recitationItem.querySelector('summary')?.focus();}
   else{const lessonCard=lessonSection.querySelector('#student-lesson-'+CSS.escape(String(lessonId)));lessonCard?.scrollIntoView({behavior:'smooth',block:'center'});}
  }));
  const folderNav=folderRoot.querySelector('.folder-section-nav');
  if(folderNav&&!folderNav.querySelector('a[href="#student-box-recitation"]')){
   const link=document.createElement('a');link.href='#student-box-recitation';link.textContent='🎙️ Réciter ma leçon';folderNav.appendChild(link);
  }
  if(!adminView&&tahaClient){
   if(tahaStudentLessonInboxChannel)tahaClient.removeChannel(tahaStudentLessonInboxChannel).catch(()=>{});
   tahaStudentLessonInboxChannel=tahaClient.channel('taha-student-new-lessons-'+studentId)
    .on('postgres_changes',{event:'INSERT',schema:'public',table:'student_lesson_records',filter:'student_id=eq.'+studentId},async()=>{
     if(currentTahaProfile?.student_id===studentId&&!$('studentFolder')?.hidden){
      try{await loadStudentFolder(studentId,false);}catch(error){console.warn('Actualisation des nouvelles leçons impossible',error.message);}
     }
    }).subscribe();
  }
  lessonSection.querySelectorAll('[data-subject-folder]').forEach(folder=>{
   folder.addEventListener('toggle',async()=>{
    if(!folder.open||adminView)return;
    const subject=folder.dataset.subjectFolder;if(!subject)return;
    const badge=folder.querySelector('.subject-unread-badge');
    try{
     const {error}=await tahaClient.from('student_subject_inbox_reads').upsert({student_id:studentId,subject,read_at:new Date().toISOString()},{onConflict:'student_id,subject'});
     if(error)throw error;
     if(badge)badge.remove();
    }catch(error){console.warn('Impossible de marquer la matière comme lue',error.message);}
   });
  });
  if(adminView){
   lessonSection.querySelectorAll('[data-share-subject]').forEach(button=>button.addEventListener('click',async()=>{
    const subject=button.dataset.shareSubject||'Autres matières',rows=lessonRows.filter(row=>String(row.subject||'Autres matières').trim()===subject);
    if(!rows.length){alert('Aucune leçon à partager dans cette matière.');return;}
    const level=String(s.class_level||'').trim();if(!level){alert('Renseignez d’abord le niveau de cet élève.');return;}
    button.disabled=true;button.textContent='Préparation…';let uploadedPaths=[],createdLessonIds=[];
    try{
     const {data:targets,error:targetError}=await tahaClient.from('students').select('id,full_name,class_level,status').eq('status','active').eq('class_level',level).neq('id',studentId).order('full_name');
     if(targetError)throw targetError;if(!targets?.length)throw new Error('Aucun autre élève actif du niveau « '+level+' ».');
     const lessonChoice=window.prompt('Matière : '+subject+'\n'+rows.map((x,i)=>(i+1)+'. '+(x.lesson_title||'Leçon sans titre')).join('\n')+'\n\nChoisissez les numéros des leçons à partager (ex. 1,3).');
     if(lessonChoice===null)return;const lessonIndexes=[...new Set(lessonChoice.split(',').map(v=>Number(v.trim())-1).filter(v=>Number.isInteger(v)&&v>=0&&v<rows.length))];
     if(!lessonIndexes.length)throw new Error('Aucune leçon valide sélectionnée.');
     const targetChoice=window.prompt('Élèves destinataires :\n'+targets.map((x,i)=>(i+1)+'. '+x.full_name).join('\n')+'\n\nChoisissez les numéros (ex. 1,3).');
     if(targetChoice===null)return;const targetIndexes=[...new Set(targetChoice.split(',').map(v=>Number(v.trim())-1).filter(v=>Number.isInteger(v)&&v>=0&&v<targets.length))];
     if(!targetIndexes.length)throw new Error('Aucun élève destinataire valide sélectionné.');
     const selectedLessons=lessonIndexes.map(i=>rows[i]),selectedTargets=targetIndexes.map(i=>targets[i]);
     if(!confirm('Partager '+selectedLessons.length+' leçon(s) de « '+subject+' » avec '+selectedTargets.map(x=>x.full_name).join(', ')+' ? Les originaux seront conservés.'))return;
     button.textContent='Partage en cours…';
     for(const target of selectedTargets)for(const lesson of selectedLessons){
      const media={};
      for(const kind of ['lesson_media','lesson_audio','lesson_video']){
       const path=lesson[kind+'_path'];if(!path)continue;
       const {data:file,error:downloadError}=await tahaClient.storage.from('taha-student-documents').download(path);
       if(downloadError)throw new Error('Téléchargement impossible : '+downloadError.message);
       const name=String(lesson[kind+'_name']||path.split('/').pop()||kind).replace(/[^a-zA-Z0-9._-]/g,'_'),targetPath=target.id+'/lesson-media/shared-'+Date.now()+'-'+name;
       const {error:uploadError}=await tahaClient.storage.from('taha-student-documents').upload(targetPath,file,{contentType:lesson[kind+'_type']||file.type||'application/octet-stream',upsert:false});
       if(uploadError)throw new Error('Copie impossible pour '+target.full_name+' : '+uploadError.message);
       uploadedPaths.push(targetPath);media[kind+'_path']=targetPath;media[kind+'_type']=lesson[kind+'_type'];media[kind+'_name']=lesson[kind+'_name']||name;media[kind+'_size']=lesson[kind+'_size'];
      }
      const payload={student_id:target.id,lesson_date:lesson.lesson_date||new Date().toISOString().slice(0,10),lesson_title:lesson.lesson_title||'Leçon partagée',subject:lesson.subject||subject,lesson_notes:lesson.lesson_notes||'',teacher_notes:lesson.teacher_notes||'',quran_reference:lesson.quran_reference||null,quran_reference_label:lesson.quran_reference_label||null,attendance_status:'present',progress_percent:0,created_by:currentTahaUser.id,...media};
      const {data:created,error:insertError}=await tahaClient.from('student_lesson_records').insert(payload).select('id').single();
      if(insertError)throw new Error('Enregistrement dans la boîte de '+target.full_name+' impossible : '+insertError.message);if(created?.id)createdLessonIds.push(created.id);
     }
     alert(selectedLessons.length+' leçon(s) de « '+subject+' » partagée(s) avec '+selectedTargets.map(x=>x.full_name).join(', ')+'. Les originaux sont conservés.');
     await loadStudentFolder(studentId,true);await loadStudentDirectory();
    }catch(error){
     if(createdLessonIds.length){const rollback=await tahaClient.from('student_lesson_records').delete().in('id',createdLessonIds);if(rollback.error)console.warn('Rollback partage matière:',rollback.error.message);}
     if(uploadedPaths.length){const cleanup=await tahaClient.storage.from('taha-student-documents').remove(uploadedPaths);if(cleanup.error)console.warn('Nettoyage médias partagés:',cleanup.error.message);}
     alert('Partage non terminé : '+(error.message||'erreur inconnue')+'. Les leçons originales sont conservées.');
    }finally{button.disabled=false;button.textContent='↗ Partager cette matière';}
   }));
   lessonSection.querySelectorAll('[data-share-lesson]').forEach(button=>button.addEventListener('click',async()=>{
    const lesson=lessonRows.find(row=>String(row.id)===String(button.dataset.shareLesson));if(!lesson)return;
    button.disabled=true;button.textContent='Recherche des élèves…';
    let uploadedPaths=[],createdLessonIds=[];
    try{
     const {data:targets,error:targetError}=await tahaClient.from('students').select('id,full_name,class_level,status').eq('status','active').neq('id',studentId).order('full_name',{ascending:true});
     if(targetError)throw targetError;
     if(!targets?.length){alert('Aucun autre élève actif n’a été trouvé.');return;}
     const choices=targets.map((item,index)=>(index+1)+'. '+item.full_name+(item.class_level?' — '+item.class_level:'')).join('\n');
     const answer=window.prompt('Partager « '+(lesson.lesson_title||'cette leçon')+' » avec un ou plusieurs élèves. Tous les élèves actifs sont affichés par ordre alphabétique.\n\n'+choices+'\n\nSaisissez les numéros séparés par des virgules (ex. 1,3).');
     if(answer===null)return;
     const indexes=[...new Set(answer.split(',').map(v=>Number(v.trim())-1).filter(v=>Number.isInteger(v)&&v>=0&&v<targets.length))];
     if(!indexes.length)throw new Error('Aucun élève valide n’a été sélectionné.');
     const selected=indexes.map(i=>targets[i]);
     const subjectChoices=subjectOrder.map((name,index)=>(index+1)+'. '+name).join('\n');
     const subjectAnswer=window.prompt('Choisissez la matière de destination pour cette leçon :\n\n'+subjectChoices+'\n\nSaisissez 1, 2 ou 3.');
     if(subjectAnswer===null)return;
     const targetSubject=subjectOrder[Number(subjectAnswer.trim())-1];
     if(!targetSubject)throw new Error('Matière de destination invalide.');
     if(!confirm('Confirmer le partage de « '+(lesson.lesson_title||'cette leçon')+' » dans « '+targetSubject+' » pour : '+selected.map(x=>x.full_name).join(', ')+' ? Les boîtes originales resteront intactes.'))return;
     button.textContent='Partage en cours…';
     for(const target of selected){
      const media={};
      for(const kind of ['lesson_media','lesson_audio','lesson_video']){
       const path=lesson[kind+'_path'];if(!path)continue;
       const {data:file,error:downloadError}=await tahaClient.storage.from('taha-student-documents').download(path);
       if(downloadError)throw new Error('Téléchargement du média impossible : '+downloadError.message);
       const name=String(lesson[kind+'_name']||path.split('/').pop()||kind).replace(/[^a-zA-Z0-9._-]/g,'_');
       const targetPath=target.id+'/lesson-media/shared-'+Date.now()+'-'+name;
       const {error:uploadError}=await tahaClient.storage.from('taha-student-documents').upload(targetPath,file,{contentType:lesson[kind+'_type']||file.type||'application/octet-stream',upsert:false});
       if(uploadError)throw new Error('Copie du média impossible pour '+target.full_name+' : '+uploadError.message);
       uploadedPaths.push(targetPath);
       media[kind+'_path']=targetPath;media[kind+'_type']=lesson[kind+'_type'];media[kind+'_name']=lesson[kind+'_name']||name;media[kind+'_size']=lesson[kind+'_size'];
      }
      const payload={student_id:target.id,lesson_date:lesson.lesson_date||new Date().toISOString().slice(0,10),lesson_title:lesson.lesson_title||'Leçon partagée',subject:targetSubject,lesson_notes:lesson.lesson_notes||'',teacher_notes:lesson.teacher_notes||'',quran_reference:lesson.quran_reference||null,quran_reference_label:lesson.quran_reference_label||null,attendance_status:'present',progress_percent:0,created_by:currentTahaUser.id,...media};
      const {data:inserted,error:insertError}=await tahaClient.from('student_lesson_records').insert(payload).select('id').single();
      if(insertError)throw new Error('Enregistrement dans la boîte de '+target.full_name+' impossible : '+insertError.message);
      if(inserted?.id)createdLessonIds.push(inserted.id);
     }
     alert('Leçon partagée dans « '+targetSubject+' » avec '+selected.map(x=>x.full_name).join(', ')+'. Les médias ont été copiés dans leurs boîtes personnelles. La leçon originale est conservée.');
     await loadStudentFolder(studentId,true);await loadStudentDirectory();
    }catch(error){
     if(createdLessonIds.length){const rollback=await tahaClient.from('student_lesson_records').delete().in('id',createdLessonIds);if(rollback.error)console.warn('Annulation des lignes de partage incomplètes impossible:',rollback.error.message);}
     if(uploadedPaths.length){const cleanup=await tahaClient.storage.from('taha-student-documents').remove(uploadedPaths);if(cleanup.error)console.warn('Nettoyage des copies incomplètes impossible:',cleanup.error.message);}
     alert('Partage non terminé : '+(error.message||'erreur inconnue')+'. La leçon originale reste intacte.');
    }finally{button.disabled=false;button.textContent='↗ Partager avec mes élèves';}
   }));
   lessonSection.querySelectorAll('.student-subject-folder').forEach(subjectFolder=>{
    const subject=subjectFolder.querySelector('[data-add-subject-lesson]')?.dataset.addSubjectLesson||subjectFolder.querySelector('h5')?.textContent||'Autres matières';
    const titleInput=subjectFolder.querySelector('[data-subject-record-title]'),audioButton=subjectFolder.querySelector('[data-subject-record-audio]'),videoButtons=[...subjectFolder.querySelectorAll('[data-subject-record-video]')],videoUpload=subjectFolder.querySelector('[data-subject-video-upload]'),stopButton=subjectFolder.querySelector('[data-subject-stop-recording]'),status=subjectFolder.querySelector('[data-subject-recorder-status]'),livePreview=subjectFolder.querySelector('[data-subject-live-preview]');
     if(!audioButton||!videoButtons.length||!stopButton)return;
     let recorder=null,stream=null,chunks=[],kind=null;
     let zoomTrack=null,zoomRange=null,pauseButton=null,resumeButton=null,zoomStatus=null;
     const finishTracks=()=>{stream?.getTracks().forEach(track=>track.stop());stream=null;zoomTrack=null;subjectFolder.querySelector('[data-reset-zoom]')?.setAttribute('disabled','');if(livePreview){livePreview.pause();livePreview.srcObject=null;livePreview.hidden=true;livePreview.style.display='none';livePreview.parentElement?.closest('[data-subject-camera-frame]')?.setAttribute('hidden','');}};
     const photoUpload=subjectFolder.querySelector('[data-subject-photo-upload]'),fileUpload=subjectFolder.querySelector('[data-subject-file-upload]');const setBusy=busy=>{audioButton.disabled=busy;videoButtons.forEach(button=>button.disabled=busy);[videoUpload,audioUpload,photoUpload,fileUpload].forEach(input=>{if(input)input.disabled=busy});stopButton.disabled=!busy;if(pauseButton)pauseButton.disabled=!busy||!recorder||recorder.state!=='recording';if(resumeButton)resumeButton.disabled=!busy||!recorder||recorder.state!=='paused';if(zoomRange)zoomRange.disabled=!busy||!zoomTrack;};
     const ensureVideoTools=()=>{
      if(subjectFolder.querySelector('[data-subject-video-tools]'))return;
      const tools=document.createElement('div');tools.dataset.subjectVideoTools='1';tools.style.cssText='position:absolute;left:10px;right:10px;bottom:10px;z-index:5;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:10px;border-radius:12px;background:rgba(0,0,0,.76);backdrop-filter:blur(6px);';
      pauseButton=document.createElement('button');pauseButton.type='button';pauseButton.className='secondary-btn';pauseButton.textContent='⏸ Pause';pauseButton.disabled=true;pauseButton.style.cssText='min-height:42px;font-weight:700;';
      resumeButton=document.createElement('button');resumeButton.type='button';resumeButton.className='primary-btn';resumeButton.textContent='▶ Reprendre';resumeButton.disabled=true;resumeButton.style.cssText='min-height:42px;font-weight:700;';
      const zoomLabel=document.createElement('label');zoomLabel.style.cssText='display:flex;align-items:center;gap:6px;color:white;font-size:13px;';zoomLabel.textContent='Zoom';
      zoomRange=document.createElement('input');zoomRange.type='range';zoomRange.min='1';zoomRange.max='1';zoomRange.step='0.1';zoomRange.value='1';zoomRange.disabled=true;zoomRange.style.cssText='width:100px;';zoomRange.setAttribute('aria-label','Zoom caméra');
      zoomStatus=document.createElement('small');zoomStatus.style.cssText='color:white;font-size:11px;';zoomStatus.textContent='Zoom caméra';
      const reset=document.createElement('button');reset.type='button';reset.className='secondary-btn';reset.textContent='↺ 1×';reset.disabled=true;reset.style.cssText='min-height:38px;';
      zoomLabel.append(zoomRange);tools.append(pauseButton,resumeButton,zoomLabel,reset,zoomStatus);
      const preview=subjectFolder.querySelector('[data-subject-live-preview]');
      if(preview){
       let frame=preview.parentElement;
       if(!frame?.hasAttribute('data-subject-camera-frame')){frame=document.createElement('div');frame.dataset.subjectCameraFrame='1';frame.hidden=true;frame.style.cssText='position:relative;width:100%;margin-top:10px;border-radius:10px;overflow:hidden;background:#000;';preview.before(frame);frame.append(preview);}
       preview.style.cssText='display:block;width:100%;max-height:65vh;min-height:220px;object-fit:contain;background:#000;border-radius:10px;margin:0;';
       frame.append(tools);
      }else stopButton.before(tools);
      pauseButton.addEventListener('click',()=>{if(recorder?.state==='recording'){recorder.pause();pauseButton.disabled=true;resumeButton.disabled=false;status.textContent='⏸ Enregistrement en pause. Appuyez sur Reprendre pour continuer.';}});
      resumeButton.addEventListener('click',()=>{if(recorder?.state==='paused'){recorder.resume();pauseButton.disabled=false;resumeButton.disabled=true;status.textContent='● Enregistrement repris.';}});
      zoomRange.addEventListener('input',async()=>{if(!zoomTrack)return;try{await zoomTrack.applyConstraints({advanced:[{zoom:Number(zoomRange.value)}]});if(zoomStatus)zoomStatus.textContent=Number(zoomRange.value).toFixed(1)+'×';}catch(error){if(zoomStatus)zoomStatus.textContent='Zoom indisponible';}});
      reset.addEventListener('click',async()=>{if(!zoomTrack)return;try{await zoomTrack.applyConstraints({advanced:[{zoom:1}]});zoomRange.value='1';if(zoomStatus)zoomStatus.textContent='1×';}catch(error){if(zoomStatus)zoomStatus.textContent='Zoom normal indisponible';}});
      reset.dataset.resetZoom='1';
     };
     ensureVideoTools();
     const saveMedia=async(blob,type,activeKind,sourceLabel)=>{
      const pairedPhoto=activeKind==='audio'?photoUpload?.files?.[0]:null;
      if(activeKind==='audio'&&pairedPhoto&&!String(pairedPhoto.type||'').startsWith('image/'))throw new Error('Le fichier associé doit être une image valide.');
      const fallbackExt=activeKind==='video'?'mp4':activeKind==='audio'?'mp3':'pdf',rawName=String(blob.name||''),ext=(rawName.match(/\.([a-z0-9]{2,6})$/i)?.[1]||(type.includes('mp4')?'mp4':type.includes('ogg')?'ogg':type.includes('pdf')?'pdf':type.includes('jpeg')?'jpg':type.includes('png')?'png':type.includes('webp')?'webp':type.includes('mpeg')?'mp3':fallbackExt)).toLowerCase();
      const title=String(titleInput?.value||'').trim()||rawName.replace(/\.[^.]+$/,'')||(activeKind==='video'?'Leçon vidéo':'Leçon audio'),stamp=crypto.randomUUID(),path=studentId+'/lesson-media/'+stamp+'-'+activeKind+'.'+ext;
      status.textContent='Envoi et sauvegarde dans '+subject+'…';
      const audio=activeKind==='audio',photoExt=pairedPhoto?(pairedPhoto.name.match(/\.([a-z0-9]{2,6})$/i)?.[1]||'jpg').toLowerCase():null,photoPath=pairedPhoto?studentId+'/lesson-media/'+stamp+'-photo.'+photoExt:null,uploadedPaths=[];
      if(pairedPhoto){const photoResult=await tahaClient.storage.from('taha-student-documents').upload(photoPath,pairedPhoto,{contentType:pairedPhoto.type,upsert:false});if(photoResult.error)throw photoResult.error;uploadedPaths.push(photoPath);}
      const upload=await tahaClient.storage.from('taha-student-documents').upload(path,blob,{contentType:type||'application/octet-stream',upsert:false});
      if(upload.error){if(uploadedPaths.length)await tahaClient.storage.from('taha-student-documents').remove(uploadedPaths);throw upload.error;}uploadedPaths.push(path);
      const payload={student_id:studentId,lesson_date:new Date().toISOString().slice(0,10),lesson_title:title,subject,lesson_notes:(sourceLabel||'Fichier importé')+' dans la matière '+subject+'.',attendance_status:'present',progress_percent:0,created_by:currentTahaUser.id,...(audio?{...(photoPath?{lesson_media_path:photoPath,lesson_media_type:pairedPhoto.type,lesson_media_name:pairedPhoto.name,lesson_media_size:pairedPhoto.size}:{}),lesson_audio_path:path,lesson_audio_type:type||'audio/webm',lesson_audio_name:blob.name||title+'.'+ext,lesson_audio_size:blob.size}:{lesson_media_path:path,lesson_media_type:type||'application/octet-stream',lesson_media_name:title+'.'+ext,lesson_media_size:blob.size})};
      const saved=await tahaClient.from('student_lesson_records').insert(payload);
      if(saved.error){await tahaClient.storage.from('taha-student-documents').remove(uploadedPaths);throw saved.error;}
      status.textContent='✓ '+(audio?(pairedPhoto?'Photo et audio associés et enregistrés ensemble dans ':'Audio enregistré dans '):'Vidéo envoyée et enregistrée dans ')+subject+'.';await loadStudentFolder(studentId,true);await loadStudentDirectory();
     };
     const start=async(recordKind,facing='environment')=>{
      try{
       
       if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Enregistrement direct indisponible. Choisissez une vidéo dans la galerie ou utilisez un navigateur compatible.');
       kind=recordKind;
       const constraints=recordKind==='video'?{audio:true,video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:720}}}:{audio:true};
       try{stream=await navigator.mediaDevices.getUserMedia(constraints);}catch(firstError){if(recordKind!=='video')throw firstError;stream=await navigator.mediaDevices.getUserMedia({audio:true,video:true});}
       if(recordKind==='video'){
        const videoTrack=stream.getVideoTracks()[0];zoomTrack=videoTrack||null;
        if(livePreview){livePreview.parentElement?.closest('[data-subject-camera-frame]')?.removeAttribute('hidden');livePreview.srcObject=stream;livePreview.hidden=false;livePreview.style.display='block';await livePreview.play().catch(()=>{});}
        if(zoomRange){const caps=videoTrack?.getCapabilities?.()||{},settings=videoTrack?.getSettings?.()||{};if(caps.zoom&&Number.isFinite(caps.zoom.max)&&caps.zoom.max>caps.zoom.min){zoomRange.min=String(caps.zoom.min);zoomRange.max=String(caps.zoom.max);zoomRange.step=String(caps.zoom.step||0.1);zoomRange.value=String(settings.zoom||caps.zoom.min||1);zoomRange.disabled=false;subjectFolder.querySelector('[data-reset-zoom]')?.removeAttribute('disabled');if(zoomStatus)zoomStatus.textContent='Zoom disponible : '+zoomRange.min+'× à '+zoomRange.max+'×.';}else{zoomRange.disabled=true;if(zoomStatus)zoomStatus.textContent='Zoom matériel non disponible sur cette caméra. Utilisez le zoom de l’appareil si proposé.';}}
       }
       const candidates=recordKind==='video'?['video/mp4','video/webm;codecs=vp8,opus','video/webm']:['audio/mp4','audio/webm;codecs=opus','audio/webm'];
       const mime=candidates.find(type=>MediaRecorder.isTypeSupported(type))||'';recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{});chunks=[];
       recorder.ondataavailable=event=>{if(event.data?.size)chunks.push(event.data)};
       recorder.onstop=async()=>{
        const activeKind=kind,type=recorder.mimeType||(activeKind==='video'?'video/webm':'audio/webm'),blob=new Blob(chunks,{type});
        try{await saveMedia(blob,type,activeKind,activeKind==='video'?(facing==='user'?'Vidéo selfie avec caméra avant':'Vidéo filmée avec caméra arrière'):'Vocal enregistré au microphone');if(activeKind==='audio'){photoUpload.value='';const pairPreview=subjectFolder.querySelector('[data-subject-pair-preview]');if(pairPreview){pairPreview.removeAttribute('src');pairPreview.hidden=true;pairPreview.style.display='none';}const pairStatus=subjectFolder.querySelector('[data-subject-pair-status]');if(pairStatus)pairStatus.textContent='✓ Audio enregistré et disponible dans la leçon.';}if(activeKind==='video'){const previewUrl=URL.createObjectURL(blob);showStudentMedia(previewUrl,type,titleInput?.value||'Vidéo enregistrée');}}
        catch(error){status.textContent='Échec de sauvegarde : '+(error.message||'erreur inconnue');}
        finally{finishTracks();recorder=null;chunks=[];kind=null;setBusy(false);}
       };
       recorder.start(1000);setBusy(true);if(pauseButton)pauseButton.disabled=false;if(resumeButton)resumeButton.disabled=true;status.textContent=(recordKind==='video'?(facing==='user'?'Vidéo selfie en cours':'Vidéo caméra arrière en cours'):'Enregistrement vocal en cours')+' dans '+subject+'. Vous pouvez mettre en pause, reprendre, régler le zoom si votre caméra le permet, puis arrêter et sauvegarder.';
      }catch(error){finishTracks();setBusy(false);status.textContent=error.message||'Impossible de démarrer le micro ou la caméra.';}
     };
     audioButton.addEventListener('click',()=>start('audio'));
     videoButtons.forEach(button=>button.addEventListener('click',()=>start('video',button.dataset.subjectRecordVideo||'environment')));
     videoUpload?.addEventListener('change',async()=>{
      const file=videoUpload.files?.[0];if(!file)return;
      if(!file.type.startsWith('video/')){status.textContent='Veuillez choisir un fichier vidéo.';videoUpload.value='';return;}
      setBusy(true);
      try{await saveMedia(file,file.type,'video','Vidéo choisie dans la galerie et envoyée');}
      catch(error){status.textContent='Échec de l’envoi : '+(error.message||'erreur inconnue');}
      finally{setBusy(false);videoUpload.value='';}
     });
     const audioUpload=subjectFolder.querySelector('[data-subject-audio-upload]');
     const bindPhonePicker=(input,kindName,mimePrefix,label)=>input?.addEventListener('change',async()=>{const file=input.files?.[0];if(!file)return;if(mimePrefix&&!String(file.type||'').startsWith(mimePrefix)){status.textContent='Format de fichier non reconnu. Choisissez un fichier '+label+'.';input.value='';return;}setBusy(true);try{await saveMedia(file,file.type||'application/octet-stream',kindName,label+' importé depuis le téléphone');}catch(error){status.textContent='Échec de l’envoi : '+(error.message||'erreur inconnue');}finally{setBusy(false);input.value='';}});
     photoUpload?.addEventListener('change',()=>{const photo=photoUpload.files?.[0],pairStatus=subjectFolder.querySelector('[data-subject-pair-status]'),preview=subjectFolder.querySelector('[data-subject-pair-preview]');if(!photo)return;if(!String(photo.type||'').startsWith('image/')){if(pairStatus)pairStatus.textContent='Choisissez un fichier image valide.';photoUpload.value='';return;}if(preview){preview.src=URL.createObjectURL(photo);preview.hidden=false;preview.style.display='block';}if(pairStatus)pairStatus.textContent='✓ Photo associée : '+photo.name+'. Vous pouvez maintenant enregistrer ou importer votre audio.';if(status)status.textContent='Photo prête. Appuyez sur le micro pour enregistrer le vocal correspondant.';});bindPhonePicker(fileUpload,'file',null,'document');
     stopButton.addEventListener('click',()=>{if(recorder&&recorder.state!=='inactive'){stopButton.disabled=true;if(pauseButton)pauseButton.disabled=true;if(resumeButton)resumeButton.disabled=true;recorder.stop();}});
   });
  }
  if(!adminView){
   lessonSection.querySelectorAll('[data-confirm-lesson-listened]').forEach(button=>button.addEventListener('click',async()=>{const lessonId=button.dataset.confirmLessonListened,feedback=button.parentElement.querySelector('.lesson-listen-feedback');button.disabled=true;if(feedback)feedback.textContent='Envoi de la confirmation…';try{const {error}=await tahaClient.from('student_lesson_receipts').insert({lesson_id:lessonId,student_id:studentId});if(error&&error.code!=='23505')throw error;void sendTahaStudentActivityPush('lesson_listened',studentId,lessonId);if(feedback)feedback.textContent='Confirmation envoyée au professeur.';await loadStudentFolder(studentId);}catch(error){if(feedback)feedback.textContent='Impossible d’envoyer la confirmation : '+(error.message||'réessayez.');button.disabled=false;}}));
   const sendMasteryRequest=async(lessonId,method,responseText=null,audioPath=null,autoApprove=false,videoPath=null,videoType=null,videoName=null)=>{const payload={student_id:studentId,lesson_id:lessonId,method,response_text:responseText,audio_path:audioPath,video_path:videoPath,video_type:videoType,video_name:videoName,status:'pending',validated_at:null,validated_by:null,review_note:null};const previous=masteryRequests.get(String(lessonId));if(previous?.status==='needs_practice'){const updated=await tahaClient.from('student_lesson_mastery_requests').update(payload).eq('id',previous.id).eq('status','needs_practice').select('id');if(updated.error)throw updated.error;if(!updated.data?.length)throw new Error('La demande a déjà été mise à jour. Actualisez la boîte.');}else{const {error}=await tahaClient.from('student_lesson_mastery_requests').insert(payload);if(error)throw error;}void sendTahaStudentActivityPush('recitation_submitted',studentId,lessonId);await loadStudentFolder(studentId,false);};
   lessonSection.querySelectorAll('[data-send-mastery-text]').forEach(button=>button.addEventListener('click',async()=>{const panel=button.closest('[data-lesson-mastery]'),field=panel?.querySelector('[data-mastery-text]'),status=panel?.querySelector('[data-mastery-status]'),message=String(field?.value||'').trim();if(!message){if(status)status.textContent='Écrivez votre confirmation avant de l’envoyer.';return;}button.disabled=true;if(status)status.textContent='Envoi de votre message…';try{await sendMasteryRequest(button.dataset.sendMasteryText,'text',message);}catch(error){if(status)status.textContent='Envoi impossible : '+error.message;button.disabled=false;}}));
   lessonSection.querySelectorAll('[data-send-mastery-bell]').forEach(button=>button.addEventListener('click',async()=>{if(!confirm('Confirmez-vous avoir bien maîtrisé cette leçon ? Votre professeur recevra une demande de validation.'))return;button.disabled=true;const status=button.closest('[data-lesson-mastery]')?.querySelector('[data-mastery-status]');if(status)status.textContent='Envoi de la cloche…';try{await sendMasteryRequest(button.dataset.sendMasteryBell,'bell');}catch(error){if(status)status.textContent='Enregistrement impossible : '+error.message;button.disabled=false;}}));
   lessonSection.querySelectorAll('[data-confirm-mastery-existing]').forEach(button=>button.addEventListener('click',async()=>{if(!confirm('Confirmez-vous avoir maîtrisé cette leçon ? Votre progression augmentera immédiatement de 1 point.'))return;button.disabled=true;button.textContent='Enregistrement…';try{const {data,error}=await tahaClient.from('student_lesson_mastery_requests').update({status:'approved',validated_at:new Date().toISOString(),validated_by:null}).eq('id',button.dataset.confirmMasteryExisting).eq('student_id',studentId).eq('status','pending').is('validated_at',null).select('id');if(error)throw error;if(!data?.length)throw new Error('Cette demande a déjà été traitée.');await loadStudentFolder(studentId,false);await loadStudentDirectory();}catch(error){alert('Progression non enregistrée : '+error.message);button.disabled=false;button.textContent='Réessayer';}}));
   lessonSection.querySelectorAll('[data-send-mastery-video]').forEach(button=>button.addEventListener('click',async()=>{const panel=button.closest('[data-lesson-mastery]'),status=panel?.querySelector('[data-mastery-status]'),input=panel?.querySelector('[data-mastery-video-file]'),file=input?.files?.[0];if(!file){if(status)status.textContent='Choisissez d’abord une vidéo de récitation.';return;}if(!file.type.startsWith('video/')){if(status)status.textContent='Choisissez un fichier vidéo valide.';return;}if(file.size>100*1024*1024){if(status)status.textContent='Vidéo trop volumineuse : maximum 100 Mo.';return;}button.disabled=true;if(status)status.textContent='Envoi de la récitation vidéo…';try{const ext=(file.name.split('.').pop()||'mp4').replace(/[^a-z0-9]/gi,'').slice(0,8)||'mp4',path=studentId+'/lesson-mastery/'+Date.now()+'-'+button.dataset.sendMasteryVideo+'.'+ext;const upload=await tahaClient.storage.from('taha-student-documents').upload(path,file,{contentType:file.type,upsert:false});if(upload.error)throw upload.error;await sendMasteryRequest(button.dataset.sendMasteryVideo,'video',null,null,false,path,file.type,file.name);}catch(error){if(status)status.textContent='Envoi de la vidéo impossible : '+error.message;button.disabled=false;}}));
   lessonSection.querySelectorAll('[data-record-mastery-voice]').forEach(button=>button.addEventListener('click',async()=>{
    const panel=button.closest('[data-lesson-mastery]'),status=panel?.querySelector('[data-mastery-status]'),submit=panel?.querySelector('[data-submit-mastery-voice]');
    if(button.dataset.recording!=='yes'){
     try{
      if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Le micro n’est pas disponible. Autorisez le micro dans le navigateur.');
      const stream=await navigator.mediaDevices.getUserMedia({audio:true}),mime=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(type=>MediaRecorder.isTypeSupported(type))||'',recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{}),chunks=[];
      delete panel.dataset.masteryAudioPath;if(submit)submit.disabled=true;
      button.dataset.recording='yes';button.textContent='⏹ Arrêter ma récitation';
      if(status)status.textContent='Micro actif : récitez toute la leçon, puis appuyez sur « Arrêter ma récitation ». Ensuite, appuyez sur « Je maîtrise ».';
      recorder.ondataavailable=event=>{if(event.data?.size)chunks.push(event.data);};
      recorder.onerror=event=>{if(status)status.textContent='Erreur du microphone : '+(event.error?.message||'enregistrement interrompu');};
      recorder.onstop=async()=>{
       stream.getTracks().forEach(track=>track.stop());button.disabled=true;
       try{
        const type=recorder.mimeType||'audio/webm',blob=new Blob(chunks,{type});
        if(!blob.size)throw new Error('Aucun audio n’a été enregistré. Recommencez la récitation.');
        const ext=type.includes('mp4')?'mp4':'webm',path=studentId+'/lesson-mastery/'+Date.now()+'-'+button.dataset.recordMasteryVoice+'.'+ext;
        if(status)status.textContent='Envoi et sauvegarde de votre récitation…';
        const upload=await tahaClient.storage.from('taha-student-documents').upload(path,blob,{contentType:type,upsert:false});
        if(upload.error)throw upload.error;
        panel.dataset.masteryAudioPath=path;
        if(submit)submit.disabled=false;
        if(status)status.textContent='✓ Votre vocal est enregistré. Écoutez-vous si nécessaire, puis appuyez sur « Je maîtrise — envoyer au professeur ».';
        button.textContent='↻ Refaire ma récitation';button.dataset.recording='';button.disabled=false;
       }catch(error){
        if(status)status.textContent='Envoi du vocal impossible : '+(error.message||'erreur inconnue');
        button.dataset.recording='';button.textContent='🎙️ Réessayer la récitation';button.disabled=false;
       }
      };
      button._masteryRecorder=recorder;recorder.start(500);
     }catch(error){if(status)status.textContent=error.message||'Impossible de démarrer le microphone.';}
    }else{
     button.dataset.recording='';button.textContent='Envoi du vocal…';button.disabled=true;
     try{button._masteryRecorder?.stop();}catch(error){button.disabled=false;if(status)status.textContent='Impossible d’arrêter le microphone : '+error.message;}
    }
   }));
   lessonSection.querySelectorAll('[data-submit-mastery-voice]').forEach(button=>button.addEventListener('click',async()=>{
    const panel=button.closest('[data-lesson-mastery]'),status=panel?.querySelector('[data-mastery-status]'),audioPath=panel?.dataset.masteryAudioPath;
    if(!audioPath){if(status)status.textContent='Enregistrez d’abord votre récitation au micro, puis appuyez sur Je maîtrise.';return;}
    if(!confirm('Confirmez-vous avoir récité et maîtrisé cette leçon ? Votre vocal sera envoyé au professeur pour validation.'))return;
    button.disabled=true;if(status)status.textContent='Envoi de votre récitation au professeur…';
    try{await sendMasteryRequest(button.dataset.submitMasteryVoice,'voice',null,audioPath);if(status)status.textContent='✓ Votre récitation a été envoyée au professeur. Vous recevrez sa réponse après écoute.';}
    catch(error){if(status)status.textContent='Envoi impossible : '+error.message;button.disabled=false;}
   }));

  }
  const requestedLessonId=new URLSearchParams(window.location.search).get('lesson_id');
  if(!adminView&&requestedLessonId&&lessonRows.some(row=>String(row.id)===String(requestedLessonId))){
   setTimeout(()=>{const target=folderRoot.querySelector('#student-lesson-'+CSS.escape(requestedLessonId));target?.scrollIntoView({behavior:'smooth',block:'center'});target?.classList.add('student-lesson-arrived');},250);
  }
  if(adminView&&lessonRows.length){
   lessonSection.querySelectorAll('[data-approve-lesson-mastery]').forEach(button=>button.addEventListener('click',async()=>{const requestId=button.dataset.approveLessonMastery;if(!confirm('Confirmer que la récitation est correcte et que l’élève maîtrise cette leçon ?'))return;button.disabled=true;button.textContent='Validation…';try{const {data,error}=await tahaClient.from('student_lesson_mastery_requests').update({status:'approved',validated_at:new Date().toISOString(),validated_by:currentTahaUser.id,review_note:null}).eq('id',requestId).eq('status','pending').select('id');if(error)throw error;if(!data?.length)throw new Error('Cette demande a déjà été traitée.');const approvedRequest=await tahaClient.from('student_lesson_mastery_requests').select('lesson_id').eq('id',requestId).maybeSingle();if(approvedRequest.error)throw approvedRequest.error;const lessonProgressUpdate=await tahaClient.from('student_lesson_records').update({progress_percent:100,updated_at:new Date().toISOString()}).eq('id',approvedRequest.data?.lesson_id).eq('student_id',studentId);if(lessonProgressUpdate.error)throw lessonProgressUpdate.error;const approvedLesson=await tahaClient.from('student_lesson_records').select('id,quran_reference').eq('id',approvedRequest.data?.lesson_id).eq('student_id',studentId).maybeSingle();if(approvedLesson.error)throw approvedLesson.error;if(approvedLesson.data?.quran_reference?.selected_ayahs?.length){await loadSurahList();await applyTahaQuranLessonMastery(studentId,approvedLesson.data,currentTahaUser.id);}await loadStudentFolder(studentId,true);await loadStudentDirectory();}catch(error){alert('Validation impossible : '+error.message);button.disabled=false;button.textContent='✓ C’est bon · Leçon maîtrisée';}}));
   lessonSection.querySelectorAll('[data-reject-lesson-mastery]').forEach(button=>button.addEventListener('click',async()=>{const requestId=button.dataset.rejectLessonMastery,card=button.closest('.lesson-mastery-panel'),note=String(card?.querySelector('[data-mastery-review-note]')?.value||'').trim()||'Cette leçon n’est pas encore maîtrisée. Merci de la reprendre et de renvoyer votre récitation.';if(!confirm('Envoyer ce retour à l’élève et lui demander de reprendre la leçon ?'))return;button.disabled=true;try{const {data,error}=await tahaClient.from('student_lesson_mastery_requests').update({status:'needs_practice',review_note:note,validated_at:null,validated_by:null}).eq('id',requestId).eq('status','pending').select('id');if(error)throw error;if(!data?.length)throw new Error('Cette demande a déjà été traitée.');await loadStudentFolder(studentId,true);}catch(error){alert('Retour impossible : '+error.message);button.disabled=false;}}));
   lessonSection.querySelectorAll('[data-play-mastery-audio]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const {data,error}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(button.dataset.playMasteryAudio,300);if(error)throw error;const audio=document.createElement('audio');audio.controls=true;audio.preload='metadata';audio.src=data.signedUrl;audio.style.width='100%';button.replaceWith(audio);await audio.play().catch(()=>{});}catch(error){alert('Vocal indisponible : '+error.message);button.disabled=false;}}));
   lessonSection.querySelectorAll('[data-play-mastery-video]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const {data,error}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(button.dataset.playMasteryVideo,300);if(error)throw error;const video=document.createElement('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.src=data.signedUrl;video.style.width='100%';button.replaceWith(video);await video.play().catch(()=>{});}catch(error){alert('Vidéo indisponible : '+error.message);button.disabled=false;}}));
  }
  if(adminView&&lessonRows.length){
   lessonSection.querySelectorAll('[data-lesson-record]').forEach(card=>{
    const lesson=lessonRows.find(row=>String(row.id)===card.dataset.lessonRecord);if(!lesson)return;
    const actions=document.createElement('div');actions.className='student-box-record-actions';
    const editButton=document.createElement('button');editButton.type='button';editButton.className='secondary-btn';editButton.textContent='Modifier';
    const deleteButton=document.createElement('button');deleteButton.type='button';deleteButton.className='student-lesson-delete-btn';deleteButton.textContent='Supprimer';
    actions.append(editButton,deleteButton);card.appendChild(actions);
    const editForm=document.createElement('form');editForm.className='student-box-form student-lesson-edit-form';editForm.hidden=true;
    editForm.innerHTML='<label>Date<input name="lesson_date" type="date" required></label><label>Titre de la leçon<input name="lesson_title" required></label><label>Matière / espace<input name="subject" list="tahaLessonSubjects" placeholder="Nom de la matière" required></label><label>Résumé / notes<textarea name="lesson_notes"></textarea></label><label>Présence<select name="attendance_status"><option value="present">Présent</option><option value="absent">Absent</option><option value="late">En retard</option><option value="excused">Excusé</option><option value="pause">En pause</option></select></label><label>Progression (%)<input name="progress_percent" type="number" min="0" max="100" required></label><label>Remplacer le fichier audio / vidéo (facultatif)<input name="media_file" type="file" accept="audio/*,video/*"></label><div class="student-box-record-actions"><button class="primary-btn" type="submit">Enregistrer les modifications</button><button class="secondary-btn" type="button" data-cancel-edit>Annuler</button></div><p role="status"></p>';
    editForm.elements.lesson_date.value=String(lesson.lesson_date||'').slice(0,10);
    editForm.elements.lesson_title.value=lesson.lesson_title||'';
    editForm.elements.subject.value=lesson.subject||'';
    editForm.elements.lesson_notes.value=lesson.lesson_notes||lesson.teacher_notes||'';
    editForm.elements.attendance_status.value=lesson.attendance_status||'present';
    editForm.elements.progress_percent.value=String(Math.max(0,Math.min(100,Number(lesson.progress_percent)||0)));
    card.appendChild(editForm);
    editButton.addEventListener('click',()=>{editForm.hidden=!editForm.hidden;if(!editForm.hidden)editForm.scrollIntoView({behavior:'smooth',block:'nearest'});});
    editForm.querySelector('[data-cancel-edit]').addEventListener('click',()=>{editForm.hidden=true;});
    editForm.addEventListener('submit',async ev=>{
     ev.preventDefault();const fd=new FormData(editForm),save=editForm.querySelector('[type=submit]'),status=editForm.querySelector('[role=status]');save.disabled=true;status.textContent='Enregistrement…';
     let uploadedPath=null;
     try{
      const payload={lesson_date:fd.get('lesson_date'),lesson_title:String(fd.get('lesson_title')||'').trim(),subject:String(fd.get('subject')||'').trim()||null,lesson_notes:String(fd.get('lesson_notes')||'').trim()||null,attendance_status:fd.get('attendance_status'),progress_percent:Math.max(0,Math.min(100,Number(fd.get('progress_percent')||0)))};
      const file=fd.get('media_file');
      if(file&&file.size){
       const safeFileName=String(file.name||'media').replace(/[^a-zA-Z0-9._-]/g,'_');const path=studentId+'/lesson-media/'+Date.now()+'-'+safeFileName;
       const upload=await tahaClient.storage.from('taha-student-documents').upload(path,file,{upsert:false});
       if(upload.error)throw upload.error;uploadedPath=path;
       if(file.type.startsWith('audio/'))Object.assign(payload,{lesson_audio_path:path,lesson_audio_type:file.type,lesson_audio_name:file.name,lesson_audio_size:file.size,lesson_media_path:null,lesson_media_type:null,lesson_media_name:null,lesson_media_size:null});
       else Object.assign(payload,{lesson_media_path:path,lesson_media_type:file.type,lesson_media_name:file.name,lesson_media_size:file.size,lesson_audio_path:null,lesson_audio_type:null,lesson_audio_name:null,lesson_audio_size:null});
      }
      const saved=await tahaClient.from('student_lesson_records').update(payload).eq('id',lesson.id).eq('student_id',studentId).select('id');
      if(saved.error)throw saved.error;if(!saved.data?.length)throw new Error('Aucune modification enregistrée. Vérifiez les droits administrateur.');
      if(uploadedPath){const oldPaths=[lesson.lesson_media_path,lesson.lesson_audio_path].filter(Boolean);if(oldPaths.length){const removed=await tahaClient.storage.from('taha-student-documents').remove(oldPaths);if(removed.error)console.warn('TAHA ancien média non supprimé:',removed.error.message);}uploadedPath=null;}
      await loadStudentFolder(studentId,true);await loadStudentDirectory();alert('Leçon modifiée et enregistrée.');
     }catch(err){if(uploadedPath)await tahaClient.storage.from('taha-student-documents').remove([uploadedPath]);status.textContent='Erreur : '+(err.message||'modification impossible');save.disabled=false;}
    });
    deleteButton.addEventListener('click',async()=>{
     if(!confirm('Supprimer uniquement cette leçon de ce dossier élève ? Cette action ne supprimera pas les autres leçons.'))return;
     deleteButton.disabled=true;deleteButton.textContent='Suppression…';
     try{
      const removed=await tahaClient.from('student_lesson_records').delete().eq('id',lesson.id).eq('student_id',studentId).select('id');
      if(removed.error)throw removed.error;if(!removed.data?.length)throw new Error('Aucune ligne supprimée. Vérifiez les droits administrateur.');
      const paths=[lesson.lesson_media_path,lesson.lesson_audio_path].filter(Boolean);
      let mediaWarning='';if(paths.length){const storageResult=await tahaClient.storage.from('taha-student-documents').remove(paths);if(storageResult.error)mediaWarning=' La leçon est supprimée, mais son ancien fichier média n’a pas pu être retiré du stockage.';}
      await loadStudentFolder(studentId,true);await loadStudentDirectory();alert('Leçon supprimée.'+mediaWarning);
     }catch(err){alert('Suppression impossible : '+(err.message||'erreur inconnue'));deleteButton.disabled=false;deleteButton.textContent='Supprimer';}
    });
   });
  }
  const exerciseSection=document.createElement('article');exerciseSection.className='student-box-section student-box-exercises';exerciseSection.innerHTML='<h4>Exercices et évaluations</h4>'+(assignmentRows.length?'<div class="student-box-record-list">'+assignmentRows.map(a=>{const sub=submissionRows.find(x=>x.assignment_id===a.id);const due=a.due_at?new Date(a.due_at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'}):'Sans date limite';return '<div class="student-box-record" id="student-exercise-'+escapeTaha(a.id)+'" data-exercise-card="'+escapeTaha(a.id)+'"><b>'+escapeTaha(a.title)+'</b><small>'+escapeTaha(a.subject||'Matière non précisée')+' · Niveau : '+escapeTaha(a.level||'non précisé')+' · '+escapeTaha(a.exercise_type||'écrit')+'</small><p>'+escapeTaha(a.instructions||'')+'</p><small>Leçon : '+escapeTaha(a.lesson_title||'—')+' · Échéance : '+escapeTaha(due)+' · Barème : '+escapeTaha(a.max_score||100)+'</small>'+(a.resource_path?'<button type="button" class="text-btn" data-exercise-resource="'+escapeTaha(a.resource_path)+'" data-exercise-resource-type="'+escapeTaha(a.resource_type||'application/octet-stream')+'">'+(String(a.resource_type||'').startsWith('audio/')?'▶ Écouter le vocal du professeur':String(a.resource_type||'').startsWith('video/')?'▶ Voir la vidéo du professeur':'Ouvrir le support joint')+'</button>':'')+(sub?'<div class="exercise-submission-summary"><b>Votre réponse · '+escapeTaha(sub.status||'envoyée')+'</b><p>'+escapeTaha(sub.answer||'Réponse média jointe')+'</p>'+(sub.audio_path?'<button type="button" class="text-btn" data-exercise-resource="'+escapeTaha(sub.audio_path)+'" data-exercise-resource-type="'+escapeTaha(sub.audio_type||'audio/webm')+'">Écouter votre audio</button>':'')+(sub.video_path?'<button type="button" class="text-btn" data-exercise-resource="'+escapeTaha(sub.video_path)+'" data-exercise-resource-type="'+escapeTaha(sub.video_type||'video/webm')+'">Voir votre vidéo</button>':'')+(sub.attachment_path?'<button type="button" class="text-btn" data-exercise-resource="'+escapeTaha(sub.attachment_path)+'" data-exercise-resource-type="'+escapeTaha(sub.attachment_type||'application/octet-stream')+'">Ouvrir le fichier joint</button>':'')+(sub.score!==null&&sub.score!==undefined?'<p><b>Note : '+escapeTaha(sub.score)+' / '+escapeTaha(a.max_score||100)+'</b></p>':'<p class="empty-state">Correction en attente du professeur.</p>')+(sub.feedback?'<p><b>Appréciation :</b> '+escapeTaha(sub.feedback)+'</p>':'')+(Array.isArray(sub.corrections)&&sub.corrections.length?'<div class="exercise-error-corrections"><b>Correction détaillée des erreurs</b>'+sub.corrections.map(c=>'<p><b>Erreur :</b> '+escapeTaha(c.error||'')+'<br><b>Correction :</b> '+escapeTaha(c.correction||'')+'</p>').join('')+'</div>':'')+'</div>':'<p class="empty-state">Vous pouvez envoyer votre réponse ci-dessous.</p>')+'</div>'}).join('')+'</div>':'<p class="empty-state">Aucun exercice attribué pour le moment.</p>');
  exerciseSection.querySelectorAll('[data-exercise-resource]').forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;try{const {data,error}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(button.dataset.exerciseResource,300);if(error)throw error;if(String(button.dataset.exerciseResourceType||'').startsWith('audio/')){const player=document.createElement('audio');player.controls=true;player.preload='metadata';player.src=data.signedUrl;player.style.width='100%';button.replaceWith(player);await player.play().catch(()=>{});}else window.open(data.signedUrl,'_blank','noopener');}catch(err){alert('Fichier indisponible : '+err.message);}finally{button.disabled=false;}}));
  if(adminView){exerciseSection.querySelectorAll('[data-exercise-card]').forEach(card=>{
    const assignment=assignmentRows.find(a=>String(a.id)===card.dataset.exerciseCard),submission=submissionRows.find(x=>x.assignment_id===assignment?.id);if(!submission)return;
    const selectedTrack=submission.mastery_track||tahaMasteryTrack(assignment?.subject||assignment?.lesson_title||assignment?.title);
    const masteryPanel=document.createElement('div');masteryPanel.className='lesson-mastery-panel';
    if(submission.mastery_validated_at){
     masteryPanel.innerHTML='<p class="lesson-mastery-approved">✓ Récitation maîtrisée et validée · '+(submission.mastery_track==='quran'?'Parcours du Coran':submission.mastery_track==='sirah'?'Parcours Sīrah du Prophète ﷺ':submission.mastery_track==='spiritual'?'Ancien suivi':'Parcours Al-Akhdari')+'</p>';
    }else{
     const choices=selectedTrack?[selectedTrack]:['quran','akhdari','sirah'];
     masteryPanel.innerHTML='<div class="lesson-mastery-actions">'+choices.map(track=>'<button type="button" class="secondary-btn" data-validate-submission="'+escapeTaha(submission.id)+'" data-mastery-track="'+track+'">Valider la maîtrise · '+(track==='quran'?'Coran':track==='akhdari'?'Al-Akhdari':track==='sirah'?'Sīrah du Prophète ﷺ':'Laayanté biir')+' (+1%)</button>').join('')+'</div>';
    }
    card.appendChild(masteryPanel);
    masteryPanel.querySelectorAll('[data-validate-submission]').forEach(button=>button.addEventListener('click',async()=>{
     const track=button.dataset.masteryTrack,label=track==='quran'?'Parcours du Coran':track==='sirah'?'Parcours Sīrah du Prophète ﷺ':track==='spiritual'?'Ancien suivi':'Parcours du fiqh Al-Akhdari';
     if(!window.confirm('Confirmer que la récitation ou la réponse de '+(currentTahaStudent?.full_name||'cet élève')+' est bien maîtrisée ? Son pourcentage augmentera de 1 point dans '+label+'.'))return;
     button.disabled=true;button.textContent='Validation…';
     try{
      const {data,error}=await tahaClient.from('student_exercise_submissions').update({mastery_track:track,mastery_validated_at:new Date().toISOString(),mastery_validated_by:currentTahaUser.id}).eq('id',submission.id).eq('student_id',studentId).is('mastery_validated_at',null).select('id');
      if(error)throw error;
      if(!data?.length)throw new Error('Cette récitation a déjà été validée ou la validation n’a pas été enregistrée.');
      await loadStudentFolder(studentId,true);await loadStudentDirectory();
     }catch(error){alert('Validation impossible : '+(error.message||'erreur inconnue'));button.disabled=false;button.textContent='Réessayer la validation';}
    }));
    const form=document.createElement('form');form.className='student-box-form exercise-review-form';const correctionLines=Array.isArray(submission.corrections)?submission.corrections.map(c=>(c.error||'')+' => '+(c.correction||'')).join(String.fromCharCode(10)):'';form.innerHTML='<h5>Correction du professeur</h5><label>Note obtenue<input name="score" type="number" min="0" max="'+Number(assignment.max_score||100)+'" step="0.5" value="'+escapeTaha(submission.score??'')+'" required></label><label>Appréciation générale<textarea name="feedback">'+escapeTaha(submission.feedback||'')+'</textarea></label><label>Correction de chaque erreur (une ligne par erreur : erreur => correction)<textarea name="corrections" rows="4" placeholder="Mot mal lu => reprendre la voyelle courte…">'+escapeTaha(correctionLines)+'</textarea></label><button class="primary-btn" type="submit">Publier la note et la correction</button><p role="status"></p>';form.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(form),button=form.querySelector('button'),status=form.querySelector('[role=status]');button.disabled=true;const corrections=String(fd.get('corrections')||'').split(String.fromCharCode(10)).map(line=>{const parts=line.split('=>');return {error:(parts[0]||'').trim(),correction:parts.slice(1).join('=>').trim()};}).filter(x=>x.error||x.correction);const awardedScore=Number(fd.get('score')),masteryTrack=tahaMasteryTrack(assignment?.subject||assignment?.lesson_title||assignment?.title),reviewPayload={score:awardedScore,feedback:fd.get('feedback')||null,corrections,reviewed_by:currentTahaUser.id,reviewed_at:new Date().toISOString(),status:'reviewed'};if(masteryTrack&&awardedScore>=Number(assignment.max_score||100)*0.8&&!submission.mastery_validated_at){reviewPayload.mastery_track=masteryTrack;reviewPayload.mastery_validated_at=new Date().toISOString();reviewPayload.mastery_validated_by=currentTahaUser.id;}const {error}=await tahaClient.from('student_exercise_submissions').update(reviewPayload).eq('id',submission.id).eq('student_id',studentId);if(error){status.textContent='Erreur : '+error.message;button.disabled=false;return}status.textContent='Note et corrections publiées. Envoi de la notification…';try{const push=await tahaClient.functions.invoke('taha-exercise-push',{body:{event:'reviewed',submission_id:submission.id}});if(push.error)throw push.error;status.textContent='Note et corrections publiées. Notification envoyée aux appareils abonnés.';}catch(pushError){console.warn('Push note exercice non envoyé',pushError);status.textContent='Note publiée. La notification automatique n’a pas pu être confirmée.';}button.textContent='Correction publiée ✓';});card.appendChild(form);});}
  else {assignmentRows.forEach(assignment=>{const card=exerciseSection.querySelector('[data-exercise-card="'+CSS.escape(String(assignment.id))+'"]');if(!card)return;const existing=submissionRows.find(x=>x.assignment_id===assignment.id);if(existing?.status==='reviewed')return;const form=document.createElement('form');form.className='student-box-form exercise-submit-form';form.innerHTML='<h5>Faire cet exercice</h5><label>Votre réponse écrite (si demandée)<textarea name="answer" rows="4" placeholder="Écrivez votre réponse ici…"></textarea></label><label>Joindre un vocal ou un document<input name="media" type="file" accept="audio/*,video/*,image/*,.pdf,.doc,.docx"></label><div class="form-pair"><button type="button" class="secondary-btn" data-student-record-audio>🎙️ Enregistrer ma réponse vocale</button><button type="button" class="secondary-btn" data-student-stop-audio disabled>Arrêter</button></div><p data-student-record-status role="status"></p><button class="primary-btn" type="submit">Envoyer ma réponse au professeur</button><p role="status"></p>';let answerVoiceBlob=null,answerVoiceRecorder=null,answerVoiceStream=null,answerVoiceChunks=[];const recStatus=form.querySelector('[data-student-record-status]');form.querySelector('[data-student-record-audio]').addEventListener('click',async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Enregistrement vocal non pris en charge.');answerVoiceStream=await navigator.mediaDevices.getUserMedia({audio:true});const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t))||'';answerVoiceRecorder=new MediaRecorder(answerVoiceStream,mime?{mimeType:mime}:{});answerVoiceChunks=[];answerVoiceRecorder.ondataavailable=e=>{if(e.data?.size)answerVoiceChunks.push(e.data)};answerVoiceRecorder.onstop=()=>{answerVoiceBlob=new Blob(answerVoiceChunks,{type:answerVoiceRecorder.mimeType||'audio/webm'});answerVoiceStream?.getTracks().forEach(t=>t.stop());answerVoiceStream=null;form.querySelector('[data-student-record-audio]').disabled=false;form.querySelector('[data-student-stop-audio]').disabled=true;recStatus.textContent='Votre vocal est prêt à être envoyé.';};answerVoiceRecorder.start(500);form.querySelector('[data-student-record-audio]').disabled=true;form.querySelector('[data-student-stop-audio]').disabled=false;recStatus.textContent='Enregistrement en cours…';}catch(error){recStatus.textContent=error.message||'Microphone indisponible.';}});form.querySelector('[data-student-stop-audio]').addEventListener('click',()=>{if(answerVoiceRecorder&&answerVoiceRecorder.state!=='inactive')answerVoiceRecorder.stop();});form.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(form),button=form.querySelector('button[type=submit]'),status=form.querySelector('[role=status]'),picked=fd.get('media'),answer=String(fd.get('answer')||'').trim();let media=picked instanceof File&&picked.size?picked:null;if(!media&&answerVoiceBlob)media=new File([answerVoiceBlob],'reponse-vocale.'+(answerVoiceBlob.type.includes('mp4')?'mp4':'webm'),{type:answerVoiceBlob.type||'audio/webm'});if(!answer&&!media){status.textContent='Écrivez votre réponse ou enregistrez/joignez un vocal.';return;}button.disabled=true;status.textContent='Envoi de votre réponse…';try{let mediaFields={};if(media){const path=studentId+'/exercises/submissions/'+assignment.id+'/'+Date.now()+'-'+media.name.replace(/[^a-zA-Z0-9._-]/g,'_');const up=await tahaClient.storage.from('taha-student-documents').upload(path,media,{contentType:media.type||'application/octet-stream',upsert:false});if(up.error)throw up.error;if(media.type.startsWith('audio/'))mediaFields={audio_path:path,audio_type:media.type,audio_name:media.name,audio_size:media.size};else if(media.type.startsWith('video/'))mediaFields={video_path:path,video_type:media.type,video_name:media.name,video_size:media.size};else mediaFields={attachment_path:path,attachment_type:media.type||'application/octet-stream',attachment_name:media.name,attachment_size:media.size};}const {data:createdSubmission,error}=await tahaClient.from('student_exercise_submissions').insert({assignment_id:assignment.id,student_id:studentId,answer:answer||null,submitted_at:new Date().toISOString(),status:'submitted',...mediaFields}).select('id').single();if(error)throw error;status.textContent='Réponse envoyée au professeur. Envoi de la notification…';try{const push=await tahaClient.functions.invoke('taha-exercise-push',{body:{event:'submitted',submission_id:createdSubmission.id}});if(push.error)throw push.error;status.textContent='Réponse envoyée au professeur. Notification envoyée aux appareils abonnés.';}catch(pushError){console.warn('Push exercice remis non envoyé',pushError);status.textContent='Réponse remise. La notification automatique n’a pas pu être confirmée.';}await loadStudentFolder(studentId,false);}catch(err){status.textContent='Envoi impossible : '+err.message;button.disabled=false;}});card.appendChild(form);});}
  // Range les exercices dans la boîte de leur matière, sans dupliquer ni perdre les réponses existantes.
  const exerciseGroups={Coran:[],Fiqh:[],'Sīrah du Prophète':[],'Autres matières':[]};
  const exerciseSubjectKey=value=>{
   const v=String(value||'').toLocaleLowerCase('fr');
   if(/coran|quran|tajw|recitation|memorisation/.test(v))return 'Coran';
   if(/fiqh|akhdari|purification|priere/.test(v))return 'Fiqh';
   if(/arabe|arabic|nahw|sarf/.test(v))return 'Arabe';
   if(/physique|physics|mecanique|electricite|optique/.test(v))return 'Physique';
   if(/laayante|spirituel|spiritualite|tazkiya|adab/.test(v))return 'Autres matières';
   if(/sira|sirah|sīrah|سيرة/.test(v))return 'Sīrah du Prophète';
   return 'Autres matières';
  };
  exerciseSection.querySelectorAll('[data-exercise-card]').forEach(card=>{
   const assignment=assignmentRows.find(row=>String(row.id)===String(card.dataset.exerciseCard));
   const key=exerciseSubjectKey(assignment?.subject||assignment?.lesson_title||assignment?.title);
   exerciseGroups[key].push(card);
  });
  Object.entries(exerciseGroups).forEach(([subject,cards])=>{
   if(!cards.length)return;
   const normalizeSubject=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/[^a-z0-9]+/g,' ').trim();
   let subjectDoor=[...lessonSection.querySelectorAll('[data-subject-folder]')].find(node=>normalizeSubject(node.dataset.subjectFolder)===normalizeSubject(subject));
   if(!subjectDoor){
    subjectDoor=document.createElement('details');subjectDoor.className='student-subject-folder';subjectDoor.dataset.subjectFolder=subject;
    subjectDoor.innerHTML='<summary class="student-subject-folder-summary"><div class="student-subject-folder-title"><h5>'+escapeTaha(subject)+'</h5><span>'+cards.length+' exercice(s)</span></div></summary>';
    const container=lessonSection.querySelector('.student-subject-folders')||lessonSection;container.appendChild(subjectDoor);
   }
   const exerciseDoor=document.createElement('details');
   exerciseDoor.className='student-subject-exercise-folder';
   exerciseDoor.innerHTML='<summary><span>✍️ Exercices et devoirs</span><small>'+cards.length+' exercice(s)</small></summary><div class="student-subject-exercise-list"></div>';
   const list=exerciseDoor.querySelector('.student-subject-exercise-list');
   if(cards.length)cards.forEach(card=>list.appendChild(card));
   else list.innerHTML='<p class="empty-state">Aucun exercice attribué dans cette matière pour le moment.</p>';
   subjectDoor.appendChild(exerciseDoor);
  });
  exerciseSection.innerHTML='<h4>Exercices classés par matière</h4><p>Ouvrez la boîte Coran, Fiqh ou Sīrah du Prophète ﷺ, puis la sous-boîte « Exercices et devoirs » pour retrouver les consignes, vos réponses et les notes du professeur.</p>';
  folderGrid.appendChild(exerciseSection);
  const mediaSection=document.createElement('article');mediaSection.className='student-box-section';
  mediaSection.innerHTML='<h4>Bibliothèque des médias de cet élève</h4><p class="empty-state">Les audios, vidéos et photos sont également classés dans chaque matière ci-dessus.</p><div class="student-box-media-list">'+(mediaRows.length?mediaRows.map((x,i)=>'<div class="student-box-record"><b>'+escapeTaha(x.lesson_title||x.subject||'Enregistrement de cours')+'</b><small>'+mediaDateTime(x.created_at||x.lesson_date)+' · '+escapeTaha(x.subject||'Autres matières')+' · '+escapeTaha(mediaKind(x))+'</small><button class="secondary-btn" type="button" data-student-media="'+i+'">Ouvrir le média</button></div>').join(''):'<p class="empty-state">Aucun média enregistré pour cet élève.</p>')+'</div>';
  folderGrid.appendChild(mediaSection);
   // Les exercices et médias disposent de leurs propres sous-boîtes et ancres.
   [...folderGrid.children].forEach(el=>{
     const heading=el.querySelector('h4')?.textContent?.trim()||'';
     const key=el===lessonSection?'lessons':heading==='Informations'?'info':heading==='Emploi du temps et cours en ligne'?'schedule':heading==='Historique des leçons'?'lessons':heading==='Suivi mensuel des études'?'courses':heading==='Exercices et évaluations'?'exercises':heading==='Enregistrements audio et vidéo'?'media':heading==='Suivi des paiements'?'payments':(['Sourates et progression','Leçons et observations'].includes(heading)?'courses':null);
     if(key){el.classList.add('student-box-section','student-box-'+key);if(!el.id)el.id='student-box-'+key;}
     el.hidden=false;
   });
   const nav=folderRoot.querySelector('.folder-section-nav');
   nav?.querySelectorAll('a').forEach(link=>{const key=link.getAttribute('href')?.replace('#student-box-','');if(key==='courses'||key==='exercises'||key==='media'||key==='payments')link.href='#student-box-'+key;});
   // Toutes les rubriques restent visibles dans la même boîte pédagogique.
   [...folderGrid.children].forEach(el=>{el.hidden=false;});
   lessonSection.id='student-box-lessons';exerciseSection.id='student-box-exercises';mediaSection.id='student-box-media';
     const showStudentMedia=(url,type,title)=>{
   const previous=document.getElementById('tahaStudentMediaViewer');previous?.remove();
   const overlay=document.createElement('div');overlay.id='tahaStudentMediaViewer';overlay.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;padding:16px;';
   const panel=document.createElement('section');panel.style.cssText='position:relative;width:min(960px,100%);max-height:92vh;background:#101820;border-radius:14px;padding:14px;color:white;display:flex;flex-direction:column;gap:10px;';
   const heading=document.createElement('div');heading.style.cssText='display:flex;align-items:center;justify-content:space-between;gap:12px;';
   const name=document.createElement('strong');name.textContent=title||'Média de la leçon';
   const close=document.createElement('button');close.type='button';close.textContent='Fermer ✕';close.style.cssText='padding:9px 13px;border:0;border-radius:8px;cursor:pointer;';
   close.addEventListener('click',()=>{if(url.startsWith('blob:'))URL.revokeObjectURL(url);overlay.remove()});
   heading.append(name,close);panel.append(heading);
   let media;
   if(type.startsWith('video/')){media=document.createElement('video');media.controls=true;media.playsInline=true;media.autoplay=true;media.style.cssText='width:100%;max-height:75vh;object-fit:contain;background:#000;border-radius:8px';}
   else if(type.startsWith('image/')){media=document.createElement('img');media.style.cssText='width:100%;max-height:75vh;object-fit:contain;border-radius:8px';}
   else{media=document.createElement('audio');media.controls=true;media.autoplay=true;media.style.cssText='width:100%';}
   media.src=url;panel.append(media);overlay.append(panel);overlay.addEventListener('click',event=>{if(event.target===overlay)close.click()});document.body.append(overlay);
  };
  const openStudentMedia=async(btn,index,kind)=>{const x=mediaRows[Number(index)],useAudio=kind==='audio'&&!!x?.lesson_audio_path,path=useAudio?x?.lesson_audio_path:x?.lesson_media_path;if(!path){btn.textContent='Média non accessible';return}btn.disabled=true;btn.textContent='Ouverture…';try{const {data,error}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(path,300);if(error)throw error;const type=useAudio?(x.lesson_audio_type||'audio/webm'):(x.lesson_media_type||'application/octet-stream');showStudentMedia(data.signedUrl,type,x.lesson_title||'Média de la leçon')}catch(error){btn.textContent='Média non accessible';return}finally{btn.disabled=false;btn.textContent=kind==='photo'?'Voir la photo':kind==='audio'?'Écouter le vocal':'Ouvrir le média'}};
  mediaSection.querySelectorAll('[data-student-media]').forEach(btn=>btn.addEventListener('click',()=>openStudentMedia(btn,btn.dataset.studentMedia)));
  lessonSection.querySelectorAll('[data-open-subject-media]').forEach(btn=>btn.addEventListener('click',()=>{const item=mediaRows[Number(btn.dataset.openSubjectMedia)],kind=btn.dataset.mediaKind;if(!adminView&&kind==='audio'&&item)void sendTahaStudentActivityPush('lesson_listened',studentId,item.id);openStudentMedia(btn,btn.dataset.openSubjectMedia,kind);}));
  if(adminView)lessonSection.querySelectorAll('[data-delete-subject-media]').forEach(btn=>btn.addEventListener('click',async()=>{
   const item=mediaRows[Number(btn.dataset.deleteSubjectMedia)];if(!item)return;
   const deleteKind=btn.dataset.deleteMediaKind||'audio',isAudio=deleteKind==='audio'&&!!item.lesson_audio_path,path=isAudio?item.lesson_audio_path:item.lesson_media_path;
   const kindLabel=deleteKind==='audio'?'audio':deleteKind==='video'?'vidéo':'photo';
   if(!window.confirm('Supprimer définitivement ce '+kindLabel+' de la matière '+String(item.subject||'Autres matières')+' ? Le texte de la leçon sera conservé.'))return;
   btn.disabled=true;btn.textContent='Suppression…';
   try{
    const patch=isAudio?{lesson_audio_path:null,lesson_audio_type:null,lesson_audio_name:null,lesson_audio_size:null}:{lesson_media_path:null,lesson_media_type:null,lesson_media_name:null,lesson_media_size:null};
    const {error}=await tahaClient.from('student_lesson_records').update(patch).eq('id',item.id).eq('student_id',studentId);
    if(error)throw error;
    if(path){const removed=await tahaClient.storage.from('taha-student-documents').remove([path]);if(removed.error)console.warn('Média retiré du dossier mais fichier de stockage non supprimé:',removed.error);}
    await loadStudentFolder(studentId,true);await loadStudentDirectory();
   }catch(error){btn.disabled=false;btn.textContent='⋮ Supprimer';alert('Suppression impossible : '+(error.message||'erreur inconnue'));}
  }));
  if(adminView){
   const tools=folderRoot.querySelector('.folder-admin-tools');
   if(tools){
    const manager=document.createElement('section');manager.className='student-box-manager';
    manager.innerHTML='<h4>Ajouter une leçon au dossier</h4><form id="studentLessonRecordForm" class="student-box-form"><label>Date<input name="lesson_date" type="date" required></label><label>Titre<input name="lesson_title" required placeholder="Lecture du Coran, fiqh…"></label><label>Matière<input name="subject" placeholder="Coran, tajwīd, fiqh…"></label><div id="quranLessonFields" class="quran-lesson-fields" hidden><h5>📖 Référence précise du cours de Coran</h5><label>Type de leçon<select name="quran_reference_type"><option value="surah">Sourate complète ou plage de versets</option><option value="page">Page(s) du Mushaf</option></select></label><label>Sourate<select name="quran_surah_number"><option value="">Choisir une sourate</option></select></label><div class="form-pair"><label>Verset de début<input name="quran_ayah_start" type="number" min="1" value="1"></label><label>Verset de fin<input name="quran_ayah_end" type="number" min="1"></label></div><div class="form-pair quran-page-range" hidden><label>Page de début<input name="quran_page_start" type="number" min="1" max="604" value="1"></label><label>Page de fin<input name="quran_page_end" type="number" min="1" max="604" value="1"></label></div><small>Choisissez une sourate et ses versets, ou une plage de pages du Mushaf. La référence sera envoyée avec la leçon.</small><div id="quranLessonLivePreview" class="quran-lesson-live-preview" aria-live="polite"><b>📖 Aperçu du passage</b><p>Choisissez une sourate et les versets : le passage et les numéros de page apparaîtront ici automatiquement.</p></div><div class="quran-reciter-player" id="quranReciterPlayer"><h5>🎧 Récitateur du Coran — écoute pédagogique</h5><label>Choisir le réciteur<select id="quranReciterPerson"><option value="mahmoud-husary">Mahmoud Khalil Al-Hussary · الحصري</option></select></label><label>Style de récitation<select id="quranReciterStyle"><option value="murattal">Murattal · lent et régulier</option><option value="mujawwad">Mujawwad · mélodieux</option><option value="muallim">Mu’allim · Ta’lim al-atfal · enseignement</option></select></label><label>Version / riwāyah<select id="quranReciterChoice"><option value="">Chargement des récitations disponibles…</option></select></label><label>Vitesse de lecture<select id="quranReciterSpeed"><option value="0.75">Très lente · 0,75×</option><option value="0.85" selected>Lente · 0,85×</option><option value="1">Normale · 1×</option></select></label><audio id="quranReciterAudio" controls playsinline preload="none" style="width:100%"></audio><div class="form-pair"><button type="button" class="primary-btn" id="quranReciterPlay">▶ Écouter les versets choisis</button><button type="button" class="secondary-btn" id="quranReciterSendAfterPlay">▶ Terminer la récitation puis envoyer automatiquement</button><button type="button" class="secondary-btn" id="quranReciterStop">⏹ Arrêter</button></div><small id="quranReciterStatus" role="status">Choisissez une sourate et une plage de versets, puis lancez la récitation. Le verset en cours sera mis en évidence pendant sa lecture. Audio et repères temporels : catalogue MP3Quran. Les repères automatiques peuvent comporter de petites erreurs ; le lecteur ne colore que les lettres associées à des repères disponibles.</small></div><div class="quran-lesson-bottom-micro"><button type="button" class="primary-btn" id="recordQuranLessonVoice" aria-pressed="false">🎙️ Enregistrer la récitation</button><small id="quranLessonVoiceStatus" role="status">Un seul microphone : démarrez votre récitation ici, juste sous les versets. Les lettres reconnues seront synchronisées avec le vocal.</small><button class="primary-btn quran-send-lesson-now" type="submit">📨 Envoyer maintenant la leçon à cet élève</button></div></div><div id="sirahLessonFields" class="quran-lesson-fields" hidden><h5>السِّيرَةُ النَّبَوِيَّةُ ﷺ · Préparer une leçon de Sīra</h5><label>Thème / sous-thème<select name="sirah_topic_index"><option value="">Choisir un thème de Sīra</option></select></label><div id="sirahLessonLivePreview" class="quran-lesson-live-preview" aria-live="polite"><b>📖 Page de la leçon</b><p>Choisissez un thème pour ouvrir son cours complet en arabe et en français.</p></div><div class="quran-lesson-bottom-micro"><button type="button" class="primary-btn" id="recordSirahLessonVoice">🎙️ Enregistrer l’explication de la leçon</button><button type="button" class="secondary-btn" id="stopSirahLessonVoice" disabled>⏹ Arrêter l’enregistrement</button><audio id="sirahLessonVoicePreview" controls playsinline hidden style="width:100%;margin-top:8px"></audio><small id="sirahLessonVoiceStatus" role="status">Choisissez un thème, puis enregistrez votre explication. Le vocal sera joint à la leçon envoyée.</small></div><label>Résumé<textarea name="lesson_notes"></textarea></label><div class="form-pair"><label>Présence<select name="attendance_status"><option value="present">Présent</option><option value="absent">Absent</option><option value="late">En retard</option><option value="excused">Excusé</option><option value="pause">En pause</option></select></label><label>Progression (%)<input name="progress_percent" type="number" min="0" max="100" value="0"></label></div><div class="form-pair"><label>📷 Photo de la leçon<input name="photo_file" type="file" accept="image/*"></label><label>🎧 Audio / vocal de la même leçon<input name="audio_file" type="file" accept="audio/*"></label><label>🎥 Vidéo complète de la leçon<input name="video_file" type="file" accept="video/*"></label></div><div class="quran-lesson-media-preview"><img id="quranLessonPhotoPreview" alt="Aperçu de la photo de la leçon" hidden><audio id="quranLessonAudioPreview" controls playsinline hidden></audio></div><small>La photo, la référence du Mushaf et le vocal seront enregistrés ensemble dans une seule leçon, dans le dossier de cet élève.</small><details><summary>Autre fichier (facultatif)</summary><label>Vidéo ou document<input name="media_file" type="file" accept="audio/*,video/*,image/*,application/pdf"></label></details><div class="quran-lesson-save-actions" style="display:flex!important;flex-wrap:wrap;gap:10px;align-items:center;margin:16px 0;padding:12px;border:2px solid #1d7651;border-radius:14px;background:#f1faf4"><button class="primary-btn" type="submit" id="sendStudentQuranLessonNow" style="display:inline-flex!important;visibility:visible!important;opacity:1!important;min-height:48px;padding:12px 18px;font-weight:800">✓ Terminer et envoyer à l’élève</button><button class="secondary-btn" type="button" id="discardQuranLessonDraft" disabled>Effacer cet enregistrement et recommencer</button></div><p id="studentLessonRecordStatus" role="status"></p></form><div class="student-box-recorder"><b>Enregistrement direct</b><p>Autorisez le micro ou la caméra sur votre appareil.</p><div class="form-pair"><button type="button" class="secondary-btn" id="studentRecordAudio">Enregistrer un audio</button><button type="button" class="secondary-btn" id="studentRecordVideo">Enregistrer une vidéo</button></div><button type="button" class="secondary-btn" id="studentStopRecording" disabled>Arrêter et sauvegarder</button><p id="studentRecorderStatus" role="status"></p></div><h4>Envoyer un exercice à l’élève</h4><p>Écrivez simplement la consigne ou enregistrez votre vocal. L’élève recevra une notification pour ouvrir directement cet exercice.</p><form id="studentExerciseForm" class="student-box-form"><label>Titre court de l’exercice<input name="title" required placeholder="Ex. Réciter Al-Fātiḥa"></label><div class="form-pair"><label>Matière<select name="subject"><option>Coran</option><option>Tajwīd</option><option>Arabe</option><option>Fiqh mālikite</option><option>Tawḥīd</option><option>Hadith</option><option>Autre</option></select></label><label>Type de réponse attendue<select name="exercise_type"><option value="written">Réponse écrite</option><option value="audio">Réponse vocale / récitation</option><option value="mixed">Écrit ou vocal</option><option value="video">Vidéo</option><option value="memorization">Mémorisation</option></select></label></div><label>Consigne écrite (facultatif si vous envoyez un vocal)<textarea name="instructions" rows="3" placeholder="Écrivez la question ou les versets à travailler…"></textarea></label><label>Joindre un vocal, une photo ou un document (facultatif)<input name="resource_file" type="file" accept="audio/*,video/*,image/*,.pdf,.doc,.docx"></label><div class="form-pair"><button type="button" class="secondary-btn" id="exerciseRecordAudio">🎙️ Enregistrer mon vocal</button><button type="button" class="secondary-btn" id="exerciseStopAudio" disabled>Arrêter le vocal</button></div><p id="exerciseRecordStatus" role="status"></p><label>Note maximale<input name="max_score" type="number" min="1" max="100" value="20"></label><button class="primary-btn" type="submit">Envoyer l’exercice et notifier l’élève</button><p id="studentExerciseStatus" role="status"></p></form>';
    tools.appendChild(manager);

     const accessPanel=document.createElement('section');
     accessPanel.className='student-box-manager student-access-credentials';
     const personalAccessUrl=buildTahaStudentAccessUrl(s.student_code);
     accessPanel.innerHTML='<h4>Accès sécurisé de cet élève</h4><p><b>Adresse de connexion :</b> <code>'+escapeTaha(s.login_email||s.email||'Non renseignée')+'</code></p><p><b>Code élève :</b> <code>'+escapeTaha(s.student_code||'Non attribué')+'</code></p><label>Lien personnel de connexion<input id="studentPersonalAccessUrl" type="url" readonly value="'+escapeTaha(personalAccessUrl)+'"></label><div class="student-access-actions"><button type="button" class="secondary-btn" id="copyStudentPersonalLink">Copier le lien personnel</button><button type="button" class="secondary-btn" id="copyStudentPersonalCode">Copier le code élève</button><button type="button" class="secondary-btn" id="resetStudentAccessPassword">Générer un nouveau mot de passe</button><button type="button" class="primary-btn" id="shareStudentPersonalAccess">Partager les identifiants sur WhatsApp</button></div><p class="credential-warning">Pour protéger le compte, le mot de passe existant n’est jamais affiché ni placé dans le lien. Vous pouvez générer un nouveau mot de passe temporaire ici ; il sera affiché une seule fois.</p><div id="studentAccessCredentialsStatus" role="status" aria-live="polite"></div>';
     tools.appendChild(accessPanel);
     let latestTemporaryPassword='';
     accessPanel.querySelector('#copyStudentPersonalLink')?.addEventListener('click',async()=>{
      try{await navigator.clipboard.writeText(personalAccessUrl);accessPanel.querySelector('#copyStudentPersonalLink').textContent='Lien copié ✓';}
      catch(_){window.prompt('Copiez le lien personnel de cet élève :',personalAccessUrl);}
     });
     accessPanel.querySelector('#copyStudentPersonalCode')?.addEventListener('click',async()=>{
      const code=String(s.student_code||'').trim().toUpperCase(),codeStatus=accessPanel.querySelector('#studentAccessCredentialsStatus');if(!code){codeStatus.textContent='Aucun code élève attribué.';return;}
      try{await navigator.clipboard.writeText(code);codeStatus.textContent='Code élève copié.';}catch(_){window.prompt('Copiez le code élève :',code);}
     });
     accessPanel.querySelector('#resetStudentAccessPassword')?.addEventListener('click',async()=>{
      const button=accessPanel.querySelector('#resetStudentAccessPassword'),status=accessPanel.querySelector('#studentAccessCredentialsStatus');
      if(!window.confirm('Générer un nouveau mot de passe ? L’ancien mot de passe cessera immédiatement de fonctionner.'))return;
      button.disabled=true;button.textContent='Génération…';status.textContent='Création du nouveau mot de passe temporaire…';
      try{
       const {data,error}=await tahaClient.functions.invoke('reset-student-password',{body:{student_id:studentId}});
       if(error)throw error;
       if(!data?.success||!data?.temporary_password)throw new Error(data?.error||'Le mot de passe n’a pas pu être renouvelé.');
       latestTemporaryPassword=data.temporary_password;
       status.innerHTML='<p><b>Nouveau mot de passe temporaire :</b> <code>'+escapeTaha(latestTemporaryPassword)+'</code></p><p class="credential-warning">Copiez-le et transmettez-le à l’élève. Il ne sera plus récupérable après fermeture de cette boîte.</p><button type="button" class="secondary-btn" id="copyNewStudentPassword">Copier le mot de passe</button>';
       status.querySelector('#copyNewStudentPassword')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(latestTemporaryPassword);status.querySelector('#copyNewStudentPassword').textContent='Mot de passe copié ✓';}catch(_){window.prompt('Copiez le nouveau mot de passe :',latestTemporaryPassword);}});
       button.textContent='Générer un autre mot de passe';
      }catch(error){status.textContent='Réinitialisation impossible : '+(error.message||'Erreur inconnue');button.textContent='Réessayer';}
      finally{button.disabled=false;}
     });
     accessPanel.querySelector('#shareStudentPersonalAccess')?.addEventListener('click',()=>{
      const status=accessPanel.querySelector('#studentAccessCredentialsStatus');
      if(!latestTemporaryPassword){status.textContent='Générez d’abord un mot de passe temporaire pour pouvoir partager les identifiants complets.';return;}
      const message=['Bonjour '+(s.first_name||s.full_name||'')+', voici votre accès personnel à TAHA ACADEMY.','Lien : '+personalAccessUrl,'Adresse de connexion : '+(s.login_email||s.email||''),'Code élève : '+(s.student_code||''),'Mot de passe temporaire : '+latestTemporaryPassword,'Connectez-vous et conservez ce mot de passe en sécurité.'].join(String.fromCharCode(10));
      const phone=tahaWhatsAppNumber(s.guardian_phone||s.phone||'');
      if(phone)window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(message),'_blank','noopener');
      else{try{navigator.clipboard.writeText(message).then(()=>{status.textContent='Identifiants copiés. Aucun numéro WhatsApp n’est renseigné.';}).catch(()=>window.prompt('Copiez les identifiants :',message));}catch(_){window.prompt('Copiez les identifiants :',message);}}
     });
    lessonSection.querySelectorAll('[data-add-subject-lesson]').forEach(addButton=>addButton.addEventListener('click',event=>{
      event.preventDefault();event.stopPropagation();
     const subject=addButton.dataset.addSubjectLesson||'';
     const form=manager.querySelector('#studentLessonRecordForm');
     if(String(subject).normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()==='sirah du prophete'){
      if(typeof window.tahaSirahOpenTeacherStudio==='function'&&window.tahaSirahOpenTeacherStudio())return;
      const root=document.querySelector('#tahaSirahSpecialLessonBox');
      if(root){root.hidden=false;root.style.display='block';root.style.visibility='visible';const panel=root.querySelector('.sirah-box-teacher');if(panel){panel.hidden=false;panel.style.display='block';}window.tahaSirahMountTeacherStudio?.();}
      const studio=document.querySelector('#tahaSirahSpecialLessonBox .sirah-teacher-studio');
      if(studio){studio.scrollIntoView({behavior:'smooth',block:'center'});studio.querySelector('.st-main')?.focus();return;}
      const status=manager.querySelector('#studentLessonRecordStatus');if(status)status.textContent='Ouverture du programme Sīrah… réessayez dans un instant.';return;
     }
     if(!form)return;
     form.elements.subject.value=subject;form.elements.subject.dispatchEvent(new Event('change',{bubbles:true}));
     form.scrollIntoView({behavior:'smooth',block:'center'});
     form.elements.lesson_title.focus();
     const status=manager.querySelector('#studentLessonRecordStatus');
     if(status)status.textContent='Nouvelle leçon pour la matière : '+subject+'.';
    }));

    // Sous-boîtes d'administration rangées dans le dossier individuel de l'élève.
    const makeAdminBox=(key,title,description,selectors)=>{
      const box=document.createElement('article');box.className='student-admin-inner-box student-admin-'+key;box.id='student-admin-'+key;
      box.innerHTML='<span class="eyebrow">GESTION INDIVIDUELLE</span><h5>'+title+'</h5><p>'+description+'</p>';
      selectors.forEach(selector=>{const node=tools.querySelector(selector);if(node)box.appendChild(node)});
      return box;
    };
    const registrationBox=makeAdminBox('registration','Inscription et dossier','Coordonnées, date d’inscription, niveau, code élève et état du dossier.',['#editStudentForm']);
    const paymentBox=makeAdminBox('payments','Mensualités et programmation','Tarif, échéance et création des mensualités à venir.',['#feeForm','#paymentForm']);
    const courseBox=makeAdminBox('courses','Leçons et enregistrements','Leçons datées, notes, progression, enregistrement audio et vidéo.',['#studentLessonRecordForm','.student-box-recorder','#progressForm','#monthlyRecordForm']);
    const exerciseBox=makeAdminBox('exercises','Exercices préparés et corrections','Attribuez les exercices puis corrigez les réponses avec une note sur 100.',['#studentExerciseForm']);
    const documentBox=makeAdminBox('documents','Documents de l’élève','Ajoutez les documents conservés dans ce dossier.',['#documentForm','#noteForm']);
    const monthlyPlan=document.createElement('form');monthlyPlan.id='studentMonthlyPlanForm';monthlyPlan.className='student-box-form';
    const enrollmentMonth=String(s.start_date||new Date().toISOString().slice(0,10)).slice(0,7);
    monthlyPlan.innerHTML='<b>Calendrier mensuel de paiement</b><p class="form-hint">Le calendrier commence au mois d’inscription de cet élève ('+escapeTaha(enrollmentMonth)+'). Aucun mois antérieur à son inscription ne sera créé. Les mois suivants sont préparés dans l’ordre.</p><label>Mois de départ (inscription)<input name="first_month" type="month" min="'+escapeTaha(enrollmentMonth)+'" value="'+escapeTaha(enrollmentMonth)+'" required></label><label>Nombre de mois à préparer<input name="months" type="number" min="1" max="36" value="12" required></label><label>Montant par mois (FCFA)<input name="amount" type="number" min="0" step="1" value="'+escapeTaha(s.monthly_fee||0)+'" required></label><label>Jour limite de paiement<input name="due_day" type="number" min="1" max="28" value="'+escapeTaha(s.fee_due_day||5)+'" required></label><label>Moyen prévu<select name="payment_method"><option>Wave</option><option>Orange Money</option><option>Espèces</option><option>Virement</option></select></label><button class="secondary-btn" type="submit">Créer le calendrier mensuel</button><p role="status"></p>';
    paymentBox.appendChild(monthlyPlan);
    [registrationBox,paymentBox,courseBox,exerciseBox,documentBox].forEach(box=>manager.appendChild(box));
    folderGrid.appendChild(tools);
    const addManageShortcut=(sectionId,adminId,label)=>{
      const section=folderGrid.querySelector('#'+sectionId),target=folderRoot.querySelector('#'+adminId);
      if(!section||!target)return;
      const shortcut=document.createElement('button');shortcut.type='button';shortcut.className='secondary-btn student-manage-shortcut';shortcut.textContent=label;
      shortcut.addEventListener('click',()=>target.scrollIntoView({behavior:'smooth',block:'start'}));
      section.appendChild(shortcut);
    };
    addManageShortcut('student-box-info','student-admin-registration','Modifier les informations et la photo');
    addManageShortcut('student-box-lessons','student-admin-courses','Préparer / enregistrer une leçon');
    addManageShortcut('student-box-exercises','student-admin-exercises','Préparer un exercice / corriger');
    addManageShortcut('student-box-payments','student-admin-payments','Gérer les mensualités');
    monthlyPlan.addEventListener('submit',async ev=>{
      ev.preventDefault();const fd=new FormData(monthlyPlan),button=monthlyPlan.querySelector('button'),status=monthlyPlan.querySelector('[role=status]');
      const [year,month]=String(fd.get('first_month')||'').split('-').map(Number),count=Number(fd.get('months')),amount=Number(fd.get('amount')),dueDay=Number(fd.get('due_day'));
      const enrollmentMonth=String((window.tahaAdminStudents||[]).find(x=>String(x.id)===String(studentId))?.start_date||'').slice(0,7);const selectedMonth=String(fd.get('first_month')||'');if(!year||!month||count<1||count>36||amount<0||dueDay<1||dueDay>28){status.textContent='Vérifiez le mois, le nombre de mois (1 à 36), le montant et le jour limite.';return}if(enrollmentMonth&&selectedMonth<enrollmentMonth){status.textContent='Le calendrier ne peut pas commencer avant le mois d’inscription ('+enrollmentMonth+').';return}
      button.disabled=true;status.textContent='Programmation des mensualités…';
      try{
        const created=[],existing=[];
        for(let n=0;n<count;n++){
          const d=new Date(year,month-1+n,1),ym=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),paymentMonth=ym+'-01',dueDate=ym+'-'+String(dueDay).padStart(2,'0');
          const found=await tahaClient.from('payments').select('id').eq('student_id',studentId).eq('payment_month',paymentMonth).eq('payment_category','monthly').limit(1);
          if(found.error)throw found.error;
          if(found.data?.length){existing.push(ym);continue}
          const saved=await tahaClient.from('payments').insert({student_id:studentId,amount,currency:'XOF',payment_month:paymentMonth,due_date:dueDate,payment_method:fd.get('payment_method'),payment_category:'monthly',provider:['Wave','Orange Money'].includes(fd.get('payment_method'))?fd.get('payment_method'):null,status:'unpaid',created_by:currentTahaUser.id});
          if(saved.error)throw saved.error;created.push(ym);
        }
        status.textContent=created.length+' mensualité(s) programmée(s). '+(existing.length?existing.length+' mois déjà présents ont été conservés.':'');
        await loadStudentFolder(studentId,true);await loadStudentDirectory();
      }catch(err){status.textContent='Erreur : '+(err.message||'programmation impossible');button.disabled=false}
    });
    const lessonForm=manager.querySelector('#studentLessonRecordForm');
    const lessonDateField=lessonForm.elements.lesson_date; if(lessonDateField&&!lessonDateField.value){const now=new Date();lessonDateField.value=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');}
    let lessonVoiceBlob=null,lessonVoiceRecorder=null,lessonVoiceStream=null,autoSendQuranLessonAfterStop=false,lessonVoiceChunks=[],lessonVideoBlob=null,lessonVideoRecorder=null,lessonVideoStream=null,lessonVideoChunks=[];
    const quranFields=lessonForm.querySelector('#quranLessonFields'),quranMode=lessonForm.elements.quran_reference_type,quranSurah=lessonForm.elements.quran_surah_number;
    const toggleQuranFields=async()=>{const isQuran=normalizeLessonFolder(lessonForm.elements.subject.value)==='Coran';quranFields.hidden=!isQuran;if(isQuran){try{await loadSurahList();const metas=window.tahaSurahMeta||[];if(quranSurah.options.length<=1)quranSurah.innerHTML='<option value="">Choisir une sourate</option>'+metas.map(x=>'<option value="'+x.number+'">'+x.number+' · '+escapeTaha(x.name)+' — '+escapeTaha(x.englishName||'')+'</option>').join('');}catch(error){console.warn('Liste des sourates indisponible',error);}}};
    const sirahFields=lessonForm.querySelector('#sirahLessonFields'),sirahTopic=lessonForm.elements.sirah_topic_index,sirahPreview=lessonForm.querySelector('#sirahLessonLivePreview');
    const populateSirahTopics=()=>{const curriculum=window.tahaSirahCurriculum||[];if(sirahTopic.options.length<=1)curriculum.forEach((item,index)=>{const option=document.createElement('option');option.value=String(index);option.textContent=String(index+1).padStart(2,'0')+' · '+item[0];sirahTopic.appendChild(option);});};
    const renderSirahLesson=()=>{const item=(window.tahaSirahCurriculum||[])[Number(sirahTopic.value)];if(!item){sirahPreview.innerHTML='<b>📖 Page de la leçon</b><p>Choisissez un thème pour afficher le cours complet.</p>';return;}sirahPreview.innerHTML='<b>📖 '+escapeTaha(item[0])+'</b><div lang="ar" dir="rtl" style="font-family:Amiri,serif;font-size:24px;line-height:2.1;text-align:right;margin:12px 0">'+escapeTaha(item[4]||'')+'</div><p style="line-height:1.85">'+escapeTaha(item[1]||'')+'</p><p><b>Question de révision :</b> '+escapeTaha(item[5]||'')+'</p>';};
    const toggleSirahFields=()=>{const isSirah=normalizeLessonFolder(lessonForm.elements.subject.value)==='Sīrah du Prophète';sirahFields.hidden=!isSirah;if(isSirah){populateSirahTopics();renderSirahLesson();}const save=lessonForm.querySelector('.quran-lesson-save-actions button[type=submit]');if(save)save.textContent=isSirah?'💾 Enregistrer et envoyer dans la boîte Sīrah de cet élève':'💾 Enregistrer et envoyer dans la boîte Coran de cet élève';};
    lessonForm.elements.subject.addEventListener('input',toggleSirahFields);lessonForm.elements.subject.addEventListener('change',toggleSirahFields);
    sirahTopic.addEventListener('change',()=>{renderSirahLesson();const item=(window.tahaSirahCurriculum||[])[Number(sirahTopic.value)];if(item){lessonForm.elements.lesson_title.value='Sīrah — '+item[0];lessonForm.elements.lesson_notes.value='السِّيرَةُ النَّبَوِيَّةُ ﷺ\n'+item[0]+'\n\nالنَّصُّ الْعَرَبِيُّ\n'+item[4]+'\n\nLEÇON EN FRANÇAIS\n'+item[1]+'\n\nLESSON IN ENGLISH\n'+item[2]+'\n\nJÀNG CI WOLOF\n'+item[3];}});
    let sirahRecorder=null,sirahStream=null,sirahChunks=[],sirahBlob=null;
    const sirahStart=lessonForm.querySelector('#recordSirahLessonVoice'),sirahStop=lessonForm.querySelector('#stopSirahLessonVoice'),sirahPlayer=lessonForm.querySelector('#sirahLessonVoicePreview'),sirahStatus=lessonForm.querySelector('#sirahLessonVoiceStatus');
    sirahStart.addEventListener('click',async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Microphone indisponible : autorisez le micro sur TAHA ACADEMY en HTTPS.');sirahStream=await navigator.mediaDevices.getUserMedia({audio:true});const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(type=>MediaRecorder.isTypeSupported(type))||'';sirahRecorder=new MediaRecorder(sirahStream,mime?{mimeType:mime}:{});sirahChunks=[];sirahRecorder.ondataavailable=e=>{if(e.data?.size)sirahChunks.push(e.data)};sirahRecorder.onstop=()=>{const type=sirahRecorder.mimeType||'audio/webm';sirahBlob=new Blob(sirahChunks,{type});sirahPlayer.src=URL.createObjectURL(sirahBlob);sirahPlayer.hidden=false;sirahStream?.getTracks().forEach(track=>track.stop());sirahStream=null;sirahStart.disabled=false;sirahStop.disabled=true;sirahStatus.textContent='Vocal prêt. Écoutez-le puis enregistrez la leçon pour l’élève.';};sirahRecorder.start(500);sirahStart.disabled=true;sirahStop.disabled=false;sirahStatus.textContent='Enregistrement en cours…';}catch(error){sirahStatus.textContent=error.message||'Impossible d’ouvrir le microphone.';}});
    sirahStop.addEventListener('click',()=>{if(sirahRecorder&&sirahRecorder.state!=='inactive')sirahRecorder.stop();});
    lessonForm.addEventListener('submit',()=>{if(normalizeLessonFolder(lessonForm.elements.subject.value)!=='Sīrah du Prophète')return;const item=(window.tahaSirahCurriculum||[])[Number(sirahTopic.value)];if(item){lessonForm.elements.lesson_title.value='Sīrah — '+item[0];lessonForm.elements.lesson_notes.value='السِّيرَةُ النَّبَوِيَّةُ ﷺ\n'+item[0]+'\n\nالنَّصُّ الْعَرَبِيُّ\n'+item[4]+'\n\nLEÇON EN FRANÇAIS\n'+item[1]+'\n\nLESSON IN ENGLISH\n'+item[2]+'\n\nJÀNG CI WOLOF\n'+item[3];}if(sirahBlob&&!lessonForm.elements.audio_file?.files?.length){const input=lessonForm.elements.audio_file,type=sirahBlob.type||'audio/webm',file=new File([sirahBlob],'sirah-lesson.'+(type.includes('mp4')?'mp4':'webm'),{type}),transfer=new DataTransfer();transfer.items.add(file);input.files=transfer.files;}});

    lessonForm.elements.subject.addEventListener('input',toggleQuranFields);lessonForm.elements.subject.addEventListener('change',toggleQuranFields);
    quranMode.addEventListener('change',()=>{const page=quranMode.value==='page';lessonForm.querySelector('.quran-page-range').hidden=!page;lessonForm.querySelectorAll('[name=quran_surah_number],[name=quran_ayah_start],[name=quran_ayah_end]').forEach(el=>el.closest('label')?.classList.toggle('quran-lesson-hidden',page));});
    let quranPreviewRequest=0;const quranPreview=lessonForm.querySelector('#quranLessonLivePreview');
    let quranSelectedVerses=[];
    const updateQuranLessonPreview=async()=>{
     if(normalizeLessonFolder(lessonForm.elements.subject.value)!=='Coran'){if(quranPreview)quranPreview.innerHTML='<b>📖 Aperçu du passage</b><p>Choisissez une sourate, des versets ou des pages du Mushaf.</p>';return;}
     const request=++quranPreviewRequest;
     try{
      let selected=[],heading='';
      if(quranMode.value==='page'){
       const first=Number(lessonForm.elements.quran_page_start.value),last=Number(lessonForm.elements.quran_page_end.value);
       if(!first||!last||first<1||last>604||last<first||last-first>19){if(quranPreview)quranPreview.innerHTML='<b>📖 Aperçu du Mushaf</b><p>Choisissez une plage valide de 1 à 20 pages (1 à 604).</p>';return;}
       heading='Mushaf · pages '+first+'–'+last;
       if(quranPreview)quranPreview.innerHTML='<b>📖 '+heading+'</b><p>Chargement exact des pages…</p>';
       for(let page=first;page<=last;page++){const response=await fetch(quranApi+'/page/'+page+'/quran-uthmani');if(!response.ok)throw new Error('Chargement impossible de la page '+page);const json=await response.json();(json.data?.ayahs||[]).forEach(a=>selected.push({...a,_selectedPage:page}));}
      }else{
       const surahNumber=Number(quranSurah.value),start=Number(lessonForm.elements.quran_ayah_start.value||1),end=Number(lessonForm.elements.quran_ayah_end.value||start),meta=(window.tahaSurahMeta||[]).find(x=>Number(x.number)===surahNumber);
       if(!meta||start<1||end<start||end>Number(meta.numberOfAyahs)){if(quranPreview)quranPreview.innerHTML='<b>📖 Aperçu du passage</b><p>Vérifiez la sourate et les numéros des versets.</p>';return;}
       heading=meta.name+' · versets '+start+'–'+end;
       if(quranPreview)quranPreview.innerHTML='<b>📖 '+escapeTaha(heading)+'</b><p>Chargement du passage et des pages…</p>';
       const response=await fetch(quranApi+'/surah/'+surahNumber+'/quran-uthmani');if(!response.ok)throw new Error('Chargement impossible de la sourate');const json=await response.json();selected=(json.data?.ayahs||[]).filter(a=>Number(a.numberInSurah)>=start&&Number(a.numberInSurah)<=end);
      }
      if(request!==quranPreviewRequest)return;if(!selected.length)throw new Error('Aucun verset trouvé');
      quranSelectedVerses=selected.map(a=>({surah:Number(a.surah?.number||a.surahNumber||quranSurah.value),ayah:Number(a.numberInSurah),text:a.text||''}));
      const pages=[...new Set(selected.map(a=>Number(a.page||a._selectedPage)).filter(Boolean))];
      let previewLetterIndex=0;quranPreview.innerHTML='<b>📖 '+escapeTaha(heading)+'</b><p><strong>Page'+(pages.length>1?'s':'')+' du Mushaf : '+pages.join(', ')+'</strong></p><div class="quran-lesson-preview-text" lang="ar" dir="rtl">'+selected.map(a=>'<span class="quran-live-ayah" data-quran-surah="'+Number(a.surah?.number||a.surahNumber||quranSurah.value)+'" data-quran-ayah="'+Number(a.numberInSurah)+'"><span class="quran-live-ayah-text">'+String(a.text||'').trim().split(/\s+/).map((word,wi)=>'<span class="quran-live-word" data-quran-word="'+(wi+1)+'">'+splitArabicLetters(word).filter(letter=>letter!==' ').map((letter,li)=>'<span class="quran-live-letter" data-quran-word-letter="'+li+'" data-quran-letter-index="'+(previewLetterIndex++)+'">'+escapeTaha(letter.normalize('NFC'))+'</span>').join('')+'</span>').join(' ')+'</span> <small>﴿'+Number(a.numberInSurah)+'﴾</small></span>').join(' ')+'</div>';
     }catch(error){if(request===quranPreviewRequest&&quranPreview)quranPreview.innerHTML='<b>📖 Aperçu du passage</b><p>'+escapeTaha(error.message||'Le passage n’a pas pu être chargé.')+'. Vérifiez la connexion puis réessayez.</p>';}
    };
    quranSurah.addEventListener('change',()=>{const meta=(window.tahaSurahMeta||[]).find(x=>Number(x.number)===Number(quranSurah.value));if(meta){lessonForm.elements.quran_ayah_end.value=meta.numberOfAyahs||1;lessonForm.elements.quran_ayah_end.max=meta.numberOfAyahs||286;}void updateQuranLessonPreview();});
    lessonForm.elements.quran_ayah_start.addEventListener('input',updateQuranLessonPreview);
    lessonForm.elements.quran_ayah_end.addEventListener('input',updateQuranLessonPreview);
    lessonForm.elements.quran_page_start.addEventListener('input',updateQuranLessonPreview);
    lessonForm.elements.quran_page_end.addEventListener('input',updateQuranLessonPreview);
    quranMode.addEventListener('change',updateQuranLessonPreview);
    // Récitation Al-Hussary avec synchronisation audio, verset et lettre via MP3Quran.
    const quranReciterAudio=lessonForm.querySelector('#quranReciterAudio');
    const quranReciterChoice=lessonForm.querySelector('#quranReciterChoice');
    const quranReciterSpeed=lessonForm.querySelector('#quranReciterSpeed');
    const quranReciterStatus=lessonForm.querySelector('#quranReciterStatus');
    const quranReciterPlay=lessonForm.querySelector('#quranReciterPlay');
    const quranReciterStop=lessonForm.querySelector('#quranReciterStop');
    const quranReciterStyle=lessonForm.querySelector('#quranReciterStyle');
    const quranReciterPerson=lessonForm.querySelector('#quranReciterPerson');
    const quranReciterSendAfterPlay=lessonForm.querySelector('#quranReciterSendAfterPlay');
    let quranRecitations=[],quranReciters=[],quranSelectedReciter=null,quranLetterTimings=[],quranReciterStopAt=null,quranReciterStartAt=0,quranReciterAutoSend=false,quranReciterTimingRows=[],quranReciterFinished=false;
    const quranStyleLabels={murattal:'Murattal · lent et régulier',mujawwad:'Mujawwad · mélodieux',muallim:"Mu’allim · Ta’lim al-atfal · enseignement",featured:'Sélection spéciale',archival:'Archives'};
    const fillQuranRecitations=()=>{
     const styles=[...new Set(quranRecitations.map(item=>item.style).filter(Boolean))];
     quranReciterStyle.innerHTML=styles.map(style=>'<option value="'+escapeTaha(style)+'">'+escapeTaha(quranStyleLabels[style]||style)+'</option>').join('');
     const preferred=styles.includes('murattal')?'murattal':styles[0]||'';
     quranReciterStyle.value=preferred;
     const fillVersions=()=>{
      const rows=quranRecitations.filter(item=>item.style===quranReciterStyle.value);
      quranReciterChoice.innerHTML=rows.map(item=>'<option value="'+escapeTaha(item.code)+'">'+escapeTaha(item.riwayahs?.map(r=>r.code).join(' · ')||item.code.split('/').pop())+' · '+escapeTaha(item.code)+'</option>').join('');
      quranReciterChoice.disabled=!rows.length;
      if(!rows.length)quranReciterStatus.textContent='Aucune version disponible pour ce style et ce réciteur.';
      else quranReciterStatus.textContent='Réciteur : '+(quranSelectedReciter?.name_latin||quranSelectedReciter?.name||'Réciteur choisi')+' · '+(quranStyleLabels[quranReciterStyle.value]||quranReciterStyle.value)+'. Les lettres ne seront coloriées que si le minutage exact est fourni pour cette récitation.';
     };
     quranReciterStyle.onchange=fillVersions;fillVersions();
    };
    const loadQuranRecitations=async()=>{
     try{
      quranReciterStatus.textContent='Chargement du catalogue des réciteurs…';
      const response=await fetch('https://api.mp3quran.net/v4/reciters?all=true');
      if(!response.ok)throw new Error('Catalogue des réciteurs temporairement indisponible.');
      const json=await response.json();quranReciters=Array.isArray(json.data)?json.data:[];
      if(!quranReciters.some(item=>item.code==='mahmoud-husary'))quranReciters.unshift({code:'mahmoud-husary',name_latin:'Mahmoud Khalil Al-Hussary',name:'محمود خليل الحصري'});
      quranReciterPerson.innerHTML=quranReciters.map(item=>'<option value="'+escapeTaha(item.code)+'">'+escapeTaha(item.name_latin||item.name||item.code)+'</option>').join('');
      quranReciterPerson.value='mahmoud-husary';
      const loadSelected=async()=>{
       const code=quranReciterPerson.value;
       quranSelectedReciter=quranReciters.find(item=>item.code===code)||{code,name_latin:code};
       quranReciterStatus.textContent='Chargement des styles et versions de '+(quranSelectedReciter.name_latin||quranSelectedReciter.name||code)+'…';
       const result=await fetch('https://api.mp3quran.net/v4/recitations?reciter='+encodeURIComponent(code)+'&all=true');
       if(!result.ok)throw new Error('Aucune récitation disponible pour ce réciteur.');
       const payload=await result.json();quranRecitations=Array.isArray(payload.data)?payload.data:[];
       fillQuranRecitations();
      };
      quranReciterPerson.onchange=()=>{quranReciterTimingRows=[];quranReciterAutoSend=false;clearQuranReciterMarks();void loadSelected().catch(error=>{quranReciterStatus.textContent=error.message||'Chargement impossible.';});};
      await loadSelected();
     }catch(error){quranReciterChoice.innerHTML='<option value="">Récitations indisponibles</option>';quranReciterChoice.disabled=true;quranReciterStatus.textContent=error.message||'Impossible de charger le catalogue.';}
    };
    void loadQuranRecitations();
    const clearQuranReciterMarks=()=>{
     quranPreview?.querySelectorAll('.quran-reciter-current,.quran-reciter-letter-current,.quran-reciter-letter-spoken,.quran-reciter-word-current,.quran-reciter-word-spoken').forEach(el=>el.classList.remove('quran-reciter-current','quran-reciter-letter-current','quran-reciter-letter-spoken','quran-reciter-word-current','quran-reciter-word-spoken'));
     quranPreview?.querySelectorAll('.quran-live-word,.quran-live-letter').forEach(el=>{el.style.color='';el.style.backgroundColor='';el.style.borderRadius='';el.style.fontWeight='';el.style.textShadow='';});
    };
    const playQuranReciter=async()=>{
     let groups=[];
     try{
      const verses=quranSelectedVerses||[];
      if(!verses.length)throw new Error('Choisissez d’abord une sourate et ses versets, ou une page du Mushaf.');
      const bySurah=new Map();
      verses.forEach(v=>{const n=Number(v.surah||v.surah_number||v.surahNumber||quranSurah.value);if(!n)return;if(!bySurah.has(n))bySurah.set(n,[]);bySurah.get(n).push(v);});
      groups=[...bySurah.entries()].map(([surah,items])=>({surah,items}));
      if(!groups.length)throw new Error('Les versets sélectionnés ne contiennent pas de numéro de sourate.');
      const code=quranReciterChoice.value;if(!code)throw new Error('Choisissez un réciteur et une version de récitation.');
      quranReciterPlay.disabled=true;quranReciterAutoSend=quranReciterAutoSend===true;
      quranReciterStatus.textContent='Chargement de l’audio du réciteur choisi…';clearQuranReciterMarks();
      quranReciterAudio.pause();quranReciterTimingRows=[];quranReciterFinished=false;
      let groupIndex=0,selected=[],currentSurah=0,stopAt=null,reciterWordMinIndexes=new Map();
      const finish=()=>{
       quranReciterAudio.pause();quranReciterStatus.textContent='Récitation terminée. Les lettres prononcées restent coloriées.';
       if(quranReciterAutoSend&&!quranReciterFinished){quranReciterFinished=true;quranReciterAutoSend=false;quranReciterStatus.textContent='Récitation terminée. Envoi de la leçon à l’élève…';if(lessonForm.requestSubmit)lessonForm.requestSubmit();else lessonForm.querySelector('button[type="submit"]')?.click();}
      };
      const loadGroup=async()=>{
       if(groupIndex>=groups.length){finish();return;}
       const group=groups[groupIndex],surah=group.surah;
       const startVerse=Math.min(...group.items.map(v=>Number(v.ayah||v.ayah_number||v.numberInSurah))),endVerse=Math.max(...group.items.map(v=>Number(v.ayah||v.ayah_number||v.numberInSurah)));
       currentSurah=surah;quranReciterStatus.textContent='Chargement de la sourate '+surah+' pour '+(quranSelectedReciter?.name_latin||'le réciteur choisi')+'…';
       const synced=await loadQuranRecitationSync(code,surah,startVerse,endVerse,quranPreview,quranReciterStyle?.value,quranSelectedReciter?.code);
       const audioUrl=synced.audioUrl;selected=synced.rows;
       if(!audioUrl)throw new Error('Aucun fichier audio disponible pour la sourate '+surah+'.');
       if(!selected.length)throw new Error('Aucune récitation synchronisée disponible pour ce passage. Essayez un autre réciteur ou une autre sourate.');
       if(synced.autoSelected)quranReciterStatus.textContent='Version synchronisée compatible trouvée · lecture…';
       reciterWordMinIndexes=new Map();selected.forEach(row=>{const key=Number(row[0])+':'+Number(row[1]),idx=Number(row[2]);if(!reciterWordMinIndexes.has(key)||idx<reciterWordMinIndexes.get(key))reciterWordMinIndexes.set(key,idx);});
       let firstMs=null,lastMs=null;
       if(selected.length){firstMs=Math.min(...selected.map(row=>Number(row[3])));lastMs=Math.max(...selected.map(row=>Number(row[4])));}
       else {const rows=ayahRows.filter(row=>Number(Array.isArray(row)?row[0]:(row.ayah??row.ayah_number))>=startVerse&&Number(Array.isArray(row)?row[0]:(row.ayah??row.ayah_number))<=endVerse);if(rows.length){firstMs=Math.min(...rows.map(row=>Number(Array.isArray(row)?row[1]:(row.start_ms??row.start))));lastMs=Math.max(...rows.map(row=>Number(Array.isArray(row)?row[2]:(row.end_ms??row.end))));}}
       quranReciterTimingRows=selected;
       quranReciterAudio.pause();quranReciterAudio.removeAttribute('src');
       // Si aucun minutage n'existe, demander directement à l'API un extrait exact des versets choisis.
       // L'audio ne dépend jamais de la disponibilité des repères de coloration.
       const hasExactTiming=Number.isFinite(firstMs)&&Number.isFinite(lastMs);
       const audioSource=hasExactTiming?audioUrl:(startVerse===1&&endVerse>=1?audioUrl:base+'/clip?ayah='+startVerse+'-'+endVerse);
       quranReciterAudio.src=audioSource;quranReciterAudio.playbackRate=Number(quranReciterSpeed.value)||0.85;
       stopAt=hasExactTiming?lastMs/1000:null;
       quranReciterAudio.onloadedmetadata=async()=>{
        try{
         if(hasExactTiming&&Number.isFinite(firstMs)&&firstMs>20){
          await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Positionnement audio trop lent')),10000);quranReciterAudio.addEventListener('seeked',()=>{clearTimeout(timer);resolve();},{once:true});quranReciterAudio.currentTime=firstMs/1000;});
         }
         await quranReciterAudio.play();
         quranReciterStatus.textContent='Récitation en cours · progression des lettres synchronisée avec le temps des versets.';
        }catch(error){quranReciterStatus.textContent='Le navigateur bloque la lecture automatique. Touchez Lecture sur le lecteur audio.';}
       };
       let reciterSyncFrame=0;
       const syncReciterLetters=()=>{
        const t=quranReciterAudio.currentTime*1000;
        if(stopAt!==null&&quranReciterAudio.currentTime>=stopAt+0.08){quranReciterAudio.pause();groupIndex++;void loadGroup().catch(error=>{quranReciterAutoSend=false;quranReciterStatus.textContent=error.message||'Impossible de charger la suite.';});return;}
        if(!selected.length)return;
        const active=selected.find(item=>Number(item[3])<=t&&t<Number(item[4]));
        selected.forEach(item=>{
         const ayah=Number(item[0]),word=Number(item[1]),letterIndex=Number(item[2]),startMs=Number(item[3]),endMs=Number(item[4]);
         const verseNode=quranPreview?.querySelector('.quran-live-ayah[data-quran-surah="'+currentSurah+'"][data-quran-ayah="'+ayah+'"]');
         const wordNode=verseNode?.querySelector('.quran-live-word[data-quran-word="'+word+'"]');
         if(!wordNode)return;
         const wordRows=selected.filter(row=>Number(row[0])===ayah&&Number(row[1])===word),firstLetterIndex=Math.min(...wordRows.map(row=>Number(row[2]))),indexBase=firstLetterIndex===0?0:1,localLetterIndex=letterIndex-indexBase;
         const letterNode=wordNode.querySelector('.quran-live-letter[data-quran-word-letter="'+localLetterIndex+'"]');
         if(!letterNode)return;
         const spoken=t>=endMs,current=t>=startMs&&t<endMs;
         letterNode.classList.toggle('quran-reciter-letter-spoken',spoken);letterNode.classList.toggle('quran-reciter-letter-current',current);
         letterNode.style.color=spoken?'#087443':current?'#8a4b00':'';
         letterNode.style.backgroundColor=spoken?'rgba(30,166,102,.13)':current?'#ffe08a':'';
         letterNode.style.borderRadius=spoken||current?'4px':'';
         letterNode.style.fontWeight=spoken||current?'900':'';
        });
        if(active){const verseNode=quranPreview?.querySelector('.quran-live-ayah[data-quran-surah="'+currentSurah+'"][data-quran-ayah="'+Number(active[0])+'"]');verseNode?.scrollIntoView({behavior:'auto',block:'nearest'});}
       };
       quranReciterAudio.ontimeupdate=syncReciterLetters;
       quranReciterAudio.onplay=()=>{cancelAnimationFrame(reciterSyncFrame);const frame=()=>{if(quranReciterAudio.paused||quranReciterAudio.ended)return;syncReciterLetters();reciterSyncFrame=requestAnimationFrame(frame);};reciterSyncFrame=requestAnimationFrame(frame);};
       quranReciterAudio.onpause=()=>cancelAnimationFrame(reciterSyncFrame);
       quranReciterAudio.onseeking=clearQuranReciterMarks;
       quranReciterAudio.onerror=()=>{quranReciterAutoSend=false;quranReciterStatus.textContent='Le fichier audio du réciteur ne peut pas être lu sur cet appareil ou cette connexion.';};
       quranReciterAudio.onended=()=>{if(groupIndex<groups.length-1){groupIndex++;void loadGroup().catch(error=>{quranReciterAutoSend=false;quranReciterStatus.textContent=error.message||'Impossible de charger la suite.';});}else finish();};
       quranReciterAudio.load();
      };
      await loadGroup();
     }catch(error){quranReciterAutoSend=false;quranReciterStatus.textContent=error.message||'Le lecteur n’a pas pu démarrer.';}
     finally{quranReciterPlay.disabled=false;}
    };
    quranReciterPlay?.addEventListener('click',()=>{quranReciterAutoSend=false;void playQuranReciter();});
    quranReciterSendAfterPlay?.addEventListener('click',()=>{if(!quranReciterChoice.value){quranReciterStatus.textContent='Choisissez d’abord une récitation disponible.';return;}quranReciterAutoSend=true;quranReciterFinished=false;void playQuranReciter();});
    // Après validation de la plage, lancer automatiquement le réciteur sur les versets choisis.
    lessonForm.elements.quran_ayah_end.addEventListener('change',()=>{
     if(quranMode.value!=='surah'||!quranSurah.value||!quranReciterChoice.value)return;
     const start=Number(lessonForm.elements.quran_ayah_start.value),end=Number(lessonForm.elements.quran_ayah_end.value);
     if(start>0&&end>=start)setTimeout(()=>{if(quranPreview?.querySelector('.quran-live-ayah')){quranReciterAutoSend=false;void playQuranReciter();}},300);
    });
    quranReciterStop?.addEventListener('click',()=>{quranReciterAutoSend=false;quranReciterAudio.pause();quranReciterAudio.currentTime=0;quranReciterStopAt=null;clearQuranReciterMarks();quranReciterStatus.textContent='Récitation arrêtée. Aucun envoi automatique ne sera effectué.';});
    quranReciterSpeed?.addEventListener('change',()=>{quranReciterAudio.playbackRate=Number(quranReciterSpeed.value)||0.85;});
    quranReciterStyle?.addEventListener('change',()=>{quranReciterTimingRows=[];quranReciterAutoSend=false;clearQuranReciterMarks();});
    quranReciterChoice?.addEventListener('change',()=>{quranReciterTimingRows=[];quranReciterAutoSend=false;clearQuranReciterMarks();});
    quranSurah.addEventListener('change',()=>{quranReciterTimingRows=[];quranReciterAutoSend=false;});
    // Suivi de récitation en direct : reconnaissance vocale arabe et surlignage progressif.
    const startQuranLiveFollow=manager.querySelector('#startQuranLiveFollow'),stopQuranLiveFollow=manager.querySelector('#stopQuranLiveFollow'),quranLiveFollowStatus=manager.querySelector('#quranLiveFollowStatus')||manager.querySelector('#quranLessonVoiceStatus');
    let quranSpeechRecognition=null,quranSpeechActive=false,quranSpeechCursor=0,quranLastRecognizedAtMs=null;
    let quranSpokenLetterIndexes=[],quranPreambleHeard=false,quranPreambleSkipping=false,quranSpeechTranscript=[],quranLetterTimeline=[],quranAudioRecordingStartedAt=null;
    const splitArabicLetters=value=>{
     const chars=Array.from(String(value||'').normalize('NFC')),out=[];
     for(const ch of chars){
      if(/[\u06D6-\u06ED\u06DD-\u06DF]/.test(ch))continue;
      if(/[\u0610-\u061A\u064B-\u065F\u0670]/.test(ch)&&out.length){out[out.length-1]+=ch;continue;}
      if(ch==='\u0640')continue;
      if(/\s/.test(ch)){if(out[out.length-1]!==' ')out.push(' ');continue;}
      out.push(ch);
     }
     return out;
    };
    const normalizeArabicLetters=value=>splitArabicLetters(value).filter(ch=>ch!==' ').map(ch=>ch.normalize('NFD').replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[۞۩،؛؟.!:,]/g,'')).filter(ch=>/^[\u0621-\u064A]+$/.test(ch));
    let quranProvisionalLetterIndexes=[],quranProvisionalLetterTimes=new Map();
    const highlightQuranSpokenWords=(transcript,heardAtMs=performance.now(),provisional=false)=>{
     let heard=normalizeArabicSpeechUnits(transcript);if(!heard.length)return;
     const letters=[...quranPreview.querySelectorAll('.quran-live-letter')];if(!letters.length)return;
     const expected=letters.map(el=>(normalizeArabicSpeechToken(el.textContent)||'')[0]||'');
     const joined=heard.join('');
     if(quranPreambleSkipping||joined.startsWith('اعوذ')||joined.includes('اعوذبالله')){
      if(provisional)return;
      quranPreambleHeard=true;
      const endPreamble=joined.indexOf('الرجيم');
      if(endPreamble>=0){heard=heard.slice(endPreamble+'الرجيم'.length);quranPreambleSkipping=false;}
      else{const startPreamble=joined.indexOf('اعوذبالله');if(startPreamble>=0)heard=heard.slice(startPreamble+'اعوذبالله'.length);quranPreambleSkipping=true;}
     }
     if(!heard.length){if(!provisional)quranLastRecognizedAtMs=heardAtMs;return;}
     const foundIndexes=findExactArabicLetterRun(expected,heard,quranSpeechCursor,8);
     if(!foundIndexes.length){
      quranProvisionalLetterIndexes.forEach(index=>{if(!quranSpokenLetterIndexes.includes(index))letters[index]?.classList.remove('quran-live-spoken')});
      quranProvisionalLetterIndexes=[];quranProvisionalLetterTimes.clear();return;
     }
     const cursor=foundIndexes[foundIndexes.length-1]+1;
     if(provisional){
      quranProvisionalLetterIndexes.forEach(index=>{if(!quranSpokenLetterIndexes.includes(index))letters[index]?.classList.remove('quran-live-spoken')});
      quranProvisionalLetterIndexes=foundIndexes;
      foundIndexes.forEach((index,i)=>{letters[index]?.classList.add('quran-live-spoken');if(!quranProvisionalLetterTimes.has(index)){const previous=Number.isFinite(quranLastRecognizedAtMs)?quranLastRecognizedAtMs:Math.max(quranAudioRecordingStartedAt||0,heardAtMs-Math.min(2200,Math.max(450,heard.length*105)));const span=Math.max(0,heardAtMs-previous);quranProvisionalLetterTimes.set(index,Math.max(0,Math.round(previous+span*((i+1)/Math.max(1,foundIndexes.length))-(quranAudioRecordingStartedAt||previous))));}});
      return;
     }
     quranSpeechTranscript.push(String(transcript||'').trim());
     const previous=Number.isFinite(quranLastRecognizedAtMs)?quranLastRecognizedAtMs:Math.max(quranAudioRecordingStartedAt||0,heardAtMs-Math.min(2200,Math.max(450,heard.length*105))),span=Math.max(0,heardAtMs-previous);
     foundIndexes.forEach((found,i)=>{
      letters[found]?.classList.add('quran-live-spoken');
      if(!quranSpokenLetterIndexes.includes(found))quranSpokenLetterIndexes.push(found);
      if(Number.isFinite(quranAudioRecordingStartedAt)){const at=quranProvisionalLetterTimes.has(found)?quranProvisionalLetterTimes.get(found):Math.max(0,Math.round(previous+span*((i+1)/Math.max(1,foundIndexes.length))-quranAudioRecordingStartedAt));quranLetterTimeline.push({index:found,at_ms:at});}
     });
     quranProvisionalLetterIndexes=[];quranProvisionalLetterTimes.clear();quranSpeechCursor=cursor;quranLastRecognizedAtMs=heardAtMs;
     quranPreview.querySelectorAll('.quran-live-ayah').forEach(ayah=>{const ayahLetters=[...ayah.querySelectorAll('.quran-live-letter')];ayah.classList.toggle('quran-live-ayah-spoken',ayahLetters.length>0&&ayahLetters.every(letter=>quranSpokenLetterIndexes.includes(letters.indexOf(letter))));});
     if(quranLiveFollowStatus)quranLiveFollowStatus.textContent='Suivi de récitation : un trait apparaît sous chaque verset terminé. Aucun coloriage.';
    };
    startQuranLiveFollow?.addEventListener('click',()=>{if(lessonVoiceRecorder?.state==='recording'){quranLiveFollowStatus.textContent='Le suivi vocal est déjà actif pendant cet enregistrement.';return;}
     const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
     if(!SpeechRecognition){quranLiveFollowStatus.textContent='La reconnaissance vocale en arabe n’est pas prise en charge par ce navigateur. Essayez Chrome à jour.';return;}
     if(!quranPreview.querySelector('.quran-live-letter')){quranLiveFollowStatus.textContent='Choisissez d’abord une sourate/versets ou une page pour afficher le texte.';return;}
     try{
      quranSpeechCursor=0;quranSpokenLetterIndexes=[];quranPreambleHeard=false;quranPreambleSkipping=false;quranSpeechTranscript=[];quranLetterTimeline=[];quranPreview.querySelectorAll('.quran-live-spoken').forEach(el=>el.classList.remove('quran-live-spoken'));
      quranSpeechRecognition=new SpeechRecognition();quranSpeechRecognition.lang='ar-SA';quranSpeechRecognition.continuous=true;quranSpeechRecognition.interimResults=false;quranSpeechRecognition.maxAlternatives=1;
      quranSpeechRecognition.onresult=event=>{let text='';for(let i=event.resultIndex;i<event.results.length;i++)text+=' '+event.results[i]?.[0]?.transcript||'';highlightQuranSpokenWords(text,event.timeStamp||performance.now());};
      quranSpeechRecognition.onerror=event=>{quranLiveFollowStatus.textContent='Reconnaissance vocale : '+(event.error==='not-allowed'?'autorisez le micro dans le navigateur.':event.error||'erreur');};
      quranSpeechRecognition.onend=()=>{startQuranLiveFollow.disabled=false;stopQuranLiveFollow.disabled=true;};
      quranSpeechRecognition.start();startQuranLiveFollow.disabled=true;stopQuranLiveFollow.disabled=false;quranLiveFollowStatus.textContent='Écoute en arabe… récitez à voix claire. Les mots reconnus seront colorés.';
     }catch(error){quranLiveFollowStatus.textContent='Impossible de démarrer le suivi vocal : '+(error.message||'réessayez.');}
    });
    stopQuranLiveFollow?.addEventListener('click',()=>{if(lessonVoiceRecorder?.state==='recording'||lessonVideoRecorder?.state==='recording'){quranLiveFollowStatus.textContent='Le suivi automatique reste actif jusqu’à l’arrêt de l’enregistrement.';return;}try{quranSpeechRecognition?.stop();}catch{}startQuranLiveFollow.disabled=false;stopQuranLiveFollow.disabled=true;});

     // Accès direct au programmateur Coran depuis la sous-boîte Coran de l'élève.
     if(adminView){
      const coranFolder=folderGrid.querySelector('.student-subject-folder[data-subject-folder="Coran"]');
      if(coranFolder){
       const workspace=document.createElement('section');workspace.className='student-quran-course-workspace';
       workspace.innerHTML='<div><span class="eyebrow">COURS INDIVIDUEL · CORAN</span><h6>📖 Programmer une leçon de Coran</h6><p>Choisissez une sourate et ses versets, une page ou une plage de pages du Mushaf, puis enregistrez votre vocal de professeur. La leçon sera envoyée dans cette boîte Coran.</p></div><button type="button" class="primary-btn" data-open-quran-course-composer>Ouvrir le programmateur Coran →</button>';
       const summary=coranFolder.querySelector(':scope > summary');
       if(summary)summary.insertAdjacentElement('afterend',workspace);else coranFolder.prepend(workspace);
       workspace.querySelector('[data-open-quran-course-composer]')?.addEventListener('click',()=>{
        // Le formulaire complet est déplacé DANS la sous-boîte Coran : aucun renvoi vers une autre section.
        const subjectField=lessonForm.querySelector('[name="subject"]');
        if(!subjectField||!quranFields){alert('Le formulaire de cours Coran est indisponible. Rechargez cette boîte élève.');return;}
        subjectField.value='Coran';
        subjectField.dispatchEvent(new Event('input',{bubbles:true}));
        subjectField.dispatchEvent(new Event('change',{bubbles:true}));
        quranFields.hidden=false;
        quranFields.removeAttribute('hidden');
        quranFields.style.display='grid';
        quranFields.classList.remove('quran-lesson-hidden');
        lessonForm.hidden=false;
        lessonForm.removeAttribute('hidden');
        lessonForm.style.display='grid';
        lessonForm.style.visibility='visible';
        lessonForm.style.opacity='1';
        lessonForm.style.maxHeight='none';
        lessonForm.style.overflow='visible';
        lessonForm.style.marginTop='16px';
        lessonForm.style.width='100%';
        workspace.appendChild(lessonForm);
        const status=lessonForm.querySelector('#studentLessonRecordStatus');
        if(status)status.textContent='Le formulaire est ouvert directement dans la boîte Coran de cet élève.';
        requestAnimationFrame(()=>{
         lessonForm.scrollIntoView({behavior:'smooth',block:'start'});
         lessonForm.querySelector('[name="lesson_title"]')?.focus({preventScroll:true});
        });
        // Le chargement des sourates n’empêche jamais l’ouverture ni la saisie du cours.
        void toggleQuranFields().then(()=>{
         quranFields.hidden=false;
         quranFields.style.display='grid';
         if(quranSurah.options.length<=1){
          const metas=window.tahaSurahMeta||[];
          if(metas.length)quranSurah.innerHTML='<option value="">Choisir une sourate</option>'+metas.map(x=>'<option value="'+x.number+'">'+x.number+' · '+escapeTaha(x.name)+' — '+escapeTaha(x.englishName||'')+'</option>').join('');
         }
        }).catch(error=>console.warn('Chargement des sourates :',error));
       });;
      }
     }
    const recordLessonVoice=manager.querySelector('#recordQuranLessonVoice'),voiceStatus=manager.querySelector('#quranLessonVoiceStatus');
     const discardQuranDraft=manager.querySelector('#discardQuranLessonDraft');
     discardQuranDraft?.addEventListener('click',()=>{if(lessonVoiceRecorder&&lessonVoiceRecorder.state!=='inactive'){voiceStatus.textContent='Arrêtez d’abord la récitation avant d’effacer le brouillon.';return;}lessonVoiceBlob=null;quranSpokenLetterIndexes=[];quranLetterTimeline=[];quranSpeechTranscript=[];quranSpeechCursor=0;quranProvisionalLetterIndexes=[];quranProvisionalLetterTimes.clear();quranPreview.querySelectorAll('.quran-live-spoken').forEach(el=>el.classList.remove('quran-live-spoken'));const player=lessonForm.querySelector('#quranLessonAudioPreview');if(player){player.pause();player.removeAttribute('src');player.hidden=true;}discardQuranDraft.disabled=true;voiceStatus.textContent='Enregistrement effacé. Vous pouvez recommencer sans enregistrer de leçon dans la boîte.';});
    const startQuranSpeechForRecording=()=>{
     const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
     if(!Speech){voiceStatus.textContent='La reconnaissance arabe n’est pas disponible dans ce navigateur. Le vocal sera tout de même enregistré ; le suivi automatique sera limité.';return false;}
     try{
      try{quranSpeechRecognition?.stop();}catch{}
      quranSpeechCursor=0;quranSpokenLetterIndexes=[];quranPreambleHeard=false;quranPreambleSkipping=false;quranSpeechTranscript=[];quranLetterTimeline=[];quranProvisionalLetterIndexes=[];quranProvisionalLetterTimes.clear();quranLastRecognizedAtMs=null;
      quranPreview.querySelectorAll('.quran-live-spoken').forEach(el=>el.classList.remove('quran-live-spoken'));
      quranSpeechRecognition=new Speech();quranSpeechRecognition.lang='ar-SA';quranSpeechRecognition.continuous=true;quranSpeechRecognition.interimResults=true;quranSpeechRecognition.maxAlternatives=1;
      quranSpeechActive=true;
      quranSpeechRecognition.onresult=event=>{
       let interim='';
       for(let i=event.resultIndex;i<event.results.length;i++){
        const result=event.results[i],heardText=result[0]?.transcript||'';
        if(!heardText)continue;
        if(result.isFinal)highlightQuranSpokenWords(heardText,performance.now(),false);
        else interim+=' '+heardText;
       }
       if(interim.trim())highlightQuranSpokenWords(interim,performance.now(),true);
      };
      quranSpeechRecognition.onerror=event=>{
       const fatal=['not-allowed','service-not-allowed','audio-capture','language-not-supported'].includes(event.error);
       if(fatal)quranSpeechActive=false;
       voiceStatus.textContent='Audio en cours. '+(fatal?'Suivi arabe arrêté : ':'Suivi vocal : ')+(event.error==='not-allowed'?'autorisez le microphone et la reconnaissance vocale.':event.error==='audio-capture'?'le microphone est utilisé par une autre application.':event.error||'erreur de reconnaissance');
      };
      quranSpeechRecognition.onend=()=>{
       if(quranSpeechActive&&lessonVoiceRecorder?.state==='recording'){
        setTimeout(()=>{if(!quranSpeechActive||lessonVoiceRecorder?.state!=='recording')return;try{quranSpeechRecognition.start();}catch(error){quranSpeechActive=false;voiceStatus.textContent='Audio conservé. Le suivi arabe ne peut pas redémarrer sur ce navigateur.';}},300);
       }
      };
      quranSpeechRecognition.start();voiceStatus.textContent='Micro actif : audio enregistré et suivi arabe en direct. Les lettres reconnues apparaissent en vert.';
      return true;
     }catch(error){quranSpeechActive=false;voiceStatus.textContent='Le vocal sera enregistré, mais le suivi arabe en direct est indisponible : '+(error.message||'erreur');return false;}
    };
    const stopQuranSpeechForRecording=()=>new Promise(resolve=>{
     quranSpeechActive=false;
     const recognition=quranSpeechRecognition;
     if(!recognition){resolve();return;}
     const previous=recognition.onend;
     let settled=false;
     const finish=()=>{if(settled)return;settled=true;resolve();};
     recognition.onend=event=>{try{previous?.call(recognition,event);}finally{finish();}};
     try{recognition.stop();}catch{finish();}
     setTimeout(finish,1200);
    });
    recordLessonVoice?.addEventListener('click',async()=>{
     if(lessonVoiceRecorder&&lessonVoiceRecorder.state!=='inactive'){lessonVoiceRecorder.stop();return;}
     try{
      if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Le microphone n’est pas disponible sur cet appareil.');
      if(!quranPreview.querySelector('.quran-live-letter'))throw new Error('Choisissez d’abord une sourate et ses versets.');
      lessonVoiceStream=await navigator.mediaDevices.getUserMedia({audio:true});
      const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(x=>MediaRecorder.isTypeSupported(x))||'';
      lessonVoiceRecorder=new MediaRecorder(lessonVoiceStream,mime?{mimeType:mime}:{});
      lessonVoiceChunks=[];lessonVoiceRecorder.ondataavailable=e=>{if(e.data?.size)lessonVoiceChunks.push(e.data)};
      lessonVoiceRecorder.onstop=async()=>{
       voiceStatus.textContent='Finalisation du vocal et des dernières lettres reconnues…';
       await stopQuranSpeechForRecording();
       lessonVoiceBlob=new Blob(lessonVoiceChunks,{type:lessonVoiceRecorder.mimeType||'audio/webm'});
       lessonVoiceStream?.getTracks().forEach(t=>t.stop());lessonVoiceStream=null;
       recordLessonVoice.disabled=false;recordLessonVoice.textContent='🎙️ Enregistrer une nouvelle récitation';recordLessonVoice.setAttribute('aria-pressed','false');if(discardQuranDraft)discardQuranDraft.disabled=!lessonVoiceBlob.size;
       [quranMode,quranSurah,lessonForm.elements.quran_ayah_start,lessonForm.elements.quran_ayah_end,lessonForm.elements.quran_page_start,lessonForm.elements.quran_page_end].forEach(el=>el.disabled=false);
       const audioPreview=lessonForm.querySelector('#quranLessonAudioPreview');if(audioPreview){audioPreview.src=URL.createObjectURL(lessonVoiceBlob);audioPreview.hidden=false;}
       voiceStatus.textContent=quranLetterTimeline.length?'Vocal prêt. '+quranSpokenLetterIndexes.length+' lettres reconnues et synchronisées.':'Vocal prêt et conservé. La reconnaissance arabe n’a pas synchronisé les lettres sur cet appareil ; le son sera envoyé sans coloriage automatique.';const sendLessonButton=lessonForm.querySelector('#sendStudentQuranLessonNow');if(sendLessonButton){sendLessonButton.disabled=!lessonVoiceBlob?.size;sendLessonButton.textContent='✓ Audio terminé';sendLessonButton.scrollIntoView({behavior:'smooth',block:'nearest'});}if(autoSendQuranLessonAfterStop&&lessonVoiceBlob?.size){autoSendQuranLessonAfterStop=false;requestAnimationFrame(()=>lessonForm.requestSubmit(sendLessonButton||undefined));}
      };
      quranAudioRecordingStartedAt=performance.now();quranLetterTimeline=[];if(discardQuranDraft)discardQuranDraft.disabled=true;
      lessonVoiceRecorder.start(250);
      const speechFollowStarted=startQuranSpeechForRecording();
      [quranMode,quranSurah,lessonForm.elements.quran_ayah_start,lessonForm.elements.quran_ayah_end,lessonForm.elements.quran_page_start,lessonForm.elements.quran_page_end].forEach(el=>el.disabled=true);
      recordLessonVoice.textContent='⏹ Arrêter la récitation';recordLessonVoice.setAttribute('aria-pressed','true');
      voiceStatus.textContent=speechFollowStarted?'Enregistrement et suivi arabe en direct… Récitez les versets affichés.':'Enregistrement audio actif. La reconnaissance arabe n’est pas disponible ici : le vocal sera conservé, mais les lettres ne pourront pas être synchronisées automatiquement.';
     }catch(error){voiceStatus.textContent=error.message||'Impossible de démarrer le microphone.';}
    });
    const photoInput=lessonForm.querySelector('[name="photo_file"]'),audioInput=lessonForm.querySelector('[name="audio_file"]'),photoPreview=lessonForm.querySelector('#quranLessonPhotoPreview'),audioPreview=lessonForm.querySelector('#quranLessonAudioPreview');photoInput?.addEventListener('change',()=>{const file=photoInput.files?.[0];if(photoPreview&&file){photoPreview.src=URL.createObjectURL(file);photoPreview.hidden=false;}});audioInput?.addEventListener('change',()=>{const file=audioInput.files?.[0];if(audioPreview&&file){audioPreview.src=URL.createObjectURL(file);audioPreview.hidden=false;}});
    const buildQuranReference=async fd=>{
     if(normalizeLessonFolder(fd.get('subject'))!=='Coran')return null;
     const type=String(fd.get('quran_reference_type')||'surah'),ayahs=[];
     if(type==='page'){
      const start=Number(fd.get('quran_page_start')),end=Number(fd.get('quran_page_end'));
      if(!start||!end||start<1||end>604||end<start||end-start>19)throw new Error('Choisissez une plage de 1 à 20 pages du Mushaf.');
      for(let page=start;page<=end;page++){const res=await fetch(quranApi+'/page/'+page+'/quran-uthmani');if(!res.ok)throw new Error('Impossible de charger la page '+page+' du Mushaf.');const json=await res.json();(json.data?.ayahs||[]).forEach(x=>ayahs.push({number:Number(x.number),surah_number:Number(x.surah?.number),surah_name:x.surah?.name||'',ayah_number:Number(x.numberInSurah),text:x.text||'',page:Number(page)}));}
      return {type:'page',page_start:start,page_end:end,selected_ayahs:ayahs};
     }
     const surahNumber=Number(fd.get('quran_surah_number')),meta=(window.tahaSurahMeta||[]).find(x=>Number(x.number)===surahNumber),start=Number(fd.get('quran_ayah_start')),end=Number(fd.get('quran_ayah_end'));
     if(!meta||!start||!end||start<1||end<start||end>Number(meta.numberOfAyahs))throw new Error('Vérifiez la sourate et la plage de versets.');
     const res=await fetch(quranApi+'/surah/'+surahNumber+'/quran-uthmani');if(!res.ok)throw new Error('Impossible de charger cette sourate.');
     const json=await res.json();(json.data?.ayahs||[]).filter(x=>Number(x.numberInSurah)>=start&&Number(x.numberInSurah)<=end).forEach(x=>ayahs.push({number:Number(x.number),surah_number:surahNumber,surah_name:meta.name,ayah_number:Number(x.numberInSurah),page:Number(x.page||0),text:x.text||''}));
     return {type:'surah',surah_number:surahNumber,surah_name:meta.name,ayah_start:start,ayah_end:end,ayah_count:Number(meta.numberOfAyahs),selected_ayahs:ayahs};
    };
    lessonForm.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(lessonForm),btn=lessonForm.querySelector('[type=submit]'),st=lessonForm.querySelector('#studentLessonRecordStatus');if(lessonVoiceRecorder&&lessonVoiceRecorder.state!=='inactive'){autoSendQuranLessonAfterStop=true;btn.disabled=true;st.textContent='Finalisation de l’audio et des repères lettre par lettre… La leçon sera envoyée automatiquement dès que le fichier sera prêt.';lessonVoiceRecorder.stop();return;}if(lessonVoiceBlob?.size){const readySendButton=lessonForm.querySelector('#sendStudentQuranLessonNow');if(readySendButton){readySendButton.disabled=false;readySendButton.textContent='📨 Envoyer maintenant la leçon à cet élève';}}const quranSyncMissing=normalizeLessonFolder(lessonForm.elements.subject.value)==='Coran'&&(!lessonVoiceBlob||!quranLetterTimeline.length)&&!quranReciterTimingRows.length;const selectedAudio=fd.get('audio_file');const hasSelectedQuranReciter=normalizeLessonFolder(lessonForm.elements.subject.value)==='Coran'&&!!quranReciterChoice?.value&&quranMode.value==='surah'&&Number(lessonForm.elements.quran_surah_number.value)>0&&Number(lessonForm.elements.quran_ayah_start.value)>0&&Number(lessonForm.elements.quran_ayah_end.value)>=Number(lessonForm.elements.quran_ayah_start.value);if(!lessonVoiceBlob&&(!selectedAudio||!selectedAudio.size)&&!hasSelectedQuranReciter){st.textContent='Choisissez un récitateur et des versets, ou ajoutez un vocal du professeur avant l’envoi.';return;}btn.disabled=true;st.textContent='Préparation de la leçon et de ses supports…';const uploaded=[];try{const media={};const uploadLessonFile=async(file,kind)=>{if(!file||!file.size)return null;const safeName=String(file.name||kind).replace(/[^a-zA-Z0-9._-]/g,'_'),path=studentId+'/lesson-media/'+Date.now()+'-'+kind+'-'+safeName;const result=await tahaClient.storage.from('taha-student-documents').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(result.error)throw result.error;uploaded.push(path);return {path,type:file.type||'application/octet-stream',name:file.name||safeName,size:file.size};};const photo=await uploadLessonFile(fd.get('photo_file'),'photo');let audioFile=fd.get('audio_file');if(lessonVoiceBlob)audioFile=new File([lessonVoiceBlob],'vocal-professeur.'+(lessonVoiceBlob.type.includes('mp4')?'mp4':'webm'),{type:lessonVoiceBlob.type||'audio/webm'});const audio=await uploadLessonFile(audioFile,'audio');const video=await uploadLessonFile(fd.get('video_file'),'video');const legacy=await uploadLessonFile(fd.get('media_file'),'support');if(photo){media.lesson_media_path=photo.path;media.lesson_media_type=photo.type;media.lesson_media_name=photo.name;media.lesson_media_size=photo.size;}else if(legacy){media.lesson_media_path=legacy.path;media.lesson_media_type=legacy.type;media.lesson_media_name=legacy.name;media.lesson_media_size=legacy.size;}if(audio){media.lesson_audio_path=audio.path;media.lesson_audio_type=audio.type;media.lesson_audio_name=audio.name;media.lesson_audio_size=audio.size;}if(video){media.lesson_video_path=video.path;media.lesson_video_type=video.type;media.lesson_video_name=video.name;media.lesson_video_size=video.size;}
     const quranReference=await buildQuranReference(fd);
     if(quranReference){
      // Convertir les repères MP3Quran (sourate, verset, mot, lettre, début, fin)
      // en index linéaires identiques à ceux du texte rendu dans la boîte de l'élève.
      const wordTimeline=[];
      if(quranReference.type==='surah'&&quranReciterTimingRows.length&&quranPreview){
       const previewVerses=[...quranPreview.querySelectorAll('.quran-live-ayah')];
       previewVerses.forEach(verseNode=>{
        const ayah=Number(verseNode.dataset.quranAyah);
        const wordNodes=[...verseNode.querySelectorAll('.quran-live-word')];
        wordNodes.forEach((wordNode,wordOffset)=>{
         const rows=quranReciterTimingRows.filter(row=>Number(row[0])===ayah&&Number(row[1])===wordOffset+1);
         if(!rows.length)return;
         const start=Math.min(...rows.map(row=>Number(row[3]))),end=Math.max(...rows.map(row=>Number(row[4])));
         if(Number.isFinite(start)&&Number.isFinite(end)&&end>start)wordTimeline.push({ayah,word:wordOffset+1,start_ms:start,end_ms:end});
        });
       });
      }
      quranReference.word_timeline=wordTimeline;
      quranReference.letter_timeline=Array.isArray(quranLetterTimeline)?quranLetterTimeline.filter(item=>Number.isInteger(Number(item.index))&&Number.isFinite(Number(item.at_ms))).map(item=>({index:Number(item.index),at_ms:Number(item.at_ms)})):[];
      quranReference.sync_method=quranReference.letter_timeline.length?'teacher-audio-letter-timings':wordTimeline.length?'mp3quran-word-timings':'unavailable-no-recitation-timings';
      quranReference.preamble_heard=!!quranPreambleHeard;quranReference.recognition_transcript=quranSpeechTranscript.join(' ').slice(0,4000);
     }
     if(quranReference&&quranReciterChoice){quranReference.reciter_code=quranReciterChoice.value;quranReference.reciter_name=quranSelectedReciter?.name_latin||quranSelectedReciter?.name||quranReciterPerson?.selectedOptions?.[0]?.textContent||'Réciteur choisi';quranReference.reciter_style=quranReciterStyle?.value||'murattal';quranReference.reciter_style_label=quranStyleLabels[quranReciterStyle?.value]||quranReciterStyle?.value||'Murattal';quranReference.reciter_speed=Number(quranReciterSpeed?.value)||0.85;quranReference.reciter_source='MP3Quran';}const quranLabel=quranReference?(quranReference.type==='page'?'Mushaf · pages '+quranReference.page_start+'–'+quranReference.page_end:quranReference.surah_name+' · versets '+quranReference.ayah_start+'–'+quranReference.ayah_end):null;
     const payload={student_id:studentId,lesson_date:fd.get('lesson_date'),lesson_title:fd.get('lesson_title'),subject:normalizeLessonFolder(fd.get('subject')),lesson_notes:String(fd.get('lesson_notes')||'').trim(),attendance_status:fd.get('attendance_status'),progress_percent:Number(fd.get('progress_percent')||0),created_by:currentTahaUser.id,quran_reference:quranReference,quran_reference_label:quranLabel,...media};
     const {data:created,error}=await tahaClient.from('student_lesson_records').insert(payload).select('id').single();if(error)throw error;
     let pushMessage='';try{const push=await tahaClient.functions.invoke('taha-lesson-push',{body:{lesson_id:created.id}});if(push.error)throw push.error;if(!push.data?.ok)throw new Error(push.data?.error||'Notification non confirmée');pushMessage=Number(push.data.delivered)>0?'Notification push envoyée.':'Leçon publiée ; aucun appareil élève n’est abonné aux notifications push.';}catch(pushError){console.warn('Notification de nouvelle leçon non confirmée',pushError);pushMessage='Leçon publiée ; la notification push n’a pas pu être confirmée.';}
     st.textContent='✓ Leçon enregistrée dans la boîte de l’élève avec sa date, son Mushaf, son audio et les repères de lettres. '+(quranLabel?'Référence : '+quranLabel+'. ':'')+(audio?'Vocal professeur joint. ':'')+(quranSyncMissing?'Avertissement : aucune lettre n’a été reconnue en direct. Le vocal est conservé, mais la coloration automatique restera désactivée pour cette leçon. ':'')+pushMessage;
     lessonForm.reset();lessonVoiceBlob=null;lessonVideoBlob=null;if(lessonDateField){const now=new Date();lessonDateField.value=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');}if(discardQuranDraft)discardQuranDraft.disabled=true;if(photoPreview){photoPreview.removeAttribute('src');photoPreview.hidden=true;}if(audioPreview){audioPreview.pause();audioPreview.removeAttribute('src');audioPreview.hidden=true;}quranMode.dispatchEvent(new Event('change'));void toggleQuranFields();if(voiceStatus)voiceStatus.textContent='';if(quranPreview)quranPreview.innerHTML='<b>📖 Aperçu du passage</b><p>Choisissez une sourate et les versets.</p>';await loadStudentFolder(studentId,true);await loadStudentDirectory();
    }catch(err){if(uploaded.length){const cleanup=await tahaClient.storage.from('taha-student-documents').remove(uploaded);if(cleanup.error)console.warn('Nettoyage des fichiers non associés à une leçon impossible:',cleanup.error.message);}st.textContent='Erreur : '+(err.message||'enregistrement impossible');btn.disabled=false;}});
    const exerciseForm=manager.querySelector('#studentExerciseForm');let exerciseVoiceBlob=null,exerciseVoiceRecorder=null,exerciseVoiceStream=null,exerciseVoiceChunks=[];const exerciseRecordStatus=manager.querySelector('#exerciseRecordStatus');manager.querySelector('#exerciseRecordAudio').addEventListener('click',async()=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Enregistrement vocal non pris en charge sur cet appareil.');exerciseVoiceStream=await navigator.mediaDevices.getUserMedia({audio:true});const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t))||'';exerciseVoiceRecorder=new MediaRecorder(exerciseVoiceStream,mime?{mimeType:mime}:{});exerciseVoiceChunks=[];exerciseVoiceRecorder.ondataavailable=e=>{if(e.data?.size)exerciseVoiceChunks.push(e.data)};exerciseVoiceRecorder.onstop=()=>{exerciseVoiceBlob=new Blob(exerciseVoiceChunks,{type:exerciseVoiceRecorder.mimeType||'audio/webm'});exerciseVoiceStream?.getTracks().forEach(t=>t.stop());exerciseVoiceStream=null;manager.querySelector('#exerciseRecordAudio').disabled=false;manager.querySelector('#exerciseStopAudio').disabled=true;exerciseRecordStatus.textContent='Vocal enregistré. Il sera joint à l’exercice.';};exerciseVoiceRecorder.start(500);manager.querySelector('#exerciseRecordAudio').disabled=true;manager.querySelector('#exerciseStopAudio').disabled=false;exerciseRecordStatus.textContent='Enregistrement du vocal en cours…';}catch(error){exerciseRecordStatus.textContent=error.message||'Microphone indisponible.';}});manager.querySelector('#exerciseStopAudio').addEventListener('click',()=>{if(exerciseVoiceRecorder&&exerciseVoiceRecorder.state!=='inactive')exerciseVoiceRecorder.stop();});exerciseForm.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(exerciseForm),st=manager.querySelector('#studentExerciseStatus'),btn=exerciseForm.querySelector('[type=submit]');const text=String(fd.get('instructions')||'').trim(),picked=fd.get('resource_file');if(!text&&!(picked instanceof File&&picked.size)&&!exerciseVoiceBlob){st.textContent='Écrivez une consigne ou joignez/enregistrez un vocal.';return;}btn.disabled=true;st.textContent='Envoi de l’exercice…';try{let file=picked instanceof File&&picked.size?picked:null;if(!file&&exerciseVoiceBlob)file=new File([exerciseVoiceBlob],'consigne-vocale.'+(exerciseVoiceBlob.type.includes('mp4')?'mp4':'webm'),{type:exerciseVoiceBlob.type||'audio/webm'});let resource={};if(file){const path=studentId+'/exercises/prompts/'+Date.now()+'-'+file.name.replace(/[^a-zA-Z0-9._-]/g,'_');const up=await tahaClient.storage.from('taha-student-documents').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(up.error)throw up.error;resource={resource_path:path,resource_type:file.type||'application/octet-stream',resource_name:file.name,resource_size:file.size};}const {data:created,error}=await tahaClient.from('student_exercise_assignments').insert({student_id:studentId,title:fd.get('title'),subject:fd.get('subject')||null,instructions:text||'Écoutez le vocal du professeur et réalisez le travail demandé.',max_score:Number(fd.get('max_score')||20),status:'published',exercise_type:fd.get('exercise_type')||'written',created_by:currentTahaUser.id,...resource}).select('id').single();if(error)throw error;st.textContent='Exercice enregistré. Envoi de la notification à l’élève…';let pushMessage='';try{const push=await tahaClient.functions.invoke('taha-exercise-push',{body:{event:'assigned',assignment_id:created.id}});if(push.error)throw push.error;pushMessage=Number(push.data?.delivered||0)>0?' Notification envoyée au(x) appareil(s) inscrit(s).':' Exercice publié ; aucun téléphone élève n’est encore inscrit aux notifications push.';}catch(pushError){console.warn('Notification nouvel exercice non envoyée',pushError);pushMessage=' Exercice publié, mais la notification push n’a pas pu être confirmée.';}st.textContent='Exercice envoyé à l’élève.'+pushMessage;exerciseForm.reset();exerciseVoiceBlob=null;exerciseRecordStatus.textContent='';await loadStudentFolder(studentId,true);}catch(err){st.textContent='Erreur : '+err.message;btn.disabled=false;}});
    let recorder=null,recorderStream=null,recorderChunks=[];
    const stopBtn=manager.querySelector('#studentStopRecording'),recStatus=manager.querySelector('#studentRecorderStatus');
    const startRecording=async kind=>{try{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Enregistrement non pris en charge par ce navigateur.');recorderStream=await navigator.mediaDevices.getUserMedia(kind==='video'?{audio:true,video:true}:{audio:true});const types=kind==='video'?['video/mp4','video/webm;codecs=vp8,opus','video/webm']:['audio/mp4','audio/webm;codecs=opus','audio/webm'];const mime=types.find(t=>MediaRecorder.isTypeSupported(t))||'';recorder=new MediaRecorder(recorderStream,mime?{mimeType:mime}:{});recorderChunks=[];recorder.ondataavailable=e=>{if(e.data?.size)recorderChunks.push(e.data)};recorder.onstop=async()=>{try{const type=recorder.mimeType||(kind==='video'?'video/webm':'audio/webm'),blob=new Blob(recorderChunks,{type}),ext=type.includes('mp4')?'mp4':'webm',path=studentId+'/lesson-media/'+Date.now()+'-enregistrement.'+ext;const up=await tahaClient.storage.from('taha-student-documents').upload(path,blob,{contentType:type,upsert:false});if(up.error)throw up.error;const audio=kind==='audio';const payload={student_id:studentId,lesson_date:new Date().toISOString().slice(0,10),lesson_title:audio?'Enregistrement audio':'Enregistrement vidéo',subject:'Cours TAHA',lesson_notes:'Enregistrement réalisé depuis le dossier élève.',progress_percent:0,created_by:currentTahaUser.id,...(audio?{lesson_audio_path:path,lesson_audio_type:type,lesson_audio_name:'Enregistrement audio.'+ext,lesson_audio_size:blob.size}:{lesson_media_path:path,lesson_media_type:type,lesson_media_name:'Enregistrement vidéo.'+ext,lesson_media_size:blob.size})};const {error}=await tahaClient.from('student_lesson_records').insert(payload);if(error)throw error;recStatus.textContent='Enregistrement sauvegardé dans le dossier.';await loadStudentFolder(studentId,true);}catch(err){recStatus.textContent='Erreur de sauvegarde : '+err.message;}finally{recorderStream?.getTracks().forEach(t=>t.stop());recorder=null;recorderStream=null;stopBtn.disabled=true;}};recorder.start(1000);stopBtn.disabled=false;recStatus.textContent='Enregistrement en cours…';}catch(err){recStatus.textContent=err.message;}};
    manager.querySelector('#studentRecordAudio').addEventListener('click',()=>startRecording('audio'));manager.querySelector('#studentRecordVideo').addEventListener('click',()=>startRecording('video'));stopBtn.addEventListener('click',()=>{if(recorder&&recorder.state!=='inactive')recorder.stop();});
   }
  }
 }



 // Les horaires sont gérés dans le panneau personnel de cette boîte pédagogique.
 const progressBox=$('progressLinks'),surahMeta=window.tahaSurahMeta||[];
 if(progressBox){progressBox.innerHTML=progress.data?.length?'<div class="progress-links">'+progress.data.map(x=>{const no=Number(x.surah_number)||0,surah=surahMeta.find(m=>m.number===no),total=Number(surah?.numberOfAyahs)||0,end=Number(x.ayah_end)||0,pct=total&&end?Math.min(100,Math.round(end/total*100)):0;return '<div class="progress-link-row"><div><b>'+(no?'Sourate '+no+' · ':'')+escapeTaha(x.surah_name||surah?.englishName||'Coran')+'</b><small>Versets '+escapeTaha(x.ayah_start||'—')+' à '+escapeTaha(x.ayah_end||'—')+' · '+pct+'% de la sourate · '+escapeTaha(x.progress_status||'')+'</small></div><button class="text-btn" data-open-surah="'+escapeTaha(x.surah_name||'')+'" data-open-surah-number="'+no+'">Ouvrir la sourate</button></div>'}).join('')+'</div>':'<p class="empty-state">Aucune progression enregistrée.</p>';progressBox.querySelectorAll('[data-open-surah]').forEach(b=>b.addEventListener('click',async()=>{const name=b.dataset.openSurah,no=Number(b.dataset.openSurahNumber)||0;const sel=$('surahSelect');const option=no?[...sel.options].find(o=>Number(o.value)===no):[...sel.options].find(o=>o.text.toLocaleLowerCase().includes(name.toLocaleLowerCase()));if(option){sel.value=option.value;await showSurah();$('quran').scrollIntoView({behavior:'smooth'})}else{$('quran').scrollIntoView({behavior:'smooth'});$('quranReader').innerHTML='<p>Choisissez la sourate « '+escapeTaha(name||no)+' » dans la liste du Coran.</p>'}}))}
 const docBox=$('documentLinks');
 if(docBox&&docs.data?.length){docBox.innerHTML='<ul>'+docs.data.map(x=>'<li><a href="#" data-docpath="'+escapeTaha(x.file_path)+'" data-doctitle="'+escapeTaha(x.title)+'">'+escapeTaha(x.title)+'</a></li>').join('')+'</ul>';docBox.querySelectorAll('[data-docpath]').forEach(a=>a.addEventListener('click',async ev=>{ev.preventDefault();a.textContent='Ouverture…';try{const {data,error}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(a.dataset.docpath,3600,{download:false});if(error)throw error;const reader=$('tahaBookReader');if(reader){$('tahaBookReaderTitle').textContent=a.dataset.doctitle||'Document';reader.hidden=false;reader.scrollIntoView({behavior:'smooth',block:'start'});}await openTahaPdfInSite(data.signedUrl);}catch(err){a.textContent=a.dataset.doctitle||'Document';alert('Impossible d’ouvrir le document : '+(err.message||'erreur inconnue'));}finally{a.textContent=a.dataset.doctitle||a.textContent;}}))}

 

 // Pointage élève : choix Présent / Absent uniquement pendant le créneau de cours.
 if(!adminView&&folderGrid){
  const attendanceArticle=[...folderGrid.querySelectorAll('article')].find(article=>article.querySelector('h4')?.textContent.trim()==='Présences et retards');
  if(attendanceArticle){
   const checkin=document.createElement('section');checkin.className='taha-attendance-checkin';
   const now=new Date(),dayNames=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
   const todayKey=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
   const normalizeDay=value=>String(value||'').toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
   const todayName=dayNames[now.getDay()];
   const todaySchedules=(schedules.data||[]).filter(item=>{
    const day=normalizeDay(item.lesson_day),anchor=item.class_date?String(item.class_date).slice(0,10):'';
    if(item.is_recurring){
     const end=item.recurrence_end_date?String(item.recurrence_end_date).slice(0,10):'';
     return day===todayName&&(!anchor||todayKey>=anchor)&&(!end||todayKey<=end);
    }
    return anchor?anchor===todayKey:day===todayName;
   }).sort((x,y)=>String(x.start_at||'').localeCompare(String(y.start_at||'')));
   const todayAttendance=(attendance.data||[]).find(row=>String(row.lesson_date||'').slice(0,10)===todayKey&&!row.course_id);
   const timeDate=(value,fallback)=>{const parts=String(value||fallback).slice(0,5).split(':').map(Number);return new Date(now.getFullYear(),now.getMonth(),now.getDate(),parts[0]||0,parts[1]||0,0,0)};
   const isCheckinOpen=item=>{
    const start=timeDate(item.start_at,'09:00'),end=item.end_at?timeDate(item.end_at,''):new Date(start.getTime()+60*60000);
    return now>=new Date(start.getTime()-15*60000)&&now<=new Date(end.getTime()+60*60000);
   };
   const currentSchedule=todaySchedules.find(isCheckinOpen)||todaySchedules.find(item=>timeDate(item.start_at,'09:00')>now)||todaySchedules[todaySchedules.length-1];
   const attendanceLabel=todayAttendance?.status==='present'?'Présent':todayAttendance?.status==='absent'?'Absent':todayAttendance?.status==='late'?'En retard':todayAttendance?.status==='excused'?'Excusé':'Pas encore pointé';
   checkin.innerHTML='<div class="taha-attendance-checkin-head"><span class="eyebrow">POINTAGE DU JOUR</span><b>Confirmez votre présence au cours</b><small>'+todayKey.split('-').reverse().join('/')+'</small></div><div class="taha-attendance-checkin-state" role="status">'+(todayAttendance?'Votre dernier choix : <strong>'+attendanceLabel+'</strong>.':'Aucun pointage enregistré pour aujourd’hui.')+'</div>';
   if(!currentSchedule){
    checkin.insertAdjacentHTML('beforeend','<p class="taha-attendance-checkin-hint">Aucun cours n’est programmé aujourd’hui. Le pointage sera disponible à l’heure de votre prochain cours.</p>');
   }else{
    const start=timeDate(currentSchedule.start_at,'09:00'),end=currentSchedule.end_at?timeDate(currentSchedule.end_at,''):new Date(start.getTime()+60*60000);
    const openAt=new Date(start.getTime()-15*60000),closeAt=new Date(end.getTime()+60*60000);
    const label=escapeTaha(currentSchedule.title||'Cours TAHA ACADEMY');
    checkin.insertAdjacentHTML('beforeend','<p class="taha-attendance-checkin-course"><b>'+label+'</b><span>'+escapeTaha(String(currentSchedule.start_at||'').slice(0,5))+(currentSchedule.end_at?' – '+escapeTaha(String(currentSchedule.end_at).slice(0,5)):'')+'</span></p>');
    if(now<openAt){
     const minutes=Math.max(1,Math.ceil((openAt-now)/60000));
     checkin.insertAdjacentHTML('beforeend','<p class="taha-attendance-checkin-hint">Le pointage ouvrira 15 minutes avant le cours, dans environ '+minutes+' minute(s).</p>');
    }else if(now>closeAt){
     checkin.insertAdjacentHTML('beforeend','<p class="taha-attendance-checkin-hint">Le créneau de pointage de ce cours est terminé.</p>');
    }else{
     checkin.insertAdjacentHTML('beforeend','<p class="taha-attendance-checkin-hint">Choisissez votre situation. Votre professeur sera averti.</p><div class="taha-attendance-checkin-actions"><button type="button" data-attendance-self="present">✓ Je suis présent</button><button type="button" data-attendance-self="absent">✕ Je suis absent</button></div><small class="taha-attendance-checkin-feedback" role="status" aria-live="polite"></small>');
     checkin.querySelectorAll('[data-attendance-self]').forEach(button=>button.addEventListener('click',async()=>{
      const status=button.dataset.attendanceSelf,buttons=[...checkin.querySelectorAll('[data-attendance-self]')],feedback=checkin.querySelector('.taha-attendance-checkin-feedback');
      buttons.forEach(b=>b.disabled=true);feedback.textContent='Enregistrement du pointage…';
      try{
       const existing=await tahaClient.from('attendance').select('id').eq('student_id',studentId).eq('lesson_date',todayKey).is('course_id',null).order('created_at',{ascending:false}).limit(1).maybeSingle();
       if(existing.error)throw existing.error;
       let saved;
       const payload={status,note:'Pointage confirmé par l’élève depuis sa boîte TAHA ACADEMY.'};
       if(existing.data)saved=await tahaClient.from('attendance').update(payload).eq('id',existing.data.id).select('id').single();
       else saved=await tahaClient.from('attendance').insert({student_id:studentId,lesson_date:todayKey,...payload}).select('id').single();
       if(saved.error)throw saved.error;
       let notificationText='Le pointage est enregistré.';
       try{
        const {data:sessionData}=await tahaClient.auth.getSession(),token=sessionData?.session?.access_token;
        if(!token)throw new Error('Session expirée');
        const response=await fetch(TAHA_SUPABASE_URL+'/functions/v1/taha-spiritual-push',{method:'POST',headers:{'Content-Type':'application/json','apikey':TAHA_SUPABASE_KEY,'Authorization':'Bearer '+token},body:JSON.stringify({action:'attendance_submitted',attendance_id:saved.data.id})});
        const result=await response.json().catch(()=>({}));
        if(!response.ok||result.error)throw new Error(result.error||'Notification non confirmée');
        notificationText+=Number(result.delivered)>0?' Le professeur a été notifié sur ses appareils abonnés.':' Le pointage est visible dans sa boîte TAHA.';
       }catch(pushError){notificationText+=' La notification push n’a pas pu être confirmée, mais le pointage reste enregistré dans le dossier.';}
       feedback.textContent=notificationText;
       await loadStudentFolder(studentId,false);
      }catch(error){feedback.textContent='Impossible d’enregistrer : '+(error.message||'erreur inconnue');buttons.forEach(b=>b.disabled=false);}
     }));
    }
   }
   attendanceArticle.insertBefore(checkin,attendanceArticle.children[1]||null);
  }
 }

 const declaration=$('studentPaymentDeclaration');
 if(declaration){const currency=declaration.querySelector('[name="currency"]'),currencyLabel=declaration.querySelector('#paymentCurrencyLabel');if(currency&&currencyLabel)currency.addEventListener('change',()=>{currencyLabel.textContent=currency.value;const amountLabel=declaration.querySelector('[name="amount"]');if(amountLabel)amountLabel.placeholder='Saisir le montant réellement envoyé en '+currency.value;});const month=declaration.querySelector('[name="payment_month"]');if(month)month.value=new Date().toISOString().slice(0,7)+'-01';declaration.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(declaration),status=$('paymentDeclarationStatus'),button=declaration.querySelector('button[type="submit"]');button.disabled=true;status.textContent='Enregistrement de votre déclaration…';let receipt={};const receiptFile=fd.get('receipt_file');if(receiptFile instanceof File&&receiptFile.size){if(!['application/pdf','image/jpeg','image/png','image/webp'].includes(receiptFile.type)){status.textContent='Le justificatif doit être une image JPG, PNG, WebP ou un PDF.';button.disabled=false;return;}if(receiptFile.size>15*1024*1024){status.textContent='Le justificatif ne doit pas dépasser 15 Mo.';button.disabled=false;return;}const safeName=receiptFile.name.replace(/[^a-zA-Z0-9._-]/g,'_'),path=studentId+'/payments/'+Date.now()+'-'+safeName;let upload;try{upload=await tahaClient.storage.from('taha-student-documents').upload(path,receiptFile,{contentType:receiptFile.type,upsert:false});}catch(uploadError){status.textContent='Envoi du justificatif impossible : '+(uploadError.message||'erreur inconnue');button.disabled=false;return;}if(upload.error){status.textContent='Envoi du justificatif impossible : '+upload.error.message;button.disabled=false;return;}receipt={receipt_path:path,receipt_name:receiptFile.name,receipt_type:receiptFile.type,receipt_size:receiptFile.size};}const {data:paymentRow,error}=await tahaClient.from('payments').insert({student_id:studentId,amount:Number(fd.get('amount')),currency:fd.get('currency')||'XOF',payment_month:fd.get('payment_month'),payment_method:fd.get('payment_method')||'Wave',provider:fd.get('payment_method')||'Wave',transaction_reference:fd.get('transaction_reference')||null,reference:fd.get('transaction_reference')||null,payment_note:fd.get('payment_note')||null,payment_category:'monthly',status:'pending',created_by:currentTahaUser.id,...receipt}).select('id').single();if(error){if(receipt.receipt_path)await tahaClient.storage.from('taha-student-documents').remove([receipt.receipt_path]);status.textContent='Erreur : '+error.message;button.disabled=false;return}let pushNotice='';try{const {data:sessionData}=await tahaClient.auth.getSession();const token=sessionData?.session?.access_token;if(!token)throw new Error('Session expirée');const pushResponse=await fetch(TAHA_SUPABASE_URL+'/functions/v1/taha-spiritual-push',{method:'POST',headers:{'Content-Type':'application/json','apikey':TAHA_SUPABASE_KEY,'Authorization':'Bearer '+token},body:JSON.stringify({action:'payment_submitted',payment_id:paymentRow.id})});const pushResult=await pushResponse.json().catch(()=>({}));if(!pushResponse.ok||pushResult.error)throw new Error(pushResult.error||'Notification non confirmée');pushNotice=Number(pushResult.delivered)>0?'Notification envoyée aux appareils du professeur abonnés.':'Aucun appareil du professeur n’a confirmé la notification push ; l’alerte instantanée reste disponible lorsque son espace TAHA est ouvert.';}catch(pushError){pushNotice='La déclaration est enregistrée, mais la notification push n’a pas pu être confirmée. Le professeur la verra dans sa réception TAHA.';}status.textContent='Déclaration enregistrée et en attente de vérification. '+pushNotice+' Le paiement sera validé après contrôle du transfert réel.';await loadStudentFolder(studentId,false)})}
 const studentDocForm=$('studentFolder').querySelector('#studentDocumentUpload');
 if(studentDocForm){studentDocForm.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(studentDocForm),file=fd.get('file'),title=String(fd.get('title')||'').trim(),status=studentDocForm.querySelector('[role=status]'),button=studentDocForm.querySelector('[type=submit]');if(!(file instanceof File)||!file.size){status.textContent='Choisissez un document PDF.';return;}if(file.type!=='application/pdf'&&!/\.pdf$/i.test(file.name)){status.textContent='Seuls les fichiers PDF sont acceptés dans cette boîte.';return;}if(file.size>20*1024*1024){status.textContent='Le PDF ne doit pas dépasser 20 Mo.';return;}button.disabled=true;status.textContent='Envoi du document…';let path='';try{const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_');path=studentId+'/documents/'+Date.now()+'-'+safeName;const upload=await tahaClient.storage.from('taha-student-documents').upload(path,file,{contentType:'application/pdf',upsert:false});if(upload.error)throw upload.error;const {error}=await tahaClient.from('student_documents').insert({student_id:studentId,title,file_path:path,file_type:'application/pdf',category:'autre',description:null,uploaded_by:currentTahaUser.id});if(error)throw error;status.textContent='Document enregistré dans votre dossier.';await loadStudentFolder(studentId,false);}catch(error){if(path)await tahaClient.storage.from('taha-student-documents').remove([path]);status.textContent='Envoi impossible : '+error.message;button.disabled=false;}});}
 const receiptButtons=$('studentFolder').querySelectorAll('[data-payment-receipt]');
 receiptButtons.forEach(button=>button.addEventListener('click',async()=>{button.disabled=true;const original=button.textContent;button.textContent='Ouverture…';try{const {data,error}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(button.dataset.paymentReceipt,300);if(error)throw error;const type=button.dataset.paymentReceiptType||'application/octet-stream';if(type==='application/pdf')await openTahaPdfInSite(data.signedUrl);else{const win=window.open('about:blank','_blank');if(win)win.location.href=data.signedUrl;else location.href=data.signedUrl;}}catch(error){alert('Justificatif indisponible : '+error.message);}finally{button.disabled=false;button.textContent=original;}}));
 if(adminView){
  const msg=$('folderAdminMessage');
  const bindForm=(id,fn)=>$('studentFolder').querySelector('#'+id)?.addEventListener('submit',async ev=>{ev.preventDefault();msg.textContent='Enregistrement…';try{await fn(new FormData(ev.currentTarget));msg.textContent='Enregistré.';await loadStudentFolder(studentId,true)}catch(err){msg.textContent='Erreur : '+err.message}});
  bindForm('editStudentForm',async fd=>{const age=fd.get('age');const firstName=String(fd.get('first_name')||'').trim(),lastName=String(fd.get('last_name')||'').trim();const payload={first_name:firstName||null,last_name:lastName||null,full_name:(firstName||lastName)?[firstName,lastName].filter(Boolean).join(' '):fd.get('full_name').trim(),address:fd.get('address')||null,city:fd.get('city')||null,region:fd.get('region')||null,country:fd.get('country')||'Sénégal',emergency_contact_name:fd.get('emergency_contact_name')||null,emergency_contact_phone:fd.get('emergency_contact_phone')||null,registration_fee:Number(fd.get('registration_fee')||0),registration_status:fd.get('registration_status')||'pending',age:age?Number(age):null,date_of_birth:fd.get('date_of_birth')||null,class_level:fd.get('class_level')||null,email:fd.get('email')||null,phone:fd.get('phone')||null,guardian_name:fd.get('guardian_name')||null,guardian_phone:fd.get('guardian_phone')||null,start_date:fd.get('start_date')||null,student_code:fd.get('student_code')||null,login_email:fd.get('login_email')||null,preferred_language:fd.get('preferred_language'),status:fd.get('status')};const photo=fd.get('student_photo');if(photo&&photo.size){if(!photo.type.startsWith('image/'))throw new Error('Choisissez un fichier image.');if(photo.size>5*1024*1024)throw new Error('La photo doit faire 5 Mo maximum.');const safeName=photo.name.replace(/[^a-zA-Z0-9._-]/g,'_');const path=studentId+'/'+Date.now()+'-'+safeName;const {error:uploadError}=await tahaClient.storage.from('student-photos').upload(path,photo,{upsert:false,contentType:photo.type});if(uploadError)throw uploadError;payload.photo_path=path;}const {error}=await tahaClient.from('students').update(payload).eq('id',studentId);if(error)throw error});
  bindForm('noteForm',async fd=>{const {error}=await tahaClient.from('student_notes').insert({student_id:studentId,title:fd.get('title'),body:fd.get('body'),created_by:currentTahaUser.id});if(error)throw error});
  bindForm('progressForm',async fd=>{const {error}=await tahaClient.from('student_progress').insert({student_id:studentId,subject:fd.get('subject'),surah_number:fd.get('surah_number')?Number(fd.get('surah_number')):null,surah_name:fd.get('surah_name')||null,ayah_start:fd.get('ayah_start')?Number(fd.get('ayah_start')):null,ayah_end:fd.get('ayah_end')?Number(fd.get('ayah_end')):null,lesson_title:fd.get('lesson_title')||null,progress_status:fd.get('progress_status'),teacher_note:fd.get('teacher_note')||null,updated_by:currentTahaUser.id});if(error)throw error});
  bindForm('paymentForm',async fd=>{const status=fd.get('status');const {error}=await tahaClient.from('payments').insert({student_id:studentId,amount:Number(fd.get('amount')),currency:'XOF',payment_month:fd.get('payment_month'),due_date:fd.get('due_date')||null,payment_method:fd.get('payment_method'),payment_category:fd.get('payment_category')||'monthly',provider:['Wave','Orange Money'].includes(fd.get('payment_method'))?fd.get('payment_method'):null,transaction_reference:fd.get('transaction_reference')||null,status,validated_at:status==='paid'?new Date().toISOString():null,created_by:currentTahaUser.id});if(error)throw error});
  bindForm('monthlyRecordForm',async fd=>{const month=fd.get('record_month');const recordMonth=month?month.slice(0,7)+'-01':null;const {error}=await tahaClient.from('student_monthly_records').upsert({student_id:studentId,record_month:recordMonth,subject:fd.get('subject')||null,lessons:fd.get('lessons')||'',exercises:fd.get('exercises')||'',assessment:fd.get('assessment')||'',score:fd.get('score')?Number(fd.get('score')):null,homework:fd.get('homework')||'',teacher_observation:fd.get('teacher_observation')||'',recorded_by:currentTahaUser.id,updated_at:new Date().toISOString()},{onConflict:'student_id,record_month'});if(error)throw error});
  bindForm('feeForm',async fd=>{const {error}=await tahaClient.from('students').update({monthly_fee:Number(fd.get('monthly_fee')),fee_due_day:Number(fd.get('fee_due_day')),fee_currency:'XOF'}).eq('id',studentId);if(error)throw error});
  bindForm('documentForm',async fd=>{const file=fd.get('file'),title=String(fd.get('title')||file?.name||'Document').trim();if(!(file instanceof File)||!file.size)throw new Error('Choisissez un document dans votre téléphone.');if(file.size>25*1024*1024)throw new Error('Le fichier dépasse 25 Mo.');const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_'),path=studentId+'/documents/'+Date.now()+'-'+safeName;const {error:up}=await tahaClient.storage.from('taha-student-documents').upload(path,file,{upsert:false,contentType:file.type||'application/octet-stream'});if(up)throw up;const {error}=await tahaClient.from('student_documents').insert({student_id:studentId,title,file_path:path,file_type:file.type||'application/octet-stream',category:'pedagogique',description:String(fd.get('description')||'').trim()||null,uploaded_by:currentTahaUser.id});if(error){await tahaClient.storage.from('taha-student-documents').remove([path]);throw error;}await loadStudentFolder(studentId,true);await loadStudentDirectory();});
 }
 const documentVoiceButton=$('studentFolder').querySelector('#documentVoiceRecord');
 if(documentVoiceButton&&adminView){
  let voiceRecorder=null,voiceStream=null,voiceChunks=[];
  documentVoiceButton.addEventListener('click',async()=>{
   const status=$('documentVoiceStatus');
   if(!voiceRecorder){
    try{
     if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw new Error('Enregistrement vocal non pris en charge par ce navigateur. Utilisez le sélecteur de fichier audio.');
     voiceStream=await navigator.mediaDevices.getUserMedia({audio:true});
     const mime=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(type=>MediaRecorder.isTypeSupported(type))||'';
     voiceRecorder=new MediaRecorder(voiceStream,mime?{mimeType:mime}:{});
     voiceChunks=[];voiceRecorder.ondataavailable=e=>{if(e.data?.size)voiceChunks.push(e.data)};
     voiceRecorder.onstop=async()=>{
      voiceStream?.getTracks().forEach(track=>track.stop());voiceStream=null;
      const type=voiceRecorder?.mimeType||'audio/webm',blob=new Blob(voiceChunks,{type}),ext=type.includes('mp4')?'m4a':'webm',path=studentId+'/documents/'+Date.now()+'-vocal.'+ext;
      documentVoiceButton.disabled=true;status.textContent='Enregistrement terminé : sauvegarde du vocal…';
      try{const up=await tahaClient.storage.from('taha-student-documents').upload(path,blob,{contentType:type,upsert:false});if(up.error)throw up.error;const {error}=await tahaClient.from('student_documents').insert({student_id:studentId,title:'Message vocal · '+new Date().toLocaleString('fr-FR'),file_path:path,file_type:type,category:'vocal',description:'Vocal enregistré depuis la boîte Documents.',uploaded_by:currentTahaUser.id});if(error){await tahaClient.storage.from('taha-student-documents').remove([path]);throw error;}status.textContent='✓ Vocal enregistré dans la boîte Documents de cet élève.';await loadStudentFolder(studentId,true);await loadStudentDirectory();}
      catch(error){status.textContent='Échec de sauvegarde du vocal : '+error.message;documentVoiceButton.disabled=false;}
      finally{voiceRecorder=null;voiceChunks=[];}
     };
     voiceRecorder.start(500);documentVoiceButton.textContent='⏹ Arrêter et enregistrer';status.textContent='Enregistrement vocal en cours. Appuyez sur Arrêter pour sauvegarder.';
    }catch(error){status.textContent=error.message;voiceStream?.getTracks().forEach(track=>track.stop());voiceStream=null;voiceRecorder=null;}
   }else{documentVoiceButton.disabled=true;documentVoiceButton.textContent='Sauvegarde…';voiceRecorder.stop();}
  });
 }
 $('studentFolder').querySelectorAll('[data-open-student-document]').forEach(button=>button.addEventListener('click',async()=>{
  button.disabled=true;const label=button.textContent;button.textContent='Ouverture…';
  try{const {data,error}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(button.dataset.openStudentDocument,300);if(error)throw error;const type=button.dataset.documentType||'';if(type==='application/pdf')await openTahaPdfInSite(data.signedUrl);else{const win=window.open('about:blank','_blank');if(win)win.location.href=data.signedUrl;else window.location.href=data.signedUrl;}}
  catch(error){alert('Ouverture du document impossible : '+error.message);}
  finally{button.disabled=false;button.textContent=label;}
 }));
 $('studentFolder').querySelector('#backStudentList')?.addEventListener('click',()=>loadStudentDirectory());
 $('studentFolder').querySelector('#enableClassReminders')?.addEventListener('click',async()=>{const status=$('reminderStatus');localStorage.setItem('tahaStudentReminders_'+studentId,'yes');const pushReady=await activateTahaBackgroundPush(status);if(pushReady){if(adminView)localStorage.setItem('tahaAdminRemindersEnabled','yes');const localItems=adminView?(window.tahaAdminSchedules||[]):(schedules.data||[]),localStudents=adminView?(window.tahaAdminStudents||[]):[{id:studentId,full_name:s.full_name}];const count=await activateTahaNotifications(localItems,localStudents,status);status.textContent='Notifications en arrière-plan activées. '+count+' rappel(s) sonore(s) local(aux) programmé(s) lorsque TAHA reste ouvert. Le téléphone utilisera aussi le son et la vibration configurés pour ses notifications.';}});
 if(!adminView&&localStorage.getItem('tahaStudentReminders_'+studentId)==='yes'&&typeof Notification!=='undefined'&&Notification.permission==='granted')scheduleTahaCourseAlerts(schedules.data||[],[{id:studentId,full_name:s.full_name}]);
 // Tableau de bord unifié : les rubriques sont rangées en espaces dédiés, pour le professeur et l'élève.
 if(folderGrid){
  const all=[...folderGrid.children];
  const pick=titles=>all.filter(node=>titles.includes(node.querySelector('h4')?.textContent?.trim()));
  const messagesPanel=folderRoot.querySelector('#student-box-messages');
  const accessCard=folderGrid.querySelector('.student-access-admin-card');
  const toolsPanel=folderRoot.querySelector('.folder-admin-tools');
  const timetableTracker=folderRoot.querySelector('.student-timetable-tracker');
  const messengerPanel=document.createElement('section');messengerPanel.className='student-box-section taha-student-messenger-entry';
  messengerPanel.innerHTML='<div class="taha-messages-heading"><span class="eyebrow">MESSAGERIE PRIVÉE · ÉLÈVES · FORUM · VOCAL</span><h4>TAHA Messenger</h4><p>'+(adminView?'Ouvrez la conversation privée avec cet élève pour répondre à ses questions et écouter ses messages vocaux.':'Accédez à toutes vos discussions privées, retrouvez les élèves TAHA, consultez vos messages et participez au forum collectif.')+'</p></div><button type="button" class="primary-btn" data-student-box-messenger>'+(adminView?'💬 Ouvrir la conversation de cet élève':'💬 Ouvrir TAHA Messenger · toutes mes discussions')+'</button><p class="taha-message-status" data-messenger-status role="status">Vos discussions privées, contacts, statuts et forum seront accessibles dans TAHA Messenger.</p>';
  const definitions=[
   {key:'profile',title:'Inscription et profil',description:'Identité, coordonnées, informations d’inscription et accès personnel.',icon:'👤',match:['Informations'],extra:[accessCard,toolsPanel]},
   {key:'subjects',title:'Matières et progression',description:'Matières étudiées, sourates, bilans mensuels et observations.',icon:'📚',match:['Sourates et progression','Suivi mensuel des études','Leçons et observations']},
   {key:'schedule',title:'Emploi du temps',description:'Cours programmés, jours, horaires et rappels.',icon:'🗓️',match:['Emploi du temps et cours en ligne'],extra:[timetableTracker]},
   {key:'lessons',title:'Leçons',description:'Toutes les leçons classées par matière et par date.',icon:'📖',match:[],extra:[lessonSection]},
   {key:'exercises',title:'Exercices et évaluations',description:'Consignes, vocaux du professeur, réponses et corrections.',icon:'✍️',match:['Exercices et évaluations']},
   {key:'media',title:'Audios, vidéos et photos',description:'Bibliothèque des enregistrements et supports multimédias.',icon:'🎧',match:['Bibliothèque des médias de cet élève']},
   {key:'payments',title:'Paiements mensuels',description:'Historique des mois payés, en attente ou à régulariser.',icon:'💳',match:['Suivi des paiements']},
   {key:'attendance',title:'Présences',description:'Présences, absences, retards et justificatifs.',icon:'✓',match:['Présences et retards']},
   {key:'documents',title:'Documents',description:'Fichiers et supports transmis pour cet élève.',icon:'📁',match:['Documents']},
   {key:'messages',title:'Messages privés',description:'Conversation individuelle entre le professeur et l’élève.',icon:'✉️',extra:[messagesPanel]},
   {key:'messenger',title:'TAHA Messenger',description:'Messages privés, réponses de l’administration et messages vocaux.',icon:'💬',extra:[messengerPanel]}
  ];
  const home=document.createElement('section');home.className='taha-student-home';home.id='tahaStudentHome';
  home.innerHTML='<div class="taha-student-home-heading"><span class="eyebrow">'+(adminView?'GESTION INDIVIDUELLE · TAHA ACADEMY':'ESPACE PERSONNEL · TAHA ACADEMY')+'</span><h3>'+(adminView?'Dossier pédagogique de '+escapeTaha(s.full_name):'Bienvenue dans votre boîte pédagogique')+'</h3><p>'+(adminView?'Chaque rubrique possède son espace dédié. Les données et historiques de cet élève restent conservés.':'Choisissez une rubrique pour consulter vos informations, vos cours et votre suivi.')+'</p></div><div class="taha-student-home-grid">'+definitions.map(d=>'<button type="button" class="taha-student-home-card" data-open-student-panel="'+d.key+'"><span class="taha-student-home-icon" aria-hidden="true">'+d.icon+'</span><span class="taha-student-home-card-title">'+d.title+'</span><span class="taha-student-home-card-description">'+d.description+'</span>'+'<span class="taha-student-home-card-open">Ouvrir la rubrique →</span></button>').join('')+'</div>';
  const panels=new Map();
  definitions.forEach(d=>{
   const panel=document.createElement('section');panel.className='taha-student-content-panel';panel.dataset.studentPanel=d.key;panel.hidden=true;
   panel.innerHTML='<div class="taha-student-panel-heading"><button type="button" class="taha-student-back" data-student-home>← Retour au tableau de bord</button><span class="eyebrow">DOSSIER · '+(adminView?'GESTION PROFESSEUR':'ESPACE ÉLÈVE')+'</span><h3>'+d.icon+' '+d.title+'</h3><p>'+d.description+'</p></div>';
   [...pick(d.match||[]),...(d.extra||[])].filter(Boolean).forEach(node=>{if(node!==panel&&!panel.contains(node))panel.appendChild(node);});
   folderGrid.appendChild(panel);panels.set(d.key,panel);
  });
  // Les contenus secondaires restants ne sont jamais laissés en vrac sous le tableau de bord.
  const assigned=new Set([...panels.values()].flatMap(panel=>[...panel.children]));
  const leftovers=[...folderGrid.children].filter(node=>!node.matches('.taha-student-content-panel')&&!assigned.has(node));
  leftovers.forEach(node=>panels.get('subjects')?.appendChild(node));
  const nav=folderRoot.querySelector('.folder-section-nav');if(nav)nav.hidden=true;
  folderGrid.hidden=true;folderRoot.insertBefore(home,folderGrid);
  const openPanel=(key,target)=>{
   const panel=panels.get(key);if(!panel)return;
   home.hidden=true;folderGrid.hidden=false;panels.forEach((item,k)=>{item.hidden=k!==key;});
   if(target){const node=panel.querySelector(target);if(node)setTimeout(()=>node.scrollIntoView({behavior:'smooth',block:'center'}),100);}
   else panel.scrollIntoView({behavior:'smooth',block:'start'});
  };
  home.querySelectorAll('[data-open-student-panel]').forEach(button=>button.addEventListener('click',()=>openPanel(button.dataset.openStudentPanel)));
  const messengerAction=folderGrid.querySelector('[data-student-box-messenger]');
  messengerAction?.addEventListener('click',async()=>{const feedback=messengerPanel.querySelector('[data-messenger-status]');messengerAction.disabled=true;if(feedback)feedback.textContent='Ouverture de TAHA Messenger…';try{if(adminView){if(!s.auth_user_id)throw new Error('Ce dossier ne possède pas encore de compte élève lié.');if(typeof window.tahaMessengerOpenUser!=='function')throw new Error('TAHA Messenger n’est pas encore chargé. Actualisez la page.');await window.tahaMessengerOpenUser(s.auth_user_id);}else{if(typeof window.tahaMessengerOpenInbox!=='function')throw new Error('TAHA Messenger n’est pas encore chargé. Actualisez la page.');await window.tahaMessengerOpenInbox();}if(feedback)feedback.textContent=adminView?'Conversation de cet élève ouverte.':'TAHA Messenger est ouvert : vos discussions et les espaces de communication sont disponibles.';}catch(err){if(feedback)feedback.textContent='Ouverture impossible : '+(err?.message||'réessayez.');}finally{messengerAction.disabled=false;}});
  folderGrid.querySelectorAll('[data-student-home]').forEach(button=>button.addEventListener('click',()=>{folderGrid.hidden=true;panels.forEach(panel=>panel.hidden=true);home.hidden=false;home.scrollIntoView({behavior:'smooth',block:'start'});}));
  const query=new URLSearchParams(window.location.search),exerciseId=query.get('exercise'),lessonId=query.get('lesson_id');
  if(exerciseId)openPanel('exercises','#student-exercise-'+CSS.escape(exerciseId));
  else if(lessonId)openPanel('lessons','#student-lesson-'+CSS.escape(lessonId));
  else if(previousPanelKey&&panels.has(previousPanelKey)){
   // Après un enregistrement, un envoi ou une suppression, conserver la rubrique ouverte.
   // Le retour à l'accueil reste réservé au bouton « Retour au tableau de bord ».
   openPanel(previousPanelKey);
   requestAnimationFrame(()=>window.scrollTo({top:previousScrollY,behavior:'instant'}));
  }
 }

}
function listTaha(rows,fn){return rows?.length?'<ul>'+rows.map(x=>'<li>'+escapeTaha(fn(x))+'</li>').join('')+'</ul>':'<p class="empty-state">Aucune information enregistrée pour le moment.</p>'}
$('studentForm')?.addEventListener('submit',async e=>{
 e.preventDefault();
 const f=new FormData(e.currentTarget),raw=Object.fromEntries(f.entries());
 const firstName=String(raw.first_name||'').trim(),lastName=String(raw.last_name||'').trim();
 const payload={full_name:[firstName,lastName].filter(Boolean).join(' '),first_name:firstName,last_name:lastName,contact_email:String(raw.email||'').trim()||null,age:raw.age?Number(raw.age):null,student_phone:String(raw.student_phone||'').replace(/[^0-9]/g,'')||null,guardian_phone:String(raw.guardian_phone||'').replace(/[^0-9]/g,''),guardian_name:String(raw.guardian_name||'').trim()||null,start_date:raw.start_date||null,preferred_language:raw.preferred_language||'fr',address:raw.address||null,city:raw.city||null,region:raw.region||null,country:raw.country||'Sénégal',emergency_contact_name:raw.emergency_contact_name||null,emergency_contact_phone:raw.emergency_contact_phone||null,registration_fee:Number(raw.registration_fee||0)};
 if(!payload.full_name) { $('studentCreateMessage').textContent='Saisissez le prénom et le nom de l’élève.'; return; }
 const photo=raw.student_photo;
 if(photo&&photo.size&&(!photo.type.startsWith('image/')||photo.size>5*1024*1024)){ $('studentCreateMessage').textContent='Choisissez une photo JPG, PNG ou WebP de 5 Mo maximum.'; return; }
 const out=$('studentCreateMessage'),btn=e.currentTarget.querySelector('button[type="submit"]');
 btn.disabled=true;out.textContent='Création du dossier et du compte sécurisé…';
 try{
  const {data,error}=await tahaClient.functions.invoke('create-student-account',{body:payload});
  if(error){
   let detail=error.message||'Erreur du service de création.';
   try{const response=error.context;if(response&&typeof response.json==='function'){const body=await response.clone().json();if(body?.error)detail=body.stage?body.stage+' : '+body.error:body.error;}}catch(_){}
   throw new Error(detail);
  }
  if(!data?.success)throw new Error((data?.stage?data.stage+' : ':'')+(data?.error||'La création du compte a échoué.'));
  let photoWarning=data?.warning?'<p class="credential-warning">'+escapeTaha(data.warning)+'</p>':'';
  if(photo&&photo.size){
   try{
    let studentRow=null;
    if(data.login_email){const lookup=await tahaClient.from('students').select('id').eq('login_email',data.login_email).maybeSingle();if(lookup.error)throw lookup.error;studentRow=lookup.data;}if(!studentRow&&data.student_code){const lookup=await tahaClient.from('students').select('id').eq('student_code',data.student_code).maybeSingle();if(lookup.error)throw lookup.error;studentRow=lookup.data;}
    if(!studentRow&&data.student_id)studentRow={id:data.student_id};
    if(!studentRow)throw new Error('Fiche créée, mais identifiant de dossier introuvable.');
    const path=studentRow.id+'/'+Date.now()+'-'+photo.name.replace(/[^a-zA-Z0-9._-]/g,'_');
    const upload=await tahaClient.storage.from('student-photos').upload(path,croppedPhoto,{upsert:false,contentType:'image/jpeg'});
    if(upload.error)throw upload.error;
    const saved=await tahaClient.from('students').update({photo_path:path}).eq('id',studentRow.id);
    if(saved.error)throw saved.error;
   }catch(photoError){photoWarning+='<p class="credential-warning">Le compte est créé, mais la photo n’a pas pu être enregistrée : '+escapeTaha(photoError.message||'ajoute-la depuis le dossier de l’élève.')+'</p>';}
  }
  const link=buildTahaStudentAccessUrl(data.student_code);
  const message='Bienvenue dans TAHA ACADEMY, '+data.full_name+' !\n\nLien personnel : '+link+'\nCode secret élève (6 chiffres) : '+(data.student_pin||'À attribuer par le professeur')+'\n\nSaisissez uniquement ce code pour ouvrir votre boîte pédagogique.';
  const phone=payload.guardian_phone;
  out.innerHTML='<div class="credential-result"><h4>Compte élève créé avec succès</h4>'+photoWarning+'<p><b>Nom :</b> '+escapeTaha(data.full_name)+'</p><p><b>Adresse de connexion :</b> <code>'+escapeTaha(data.login_email)+'</code></p><p><b>Code secret à 6 chiffres :</b> <code>'+escapeTaha(data.student_pin||'Non attribué')+'</code></p><p class="credential-warning">Transmettez ce code à l’élève de manière privée. Il sera demandé à chaque nouvelle connexion.</p><div class="credential-actions"><button type="button" class="secondary-btn" id="copyStudentCredentials">Copier les identifiants</button>'+(phone?'<a class="primary-btn" id="sendStudentCredentials" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+phone+'?text='+encodeURIComponent(message)+'">Envoyer par WhatsApp</a>':'')+'</div></div>';
  $('copyStudentCredentials')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(message);$('copyStudentCredentials').textContent='Identifiants copiés';}catch(_){$('copyStudentCredentials').textContent='Copie indisponible';}});
  e.currentTarget.reset();await loadStudentDirectory();
 }catch(err){out.textContent='Erreur : '+(err?.message||'Impossible de créer le compte.');}
 btn.disabled=false;
});
tahaClient?.auth.onAuthStateChange((event,session)=>{
 if(!session){
  currentTahaUser=null;currentTahaProfile=null;currentTahaStudent=null;
  $('authPanel').hidden=false;$('dashboardPanel').hidden=true;
  return;
 }
 // Reprendre le chargement du tableau de bord dès que Supabase confirme la connexion,
 // même si le formulaire mobile est interrompu après la création de la session.
 if(event==='SIGNED_IN'||event==='TOKEN_REFRESHED'){
  setTimeout(()=>loadTahaSession().catch(error=>{
   console.error('TAHA ouverture du tableau de bord:',error);
   $('authPanel').hidden=false;$('dashboardPanel').hidden=true;
   setAuthMessage('Connexion établie, mais ouverture du tableau de bord impossible : '+(error?.message||'réessayez.'));
  }),0);
 }
});
// Ne pas déconnecter un élève à la fermeture ou au changement d'application.
 // La session Supabase persistante permet de retrouver sa boîte à la prochaine ouverture.
 // La déconnexion reste disponible uniquement via le bouton « Déconnexion ».
ensureTahaClient().then(()=>loadTahaSession()).catch(error=>{setAuthMessage('Le service de connexion ne répond pas encore. Vérifiez Internet puis réessayez.');console.error('TAHA Supabase init:',error);});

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
["صيام رمضان","صيام رمضان عبادة واجبة على من توفرت فيه الشروط.",["النية وفق الأحكام.","الإمساك عن المفطرات من الفجر إلى غروب الشمس.","حفظ اللسان والجوارح.","الإفطار بعد غروب الشمس."],"تُدرس الأعذار ومفسدات الصوم في درس مستقل."],
["الزكاة","الزكاة حق واجب في أموال مخصوصة عند تحقق الشروط.",["معرفة الأموال التي تجب فيها الزكاة.","التحقق من النصاب والشروط.","حساب المقدار بحسب نوع المال.","إعطاؤها لمستحقيها."],"يختلف الحساب باختلاف نوع المال وأحكامه."],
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
 const lang=$('lessonLanguage')?.value||'fr', row=lessonTranslations[lang]?.[activeLesson]||lessonTranslations.fr[activeLesson];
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
    panel.innerHTML='<div class="practice-step"><span>ÉTAPE 1</span><b>Écoutez le nom de la lettre</b><strong lang="ar" dir="rtl">'+name+'</strong><button class="secondary-btn" id="letterNameAudio">🔊 Écouter en arabe</button></div><div class="practice-step"><span>ÉTAPE 2</span><b>Prononcez avec les trois voyelles</b><strong lang="ar" dir="rtl">'+sample+'</strong><button class="secondary-btn" id="letterSoundAudio">🔊 Écouter les exemples</button></div><p>Répétez lentement. Regardez le point et la forme de la lettre avant de passer à la suivante.</p>';
    document.getElementById('letterNameAudio').onclick=()=>tahaSpeakArabic(name);
    document.getElementById('letterSoundAudio').onclick=()=>tahaSpeakArabic(sample);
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
     const {data,error}=await tahaClient.from('schedules').select('id,title,class_name,subject,lesson_day,start_time,end_time,notes,meeting_url,meeting_provider').is('archived_at',null).order('lesson_day',{ascending:true}).order('start_time',{ascending:true});
     if(error){box.innerHTML='<p>Le planning n’est pas accessible pour le moment. Vérifiez les autorisations de votre compte.</p>';return}
     if(!data?.length){box.innerHTML='<p>Aucun cours collectif n’a encore été publié dans le planning. Utilisez le formulaire de création dans le tableau de bord.</p>';return}
     const admin=['admin','director'].includes(currentTahaProfile?.role),days=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
     box.innerHTML=data.map(s=>'<article class="public-schedule-card"><span>'+escapeTahaText(s.lesson_day||'Jour à préciser')+'</span><h3>'+escapeTahaText(s.title)+'</h3><b>'+escapeTahaText(s.class_name||s.subject||'Cours collectif')+'</b><p>'+(s.start_time||'')+(s.end_time?' – '+s.end_time:'')+'</p>'+(s.notes?'<small>'+escapeTahaText(s.notes)+'</small>':'')+(s.meeting_url&&tahaValidCallInviteUrl(s.meeting_url)?'<p><a class="primary-btn" href="'+escapeTahaText(s.meeting_url)+'">Rejoindre TAHA Academy Online</a></p>':'')+(admin?'<button type="button" class="secondary-btn" data-edit-public-schedule="'+s.id+'">Modifier cet horaire</button>':'')+'</article>').join('');
     if(admin)box.querySelectorAll('[data-edit-public-schedule]').forEach(button=>button.addEventListener('click',()=>{
       const row=data.find(item=>item.id===button.dataset.editPublicSchedule),card=button.closest('.public-schedule-card');if(!row||!card)return;
       card.innerHTML='<form class="public-schedule-edit-form"><h3>Modifier le planning</h3><label>Titre<input name="title" required value="'+escapeTahaText(row.title)+'"></label><label>Classe / groupe<input name="class_name" value="'+escapeTahaText(row.class_name||'')+'"></label><label>Matière<input name="subject" value="'+escapeTahaText(row.subject||'')+'"></label><label>Jour<select name="lesson_day">'+days.map(day=>'<option '+(row.lesson_day===day?'selected':'')+'>'+day+'</option>').join('')+'</select></label><div class="form-pair"><label>Début<input name="start_time" type="time" required value="'+String(row.start_time||'').slice(0,5)+'"></label><label>Fin<input name="end_time" type="time" value="'+String(row.end_time||'').slice(0,5)+'"></label></div><label>Lien TAHA Academy Online<input name="meeting_url" type="url" value="'+escapeTahaText(row.meeting_url||'')+'"></label><label>Notes<textarea name="notes">'+escapeTahaText(row.notes||'')+'</textarea></label><button class="primary-btn" type="submit">Enregistrer les modifications</button><button class="secondary-btn" type="button" data-cancel-edit>Annuler</button><p role="status"></p></form>';
       const form=card.querySelector('form');form.addEventListener('submit',async ev=>{ev.preventDefault();const fd=new FormData(form),status=form.querySelector('[role=status]'),save=form.querySelector('[type=submit]'),url=String(fd.get('meeting_url')||'').trim();if(url&&!tahaValidCallInviteUrl(url)){status.textContent='Lien TAHA Academy Online invalide.';return}save.disabled=true;status.textContent='Enregistrement…';const {error}=await tahaClient.from('schedules').update({title:String(fd.get('title')).trim(),class_name:String(fd.get('class_name')||'').trim()||null,subject:String(fd.get('subject')||'').trim()||null,lesson_day:fd.get('lesson_day'),start_time:fd.get('start_time'),end_time:fd.get('end_time')||null,meeting_url:url||null,notes:String(fd.get('notes')||'').trim()||null}).eq('id',row.id);if(error){status.textContent='Modification impossible : '+error.message;save.disabled=false;return}await loadPublicSchedule();});
       form.querySelector('[data-cancel-edit]').addEventListener('click',loadPublicSchedule);
     }));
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
   const admin=['admin','director'].includes(currentTahaProfile?.role);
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
   if(!tahaClient||!currentTahaUser||currentTahaProfile?.role!=='admin')return;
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
 if(currentTahaUser&&['admin','director'].includes(currentTahaProfile?.role))loadGroupRoster();
})();


/* Online class publishing and speech-to-text helpers */
(function(){
 const adminRoles=['admin','director'];
 const canAdmin=()=>!!currentTahaUser&&adminRoles.includes(currentTahaProfile?.role);
 const panel=$('onlineClassAdmin');if(panel)panel.hidden=!canAdmin();
 const form=$('onlineClassForm');
 form?.addEventListener('submit',async ev=>{
  ev.preventDefault();const msg=$('onlineClassMessage'),fd=new FormData(form),url=String(fd.get('meeting_url')||'').trim();
  
  msg.textContent='Publication du cours…';
  const {error}=await tahaClient.from('schedules').insert({title:fd.get('title'),class_name:fd.get('class_name')||'Grand groupe TAHA',subject:fd.get('subject')||'Cours en ligne',lesson_day:fd.get('lesson_day'),start_time:fd.get('start_time'),end_time:fd.get('end_time')||null,meeting_url:url||null,meeting_provider:'taha_academy_online',notes:fd.get('notes')||null,created_by:currentTahaUser.id});
  if(error){msg.textContent='Impossible de publier : '+error.message;return}
  msg.textContent='Cours publié. Le professeur peut créer la salle dans TAHA Academy Online et envoyer le lien sécurisé aux élèves.';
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
 document.querySelectorAll('#studentFolder textarea,#studentFolder input:not([type]),#studentFolder input[type="text"],#onlineClassForm textarea,#onlineClassForm input[type="text"]').forEach(attachMic); const observer=new MutationObserver(()=>document.querySelectorAll('#studentFolder textarea,#studentFolder input:not([type]),#studentFolder input[type="text"]').forEach(attachMic));
 const folder=$('studentFolder');if(folder)observer.observe(folder,{childList:true,subtree:true});
 const oldLoader=loadTahaSession;
 loadTahaSession=async function(){await oldLoader();if(panel)panel.hidden=!canAdmin();if(panel&&canAdmin())await loadPublicSchedule()};
})();


/* Wave + Orange Money: copy the configured TAHA payment number; admin verifies receipt */
document.addEventListener('click',async ev=>{
 const btn=ev.target.closest('[data-payment-copy]');if(!btn)return;
 const method=btn.dataset.paymentCopy||'paiement';
 try{await navigator.clipboard.writeText('+221786070768');btn.textContent='Numéro '+method+' copié ✓';}
 catch(e){window.prompt('Copiez le numéro '+method+' TAHA ACADEMY :','+221786070768');}
});

/* TAHA_AI_WIDGET_V2 — authenticated Islamic Q&A assistant */
(function(){
 const launch=$('tahaAiLaunch'),win=$('tahaAiWindow'),close=$('tahaAiClose'),form=$('tahaAiForm'),input=$('tahaAiInput'),messages=$('tahaAiMessages'),send=$('tahaAiSend');
 if(!launch||!win||!form||!input||!messages)return;
 const history=[];
 let voiceQuestionPending=false;
 const add=(text,kind)=>{const p=document.createElement('p');p.className='ai-message '+(kind==='user'?'ai-user':'ai-answer');p.textContent=text;messages.appendChild(p);messages.scrollTop=messages.scrollHeight;return p};
 const speakAnswer=text=>{if(!('speechSynthesis' in window))return;try{window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(text||''));u.lang=/[\u0600-\u06FF]/.test(text)?'ar-SA':(/[\u0E00-\u0E7F]/.test(text)?'th-TH':'fr-FR');u.rate=1;window.speechSynthesis.speak(u)}catch(e){}};

 const toggle=open=>{win.hidden=!open;launch.setAttribute('aria-expanded',String(open));if(open)input.focus()};
 launch.addEventListener('click',()=>toggle(win.hidden));close?.addEventListener('click',()=>toggle(false));
 async function askQuestion(value){
  const question=String(value||'').trim();if(!question||send.disabled)return;
  if(!currentTahaUser){add('Connectez-vous à votre compte TAHA ACADEMY pour poser une question.','assistant');return}
  if(question.length>2000)return;
  add(question,'user');history.push({role:'user',content:question});input.value='';send.disabled=true;send.textContent='Réponse en cours…';const pending=add('Je prépare une réponse pédagogique…','assistant');
  try{
   const session=await tahaClient.auth.getSession();const token=session.data?.session?.access_token;if(!token)throw new Error('Votre session a expiré. Reconnectez-vous.');
   const res=await fetch(TAHA_SUPABASE_URL+'/functions/v1/taha-assistant',{method:'POST',headers:{'Content-Type':'application/json','apikey':TAHA_SUPABASE_KEY,'Authorization':'Bearer '+token},body:JSON.stringify({question,history:history.slice(-12)})});
   const data=await res.json();if(!res.ok)throw new Error(data.error||'Le service IA est momentanément indisponible.');
   pending.textContent=data.answer;history.push({role:'assistant',content:data.answer});if(voiceQuestionPending)speakAnswer(data.answer);
  }catch(err){pending.textContent=err.message||'Erreur de connexion. Réessayez.'}
  finally{voiceQuestionPending=false;send.disabled=false;send.textContent='Envoyer la question';input.focus()}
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
  const r=new SR();activeRecognition=r;voiceQuestionPending=true;
  const lang=currentTahaProfile?.preferred_language;
  r.lang=lang==='ar'?'ar-SA':lang==='wo'?'fr-SN':(/[\u0600-\u06FF]/.test(input.value)?'ar-SA':'fr-FR');
  r.interimResults=true;r.continuous=false;r.maxAlternatives=1;
  mic.disabled=true;mic.textContent='🎙️ Écoute…';mic.setAttribute('aria-pressed','true');
  r.onresult=e=>{let finalText='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)finalText+=e.results[i]?.[0]?.transcript||''}if(finalText){const start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length;input.setRangeText((input.value&&start>0?' ':'')+finalText,start,end,'end');input.dispatchEvent(new Event('input',{bubbles:true}));}};
  r.onerror=e=>{const msg=e.error==='not-allowed'?'Autorisez le microphone dans les réglages du navigateur.':e.error==='no-speech'?'Aucune voix détectée. Réessayez.':'Le microphone ne répond pas. Utilisez aussi le micro du clavier iPhone.';add(msg,'assistant')};
  r.onend=()=>{activeRecognition=null;mic.disabled=false;mic.textContent='🎙️ Dicter au microphone';mic.setAttribute('aria-pressed','false');input.focus();if(voiceQuestionPending&&input.value.trim())form.requestSubmit()};
  try{r.start()}catch(e){activeRecognition=null;mic.disabled=false;mic.textContent='🎙️ Dicter au microphone';mic.setAttribute('aria-pressed','false');add('Impossible de démarrer le microphone. Vérifiez les autorisations du navigateur.','assistant')}
 });
})();

/* TAHA dossier usability: TAHA Academy Online links, multilingual WhatsApp reminders, speech-to-text */
(function(){
 const validMeet=tahaValidCallInviteUrl;
 document.addEventListener('click',ev=>{const a=ev.target.closest('a[href]');if(a&&a.closest('#studentFolder')&&a.textContent.includes('Rejoindre le cours')&&!validMeet(a.href)){ev.preventDefault();alert('Lien TAHA Academy Online invalide. Le professeur doit vérifier le lien.')}});
 const attachMic=field=>{if(field.dataset.tahaMic==='1'||field.type==='file'||field.type==='password'||field.type==='email'||field.type==='number'||field.type==='date'||field.type==='time')return;field.dataset.tahaMic='1';const b=document.createElement('button');b.type='button';b.className='voice-dictation-btn inline-mic';b.textContent='🎙️ Dicter';b.setAttribute('aria-label','Dicter le texte dans ce champ');field.insertAdjacentElement('afterend',b);b.addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){alert('La dictée vocale n’est pas disponible dans ce navigateur. Utilisez le clavier.');return}const r=new SR();r.lang=field.closest('[dir=rtl]')?'ar-SA':(currentTahaProfile?.preferred_language==='wo'?'fr-SN':currentTahaProfile?.preferred_language==='ar'?'ar-SA':'fr-FR');r.interimResults=false;r.onresult=e=>{const text=e.results?.[0]?.[0]?.transcript||'';const start=field.selectionStart??field.value.length,end=field.selectionEnd??field.value.length;field.setRangeText(text+' ',start,end,'end');field.dispatchEvent(new Event('input',{bubbles:true}))};r.onerror=()=>alert('Micro indisponible. Vérifiez l’autorisation du navigateur.');r.start()})};
 const observe=()=>document.querySelectorAll('#studentFolder input:not([type=hidden]),#studentFolder textarea,#noteForm input,#noteForm textarea,#progressForm input,#progressForm textarea').forEach(attachMic);
 const target=document.getElementById('studentFolder');if(target)new MutationObserver(observe).observe(target,{childList:true,subtree:true});observe();
})();

/* TAHA ACADEMY — four-language interface and persistent account controls */
(function(){
 const dictionaries={
  fr:{
   "Accueil":"Accueil","Parcours de cours":"Parcours de cours","Alphabet arabe":"Alphabet arabe","Tajwīd":"Tajwīd","Bases islamiques":"Bases islamiques","Coran complet":"Coran complet","Emploi du temps":"Emploi du temps","Cours collectifs":"Cours collectifs","Assistant IA":"Assistant IA","Espace élèves":"Espace élèves","Contacter le professeur":"Contacter le professeur","Se connecter":"Se connecter","Déconnexion":"Déconnexion","Apprenez le Coran.":"Apprenez le Coran.","Comprenez votre religion.":"Comprenez votre religion.","Découvrir les cours":"Découvrir les cours","Commencer l’alphabet":"Commencer l’alphabet","langues disponibles":"langues disponibles","Choisissez votre apprentissage":"Choisissez votre apprentissage","Ouvrir le cours →":"Ouvrir le cours →","Voir le parcours →":"Voir le parcours →","Dossiers des élèves et des familles":"Dossiers des élèves et des familles","Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.":"Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.","Adresse e-mail":"Adresse e-mail","Mot de passe":"Mot de passe","Connexion":"Connexion","ESPACE PERSONNEL":"ESPACE PERSONNEL","Navigation du tableau de bord":"Navigation du tableau de bord","Vue générale":"Vue générale","Planning des cours":"Planning des cours","Créer un élève":"Créer un élève","Dossiers des élèves":"Dossiers des élèves","Registre des sourates et pourcentages":"Registre des sourates et pourcentages","Paiements":"Paiements","Rappels":"Rappels","Tous les horaires":"Tous les horaires","Planning public":"Planning public","Grand groupe":"Grand groupe","Coran complet":"Coran complet","Élèves inscrits":"Élèves inscrits","Élèves actifs":"Élèves actifs","Leçons terminées":"Leçons terminées","Présence moyenne":"Présence moyenne","Programmer un cours dans le planning":"Programmer un cours dans le planning","Titre du cours":"Titre du cours","Élève concerné":"Élève concerné","Date du cours":"Date du cours","Jour habituel":"Jour habituel","Début":"Début","Fin":"Fin","Sourate / matière":"Sourate / matière","Verset début":"Verset début","Verset fin":"Verset fin","Lien du cours (TAHA Academy Online)":"Lien du cours (TAHA Academy Online)","Consignes":"Consignes","Enregistrer dans le planning":"Enregistrer dans le planning","Créer un compte et un dossier élève":"Créer un compte et un dossier élève","Nom complet":"Nom complet","Âge":"Âge","Nom du parent":"Nom du parent","Date de début":"Date de début","Langue":"Langue","Français":"Français","العربية":"العربية","Wolof":"Wolof","Créer le compte et le dossier":"Créer le compte et le dossier","Registre général de progression du Coran":"Registre général de progression du Coran","Élève":"Élève","Sourate":"Sourate","Progression":"Progression","État":"État","Exporter le registre CSV":"Exporter le registre CSV","Imprimer le document":"Imprimer le document","Bienvenue":"Bienvenue","Je prépare une réponse pédagogique…":"Je prépare une réponse pédagogique…","Envoyer la question":"Envoyer la question"
  },
  en:{
   "Accueil":"Home","Parcours de cours":"Courses","Alphabet arabe":"Arabic alphabet","Tajwīd":"Tajweed","Bases islamiques":"Islamic basics","Coran complet":"Full Quran","Emploi du temps":"Timetable","Cours collectifs":"Group classes","Assistant IA":"AI assistant","Espace élèves":"Student area","Contacter le professeur":"Contact the teacher","Se connecter":"Log in","Déconnexion":"Log out","Apprenez le Coran.":"Learn the Quran.","Comprenez votre religion.":"Understand your religion.","Découvrir les cours":"Explore courses","Commencer l’alphabet":"Start the alphabet","langues disponibles":"available languages","Choisissez votre apprentissage":"Choose your learning path","Ouvrir le cours →":"Open lesson →","Voir le parcours →":"View learning path →","Dossiers des élèves et des familles":"Student and family records","Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.":"Secure sign-in. Each student and parent can access only their assigned record.","Adresse e-mail":"Email address","Mot de passe":"Password","Connexion":"Log in","ESPACE PERSONNEL":"PERSONAL SPACE","Navigation du tableau de bord":"Dashboard navigation","Vue générale":"Overview","Planning des cours":"Class schedule","Créer un élève":"Add a student","Dossiers des élèves":"Student records","Registre des sourates et pourcentages":"Surah and progress register","Paiements":"Payments","Rappels":"Reminders","Tous les horaires":"All schedules","Planning public":"Public timetable","Grand groupe":"Group class","Élèves inscrits":"Enrolled students","Élèves actifs":"Active students","Leçons terminées":"Lessons completed","Présence moyenne":"Average attendance","Programmer un cours dans le planning":"Schedule a lesson","Titre du cours":"Lesson title","Élève concerné":"Student","Date du cours":"Lesson date","Jour habituel":"Regular day","Début":"Start","Fin":"End","Sourate / matière":"Surah / subject","Verset début":"Starting verse","Verset fin":"Ending verse","Lien du cours (TAHA Academy Online)":"Class link (TAHA Academy Online)","Consignes":"Instructions","Enregistrer dans le planning":"Save to schedule","Créer un compte et un dossier élève":"Create a student account and record","Nom complet":"Full name","Âge":"Age","Nom du parent":"Parent's name","Date de début":"Start date","Langue":"Language","Français":"French","العربية":"Arabic","Wolof":"Wolof","Créer le compte et le dossier":"Create account and record","Registre général de progression du Coran":"Quran progress register","Élève":"Student","Sourate":"Surah","Progression":"Progress","État":"Status","Exporter le registre CSV":"Export CSV register","Imprimer le document":"Print document","Bienvenue":"Welcome","Je prépare une réponse pédagogique…":"Preparing an educational answer…","Envoyer la question":"Send question"
  },
  ar:{
   "Accueil":"الرئيسية","Parcours de cours":"المسارات التعليمية","Alphabet arabe":"الحروف العربية","Tajwīd":"التجويد","Bases islamiques":"أساسيات الإسلام","Coran complet":"القرآن الكريم","Emploi du temps":"الجدول الدراسي","Cours collectifs":"الدروس الجماعية","Assistant IA":"المساعد الذكي","Espace élèves":"فضاء الطلاب","Contacter le professeur":"اتصل بالأستاذ","Se connecter":"تسجيل الدخول","Déconnexion":"تسجيل الخروج","Apprenez le Coran.":"تعلّم القرآن.","Comprenez votre religion.":"افهم دينك.","Découvrir les cours":"اكتشف الدروس","Commencer l’alphabet":"ابدأ الحروف","langues disponibles":"لغات متاحة","Choisissez votre apprentissage":"اختر مسارك التعليمي","Ouvrir le cours →":"افتح الدرس ←","Voir le parcours →":"عرض المسار ←","Dossiers des élèves et des familles":"ملفات الطلاب وأولياء الأمور","Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.":"دخول آمن. لا يستطيع كل طالب وولي أمر الوصول إلا إلى الملف المخصص له.","Adresse e-mail":"البريد الإلكتروني","Mot de passe":"كلمة المرور","Connexion":"دخول","ESPACE PERSONNEL":"المساحة الشخصية","Navigation du tableau de bord":"التنقل في لوحة التحكم","Vue générale":"نظرة عامة","Planning des cours":"جدول الدروس","Créer un élève":"إضافة طالب","Dossiers des élèves":"ملفات الطلاب","Registre des sourates et pourcentages":"سجل السور ونسب التقدم","Paiements":"المدفوعات","Rappels":"التذكيرات","Tous les horaires":"جميع المواعيد","Planning public":"الجدول العام","Grand groupe":"المجموعة الكبيرة","Élèves inscrits":"الطلاب المسجلون","Élèves actifs":"الطلاب النشطون","Leçons terminées":"الدروس المكتملة","Présence moyenne":"متوسط الحضور","Programmer un cours dans le planning":"جدولة درس","Titre du cours":"عنوان الدرس","Élève concerné":"الطالب المعني","Date du cours":"تاريخ الدرس","Jour habituel":"اليوم المعتاد","Début":"البداية","Fin":"النهاية","Sourate / matière":"السورة / المادة","Verset début":"الآية الأولى","Verset fin":"الآية الأخيرة","Lien du cours (TAHA Academy Online)":"رابط الدرس (TAHA Academy Online)","Consignes":"التوجيهات","Enregistrer dans le planning":"حفظ في الجدول","Créer un compte et un dossier élève":"إنشاء حساب وملف طالب","Nom complet":"الاسم الكامل","Âge":"العمر","Nom du parent":"اسم ولي الأمر","Date de début":"تاريخ البداية","Langue":"اللغة","Français":"الفرنسية","العربية":"العربية","Wolof":"الولوف","Créer le compte et le dossier":"إنشاء الحساب والملف","Registre général de progression du Coran":"السجل العام لتقدم القرآن","Élève":"الطالب","Sourate":"السورة","Progression":"التقدم","État":"الحالة","Exporter le registre CSV":"تصدير السجل CSV","Imprimer le document":"طباعة المستند","Bienvenue":"مرحباً","Je prépare une réponse pédagogique…":"أُعِدُّ إجابة تعليمية…","Envoyer la question":"إرسال السؤال"
  },
  wo:{
   "Accueil":"Dalal ak jàmm","Parcours de cours":"Yoonu njàng","Alphabet arabe":"Araf yi","Tajwīd":"Tajwiid","Bases islamiques":"Sàrtu diine","Coran complet":"Alxuraan bu mat","Emploi du temps":"Tàllal waxtu","Cours collectifs":"Njàngum mbooloo","Assistant IA":"Xëtalkat IA","Espace élèves":"Bérébu taalibe yi","Contacter le professeur":"Jokkoo ak jàngalekat bi","Se connecter":"Duggal","Déconnexion":"Génn","Apprenez le Coran.":"Jàngal Alxuraan.","Comprenez votre religion.":"Xam sa diine.","Découvrir les cours":"Xool njàng mi","Commencer l’alphabet":"Tambali araf yi","langues disponibles":"làkk yi am","Choisissez votre apprentissage":"Tànn li ngay jàng","Ouvrir le cours →":"Ubbi njàng mi →","Voir le parcours →":"Xool yoonu njàng →","Dossiers des élèves et des familles":"Dencukaay taalibe yi ak seeni waajur","Connexion sécurisée. Chaque élève et son parent accèdent uniquement au dossier qui leur est attribué.":"Duggal bu wóor. Taalibe ak waajuram dañuy gis seen dencukaay rekk.","Adresse e-mail":"Màkkaanu email","Mot de passe":"Baatu jàll","Connexion":"Duggal","ESPACE PERSONNEL":"BÉRÉBU BOPPAM","Navigation du tableau de bord":"Toppatoo tableau de bord bi","Vue générale":"Xool lépp","Planning des cours":"Tàllal njàng mi","Créer un élève":"Yokk taalibe","Dossiers des élèves":"Dencukaay taalibe yi","Registre des sourates et pourcentages":"Bindu suura yi ak prosentaaas","Paiements":"Fey yi","Rappels":"Fattaliku","Tous les horaires":"Waxtu yépp","Planning public":"Tàllal bu ñépp","Grand groupe":"Mbooloo mu mag","Élèves inscrits":"Taalibe yi bindu","Élèves actifs":"Taalibe yi jëfandikoo","Leçons terminées":"Njàng yi jeex","Présence moyenne":"Nekk ci njàng mi","Programmer un cours dans le planning":"Tàllal benn njàng","Titre du cours":"Tur njàng mi","Élève concerné":"Taalibe bi","Date du cours":"Bésu njàng mi","Jour habituel":"Bés bu ñu séddoo","Début":"Tambali","Fin":"Jeexital","Sourate / matière":"Suura / njàng","Verset début":"Aaya bu njëkk","Verset fin":"Aaya bu mujj","Lien du cours (TAHA Academy Online)":"Lëkkalekaay njàng (TAHA Academy Online)","Consignes":"Ndigal yi","Enregistrer dans le planning":"Denc ci tàllal bi","Créer un compte et un dossier élève":"Sos konto ak dencukaayu taalibe","Nom complet":"Tur wu mat","Âge":"At","Nom du parent":"Tur waajur","Date de début":"Bésu tambali","Langue":"Làkk","Français":"Farañse","العربية":"Araab","Wolof":"Wolof","Créer le compte et le dossier":"Sos konto ak dencukaay","Registre général de progression du Coran":"Bindu jëm kanam ci Alxuraan","Élève":"Taalibe","Sourate":"Suura","Progression":"Jëm kanam","État":"Nekkin","Exporter le registre CSV":" génne CSV","Imprimer le document":"Móol dokument bi","Bienvenue":"Dalal ak jàmm","Je prépare une réponse pédagogique…":"Maa ngi waajal tontu bu leer…","Envoyer la question":"Yónnee laaj bi"
  }
 };
 let current=localStorage.getItem('tahaLanguage')||'fr';
 const translations=dictionaries;
 function translate(){
  const dict=translations[current]||translations.fr;
  const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
  nodes.forEach(node=>{const original=node.__tahaOriginal||(node.__tahaOriginal=node.nodeValue.trim());if(!original)return;const translated=dict[original];if(translated){const next=node.nodeValue.replace(node.nodeValue.trim(),translated);if(next!==node.nodeValue)node.nodeValue=next}});
  document.querySelectorAll('input[placeholder],textarea[placeholder]').forEach(el=>{if(!el.dataset.tahaOriginalPlaceholder)el.dataset.tahaOriginalPlaceholder=el.placeholder;const t=dict[el.dataset.tahaOriginalPlaceholder];if(t)el.placeholder=t});
  document.documentElement.lang=current;document.documentElement.dir=current==='ar'?'rtl':'ltr';
  const select=$('tahaLanguageSelect');if(select&&select.value!==current)select.value=current;
  updateHeaderAuth();
 }
 function updateHeaderAuth(){
  const b=$('headerAuthBtn');if(!b)return;
  const key=currentTahaUser?'Déconnexion':'Se connecter';const label=(translations[current]||translations.fr)[key]||key;if(b.textContent!==label)b.textContent=label;
  b.setAttribute('aria-label',b.textContent);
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


/* TAHA spiritual life: prayer times, Asma al-Husna and background push */
(()=>{
 const $id=id=>document.getElementById(id);
 const edgeUrl=TAHA_SUPABASE_URL+"/functions/v1/taha-spiritual-push";
 const names=[
 ["الرَّحْمَٰنُ","Ar-Raḥmān","Le Tout Miséricordieux"],["الرَّحِيمُ","Ar-Raḥīm","Le Très Miséricordieux"],["الْمَلِكُ","Al-Malik","Le Souverain"],["الْقُدُّوسُ","Al-Quddūs","Le Très Saint"],["السَّلَامُ","As-Salām","La Source de paix"],["الْمُؤْمِنُ","Al-Mu’min","Le Garant de sécurité"],["الْمُهَيْمِنُ","Al-Muhaymin","Le Protecteur"],["الْعَزِيزُ","Al-ʿAzīz","Le Tout Puissant"],["الْجَبَّارُ","Al-Jabbār","Le Contraignant"],["الْمُتَكَبِّرُ","Al-Mutakabbir","Le Suprême"],["الْخَالِقُ","Al-Khāliq","Le Créateur"],["الْبَارِئُ","Al-Bāri’","Le Producteur"],["الْمُصَوِّرُ","Al-Muṣawwir","Le Formateur"],["الْغَفَّارُ","Al-Ghaffār","Le Grand Pardonneur"],["الْقَهَّارُ","Al-Qahhār","Le Dominateur"],["الْوَهَّابُ","Al-Wahhāb","Le Donateur"],["الرَّزَّاقُ","Ar-Razzāq","Le Pourvoyeur"],["الْفَتَّاحُ","Al-Fattāḥ","Celui qui ouvre"],["الْعَلِيمُ","Al-ʿAlīm","L’Omniscient"],["الْقَابِضُ","Al-Qābiḍ","Celui qui retient"],["الْبَاسِطُ","Al-Bāsiṭ","Celui qui étend"],["الْخَافِضُ","Al-Khāfiḍ","Celui qui abaisse"],["الرَّافِعُ","Ar-Rāfiʿ","Celui qui élève"],["الْمُعِزُّ","Al-Muʿizz","Celui qui honore"],["الْمُذِلُّ","Al-Mudhill","Celui qui humilie"],["السَّمِيعُ","As-Samīʿ","Celui qui entend tout"],["الْبَصِيرُ","Al-Baṣīr","Celui qui voit tout"],["الْحَكَمُ","Al-Ḥakam","Le Juge"],["الْعَدْلُ","Al-ʿAdl","Le Juste"],["اللَّطِيفُ","Al-Laṭīf","Le Subtil et Bienveillant"],["الْخَبِيرُ","Al-Khabīr","Le Parfaitement Informé"],["الْحَلِيمُ","Al-Ḥalīm","Le Longanime"],["الْعَظِيمُ","Al-ʿAẓīm","L’Immense"],["الْغَفُورُ","Al-Ghafūr","Le Très Pardonneur"],["الشَّكُورُ","Ash-Shakūr","Le Très Reconnaissant"],["الْعَلِيُّ","Al-ʿAliyy","Le Très Haut"],["الْكَبِيرُ","Al-Kabīr","Le Très Grand"],["الْحَفِيظُ","Al-Ḥafīẓ","Le Préservateur"],["الْمُقِيتُ","Al-Muqīt","Le Nourricier"],["الْحَسِيبُ","Al-Ḥasīb","Celui qui suffit"],["الْجَلِيلُ","Al-Jalīl","Le Majestueux"],["الْكَرِيمُ","Al-Karīm","Le Généreux"],["الرَّقِيبُ","Ar-Raqīb","Le Vigilant"],["الْمُجِيبُ","Al-Mujīb","Celui qui exauce"],["الْوَاسِعُ","Al-Wāsiʿ","L’Immense"],["الْحَكِيمُ","Al-Ḥakīm","Le Sage"],["الْوَدُودُ","Al-Wadūd","Le Tout Affectueux"],["الْمَجِيدُ","Al-Majīd","Le Très Glorieux"],["الْبَاعِثُ","Al-Bāʿith","Celui qui ressuscite"],["الشَّهِيدُ","Ash-Shahīd","Le Témoin"],["الْحَقُّ","Al-Ḥaqq","La Vérité"],["الْوَكِيلُ","Al-Wakīl","Le Garant"],["الْقَوِيُّ","Al-Qawiyy","Le Très Fort"],["الْمَتِينُ","Al-Matīn","L’Inébranlable"],["الْوَلِيُّ","Al-Waliyy","Le Protecteur"],["الْحَمِيدُ","Al-Ḥamīd","Le Digne de louange"],["الْمُحْصِي","Al-Muḥṣī","Celui qui dénombre"],["الْمُبْدِئُ","Al-Mubdi’","L’Initiateur"],["الْمُعِيدُ","Al-Muʿīd","Celui qui ramène"],["الْمُحْيِي","Al-Muḥyī","Celui qui donne la vie"],["الْمُمِيتُ","Al-Mumīt","Celui qui donne la mort"],["الْحَيُّ","Al-Ḥayy","Le Vivant"],["الْقَيُّومُ","Al-Qayyūm","Celui qui subsiste par Lui-même"],["الْوَاجِدُ","Al-Wājid","Celui qui trouve tout"],["الْمَاجِدُ","Al-Mājid","Le Noble"],["الْوَاحِدُ","Al-Wāḥid","L’Unique"],["الأَحَدُ","Al-Aḥad","L’Unique, sans associé"],["الصَّمَدُ","Aṣ-Ṣamad","L’Absolu"],["الْقَادِرُ","Al-Qādir","Le Capable"],["الْمُقْتَدِرُ","Al-Muqtadir","Le Tout Puissant"],["الْمُقَدِّمُ","Al-Muqaddim","Celui qui avance"],["الْمُؤَخِّرُ","Al-Mu’akhkhir","Celui qui retarde"],["الأَوَّلُ","Al-Awwal","Le Premier"],["الآخِرُ","Al-Ākhir","Le Dernier"],["الظَّاهِرُ","Aẓ-Ẓāhir","L’Apparent"],["الْبَاطِنُ","Al-Bāṭin","Le Caché"],["الْوَالِي","Al-Wālī","Le Gouverneur"],["الْمُتَعَالِي","Al-Mutaʿālī","Le Très Élevé"],["الْبَرُّ","Al-Barr","Le Bienfaisant"],["التَّوَّابُ","At-Tawwāb","Celui qui accueille le repentir"],["الْمُنْتَقِمُ","Al-Muntaqim","Celui qui rétribue avec justice"],["الْعَفُوُّ","Al-ʿAfūw","Celui qui efface les fautes"],["الرَّؤُوفُ","Ar-Ra’ūf","Le Très Compatissant"],["مَالِكُ الْمُلْكِ","Mālik al-Mulk","Maître de la royauté"],["ذُو الْجَلَالِ وَالْإِكْرَامِ","Dhū al-Jalāli wa-l-Ikrām","Détenteur de majesté et de générosité"],["الْمُقْسِطُ","Al-Muqsiṭ","L’Équitable"],["الْجَامِعُ","Al-Jāmiʿ","Celui qui rassemble"],["الْغَنِيُّ","Al-Ghaniyy","Le Riche qui se suffit"],["الْمُغْنِي","Al-Mughnī","Celui qui enrichit"],["الْمَانِعُ","Al-Māniʿ","Celui qui empêche"],["الضَّارُّ","Aḍ-Ḍārr","Celui qui éprouve"],["النَّافِعُ","An-Nāfiʿ","Celui qui accorde le bénéfice"],["النُّورُ","An-Nūr","La Lumière"],["الْهَادِي","Al-Hādī","Le Guide"],["الْبَدِيعُ","Al-Badīʿ","L’Incomparable Créateur"],["الْبَاقِي","Al-Bāqī","L’Éternel"],["الْوَارِثُ","Al-Wārith","L’Héritier"],["الرَّشِيدُ","Ar-Rashīd","Le Guide vers la droiture"],["الصَّبُورُ","Aṣ-Ṣabūr","Le Très Patient"]];
 const duas=[
 ["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ","Seigneur, accorde-nous une belle part ici-bas et dans l’au-delà, et protège-nous du châtiment du Feu.","Al-Baqara, 2:201"],
 ["اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ","Ô Allah, prie et accorde la paix à notre Prophète Muhammad.","Ṣalawāt"],
 ["أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ","Je demande pardon à Allah et je me repens à Lui.","Dhikr"],
 ["سُبْحَانَ اللَّهِ وَبِحَمْدِهِ","Gloire et louange à Allah.","Dhikr"],
 ["اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ","Ô Allah, aide-moi à T’évoquer, Te remercier et T’adorer de la meilleure manière.","Abū Dāwūd et an-Nasā’ī"],
 ["رَبِّ اغْفِرْ لِي وَارْحَمْنِي","Seigneur, pardonne-moi et fais-moi miséricorde.","Invocation coranique"],
 ["لَا إِلَٰهَ إِلَّا اللَّهُ","Nulle divinité digne d’adoration sauf Allah.","Dhikr"],
 ["الْحَمْدُ لِلَّهِ","Louange à Allah.","Dhikr"]
 ];
 function renderNames(filter=""){const grid=$id("asmaAllahGrid");if(!grid)return;const f=filter.toLocaleLowerCase("fr");grid.innerHTML=names.map((n,i)=>({n,i})).filter(x=>!f||x.n.join(" ").toLocaleLowerCase("fr").includes(f)).map(x=>'<div class="asma-item"><small>'+(x.i+1)+'</small><strong lang="ar" dir="rtl">'+x.n[0]+'</strong><span>'+x.n[1]+'</span><small>'+x.n[2]+'</small><button type="button" class="secondary-btn spiritual-audio-btn" data-speak="'+x.n[0].replace(/"/g,"&quot;")+'" aria-label="Écouter '+x.n[1]+'">▶ Écouter</button></div>').join("");}
 function showDua(){const d=duas[new Date().getHours()%duas.length];if($id("spiritualDuaArabic"))$id("spiritualDuaArabic").textContent=d[0];if($id("spiritualDuaTranslation"))$id("spiritualDuaTranslation").textContent=d[1];if($id("spiritualDuaSource"))$id("spiritualDuaSource").textContent=d[2];const play=$id("playSpiritualDua");if(play)play.dataset.speak=d[0];}
 async function loadPrayerTimes(){const city=$id("spiritualCity")?.value.trim()||"Rufisque",country=$id("spiritualCountry")?.value.trim()||"Senegal",grid=$id("prayerTimesGrid");if(!grid)return;grid.innerHTML="<p>Chargement des horaires…</p>";try{const d=new Date(),stamp=String(d.getDate()).padStart(2,"0")+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+d.getFullYear();const url="https://api.aladhan.com/v1/timingsByCity/"+stamp+"?city="+encodeURIComponent(city)+"&country="+encodeURIComponent(country)+"&method=3";const res=await fetch(url);if(!res.ok)throw Error("API");const data=await res.json();if(data.code!==200)throw Error("Horaires indisponibles");const t=data.data.timings;const list=[["Fajr","Fajr","Prière de l’aube"],["Sunrise","Lever du soleil","Lever du soleil"],["Dhuhr","Dhuhr","Prière de midi"],["Asr","Asr","Prière de l’après-midi"],["Maghrib","Maghrib","Coucher du soleil"],["Isha","Isha","Prière de nuit"]];grid.innerHTML=list.map(x=>'<div class="prayer-time-card"><b>'+x[1]+'</b><strong>'+String(t[x[0]]||"—").slice(0,5)+'</strong><small>'+x[2]+'</small>'+(x[0]!=="Sunrise"?'<button type="button" class="prayer-audio-button" data-prayer-audio="'+x[0]+'" aria-label="Écouter l’adhan pour '+x[1]+'">▶ Écouter l’adhan</button>':'')+'</div>').join("");scheduleForegroundAdhan();const meta=data.data.date?.readable||stamp;if($id("prayerDateLabel"))$id("prayerDateLabel").textContent=meta+" · "+(data.data.meta?.timezone||"Africa/Dakar");}catch(e){grid.innerHTML="<p>Impossible de charger les horaires. Vérifiez la connexion ou le nom de la ville.</p>";}}
 function speakArabic(textToSpeak){
  if(!("speechSynthesis" in window)){status("La lecture vocale arabe n’est pas disponible sur ce navigateur.");return;}
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(String(textToSpeak||"").trim());
  utterance.lang="ar-SA";utterance.rate=0.82;utterance.pitch=1;utterance.volume=1;
  const voices=window.speechSynthesis.getVoices();const arabic=voices.find(v=>/^ar([-_]|$)/i.test(v.lang))||voices.find(v=>/arabic|العربية/i.test(v.name));
  if(arabic)utterance.voice=arabic;
  utterance.onerror=()=>status("La voix arabe n’est pas disponible. Vérifiez les voix installées dans votre téléphone.");
  window.speechSynthesis.speak(utterance);
 }
 function b64ToBytes(value){const pad="=".repeat((4-value.length%4)%4),raw=atob(value.replace(/-/g,"+").replace(/_/g,"/")+pad);return Uint8Array.from(raw,c=>c.charCodeAt(0));}
 async function postAction(body,token){const r=await fetch(edgeUrl,{method:"POST",headers:{"Content-Type":"application/json","apikey":TAHA_SUPABASE_KEY,"Authorization":"Bearer "+token},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||"Le service de notifications a répondu avec une erreur.");return j;}
 async function sessionToken(){const s=await tahaClient.auth.getSession();return s.data?.session?.access_token||null;}
 function status(message){const el=$id("spiritualPushStatus");if(el)el.textContent=message;}
 async function savePreferences(){const token=await sessionToken();if(!token){status("Connectez-vous d’abord à votre compte TAHA pour enregistrer vos réglages. Une fois activées, les notifications push peuvent continuer après déconnexion.");return false;}const user=currentTahaUser|| (await tahaClient.auth.getUser()).data.user;if(!user)throw Error("Session introuvable.");const prefs={user_id:user.id,city:$id("spiritualCity").value.trim()||"Rufisque",country:$id("spiritualCountry").value.trim()||"Senegal",reminder_enabled:$id("spiritualPrayerBefore").checked,notification_enabled:$id("spiritualPrayerNotifications").checked,adhan_sound_enabled:$id("spiritualAdhanEnabled").checked,adhkar_reminders_enabled:$id("spiritualAdhkarEnabled").checked,hourly_dhikr_enabled:$id("spiritualHourlyEnabled").checked,reminder_lead_minutes:Number($id("spiritualLeadMinutes").value),morning_reminder_time:$id("spiritualMorningTime").value+":00",evening_reminder_time:$id("spiritualEveningTime").value+":00",updated_at:new Date().toISOString()};const {error}=await tahaClient.from("user_spiritual_preferences").upsert(prefs,{onConflict:"user_id"});if(error)throw error;await postAction({action:"refresh"},token);return true;}
 async function enablePush(){if(!("serviceWorker"in navigator)||!("PushManager"in window)||!("Notification"in window)){status("Ce navigateur ne prend pas en charge les notifications push. Essayez Chrome sur Android ou Safari récent après avoir ajouté le site à l’écran d’accueil.");return;}if(!currentTahaUser){status("Connectez-vous d’abord à votre compte TAHA ACADEMY pour associer les notifications à votre appareil.");return;}const token=await sessionToken();if(!token){status("Votre session a expiré. Reconnectez-vous.");return;}let permission=Notification.permission;if(permission!=="granted")permission=await Notification.requestPermission();if(permission!=="granted"){status("Autorisation refusée. Autorisez les notifications de TAHA dans les réglages du navigateur ou du téléphone.");return;}const reg=await navigator.serviceWorker.register("/service-worker.js");tahaServiceWorkerRegistration=reg;const ready=await navigator.serviceWorker.ready;const keyRes=await fetch(edgeUrl+"?action=public-key",{headers:{apikey:TAHA_SUPABASE_KEY}});const keyData=await keyRes.json();if(!keyRes.ok||!keyData.publicKey)throw Error("Clé de notification indisponible.");let sub=await ready.pushManager.getSubscription();if(!sub)sub=await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64ToBytes(keyData.publicKey)});await postAction({action:"subscribe",subscription:sub.toJSON()},token);await savePreferences();status("Notifications automatiques activées sur cet appareil. Elles peuvent arriver après déconnexion et écran verrouillé si Internet et les autorisations restent actifs.");}
 async function loadPreferences(){if(!currentTahaUser)return;const {data,error}=await tahaClient.from("user_spiritual_preferences").select("*").eq("user_id",currentTahaUser.id).maybeSingle();if(error){status("Impossible de lire les réglages spirituels : "+error.message);return;}if(!data)return;$id("spiritualCity").value=data.city||"Rufisque";$id("spiritualCountry").value=data.country||"Senegal";$id("spiritualPrayerBefore").checked=!!data.reminder_enabled;$id("spiritualPrayerNotifications").checked=!!data.notification_enabled;$id("spiritualAdhanEnabled").checked=!!data.adhan_sound_enabled;$id("spiritualAdhkarEnabled").checked=!!data.adhkar_reminders_enabled;$id("spiritualHourlyEnabled").checked=data.hourly_dhikr_enabled!==false;$id("spiritualLeadMinutes").value=String(data.reminder_lead_minutes||10);$id("spiritualMorningTime").value=String(data.morning_reminder_time||"07:00").slice(0,5);$id("spiritualEveningTime").value=String(data.evening_reminder_time||"17:00").slice(0,5);}
 const adhanSources={
  madinah:"https://upload.wikimedia.org/wikipedia/commons/7/7c/33937_ejaz215_call-to-prayer-from-the-prophet-s-mo.ogg",
  makkah:"https://upload.wikimedia.org/wikipedia/commons/a/a7/Adhan%2C_Great_Mosque_of_Mecca_-_Jan_21%2C_2013.webm"
 };
 let prayerAudioTimer=null,playedPrayerKey="";
 function selectedAdhanSource(){return adhanSources[$id("adhanVoice")?.value||"makkah"]||adhanSources.makkah;}
 function prepareAdhan(){const audio=$id("tahaAdhanAudio");if(audio&&audio.dataset.source!==selectedAdhanSource()){audio.pause();audio.src=selectedAdhanSource();audio.dataset.source=selectedAdhanSource();audio.load();}}
 async function playFullAdhan(){const audio=$id("tahaAdhanAudio");if(!audio)return;prepareAdhan();try{audio.volume=1;await audio.play();if($id("adhanPlayerStatus"))$id("adhanPlayerStatus").textContent="Lecture de l’adhan complet. Réglez le volume du téléphone selon votre préférence.";}catch(e){if($id("adhanPlayerStatus"))$id("adhanPlayerStatus").textContent="Lecture bloquée ou connexion indisponible. Appuyez à nouveau sur Lecture et vérifiez le volume et Internet.";}}
 function stopFullAdhan(){const audio=$id("tahaAdhanAudio");if(audio){audio.pause();audio.currentTime=0;}}
 function scheduleForegroundAdhan(){clearTimeout(prayerAudioTimer);if(!$id("autoAdhanForeground")?.checked)return;const now=new Date(),times=[...document.querySelectorAll(".prayer-time-card")].map(card=>({name:card.querySelector("b")?.textContent,time:card.querySelector("strong")?.textContent}));const upcoming=times.map(x=>({...x,at:(()=>{const [h,m]=String(x.time||"").split(":").map(Number);const d=new Date();d.setHours(h||0,m||0,0,0);if(d<=now)d.setDate(d.getDate()+1);return d;})()})).filter(x=>["Fajr","Dhuhr","Asr","Maghrib","Isha"].includes(x.name)).sort((a,b)=>a.at-b.at)[0];if(!upcoming)return;const key=upcoming.name+"-"+upcoming.at.toDateString();if(playedPrayerKey===key)return;prayerAudioTimer=setTimeout(()=>{playedPrayerKey=key;playFullAdhan();scheduleForegroundAdhan();},Math.max(1000,upcoming.at-now));}
 async function init(){if(!$id("vie-spirituelle"))return;renderNames();showDua();loadPrayerTimes();$id("asmaSearch")?.addEventListener("input",e=>renderNames(e.target.value));$id("refreshPrayerTimes")?.addEventListener("click",loadPrayerTimes);
 prepareAdhan();
 $id("adhanVoice")?.addEventListener("change",prepareAdhan);$id("playSpiritualDua")?.addEventListener("click",e=>speakArabic(e.currentTarget.dataset.speak));$id("asmaAllahGrid")?.addEventListener("click",e=>{const b=e.target.closest("[data-speak]");if(b)speakArabic(b.dataset.speak);});
 $id("playFullAdhan")?.addEventListener("click",playFullAdhan);
 $id("prayerTimesGrid")?.addEventListener("click",e=>{const button=e.target.closest("[data-prayer-audio]");if(!button)return;prepareAdhan();playFullAdhan();const name=button.dataset.prayerAudio;const label=$id("adhanPlayerStatus");if(label)label.textContent="Adhan complet lancé pour le rappel de "+name+". Vous pouvez arrêter la lecture avec le bouton Arrêter.";});
 $id("stopFullAdhan")?.addEventListener("click",stopFullAdhan);
 $id("autoAdhanForeground")?.addEventListener("change",scheduleForegroundAdhan);
 $id("tahaAdhanAudio")?.addEventListener("error",()=>{if($id("adhanPlayerStatus"))$id("adhanPlayerStatus").textContent="La source audio ne répond pas. Vérifiez Internet ou choisissez l’autre récitation.";});
$id("saveSpiritualSettings")?.addEventListener("click",async()=>{try{if(await savePreferences())status("Réglages enregistrés. Les rappels seront recalculés automatiquement.");}catch(e){status(e.message);}});$id("enableSpiritualPush")?.addEventListener("click",async()=>{try{await enablePush();}catch(e){status(e.message||"Activation impossible. Réessayez.");}});$id("testSpiritualAlarm")?.addEventListener("click",()=>{playTahaAlarm();status("Test de sonnerie lancé. Le volume dépend des réglages du téléphone.");});
 // Qibla bearing from current position (fallback: Rufisque)
 let qiblaHeading=0,deviceHeading=0;
 function bearingToKaaba(lat,lon){const kLat=21.4225*Math.PI/180,kLon=39.8262*Math.PI/180,pLat=lat*Math.PI/180,pLon=lon*Math.PI/180;const y=Math.sin(kLon-pLon),x=Math.cos(pLat)*Math.tan(kLat)-Math.sin(pLat)*Math.cos(kLon-pLon);return (Math.atan2(y,x)*180/Math.PI+360)%360;}
 function updateQibla(){const arrow=$id("qiblaNeedle");if(arrow)arrow.style.transform="rotate("+(qiblaHeading-deviceHeading)+"deg)";if($id("qiblaBearing"))$id("qiblaBearing").textContent=qiblaHeading.toFixed(1)+"° depuis le nord";}
 async function locateQibla(){if(!navigator.geolocation){$id("qiblaStatus").textContent="La géolocalisation n’est pas disponible.";return;} $id("qiblaStatus").textContent="Recherche de votre position…";navigator.geolocation.getCurrentPosition(pos=>{qiblaHeading=bearingToKaaba(pos.coords.latitude,pos.coords.longitude);updateQibla();$id("qiblaStatus").textContent="Direction calculée depuis votre position. Gardez le téléphone à plat.";},()=>{$id("qiblaStatus").textContent="Position refusée. Direction approximative depuis Rufisque conservée.";},{enableHighAccuracy:true,timeout:12000,maximumAge:600000});try{if(typeof DeviceOrientationEvent!=="undefined"&&typeof DeviceOrientationEvent.requestPermission==="function"){const p=await DeviceOrientationEvent.requestPermission();if(p!=="granted")return;}window.addEventListener("deviceorientation",e=>{if(typeof e.webkitCompassHeading==="number")deviceHeading=e.webkitCompassHeading;else if(typeof e.alpha==="number")deviceHeading=(360-e.alpha)%360;updateQibla();},{once:false});}catch(_){}}
 qiblaHeading=bearingToKaaba(14.7167,-17.273);updateQibla();
 $id("locateQibla")?.addEventListener("click",locateQibla);
 let tasbih=Number(localStorage.getItem("tahaTasbihCount")||0);if($id("tasbihCount"))$id("tasbihCount").textContent=String(tasbih);
 $id("tasbihAdd")?.addEventListener("click",()=>{$id("tasbihCount").textContent=String(++tasbih);localStorage.setItem("tahaTasbihCount",String(tasbih));});
 $id("tasbihReset")?.addEventListener("click",()=>{tasbih=0;$id("tasbihCount").textContent="0";localStorage.setItem("tahaTasbihCount","0");});

 let count=Number(localStorage.getItem("tahaSalawatCount")||0);$id("salawatCount").textContent=String(count);$id("salawatCounter")?.addEventListener("click",()=>{$id("salawatCount").textContent=String(++count);localStorage.setItem("tahaSalawatCount",String(count));});if(currentTahaUser)await loadPreferences();tahaClient?.auth.onAuthStateChange(async(_event,session)=>{if(session?.user){currentTahaUser=session.user;await loadPreferences();}else status("Connectez-vous pour gérer vos préférences. Les notifications déjà activées restent liées à votre appareil.");});}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();

// Initialisation de l'interface après l'enregistrement des gestionnaires de connexion.
for (const [name, init] of [['alphabet',renderLetters],['quiz',renderQuiz],['formes',renderShapeQuiz],['leçons',renderLessonList],['leçon initiale',()=>selectLesson(0)],['tajwid',renderTajweed]]) {
  try { init(); } catch (error) { console.error('TAHA initialisation '+name, error); }
}


/* TAHA Studio vidéo — bibliothèque privée et partage strictement individuel. */
const tahaStudioEsc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let tahaStudioStudentsCache=[],tahaStudioPreviewObjectUrl=null,tahaStudioCurrentVideoId=null,tahaStudioCurrentSourcePath=null;
function tahaStudioStatus(message){const el=$('tahaVideoStudioStatus');if(el)el.textContent=message;}
function updateTahaVideoPreview(){if($('tahaVideoPreviewTitle'))$('tahaVideoPreviewTitle').textContent=$('tahaVideoOverlayTitle')?.value.trim()||'TAHA ACADEMY';if($('tahaVideoPreviewSubtitle'))$('tahaVideoPreviewSubtitle').textContent=$('tahaVideoOverlaySubtitle')?.value.trim()||'Cours et enseignement';if($('tahaVideoPreview'))$('tahaVideoPreview').dataset.theme=$('tahaVideoTheme')?.value||'green';}
async function loadTahaVideoRecipients(){const root=$('tahaVideoRecipients');if(!root||!tahaClient)return;root.innerHTML='<p>Chargement des élèves…</p>';const {data,error}=await tahaClient.from('students').select('id,full_name,status,archived_at').is('archived_at',null).order('full_name').limit(300);if(error)throw error;tahaStudioStudentsCache=data||[];root.innerHTML=tahaStudioStudentsCache.length?tahaStudioStudentsCache.map(s=>'<label class="taha-video-recipient"><input type="checkbox" data-taha-video-student="'+tahaStudioEsc(s.id)+'"><span>'+tahaStudioEsc(s.full_name)+'</span><small>'+tahaStudioEsc(s.status||'Élève')+'</small></label>').join(''):'<p>Aucun élève actif trouvé.</p>';$('tahaVideoSelectAllStudents')?.addEventListener('change',e=>root.querySelectorAll('[data-taha-video-student]').forEach(x=>x.checked=e.target.checked));}
async function renderTahaVideoLibrary(){const root=$('tahaVideoLibraryList');if(!root||!tahaClient)return;root.innerHTML='<p>Chargement de la bibliothèque…</p>';const {data,error}=await tahaClient.from('taha_studio_media').select('*').is('student_id',null).eq('is_published',false).order('created_at',{ascending:false}).limit(100);if(error)throw error;if(!data?.length){root.innerHTML='<p class="taha-video-empty">Ta bibliothèque est vide. Ajoute ta première vidéo ci-dessus.</p>';return;}root.innerHTML='<div class="taha-video-library-grid">'+data.map(v=>'<article class="taha-video-library-card"><div class="taha-video-library-player" id="tahaVideoPlayer-'+tahaStudioEsc(v.id)+'"><span>Vidéo privée</span></div><div class="taha-video-library-copy"><b>'+tahaStudioEsc(v.title)+'</b><p>'+tahaStudioEsc(v.description||'')+'</p><small>'+new Date(v.created_at).toLocaleDateString('fr-FR')+' · '+(Number(v.file_size_bytes||0)/1048576).toFixed(1)+' Mo</small><div class="taha-video-card-actions"><button type="button" class="secondary-btn" data-taha-video-edit="'+tahaStudioEsc(v.id)+'">Modifier le titre / habillage</button><button type="button" class="primary-btn" data-taha-video-share="'+tahaStudioEsc(v.id)+'">Partager aux élèves cochés</button></div><p class="taha-video-card-status" id="tahaVideoCardStatus-'+tahaStudioEsc(v.id)+'" role="status"></p></div></article>').join('')+'</div>';
for(const v of data){try{const {data:signed,error:signError}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(v.storage_path,3600);if(signError)throw signError;const holder=$('tahaVideoPlayer-'+v.id);if(holder)holder.innerHTML='<video controls playsinline preload="metadata" src="'+tahaStudioEsc(signed.signedUrl)+'"></video><div class="taha-video-card-overlay"><b>'+tahaStudioEsc(v.overlay_title||'TAHA ACADEMY')+'</b><span>'+tahaStudioEsc(v.overlay_subtitle||'')+'</span></div>';}catch(e){const holder=$('tahaVideoPlayer-'+v.id);if(holder)holder.textContent='Aperçu indisponible : '+(e.message||'');}}
root.querySelectorAll('[data-taha-video-edit]').forEach(btn=>btn.addEventListener('click',async()=>{const v=data.find(x=>x.id===btn.dataset.tahaVideoEdit);if(!v)return;const title=prompt('Nouveau titre de la vidéo :',v.title);if(title===null)return;if(!title.trim()){alert('Le titre ne peut pas être vide.');return;}const overlay=prompt('Texte affiché sur la vidéo :',v.overlay_title||'TAHA ACADEMY');if(overlay===null)return;const subtitle=prompt('Sous-titre :',v.overlay_subtitle||'');if(subtitle===null)return;btn.disabled=true;const {error:updateError}=await tahaClient.from('taha_studio_media').update({title:title.trim(),overlay_title:overlay.trim(),overlay_subtitle:subtitle.trim()}).eq('id',v.id);if(updateError){alert('Modification impossible : '+updateError.message);btn.disabled=false;return;}await renderTahaVideoLibrary();}));
root.querySelectorAll('[data-taha-video-share]').forEach(btn=>btn.addEventListener('click',async()=>{const v=data.find(x=>x.id===btn.dataset.tahaVideoShare);if(!v)return;const ids=Array.from($('tahaVideoRecipients')?.querySelectorAll('[data-taha-video-student]:checked')||[]).map(x=>x.dataset.tahaVideoStudent);const status=$('tahaVideoCardStatus-'+v.id);if(!ids.length){if(status)status.textContent='Coche au moins un élève avant de partager.';return;}if(!confirm('Partager « '+v.title+' » avec '+ids.length+' élève(s) sélectionné(s) ?'))return;btn.disabled=true;if(status)status.textContent='Préparation des copies privées…';let done=0,failed=[];for(const studentId of ids){try{const safeName=(v.storage_path.split('/').pop()||'video.mp4').replace(/[^a-zA-Z0-9._-]/g,'_');const destination=studentId+'/studio-videos/'+v.id+'/'+safeName;const {error:copyError}=await tahaClient.storage.from('taha-student-documents').copy(v.storage_path,destination);if(copyError)throw copyError;const {error:insertError}=await tahaClient.from('taha_studio_media').insert({title:v.title,description:v.description||'',media_type:'video',storage_path:destination,mime_type:v.mime_type,file_size_bytes:v.file_size_bytes,duration_seconds:v.duration_seconds,overlay_title:v.overlay_title||'',overlay_subtitle:v.overlay_subtitle||'',student_id:studentId,is_published:true,created_by:currentTahaUser.id});if(insertError){await tahaClient.storage.from('taha-student-documents').remove([destination]);throw insertError;}done++;}catch(e){failed.push((tahaStudioStudentsCache.find(s=>s.id===studentId)?.full_name||'Élève')+': '+(e.message||'erreur'));}}if(status)status.textContent=done+' partage(s) enregistré(s).'+(failed.length?' Échecs : '+failed.join(' · '):' Les vidéos apparaîtront dans les boîtes vidéo correspondantes.');btn.disabled=false;}));}
async function initTahaVideoStudioAdmin(){const section=$('tahaVideoStudio');if(!section||!tahaClient||!['admin','director'].includes(currentTahaProfile?.role))return;if(!section.dataset.bound){section.dataset.bound='1';$('tahaVideoFile')?.addEventListener('change',()=>{const file=$('tahaVideoFile').files?.[0],video=$('tahaVideoSourcePreview');const chosen=$('tahaVideoFile').files||[];const hint=$('tahaVideoFile').parentElement.querySelector('small');if(hint)hint.textContent=chosen.length?chosen.length+' vidéo(s) sélectionnée(s) · 500 Mo maximum chacune.':'Sélectionne une ou plusieurs vidéos dans ton téléphone.';if(tahaStudioPreviewObjectUrl)URL.revokeObjectURL(tahaStudioPreviewObjectUrl);if(video){video.removeAttribute('src');if(file){tahaStudioPreviewObjectUrl=URL.createObjectURL(file);video.src=tahaStudioPreviewObjectUrl;}}updateTahaVideoPreview();});['tahaVideoOverlayTitle','tahaVideoOverlaySubtitle','tahaVideoTheme'].forEach(id=>$(id)?.addEventListener('input',updateTahaVideoPreview));$('tahaVideoRefreshLibrary')?.addEventListener('click',()=>renderTahaVideoLibrary().catch(e=>tahaStudioStatus('Actualisation impossible : '+e.message)));$('tahaVideoClearStudents')?.addEventListener('click',()=>{$('tahaVideoRecipients')?.querySelectorAll('[data-taha-video-student]').forEach(x=>x.checked=false);if($('tahaVideoSelectAllStudents'))$('tahaVideoSelectAllStudents').checked=false;});
$('tahaVideoExportButton')?.addEventListener('click',async()=>{
 const video=$('tahaVideoSourcePreview'),button=$('tahaVideoExportButton');
 if(!tahaStudioCurrentVideoId||!tahaStudioCurrentSourcePath||!video?.src){tahaStudioStatus('Enregistre d’abord la vidéo originale dans ta bibliothèque.');return;}
 const capture=video.captureStream||video.mozCaptureStream;
 if(!capture||typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream){tahaStudioStatus('Cet appareil ne permet pas l’export vidéo habillé dans son navigateur. Tu peux conserver et partager la vidéo originale.');return;}
 const mimeTypes=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/webm'];
 const mimeType=mimeTypes.find(type=>MediaRecorder.isTypeSupported(type));
 if(!mimeType){tahaStudioStatus('Le navigateur ne propose aucun format vidéo exportable compatible.');return;}
 button.disabled=true;button.textContent='Export vidéo en cours…';tahaStudioStatus('Lecture et composition de la vidéo. Garde cette page ouverte jusqu’à la fin de l’export.');
 const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;const ctx=canvas.getContext('2d');
 const canvasStream=canvas.captureStream(30);let sourceStream;
 try{sourceStream=capture.call(video);}catch(e){button.disabled=false;button.textContent='🎬 Exporter la vidéo avec l’habillage intégré';tahaStudioStatus('Impossible de récupérer la piste audio de cette vidéo : '+e.message);return;}
 const stream=new MediaStream([...canvasStream.getVideoTracks(),...sourceStream.getAudioTracks()]);
 const recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:4500000});const chunks=[];
 const title=$('tahaVideoOverlayTitle').value.trim()||'TAHA ACADEMY',subtitle=$('tahaVideoOverlaySubtitle').value.trim(),theme=$('tahaVideoTheme').value;
 let raf=0,failed=null;
 const draw=()=>{
  ctx.fillStyle='#101b16';ctx.fillRect(0,0,1280,720);
  if(video.videoWidth&&video.videoHeight){const scale=Math.min(1280/video.videoWidth,720/video.videoHeight),w=video.videoWidth*scale,h=video.videoHeight*scale;ctx.drawImage(video,(1280-w)/2,(720-h)/2,w,h);}
  const grad=ctx.createLinearGradient(0,480,0,720);grad.addColorStop(0,'rgba(0,0,0,0)');grad.addColorStop(1,theme==='light'?'rgba(248,250,246,.96)':'rgba(0,0,0,.88)');ctx.fillStyle=grad;ctx.fillRect(0,450,1280,270);
  const light=theme==='light';ctx.fillStyle=light?'#164a36':'#ffffff';ctx.font='bold 42px Arial';ctx.fillText(title.slice(0,90),64,635,1150);
  ctx.font='26px Arial';ctx.fillStyle=light?'#315a47':'#f4e5bf';ctx.fillText(subtitle.slice(0,120),66,680,1140);
  ctx.fillStyle=theme==='green'?'#c5a65b':(light?'#164a36':'#ffffff');ctx.fillRect(0,708,1280,12);
  raf=requestAnimationFrame(draw);
 };
 recorder.ondataavailable=e=>{if(e.data?.size)chunks.push(e.data);};
 recorder.onerror=e=>{failed=e.error||new Error('Erreur MediaRecorder');};
 recorder.onstop=async()=>{
  cancelAnimationFrame(raf);canvasStream.getTracks().forEach(t=>t.stop());sourceStream.getTracks().forEach(t=>t.stop());
  if(failed){tahaStudioStatus('Export interrompu : '+(failed.message||'erreur'));button.disabled=false;button.textContent='🎬 Exporter la vidéo avec l’habillage intégré';return;}
  const blob=new Blob(chunks,{type:mimeType});
  if(!blob.size){tahaStudioStatus('Le navigateur a produit un fichier vidéo vide.');button.disabled=false;button.textContent='🎬 Exporter la vidéo avec l’habillage intégré';return;}
  try{
   const ext=mimeType.includes('mp4')?'mp4':'webm',finalPath='studio-library/'+tahaStudioCurrentVideoId+'/decorated.'+ext;
   tahaStudioStatus('Envoi de la version habillée dans la bibliothèque privée…');
   const {error:uploadError}=await tahaClient.storage.from('taha-student-documents').upload(finalPath,blob,{contentType:mimeType,upsert:true});if(uploadError)throw uploadError;
   const {error:updateError}=await tahaClient.from('taha_studio_media').update({storage_path:finalPath,source_storage_path:tahaStudioCurrentSourcePath,mime_type:mimeType,file_size_bytes:blob.size,theme,overlay_title:title,overlay_subtitle:subtitle}).eq('id',tahaStudioCurrentVideoId);if(updateError)throw updateError;
   tahaStudioStatus('Export terminé : la version décorée est enregistrée. La vidéo originale reste conservée pour garder une source modifiable.');
   await renderTahaVideoLibrary();
  }catch(error){tahaStudioStatus('La version décorée n’a pas pu être enregistrée : '+(error.message||'erreur'));}
  finally{button.disabled=false;button.textContent='🎬 Réexporter avec les modifications';}
 };
 try{video.pause();video.currentTime=0;await new Promise((resolve,reject)=>{if(video.readyState>=2)return resolve();video.addEventListener('loadeddata',resolve,{once:true});video.addEventListener('error',()=>reject(new Error('Vidéo source illisible')), {once:true});});draw();recorder.start(1000);await video.play();video.addEventListener('ended',()=>{if(recorder.state!=='inactive')recorder.stop();},{once:true});}
 catch(error){if(recorder.state!=='inactive')recorder.stop();else{canvasStream.getTracks().forEach(t=>t.stop());sourceStream.getTracks().forEach(t=>t.stop());button.disabled=false;button.textContent='🎬 Exporter la vidéo avec l’habillage intégré';tahaStudioStatus('Lecture impossible pour exporter : '+(error.message||'erreur'));}}
});

$('tahaVideoUploadForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const files=Array.from($('tahaVideoFile')?.files||[]),baseTitle=$('tahaVideoTitle')?.value.trim();
 if(!files.length||!baseTitle){tahaStudioStatus('Ajoute au moins une vidéo et un titre.');return;}
 const invalid=files.find(f=>!f.type.startsWith('video/'));if(invalid){tahaStudioStatus('Fichier non reconnu comme vidéo : '+invalid.name);return;}
 const oversized=files.find(f=>f.size>500*1024*1024);if(oversized){tahaStudioStatus('Une vidéo dépasse la limite de 500 Mo : '+oversized.name);return;}
 const button=$('tahaVideoSaveButton');button.disabled=true;button.textContent='Enregistrement de la série…';let saved=0,errors=[];
 for(let index=0;index<files.length;index++){
  const file=files[index],id=crypto.randomUUID(),ext=(file.name.split('.').pop()||'mp4').replace(/[^a-zA-Z0-9]/g,'').slice(0,8)||'mp4',path='studio-library/'+id+'/original.'+ext;
  const baseName=file.name.replace(/\.[^.]+$/,'').replace(/[_-]+/g,' ').trim();
  const title=files.length===1?baseTitle:baseTitle+' — '+baseName;
  try{
   tahaStudioStatus('Enregistrement de la vidéo '+(index+1)+'/'+files.length+' : '+file.name);
   const {error:uploadError}=await tahaClient.storage.from('taha-student-documents').upload(path,file,{contentType:file.type,upsert:false});if(uploadError)throw uploadError;
   const preview=$('tahaVideoSourcePreview');const duration=files.length===1&&Number.isFinite(preview?.duration)?Math.round(preview.duration):null;
   const {error:insertError}=await tahaClient.from('taha_studio_media').insert({id,title,description:$('tahaVideoDescription').value.trim(),media_type:'video',storage_path:path,source_storage_path:path,theme:$('tahaVideoTheme').value,mime_type:file.type,file_size_bytes:file.size,duration_seconds:duration,overlay_title:$('tahaVideoOverlayTitle').value.trim()||'TAHA ACADEMY',overlay_subtitle:$('tahaVideoOverlaySubtitle').value.trim(),student_id:null,is_published:false,created_by:currentTahaUser.id});
   if(insertError){await tahaClient.storage.from('taha-student-documents').remove([path]);throw insertError;}
   saved++;if(files.length===1){tahaStudioCurrentVideoId=id;tahaStudioCurrentSourcePath=path;}else{tahaStudioCurrentVideoId=null;tahaStudioCurrentSourcePath=null;}
  }catch(error){errors.push(file.name+' : '+(error.message||'erreur'));}
 }
 $('tahaVideoExportButton').disabled=!(saved===1&&files.length===1&&tahaStudioCurrentVideoId);
 tahaStudioStatus(saved+' vidéo(s) ajoutée(s) à la bibliothèque privée.'+(errors.length?' Échecs : '+errors.join(' · '):' Aucune vidéo n’a été partagée automatiquement. Pour exporter une version décorée, sélectionne une seule vidéo à la fois.'));
 await renderTahaVideoLibrary();
 });$('tahaStudioLiveForm')?.addEventListener('submit',async e=>{e.preventDefault();const title=$('tahaStudioLiveTitle').value.trim(),description=$('tahaStudioLiveDescription').value.trim(),ids=Array.from($('tahaLiveRecipients')?.querySelectorAll('[data-taha-live-student]:checked')||[]).map(x=>x.dataset.tahaLiveStudent);if(!title||!ids.length){$('tahaLiveStatus').textContent='Saisis un titre et coche au moins un élève.';return;}const button=$('tahaLivePrepareButton');button.disabled=true;try{const {data:room,error}=await tahaClient.from('taha_studio_live_rooms').insert({title,description,status:'draft',created_by:currentTahaUser.id}).select('id').single();if(error)throw error;const {error:recipientError}=await tahaClient.from('taha_studio_live_recipients').insert(ids.map(student_id=>({room_id:room.id,student_id})));if(recipientError){await tahaClient.from('taha_studio_live_rooms').delete().eq('id',room.id);throw recipientError;}$('tahaLiveStatus').textContent='Direct préparé et audience enregistrée pour '+ids.length+' élève(s). Pour lancer le flux vidéo réel, il faut connecter LiveKit (URL, clé et secret serveur) au backend TAHA. Aucun élève n’a encore reçu de notification de direct.';$('tahaStudioLiveForm').reset();await renderTahaLiveSessions();}catch(error){$('tahaLiveStatus').textContent='Préparation impossible : '+(error.message||'erreur');}finally{button.disabled=false;}});}updateTahaVideoPreview();try{await loadTahaVideoRecipients();await renderTahaVideoLibrary();await loadTahaLiveRecipients();await renderTahaLiveSessions();}catch(error){tahaStudioStatus('Le Studio vidéo ne peut pas charger ses données : '+(error.message||'erreur'));console.error('TAHA Studio vidéo',error);}}

async function loadTahaLiveRecipients(){const root=$('tahaLiveRecipients');if(!root||!tahaClient)return;const {data,error}=await tahaClient.from('students').select('id,full_name').is('archived_at',null).order('full_name').limit(300);if(error)throw error;root.innerHTML=(data||[]).map(s=>'<label class="taha-video-recipient"><input type="checkbox" data-taha-live-student="'+tahaStudioEsc(s.id)+'"><span>'+tahaStudioEsc(s.full_name)+'</span></label>').join('')||'<p>Aucun élève actif.</p>';$('tahaLiveSelectAll')?.addEventListener('click',()=>root.querySelectorAll('[data-taha-live-student]').forEach(x=>x.checked=true));}
async function renderTahaLiveSessions(){const root=$('tahaLiveSessionsList');if(!root||!tahaClient)return;const {data,error}=await tahaClient.from('taha_studio_live_rooms').select('id,title,description,status,created_at').order('created_at',{ascending:false}).limit(30);if(error)throw error;root.innerHTML=data?.length?'<div class="taha-live-session-list">'+data.map(r=>'<article class="taha-live-session"><div><b>'+tahaStudioEsc(r.title)+'</b><p>'+tahaStudioEsc(r.description||'')+'</p><small>'+new Date(r.created_at).toLocaleString('fr-FR')+'</small></div><span class="taha-live-status">'+(r.status==='live'?'🔴 EN DIRECT':r.status==='ended'?'Terminé':r.status==='scheduled'?'Programmé':'Préparé · diffusion à connecter')+'</span></article>').join('')+'</div>':'<p class="taha-video-empty">Aucun direct préparé pour le moment.</p>';}

async function loadTahaStudentStudioMedia(studentId){
 const section=$('tahaStudioStudentLibrarySection'),root=$('tahaStudioStudentMedia');
 if(!section||!root||!studentId||!tahaClient)return;
 section.hidden=false;root.innerHTML='<p>Préparation de tes vidéos…</p>';
 const {data,error}=await tahaClient.from('taha_studio_media').select('id,title,description,storage_path,mime_type,file_size_bytes,duration_seconds,overlay_title,overlay_subtitle,created_at').eq('student_id',studentId).eq('is_published',true).order('created_at',{ascending:false});
 if(error){root.innerHTML='<p>Impossible de charger les vidéos : '+tahaStudioEsc(error.message)+'</p>';return;}
 if(!data?.length){root.innerHTML='<p>Aucune vidéo ne t’a encore été partagée.</p>';return;}
 root.innerHTML=data.map(v=>'<article class="taha-studio-student-video"><div class="taha-studio-student-video-frame" id="tahaStudentVideo-'+tahaStudioEsc(v.id)+'"><span>Préparation du lecteur vidéo…</span></div><div class="taha-studio-student-video-copy"><h4>'+tahaStudioEsc(v.title)+'</h4><p>'+tahaStudioEsc(v.description||'')+'</p><small>Partagée le '+new Date(v.created_at).toLocaleDateString('fr-FR')+'</small></div></article>').join('');
 // Générer les liens en parallèle pour ne pas faire attendre chaque vidéo la précédente.
 await Promise.all(data.map(async v=>{
  const frame=$('tahaStudentVideo-'+v.id);if(!frame)return;
  try{
   const {data:signed,error:signError}=await tahaClient.storage.from('taha-student-documents').createSignedUrl(v.storage_path,3600);
   if(signError)throw signError;
   if(!signed?.signedUrl)throw new Error('Lien de lecture non fourni.');
   const video=document.createElement('video');
   video.controls=true;video.playsInline=true;video.preload='auto';video.setAttribute('webkit-playsinline','');video.setAttribute('controlsList','nodownload');
   video.setAttribute('aria-label',v.title||'Vidéo TAHA');
   video.src=signed.signedUrl;
   const overlay=document.createElement('div');overlay.className='taha-studio-video-overlay';overlay.style.pointerEvents='none';
   const title=document.createElement('b');title.textContent=v.overlay_title||'TAHA ACADEMY';
   const subtitle=document.createElement('span');subtitle.textContent=v.overlay_subtitle||'';
   overlay.append(title,subtitle);frame.replaceChildren(video,overlay);
   video.addEventListener('error',()=>{const msg=document.createElement('p');msg.className='taha-video-playback-error';msg.textContent='Cette vidéo ne peut pas être lue dans ce format. Contactez votre professeur pour une version compatible.';frame.appendChild(msg);},{once:true});
   video.load();
  }catch(e){
   frame.textContent='Lecture indisponible : '+(e.message||'vérifiez votre connexion puis actualisez la page.');
  }
 }));
}

/* TAHA PWA installation: shared action from the site header and Messenger. */
(()=>{
 let installPrompt=null,setupDone=false;
 const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 const isStandalone=()=>window.matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 const buttons=()=>[document.getElementById("installAppBtn"),document.getElementById("tahaMessengerInstallBtn"),document.getElementById("studentInstallAppBtn")].filter(Boolean);
 function updateButtons(){
  const installed=isStandalone();
  buttons().forEach(button=>{button.hidden=installed;button.disabled=false;button.textContent=installPrompt?"Installer TAHA ACADEMY":"Installer l’application TAHA";});
 }
 function showInstallHelp(){
  if(isIOS()){
   alert("Pour installer TAHA sur iPhone ou iPad : ouvrez cette page dans Safari (pas dans WhatsApp), appuyez sur Partager, choisissez « Sur l’écran d’accueil », puis « Ajouter ». L’icône TAHA apparaîtra sur votre écran d’accueil. Ouvrez-la ensuite comme une application.");
   return;
  }
  alert("Pour installer TAHA sur Android : ouvrez le site dans Chrome ou Samsung Internet, appuyez sur le menu ⋮, puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ». Si l’option n’apparaît pas, ouvrez le site directement dans Chrome, vérifiez votre connexion et rechargez la page.");
 }
 async function installTahaApp(){
  if(isStandalone()){updateButtons();return;}
  if(installPrompt){
   const promptEvent=installPrompt;installPrompt=null;
   buttons().forEach(b=>b.disabled=true);
   try{
    await promptEvent.prompt();
    const choice=await promptEvent.userChoice;
    if(choice?.outcome==="accepted")buttons().forEach(b=>b.textContent="Installation acceptée");
    else buttons().forEach(b=>b.textContent="Installer l’application TAHA");
   }catch(error){console.error("TAHA PWA install:",error);showInstallHelp();}
   finally{buttons().forEach(b=>b.disabled=false);}
   return;
  }
  showInstallHelp();
 }
 window.installTahaApp=installTahaApp;
 function setupInstall(){
  if(setupDone)return;setupDone=true;
  buttons().forEach(button=>button.addEventListener("click",installTahaApp));
  window.addEventListener("beforeinstallprompt",event=>{
   event.preventDefault();installPrompt=event;updateButtons();
  });
  window.addEventListener("appinstalled",()=>{installPrompt=null;updateButtons();});
  updateButtons();
  if("serviceWorker" in navigator && location.protocol==="https:"){
   navigator.serviceWorker.register("/service-worker.js").catch(error=>console.warn("TAHA service worker:",error));
  }
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",setupInstall,{once:true});else setupInstall();
})();

/* TAHA in-app return navigation: keep the authenticated session and all loaded data. */
(()=>{
 const backTargets=[
  ['#studentFolder','← Retour à mes élèves / mon espace','folder'],
  ['#tahaStudioWorkspace','← Retour au tableau de bord','dashboard'],
  ['#tahaBooksLibrary','← Retour au tableau de bord','dashboard'],
  ['#tahaCallModule','← Retour au tableau de bord','dashboard'],
  ['#tahaMasterclassBox','← Retour au tableau de bord','dashboard'],
  ['#tahaVideoStudio','← Retour au tableau de bord','dashboard'],
  ['#tahaMessenger','← Retour au tableau de bord','dashboard'],
  ['#tahaAdminStudentInbox','← Retour au tableau de bord','dashboard'],
  ['#courseInquiryInbox','← Retour au tableau de bord','dashboard'],
  ['#studentJourney','← Retour au tableau de bord','dashboard']
 ];
 function addBackButtons(){
  const dashboard=document.getElementById('dashboardPanel');
  if(!dashboard||dashboard.hidden)return;
  backTargets.forEach(([selector,label,kind])=>{
   const panel=dashboard.querySelector(selector);
   if(!panel||panel.hidden||panel.querySelector(':scope > .taha-inapp-back'))return;
   const button=document.createElement('button');
   button.type='button';button.className='secondary-btn taha-inapp-back';button.textContent=label;
   button.addEventListener('click',()=>{
    if(kind==='folder'&&document.body.classList.contains('taha-student-entry')){
     document.querySelector('#studentPortalQuicklinks')?.scrollIntoView({behavior:'smooth',block:'start'});return;
    }
    if(kind==='folder'){
     panel.hidden=true;
     document.getElementById('studentDirectory')?.scrollIntoView({behavior:'smooth',block:'start'});
     return;
    }
    if(selector==='#tahaBooksLibrary'){document.getElementById('closeTahaBooks')?.click();}
    if(selector==='#tahaStudioWorkspace'){document.getElementById('tahaStudioClose')?.click();}
    document.getElementById('dashboardOverview')?.scrollIntoView({behavior:'smooth',block:'start'});
   });
   panel.insertBefore(button,panel.firstChild);
  });
 }
 const observer=new MutationObserver(addBackButtons);
 const start=()=>{const dashboard=document.getElementById('dashboardPanel');if(!dashboard)return;observer.observe(dashboard,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});addBackButtons();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
 window.addEventListener('taha-dashboard-ready',addBackButtons);
})();


/* Keep Android/iPhone browser Back inside TAHA and restore the last in-site view. */
(()=>{
 let armed=false;
 const visible=el=>!!el&&!el.hidden&&getComputedStyle(el).display!=='none';
 function currentInAppView(){
  const folder=document.getElementById('studentFolder');
  if(visible(folder)){
   const openPanel=folder.querySelector('.taha-student-content-panel:not([hidden])');
   const home=folder.querySelector('.taha-student-home:not([hidden])');
   return {kind:'folder',panel:openPanel?.dataset.studentPanel||'',home:!!home};
  }
  const dashboard=document.getElementById('dashboardPanel');
  if(visible(dashboard)){
   const panels=['#tahaStudioWorkspace','#tahaBooksLibrary','#tahaCallModule','#tahaMasterclassBox','#tahaVideoStudio','#tahaMessenger','#tahaAdminStudentInbox','#courseInquiryInbox','#studentJourney','#studentFolder'];
   for(const selector of panels){const el=dashboard.querySelector(selector);if(visible(el))return {kind:'dashboard',selector};}
   return {kind:'dashboard',selector:'#dashboardOverview'};
  }
  return {kind:'site',selector:'#dashboardPanel'};
 }
 function restore(view){
  const folder=document.getElementById('studentFolder');
  if(view?.kind==='folder'&&visible(folder)){
   const panels=[...folder.querySelectorAll('.taha-student-content-panel')];
   const active=panels.find(p=>!p.hidden);
   if(active){active.hidden=true;const home=folder.querySelector('.taha-student-home');if(home)home.hidden=false;folder.querySelector('.taha-student-folder-grid')?.setAttribute('hidden','');}
   folder.scrollIntoView({behavior:'smooth',block:'start'});return;
  }
  if(view?.kind==='dashboard'){
   const target=document.querySelector(view.selector)||document.getElementById('dashboardOverview')||document.getElementById('dashboardPanel');
   target?.scrollIntoView({behavior:'smooth',block:'start'});return;
  }
  const dashboard=document.getElementById('dashboardOverview')||document.getElementById('dashboardPanel');
  dashboard?.scrollIntoView({behavior:'smooth',block:'start'});
 }
 function arm(){
  if(armed)return;armed=true;
  try{history.pushState({tahaInAppGuard:true},'',location.href);}catch(_){}
  window.addEventListener('popstate',()=>{
   const view=currentInAppView();
   restore(view);
   try{history.pushState({tahaInAppGuard:true},'',location.href);}catch(_){}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arm,{once:true});else arm();
})();


/* Recherche rapide dans le tableau de bord TAHA : élèves, leçons et rubriques accessibles. */
(()=>{
 "use strict";
 if(window.__tahaGlobalSearchInstalled)return;window.__tahaGlobalSearchInstalled=true;
 const style=document.createElement("style");
 style.textContent=".taha-global-search{position:relative;z-index:30;margin:12px 0 18px;padding:12px;border:1px solid #d7e5db;border-radius:14px;background:#f5faf6}.taha-global-search form{display:flex;gap:8px;align-items:center}.taha-global-search input{flex:1;min-width:0;width:100%;padding:13px 14px;border:1px solid #bfd1c4;border-radius:10px;background:white;color:#173e30;font:inherit}.taha-global-search button{padding:12px 16px;border:0;border-radius:10px;background:#176347;color:white;font-weight:800;cursor:pointer}.taha-global-search-results{display:grid;gap:6px;margin-top:8px}.taha-global-search-results button{width:100%;text-align:left;background:white;color:#174b39;border:1px solid #dbe7de;padding:10px 12px;border-radius:9px;font-weight:600}.taha-global-search-results small{display:block;color:#65766b;font-weight:400;margin-top:3px}.taha-global-search-status{margin:7px 2px 0;color:#627469;font-size:13px}";
 document.head.appendChild(style);
 function mount(){
  const dashboard=document.querySelector("#dashboardPanel"),top=dashboard?.querySelector(".dashboard-top");
  if(!dashboard||!top||dashboard.querySelector(".taha-global-search"))return;
  const wrap=document.createElement("section");wrap.className="taha-global-search";wrap.setAttribute("aria-label","Recherche TAHA Academy");
  wrap.innerHTML="<form role='search'><input type='search' aria-label='Rechercher dans TAHA Academy' placeholder='Rechercher un élève, une leçon, un thème ou une rubrique…' autocomplete='off'><button type='submit'>🔎 Rechercher</button></form><div class='taha-global-search-results' hidden></div><p class='taha-global-search-status' role='status'>Recherchez rapidement dans les rubriques et les contenus auxquels vous avez accès.</p>";
  top.insertAdjacentElement("afterend",wrap);
  const form=wrap.querySelector("form"),input=wrap.querySelector("input"),results=wrap.querySelector(".taha-global-search-results"),status=wrap.querySelector(".taha-global-search-status");
  let items=[];
  const norm=v=>String(v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("fr").trim();
  function candidates(){
   const selectors=["#studentList .student-card","#studentList [data-student-card]","#studentFolder .student-box-section","#studentFolder .taha-student-content-panel","#studentFolder .student-box-record","#studentFolder .student-subject-folder","#studentFolder .student-mastery-library-item","#studentFolder .student-lesson-card","#studentFolder [id^='student-lesson-']","#studentFolder details","#adminTools section","#adminTools a[href]","#adminTools button","#dashboardPanel section[id]","#dashboardPanel article[id]","#dashboardPanel a[href]","#dashboardPanel h1,#dashboardPanel h2,#dashboardPanel h3,#dashboardPanel h4"];
   const found=new Set();
   selectors.forEach(sel=>document.querySelectorAll(sel).forEach(el=>{
    if(found.has(el)||el.closest(".taha-global-search")||el.closest("#tahaMessenger")||el.closest("#tahaBooksLibrary"))return;
    if(el.hidden||el.getAttribute("aria-hidden")==="true"||!el.getClientRects().length)return;
    if(el.closest("[hidden]"))return;
    const text=(el.innerText||el.textContent||"").replace(/\s+/g," ").trim();
    if(text.length<5)return;
    found.add(el);
   }));
   return [...found].map(el=>({el,text:(el.innerText||el.textContent||"").replace(/\s+/g," ").trim(),title:(el.querySelector("h1,h2,h3,h4,b,strong")?.textContent||el.getAttribute("aria-label")||"Contenu TAHA").trim()}));
  }
  function draw(){
   const q=norm(input.value);results.replaceChildren();if(!q){results.hidden=true;status.textContent="Recherchez rapidement dans les rubriques et les contenus auxquels vous avez accès.";return;}
   items=candidates().filter(x=>norm(x.text).includes(q)).slice(0,12);results.hidden=false;
   if(!items.length){status.textContent="Aucun résultat trouvé. Essayez un autre mot.";return;}
   status.textContent=items.length+" résultat(s) trouvé(s).";items.forEach((item,i)=>{const b=document.createElement("button");b.type="button";b.textContent=item.title||"Résultat";const small=document.createElement("small");small.textContent=item.text.slice(0,150)+(item.text.length>150?"…":"");b.appendChild(small);b.addEventListener("click",()=>{let el=item.el;for(let p=el;p&&p!==document.body;p=p.parentElement){if(p.tagName==="DETAILS")p.open=true;if(p.hidden)p.hidden=false;}if(el.closest("#studentList .student-card")||el.matches("[data-student-card]")){const open=el.querySelector("[data-student-section='lessons'],[data-student-section='info']");if(open)open.click();}el.scrollIntoView({behavior:"smooth",block:"center"});el.style.outline="3px solid #d6b64c";setTimeout(()=>el.style.outline="",1800);results.hidden=true;});results.appendChild(b);});
  }
  form.addEventListener("submit",e=>{e.preventDefault();draw();if(items[0])items[0].el.scrollIntoView({behavior:"smooth",block:"center"});});
  input.addEventListener("input",draw);
  input.addEventListener("keydown",e=>{if(e.key==="Escape"){input.value="";draw();}});
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
 const observer=new MutationObserver(mount);observer.observe(document.body,{childList:true,subtree:true});
})();


/* TAHA — ouverture fiable des boîtes élèves depuis la liste dynamique. */
(()=>{"use strict";
 if(window.__tahaStudentBoxGlobalOpenV1)return;
 window.__tahaStudentBoxGlobalOpenV1=true;
 let opening=null;
 async function openBox(id,section){
  id=String(id||"").trim();
  section=String(section||"info").trim()||"info";
  if(!id||typeof window.loadStudentFolder!=="function")return;
  if(opening===id)return;
  opening=id;
  const folder=document.getElementById("studentFolder");
  const dashboard=document.getElementById("dashboardPanel");
  if(dashboard){dashboard.hidden=false;dashboard.style.removeProperty("display");}
  if(folder){
   folder.hidden=false;
   folder.removeAttribute("hidden");
   folder.style.setProperty("display","block","important");
   folder.style.setProperty("visibility","visible","important");
   folder.setAttribute("aria-busy","true");
   folder.innerHTML='<div class="folder-loading" role="status">Ouverture de la boîte pédagogique…</div>';
   folder.scrollIntoView({behavior:"smooth",block:"start"});
  }
  try{
   await window.loadStudentFolder(id,true);
   if(folder){
    folder.hidden=false;folder.removeAttribute("hidden");
    folder.style.setProperty("display","block","important");
    folder.style.setProperty("visibility","visible","important");
    folder.removeAttribute("aria-busy");
    const target=folder.querySelector("#student-box-"+CSS.escape(section));
    if(target)target.scrollIntoView({behavior:"smooth",block:"start"});
    else folder.scrollIntoView({behavior:"smooth",block:"start"});
   }
  }catch(error){
   if(folder){
    folder.hidden=false;folder.removeAttribute("hidden");
    folder.style.setProperty("display","block","important");
    folder.removeAttribute("aria-busy");
    folder.innerHTML='<div class="folder-error" role="alert"><b>Impossible d’ouvrir cette boîte.</b><p></p><button type="button" class="secondary-btn" data-taha-retry-box>Réessayer</button></div>';
    folder.querySelector(".folder-error p").textContent=error?.message||"Erreur de chargement.";
    folder.querySelector("[data-taha-retry-box]")?.addEventListener("click",()=>openBox(id,section),{once:true});
    folder.scrollIntoView({behavior:"smooth",block:"start"});
   }
  }finally{opening=null;}
 }
 document.addEventListener("click",event=>{
  const trigger=event.target.closest("#studentList button[data-student][data-student-section], #studentList button.student-open-full[data-student]");
  if(!trigger)return;
  // La fonction loadStudentFolder vit dans la portée de l'initialisation du tableau
  // de bord. Tant qu'elle n'a pas été exposée, laisser le gestionnaire local
  // openStudentBox traiter le clic au lieu de bloquer l'événement.
  if(typeof window.loadStudentFolder!=="function")return;
  event.preventDefault();event.stopImmediatePropagation();
  void openBox(trigger.dataset.student,trigger.dataset.studentSection||"info");
 },true);
 window.tahaOpenStudentBox=openBox;
})();


/* TAHA — boîte pédagogique des récitateurs : catalogue MP3Quran v4, Coran complet et répétition des ayat. */
(()=>{"use strict";
 if(window.__tahaQuranReciterLibraryV1)return;window.__tahaQuranReciterLibraryV1=true;
 const api="https://api.mp3quran.net/v4";
 const byId=id=>document.getElementById(id);
 const styleNames={murattal:"Murattal · lecture posée",mujawwad:"Mujawwad · récitation mélodieuse",muallim:"Mu’allim · Ta’lim al-atfal",featured:"Sélection spéciale",archival:"Archives"};
 const $={
  reload:byId("tahaQuranReciterReload"),person:byId("tahaQuranReciterPerson"),style:byId("tahaQuranReciterStyle"),version:byId("tahaQuranReciterVersion"),
  scope:byId("tahaQuranReciterScope"),surahWrap:byId("tahaQuranReciterSurahWrap"),surah:byId("tahaQuranReciterSurah"),
  startWrap:byId("tahaQuranReciterStartWrap"),endWrap:byId("tahaQuranReciterEndWrap"),start:byId("tahaQuranReciterStart"),end:byId("tahaQuranReciterEnd"),
  repeat:byId("tahaQuranReciterRepeat"),play:byId("tahaQuranReciterPlay"),pause:byId("tahaQuranReciterPause"),stop:byId("tahaQuranReciterStop"),
  previous:byId("tahaQuranReciterPrevious"),next:byId("tahaQuranReciterNext"),audio:byId("tahaQuranReciterAudio"),
  now:byId("tahaQuranReciterNow"),status:byId("tahaQuranReciterStatus"),progress:byId("tahaQuranReciterProgress"),count:byId("tahaQuranReciterCount")
 };
 if(!$.person||!$.audio)return;
 let reciters=[],recitations=[],surahs=[],reciterLoadToken=0,currentSurahIndex=0,currentAyahIndex=0,repeatNumber=1,repeatCount=3,playing=false,loading=false,loaded=false,stopRequested=false,activeRows=[],currentRecitation=null,requestToken=0,cache=new Map();
 const say=message=>{if($.status)$.status.textContent=message;};
 const safeJson=async response=>{if(!response.ok){const body=await response.json().catch(()=>({}));const error=new Error(body.error?.message||"Le catalogue audio a répondu "+response.status+".");error.status=response.status;error.retryAfter=Number(response.headers.get("Retry-After"))||0;throw error;}return response.json();};
 const request=async url=>{let last;for(let attempt=0;attempt<3;attempt++){const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),18000);try{const response=await fetch(url,{signal:controller.signal,headers:{Accept:"application/json"}});return await safeJson(response);}catch(error){last=error;if(attempt===2||[400,401,403,404].includes(error.status))break;const wait=Math.max(error.retryAfter*1000,600*(attempt+1));await new Promise(resolve=>setTimeout(resolve,Math.min(wait,5000)));}finally{clearTimeout(timer);}}throw new Error(last&&last.name==="AbortError"?"Le catalogue met trop de temps à répondre. Vérifiez Internet puis réessayez.":(last&&last.message)||"Le service audio est momentanément indisponible.");};
 const fullCoverage=item=>item?.coverage?.complete===true||(Array.isArray(item?.coverage?.surahs)&&item.coverage.surahs.length>=114);
 const styleLabel=styleNames;
 const surahTitle=n=>{const item=surahs.find(x=>Number(x.number)===Number(n));return item?(item.englishName||item.name||"Sourate "+n)+" · "+(item.name||""):"Sourate "+n;};
 const updateProgress=()=>{if($.progress){const total=114,done=$.scope.value==="all"?currentSurahIndex/total:(currentAyahIndex/Math.max(1,activeRows.length));$.progress.style.width=Math.max(0,Math.min(100,done*100))+"%";}};
 const setButtons=()=>{if($.play)$.play.disabled=loading||!$.version.value;if($.pause)$.pause.disabled=!loaded||$.audio.paused;if($.stop)$.stop.disabled=!loaded&&!playing&&!loading;if($.previous)$.previous.disabled=loading||$.scope.value!=="all"||currentSurahIndex<=0;if($.next)$.next.disabled=loading||$.scope.value!=="all"||currentSurahIndex>=113;};
 const toggleRange=()=>{const single=$.scope.value==="surah";$.surahWrap.hidden=!single;$.startWrap.hidden=!single;$.endWrap.hidden=!single;};
 const resetPlayer=()=>{stopRequested=true;requestToken++;playing=false;loaded=false;loading=false;$.audio.pause();$.audio.removeAttribute("src");$.audio.load();activeRows=[];currentAyahIndex=0;repeatNumber=1;if($.progress)$.progress.style.width="0%";setButtons();};
 const recitationOptions=()=>{
  const style=$.style.value;
  const matchesStyle=item=>{const value=String(item.style||item.style_name||item.type||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");if(style==="muallim")return /mu.?allim|ta.?lim|atfal|children|teaching/.test(value);return value===style;};
  const styleRows=recitations.filter(matchesStyle);
  const rows=styleRows.filter(item=>fullCoverage(item)||style==="muallim");
  $.version.innerHTML=rows.map(item=>{const riwayah=(item.riwayahs||[]).map(r=>r.code||r.name||"").filter(Boolean).join(" · ");return '<option value="'+String(item.code||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;")+'">'+(riwayah||"Riwāya disponible")+" · "+(item.code||"")+'</option>';}).join("");
  $.version.disabled=!rows.length;
  if(!rows.length){$.version.innerHTML='<option value="">Aucune version disponible pour ce style</option>';say("Aucune récitation de ce style n’est répertoriée pour ce réciteur. Essayez Mahmoud Khalil Al-Hussary ou un autre style.");}
  else {const complete=rows.filter(fullCoverage).length;const partial=rows.length-complete;say(complete+" version(s) Coran complet"+(partial?" · "+partial+" version(s) Mu’allim à écouter sourate par sourate":"")+" · "+(styleLabel[style]||style)+".");}
  currentRecitation=rows[0]||null;
  const allOption=$.scope.querySelector('option[value="all"]');if(allOption){const complete=!!currentRecitation&&fullCoverage(currentRecitation);allOption.disabled=!complete;if(!complete&&$.scope.value==="all")$.scope.value="surah";}
  setButtons();
 };
 const loadRecitations=async code=>{
  const token=++reciterLoadToken;resetPlayer();$.version.disabled=true;$.version.innerHTML='<option>Chargement des versions…</option>';
  try{let rows=cache.get(code);if(!rows){const json=await request(api+"/recitations?reciter="+encodeURIComponent(code)+"&all=true");rows=Array.isArray(json.data)?json.data:[];cache.set(code,rows);}if(token!==reciterLoadToken)return;
   recitations=rows;recitationOptions();
  }catch(error){if(token!==reciterLoadToken)return;$.version.innerHTML='<option value="">Catalogue indisponible</option>';say(error.message||"Impossible de charger les versions de ce réciteur.");}
 };
 const loadReciters=async()=>{
  try{
   say("Chargement de la liste des récitateurs…");
   const [rjson,sjson]=await Promise.all([
    request(api+"/reciters?all=true"),
    request(api+"/surahs?all=true")
   ]);
   reciters=Array.isArray(rjson.data)?rjson.data:[];
   surahs=Array.isArray(sjson.data)?sjson.data:[];
   $.count.textContent=reciters.length+" réciteurs dans le catalogue";
   $.surah.innerHTML=surahs.map(s=>'<option value="'+Number(s.number)+'">'+Number(s.number)+". "+(s.name||s.englishName||"Sourate "+s.number)+"</option>").join("");
   $.person.innerHTML=reciters.map(r=>'<option value="'+String(r.code||"").replace(/&/g,"&amp;").replace(/"/g,"&quot;")+'">'+(r.name_latin||r.name||r.code)+" · "+(Number(r.recitation_count)||0)+" version(s)</option>").join("");
   const husary=reciters.find(r=>/husary|husari|hussary/i.test(String(r.code||"")+" "+String(r.name_latin||r.name||"")));if(husary)$.person.value=husary.code;
   if(!reciters.length)throw new Error("Aucun réciteur n’est actuellement répertorié dans le catalogue.");
   await loadRecitations($.person.value||reciters[0].code);
  }catch(error){$.count.textContent="Catalogue non disponible";say(error.message||"Le catalogue des réciteurs n’a pas pu être chargé. Réessayez avec une connexion Internet.");}
 };
 const normalizeAyahRows=data=>{
  const raw=Array.isArray(data)?data:(data?.ayahs||data?.timings||data?.rows||data?.items||data?.data?.ayahs||[]);
  return (Array.isArray(raw)?raw:[]).map(row=>Array.isArray(row)?{ayah:Number(row[0]),start:Number(row[1]),end:Number(row[2])}:{ayah:Number(row.ayah??row.ayah_number??row.number),start:Number(row.start_ms??row.start),end:Number(row.end_ms??row.end)})
   .filter(row=>Number.isInteger(row.ayah)&&Number.isFinite(row.start)&&Number.isFinite(row.end)&&row.end>row.start).sort((a,b)=>a.ayah-b.ayah);
 };
 const startCurrentSurah=async()=>{
  const token=++requestToken;$.audio.pause();loading=true;loaded=false;playing=false;setButtons();
  const number=$.scope.value==="all"?currentSurahIndex+1:Number($.surah.value);
  const selected=currentRecitation;if(!selected)throw new Error("Choisissez une version complète.");
  const code=selected.code;const path=String(code).split("/").map(encodeURIComponent).join("/");
  $.now.textContent=surahTitle(number);say("Chargement du fichier audio de "+surahTitle(number)+"…");
  try{
   const audioJson=await request(api+"/recitations/"+path+"/surahs/"+number);
   if(token!==requestToken||stopRequested)return;
   const audioData=audioJson.data?.data||audioJson.data||audioJson;
   const audioUrl=audioData?.files?.original?.url||audioData?.files?.mp3_64?.url||audioData?.files?.url||audioData?.url||"";
   if(!audioUrl)throw new Error("Aucun fichier audio n’est fourni pour "+surahTitle(number)+" dans cette version.");
   activeRows=[];currentAyahIndex=0;repeatNumber=1;repeatCount=Math.max(1,Number($.repeat.value)||1);
   $.audio.pause();$.audio.src=audioUrl;$.audio.load();
   await new Promise((resolve,reject)=>{
    if($.audio.readyState>=1){resolve();return;}
    let settled=false;let timer;
    const finish=(fn,value)=>{if(settled)return;settled=true;clearTimeout(timer);$.audio.removeEventListener("loadedmetadata",onReady);$.audio.removeEventListener("error",onError);fn(value);};
    const onReady=()=>finish(resolve);const onError=()=>finish(reject,new Error("Le fichier audio ne peut pas être chargé. Vérifiez Internet ou essayez une autre version."));
    timer=setTimeout(()=>finish(reject,new Error("Le chargement audio est trop long. Vérifiez votre connexion puis réessayez.")),25000);
    $.audio.addEventListener("loadedmetadata",onReady,{once:true});$.audio.addEventListener("error",onError,{once:true});
   });
   if(token!==requestToken||stopRequested)return;
   loaded=true;loading=false;setButtons();$.audio.currentTime=0;
   $.now.textContent=surahTitle(number)+" · audio complet";
   say("Audio prêt. Démarrage de la récitation…");
   try{await $.audio.play();playing=true;say("Lecture audio en cours.");}
   catch(error){playing=false;say("Le fichier est chargé. Appuyez sur ▶ dans le lecteur audio ci-dessous pour écouter.");}
   setButtons();updateProgress();
   void (async()=>{
    try{
     const timingJson=await request(api+"/recitations/"+path+"/surahs/"+number+"/ayah-timings?all=true");
     if(token!==requestToken||stopRequested)return;
     let rows=normalizeAyahRows(timingJson.data);
     if($.scope.value==="surah"){
      const from=Math.max(1,Number($.start.value)||1),to=Math.max(from,Number($.end.value)||from);
      rows=rows.filter(r=>r.ayah>=from&&r.ayah<=to);
     }
     if(!rows.length){say("La récitation continue. Le suivi automatique des versets n’est pas disponible pour cette version.");return;}
     activeRows=rows;
     const elapsed=$.audio.currentTime*1000;
     let index=rows.findIndex(r=>elapsed>=r.start&&elapsed<r.end);
     if(index<0){index=rows.findIndex(r=>r.start>elapsed);if(index<0)index=rows.length-1;}
     currentAyahIndex=index;
     if($.scope.value==="surah"&&elapsed<rows[0].start)$.audio.currentTime=rows[0].start/1000;
     const row=rows[currentAyahIndex];if(row){$.now.textContent=surahTitle(number)+" · verset "+row.ayah;say("Lecture en cours · suivi des versets activé.");}
    }catch(error){if(token===requestToken)say("Le son continue. Les repères des versets sont momentanément indisponibles.");}
   })();
  }catch(error){if(token===requestToken){loading=false;loaded=false;setButtons();say(error.message||"Impossible de démarrer cette sourate.");}}
 };
 const advanceAyah=()=>{
  if(stopRequested||!activeRows.length)return;
  const row=activeRows[currentAyahIndex];if(!row)return;
  if(repeatNumber<repeatCount){
   repeatNumber++;$.audio.currentTime=row.start/1000;
   $.now.textContent=surahTitle($.scope.value==="all"?currentSurahIndex+1:$.surah.value)+" · verset "+row.ayah+" · répétition "+repeatNumber+"/"+repeatCount;
   say("Répétition du verset "+row.ayah+" · "+repeatNumber+"/"+repeatCount+".");return;
  }
  currentAyahIndex++;repeatNumber=1;
  if(currentAyahIndex<activeRows.length){
   const next=activeRows[currentAyahIndex];$.audio.currentTime=next.start/1000;
   $.now.textContent=surahTitle($.scope.value==="all"?currentSurahIndex+1:$.surah.value)+" · verset "+next.ayah+" · répétition 1/"+repeatCount;
   updateProgress();return;
  }
  if($.scope.value==="all"&&fullCoverage(currentRecitation)&&currentSurahIndex<113){currentSurahIndex++;void startCurrentSurah();return;}
  $.audio.pause();playing=false;loaded=false;$.now.textContent="Récitation terminée";say("La plage choisie est terminée. Vous pouvez choisir un autre réciteur ou recommencer.");if($.progress)$.progress.style.width="100%";setButtons();
 };
 const syncPlayback=()=>{
  if(!loaded||stopRequested||$.audio.paused||!activeRows.length)return;
  const row=activeRows[currentAyahIndex];if(!row)return;
  const elapsed=$.audio.currentTime*1000;
  if(elapsed>=row.end-90)advanceAyah();
 };
 $.audio.addEventListener("timeupdate",syncPlayback);
 $.audio.addEventListener("play",()=>{playing=true;say("Lecture en cours.");setButtons();});
 $.audio.addEventListener("pause",()=>{playing=false;setButtons();});
 $.audio.addEventListener("ended",()=>{if(!loaded||stopRequested)return;if(activeRows.length){advanceAyah();return;}if($.scope.value==="all"&&fullCoverage(currentRecitation)&&currentSurahIndex<113){currentSurahIndex++;void startCurrentSurah();return;}loaded=false;playing=false;$.now.textContent="Récitation terminée";say("La sourate est terminée.");setButtons();});
 $.audio.addEventListener("error",()=>{if(!stopRequested){loaded=false;playing=false;loading=false;setButtons();say("Erreur de lecture audio. Vérifiez votre connexion ou choisissez une autre version du réciteur.");}});
 $.play.addEventListener("click",()=>{
  if(loaded&&$.audio.paused){$.audio.play().then(()=>{playing=true;setButtons();}).catch(()=>say("Touchez Lecture sur le lecteur audio pour reprendre."));return;}
  if(loading)return;stopRequested=false;currentSurahIndex=$.scope.value==="all"?0:Math.max(0,Number($.surah.value)-1);void startCurrentSurah();
 });
 $.pause.addEventListener("click",()=>{if(!$.audio.paused){$.audio.pause();say("Lecture mise en pause.");}});
 $.stop.addEventListener("click",()=>{resetPlayer();$.now.textContent="Lecture arrêtée";say("Lecture arrêtée.");});
 $.previous.addEventListener("click",()=>{if($.scope.value!=="all"||currentSurahIndex<=0)return;stopRequested=false;currentSurahIndex--;void startCurrentSurah();});
 $.next.addEventListener("click",()=>{if($.scope.value!=="all"||currentSurahIndex>=113)return;stopRequested=false;currentSurahIndex++;void startCurrentSurah();});
 $.person.addEventListener("change",()=>{void loadRecitations($.person.value);});
 $.style.addEventListener("change",()=>{resetPlayer();recitationOptions();});
 $.version.addEventListener("change",()=>{resetPlayer();currentRecitation=recitations.find(r=>r.code===$.version.value)||null;setButtons();});
 $.scope.addEventListener("change",()=>{resetPlayer();toggleRange();});
 $.surah.addEventListener("change",()=>{resetPlayer();const selected=surahs.find(s=>Number(s.number)===Number($.surah.value));if(selected){$.start.max=selected.ayah_count||selected.numberOfAyahs||286;$.end.max=$.start.max;$.start.value=1;$.end.value=$.start.max;}});
 $.start.addEventListener("change",()=>{const n=Math.max(1,Number($.start.value)||1);$.start.value=n;if(Number($.end.value)<n)$.end.value=n;});
 $.end.addEventListener("change",()=>{const n=Math.max(Number($.start.value)||1,Number($.end.value)||1);$.end.value=n;});
 $.repeat.addEventListener("change",()=>{repeatCount=Math.max(1,Number($.repeat.value)||1);});
 if($.reload)$.reload.addEventListener("click",()=>{cache.clear();void loadReciters();});
 toggleRange();setButtons();void loadReciters();
})();
