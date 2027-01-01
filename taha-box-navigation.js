(() => {
  'use strict';
  if (window.__tahaBoxNavigationV4) return;
  window.__tahaBoxNavigationV4 = true;

  const pageIds = ['renseignements','fondateur','alphabet','cours','debutants','quran','vie-spirituelle','emploi-temps','grand-groupe','assistant-ia','espace-eleves'];
  const homeIds = ['accueil','tahaHomeBoxes'];
  const byId = id => document.getElementById(id);
  let activePage = 'home';
  let navigating = false;

  function pageFor(node) {
    let el = node instanceof Element ? node : null;
    while (el && el !== document) {
      if (pageIds.includes(el.id)) return el.id;
      el = el.parentElement;
    }
    return null;
  }

  function setHash(hash, mode) {
    if (!mode || location.hash === hash) return;
    const url = location.pathname + location.search + hash;
    try {
      if (mode === 'push') history.pushState({tahaPage:true}, '', url);
      else history.replaceState({tahaPage:true}, '', url);
    } catch (error) {
      console.warn('TAHA navigation history unavailable:', error);
    }
  }

  function showHome(updateHistory = 'push') {
    activePage = 'home';
    pageIds.forEach(id => { const el = byId(id); if (el) el.hidden = true; });
    homeIds.forEach(id => { const el = byId(id); if (el) el.hidden = false; });
    document.querySelectorAll('.taha-section-back').forEach(el => { el.hidden = true; });
    document.querySelector('.callout')?.setAttribute('hidden', '');
    document.body.classList.add('taha-home-mode');
    document.body.classList.remove('taha-page-mode');
    setHash('#accueil', updateHistory);
    window.scrollTo({top:0, behavior:'smooth'});
  }

  function showPage(id, targetId = null, updateHistory = 'push') {
    if (!pageIds.includes(id) || !byId(id)) return showHome(updateHistory);
    activePage = id;
    homeIds.forEach(key => { const el = byId(key); if (el) el.hidden = true; });
    pageIds.forEach(key => { const el = byId(key); if (el) el.hidden = key !== id; });
    document.querySelectorAll('.taha-section-back').forEach(el => {
      el.hidden = el.dataset.forPage !== id;
    });
    document.querySelector('.callout')?.setAttribute('hidden', '');
    document.body.classList.remove('taha-home-mode');
    document.body.classList.add('taha-page-mode');
    setHash('#' + (targetId || id), updateHistory);
    window.scrollTo({top:0, behavior:'smooth'});
    if (targetId && targetId !== id) {
      requestAnimationFrame(() => byId(targetId)?.scrollIntoView({behavior:'smooth', block:'start'}));
    }
  }

  function openHash(hash, updateHistory = null) {
    if (!hash || hash === '#' || hash === '#accueil' || hash === '#tahaHomeBoxes') {
      showHome(updateHistory);
      return;
    }
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch (_) { id = hash.slice(1); }
    const target = byId(id);
    const page = target ? pageFor(target) : null;
    if (page) showPage(page, id, updateHistory);
    else if (pageIds.includes(id)) showPage(id, null, updateHistory);
  }

  function install() {
    if (document.documentElement.dataset.tahaBoxNavigationInstalled === 'v4') return;
    document.documentElement.dataset.tahaBoxNavigationInstalled = 'v4';

    pageIds.forEach(id => {
      const section = byId(id);
      if (!section || id === 'espace-eleves' || section.querySelector(':scope > .taha-section-back')) return;
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'taha-section-back secondary-btn';
      back.dataset.forPage = id;
      back.textContent = '← Retour aux boîtes de l’accueil';
      back.addEventListener('click', () => showHome('push'));
      section.insertBefore(back, section.firstChild);
    });

    document.addEventListener('click', event => {
      const origin = event.target instanceof Element ? event.target : null;
      const link = origin?.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      if (!hash) return;
      let id;
      try { id = decodeURIComponent(hash.slice(1)); } catch (_) { id = hash.slice(1); }
      const target = byId(id);
      const page = target ? pageFor(target) : null;
      if (hash === '#' || id === 'accueil' || id === 'tahaHomeBoxes') {
        event.preventDefault();
        showHome('push');
      } else if (page) {
        event.preventDefault();
        showPage(page, id, 'push');
      } else if (pageIds.includes(id) && byId(id)) {
        event.preventDefault();
        showPage(id, null, 'push');
      }
    });

    document.querySelector('.brand[href="#"], .brand[href="#accueil"]')?.addEventListener('click', event => {
      event.preventDefault();
      showHome('push');
    });

    window.addEventListener('popstate', () => {
      navigating = true;
      openHash(location.hash, null);
      navigating = false;
    });

    if (location.hash && location.hash !== '#') openHash(location.hash, null);
    else showHome(null);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, {once:true});
  else install();

  // Keep the exercise cards in their own independent box. The folder builder
  // initially places them inside subject details and then clears the exercise
  // section; move the existing live nodes back without recreating or deleting data.
  function restoreIndependentExerciseBox() {
    const root = byId('studentFolder');
    if (!root) return;
    const exerciseBox = root.querySelector('.student-box-exercises');
    if (!exerciseBox || exerciseBox.dataset.tahaExerciseBoxRestored === 'yes') return;
    const cards = [...root.querySelectorAll('[data-exercise-card]')];
    if (!cards.length) {
      exerciseBox.dataset.tahaExerciseBoxRestored = 'yes';
      return;
    }
    let list = exerciseBox.querySelector('.student-box-record-list');
    if (!list) {
      list = document.createElement('div');
      list.className = 'student-box-record-list';
      exerciseBox.appendChild(list);
    }
    cards.forEach(card => list.appendChild(card));
    root.querySelectorAll('.student-subject-exercise-folder').forEach(folder => {
      if (!folder.querySelector('[data-exercise-card]')) folder.remove();
    });
    const note = exerciseBox.querySelector('p');
    if (note) note.textContent = 'Tous vos exercices et évaluations sont réunis ici, indépendamment des boîtes Coran et Fiqh.';
    exerciseBox.dataset.tahaExerciseBoxRestored = 'yes';
  }

  function watchStudentFolder() {
    const root = byId('studentFolder');
    if (!root || root.dataset.tahaExerciseObserver === 'yes') return;
    root.dataset.tahaExerciseObserver = 'yes';
    const observer = new MutationObserver(() => {
      if (root.querySelector('.student-box-exercises')) restoreIndependentExerciseBox();
    });
    observer.observe(root, {childList:true, subtree:true});
    restoreIndependentExerciseBox();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', watchStudentFolder, {once:true});
  } else {
    watchStudentFolder();
  }

})();