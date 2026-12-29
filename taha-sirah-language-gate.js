/* TAHA SĪRAH — require a language choice before opening any lesson text. */
(()=>{'use strict';
 const gate=(select,content,items)=>{
  if(!select||select.dataset.languageGate==='1')return;
  select.dataset.languageGate='1';
  const first=document.createElement('option');first.value='';first.textContent='🌍 Choisissez la langue avant de lire la leçon';first.disabled=true;first.selected=true;select.insertBefore(first,select.firstChild);select.value='';
  const apply=()=>{
   const chosen=!!select.value;
   if(content){content.hidden=!chosen;content.style.display=chosen?'':'none';}
   if(items)items.forEach(el=>{el.style.opacity=chosen?'1':'.72';});
  };
  select.addEventListener('change',apply);apply();
 };
 function install(){
  const root=document.querySelector('#tahaSirahSpecialLessonBox');
  if(root){
   const select=root.querySelector('.sirah-box-language');
   if(select&&!select.dataset.languageGate){
    gate(select,null,[...root.querySelectorAll('.sirah-box-topics details')]);
    root.querySelectorAll('.sirah-box-topics details').forEach(d=>{
     d.open=false;
     const summary=d.querySelector('summary');
     summary?.addEventListener('click',e=>{if(!select.value){e.preventDefault();select.focus();let msg=root.querySelector('.sirah-language-required');if(!msg){msg=document.createElement('p');msg.className='sirah-language-required';msg.setAttribute('role','status');msg.style.cssText='padding:10px;border-radius:9px;background:#fff6df;color:#604b1c;font-weight:700';select.insertAdjacentElement('afterend',msg);}msg.textContent='Choisissez d’abord Français, العربية, English ou Wolof. La leçon s’ouvrira ensuite dans la langue choisie.';}});
    });
   }
  }
  document.querySelectorAll('.sirah-teacher-studio .st-language').forEach(select=>{
   if(select.dataset.languageGate==='1')return;
   const page=select.closest('.sirah-teacher-studio')?.querySelector('.st-page');
   const controls=select.closest('.sirah-teacher-studio')?.querySelector('.st-controls');
   gate(select,null,[]);
   const update=()=>{const chosen=!!select.value;if(page){page.hidden=!chosen;page.style.display=chosen?'':'none';}if(controls){controls.hidden=!chosen;controls.style.display=chosen?'':'none';}};
   select.addEventListener('change',update);update();
  });
 }
 const start=()=>{install();new MutationObserver(install).observe(document.body,{childList:true,subtree:true});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
