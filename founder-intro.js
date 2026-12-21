(()=>{
 const root=document.getElementById('founderCinematic');
 if(!root)return;
 const founderPhotoPath='329de102-1a91-45e7-939d-21ce69c7f75f/profile.jpg';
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
 loadFounderPortrait();
 const close=()=>{root.classList.add('is-leaving');window.setTimeout(()=>{root.hidden=true;document.body.classList.remove('founder-intro-active')},850)};
 document.body.classList.add('founder-intro-active');
 document.getElementById('founderIntroSkip')?.addEventListener('click',close);
 window.setTimeout(close,8500);
})();
