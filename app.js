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
let activeLetter=0, activeLesson=0, quizIndex=1, shapeIndex=1;
const letterForms=[
['ا','ا','ـا','ـا'],['ب','بـ','ـبـ','ـب'],['ت','تـ','ـتـ','ـت'],['ث','ثـ','ـثـ','ـث'],['ج','جـ','ـجـ','ـج'],['ح','حـ','ـحـ','ـح'],['خ','خـ','ـخـ','ـخ'],
['د','د','ـد','ـد'],['ذ','ذ','ـذ','ـذ'],['ر','ر','ـر','ـر'],['ز','ز','ـز','ـز'],['س','سـ','ـسـ','ـس'],['ش','شـ','ـشـ','ـش'],['ص','صـ','ـصـ','ـص'],
['ض','ضـ','ـضـ','ـض'],['ط','طـ','ـطـ','ـط'],['ظ','ظـ','ـظـ','ـظ'],['ع','عـ','ـعـ','ـع'],['غ','غـ','ـغـ','ـغ'],['ف','فـ','ـفـ','ـف'],['ق','قـ','ـقـ','ـق'],
['ك','كـ','ـكـ','ـك'],['ل','لـ','ـلـ','ـل'],['م','مـ','ـمـ','ـم'],['ن','نـ','ـنـ','ـن'],['ه','هـ','ـهـ','ـه'],['و','و','ـو','ـو'],['ي','يـ','ـيـ','ـي']
];
const $=id=>document.getElementById(id);
function renderLetters(){ $('letterGrid').innerHTML=letters.map((l,i)=>'<button class="letter '+(i===activeLetter?'active':'')+'" data-letter="'+i+'" aria-label="'+l[1]+'">'+l[0]+'</button>').join('');document.querySelectorAll('[data-letter]').forEach(b=>b.addEventListener('click',()=>selectLetter(+b.dataset.letter)));selectLetter(activeLetter)}
function selectLetter(i){activeLetter=i;const l=letters[i],f=letterForms[i];$('bigLetter').textContent=l[0];$('letterName').textContent=l[1];$('letterHint').textContent='La lettre '+l[1]+'. Écoutez son nom, observez ses quatre formes et entraînez-vous à les reconnaître.';document.querySelectorAll('.letter').forEach((b,n)=>b.classList.toggle('active',n===i));$('letterForms').innerHTML=[['Isolée',f[0]],['Début',f[1]],['Milieu',f[2]],['Fin',f[3]]].map(x=>'<div class="form-card"><span>'+x[0]+'</span><strong>'+x[1]+'</strong><button data-say="'+x[1]+'" aria-label="Écouter la forme">🔊 Écouter</button></div>').join('');document.querySelectorAll('[data-say]').forEach(b=>b.addEventListener('click',()=>speak(b.dataset.say)))}
function speak(text){if(!('speechSynthesis'in window)){alert('La lecture audio n’est pas disponible sur cet appareil.');return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='ar-SA';u.rate=.75;const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('ar'));if(voice)u.voice=voice;speechSynthesis.speak(u)}
$('speakLetter').addEventListener('click',()=>speak(letters[activeLetter][2]+'، '+letters[activeLetter][1]));
function renderShapeQuiz(){shapeIndex=(shapeIndex+7)%28;const correct=letters[shapeIndex],form=letterForms[shapeIndex][2];$('shapeQuestion').textContent=form;$('shapePrompt').textContent='À quelle lettre appartient cette forme du milieu ?';const opts=[correct,letters[(shapeIndex+3)%28],letters[(shapeIndex+9)%28]].sort(()=>Math.random()-.5);$('shapeOptions').innerHTML=opts.map(c=>'<button data-shape="'+c[0]+'">'+c[0]+'</button>').join('');$('shapeFeedback').textContent='';document.querySelectorAll('[data-shape]').forEach(b=>b.addEventListener('click',()=>{$('shapeFeedback').textContent=b.dataset.shape===correct[0]?'Excellent ! Vous avez reconnu la forme.':'Pas encore. Regardez la lettre et réessayez.';$('shapeFeedback').style.color=b.dataset.shape===correct[0]?'#0c604c':'#9b573b';if(b.dataset.shape===correct[0])setTimeout(renderShapeQuiz,1100)}))}
function renderQuiz(){const correct=letters[quizIndex];const choices=[correct,letters[(quizIndex+4)%28],letters[(quizIndex+11)%28]].sort(()=>Math.random()-.5);$('quizPrompt').textContent='Quelle lettre correspond au nom « '+correct[1]+' » ?';$('quizOptions').innerHTML=choices.map(c=>'<button data-answer="'+c[0]+'">'+c[0]+'</button>').join('');$('quizFeedback').textContent='';document.querySelectorAll('[data-answer]').forEach(b=>b.addEventListener('click',()=>{$('quizFeedback').textContent=b.dataset.answer===correct[0]?'Très bien ! Bonne réponse.':'Essayez encore : relisez le nom de la lettre.';$('quizFeedback').style.color=b.dataset.answer===correct[0]?'#0c604c':'#9b573b'}))}
function renderLessonList(){$('lessonList').innerHTML=lessons.map((l,i)=>'<button class="lesson-choice '+(i===activeLesson?'active':'')+'" data-lesson="'+i+'">'+l.title+'<span>'+l.category+'</span></button>').join('');document.querySelectorAll('[data-lesson]').forEach(b=>b.addEventListener('click',()=>selectLesson(+b.dataset.lesson)))}
function selectLesson(i){activeLesson=(i+lessons.length)%lessons.length;const l=lessons[activeLesson];$('lessonCategory').textContent='LEÇON · '+l.category.toUpperCase();$('lessonTitle').textContent=l.title;$('lessonIntro').textContent=l.intro;$('lessonSteps').innerHTML=l.steps.map(s=>'<li>'+s+'</li>').join('');$('lessonNote').textContent=l.note;document.querySelectorAll('.lesson-choice').forEach((b,n)=>b.classList.toggle('active',n===i))}
$('prevLesson').addEventListener('click',()=>selectLesson(activeLesson-1));$('nextLesson').addEventListener('click',()=>selectLesson(activeLesson+1));
document.querySelectorAll('[data-scroll]').forEach(b=>b.addEventListener('click',()=>document.getElementById(b.dataset.scroll).scrollIntoView({behavior:'smooth'})));
$('menuToggle').addEventListener('click',()=>$('mainNav').classList.toggle('open'));
renderLetters();renderQuiz();renderShapeQuiz();renderLessonList();selectLesson(0);


