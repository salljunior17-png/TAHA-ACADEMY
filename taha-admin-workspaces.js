/* TAHA ACADEMY — tableau de bord administratif rangé par boîtes */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id);
 const targets=[
  ['studentDirectory','Boîtes pédagogiques des élèves','Dossiers, informations et suivi individuel','▣'],
  ['paymentOverview','Suivi des paiements','Mensualités, inscriptions et validations','💳'],
  ['tahaCallModule','Créer une salle de cours','Cours audio et vidéo individuels','🎥'],
  ['tahaMasterclassBox','Cours magistral','Salle collective et invitations des élèves','۞'],
  ['courseInquiryInbox','Demandes de renseignements','Messages et inscriptions reçus','✉'],
  ['tahaAdminStudentInbox','Messages des élèves','Messagerie privée et récitations reçues','💬'],
  ['studentJourney','Progression des élèves','Parcours et classement pédagogique','📈'],
  ['tahaStudioLaunchCard','TAHA Studio','Enregistrer, monter et partager les vidéos et audios','🎬']
 ];
 let admin,launcher,active=null;
 function makeLauncher(){
  admin=$('adminTools');
  if(!admin||$('tahaAdminWorkspaceLauncher'))return;
  launcher=document.createElement('section');
  launcher.id='tahaAdminWorkspaceLauncher';
  launcher.className='taha-admin-workspace-launcher';
  launcher.innerHTML='<div class="taha-dashboard-box-heading"><span class="eyebrow">ESPACE ADMINISTRATEUR · ORGANISATION</span><h3>Vos espaces de travail</h3><p>Chaque activité s’ouvre seule dans sa propre boîte. Les autres rubriques restent rangées et vos données sont conservées.</p></div><div class="taha-admin-workspace-grid">'+targets.map(([id,title,desc,icon])=>'<button type="button" class="taha-admin-workspace-card" data-taha-admin-box="'+id+'"><span>'+icon+'</span><b>'+title+'</b><small>'+desc+'</small><strong>Ouvrir la boîte →</strong></button>').join('')+'</div><p class="taha-admin-workspace-status" id="tahaAdminWorkspaceStatus" aria-live="polite">Choisissez une boîte pour commencer.</p>';
  admin.insertBefore(launcher,admin.firstChild);
  launcher.addEventListener('click',e=>{
   const button=e.target.closest('[data-taha-admin-box]');
   if(button)openBox(button.dataset.tahaAdminBox);
  });
 }
 function hideSiblings(parent,keep){
  [...parent.children].forEach(child=>{
   if(child===keep||child===launcher)return;
   child.hidden=true;
  });
 }
 function openBox(id){
  const target=$(id);
  if(!admin||!target)return;
  if(id==='tahaStudioLaunchCard'){
   target.hidden=false;
   target.click();
   const status=$('tahaAdminWorkspaceStatus');
   if(status)status.textContent='TAHA Studio est ouvert. Vous pouvez enregistrer une vidéo ou consulter votre bibliothèque.';
   return;
  }
  active=id;
  let node=target;
  node.hidden=false;
  while(node&&node!==admin){
   const parent=node.parentElement;
   if(!parent)break;
   hideSiblings(parent,node);
   parent.hidden=false;
   node=parent;
  }
  launcher.hidden=false;
  if(id==='studentDirectory'){
   [...target.children].forEach(child=>{
    const keep=child.id==='studentList'||child.classList.contains('student-directory-heading');
    if(!keep)child.hidden=true;
   });
   $('studentList')?.removeAttribute('hidden');
  }
  const status=$('tahaAdminWorkspaceStatus');
  const info=targets.find(item=>item[0]===id);
  if(status)status.textContent='Boîte ouverte : '+(info?.[1]||id)+'. Utilisez « Retour aux espaces » pour choisir une autre activité.';
  let back=target.querySelector(':scope > .taha-admin-workspace-back');
  if(!back){
   back=document.createElement('button');back.type='button';back.className='secondary-btn taha-admin-workspace-back';back.textContent='← Retour aux espaces';
   back.addEventListener('click',closeBox);
   target.insertBefore(back,target.firstChild);
  }
  back.hidden=false;
  target.scrollIntoView({behavior:'smooth',block:'start'});
 }
 function closeBox(){
  if(!admin)return;
  [...admin.children].forEach(child=>{
   if(child===launcher)child.hidden=false;
   else child.hidden=true;
  });
  launcher.hidden=false;
  active=null;
  const status=$('tahaAdminWorkspaceStatus');
  if(status)status.textContent='Choisissez une boîte pour commencer.';
  admin.scrollIntoView({behavior:'smooth',block:'start'});
 }
 function install(){
  makeLauncher();
  if(!admin||!launcher)return;
  const observer=new MutationObserver(()=>{
   if(!admin.hidden&&!active){
    [...admin.children].forEach(child=>{
     if(child!==launcher)child.hidden=true;
    });
   }
  });
  observer.observe(admin,{attributes:true,attributeFilter:['hidden']});
  if(!admin.hidden)closeBox();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
 window.tahaOpenAdminWorkspace=openBox;
})();
