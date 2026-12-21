(()=>{
 const root=document.getElementById('founderCinematic');
 if(!root)return;
 const founderPhotoPath='329de102-1a91-45e7-939d-21ce69c7f75f/profile.jpg';
 const durationMs=9000;
 function animateLetters(){
  root.querySelectorAll('[data-letter-animate]').forEach((node,group)=>{
   if(node.dataset.animated==='1')return;
   node.dataset.animated='1';
   const raw=node.textContent||'';
   node.textContent='';
   const isArabic=node.getAttribute('lang')==='ar'||node.getAttribute('dir')==='rtl';
   if(isArabic){
    const words=raw.trim().split(/\s+/);
    words.forEach((word,index)=>{const span=document.createElement('span');span.className='word-reveal';span.textContent=word;span.style.setProperty('--letter-delay',(group*100+index*110)+'ms');node.appendChild(span);if(index<words.length-1)node.appendChild(document.createTextNode(' '));});
   }else{
    const chars=typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(raw)].map(part=>part.segment):Array.from(raw);
    let index=0;
    for(const character of chars){
     if(character===' '){node.appendChild(document.createTextNode(' '));continue;}
     const span=document.createElement('span');span.className='letter';span.textContent=character;span.style.setProperty('--letter-delay',(group*100+index*24)+'ms');node.appendChild(span);index++;
    }
   }
  });
 }
 async function loadFounderPortrait(){
  try{
   if(typeof tahaClient==='undefined'||!tahaClient)return;
   const {data,error}=await tahaClient.storage.from('student-photos').createSignedUrl(founderPhotoPath,3600);
   if(error||!data?.signedUrl)throw error||new Error('Photo indisponible');
   ['founderIntroPhoto','founderProfilePhoto'].forEach(id=>{
    const img=document.getElementById(id);
    if(img){img.src=data.signedUrl;img.classList.add('is-loaded');img.addEventListener('error',()=>img.classList.remove('is-loaded'),{once:true});}
   });
  }catch(error){console.warn('Portrait du fondateur non chargé :',error);}
 }
 let audioStarted=false;
 function playBasmala(){
  const button=document.getElementById('founderAudioButton');
  const audio=document.getElementById('founderBasmalaAudio');
  if(!audio)return;
  audio.pause();audio.currentTime=0;
  if(button)button.textContent='♫ Récitation en cours…';
  const saySalawat=()=>{
   if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){
    if(button)button.textContent='♫ Réécouter la récitation';return;
   }
   window.speechSynthesis.cancel();
   const utterance=new SpeechSynthesisUtterance('اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ');
   utterance.lang='ar-SA';utterance.rate=.78;utterance.pitch=1;
   if(button){button.textContent='♫ اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ';utterance.onend=()=>button.textContent='♫ Réécouter Basmala et salawat';utterance.onerror=()=>button.textContent='♫ Réécouter la récitation';}
   window.speechSynthesis.speak(utterance);
  };
  audio.onended=()=>{saySalawat();};
  audio.onerror=()=>{audio.onerror=null;saySalawat();};
  const playback=audio.play();
  if(playback&&typeof playback.then==='function'){
   playback.then(()=>{audioStarted=true;}).catch(()=>{
    if(button)button.textContent='♫ Touchez l’écran pour activer le son';
    if(!audio.dataset.gestureBound){
     audio.dataset.gestureBound='1';
     const resume=()=>{if(audioStarted)return;audioStarted=true;playBasmala();};
     ['pointerdown','touchstart','keydown'].forEach(type=>document.addEventListener(type,resume,{once:true,passive:true}));
    }
   });
  }
 }
 animateLetters();loadFounderPortrait();
 const audioButton=document.getElementById('founderAudioButton');audioButton?.addEventListener('click',playBasmala);
 // Attempt audible playback immediately; browsers may require a first user gesture.
 playBasmala();
 let closed=false;
 const close=()=>{if(closed)return;closed=true;window.speechSynthesis?.cancel?.();document.getElementById('founderBasmalaAudio')?.pause();root.classList.add('is-leaving');window.setTimeout(()=>{root.hidden=true;document.body.classList.remove('founder-intro-active')},650)};
 document.body.classList.add('founder-intro-active');
 document.getElementById('founderIntroSkip')?.addEventListener('click',close);
 window.setTimeout(close,durationMs);
})();
