/* TAHA ACADEMY — prayer times, qibla and adhkar */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const api='https://api.aladhan.com/v1';
const names={Fajr:'Fajr · الفجر',Sunrise:'Lever du soleil',Dhuhr:'Dhuhr · الظهر',Asr:'Asr · العصر',Maghrib:'Maghrib · المغرب',Isha:'Isha · العشاء'};
const state={lat:14.7167,lon:-17.4677,city:'Dakar',country:'Senegal',times:null,qibla:null,heading:null,alerted:new Set(),dateLoaded:null,source:'city',savedCoords:null,compassActive:false};
const pad=n=>String(n).padStart(2,'0');
const today=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Dakar',day:'2-digit',month:'2-digit',year:'numeric'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return p.day+'-'+p.month+'-'+p.year};
const PREF_KEY='taha-spiritual-preferences-v1';
function readPrefs(){try{const p=JSON.parse(localStorage.getItem(PREF_KEY)||'{}');return p&&typeof p==='object'?p:{}}catch(e){return {}}}
let prefs=readPrefs();
const spiritualClient=window.tahaClient||window.supabase?.createClient('https://wtxuzsycptlhzezfdulr.supabase.co','sb_publishable__H6smlWB3TYFqg1pAAxUMg_zUmTOYY0');
let spiritualUserId=null;
let adhanAudioUnlocked=false;
let pushPrerequisites=null,pushPrerequisitePromise=null;
const adhanAudioUrl='https://commons.wikimedia.org/wiki/Special:Redirect/file/Adhan.ogg';
const clean=t=>String(t||'').split(' ')[0].slice(0,5);
function timeDate(t){const [h,m]=clean(t).split(':').map(Number),[day,month,year]=today().split('-').map(Number);return new Date(Date.UTC(year,month-1,day,h||0,m||0,0))}
function showStatus(msg){if($('prayerLocationStatus'))$('prayerLocationStatus').textContent=msg}
function renderTimes(t){state.times=t;state.dateLoaded=today();const host=$('prayerTimesGrid');if(!host)return;host.innerHTML=Object.entries(names).map(([k,v])=>'<div class="prayer-time-item" data-prayer="'+k+'"><span>'+v+'</span><strong>'+clean(t[k])+'</strong></div>').join('');updateNextPrayer();scheduleCheck()}
function updateNextPrayer(){if(!state.times)return;const now=new Date();const list=['Fajr','Dhuhr','Asr','Maghrib','Isha'].map(k=>({key:k,date:timeDate(state.times[k])}));let next=list.find(x=>x.date>now);if(!next){next={key:'Fajr',date:timeDate(state.times.Fajr)};next.date.setDate(next.date.getDate()+1)}$('nextPrayerName').textContent=names[next.key];$('nextPrayerTime').textContent=clean(state.times[next.key]);const ms=next.date-now;const hh=Math.floor(ms/3600000),mm=Math.floor(ms%3600000/60000);$('nextPrayerCountdown').textContent='Dans '+hh+' h '+mm+' min';document.querySelectorAll('.prayer-time-item').forEach(el=>el.classList.toggle('active',el.dataset.prayer===next.key))}
async function loadCity(city,country){state.times=null;state.city=city;state.country=country;state.source='city';state.savedCoords=null;showStatus('Recherche des horaires pour '+city+'…');try{const url=api+'/timingsByCity/'+today()+'?city='+encodeURIComponent(city)+'&country='+encodeURIComponent(country)+'&method=3';const r=await fetch(url);if(!r.ok)throw Error('Service indisponible');const j=await r.json();if(j.code!==200)throw Error('Ville introuvable');state.lat=Number(j.data.meta.latitude);state.lon=Number(j.data.meta.longitude);renderTimes(j.data.timings);await loadQibla();showStatus('Horaires calculés pour '+city+', '+country+'. Méthode : Muslim World League.')}catch(e){if(city.toLowerCase()==='dakar'){showStatus('Recherche par ville indisponible. Essai avec les coordonnées de Dakar…');await loadCoordinates(14.7167,-17.4677,'Dakar (coordonnées de secours)');if(state.times)return}showStatus('Impossible de charger les horaires. Vérifiez la ville et réessayez.');$('prayerTimesGrid').innerHTML='<p>Horaires indisponibles pour le moment. Réessayez lorsque la connexion revient.</p>'}}
async function loadCoordinates(lat,lon,label){state.times=null;state.lat=lat;state.lon=lon;state.source='coordinates';state.savedCoords={lat,lon};showStatus('Calcul des horaires pour votre position…');try{const r=await fetch(api+'/timings/'+today()+'?latitude='+lat+'&longitude='+lon+'&method=3');if(!r.ok)throw Error();const j=await r.json();if(j.code!==200)throw Error();renderTimes(j.data.timings);await loadQibla();showStatus('Position utilisée : '+label+'. Vérifiez avec les horaires de votre mosquée.')}catch(e){showStatus('Le service des horaires est momentanément indisponible.')}}
async function loadQibla(){try{const r=await fetch(api+'/qibla/'+state.lat+'/'+state.lon);if(!r.ok)throw Error('Service indisponible');const j=await r.json();const direction=Number(j?.data?.direction);if(j.code!==200||!Number.isFinite(direction))throw Error('Direction invalide');state.qibla=direction;$('qiblaDegree').textContent=Math.round(state.qibla)+'° depuis le nord';updateNeedle()}catch(e){state.qibla=null;$('qiblaDegree').textContent='—°';$('qiblaStatus').textContent='Direction indisponible. Vérifiez la connexion puis réessayez.'}}
function updateNeedle(){if(state.qibla===null)return;const angle=state.qibla-(state.heading||0);$('qiblaNeedle').style.transform='translate(-50%,-85%) rotate('+angle+'deg)';$('qiblaStatus').textContent=state.heading===null?'La flèche indique le cap de la Qibla par rapport au nord.':'Boussole active : tournez le téléphone jusqu’à ce que la flèche indique la direction.'}
function startCompass(fromUser=false){const begin=()=>{if(state.compassActive)return;window.addEventListener('deviceorientationabsolute',onOrientation,true);window.addEventListener('deviceorientation',onOrientation,true);state.compassActive=true;$('qiblaStatus').textContent='Boussole active. Gardez le téléphone à plat et éloigné des aimants.'};function onOrientation(e){let h;if(typeof e.webkitCompassHeading==='number')h=e.webkitCompassHeading;else if(typeof e.alpha==='number'&&(e.absolute===true||e.type==='deviceorientationabsolute'))h=360-e.alpha;if(Number.isFinite(h)){state.heading=((h%360)+360)%360;updateNeedle()}}if(typeof DeviceOrientationEvent==='undefined'){$('qiblaStatus').textContent='La boussole de cet appareil ou navigateur n’est pas disponible.';return}if(typeof DeviceOrientationEvent.requestPermission==='function'){if(!fromUser){$('qiblaStatus').textContent='Sur iPhone, touchez une fois « Activer la boussole » pour autoriser le capteur.';return}DeviceOrientationEvent.requestPermission().then(p=>{if(p==='granted')begin();else $('qiblaStatus').textContent='Autorisation de la boussole refusée. Autorisez le mouvement dans les réglages de Safari.'}).catch(()=>{$('qiblaStatus').textContent='Boussole non autorisée. Touchez à nouveau après avoir vérifié les réglages Safari.'})}else begin()}
const morning=[
['آيَةُ الْكُرْسِيِّ','اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ','Allah, nul ne mérite d’être adoré en dehors de Lui, le Vivant, Celui qui subsiste par Lui-même. Ni somnolence ni sommeil ne Le saisissent. À Lui appartient tout ce qui est dans les cieux et sur la terre. Qui peut intercéder auprès de Lui sans Sa permission ? Il connaît leur passé et leur futur. Ils n’embrassent de Sa science que ce qu’Il veut. Son Kursī déborde les cieux et la terre, dont la garde ne Lui coûte aucune peine. Il est le Très-Haut, l’Immense.','Al-Baqara, 255',1],
['سُورَةُ الْإِخْلَاصِ','قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ','Dis : Il est Allah, Unique. Allah, Le Seul à être imploré…','Al-Ikhlāṣ, 1–4',3],
['سُورَةُ الْفَلَقِ','قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ','Dis : Je cherche protection auprès du Seigneur de l’aube…','Al-Falaq, 1–5',3],
['سُورَةُ النَّاسِ','قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ','Dis : Je cherche protection auprès du Seigneur des hommes, le Souverain des hommes, le Dieu des hommes, contre le mal du tentateur furtif qui souffle le mal dans les poitrines des hommes, qu’il soit parmi les djinns ou les hommes.','An-Nās, 1–6',3],
['أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ','أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ. رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ','Nous voici au matin et la royauté appartient à Allah. Louange à Allah. Nulle divinité digne d’adoration sauf Allah, Seul, sans associé…','Ṣaḥīḥ Muslim — formule du matin',1],
['اللَّهُمَّ بِكَ أَصْبَحْنَا','اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ','Ô Allah, c’est par Toi que nous atteignons le matin et le soir, par Toi que nous vivons et mourons, et vers Toi est la résurrection.','Sunan Abī Dāwūd et at-Tirmidhī',1],
['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','Gloire et louange à Allah.','Ṣaḥīḥ al-Bukhārī et Muslim',100]
];
const evening=[
['آيَةُ الْكُرْسِيِّ','اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِي يَشْفَعُ عِنْدَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ','Allah, nul ne mérite d’être adoré en dehors de Lui, le Vivant, Celui qui subsiste par Lui-même. Ni somnolence ni sommeil ne Le saisissent. À Lui appartient tout ce qui est dans les cieux et sur la terre. Qui peut intercéder auprès de Lui sans Sa permission ? Il connaît leur passé et leur futur. Ils n’embrassent de Sa science que ce qu’Il veut. Son Kursī déborde les cieux et la terre, dont la garde ne Lui coûte aucune peine. Il est le Très-Haut, l’Immense.','Al-Baqara, 255',1],
['سُورَةُ الْإِخْلَاصِ','قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ','Dis : Il est Allah, Unique. Allah, Le Seul à être imploré…','Al-Ikhlāṣ, 1–4',3],
['سُورَةُ الْفَلَقِ','قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ','Dis : Je cherche protection auprès du Seigneur de l’aube…','Al-Falaq, 1–5',3],
['سُورَةُ النَّاسِ','قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ','Dis : Je cherche protection auprès du Seigneur des hommes, le Souverain des hommes, le Dieu des hommes, contre le mal du tentateur furtif qui souffle le mal dans les poitrines des hommes, qu’il soit parmi les djinns ou les hommes.','An-Nās, 1–6',3],
['أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ','أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ. رَبِّ أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا. رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ','Nous voici au soir et la royauté appartient à Allah. Louange à Allah. Nulle divinité digne d’adoration sauf Allah, Seul, sans associé…','Ṣaḥīḥ Muslim — formule du soir',1],
['اللَّهُمَّ بِكَ أَمْسَيْنَا','اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ','Ô Allah, c’est par Toi que nous atteignons le soir et le matin, par Toi que nous vivons et mourons, et vers Toi est le retour.','Sunan Abī Dāwūd et at-Tirmidhī',1],
['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','Gloire et louange à Allah.','Ṣaḥīḥ al-Bukhārī et Muslim',100]
];
let period=prefs.period==='evening'?'evening':'morning',counts=prefs.counts&&typeof prefs.counts==='object'?prefs.counts:{};
function currentPrefs(){return {city:$('prayerCity')?.value?.trim()||'Dakar',country:$('prayerCountry')?.value?.trim()||'Senegal',reminder:!!$('adhanReminderToggle')?.checked,notification:!!$('adhanNotificationToggle')?.checked,adhanSound:!!$('adhanSoundToggle')?.checked,adhkarReminders:!!$('adhkarReminderToggle')?.checked,hourlyDhikr:!!$('hourlyDhikrToggle')?.checked,morningTime:$('adhkarMorningTime')?.value||'07:00',eveningTime:$('adhkarEveningTime')?.value||'17:00',lead:Number($('adhanLead')?.value||10),period,counts,latitude:state.savedCoords?.lat??null,longitude:state.savedCoords?.lon??null}}
async function savePrefs(){const p=currentPrefs();prefs=p;try{localStorage.setItem(PREF_KEY,JSON.stringify(p))}catch(e){}if(spiritualClient&&spiritualUserId){const {error}=await spiritualClient.from('user_spiritual_preferences').upsert({user_id:spiritualUserId,city:p.city,country:p.country,reminder_enabled:p.reminder,notification_enabled:p.notification,adhan_sound_enabled:p.adhanSound,adhkar_reminders_enabled:p.adhkarReminders,hourly_dhikr_enabled:p.hourlyDhikr,morning_reminder_time:p.morningTime,evening_reminder_time:p.eveningTime,latitude:p.latitude,longitude:p.longitude,reminder_lead_minutes:p.lead,adhkar_period:p.period,adhkar_counts:p.counts,updated_at:new Date().toISOString()});if(error)showStatus('Préférences gardées sur cet appareil ; synchronisation du compte momentanément indisponible.')}}
async function refreshBackgroundPushSchedule(){if(!spiritualClient)return;try{const {data:{session}}=await spiritualClient.auth.getSession();if(!session)return;const response=await fetch('https://wtxuzsycptlhzezfdulr.supabase.co/functions/v1/taha-spiritual-push',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token},body:JSON.stringify({action:'refresh'})});if(!response.ok){const result=await response.json().catch(()=>({}));throw Error(result.error||'Mise à jour du calendrier des notifications impossible.')} }catch(e){console.warn('TAHA push schedule refresh:',e)}}
function applyPrefs(p){if(!p||typeof p!=='object')return;prefs=p;$('prayerCity').value=typeof p.city==='string'&&p.city.trim()?p.city:'Dakar';$('prayerCountry').value=typeof p.country==='string'&&p.country.trim()?p.country:'Senegal';$('adhanReminderToggle').checked=(p.reminder??p.reminder_enabled??true)!==false;$('adhanNotificationToggle').checked=(p.notification??p.notification_enabled??true)!==false;const lead=p.lead??p.reminder_lead_minutes;$('adhanLead').value=['5','10','15'].includes(String(lead))?String(lead):'10';period=(p.period??p.adhkar_period)==='evening'?'evening':'morning';counts=(p.counts??p.adhkar_counts)&&typeof (p.counts??p.adhkar_counts)==='object'?(p.counts??p.adhkar_counts):{};$('adhanSoundToggle').checked=!!(p.adhanSound??p.adhan_sound_enabled??true);$('adhkarReminderToggle').checked=!!(p.adhkarReminders??p.adhkar_reminders_enabled??true);$('hourlyDhikrToggle').checked=(p.hourlyDhikr??p.hourly_dhikr_enabled??true)!==false;$('adhkarMorningTime').value=String(p.morningTime??p.morning_reminder_time??'07:00').slice(0,5);$('adhkarEveningTime').value=String(p.eveningTime??p.evening_reminder_time??'17:00').slice(0,5);if(Number.isFinite(Number(p.latitude))&&Number.isFinite(Number(p.longitude))&&p.latitude!==null&&p.longitude!==null)state.savedCoords={lat:Number(p.latitude),lon:Number(p.longitude)};document.querySelectorAll('[data-adhkar]').forEach(b=>b.classList.toggle('active',b.dataset.adhkar===period));renderAdhkar();renderHourlyDhikr()}
async function loadAccountPrefs(){if(!spiritualClient)return;try{const {data:{user}}=await spiritualClient.auth.getUser();if(!user)return;spiritualUserId=user.id;const {data,error}=await spiritualClient.from('user_spiritual_preferences').select('*').eq('user_id',user.id).maybeSingle();if(error)throw error;if(data){applyPrefs(data);try{localStorage.setItem(PREF_KEY,JSON.stringify(currentPrefs()))}catch(e){}if(state.savedCoords)loadCoordinates(state.savedCoords.lat,state.savedCoords.lon,'votre position enregistrée');else loadCity($('prayerCity').value,$('prayerCountry').value)}}catch(e){showStatus('Les préférences locales restent disponibles ; synchronisation du compte indisponible.')}}
function renderAdhkar(){const list=$( 'adhkarList');if(!list)return;list.innerHTML=(period==='morning'?morning:evening).map((a,i)=>{const key=period+'-'+i,cur=counts[key]||0;return '<article class="adhkar-item"><div><div class="adhkar-arabic" lang="ar" dir="rtl">'+a[1]+'</div><p class="adhkar-translation">'+a[2]+'</p><div class="adhkar-source">'+a[3]+' · À répéter '+a[4]+' fois</div></div><div class="adhkar-counter"><span class="adhkar-count">'+cur+' / '+a[4]+'</span><button class="adhkar-count-btn" data-count="'+key+'" data-max="'+a[4]+'" '+(cur>=a[4]?'disabled':'')+'>Compter +</button></div></article>'}).join('')}

