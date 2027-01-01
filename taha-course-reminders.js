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
   let personalQuery=client.from('student_schedules').select('id,student_id,title,start_at,class_date,lesson_day,reminder_minutes,is_recurring,recurrence_end_date,surah_name,meeting_url');
   if(!isAdmin())personalQuery=personalQuery.eq('student_id',studentId||'00000000-0000-0000-0000-000000000000');
   const [personal,general]=await Promise.all([
    personalQuery.limit(250),
    client.from('schedules').select('id,title,class_name,subject,lesson_day,start_time,reminder_minutes,is_recurring,recurrence_end_date,meeting_url').is('archived_at',null).limit(250)
   ]);
   if(personal.error)throw personal.error;if(general.error)throw general.error;
   const rows=[...(personal.data||[]).map(r=>({...r,kind:'personal'})),...(general.data||[]).map(r=>({...r,kind:'general'}))]
    .map(r=>({...r,next:nextDate(r)})).filter(r=>r.next).sort((a,b)=>a.next-b.next).slice(0,12);
   if(!rows.length){box.innerHTML='<p>Aucun cours programmé pour les prochains jours. Les nouveaux cours apparaîtront ici automatiquement.</p>';status.textContent='Aucun cours à venir.';return;}
   box.innerHTML=rows.map(r=>{
    const date=new Intl.DateTimeFormat('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'Africa/Dakar'}).format(r.next);
    const time=String(r.start_at||r.start_time||'').slice(0,5),end=String(r.end_at||r.end_time||'').slice(0,5);
    const title=r.title||r.subject||'Cours TAHA ACADEMY';
    return '<article class="taha-course-reminder-card"><div class="taha-course-reminder-date"><b>'+esc(date)+'</b><strong>'+esc(time)+(end?' – '+esc(end):'')+'</strong></div><div class="taha-course-reminder-info"><h3>'+esc(title)+'</h3><p>'+esc(r.surah_name||r.subject||r.class_name||(r.kind==='personal'?'Cours individuel':'Cours collectif'))+'</p><small>Rappel automatique : 15 minutes avant</small></div>'+(r.meeting_url&&/^https:\/\//i.test(r.meeting_url)?'<a class="secondary-btn" href="'+esc(r.meeting_url)+'" target="_blank" rel="noopener">Ouvrir le cours</a>':'')+(isAdmin()?'<button type="button" class="primary-btn" data-course-remind="'+esc(r.id)+'" data-course-kind="'+r.kind+'">Rappeler maintenant</button>':'')+'</article>';
   }).join('');
   status.textContent=rows.length+' prochain(s) cours affiché(s).';
   box.querySelectorAll('[data-course-remind]').forEach(btn=>btn.addEventListener('click',async()=>{
    btn.disabled=true;const old=btn.textContent;btn.textContent='Envoi…';
    try{
     const {data:{session}}=await client.auth.getSession();if(!session?.access_token)throw new Error('Reconnectez-vous.');
     const response=await fetch('https://wtxuzsycptlhzezfdulr.supabase.co/functions/v1/taha-spiritual-push',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable__H6smlWB3TYFqg1pAAxUMg_zUmTOYY0','Authorization':'Bearer '+session.access_token},body:JSON.stringify({action:'course_reminder_now',course_id:btn.dataset.courseRemind,source:btn.dataset.courseKind})});
     const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.error||'Le rappel n’a pas été confirmé.');
     btn.textContent='Rappel envoyé';status.textContent='Notification envoyée à '+(result.delivered||0)+' appareil(s) élève(s).';
    }catch(e){btn.disabled=false;btn.textContent=old;status.textContent='Envoi impossible : '+e.message;}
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
