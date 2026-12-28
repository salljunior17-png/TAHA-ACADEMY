(()=>{"use strict";
 if(window.__tahaSirahLessonsLibraryV1)return;
 window.__tahaSirahLessonsLibraryV1=true;
 const fallbackTitles=[
 "Qui est le Prophète Muhammad ﷺ ?","Sa naissance et sa lignée","Ses parents et leur décès","Ceux qui l’ont élevé et protégé","Ses nourrices","Ses activités avant la prophétie","Son mariage avec Khadījah","Le début de la révélation","Son caractère et ses qualités","Ses épouses, les Mères des croyants","Ses enfants","L’Hégire vers Médine","La bataille de Badr","La bataille de Uḥud","La bataille du Fossé (al-Khandaq)","Le pacte d’al-Ḥudaybiyyah","La conquête de La Mecque","La bataille de Ḥunayn","L’expédition de Tabūk","Les miracles du Prophète ﷺ","Ce qu’il a transmis à la communauté","Son décès ﷺ","Ses parents : ʿAbd Allāh et Āminah","Son allaitement : sa mère et Thuwaybah","Ḥalīmah as-Saʿdiyyah et les bénédictions de l’allaitement","L’ouverture de sa poitrine pendant l’enfance","Sa lignée et sa famille","Sa naissance pendant l’année de l’Éléphant","Son enfance et la protection de son grand-père et de son oncle","La véracité et la loyauté avant la prophétie","Son mariage avec Khadījah et son soutien","La révélation et les premiers versets","La prédication secrète puis publique","L’Hégire et la construction de la communauté à Médine","Le pèlerinage d’adieu et ses grandes recommandations"
 ];
 const normalize=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 function curriculum(){return Array.isArray(window.tahaSirahCurriculum)&&window.tahaSirahCurriculum.length===35?window.tahaSirahCurriculum:fallbackTitles.map(t=>[t,"Leçon de Sīrah du Prophète Muhammad ﷺ."]); }
 function mount(){
  const lesson=document.querySelector("#student-box-lessons");
  if(!lesson||lesson.querySelector("#tahaSirahLessonsLibraryV1"))return;
  const data=curriculum();
  const card=document.createElement("section");card.id="tahaSirahLessonsLibraryV1";
  card.style.cssText="display:block!important;visibility:visible!important;margin:18px 0;padding:16px;border:2px solid #c8d9c9;border-radius:16px;background:#f4faf5;color:#173d2c";
  const heading=document.createElement("div");
  heading.innerHTML="<span style='font-size:11px;font-weight:800;letter-spacing:.08em;color:#967c3d'>TAHA ACADEMY · PARCOURS SPÉCIAL</span><h3 style='margin:7px 0;font-family:Amiri,serif;font-size:24px'>السِّيرَةُ النَّبَوِيَّةُ ﷺ</h3><p style='margin:0 0 12px;line-height:1.6'>Les 35 thèmes préparés sur la vie du Prophète Muhammad ﷺ. Ouvrez un thème pour consulter son cours en arabe et en français.</p>";
  const open=document.createElement("button");open.type="button";open.textContent="📚 Ouvrir les 35 thèmes de Sīrah";open.style.cssText="width:100%;padding:14px;border:0;border-radius:10px;background:#176347;color:#fff;font-weight:800;font-size:16px";
  const list=document.createElement("div");list.id="tahaSirahLessonsLibraryListV1";list.hidden=true;list.style.cssText="display:none;gap:9px;margin-top:14px";
  const language=document.createElement("select");language.setAttribute("aria-label","Langue des leçons Sīrah");language.style.cssText="width:100%;padding:11px;border:1px solid #c8d9c9;border-radius:9px;background:white;margin-top:12px";language.innerHTML="<option value='fr'>Français</option><option value='ar'>العربية</option><option value='en'>English</option><option value='wo'>Wolof</option>";
  const fields={fr:1,ar:4,en:2,wo:3};
  data.forEach((item,i)=>{
   const details=document.createElement("details");details.style.cssText="background:#fff;border:1px solid #d9e6da;border-radius:11px;overflow:hidden";
   const summary=document.createElement("summary");summary.style.cssText="padding:12px;cursor:pointer;font-weight:800;line-height:1.5";summary.textContent=String(i+1).padStart(2,"0")+" · "+(fallbackTitles[i]||item[0]);
   const body=document.createElement("div");body.style.cssText="padding:12px;border-top:1px solid #e4eee5";
   const ar=document.createElement("p");ar.lang="ar";ar.dir="rtl";ar.style.cssText="font-family:Amiri,'Noto Naskh Arabic',serif;font-size:24px;line-height:2;text-align:right;margin:0 0 10px";ar.textContent=item[4]||"";
   const translation=document.createElement("p");translation.style.cssText="margin:0;line-height:1.8";
   const render=()=>{const v=language.value;translation.textContent=item[fields[v]]||item[1]||"";translation.lang=v;translation.dir=v==="ar"?"rtl":"ltr";translation.style.textAlign=v==="ar"?"right":"left";};language.addEventListener("change",render);render();
   body.append(ar,translation);details.append(summary,body);list.append(details);
  });
  open.addEventListener("click",()=>{const show=list.hidden;list.hidden=!show;list.style.display=show?"grid":"none";open.textContent=show?"📚 Fermer les thèmes de Sīrah":"📚 Ouvrir les 35 thèmes de Sīrah";if(show)list.scrollIntoView({behavior:"smooth",block:"nearest"});});
  card.append(heading,open,language,list);
  lesson.appendChild(card);
 }
 const start=()=>{mount();const observer=new MutationObserver(mount);observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["id","hidden","class"]});};
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
 window.addEventListener("taha-dashboard-ready",mount);
})();
