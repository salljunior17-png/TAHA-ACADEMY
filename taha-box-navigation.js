(() => {
  'use strict';
  if (window.__tahaBoxNavigationV7) return;
  window.__tahaBoxNavigationV6 = true;

  const pageIds = ['renseignements','fondateur','alphabet','cours','debutants','quran','vie-spirituelle','emploi-temps','grand-groupe','assistant-ia','espace-eleves','tahaMessenger'];
  const homeIds = ['accueil','tahaHomeBoxes'];
  const reminderBox = () => byId('courseAlerts');
  let boxesOpen = false;
  const boxesButton = () => byId('tahaOpenAllBoxes');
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
    const reminders = reminderBox(); if (reminders) reminders.hidden = false;
    pageIds.forEach(id => { const el = byId(id); if (el) el.hidden = true; });
    homeIds.forEach(id => { const el = byId(id); if (el) el.hidden = id === 'tahaHomeBoxes' ? !boxesOpen : false; });
    const openButton = boxesButton(); if (openButton) { openButton.setAttribute('aria-expanded', String(boxesOpen)); openButton.textContent = boxesOpen ? 'Masquer les espaces' : 'Ouvrir toutes les boîtes'; }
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
    const reminders = reminderBox(); if (reminders) reminders.hidden = true;
    boxesOpen = false;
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
    if (document.documentElement.dataset.tahaBoxNavigationInstalled === 'v7') return;
    document.documentElement.dataset.tahaBoxNavigationInstalled = 'v7';

    pageIds.forEach(id => {
      const section = byId(id);
      if (!section || id === 'espace-eleves' || id === 'tahaMessenger' || section.querySelector(':scope > .taha-section-back')) return;
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'taha-section-back secondary-btn';
      back.dataset.forPage = id;
      back.textContent = '← Retour aux boîtes de l’accueil';
      back.addEventListener('click', () => showHome('push'));
      section.insertBefore(back, section.firstChild);
    });

    // Navigation centralisée : chaque lien ou carte interne ouvre sa véritable boîte.
    // Capture phase so that nested card contents and other delegated handlers cannot swallow navigation.
    document.addEventListener('click', event => {
      const origin = event.target instanceof Element ? event.target : null;
      const trigger = origin?.closest('a[href^="#"], [data-taha-open], [data-taha-target]');
      if (!trigger) return;
      const rawTarget = trigger.getAttribute('data-taha-open') || trigger.getAttribute('data-taha-target') || trigger.getAttribute('href');
      if (!rawTarget) return;
      const id = rawTarget.startsWith('#') ? rawTarget.slice(1) : rawTarget;
      let decoded;
      try { decoded = decodeURIComponent(id); } catch (_) { decoded = id; }
      const target = byId(decoded);
      const page = target ? pageFor(target) : null;
      if (decoded === '' || decoded === 'accueil' || decoded === 'tahaHomeBoxes') {
        event.preventDefault();
        showHome('push');
      } else if (page) {
        event.preventDefault();
        showPage(page, decoded, 'push');
      } else if (pageIds.includes(decoded) && byId(decoded)) {
        event.preventDefault();
        showPage(decoded, null, 'push');
      }
    }, true);

    boxesButton()?.addEventListener('click', () => {
      boxesOpen = !boxesOpen;
      const grid = byId('tahaHomeBoxes'); if (grid) grid.hidden = !boxesOpen;
      const button = boxesButton(); if (button) { button.setAttribute('aria-expanded', String(boxesOpen)); button.textContent = boxesOpen ? 'Masquer les espaces' : 'Ouvrir toutes les boîtes'; }
      if (boxesOpen) grid?.scrollIntoView({behavior:'smooth',block:'start'});
    });

    byId('tahaMessengerBack')?.addEventListener('click', () => { boxesOpen = true; showHome('push'); });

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

})();