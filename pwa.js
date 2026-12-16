(()=>{'use strict';
 let installPrompt=null;
 const button=()=>document.getElementById('installAppBtn');
 const status=()=>document.getElementById('installAppStatus');
 const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
 const isStandalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 function setStatus(message){if(status())status().textContent=message}
 function updateButton(){const b=button();if(!b)return;if(isStandalone){b.textContent='Application installée';b.disabled=true;setStatus('TAHA ACADEMY est installée sur cet appareil.')}else if(isIOS){b.textContent='Voir les étapes d’installation';b.disabled=false;setStatus('Sur iPhone et iPad, utilisez le bouton Partager de Safari puis « Sur l’écran d’accueil ».')}else if(installPrompt){b.textContent='Installer l’application';b.disabled=false}else{b.textContent='Comment installer ?';b.disabled=false}}
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;updateButton()});
 window.addEventListener('appinstalled',()=>{installPrompt=null;updateButton();setStatus('Installation terminée. Retrouvez طه أكاديمية sur votre écran.')});
 document.addEventListener('DOMContentLoaded',()=>{
  const b=button();if(b)b.addEventListener('click',async()=>{
   if(installPrompt){installPrompt.prompt();const choice=await installPrompt.userChoice;setStatus(choice.outcome==='accepted'?'Installation acceptée.':'Installation non effectuée. Vous pourrez réessayer.');installPrompt=null;updateButton();return}
   const help=document.querySelector('.install-help');if(help){help.open=true;help.scrollIntoView({behavior:'smooth',block:'center'})}
   if(isIOS)setStatus('Dans Safari : Partager → Sur l’écran d’accueil → Ajouter.');
   else setStatus('Ouvrez le menu de votre navigateur et choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».');
  });
  updateButton();
  if('serviceWorker'in navigator){
   navigator.serviceWorker.register('/service-worker.js?v=5',{updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>setStatus('Le site reste accessible en ligne ; la mise à jour du mode application sera réessayée.'));
  }
 });
})();