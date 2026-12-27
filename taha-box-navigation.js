(() => {
  'use strict';
  const pageIds = ['renseignements','fondateur','alphabet','cours','debutants','quran','vie-spirituelle','emploi-temps','grand-groupe','assistant-ia','espace-eleves'];
  const homeIds = ['accueil','tahaHomeBoxes'];
  const byId = id => document.getElementById(id);
  let activePage = 'home';
  function pageFor(node) {
    let el = node instanceof Element ? node : null;
    while (el && el !== document) {
      if (pageIds.includes(el.id)) return el.id;
      el = el.parentElement;
    }
    return null;
  }
  function showHome(updateHash = true) {
    activePage = 'home';
    pageIds.forEach(id => { const el=byId(id); if(el) el.hidden=true; });
    homeIds.forEach(id => { const el=byId(id); if(el) el.hidden=false; });
    document.querySelectorAll('.taha-section-back').forEach(el=>el.hidden=true);
    document.querySelector('.callout')?.setAttribute('hidden','');
    document.body.classList.add('taha-home-mode');
    document.body.classList.remove('taha-page-mode');
    if(updateHash && location.hash !== '#accueil') history.replaceState(null,'','#accueil');
    window.scrollTo({top:0,behavior:'smooth'});
  }
  function showPage(id, targetId = null, updateHash = true) {
    if(!pageIds.includes(id)) return showHome(updateHash);
    activePage=id;
    homeIds.forEach(key=>{const el=byId(key);if(el)el.hidden=true;});
    pageIds.forEach(key=>{const el=byId(key);if(el)el.hidden=key!==id;});
    document.querySelectorAll('.taha-section-back').forEach(el=>{el.hidden=el.dataset.forPage!==id;});
    document.querySelector('.callout')?.setAttribute('hidden','');
    document.body.classList.remove('taha-home-mode');
    document.body.classList.add('taha-page-mode');
    if(updateHash) history.replaceState(null,'','#'+(targetId||id));
    window.scrollTo({top:0,behavior:'smooth'});
    if(targetId && targetId!==id) requestAnimationFrame(()=>byId(targetId)?.scrollIntoView({behavior:'smooth',block:'start'}));
  }
  function openHash(hash) {
    if(!hash || hash==='#' || hash==='#accueil') return showHome();
    const id=decodeURIComponent(hash.slice(1));
    const target=byId(id);
    const page=target ? pageFor(target) : null;
    if(page) return showPage(page,id);
    if(pageIds.includes(id)) return showPage(id);
    if(id==='tahaHomeBoxes') return showHome();
  }
  function install() {
    // Keep browser hash navigation in sync with the selected TAHA page.
    window.addEventListener('hashchange', () => openHash(location.hash));
    pageIds.forEach(id=>{
      const section=byId(id); if(!section) return;
      if(id!=='espace-eleves' && !section.querySelector('.taha-section-back')){
        const back=document.createElement('button');
        back.type='button'; back.className='taha-section-back secondary-btn';
        back.dataset.forPage=id; back.innerHTML='← Retour aux boîtes de l’accueil';
        back.addEventListener('click',()=>showHome());
        section.insertBefore(back,section.firstChild);
      }
    });
    document.addEventListener('click',event=>{
      const link=event.target.closest('a[href^="#"]');
      if(!link) return;
      const hash=link.getAttribute('href');
      if(!hash) return;
      const id=decodeURIComponent(hash.slice(1));
      const target=byId(id);
      const page=target ? pageFor(target) : null;
      if(hash==='#' || id==='accueil' || id==='tahaHomeBoxes'){
        event.preventDefault(); showHome(); return;
      }
      if(page){
        event.preventDefault();
        showPage(page,id);
      } else if(pageIds.includes(id)){
        event.preventDefault(); showPage(id);
      }
    });
    document.querySelector('.brand[href="#"], .brand[href="#accueil"]')?.addEventListener('click',event=>{event.preventDefault();showHome();});
    if(location.hash && location.hash !== '#') openHash(location.hash); else showHome(false);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();
})();