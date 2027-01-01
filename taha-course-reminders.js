/* TAHA ACADEMY — course reminders on the home page */
(()=>{
 const $=id=>document.getElementById(id);
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const days=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 const isAdmin=()=>['admin','director'].includes(window.currentTahaProfile?.role||'');
 function nextDate(row){
  const now=new Date(),today=new Date(now.toLocaleString('en-US',{timeZone:'Africa/Dakar'}));
  const time=String(row.start_at||row.start_time||'09:00').slice(0,5);
  for(let i=0;i<8;i++){
   const d=new Date(today);d.setDate(d.getDate()+i);
   if(row.class_date&&!row.is_recurring&&d.toISOString().slice(0,10)!==String(row.class_date).slice(0,10))continue;
   if(row.lesson_day&&days[d.getDay()]!==String(row.lesson_day).toLocaleLowerCase('fr'))continue;
   const [h,m]=time.split(':').map(Number);d.setHours(h||0,m||0,0,0);
   if(d>today)return d;
  }
  return null;
 }
 async function load(){
  const box=$('tahaCourseReminderList'),status=$('tahaCourseReminderStatus');
  if(!box)return;
  const client=window.tahaClient;
  if(!client||!client){box.innerHTML='<p>Connectez-vous à votre compte TAHA pour consulter vos cours.</p>';return;}
  status.textContent='Mise à jour des cours…';
  try{
   const {data:userData}=await client.auth.getUser();const uid=userData?.user?.id;if(!uid)throw new Error('Connectez-vous à votre compte TAHA.');const {data:profile,error:profileError}=await client.from('profiles').select('role,student_id').eq('user_id',uid).maybeSingle();if(profileError)throw profileError;if(!profile)throw new Error('Profil TAHA introuvable.');const studentId=profile.student_id;
   let personalQuery=client.from('student_schedules').select('id,student_id,title,start_at,end_at,class_date,lesson_day,reminder_minutes,is_recurring,recurrence_end_date,surah_name,meeting_url');
   if(!isAdmin())personalQuery=personalQuery.eq('student_id',studentId||'00000000-0000-0000-0000-000000000000');
   const [personal,general]=await Promise.all([
    personalQuery.limit(250),
    client.from('schedules').select('id,title,class_name,subject,lesson_day,start_time,end_time,reminder_minutes,is_recurring,recurrence_end_date,meeting_url').is('archived_at',null).limit(250)
   ]);
   if(personal.error)throw personal.error;if(general.error)throw general.error;
   const rows=[...(personal.data||[]).map(r=>({...r,kind:'personal'})),...(general.data||[]).map(r=>({...r,kind:'general'}))]
    .map(r=>({...r,next:nextDate(r)})).filter(r=>r.next).sort((a,b)=>a.next-b.next).slice(0,12);
   const studentIds=[...new Set(rows.filter(r=>r.kind==='personal').map(r=>r.student_id).filter(Boolean))];
   const studentNames=new Map();
   if(studentIds.length){
    const {data:students,error:studentsError}=await client.from('students').select('id,full_name,phone,guardian_phone,emergency_contact_phone,whatsapp_link').in('id',studentIds);
    if(studentsError)throw studentsError;
    (students||[]).forEach(st=>studentNames.set(st.id,{name:st.full_name,phone:st.phone||st.guardian_phone||st.emergency_contact_phone||st.whatsapp_link||''}));
   }
   if(!rows.length){box.innerHTML='<p>Aucun cours programmé pour les prochains jours. Les nouveaux cours apparaîtront ici automatiquement.</p>';status.textContent='Aucun cours à venir.';return;}
   box.innerHTML=rows.map(r=>{
    const date=new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'Africa/Dakar'}).format(r.next);
    const time=String(r.start_at||r.start_time||'').slice(0,5),end=String(r.end_at||r.end_time||'').slice(0,5);
    const title=r.title||r.subject||'Cours TAHA ACADEMY';
    const studentRecord=r.kind==='personal'?studentNames.get(r.student_id):null;
    const studentName=studentRecord?.name|| (r.kind==='personal'?'Élève non identifié':'');
    let studentPhone=String(studentRecord?.phone||'');\n    if(/^https?:\\/\\//i.test(studentPhone)){try{studentPhone=new URL(studentPhone).pathname.split('/').filter(Boolean).pop()||'';}catch{studentPhone='';}}\n    studentPhone=studentPhone.replace(/[^0-9+]/g,'');
    if(studentPhone.startsWith('00'))studentPhone=studentPhone.slice(2);
    if(/^7[0-9]{8}$/.test(studentPhone))studentPhone='221'+studentPhone;
    studentPhone=studentPhone.replace(/\D/g,'');
    const subject=r.surah_name||r.subject||r.class_name||title;
    const preview=studentName?'Bonjour '+studentName+', rappel : votre cours de '+subject+' commence à '+(time||'l’heure prévue')+'.':'Rappel : '+subject+' à '+(time||'l’heure prévue')+'.';
    return '<article class="taha-course-reminder-card"><div class="taha-course-reminder-date"><b>'+esc(date)+'</b><strong>'+esc(time)+(end?' – '+esc(end):'')+'</strong></div><div class="taha-course-reminder-info">'+(studentName?'<p class="taha-course-student-name"><strong>Élève : </strong>'+esc(studentName)+'</p>':'')+'<h3>'+esc(title)+'</h3><p>'+esc(subject)+'</p>'+(isAdmin()&&r.kind==='personal'?'<small class="taha-course-message-preview">Rappel : cours bientôt, préparez-vous.</small>':'<small>Rappel automatique : 15 min avant</small>')+'</div>'+(r.meeting_url&&/^https:\/\//i.test(r.meeting_url)?'<a class="secondary-btn" href="'+esc(r.meeting_url)+'" target="_blank" rel="noopener">Ouvrir le cours</a>':'')+(isAdmin()&&r.kind==='personal'&&studentPhone?'<a class="primary-btn taha-course-whatsapp" href="https://wa.me/'+esc(studentPhone)+'?text='+encodeURIComponent('Bonjour '+studentName+', votre cours de '+subject+' est très proche. Préparez-vous, s’il vous plaît.')+'" target="_blank" rel="noopener">Rappeler sur WhatsApp</a>':(isAdmin()&&r.kind==='personal'?'<small class="taha-course-no-phone">Numéro de téléphone non renseigné</small>':''))+(isAdmin()?'<button type="button" class="secondary-btn" data-course-remind-refresh>Actualiser les rappels</button>':'')+'</article>';
   }).join('');
   status.textContent=rows.length+' prochain(s) cours affiché(s).';
   box.querySelectorAll('[data-course-remind-refresh]').forEach(btn=>btn.addEventListener('click',async()=>{
    btn.disabled=true;const old=btn.textContent;btn.textContent='Actualisation…';
    try{if(typeof refreshTahaCourseReminderJobs!=='function')throw new Error('Service de rappel indisponible.');const result=await refreshTahaCourseReminderJobs();btn.textContent='Rappels actualisés';status.textContent='Programmation des notifications actualisée côté serveur.';}
    catch(e){btn.textContent=old;status.textContent='Actualisation impossible : '+e.message;}
    finally{btn.disabled=false;}
   }));
  }catch(e){status.textContent='Impossible de charger les cours : '+(e.message||'erreur');box.innerHTML='<p>Vérifiez votre connexion puis actualisez.</p>';}
 }
 $('tahaCourseReminderRefresh')?.addEventListener('click',load);
 $('tahaCourseReminderEnable')?.addEventListener('click',async()=>{
  const status=$('tahaCourseReminderPushStatus');
  if(typeof activateTahaBackgroundPush==='function'){await activateTahaBackgroundPush(status);return;}
  status.textContent='Connectez-vous puis réessayez depuis votre espace TAHA.';
 });
 window.addEventListener('taha-dashboard-ready',load);
 window.addEventListener('taha-auth-ready',load);
 document.addEventListener('DOMContentLoaded',()=>{setTimeout(load,1200);});
 const observer=new MutationObserver(()=>{if($('dashboardPanel')&&!$('dashboardPanel').hidden)load();});
 document.addEventListener('DOMContentLoaded',()=>{const d=$('dashboardPanel');if(d)observer.observe(d,{attributes:true,attributeFilter:['hidden']});});
})();
