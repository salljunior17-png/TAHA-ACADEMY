/* TAHA ACADEMY — notification shortcut panel. It links to existing secure notification workflows. */
(()=>{'use strict';
function install(){
 const top=document.querySelector('#dashboardPanel .dashboard-top');
 if(!top||top.querySelector('.taha-dashboard-notification'))return;
 const wrap=document.createElement('div');wrap.className='taha-notification-wrap';wrap.style.position='relative';
 const button=document.createElement('button');button.type='button';button.className='taha-dashboard-notification';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','tahaNotificationPanel');button.innerHTML='<span aria-hidden="true">🔔</span><span>Notifications</span><i class="taha-notification-dot" aria-label="Notifications à consulter"></i>';
 const panel=document.createElement('div');panel.className='taha-notification-panel';panel.id='tahaNotificationPanel';panel.hidden=true;panel.innerHTML='<h4>Centre de notifications</h4><p>Accédez aux outils déjà présents dans TAHA ACADEMY pour consulter les demandes et envoyer vos messages ou rappels.</p><div class="taha-notification-actions"><a href="#courseInquiryInbox" data-taha-notification-action>✉️ Messages et demandes reçus</a><a href="#courseAlerts" data-taha-notification-action>📣 Activer les rappels et notifications de cours</a><a href="#studentDirectory" data-taha-notification-action>👥 Ouvrir les boîtes des élèves</a></div>';
 button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));});
 panel.addEventListener('click',event=>{if(event.target.closest('[data-taha-notification-action]')){panel.hidden=true;button.setAttribute('aria-expanded','false');}});
 document.addEventListener('click',event=>{if(!wrap.contains(event.target)){panel.hidden=true;button.setAttribute('aria-expanded','false');}});
 document.addEventListener('keydown',event=>{if(event.key==='Escape'){panel.hidden=true;button.setAttribute('aria-expanded','false');}});
 const portraitSource=document.querySelector('#founderHomePhoto, #founderIntroPhoto');if(portraitSource){const portrait=document.createElement('img');portrait.className='taha-dashboard-founder-avatar';portrait.alt='El Hadji Malick Sall';portrait.src=portraitSource.currentSrc||portraitSource.src;portrait.style.cssText='width:44px;height:44px;object-fit:cover;border-radius:50%;border:2px solid #d8b76b;margin-left:auto;background:#eaf5ec';top.insertBefore(portrait,top.firstChild);const syncPortrait=()=>{if(portraitSource.currentSrc||portraitSource.src)portrait.src=portraitSource.currentSrc||portraitSource.src};new MutationObserver(syncPortrait).observe(portraitSource,{attributes:true,attributeFilter:['src']});}wrap.append(button,panel);top.appendChild(wrap);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});else install();
const observer=new MutationObserver(()=>install());
observer.observe(document.documentElement,{childList:true,subtree:true});
})();
