/* TAHA ACADEMY — rappels rapides des prochains cours */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const days=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
 let inFlight=null,lastLoaded=0;
 function nextDate(row){
  const now=new Date(new Date().toLocaleString('en-US',{timeZone:'Africa/Dakar'}));
  const time=String(row.start_at||row.start_time||'09:00').slice(0,5),[h,m]=time.split(':').map(Number);
  for(let i=0;i<8;i++){
   const d=new Date(now);d.setDate(d.getDate()+i);
   if(row.class_date&&!row.is_recurring&&d.toLocaleDateString('en-CA')!==String(row.class_date).slice(0,10))continue;
   if(row.lesson_day&&days[d.getDay()]!==String(row.lesson_day).toLocaleLowerCase('fr'))continue;
   d.setHours(h||0,m||0,0,0);
   if(row.is_recurring&&row.recurrence_end_date&&d.toLocaleDateString('en-CA')>String(row.recurrence_end_date).slice(0,10))continue;
   if(d>now)return d;
  }
  return null;
 }
 function phoneNumber(value){
  let n=String(value||'').replace(/\D/g,'');if(n.startsWith('00'))n=n.slice(2);
  if(/^7\d{8}$/.test(n))n='221'+n;
  return /^221[37]\d{8}$/.test(n)?n:'';
 }
 async function load(force=false){
  if(inFlight)return inFlight;
  if(!force&&Date.now()-lastLoaded<25000)return;
  inFlight=(async()=>{
   const box=$('tahaCourseReminderList'),status=$('tahaCourseReminderStatus');if(!box)return;
   const client=window.tahaClient;if(!client){box.innerHTML='<p>Connectez-vous à votre compte TAHA pour consulter vos cours.</p>';return;}
   status.textContent='Recherche des prochains cours…';
   try{
    const {data:userData,error:userError}=await client.auth.getUser();if(userError)throw userError;
    const uid=userData?.user?.id;if(!uid)throw new Error('Connectez-vous à votre compte TAHA.');
    const {data:profile,error:profileError}=await client.from('profiles').select('role,student_id').eq('user_id',uid).maybeSingle();
    if(profileError)throw profileError;if(!profile)throw new Error('Profil TAHA introuvable.');
    const admin=['admin','director'].includes(profile.role),studentId=profile.student_id;
    let personalQuery=client.from('student_schedules').select('id,student_id,title,start_at,end_at,class_date,lesson_day,reminder_minutes,is_recurring,recurrence_end_date,surah_name,meeting_url').order('class_date',{ascending:true,nullsFirst:true}).order('start_at',{ascending:true}).limit(120);
    if(!admin)personalQuery=personalQuery.eq('student_id',studentId||'00000000-0000-0000-0000-000000000000');
    const [personal,general]=await Promise.all([
     personalQuery,
     client.from('schedules').select('id,title,class_name,subject,lesson_day,start_time,end_time,reminder_minutes,is_recurring,recurrence_end_date,meeting_url').is('archived_at',null).order('lesson_day',{ascending:true}).order('start_time',{ascending:true}).limit(60)
    ]);
    if(personal.error)throw personal.error;if(general.error)throw general.error;
    const rows=[...(personal.data||[]).map(r=>({...r,kind:'personal'})),...(general.data||[]).map(r=>({...r,kind:'general'}))]
     .map(r=>({...r,next:nextDate(r)})).filter(r=>r.next).sort((a,b)=>a.next-b.next).slice(0,10);
    const studentIds=[...new Set(rows.filter(r=>r.kind==='personal').map(r=>r.student_id).filter(Boolean))];
    const studentNames=new Map();
    if(studentIds.length){
     const {data:students,error}=await client.from('students').select('id,full_name,phone,guardian_phone,emergency_contact_phone,whatsapp_link').in('id',studentIds);
     if(error)throw error;
     (students||[]).forEach(st=>{
      let n=String(st.phone||st.guardian_phone||st.emergency_contact_phone||st.whatsapp_link||'').replace(/\D/g,'');
      if(n.startsWith('00'))n=n.slice(2);if(/^7\d{8}$/.test(n))n='221'+n;
      studentNames.set(String(st.id),{name:st.full_name||'Élève',phone:/^221[37]\d{8}$/.test(n)?n:''});
     });
    }
    if(!rows.length){box.innerHTML='<p>Aucun cours proche n’est programmé. Les prochains cours apparaîtront ici dès leur enregistrement.</p>';status.textContent='Aucun cours à venir dans les 7 prochains jours.';lastLoaded=Date.now();return;}
    box.innerHTML=rows.map(r=>{
     const date=new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'Africa/Dakar'}).format(r.next);
     const time=String(r.start_at||r.start_time||'').slice(0,5),end=String(r.end_at||r.end_time||'').slice(0,5);
     const title=r.title||r.subject||'Cours TAHA ACADEMY';
     const student=r.kind==='personal'?studentNames.get(String(r.student_id)):null;
     const studentName=student?.name||(r.kind==='personal'?'Élève non identifié':'Cours collectif');
     const subject=r.surah_name||r.subject||r.class_name||title;
     const message='Bonjour '+studentName+', petit rappel : votre cours de '+subject+' commence le '+date+' à '+(time||'l’heure prévue')+'. Merci de vous préparer. — TAHA ACADEMY';
     const wa=student?.phone?'<a class="primary-btn taha-course-whatsapp" href="https://wa.me/'+esc(student.phone)+'?text='+encodeURIComponent(message)+'" target="_blank" rel="noopener noreferrer">💬 Rappeler sur WhatsApp</a>':(admin&&r.kind==='personal'?'<small class="taha-course-no-phone">Numéro WhatsApp à renseigner dans la fiche de l’élève</small>':'');
     const meet=r.meeting_url&&/^https:\/\//i.test(r.meeting_url)?'<a class="secondary-btn" href="'+esc(r.meeting_url)+'" target="_blank" rel="noopener noreferrer">Ouvrir le cours</a>':'';
     return '<article class="taha-course-reminder-card"><div class="taha-course-reminder-date"><b>'+esc(date)+'</b><strong>'+esc(time)+(end?' – '+esc(end):'')+'</strong></div><div class="taha-course-reminder-info"><p class="taha-course-student-name"><strong>Élève : </strong>'+esc(studentName)+'</p><h3>'+esc(title)+'</h3><p><strong>Matière : </strong>'+esc(subject)+'</p><small>Heure du cours : '+esc(time||'à préciser')+'</small></div><div class="taha-course-reminder-actions">'+wa+meet+'</div></article>';
    }).join('');
    status.textContent=rows.length+' prochain(s) cours affiché(s), du plus proche au plus éloigné.';
    lastLoaded=Date.now();
   }catch(e){status.textContent='Impossible de charger les cours : '+(e.message||'erreur');box.innerHTML='<p>Vérifiez votre connexion puis actualisez.</p>';}
  })();
  try{return await inFlight;}finally{inFlight=null;}
 }
 $('tahaCourseReminderRefresh')?.addEventListener('click',()=>load(true));
 $('tahaCourseReminderEnable')?.addEventListener('click',async()=>{
  const status=$('tahaCourseReminderPushStatus');
  if(typeof activateTahaBackgroundPush==='function'){await activateTahaBackgroundPush(status);return;}
  status.textContent='Connectez-vous puis réessayez depuis votre espace TAHA.';
 });
 window.addEventListener('taha-dashboard-ready',()=>load(true));
 window.addEventListener('taha-auth-ready',()=>load(true));
 document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>load(true),400));
 const observer=new MutationObserver(()=>{if($('dashboardPanel')&&!$('dashboardPanel').hidden)load(true);});
 document.addEventListener('DOMContentLoaded',()=>{const d=$('dashboardPanel');if(d)observer.observe(d,{attributes:true,attributeFilter:['hidden']});});
})();
