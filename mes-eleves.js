/* TAHA ACADEMY — Mes élèves / individual folders presentation layer.
   Existing Supabase records, lesson history, payments and private files are preserved. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 function enhance(){
  const section=$('studentDirectory'),list=$('studentList');
  if(!section||!list)return;
  section.classList.add('taha-mes-eleves-ready');
  const title=$('studentDirectoryTitle');
  if(title)title.textContent='Mes élèves — dossiers individuels';
  const intro=section.querySelector('.student-folder-dashboard-heading p');
  if(intro)intro.textContent='Chaque élève possède sa propre boîte sécurisée : renseignements modifiables, leçons enregistrées et révisées, cours programmés, exercices, progression et fichiers multimédias.';
  const count=$('studentFolderCount');
  if(count&&count.textContent==='Dossiers élèves')count.textContent='Boîtes des élèves';
  const search=$('studentSearch');
  if(search)search.placeholder='Rechercher un élève, une leçon ou un document…';
  const archive=$('toggleArchivedStudents');
  if(archive&&!archive.dataset.mesElevesLabel){archive.dataset.mesElevesLabel='1';archive.textContent='Voir les anciens dossiers archivés';}
  const observer=new MutationObserver(()=>{
   const empty=list.querySelector('.student-empty-state');
   if(empty){
    const strong=empty.querySelector('strong'),p=empty.querySelector('p');
    if(strong)strong.textContent='Votre nouvelle boîte « Mes élèves » est prête.';
    if(p)p.textContent='Aucun élève actif pour le moment. Ajoutez un élève pour créer automatiquement son dossier individuel. Les anciens dossiers sont conservés dans les archives et peuvent être restaurés.';
   }
   list.querySelectorAll('.student-row-clean').forEach(btn=>{
    const open=btn.querySelector('.student-card-open');
    if(open)open.textContent='Ouvrir le dossier →';
   });
  });
  observer.observe(list,{childList:true,subtree:true});
  const form=$('studentForm');
  if(form&&!$('mesElevesAddShortcut')){
   const actions=section.querySelector('.student-document-actions');
   if(actions){
    const link=document.createElement('a');link.id='mesElevesAddShortcut';link.className='primary-btn';link.href='#studentForm';link.textContent='＋ Créer une nouvelle boîte élève';
    actions.prepend(link);
   }
  }
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',enhance,{once:true});else enhance();
 const wait=new MutationObserver(()=>{if($('studentDirectory')&&$('studentList'))enhance()});
 wait.observe(document.documentElement,{childList:true,subtree:true});
 setTimeout(()=>wait.disconnect(),15000);
})();