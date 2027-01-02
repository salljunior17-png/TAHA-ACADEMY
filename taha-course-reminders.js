/* TAHA ACADEMY — prochains cours individuels et rappels WhatsApp */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const DAYS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 const TZ='Africa/Dakar';
 let inFlight=null,lastLoaded=0;

 function dakarParts(date=new Date()){
  const parts=new Intl.DateTimeFormat('en-GB',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date);
  const out={};parts.forEach(p=>{if(p.type!=='literal')out[p.type]=Number(p.value)});
  return out;
 }
 function dateKey(y,m,d){return y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0')}
 function normalizeDay(value){return String(value||'').trim().toLocaleLowerCase('fr').normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
 function nextDate(row){
  const now=dakarParts(),nowStamp=Date.UTC(now.year,now.month-1,now.day,now.hour,now.minute,now.second);
  const time=String(row.start_at||row.start_time||'').slice(0,5),match=time.match(/^(\d{1,2}):(\d{2})$/);
  if(!match)return null;
  const hour=Number(match[1]),minute=Number(match[2]);
  if(hour>23||minute>59)return null;
  const recurring=row.is_recurring===true,startDate=String(row.class_date||'').slice(0,10),endDate=String(row.recurrence_end_date||'').slice(0,10),day=normalizeDay(row.lesson_day);
  for(let offset=0;offset<=14;offset++){
   const candidate=new Date(Date.UTC(now.year,now.month-1,now.day+offset));
   const y=candidate.getUTCFullYear(),m=candidate.getUTCMonth()+1,d=candidate.getUTCDate(),key=dateKey(y,m,d);
   if(startDate&&key<startDate)continue;
   if(!recurring&&startDate&&key!==startDate)continue;
   if(day&&normalizeDay(DAYS[candidate.getUTCDay()])!==day)continue;
   if(endDate&&key>endDate)continue;
   const stamp=Date.UTC(y,m-1,d,hour,minute,0);
   const endText=String(row.end_at||row.end_time||'').slice(0,5),endMatch=endText.match(/^(\d{1,2}):(\d{2})$/);
   const endStamp=endMatch?Date.UTC(y,m-1,d,Number(endMatch[1]),Number(endMatch[2]),0):stamp+90*60000;
   if(stamp<=nowStamp&&endStamp>nowStamp)return {date:new Date(stamp),started:true,end:new Date(endStamp)};
   if(stamp>nowStamp)return {date:new Date(stamp),started:false,end:endMatch?new Date(endStamp):null};
  }
  return null;
 }
 function setStatus(value){
  ['tahaCourseReminderStatus','tahaCourseReminderStatusDashboard'].forEach(id=>{const el=$(id);if(el)el.textContent=value;});
 }
 function setList(value){
  ['tahaCourseReminderList','tahaCourseReminderListDashboard'].forEach(id=>{const el=$(id);if(el)el.innerHTML=value;});
 }
 function installDashboardMirror(){
  const dashboard=$('dashboardPanel'),source=$('courseAlerts');
  if(!dashboard||!source||$('courseAlertsDashboard'))return;
  const mirror=source.cloneNode(true);
  mirror.id='courseAlertsDashboard';
  mirror.querySelectorAll('[id]').forEach(el=>{el.id=el.id+'Dashboard';});
  mirror.querySelectorAll('h2').forEach(el=>el.id='tahaCourseReminderTitleDashboard');
  mirror.querySelectorAll('[aria-labelledby]').forEach(el=>el.setAttribute('aria-labelledby','tahaCourseReminderTitleDashboard'));
  const refresh=mirror.querySelector('#tahaCourseReminderRefreshDashboard');
  refresh?.addEventListener('click',()=>load(true));
  const enable=mirror.querySelector('#tahaCourseReminderEnableDashboard');
  enable?.addEventListener('click',async()=>{
   const status=$('tahaCourseReminderPushStatusDashboard');
   if(typeof activateTahaBackgroundPush==='function'){await activateTahaBackgroundPush(status);return;}
   if(status)status.textContent='Connectez-vous puis réessayez depuis votre espace TAHA.';
  });
  const top=dashboard.querySelector('.dashboard-top');
  if(top)top.insertAdjacentElement('afterend',mirror);else dashboard.prepend(mirror);
  const originalStatus=$('tahaCourseReminderStatus'),originalList=$('tahaCourseReminderList');
  if(originalStatus)setStatus(originalStatus.textContent);
  if(originalList)setList(originalList.innerHTML);
 }
 function phoneNumber(...values){
  for(const value of values){
   let n=String(value||'').replace(/\D/g,'');
   if(n.startsWith('00'))n=n.slice(2);
   if(/^7\d{8}$/.test(n)||/^3\d{8}$/.test(n))n='221'+n;
   // Accepter aussi les numéros internationaux déjà enregistrés (France, etc.).
   if(n.length>=8&&n.length<=15)return n;
  }
  return '';
 }
 function formatDate(date){
  return new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:TZ}).format(date);
 }
 function formatTime(value){return String(value||'').slice(0,5)||'Heure à préciser'}

 async function load(force=false){
  if(inFlight)return inFlight;
  if(!force&&Date.now()-lastLoaded<20000)return;
  inFlight=(async()=>{
   const box=$('tahaCourseReminderList'),status=$('tahaCourseReminderStatus');
   if(!box||!status)return;
   const client=window.tahaClient;
   if(!client){setStatus('Préparation des rappels…');setList('<p>Les prochains cours seront chargés dès que votre session TAHA sera prête.</p>');return;}
   setStatus('Chargement des prochains cours…');
   setList('<p>Recherche des séances à venir…</p>');
   try{
    const {data:userData,error:userError}=await client.auth.getUser();
    if(userError)throw userError;
    const uid=userData?.user?.id;
    if(!uid){setStatus('Connectez-vous à votre espace administrateur pour afficher les rappels nominatifs.');setList('<p>Les rappels nominatifs et les numéros WhatsApp restent privés. Connectez-vous une fois comme administrateur : ils apparaîtront ici, sans que les élèves aient besoin d’ouvrir leur espace.</p>');return;}
    const {data:profile,error:profileError}=await client.from('profiles').select('role,student_id').eq('user_id',uid).maybeSingle();
    if(profileError)throw profileError;
    if(!profile)throw new Error('Profil TAHA introuvable.');
    const admin=['admin','director'].includes(String(profile.role||'').toLowerCase());
    const reminderHeading=$('courseAlerts');
    if(reminderHeading)reminderHeading.dataset.tahaReminderAudience=admin?'admin':'student';
    let personalQuery=client.from('student_schedules')
      .select('id,student_id,title,start_at,end_at,class_date,lesson_day,is_recurring,recurrence_end_date,surah_name,meeting_url')
      .order('class_date',{ascending:true,nullsFirst:false}).order('start_at',{ascending:true}).limit(200);
    if(!admin)personalQuery=personalQuery.eq('student_id',profile.student_id||'00000000-0000-0000-0000-000000000000');
    const requests=[personalQuery];
    if(admin)requests.push(client.from('schedules')
      .select('id,title,class_name,subject,lesson_day,start_time,end_time,is_recurring,recurrence_end_date,meeting_url')
      .is('archived_at',null).order('lesson_day',{ascending:true}).order('start_time',{ascending:true}).limit(100));
    const results=await Promise.all(requests);
    results.forEach(result=>{if(result.error)throw result.error;});
    const personal=(results[0].data||[]).map(row=>({...row,kind:'personal'}));
    const general=(admin?(results[1]?.data||[]):[]).map(row=>({...row,kind:'general'}));
    const rows=[...personal,...general].map(row=>({...row,occurrence:nextDate(row)})).filter(row=>row.occurrence).sort((a,b)=>a.occurrence.date-b.occurrence.date).slice(0,2);
    const ids=[...new Set(rows.filter(row=>row.kind==='personal').map(row=>row.student_id).filter(Boolean))];
    const studentsById=new Map();
    if(ids.length){
     const {data:students,error}=await client.from('students')
      .select('id,full_name,phone,guardian_phone,emergency_contact_phone,whatsapp_link')
      .in('id',ids);
     if(error)throw error;
     (students||[]).forEach(student=>studentsById.set(String(student.id),{
      name:student.full_name||'Élève sans nom',
      phone:phoneNumber(student.phone,student.guardian_phone,student.emergency_contact_phone,student.whatsapp_link)
     }));
    }
    if(!rows.length){
     setList('<p>Aucun des deux prochains cours n’est actuellement en cours ou à venir. Vérifiez les dates, jours et heures dans les emplois du temps.</p>');
     setStatus('Aucune séance en cours ou future trouvée.');
     lastLoaded=Date.now();return;
    }
    const rendered=rows.map(row=>{
     const date=formatDate(row.occurrence.date),start=formatTime(row.start_at||row.start_time),end=formatTime(row.end_at||row.end_time);
     const student=row.kind==='personal'?studentsById.get(String(row.student_id)):null;
     const studentName=student?.name||(row.kind==='personal'?'Élève à identifier':'Cours collectif');
     const subject=row.kind==='personal'?(row.title||'Cours individuel'):(row.subject||row.class_name||row.title||'Cours collectif');
     const topic=row.kind==='personal'&&row.surah_name&&row.surah_name!==subject?'<small class="taha-course-topic">Contenu : '+esc(row.surah_name)+'</small>':'';
     const message=row.occurrence.started?'Bonjour '+studentName+', votre cours de '+subject+' a commencé à '+start+' ('+date+'). Merci de rejoindre le cours maintenant. — TAHA ACADEMY':'Bonjour '+studentName+', rappel de votre cours de '+subject+' prévu '+date+' à '+start+'. Merci de vous préparer. — TAHA ACADEMY';
     const whatsapp=student?.phone
      ?'<a class="primary-btn taha-course-whatsapp" href="https://wa.me/'+esc(student.phone)+'?text='+encodeURIComponent(message)+'" target="_blank" rel="noopener noreferrer">💬 Envoyer le rappel WhatsApp</a>'
      :(row.kind==='personal'?'<small class="taha-course-no-phone">Ajoutez un numéro WhatsApp dans la fiche de cet élève.</small>':'<a class="primary-btn taha-course-whatsapp" href="https://wa.me/?text='+encodeURIComponent(message)+'" target="_blank" rel="noopener noreferrer">💬 Préparer le rappel WhatsApp</a>');
     const meeting=row.meeting_url&&/^https:\/\//i.test(row.meeting_url)?'<a class="secondary-btn" href="'+esc(row.meeting_url)+'" target="_blank" rel="noopener noreferrer">Ouvrir le cours</a>':'';
     return '<article class="taha-course-reminder-card '+(row.occurrence.started?'taha-course-is-live':'')+'"><div class="taha-course-reminder-date"><b>'+esc(date)+'</b><strong>'+esc(start)+(end&&end!=='Heure à préciser'?' – '+esc(end):'')+'</strong></div><div class="taha-course-reminder-info"><p class="taha-course-student-name"><strong>Élève : </strong>'+esc(studentName)+'</p><h3>'+esc(row.title||subject)+'</h3><p><strong>Matière : </strong>'+esc(subject)+'</p>'+topic+'<small>Heure du cours : '+esc(start)+'</small><p><strong>État : </strong>'+(row.occurrence.started?'Cours déjà commencé — rappeler maintenant':'Cours à venir — rappel à préparer')+'</p></div><div class="taha-course-reminder-actions">'+whatsapp+meeting+'</div></article>';
    }).join('');
    setList(rendered);
    setStatus(rows.length+' / 2 prochain(s) cours affiché(s), par ordre de proximité.');
    lastLoaded=Date.now();
   }catch(error){
    console.error('TAHA course reminders:',error);
    setStatus('Erreur de chargement : '+(error?.message||'connexion indisponible'));
    setList('<p>Impossible de récupérer les cours. Vérifiez la connexion et appuyez sur Actualiser.</p>');
   }
  })();
  try{return await inFlight;}finally{inFlight=null;}
 }
 $('tahaCourseReminderRefresh')?.addEventListener('click',()=>load(true));
 $('tahaCourseReminderEnable')?.addEventListener('click',async()=>{
  const status=$('tahaCourseReminderPushStatus');
  if(typeof activateTahaBackgroundPush==='function'){await activateTahaBackgroundPush(status);return;}
  if(status)status.textContent='Connectez-vous puis réessayez depuis votre espace TAHA.';
 });
 window.tahaRefreshCourseReminders=()=>load(true);
 // Relecture périodique : les nouveaux cours apparaissent sans devoir actualiser la page.
 setInterval(()=>{if(document.visibilityState==='visible')load(true);},60000);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')load(true);});
 window.addEventListener('taha-schedule-updated',()=>load(true));
 window.addEventListener('taha-dashboard-ready',()=>load(true));
 window.addEventListener('taha-auth-ready',()=>load(true));
 // Supabase restaure parfois la session après l'initialisation de la page : recharger aussitôt.
 const authClient=window.tahaClient;
 authClient?.auth.onAuthStateChange((event,session)=>{
  if(session){setTimeout(()=>load(true),250);}
  else if(event==='SIGNED_OUT'){
   const status=$('tahaCourseReminderStatus'),box=$('tahaCourseReminderList');
   setStatus('Session fermée.');
   setList('<p>Les rappels nominatifs sont réservés à l’espace administrateur connecté.</p>');
  }
 });
 document.addEventListener('DOMContentLoaded',()=>{
  setTimeout(()=>{installDashboardMirror();load(true);},500);
  const dashboard=$('dashboardPanel');
  if(dashboard){
   const observer=new MutationObserver(()=>{if(!dashboard.hidden){installDashboardMirror();load(true);}});
   observer.observe(dashboard,{attributes:true,attributeFilter:['hidden']});
  }
 });
})();
