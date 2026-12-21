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
   let index=0;
   for(const character of raw){
    if(character===' '){const space=document.createElement('span');space.className='letter-space';space.textContent='\u00a0';node.appendChild(space);continue;}
    const span=document.createElement('span');span.className='letter';span.textContent=character;span.style.setProperty('--letter-delay',(group*100+index*24)+'ms');node.appendChild(span);index++;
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
 function playBasmala(){
  if(!('speechSynthesis' in window)||!('SpeechSynthesisUtterance' in window)){
   const button=document.getElementById('founderAudioButton');if(button)button.textContent='Audio non disponible sur ce navigateur';return;
  }
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance('بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ');
  utterance.lang='ar-SA';utterance.rate=.82;utterance.pitch=1;
  const button=document.getElementById('founderAudioButton');
  if(button){button.textContent='♫ Lecture de la Basmala…';utterance.onend=()=>button.textContent='♫ Réécouter la Basmala';utterance.onerror=()=>button.textContent='♫ Réessayer la Basmala';}
  window.speechSynthesis.speak(utterance);
 }
 animateLetters();loadFounderPortrait();
 const audioButton=document.getElementById('founderAudioButton');audioButton?.addEventListener('click',playBasmala);
 let closed=false;
 const close=()=>{if(closed)return;closed=true;window.speechSynthesis?.cancel?.();root.classList.add('is-leaving');window.setTimeout(()=>{root.hidden=true;document.body.classList.remove('founder-intro-active')},650)};
 document.body.classList.add('founder-intro-active');
 document.getElementById('founderIntroSkip')?.addEventListener('click',close);
 window.setTimeout(close,durationMs);
})();