const hourlyDhikr=[
 ['سُبْحَانَ اللَّهِ وَبِحَمْدِهِ','Gloire et louange à Allah.','Dhikr authentique rapporté dans les recueils de hadiths.'],
 ['أَسْتَغْفِرُ اللَّهَ','Je demande pardon à Allah.','Demande de pardon.'],
 ['لَا إِلَٰهَ إِلَّا اللَّهُ','Nulle divinité digne d’adoration sauf Allah.','Parole de tawḥīd.'],
 ['الْحَمْدُ لِلَّهِ','Louange à Allah.','Formule de louange.'],
 ['اللَّهُ أَكْبَرُ','Allah est le plus Grand.','Takbīr.'],
 ['لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ','Il n’y a de force ni de puissance qu’en Allah.','Trésor parmi les paroles du Paradis.'],
 ['سُبْحَانَ اللَّهِ','Gloire à Allah.','Tasbīḥ.'],
 ['اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ','Ô Allah, prie et accorde la paix à notre Prophète Muhammad.','Prière sur le Prophète ﷺ.'],
 ['رَبِّ اغْفِرْ لِي وَارْحَمْنِي','Seigneur, pardonne-moi et fais-moi miséricorde.','Invocation coranique dans son sens.'],
 ['حَسْبِيَ اللَّهُ وَنِعْمَ الْوَكِيلُ','Allah me suffit ; Il est le meilleur garant.','Formule de confiance en Allah.'],
 ['اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ','Ô Allah, aide-moi à T’évoquer, Te remercier et T’adorer de la meilleure manière.','Invocation authentique après la prière.'],
 ['رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ','Seigneur, accorde-nous une belle part ici-bas et une belle part dans l’au-delà, et protège-nous du châtiment du Feu.','Al-Baqara, 201.']
];
function renderHourlyDhikr(){
 const item=hourlyDhikr[new Date().getHours()%hourlyDhikr.length];
 const arabic=$('hourlyDhikrText'),translation=$('hourlyDhikrTranslation');
 if(arabic)arabic.textContent=item[0];if(translation)translation.textContent=item[1];
}
async function checkHourlyDhikrReminders(now){
 if(!$('hourlyDhikrToggle')?.checked||now.getHours()<8||now.getHours()>21||now.getMinutes()!==0||now.getSeconds()>44)return;
 const key=now.toDateString()+'-hourly-dhikr-'+now.getHours();
 if(state.alerted.has(key))return;state.alerted.add(key);
 const item=hourlyDhikr[now.getHours()%hourlyDhikr.length];
 let hasPush=false;try{const reg=await navigator.serviceWorker.ready;hasPush=!!(await reg.pushManager.getSubscription())}catch(e){}
 if(!hasPush)notify('Dhikr du moment · TAHA ACADEMY',item[0]+' — '+item[1],key);
}
function scheduleCheck(){const now=new Date();checkAdhkarReminders(now);checkHourlyDhikrReminders(now);renderHourlyDhikr();if(!state.times)return;const lead=Number($('adhanLead')?.value||10);for(const key of ['Fajr','Dhuhr','Asr','Maghrib','Isha']){const d=timeDate(state.times[key]);const id=now.toDateString()+key;if(d.toDateString()!==now.toDateString())continue;const diff=d-now;const before=$('adhanReminderToggle')?.checked&&diff>0&&diff<=lead*60000;if(before&&!state.alerted.has(id+'-before')){state.alerted.add(id+'-before');notify('Rappel de prière','La prière de '+names[key]+' approche dans '+lead+' minutes.',id+'-before')}const at=$('adhanNotificationToggle')?.checked&&diff<=0&&diff>-20000;if(at&&!state.alerted.has(id+'-at')){state.alerted.add(id+'-at');notify('Entrée de l’heure de '+names[key],'حَانَ وَقْتُ الصَّلَاةِ',id+'-at');if($('adhanSoundToggle')?.checked&&document.visibilityState==='visible')playAdhan(false)}}}
async function notify(title,body,tag){if(!('Notification'in window)||Notification.permission!=='granted')return;const options={body,tag:tag||'taha-'+Date.now(),icon:'/icons/taha-icon-192.svg',badge:'/icons/taha-icon-192.svg'};try{if('serviceWorker'in navigator){const reg=await navigator.serviceWorker.ready;await reg.showNotification(title,options)}else new Notification(title,options)}catch(e){try{new Notification(title,options)}catch(_){}}}
async function playAdhan(fromUser=false){const audio=$('adhanAudio');if(!audio)return false;audio.pause();audio.src=adhanAudioUrl;audio.load();audio.currentTime=0;audio.volume=1;try{await audio.play();adhanAudioUnlocked=true;if(fromUser)showStatus('Test de l’adhan réussi. Le son peut être joué lorsque TAHA reste ouvert et que le navigateur autorise la lecture.');return true}catch(e){if(fromUser)showStatus('Le navigateur a bloqué le son ou le fichier audio est inaccessible. Vérifiez le volume, le mode silencieux et réessayez.');return false}}
function checkAdhkarReminders(now){if(!$('adhkarReminderToggle')?.checked)return;const day=now.toDateString();for(const [id,time,label,body] of [['morning',$('adhkarMorningTime')?.value||'07:00','Adhkār du matin','Il est temps de lire les adhkār du matin. أَذْكَارُ الصَّبَاحِ'],['evening',$('adhkarEveningTime')?.value||'17:00','Adhkār du soir','Il est temps de lire les adhkār du soir. أَذْكَارُ الْمَسَاءِ']]){const [h,m]=time.split(':').map(Number);if(!Number.isFinite(h)||!Number.isFinite(m))continue;const due=new Date(now);due.setHours(h,m,0,0);const key=day+'-adhkar-'+id;if(now>=due&&now-due<45000&&!state.alerted.has(key)){state.alerted.add(key);notify(label,body,key)}}}
function tryAutoLocation(){if(!navigator.geolocation)return;const applyPosition=p=>{const lat=p.coords.latitude,lon=p.coords.longitude;state.savedCoords={lat,lon};loadCoordinates(lat,lon,'votre position actuelle');savePrefs().then(refreshBackgroundPushSchedule)};const request=()=>navigator.geolocation.getCurrentPosition(applyPosition,()=>{if(!state.savedCoords)showStatus('Ville par défaut utilisée. Autorisez la localisation pour les horaires et la Qibla exacts.')},{enableHighAccuracy:true,timeout:12000,maximumAge:300000});if(navigator.permissions?.query){navigator.permissions.query({name:'geolocation'}).then(permission=>{if(permission.state==='granted'||permission.state==='prompt')request()}).catch(request)}else request()}
document.addEventListener('DOMContentLoaded',()=>{if(!$('vie-spirituelle'))return;
applyPrefs(prefs);updatePushSetupStatus();if(state.savedCoords)loadCoordinates(state.savedCoords.lat,state.savedCoords.lon,'votre position enregistrée');else loadCity($('prayerCity').value,$('prayerCountry').value);loadAccountPrefs();startCompass(false);tryAutoLocation();
if(spiritualClient)spiritualClient.auth.onAuthStateChange((event,session)=>{spiritualUserId=session?.user?.id||null;if(session?.user)setTimeout(()=>{loadAccountPrefs();updatePushSetupStatus()},0)});$('prayerLocationForm').addEventListener('submit',e=>{e.preventDefault();savePrefs().then(refreshBackgroundPushSchedule);loadCity($('prayerCity').value.trim(),$('prayerCountry').value.trim())});$('usePrayerLocation').addEventListener('click',()=>{if(!navigator.geolocation){showStatus('La géolocalisation n’est pas disponible.');return}showStatus('Demande de votre position…');navigator.geolocation.getCurrentPosition(p=>{const lat=p.coords.latitude,lon=p.coords.longitude;state.savedCoords={lat,lon};loadCoordinates(lat,lon,'votre position');savePrefs()},()=>showStatus('Position refusée. Vous pouvez saisir votre ville.'),{enableHighAccuracy:true,timeout:12000})});
async function preparePushPrerequisites(){
 if(pushPrerequisites)return pushPrerequisites;
 if(!pushPrerequisitePromise)pushPrerequisitePromise=(async()=>{
  const registration=await navigator.serviceWorker.ready;
  const keyResponse=await fetch('https://wtxuzsycptlhzezfdulr.supabase.co/functions/v1/taha-spiritual-push?action=public-key');
  if(!keyResponse.ok)throw Error('Impossible de préparer les notifications.');
  const {publicKey}=await keyResponse.json();
  const padding='='.repeat((4-publicKey.length%4)%4);
  const raw=atob(publicKey.replace(/-/g,'+').replace(/_/g,'/')+padding);
  const applicationServerKey=Uint8Array.from(raw,ch=>ch.charCodeAt(0));
  const subscription=await registration.pushManager.getSubscription();
  pushPrerequisites={registration,applicationServerKey,subscription};
  return pushPrerequisites;
 })().catch(error=>{pushPrerequisitePromise=null;throw error});
 return pushPrerequisitePromise;
}
async function updatePushSetupStatus(){
 const button=$('enablePrayerNotifications'),status=$('pushSetupStatus');if(!button)return;
 const ios=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 if(!('Notification'in window)||!('serviceWorker'in navigator)||!('PushManager'in window)){if(status)status.textContent='Notifications automatiques non prises en charge dans ce navigateur.';button.disabled=true;return}
 if(ios&&!standalone){if(status)status.textContent='Sur iPhone, ajoutez TAHA à l’écran d’accueil puis ouvrez son icône pour activer les notifications.';button.textContent='Voir comment activer sur iPhone';button.disabled=false;return}
 if(Notification.permission==='denied'){if(status)status.textContent='Les notifications sont refusées. Autorisez-les dans les réglages du navigateur ou de TAHA ACADEMY.';button.textContent='Vérifier les autorisations';button.disabled=false;return}
 try{
  button.disabled=true;const prepared=await preparePushPrerequisites();button.disabled=false;
  const subscription=prepared.subscription;
  const {data:{session}}=spiritualClient?await spiritualClient.auth.getSession():{data:{session:null}};
  if(Notification.permission==='granted'&&subscription&&session){
   const response=await fetch('https://wtxuzsycptlhzezfdulr.supabase.co/functions/v1/taha-spiritual-push',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token},body:JSON.stringify({action:'subscribe',subscription:subscription.toJSON()})});
   const result=await response.json().catch(()=>({}));if(!response.ok)throw Error(result.error||'Enregistrement de cet appareil impossible.');
   button.textContent='Actualiser mes rappels';if(status)status.textContent='Notifications autorisées et appareil enregistré sur le serveur. Les rappels programmés peuvent arriver même lorsque le site est fermé.';await refreshBackgroundPushSchedule();
  }else if(Notification.permission==='granted'&&subscription&&!session){
   button.textContent='Connectez-vous pour terminer';if(status)status.textContent='Autorisation accordée sur cet appareil. Connectez-vous à votre compte TAHA pour enregistrer les notifications.';
  }else{
   button.textContent='Activer les notifications';if(status)status.textContent=Notification.permission==='granted'?'Autorisation accordée. Appuyez pour enregistrer cet appareil.':'Appuyez une fois pour autoriser et enregistrer les rappels.';
  }
 }catch(error){button.disabled=false;if(status)status.textContent='Préparation incomplète : '+(error?.message||'vérifiez la connexion puis réessayez.')}
}
async function activatePrayerPush(){
 try{
  if(!spiritualClient){showStatus('Connexion au compte TAHA indisponible.');return}
  if(!('serviceWorker'in navigator)||!('PushManager'in window)||!('Notification'in window)){
   showStatus('Ce navigateur ne prend pas en charge les notifications automatiques.');return;
  }
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  if(ios&&!standalone){showStatus('Sur iPhone, ajoute d’abord TAHA ACADEMY à l’écran d’accueil, puis ouvre son icône.');return}
  // Prerequisites are loaded before the button is enabled, so the iOS permission prompt
  // and pushManager.subscribe stay directly inside this tap gesture.
  const prepared=pushPrerequisites;
  if(!prepared){showStatus('Préparation des notifications en cours. Réessaie dans un instant.');updatePushSetupStatus();return}
  const permission=Notification.permission==='granted'?'granted':await Notification.requestPermission();
  if(permission!=='granted'){showStatus('Autorise les notifications dans les réglages de ton iPhone.');await updatePushSetupStatus();return}
  let subscription=prepared.subscription;
  if(!subscription){
   subscription=await prepared.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:prepared.applicationServerKey});
   prepared.subscription=subscription;
  }
  const {data:{session}}=await spiritualClient.auth.getSession();
  if(!session){showStatus('Connecte-toi à ton compte TAHA ACADEMY pour enregistrer cet appareil.');return}
  const response=await fetch('https://wtxuzsycptlhzezfdulr.supabase.co/functions/v1/taha-spiritual-push',{
   method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token},
   body:JSON.stringify({action:'subscribe',subscription:subscription.toJSON()})
  });
  const result=await response.json();
  if(!response.ok)throw Error(result.error||'Enregistrement des notifications impossible.');
  await savePrefs();
  await refreshBackgroundPushSchedule();
  if($('pushSetupStatus'))$('pushSetupStatus').textContent='Notifications activées : prières, adhkār, dhikr horaire, cours et échéances de paiement sont programmés automatiquement.';
  const button=$('enablePrayerNotifications');if(button)button.textContent='Actualiser mes rappels';
  showStatus('Ton appareil est enregistré pour les rappels automatiques.');
 }catch(e){console.error(e);showStatus('Activation incomplète : '+(e?.message||'vérifie la connexion et les autorisations.'))}
}
window.tahaActivatePushNotifications=activatePrayerPush;window.tahaRefreshBackgroundPushSchedule=refreshBackgroundPushSchedule;$('enablePrayerNotifications').addEventListener('click',activatePrayerPush);
$('testAdhanButton').addEventListener('click',async()=>{await playAdhan(true);savePrefs()});$('activateCompass').addEventListener('click',()=>startCompass(true));document.querySelectorAll('[data-adhkar]').forEach(b=>b.addEventListener('click',()=>{period=b.dataset.adhkar;savePrefs();document.querySelectorAll('[data-adhkar]').forEach(x=>x.classList.toggle('active',x===b));renderAdhkar()}));$('adhkarList').addEventListener('click',e=>{const b=e.target.closest('[data-count]');if(!b)return;const k=b.dataset.count;counts[k]=Math.min(Number(b.dataset.max), (counts[k]||0)+1);savePrefs();renderAdhkar()});renderAdhkar();renderHourlyDhikr();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){updateNextPrayer();scheduleCheck();updatePushSetupStatus()}});['adhanReminderToggle','adhanNotificationToggle','adhanSoundToggle','adhkarReminderToggle','hourlyDhikrToggle','adhkarMorningTime','adhkarEveningTime','adhanLead'].forEach(id=>$(id).addEventListener('change',async()=>{await savePrefs();await refreshBackgroundPushSchedule()}));setInterval(()=>{updateNextPrayer();scheduleCheck();if(state.dateLoaded!==today()){if(state.source==='coordinates'&&state.savedCoords)loadCoordinates(state.savedCoords.lat,state.savedCoords.lon,'votre position');else loadCity(state.city,state.country)}},15000);});
})();
/* TAHA ACADEMY — digital tasbih, independent and automatically saved */
(()=>{'use strict';
document.addEventListener('DOMContentLoaded',()=>{
 const root=document.getElementById('digitalTasbih');if(!root||root.dataset.ready)return;root.dataset.ready='1';
 const key='taha-digital-tasbih-v1';let data={count:0,goal:33,phrase:'سُبْحَانَ اللَّهِ'};
 try{data={...data,...JSON.parse(localStorage.getItem(key)||'{}')}}catch(e){}
 const $=id=>document.getElementById(id);
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(data))}catch(e){}};
 const render=()=>{
  $('tasbihCount').textContent=String(data.count);
  $('tasbihGoalLabel').textContent='Objectif : '+data.goal+' · '+Math.min(100,Math.round(data.count/data.goal*100))+' %';
  $('tasbihProgressBar').style.width=Math.min(100,data.count/data.goal*100)+'%';
  $('tasbihPhrase').textContent=data.phrase;
  $('tasbihCustomGoal').value=String(data.goal);
  root.querySelectorAll('[data-tasbih-goal]').forEach(b=>b.classList.toggle('active',b.dataset.tasbihGoal===String(data.goal)));
  root.querySelectorAll('[data-tasbih-text]').forEach(b=>b.classList.toggle('active',b.dataset.tasbihText===data.phrase));
 };
 $('tasbihAdd').addEventListener('click',()=>{data.count++;save();render();$('tasbihStatus').textContent='Récitation comptée : '+data.count;if(data.count%data.goal===0){$('tasbihStatus').textContent='Objectif atteint. Qu’Allah accepte tes invocations.';if(navigator.vibrate)navigator.vibrate(45)}});
 $('tasbihUndo').addEventListener('click',()=>{data.count=Math.max(0,data.count-1);save();render();$('tasbihStatus').textContent='Dernière récitation annulée.'});
 $('tasbihReset').addEventListener('click',()=>{data.count=0;save();render();$('tasbihStatus').textContent='Compteur remis à zéro.'});
 root.querySelectorAll('[data-tasbih-goal]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.tasbihGoal==='custom'){data.goal=Math.max(1,Math.min(100000,Number($('tasbihCustomGoal').value)||33))}else data.goal=Number(b.dataset.tasbihGoal);save();render()}));
 $('tasbihCustomGoal').addEventListener('change',()=>{data.goal=Math.max(1,Math.min(100000,Number($('tasbihCustomGoal').value)||33));save();render()});
 root.querySelectorAll('[data-tasbih-text]').forEach(b=>b.addEventListener('click',()=>{data.phrase=b.dataset.tasbihText;save();render()}));
 render();
});
})();
