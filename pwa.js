(()=>{'use strict';
 let installPrompt=null;
 const button=()=>document.getElementById('installAppBtn');
 const status=()=>document.getElementById('installAppStatus');
 const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(/Macintosh/i.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
 const isStandalone=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 function setStatus(message){if(status())status().textContent=message}
 function showHelp(){const help=document.querySelector('.install-help');if(help){help.open=true;help.scrollIntoView({behavior:'smooth',block:'center'})}}
 function updateButton(){
  const b=button();if(!b)return;
  if(isStandalone){b.textContent='Application installée';b.disabled=true;setStatus('TAHA ACADEMY est installée sur cet appareil.')}
  else if(isIOS){b.textContent='Installer sur iPhone / iPad';b.disabled=false;setStatus('Dans Safari : Partager → Sur l’écran d’accueil → Ajouter.')}
  else if(installPrompt){b.textContent='Installer l’application';b.disabled=false;setStatus('Installation disponible sur cet appareil.')}
  else{b.textContent='Voir comment installer';b.disabled=false;setStatus('Ouvrez le menu de votre navigateur pour installer TAHA ACADEMY.')}
 }
 window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;updateButton()});
 window.addEventListener('appinstalled',()=>{installPrompt=null;updateButton();setStatus('Installation terminée. Retrouvez طه أكاديمية sur votre écran.')});
 document.addEventListener('DOMContentLoaded',()=>{
  const b=button();
  if(b)b.addEventListener('click',async()=>{
   if(isStandalone){setStatus('TAHA ACADEMY est déjà installée sur cet appareil.');return}
   if(installPrompt){
    try{installPrompt.prompt();const choice=await installPrompt.userChoice;setStatus(choice.outcome==='accepted'?'Installation acceptée.':'Installation annulée. Vous pourrez réessayer.')}
    catch(_){setStatus('Le navigateur n’a pas ouvert la fenêtre d’installation. Utilisez le menu du navigateur.');showHelp()}
    finally{installPrompt=null;updateButton()}
    return;
   }
   showHelp();
   if(isIOS)setStatus('Sur iPhone : ouvrez dans Safari, touchez Partager, puis « Sur l’écran d’accueil » et « Ajouter ».');
   else setStatus('Dans le menu du navigateur, choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».');
  });
  updateButton();
  if('serviceWorker'in navigator){
   const controllerVersionKey='taha-sw-controller-script';
   navigator.serviceWorker.addEventListener('controllerchange',()=>{
    const controllerUrl=navigator.serviceWorker.controller?.scriptURL||'';
    if(!controllerUrl)return;
    try{
     if(sessionStorage.getItem(controllerVersionKey)===controllerUrl)return;
     sessionStorage.setItem(controllerVersionKey,controllerUrl);
    }catch(_){}
    window.location.reload();
   });
   navigator.serviceWorker.register('/service-worker.js?v=55',{updateViaCache:'none'})
    .then(registration=>{
     registration.update().catch(()=>{});
     document.addEventListener('visibilitychange',()=>{
      if(document.visibilityState==='visible')registration.update().catch(()=>{});
     });
    })
    .catch(()=>setStatus('Le site reste accessible en ligne ; la mise à jour du mode application sera réessayée.'));
  }
 });
})();