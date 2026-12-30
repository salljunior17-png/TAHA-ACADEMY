/* TAHA ACADEMY — dashboard refresh, resilient mount for delayed private dashboard. */
(()=>{'use strict';
 const visible=el=>!!el&&!el.hidden&&getComputedStyle(el).display!=='none'&&getComputedStyle(el).visibility!=='hidden';
 function ensureSidebar(panel){
  if(panel.querySelector(':scope > .taha-dashboard-sidebar'))return;
  const nav=document.createElement('aside');nav.className='taha-dashboard-sidebar';nav.setAttribute('aria-label','Navigation du tableau de bord');
  nav.innerHTML='<a class="taha-sidebar-brand" href="#dashboardOverview"><span class="taha-sidebar-logo">ط</span><span><b>TAHA</b><strong>ACADEMY</strong><small>Apprendre · Partager · Réussir</small></span></a><nav aria-label="Accès rapides"><a href="#dashboardOverview">⌂ Accueil</a><a href="#studentDirectory">♙ Élèves</a><a href="#courseInquiryInbox">✉ Messages</a><a href="#courseAlerts">🔔 Alertes et rappels</a><a href="#tahaCallModule">▣ Cours / Appels</a><a href="#tahaMessenger" data-taha-messenger-home="chats">● TAHA Messenger</a><a href="#tahaBooksLibrary">◧ Bibliothèque</a></nav>';
  const top=panel.querySelector('.dashboard-top');if(top)top.insertAdjacentElement('afterend',nav);else panel.prepend(nav);
 }
 function ensure(){
  const panel=document.querySelector('#dashboardPanel'),top=panel?.querySelector('.dashboard-top');
  if(!panel||!top)return;
  ensureSidebar(panel);
  if(top.querySelector('.taha-dashboard-notification'))return;
  const wrap=document.createElement('div');wrap.className='taha-notification-wrap';wrap.style.cssText='position:relative;display:inline-flex;align-items:center;margin-left:auto';
  const button=document.createElement('button');button.type='button';button.className='taha-dashboard-notification';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','tahaNotificationPanel');button.innerHTML='<span aria-hidden="true">🔔</span><span>Notifications</span><i class="taha-notification-dot" aria-label="Ouvrir le centre de notifications"></i>';
  const panelBox=document.createElement('div');panelBox.className='taha-notification-panel';panelBox.id='tahaNotificationPanel';panelBox.hidden=true;
  panelBox.innerHTML='<h4>Centre de notifications</h4><p>Accédez aux espaces existants pour consulter les messages et gérer les rappels.</p><div class="taha-notification-actions"><a href="#courseInquiryInbox">✉️ Messages et demandes reçus</a><a href="#courseAlerts">📣 Rappels et notifications de cours</a><a href="#studentDirectory">👥 Dossiers des élèves</a><a href="#tahaCallModule">📹 Cours et appels TAHA</a></div>';
  button.addEventListener('click',()=>{panelBox.hidden=!panelBox.hidden;button.setAttribute('aria-expanded',String(!panelBox.hidden));});
  panelBox.addEventListener('click',e=>{if(e.target.closest('a')){panelBox.hidden=true;button.setAttribute('aria-expanded','false');}});
  document.addEventListener('click',e=>{if(!wrap.contains(e.target)){panelBox.hidden=true;button.setAttribute('aria-expanded','false');}});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){panelBox.hidden=true;button.setAttribute('aria-expanded','false');}});
  wrap.append(button,panelBox);top.append(wrap);
  const source=document.querySelector('#founderHomePhoto, #founderIntroPhoto');
  if(source&&!top.querySelector('.taha-dashboard-founder-avatar')){
   const img=document.createElement('img');img.className='taha-dashboard-founder-avatar';img.alt='Portrait du fondateur';img.style.cssText='width:42px;height:42px;object-fit:cover;border-radius:50%;border:2px solid #d8b76b;background:#eaf5ec';
   const sync=()=>{const src=source.currentSrc||source.src;if(src)img.src=src;};sync();new MutationObserver(sync).observe(source,{attributes:true,attributeFilter:['src']});top.insertBefore(img,top.firstChild);
  }
 }
 const start=()=>{ensure();const observer=new MutationObserver(ensure);observer.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','class','style']});};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