/* TAHA Academy: secure student workspace, Qur'an reader and multilingual learning */
const TAHA_SUPABASE_URL='https://wtxuzsycptlhzezfdulr.supabase.co';
const TAHA_SUPABASE_KEY='sb_publishable__H6smlWB3TYFqg1pAAxUMg_zUmTOYY0';
const tahaClient=window.supabase?.createClient(TAHA_SUPABASE_URL,TAHA_SUPABASE_KEY);
let currentTahaUser=null,currentTahaProfile=null,currentTahaStudent=null;
const quranAudio=new Audio();
const quranApi='https://api.alquran.cloud/v1';
async function loadSurahList(){
 const sel=$('surahSelect'); if(!sel)return;
 try{const r=await fetch(quranApi+'/surah');const j=await r.json();if(!j.data)throw Error('Quran unavailable');
 sel.innerHTML=j.data.map(s=>'<option value="'+s.number+'">'+s.number+'. '+s.name+' — '+s.englishName+' ('+s.numberOfAyahs+' versets)</option>').join('');
 }catch(e){sel.innerHTML='<option value="">Chargement impossible — vérifiez la connexion</option>'}
}
async function showSurah(){
 const n=$('surahSelect')?.value,box=$('quranReader');if(!n||!box)return;
 box.innerHTML='<p>Chargement de la sourate…</p>';
 try{const r=await fetch(quranApi+'/surah/'+n+'/quran-uthmani');const j=await r.json();if(!j.data)throw Error('API');
 box.innerHTML='<div class="surah-heading"><span>'+j.data.numberOfAyahs+' versets</span><h3>'+j.data.name+'</h3><p>'+j.data.englishName+' · '+j.data.revelationType+'</p></div><div class="ayah-flow">'+j.data.ayahs.map(a=>'<article class="ayah" id="ayah-'+a.numberInSurah+'"><span class="ayah-number">'+a.numberInSurah+'</span><p lang="ar" dir="rtl">'+a.text+'</p><button class="audio-ayah" data-ayah="'+n+':'+a.numberInSurah+'">▶ Écouter ce verset</button></article>').join('')+'</div>';
 box.querySelectorAll('[data-ayah]').forEach(b=>b.addEventListener('click',async()=>{b.disabled=true;b.textContent='Chargement audio…';try{const ar=await fetch(quranApi+'/ayah/'+b.dataset.ayah+'/ar.alafasy');const aj=await ar.json();quranAudio.src=aj.data.audio;quranAudio.play();b.textContent='▶ Lecture en cours';quranAudio.onended=()=>{b.disabled=false;b.textContent='▶ Écouter ce verset'}}catch(e){b.disabled=false;b.textContent='Audio indisponible'}}));
 }catch(e){box.innerHTML='<p>Impossible de charger cette sourate pour le moment. Réessayez.</p>'}
}
$('loadSurah')?.addEventListener('click',showSurah);loadSurahList();

