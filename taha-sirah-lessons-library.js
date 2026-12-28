(()=>{"use strict";
 if(window.__tahaSirahPlannerLauncherV2)return;
 window.__tahaSirahPlannerLauncherV2=true;
 function mount(){
  const lesson=document.querySelector("#student-box-lessons");
  if(!lesson||lesson.querySelector("#tahaSirahPlannerLauncherV2"))return;
  const card=document.createElement("section");
  card.id="tahaSirahPlannerLauncherV2";
  card.style.cssText="display:block!important;visibility:visible!important;margin:18px 0;padding:16px;border:2px solid #b8d7c2;border-radius:16px;background:#f4faf5;color:#173d2c";
  card.innerHTML="<span style='font-size:11px;font-weight:800;letter-spacing:.08em'>TAHA ACADEMY · PROGRAMME DU PROFESSEUR</span><h3 style='margin:7px 0;font-family:Amiri,serif;font-size:24px'>السِّيرَةُ النَّبَوِيَّةُ ﷺ</h3><p style='line-height:1.6;margin:0 0 12px'>Ouvrez le programmateur pour choisir parmi les 35 thèmes, préparer votre cours, enregistrer votre explication et l’envoyer à l’élève.</p><button type='button' id='tahaSirahOpenPlannerV2' style='width:100%;padding:14px;border:0;border-radius:10px;background:#176347;color:white;font-weight:800;font-size:16px'>📚 Ouvrir le programmateur de Sīrah →</button><p id='tahaSirahPlannerStatusV2' role='status' style='margin:9px 0 0;font-size:13px'></p>";
  const button=card.querySelector("#tahaSirahOpenPlannerV2"),status=card.querySelector("#tahaSirahPlannerStatusV2");
  button.addEventListener("click",()=>{
   button.disabled=true;status.textContent="Ouverture des 35 thèmes et des outils du professeur…";
   try{
    if(typeof window.tahaSirahMountTeacherStudio==="function")window.tahaSirahMountTeacherStudio();
    const opened=typeof window.tahaSirahOpenTeacherStudio==="function"&&window.tahaSirahOpenTeacherStudio();
    if(opened){status.textContent="Programmateur ouvert. Choisissez l’un des 35 thèmes.";return;}
    status.textContent="Le programmateur n’est pas encore prêt dans cette boîte. Actualisez la page une fois, puis réessayez.";
   }catch(error){status.textContent="Ouverture impossible : "+(error?.message||"erreur inconnue");}
   finally{button.disabled=false;}
  });
  lesson.appendChild(card);
 }
 function start(){mount();const observer=new MutationObserver(mount);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["id","hidden","class"]});}
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();