function setAuthMessage(t){const el=$('authMessage');if(el)el.textContent=t}
async function loadTahaSession(){
 if(!tahaClient)return;
 const {data:{session}}=await tahaClient.auth.getSession();
 if(!session){$('authPanel').hidden=false;$('dashboardPanel').hidden=true;return}
 currentTahaUser=session.user;
 const {data:profile,error}=await tahaClient.from('profiles').select('user_id,email,role,student_id').eq('user_id',session.user.id).maybeSingle();
 if(error||!profile){setAuthMessage('Profil non trouvé. Contactez l’administrateur TAHA.');return}
 currentTahaProfile=profile;$('authPanel').hidden=true;$('dashboardPanel').hidden=false;
 $('userRole').textContent='ESPACE '+profile.role.toUpperCase();$('welcomeName').textContent=session.user.email||'Bienvenue';
 if(['admin','director'].includes(profile.role)){ $('adminTools').hidden=false; $('studentFolder').hidden=true; await loadStudentDirectory(); }
 else { $('adminTools').hidden=true; $('studentFolder').hidden=false; await loadStudentFolder(profile.student_id); }
}
$('loginForm')?.addEventListener('submit',async e=>{e.preventDefault();setAuthMessage('Connexion…');const {error}=await tahaClient.auth.signInWithPassword({email:$('loginEmail').value,password:$('loginPassword').value});if(error){setAuthMessage('Connexion impossible : vérifiez votre e-mail et votre mot de passe.');return}await loadTahaSession()});
$('logoutBtn')?.addEventListener('click',async()=>{await tahaClient.auth.signOut();currentTahaUser=null;currentTahaProfile=null;currentTahaStudent=null;$('dashboardPanel').hidden=true;$('authPanel').hidden=false;setAuthMessage('Vous êtes déconnecté.')});
async function loadStudentDirectory(){
 const box=$('studentList');box.innerHTML='<p>Chargement des dossiers…</p>';
 const {data,error}=await tahaClient.from('students').select('id,full_name,email,phone,guardian_name,guardian_phone,start_date,status,preferred_language').order('full_name');
 if(error){box.textContent='Impossible de charger les élèves : '+error.message;return}
 box.innerHTML=(data||[]).map(s=>'<button class="student-row" data-student="'+s.id+'"><strong>'+escapeTaha(s.full_name)+'</strong><span>'+escapeTaha(s.email||'')+'</span><small>'+escapeTaha(s.status)+'</small></button>').join('')||'<p>Aucun élève enregistré.</p>';
 box.querySelectorAll('[data-student]').forEach(b=>b.addEventListener('click',()=>loadStudentFolder(b.dataset.student,true)));
}
function escapeTaha(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
async function loadStudentFolder(studentId,adminView=false){
 if(!studentId){$('studentFolder').innerHTML='<p>Votre compte n’est pas encore associé à un dossier élève. Contactez le professeur.</p>';return}
 const {data:s,error}=await tahaClient.from('students').select('*').eq('id',studentId).maybeSingle();
 if(error||!s){$('studentFolder').textContent='Dossier non accessible.';return}
 currentTahaStudent=s;
 const [progress,notes,docs,payments,schedules]=await Promise.all([
 tahaClient.from('student_progress').select('*').eq('student_id',studentId).order('updated_at',{ascending:false}),
 tahaClient.from('student_notes').select('*').eq('student_id',studentId).order('created_at',{ascending:false}),
 tahaClient.from('student_documents').select('*').eq('student_id',studentId).order('created_at',{ascending:false}),
 tahaClient.from('payments').select('*').eq('student_id',studentId).order('payment_month',{ascending:false}),
 tahaClient.from('student_schedules').select('*').eq('student_id',studentId).order('lesson_day')
 ]);
 const wa=(s.guardian_phone||s.phone||'').replace(/[^0-9]/g,'');
 $('studentFolder').innerHTML='<div class="folder-header"><div><span class="eyebrow">DOSSIER PERSONNEL</span><h3>'+escapeTaha(s.full_name)+'</h3><p>'+escapeTaha(s.class_level||'Élève TAHA ACADEMY')+' · Début : '+escapeTaha(s.start_date||'À renseigner')+'</p></div>'+(wa?'<a class="primary-btn" target="_blank" rel="noreferrer" href="https://wa.me/'+wa+'?text='+encodeURIComponent('Bonjour, concernant le suivi de '+s.full_name+' à TAHA ACADEMY.')+'">WhatsApp parent</a>':'')+'</div>'+
 '<div class="folder-grid"><article><h4>Informations</h4><p>Parent : '+escapeTaha(s.guardian_name||'—')+'</p><p>Téléphone : '+escapeTaha(s.guardian_phone||s.phone||'—')+'</p><p>E-mail : '+escapeTaha(s.email||'—')+'</p><p>Statut : '+escapeTaha(s.status)+'</p></article>'+
 '<article><h4>Sourates et progression</h4>'+listTaha(progress.data,x=>(x.surah_name||'Coran')+' · '+(x.ayah_start||'')+'–'+(x.ayah_end||'')+' — '+(x.progress_status||''))+'</article>'+
 '<article><h4>Leçons et observations</h4>'+listTaha(notes.data,x=>x.title+' : '+x.body)+'</article>'+
 '<article><h4>Paiements</h4>'+listTaha(payments.data,x=>x.payment_month+' · '+x.amount+' '+x.currency+' · '+x.status)+'</article>'+
 '<article><h4>Emploi du temps</h4>'+listTaha(schedules.data,x=>x.lesson_day+' · '+x.start_at+'–'+x.end_at+' — '+x.title)+'</article>'+
 '<article><h4>Documents</h4>'+listTaha(docs.data,x=>x.title+' ('+(x.file_type||'fichier')+')')+'</article></div>'+
 (adminView?'<button class="secondary-btn" id="backStudentList">Retour à la liste des élèves</button>':'');
 $('studentFolder').querySelector('#backStudentList')?.addEventListener('click',()=>loadStudentDirectory());
}
function listTaha(rows,fn){return rows?.length?'<ul>'+rows.map(x=>'<li>'+escapeTaha(fn(x))+'</li>').join('')+'</ul>':'<p class="empty-state">Aucune information enregistrée pour le moment.</p>'}
$('studentForm')?.addEventListener('submit',async e=>{
 e.preventDefault();const f=new FormData(e.currentTarget),payload=Object.fromEntries(f.entries());
 payload.age=payload.age?Number(payload.age):null;
 const out=$('studentCreateMessage');out.textContent='Création du compte et du dossier…';
 try{const {data:{session}}=await tahaClient.auth.getSession();const response=await fetch(TAHA_SUPABASE_URL+'/functions/v1/admin-create-student',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token,'apikey':TAHA_SUPABASE_KEY},body:JSON.stringify(payload)});const result=await response.json();if(!response.ok)throw Error(result.error||'Création impossible');
 out.textContent='Dossier créé. Le compte élève est prêt.';e.currentTarget.reset();await loadStudentDirectory();
 }catch(err){out.textContent='Erreur : '+err.message}
});
tahaClient?.auth.onAuthStateChange((_event,session)=>{if(!session){$('authPanel').hidden=false;$('dashboardPanel').hidden=true}});
loadTahaSession();
