(()=> {
const URL='https://wtxuzsycptlhzezfdulr.supabase.co',KEY='sb_publishable__H6smlWB3TYFqg1pAAxUMg_zUmTOYY0';
const $=id=>document.getElementById(id);
let client=null,user=null,activeId=null,activeContact=null,channel=null,statusChannel=null,forumChannel=null,contacts=[],savedContacts=[],recentChatsCache=[],initialized=false,startPromise=null,recorder=null,recordStream=null,handlersBound=false,myRole='student',forumReplyTo=null,forumReplyName='',forumRecorder=null,forumRecordStream=null;
let messageNoticeChannel=null,presenceChannel=null,presenceDirectory=[],previousOnlineIds=new Set(),presenceNoticeTimer=null,contactProfiles={};
function presenceNotice(message){
 let el=document.getElementById('tahaMessengerPresenceNotice');
 if(!el){el=document.createElement('div');el.id='tahaMessengerPresenceNotice';el.className='taha-presence-notice';el.setAttribute('role','status');document.querySelector('#tahaMessenger .taha-messenger-sidebar')?.prepend(el);}
 el.textContent=message;el.hidden=false;clearTimeout(presenceNoticeTimer);presenceNoticeTimer=setTimeout(()=>{el.hidden=true},6500);
}
async function sendMessengerIncomingNotification(sender,preview,id){
 try{
  const options={body:preview,tag:'taha-messenger-incoming-'+id,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',data:{url:'/#tahaMessenger'}};
  if('serviceWorker'in navigator){const reg=await navigator.serviceWorker.ready;if(reg?.showNotification){await reg.showNotification('💬 '+sender+' · TAHA Messenger',options);return;}}
  new Notification('💬 '+sender+' · TAHA Messenger',options);
 }catch(error){console.warn('Notification locale Messenger indisponible:',error);}
}
async function sendPresenceSystemNotification(message,tag){
 try{
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  const options={body:message,tag:'taha-presence-'+tag,renotify:false,icon:'/icons/taha-icon.svg',badge:'/icons/taha-icon.svg',data:{url:'/#tahaMessenger'}};
  if('serviceWorker' in navigator){const reg=await navigator.serviceWorker.ready;if(reg?.showNotification){await reg.showNotification('TAHA ACADEMY · Présence en direct',options);return;}}
  const n=new Notification('TAHA ACADEMY · Présence en direct',options);
  n.onclick=()=>{window.focus();location.href=options.data.url;n.close();};
 }catch(error){console.warn('Notification de présence TAHA indisponible:',error);}
}
async function loadPresenceDirectory(){
 const {data,error}=await client.rpc('taha_messenger_presence_directory');
 if(error){console.warn('Présence TAHA indisponible:',error);return}
 presenceDirectory=data||[];renderPresenceDirectory();
}
function renderPresenceDirectory(){
 const el=document.getElementById('tahaMessengerPresenceList');if(!el)return;
 const online=presenceDirectory.filter(p=>window.tahaOnlineUserIds.has(String(p.user_id)));
 const offline=presenceDirectory.filter(p=>!window.tahaOnlineUserIds.has(String(p.user_id)));
 const item=p=>{const active=window.tahaOnlineUserIds.has(String(p.user_id));return '<button type="button" class="taha-presence-person '+(active?'is-active':'is-away')+'" data-tm-presence-contact="'+esc(p.user_id)+'" aria-label="Écrire à '+esc(p.display_name)+'">'+contactAvatar(p.user_id,p.display_name)+'<span><b>'+esc(p.display_name)+'</b><small>'+esc(messengerRoleLabel(p.role))+' · Appuyer pour écrire</small></span><strong class="taha-presence-state '+(active?'online':'offline')+'"><i aria-hidden="true"></i>'+(active?'EN LIGNE':'HORS LIGNE')+'</strong></button>'};
 el.setAttribute('aria-live','polite');el.innerHTML='<div class="taha-presence-summary"><b>🟢 '+online.length+' membre(s) actuellement en ligne</b><span> · '+offline.length+' hors ligne</span></div>'+(online.length?online.map(item).join(''):'<small class="taha-presence-empty">Personne d’autre n’est connecté pour le moment.</small>')+(offline.length?'<details class="taha-presence-offline"><summary>Voir les personnes hors ligne ('+offline.length+')</summary>'+offline.map(item).join('')+'</details>':'');
 el.querySelectorAll('[data-tm-presence-contact]').forEach(button=>button.addEventListener('click',async()=>{const id=button.dataset.tmPresenceContact;const person=presenceDirectory.find(p=>String(p.user_id)===String(id));if(!person)return;button.disabled=true;try{await openContact(id,person.display_name,button,person);}catch(error){say('Ouverture impossible : '+(error.message||'réessayez.'));}finally{button.disabled=false;}}));
}
window.tahaOnlineUserIds=window.tahaOnlineUserIds instanceof Set?window.tahaOnlineUserIds:new Set();
window.tahaMessengerSetContext=function(ctx){
 if(!ctx?.user||!ctx?.client)return false;
 window.tahaCallContext=ctx;client=ctx.client;user=ctx.user;myRole=ctx.profile?.role||'student';Promise.resolve().then(()=>start()).catch(error=>console.warn('Présence TAHA Messenger:',error));return true;
};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const messengerRoleLabel=role=>({admin:'Administration',director:'Direction',teacher:'Professeur',student:'Élève'}[String(role||'').toLowerCase()]||'Membre TAHA');
const say=s=>{if($('tahaMessengerFeedback'))$('tahaMessengerFeedback').textContent=s};
function setChatEnabled(on){['tahaMessengerText','tahaMessengerSendButton','tahaMessengerFile','tahaMessengerRecord','tahaMessengerAudio','tahaMessengerVideo'].forEach(id=>{if($(id))$(id).disabled=!on})}
function attachmentMarkup(row,url){
 if(!row.attachment_path)return '';
 const mime=String(row.attachment_mime||'');const name=esc(row.attachment_name||'Pièce jointe');
 if(!url)return '<div class="taha-message-media-loading" role="status">Préparation du média…</div>';
 if(mime.startsWith('image/'))return '<a class="taha-message-attachment" href="'+url+'" target="_blank" rel="noopener"><img src="'+url+'" alt="'+name+'" loading="lazy"></a>';
 if(mime.startsWith('video/'))return '<video class="taha-message-video" controls playsinline webkit-playsinline preload="auto" src="'+url+'" aria-label="'+name+'"></video>';
 if(mime.startsWith('audio/'))return '<audio class="taha-message-audio" controls preload="auto" src="'+url+'"></audio>';
 return '<a class="taha-message-file" href="'+url+'" target="_blank" rel="noopener">📎 '+name+'</a>';
}
function renderMessage(row){
 const mine=row.sender_id===user.id;
 const receipt=mine?(row.read_at?' · Lu':' · Envoyé'):'';
 return '<article class="taha-messenger-bubble '+(mine?'mine':'')+'">'+(row.body?'<div>'+esc(row.body)+'</div>':'')+(row.attachment_path?'<div data-taha-media-for="'+esc(row.id)+'">'+attachmentMarkup(row,'')+'</div>':'')+'<time>'+new Date(row.created_at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})+esc(receipt)+'</time>'+(mine?'<div class="taha-message-actions">'+(row.body&&row.body!=='Message vocal'?'<button type="button" data-message-edit="'+esc(row.id)+'">Modifier</button>':'')+(row.attachment_path?'<button type="button" data-message-replace="'+esc(row.id)+'">Remplacer le média</button>':'')+'<button type="button" data-message-delete="'+esc(row.id)+'">Supprimer</button></div>':'')+'</article>';
}
async function hydrateMessageMedia(rows,box){
 await Promise.all((rows||[]).filter(row=>row.attachment_path).map(async row=>{
  const target=box.querySelector('[data-taha-media-for="'+CSS.escape(String(row.id))+'"]');if(!target)return;
  const {data,error}=await client.storage.from('taha-messenger-media').createSignedUrl(row.attachment_path,3600);
  if(error||!data?.signedUrl){target.innerHTML='<p class="taha-message-media-loading">Média temporairement indisponible. Réessayez en actualisant la conversation.</p>';return}
  target.innerHTML=attachmentMarkup(row,data.signedUrl);
  const media=target.querySelector('video,audio');
  if(media){media.addEventListener('error',()=>{const msg=document.createElement('small');msg.className='taha-message-media-loading';msg.textContent='Lecture impossible. Vérifiez le format ou réessayez.';target.appendChild(msg)},{once:true});}
 }));
}
async function loadMessages(){
 if(!activeId)return;const box=$('tahaMessengerMessages');if(!box)return;
 const {data,error}=await client.from('taha_messenger_messages').select('id,sender_id,body,created_at,read_at,attachment_path,attachment_name,attachment_mime,attachment_size').eq('conversation_id',activeId).order('created_at').limit(150);
 if(error){say('Lecture impossible : '+error.message);return}
 const rendered=(data||[]).map(renderMessage);
 box.innerHTML=rendered.join('')||'<p class="taha-messenger-empty">Début de votre conversation. Envoyez le premier message.</p>';
 // Afficher les messages texte immédiatement; charger les URL des médias en arrière-plan.
 void hydrateMessageMedia(data||[],box);
 box.querySelectorAll('[data-message-edit]').forEach(b=>b.addEventListener('click',async()=>{const row=(data||[]).find(x=>x.id===b.dataset.messageEdit);if(!row)return;const next=window.prompt('Modifier votre message :',row.body||'');if(next===null)return;const body=next.trim();if(!body){say('Un message ne peut pas être vide.');return}const {error}=await client.from('taha_messenger_messages').update({body}).eq('id',row.id).eq('sender_id',user.id);if(error){say('Modification impossible : '+error.message);return}say('Message modifié.');await loadMessages()}));
 box.querySelectorAll('[data-message-replace]').forEach(b=>b.addEventListener('click',()=>{const row=(data||[]).find(x=>x.id===b.dataset.messageReplace);if(!row)return;const picker=document.createElement('input');picker.type='file';picker.accept='image/*,video/*,audio/*,.pdf';picker.onchange=async()=>{const file=picker.files?.[0];if(!file)return;if(file.size>25*1024*1024){say('Fichier trop volumineux : maximum 25 Mo.');return}const name=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-100)||'media';const path=activeId+'/'+user.id+'/'+crypto.randomUUID()+'-'+name;say('Remplacement du média…');const upload=await client.storage.from('taha-messenger-media').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(upload.error){say('Remplacement impossible : '+upload.error.message);return}const {error}=await client.from('taha_messenger_messages').update({body:file.type.startsWith('audio/')?'Message vocal':file.name,attachment_path:path,attachment_name:file.name,attachment_mime:file.type||'application/octet-stream',attachment_size:file.size}).eq('id',row.id).eq('sender_id',user.id);if(error){await client.storage.from('taha-messenger-media').remove([path]);say('Remplacement impossible : '+error.message);return}if(row.attachment_path)await client.storage.from('taha-messenger-media').remove([row.attachment_path]);say('Média remplacé.');await loadMessages()};picker.click()}));
 box.querySelectorAll('[data-message-delete]').forEach(b=>b.addEventListener('click',async()=>{if(!window.confirm('Supprimer définitivement ce message pour les deux participants ?'))return;const row=(data||[]).find(x=>x.id===b.dataset.messageDelete);const {error}=await client.from('taha_messenger_messages').delete().eq('id',b.dataset.messageDelete).eq('sender_id',user.id);if(error){say('Suppression impossible : '+error.message);return}if(row?.attachment_path)await client.storage.from('taha-messenger-media').remove([row.attachment_path]);say('Message supprimé.');await loadMessages()}));
 box.scrollTop=box.scrollHeight;await client.rpc('taha_messenger_mark_read',{p_conversation_id:activeId});
}
async function openContact(id,name,button,contact){
 if(!id||!client){say('Session TAHA indisponible. Reconnectez-vous puis réessayez.');return}
 let conversationId=contact?.conversation_id||null;
 if(!conversationId){
  const {data,error}=await client.rpc('taha_messenger_open_direct',{other_user:id});
  if(error){say('Ouverture impossible : '+error.message);return}
  conversationId=typeof data==='string'?data:Array.isArray(data)?(data[0]?.taha_messenger_open_direct||data[0]?.conversation_id||data[0]?.id):data?.taha_messenger_open_direct||data?.conversation_id||data?.id;
 }
 if(!conversationId){say('La conversation n’a pas pu être créée. Actualisez la liste puis réessayez.');return}
 activeId=conversationId;activeContact=contact||contacts.find(c=>String(c.user_id)===String(id))||null;
 ['tahaMessengerArchiveCurrent','tahaMessengerHideCurrent','tahaMessengerBlockCurrent'].forEach(x=>{if($(x))$(x).disabled=false;});
 // Ouvrir le panneau de discussion, notamment sur mobile.
 $('tahaMessenger')?.classList.add('taha-chat-open');
 $('tahaMessengerChatName').textContent=name;$('tahaMessengerChatPresence').textContent='Conversation privée sécurisée · messages et médias';
  const chatHead=document.querySelector('#tahaMessenger .taha-messenger-chat-head');if(chatHead&&!chatHead.querySelector('.taha-messenger-chat-back')){const back=document.createElement('button');back.type='button';back.className='taha-messenger-chat-back';back.textContent='‹';back.setAttribute('aria-label','Retour aux contacts');back.addEventListener('click',()=>document.getElementById('tahaMessenger')?.classList.remove('taha-chat-open'));chatHead.prepend(back);}
 setChatEnabled(true);document.querySelectorAll('.taha-messenger-contact').forEach(x=>x.classList.remove('active'));button?.classList.add('active');
 if(channel)await client.removeChannel(channel);await loadMessages();
 channel=client.channel('taha-messenger-'+activeId).on('postgres_changes',{event:'*',schema:'public',table:'taha_messenger_messages',filter:'conversation_id=eq.'+activeId},loadMessages).subscribe();
 say('Conversation ouverte. Messages et médias sont synchronisés en direct.');
 $('tahaMessengerText')?.focus({preventScroll:true});
}
async function loadContactProfiles(){
 const ids=[...new Set((contacts||[]).map(c=>String(c.user_id)).filter(Boolean))];
 if(!ids.length){contactProfiles={};return}
 const {data,error}=await client.from('taha_messenger_profiles').select('user_id,display_name,about,avatar_path').in('user_id',ids);
 if(error){console.warn('Photos de profil TAHA Messenger indisponibles:',error);return}
 const next={};
 await Promise.all((data||[]).map(async p=>{let avatarUrl='';if(p.avatar_path){const signed=await client.storage.from('taha-messenger-media').createSignedUrl(p.avatar_path,3600);avatarUrl=signed.data?.signedUrl||'';}next[String(p.user_id)]={...p,avatarUrl};}));
 contactProfiles=next;
}
function contactAvatar(id,name){
 const p=contactProfiles[String(id)],letter=esc((p?.display_name||name||'T').slice(0,1).toUpperCase());
 return '<span class="taha-messenger-avatar">'+(p?.avatarUrl?'<img src="'+esc(p.avatarUrl)+'" alt="Photo de profil de '+esc(p.display_name||name)+'">':letter)+'</span>';
}
async function applyMessengerWallpaper(path){
 const panel=$('tahaMessenger');if(!panel)return;
 if(!path){panel.style.removeProperty('--taha-messenger-wallpaper');return}
 const {data,error}=await client.storage.from('taha-messenger-media').createSignedUrl(path,3600);
 if(error||!data?.signedUrl){console.warn('Arrière-plan TAHA Messenger indisponible:',error);return}
 panel.style.setProperty('--taha-messenger-wallpaper','url("'+data.signedUrl.replace(/["\\]/g,'')+'")');
}
async function loadDirectory(){
 // La liste des contacts doit rester disponible même si le chargement de l'historique échoue.
 const directory=await client.rpc('taha_messenger_directory');
 if(directory.error){const target=$('tahaMessengerContacts');if(target)target.innerHTML='<p>Contacts indisponibles : '+esc(directory.error.message)+'</p>';throw directory.error}
 contacts=directory.data||[];
 await loadContactProfiles();
 contacts=contacts.map(c=>({...c,display_name:(contactProfiles[String(c.user_id)]?.display_name||c.display_name||'Membre TAHA')}));
 const chats=await client.rpc('taha_messenger_my_chats');
 if(chats.error){recentChatsCache=[];say('Contacts chargés. Historique temporairement indisponible : '+chats.error.message);}
 else {const uniqueChats=new Map();for(const c of (chats.data||[])){const id=String(c.peer_id);const prior=uniqueChats.get(id);if(!prior||new Date(c.last_at||0).getTime()>new Date(prior.last_at||0).getTime())uniqueChats.set(id,c);}recentChatsCache=[...uniqueChats.values()].map(c=>({...c,display_name:(contactProfiles[String(c.peer_id)]?.display_name||c.display_name||'Membre TAHA')}));}
 await renderContacts();
}
function nameFromButton(button){return button?.querySelector('b')?.textContent?.trim()||'Contact TAHA'}
async function renderContacts(){
 const q=$('tahaMessengerSearch').value.trim().toLowerCase();
 const list=contacts.filter(c=>(c.display_name+' '+messengerRoleLabel(c.role)).toLowerCase().includes(q));
 const recent=[...new Map((recentChatsCache||[]).filter(c=>(c.display_name+' '+messengerRoleLabel(c.peer_role)).toLowerCase().includes(q)).map(c=>[String(c.peer_id),c])).values()];
 const recentHtml=recent.map(c=>{const online=window.tahaOnlineUserIds?.has?.(String(c.peer_id));return '<button class="taha-messenger-contact" type="button" data-id="'+esc(c.peer_id)+'">'+contactAvatar(c.peer_id,c.display_name)+'<span><b>'+esc(c.display_name)+(online?'<i class="taha-online-dot" role="img" aria-label="En ligne" title="En ligne"></i>':'')+'</b><small>'+esc(c.last_message||'Discussion')+'</small>'+(online?'<small class="taha-contact-online">● EN LIGNE MAINTENANT</small>':'')+'</span>'+(Number(c.unread_count)>0?'<em>'+Number(c.unread_count)+'</em>':'')+'</button>'}).join('');
 const adminContacts=contacts.filter(c=>['admin','director'].includes(String(c.role||'').toLowerCase()));
 const adminContact=adminContacts[0]||presenceDirectory.find(c=>['admin','director'].includes(String(c.role||'').toLowerCase()))||{user_id:'6b42c1f9-6589-4039-8b58-33dc5ab2082a',display_name:'El Hadji Malick Sall',role:'admin'};
 const adminOnline=adminContact&&window.tahaOnlineUserIds?.has?.(String(adminContact.user_id));
 const adminChat=adminContact?recentChatsCache.find(c=>String(c.peer_id)===String(adminContact.user_id)):null;
 const adminAction=adminContact&&!['admin','director'].includes(String(myRole||'').toLowerCase())?'<button type="button" class="taha-messenger-admin-contact taha-messenger-contact" data-tm-admin-contact="'+esc(adminContact.user_id)+'" data-tm-admin-conversation="'+esc(adminChat?.conversation_id||'')+'">'+contactAvatar(adminContact.user_id,adminContact.display_name)+'<span><b>'+esc(adminContact.display_name)+'</b><small>Fondateur / administrateur · '+(adminOnline?'🟢 EN LIGNE':'⚪ HORS LIGNE')+'</small>'+(adminChat?'<small>'+esc(adminChat.last_message||'Discussion')+'</small>':'<small>Ouvrir votre discussion avec l’administration</small>')+'</span><strong>✉️ '+(adminChat?'Voir les messages':'Discuter')+'</strong></button>':'';
 const newHtml=list.filter(c=>!recent.some(r=>String(r.peer_id)===String(c.user_id))).map(c=>{const online=window.tahaOnlineUserIds?.has?.(String(c.user_id));const role=String(c.role||'').toLowerCase();const roleLabel=role==='student'?'Élève inscrit à TAHA ACADEMY':role==='teacher'?'Professeur TAHA':(['admin','director'].includes(role)?'Fondateur / administration TAHA':'Membre TAHA');return '<button class="taha-messenger-contact" type="button" data-id="'+esc(c.user_id)+'">'+contactAvatar(c.user_id,c.display_name)+'<span><b>'+esc(c.display_name)+(online?'<i class="taha-online-dot" role="img" aria-label="En ligne" title="En ligne"></i>':'')+'</b><small>'+esc(roleLabel)+'</small>'+(online?'<small class="taha-contact-online">● EN LIGNE</small>':'<small class="taha-contact-offline">HORS LIGNE</small>')+'</span></button>'}).join('');
 const adminStudentList=['admin','director'].includes(String(myRole||'').toLowerCase())?list.filter(c=>String(c.role||'').toLowerCase()==='student').map(c=>'<button class="taha-messenger-contact" type="button" data-id="'+esc(c.user_id)+'">'+contactAvatar(c.user_id,c.display_name)+'<span><b>'+esc(c.display_name)+'</b><small>Discussion individuelle · élève TAHA</small></span><strong>✉️ Ouvrir</strong></button>').join(''):'';
 $('tahaMessengerContacts').innerHTML=((recentHtml||adminAction)?'<h5>Mes discussions</h5>'+recentHtml+adminAction:'')+(adminStudentList?'<h5>Discussions avec les élèves</h5>'+adminStudentList:'')+(newHtml?'<h5>Autres contacts TAHA</h5>'+newHtml:'')||'<p>Aucun contact disponible.</p>';
 $('tahaMessengerContacts').querySelector('[data-tm-admin-contact]')?.addEventListener('click',async buttonEvent=>{const button=buttonEvent.currentTarget;button.disabled=true;try{await openContact(adminContact.user_id,adminContact.display_name,button,{...adminContact,conversation_id:button.dataset.tmAdminConversation||null});$('tahaMessengerPanel')?.scrollIntoView({behavior:'smooth',block:'start'});}catch(error){say('Ouverture impossible : '+(error.message||'réessayez.'));}finally{button.disabled=false;}});
 document.querySelectorAll('.taha-messenger-contact').forEach(b=>b.addEventListener('click',async()=>{const c=contacts.find(x=>String(x.user_id)===String(b.dataset.id))||recentChatsCache.find(x=>String(x.peer_id)===String(b.dataset.id));const id=c?.user_id||c?.peer_id||b.dataset.id;const name=c?.display_name||nameFromButton(b);if(!id)return;b.disabled=true;try{await openContact(id,name,b,c||{user_id:id,display_name:name,role:'student'});}catch(e){say('Ouverture impossible : '+(e.message||'réessayez.'));}finally{b.disabled=false;}}));
}
async function loadStatuses(){
 const {data,error}=await client.from('taha_messenger_statuses').select('id,user_id,body,created_at,expires_at,attachment_path,attachment_mime,attachment_name').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(60);
 const el=$('tahaMessengerStatusList');if(!el)return;if(error){el.textContent='Statuts indisponibles : '+error.message;return}
 const cards=await Promise.all((data||[]).map(async s=>{
  const mine=String(s.user_id)===String(user.id);
  let viewers=[],viewError=null;
  if(mine){const result=await client.rpc('taha_messenger_status_viewers',{p_status_id:s.id});viewers=result.data||[];viewError=result.error;}
  else {const result=await client.rpc('taha_messenger_record_status_view',{p_status_id:s.id});if(result.error)console.warn('Vue du statut non enregistrée:',result.error);}
  let media='';
  if(s.attachment_path){const signed=await client.storage.from('taha-messenger-media').createSignedUrl(s.attachment_path,3600);const url=signed.data?.signedUrl||'';if(url&&String(s.attachment_mime||'').startsWith('image/'))media='<img class="taha-status-media" src="'+url+'" alt="Statut de '+esc(s.attachment_name||'membre TAHA')+'">';else if(url&&String(s.attachment_mime||'').startsWith('video/'))media='<video class="taha-status-media" controls playsinline src="'+url+'"></video>';else if(url&&String(s.attachment_mime||'').startsWith('audio/'))media='<audio class="taha-message-audio" controls src="'+url+'"></audio>'}
  const viewerPanel=mine?'<details class="taha-status-viewers"><summary>👁️ '+viewers.length+' vue(s) · Voir qui a regardé</summary>'+(viewError?'<small>Liste des vues indisponible : '+esc(viewError.message)+'</small>':viewers.length?'<ul>'+viewers.map(v=>'<li><span>'+esc(v.display_name)+'</span><time>'+new Date(v.viewed_at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})+'</time></li>').join('')+'</ul>':'<small>Personne n’a encore vu ce statut.</small>')+'</details>':'<small class="taha-status-viewed">✓ Votre vue est enregistrée</small>';
  return '<article class="taha-messenger-bubble taha-status-card"><b>'+esc(contacts.find(c=>String(c.user_id)===String(s.user_id))?.display_name||'Membre TAHA')+'</b>'+(s.body?'<p>'+esc(s.body)+'</p>':'')+media+'<time>Publié le '+new Date(s.created_at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})+' · expire après 24 heures</time>'+viewerPanel+(mine?'<div class="taha-message-actions"><button type="button" data-status-edit="'+esc(s.id)+'">Modifier</button><button type="button" data-status-delete="'+esc(s.id)+'">Supprimer</button></div>':'')+'</article>';
 }));
 el.innerHTML=cards.join('')||'<p>Aucun statut récent.</p>';
 el.querySelectorAll('[data-status-edit]').forEach(b=>b.addEventListener('click',async()=>{const item=(data||[]).find(x=>x.id===b.dataset.statusEdit);if(!item)return;const next=window.prompt('Modifier le texte de votre statut :',item.body||'');if(next===null)return;const body=next.trim();if(!body){say('Le statut doit contenir un texte.');return}const {error}=await client.from('taha_messenger_statuses').update({body}).eq('id',item.id).eq('user_id',user.id);if(error){say('Modification impossible : '+error.message);return}say('Statut modifié.');await loadStatuses()}));
 el.querySelectorAll('[data-status-delete]').forEach(b=>b.addEventListener('click',async()=>{if(!window.confirm('Supprimer votre statut ?'))return;const item=(data||[]).find(x=>x.id===b.dataset.statusDelete);const {error}=await client.from('taha_messenger_statuses').delete().eq('id',b.dataset.statusDelete).eq('user_id',user.id);if(error){say('Suppression impossible : '+error.message);return}if(item?.attachment_path)await client.storage.from('taha-messenger-media').remove([item.attachment_path]);say('Statut supprimé.');await loadStatuses()}));
}

let blockedMessengerIds=new Set();
async function loadMessengerPreferences(){
 const {data,error}=await client.from('taha_messenger_preferences').select('theme,app_icon').eq('user_id',user.id).maybeSingle();
 if(error){console.warn('Préférences Messenger:',error);return}
 const theme=data?.theme||'light',icon=data?.app_icon||'💬';
 $('tahaMessenger').dataset.theme=theme;$('tahaMessengerTheme').value=theme;$('tahaMessengerIcon').value=icon;$('tahaMessengerAppIcon').textContent=icon;const homeIcon=document.querySelector('[data-taha-messenger-home] .taha-home-box-icon');if(homeIcon)homeIcon.textContent=icon;
}
async function saveMessengerPreferences(){
 const theme=$('tahaMessengerTheme').value,app_icon=$('tahaMessengerIcon').value;
 const {error}=await client.from('taha_messenger_preferences').upsert({user_id:user.id,theme,app_icon,updated_at:new Date().toISOString()},{onConflict:'user_id'});
 if(error){say('Enregistrement des préférences impossible : '+error.message);return}
 $('tahaMessenger').dataset.theme=theme;$('tahaMessengerAppIcon').textContent=app_icon;const homeIcon=document.querySelector('[data-taha-messenger-home] .taha-home-box-icon');if(homeIcon)homeIcon.textContent=app_icon;say('Apparence TAHA Messenger enregistrée.');
}
async function refreshBlockedList(){
 const box=$('tahaMessengerBlockedList');if(!box)return;
 const {data,error}=await client.rpc('taha_messenger_my_blocks');
 if(error){box.textContent='Liste indisponible : '+error.message;return}
 blockedMessengerIds=new Set((data||[]).map(x=>String(x.user_id)));
 box.innerHTML=(data||[]).map(x=>'<div><span>'+esc(x.display_name)+'</span><button type="button" data-tm-unblock="'+esc(x.user_id)+'">Débloquer</button></div>').join('')||'<small>Aucun élève bloqué.</small>';
 box.querySelectorAll('[data-tm-unblock]').forEach(b=>b.addEventListener('click',async()=>{const {error}=await client.rpc('taha_messenger_unblock_user',{p_user_id:b.dataset.tmUnblock});if(error){say('Déblocage impossible : '+error.message);return}say('Élève débloqué.');await refreshBlockedList();await loadDirectory();}));
}
async function refreshArchivedList(){
 const box=$('tahaMessengerArchivedList');if(!box)return;
 const {data,error}=await client.rpc('taha_messenger_my_archived');
 if(error){box.textContent='Archives indisponibles : '+error.message;return}
 box.innerHTML=(data||[]).map(x=>'<div><span>'+esc(x.display_name)+'</span><button type="button" data-tm-restore="'+esc(x.conversation_id)+'">Restaurer</button></div>').join('')||'<small>Aucune discussion archivée.</small>';
 box.querySelectorAll('[data-tm-restore]').forEach(b=>b.addEventListener('click',async()=>{const {error}=await client.rpc('taha_messenger_set_conversation_state',{p_conversation_id:b.dataset.tmRestore,p_action:'restore'});if(error){say('Restauration impossible : '+error.message);return}say('Discussion restaurée.');await loadDirectory();await refreshArchivedList();}));
}
async function manageCurrentConversation(action){
 if(!activeId||!activeContact){say('Ouvrez d’abord une discussion.');return}
 const labels={archive:'Archiver cette discussion ?',hide:'Retirer cette discussion de votre liste ?',block:'Bloquer cet élève ? Il ne pourra plus vous envoyer de messages ni vous appeler.'};
 if(!window.confirm(labels[action]||'Confirmer cette action ?'))return;
 const result=action==='block'?await client.rpc('taha_messenger_block_user',{p_user_id:activeContact.user_id||activeContact.peer_id}):await client.rpc('taha_messenger_set_conversation_state',{p_conversation_id:activeId,p_action:action});
 if(result.error){say('Action impossible : '+result.error.message);return}
 if(channel){await client.removeChannel(channel);channel=null}
 $('tahaMessenger').classList.remove('taha-chat-open');activeId=null;activeContact=null;setChatEnabled(false);
 ['tahaMessengerArchiveCurrent','tahaMessengerHideCurrent','tahaMessengerBlockCurrent'].forEach(x=>{if($(x))$(x).disabled=true});
 say(action==='block'?'Élève bloqué. Messages et appels sont désactivés entre vous.':action==='archive'?'Discussion archivée.':'Discussion retirée de votre liste.');
 await loadDirectory();if(action==='block')await refreshBlockedList();
}
async function chooseMessengerWallpaper(file){
 if(!file)return;
 if(!file.type.startsWith('image/')){say('Choisissez une image.');return}
 if(file.size>12*1024*1024){say('Image trop volumineuse : maximum 12 Mo.');return}
 say('Enregistrement du fond d’écran…');
 const old=await client.from('taha_messenger_profiles').select('display_name,about,avatar_path').eq('user_id',user.id).maybeSingle();
 if(old.error){say('Lecture du profil impossible : '+old.error.message);return}
 const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';
 const path='messenger-wallpapers/'+user.id+'/'+crypto.randomUUID()+'.'+ext;
 const upload=await client.storage.from('taha-messenger-media').upload(path,file,{contentType:file.type,upsert:false});
 if(upload.error){say('Téléversement impossible : '+upload.error.message);return}
 const {error}=await client.from('taha_messenger_profiles').upsert({user_id:user.id,display_name:old.data?.display_name||user.user_metadata?.full_name||'Membre TAHA',about:old.data?.about||'',avatar_path:old.data?.avatar_path||null,wallpaper_path:path,updated_at:new Date().toISOString()},{onConflict:'user_id'});
 if(error){await client.storage.from('taha-messenger-media').remove([path]);say('Enregistrement impossible : '+error.message);return}
 await applyMessengerWallpaper(path);say('Votre nouveau fond d’écran TAHA Messenger est installé.');
}
async function resetMessengerWallpaper(){
 if(!window.confirm('Remettre le fond d’écran TAHA par défaut ?'))return;
 const old=await client.from('taha_messenger_profiles').select('display_name,about,avatar_path').eq('user_id',user.id).maybeSingle();
 if(old.error){say('Lecture du profil impossible : '+old.error.message);return}
 const {error}=await client.from('taha_messenger_profiles').upsert({user_id:user.id,display_name:old.data?.display_name||user.user_metadata?.full_name||'Membre TAHA',about:old.data?.about||'',avatar_path:old.data?.avatar_path||null,wallpaper_path:null,updated_at:new Date().toISOString()},{onConflict:'user_id'});
 if(error){say('Réinitialisation impossible : '+error.message);return}
 await applyMessengerWallpaper(null);say('Fond d’écran par défaut rétabli.');
}
function bindMessengerMenu(){
 const menu=$('tahaMessengerMenu');if(!menu||menu.dataset.bound==='1')return;menu.dataset.bound='1';
 $('tahaMessengerChangeWallpaper')?.addEventListener('click',()=>{
  menu.open=false;const picker=document.createElement('input');picker.type='file';picker.accept='image/*';picker.setAttribute('aria-label','Choisir une photo de fond d’écran TAHA Messenger');
  picker.addEventListener('change',()=>chooseMessengerWallpaper(picker.files?.[0]));picker.click();
 });
 $('tahaMessengerResetWallpaper')?.addEventListener('click',()=>{menu.open=false;resetMessengerWallpaper()});
 $('tahaMessengerTheme')?.addEventListener('change',saveMessengerPreferences);$('tahaMessengerIcon')?.addEventListener('change',saveMessengerPreferences);
 $('tahaMessengerArchiveCurrent')?.addEventListener('click',()=>manageCurrentConversation('archive'));
 $('tahaMessengerHideCurrent')?.addEventListener('click',()=>manageCurrentConversation('hide'));
 $('tahaMessengerBlockCurrent')?.addEventListener('click',()=>manageCurrentConversation('block'));
 $('tahaMessengerShowArchived')?.addEventListener('click',async()=>{const box=$('tahaMessengerArchivedList');box.hidden=!box.hidden;if(!box.hidden)await refreshArchivedList()});
 $('tahaMessengerShowBlocked')?.addEventListener('click',async()=>{const box=$('tahaMessengerBlockedList');box.hidden=!box.hidden;if(!box.hidden)await refreshBlockedList()});
}
async function loadMessengerProfile(){
 const box=$('tahaMessengerProfile');if(!box||!client||!user)return;
 const {data,error}=await client.from('taha_messenger_profiles').select('display_name,about,avatar_path,wallpaper_path').eq('user_id',user.id).maybeSingle();
 if(error){box.querySelector('[data-profile-feedback]').textContent='Profil indisponible : '+error.message;return}
 const fallback=String(window.tahaCallContext?.profile?.full_name||window.tahaCallContext?.profile?.display_name||user.user_metadata?.full_name||user.email?.split('@')[0]||'Membre TAHA');
 let profile=data;
 if(!profile){
  const created=await client.from('taha_messenger_profiles').insert({user_id:user.id,display_name:fallback,about:'',avatar_path:null,wallpaper_path:null,updated_at:new Date().toISOString()}).select('display_name,about,avatar_path,wallpaper_path').maybeSingle();
  if(created.error&&created.error.code!=='23505')console.warn('Initialisation du profil Messenger :',created.error);
  profile=created.data||{display_name:fallback,about:'',avatar_path:null,wallpaper_path:null};
 }
 box.querySelector('[name="display_name"]').value=profile.display_name||fallback;
 box.querySelector('[name="about"]').value=profile.about||'';
 const avatar=box.querySelector('[data-profile-avatar]');
 avatar.textContent=(profile.display_name||fallback).slice(0,1).toUpperCase();
 if(profile.avatar_path){const signed=await client.storage.from('taha-messenger-media').createSignedUrl(profile.avatar_path,3600);if(signed.data?.signedUrl){avatar.innerHTML='<img src="'+esc(signed.data.signedUrl)+'" alt="Photo de profil TAHA Messenger">';}else{console.warn('Photo du profil Messenger non disponible:',signed.error);}}
 await applyMessengerWallpaper(profile.wallpaper_path||null);
}
async function saveMessengerProfile(e){
 e.preventDefault();const form=e.currentTarget,display_name=form.elements.display_name.value.trim(),about=form.elements.about.value.trim(),file=form.elements.avatar.files?.[0],wallpaperFile=form.elements.wallpaper?.files?.[0];
 if(!display_name){say('Indiquez votre nom de profil.');return}
 const button=form.querySelector('[type="submit"]');button.disabled=true;
 try{
  let avatar_path=null;const old=await client.from('taha_messenger_profiles').select('avatar_path,wallpaper_path').eq('user_id',user.id).maybeSingle();avatar_path=old.data?.avatar_path||null;let wallpaper_path=old.data?.wallpaper_path||null;
  if(file){if(!file.type.startsWith('image/'))throw new Error('Choisissez une photo.');if(file.size>8*1024*1024)throw new Error('Photo trop volumineuse : maximum 8 Mo.');const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';const path='messenger-profiles/'+user.id+'/'+crypto.randomUUID()+'.'+ext;const upload=await client.storage.from('taha-messenger-media').upload(path,file,{contentType:file.type,upsert:false});if(upload.error)throw upload.error;avatar_path=path;}
  if(wallpaperFile){if(!wallpaperFile.type.startsWith('image/'))throw new Error('Choisissez une image pour l’arrière-plan.');if(wallpaperFile.size>12*1024*1024)throw new Error('Arrière-plan trop volumineux : maximum 12 Mo.');const ext=(wallpaperFile.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg';const path='messenger-wallpapers/'+user.id+'/'+crypto.randomUUID()+'.'+ext;const upload=await client.storage.from('taha-messenger-media').upload(path,wallpaperFile,{contentType:wallpaperFile.type,upsert:false});if(upload.error)throw upload.error;wallpaper_path=path;}
  const {error}=await client.from('taha_messenger_profiles').upsert({user_id:user.id,display_name,about,avatar_path,wallpaper_path,updated_at:new Date().toISOString()},{onConflict:'user_id'});if(error)throw error;
  const accountUpdate=await client.from('taha_messenger_accounts').update({display_name,updated_at:new Date().toISOString()}).eq('user_id',user.id);if(accountUpdate.error)throw accountUpdate.error;
  const avatar=form.querySelector('[data-profile-avatar]');if(avatar_path){const signed=await client.storage.from('taha-messenger-media').createSignedUrl(avatar_path,3600);if(signed.data?.signedUrl)avatar.innerHTML='<img src="'+esc(signed.data.signedUrl)+'" alt="Photo de profil TAHA Messenger">';else avatar.textContent=display_name.slice(0,1).toUpperCase();}else avatar.textContent=display_name.slice(0,1).toUpperCase();
  form.elements.avatar.value='';form.elements.wallpaper.value='';
  await applyMessengerWallpaper(wallpaper_path);say('Votre profil TAHA Messenger et votre arrière-plan sont enregistrés.');
  await loadDirectory();
 }catch(error){say('Enregistrement du profil impossible : '+(error.message||'erreur'))}
 finally{button.disabled=false;}
}
function normalizeMessengerPhone(value){
 let digits=String(value||'').replace(/[^0-9]/g,'');
 if(digits.startsWith('00'))digits=digits.slice(2);
 if(digits.length===9)digits='221'+digits;
 if(digits.length<8||digits.length>15||digits.startsWith('0'))throw new Error('Numéro invalide. Exemple : +221 77 123 45 67');
 return '+'+digits;
}
async function loadSavedMessengerContacts(){
 const {data,error}=await client.from('taha_messenger_phone_contacts').select('id,display_name,phone_e164,linked_user_id,created_at').eq('owner_id',user.id).order('display_name');
 if(error){$('tahaMessengerContactStatus').textContent='Contacts enregistrés indisponibles : '+error.message;return}
 savedContacts=data||[];renderSavedMessengerContacts();
}
function renderSavedMessengerContacts(){
 const box=$('tahaMessengerSavedContacts');if(!box)return;
 if(!savedContacts.length){box.innerHTML='';return}
 box.innerHTML='<h5>Mes numéros enregistrés</h5>'+savedContacts.map(c=>'<article class="taha-messenger-saved-contact"><span><b>'+esc(c.display_name)+'</b><small>'+esc(c.phone_e164)+'</small></span><div>'+(c.linked_user_id?'<button type="button" data-saved-open="'+esc(c.id)+'">Discuter</button>':'<button type="button" data-saved-invite="'+esc(c.id)+'">Inviter sur WhatsApp</button>')+'</div></article>').join('');
 box.querySelectorAll('[data-saved-open]').forEach(b=>b.addEventListener('click',()=>{const c=savedContacts.find(x=>x.id===b.dataset.savedOpen);if(c?.linked_user_id)openContact(c.linked_user_id,c.display_name,b,{user_id:c.linked_user_id,display_name:c.display_name,role:'student'});}));
 box.querySelectorAll('[data-saved-invite]').forEach(b=>b.addEventListener('click',()=>{const c=savedContacts.find(x=>x.id===b.dataset.savedInvite);if(!c)return;const number=c.phone_e164.replace(/[^0-9]/g,'');const msg='Salam ! Je vous invite à rejoindre TAHA ACADEMY pour échanger avec moi dans TAHA Messenger : https://taha-academy-sigma.vercel.app';window.open('https://wa.me/'+number+'?text='+encodeURIComponent(msg),'_blank','noopener,noreferrer');}));
}
async function addMessengerPhoneContact(name,phone){
 const cleanName=String(name||'').trim();if(!cleanName)throw new Error('Saisissez le nom du contact.');
 const normalized=normalizeMessengerPhone(phone);
 $('tahaMessengerContactStatus').textContent='Recherche du numéro dans les comptes TAHA…';
 const found=await client.rpc('taha_messenger_find_phone',{p_phone:normalized});
 if(found.error)throw found.error;
 const match=(found.data||[])[0]||null;
 const saved=await client.from('taha_messenger_phone_contacts').upsert({owner_id:user.id,display_name:cleanName,phone_e164:normalized,linked_user_id:match?.user_id||null},{onConflict:'owner_id,phone_e164'}).select('id,display_name,phone_e164,linked_user_id,created_at').single();
 if(saved.error)throw saved.error;
 await loadSavedMessengerContacts();
 if(match){$('tahaMessengerContactStatus').textContent=cleanName+' utilise TAHA Messenger. Ouverture de votre discussion…';await openContact(match.user_id,match.display_name,null,match);}
 else $('tahaMessengerContactStatus').textContent='Numéro enregistré. Aucun compte TAHA associé pour le moment : vous pouvez envoyer une invitation WhatsApp. Votre ami pourra discuter dans TAHA après avoir créé son compte et enregistré ce numéro.';
}

async function notifyMessengerPeerOfMessage(messageId){
 if(!messageId||!client||!user||!['student','parent','admin','director','teacher'].includes(myRole))return null;
 try{
  const {data:sessionData}=await client.auth.getSession();
  const token=sessionData?.session?.access_token;
  if(!token)throw new Error('Session TAHA expirée');
  const response=await fetch(URL+'/functions/v1/taha-spiritual-push',{
   method:'POST',
   headers:{'Content-Type':'application/json','apikey':KEY,'Authorization':'Bearer '+token},
   body:JSON.stringify({action:'message_submitted',message_id:messageId})
  });
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.ok)throw new Error(result.error||'Notification non confirmée');
  return result;
 }catch(error){console.warn('Notification Messenger non confirmée:',error);return null;}
}
async function sendAttachment(file){
 if(!activeId||!file)return;if(file.size>25*1024*1024){say('Fichier trop volumineux : maximum 25 Mo.');return}
 const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-100)||'media';
 const path=activeId+'/'+user.id+'/'+crypto.randomUUID()+'-'+safeName;say('Envoi du fichier en cours…');
 const upload=await client.storage.from('taha-messenger-media').upload(path,file,{contentType:file.type||'application/octet-stream',upsert:false});
 if(upload.error){say('Envoi du fichier impossible : '+upload.error.message);return}
 const {data:sentMessage,error}=await client.from('taha_messenger_messages').insert({conversation_id:activeId,sender_id:user.id,body:file.type.startsWith('audio/')?'Message vocal':file.name,attachment_path:path,attachment_name:file.name,attachment_mime:file.type||'application/octet-stream',attachment_size:file.size}).select('id').single();
 if(error){say('Fichier transféré mais message non enregistré : '+error.message);return}
 void notifyMessengerPeerOfMessage(sentMessage?.id);
 $('tahaMessengerFile').value='';say('Pièce jointe envoyée.');await loadMessages();
}
async function sendText(e){
 e.preventDefault();const input=$('tahaMessengerText'),body=input.value.trim();if(!activeId||!body)return;
 const {data:sentMessage,error}=await client.from('taha_messenger_messages').insert({conversation_id:activeId,sender_id:user.id,body}).select('id').single();
 if(error){say('Envoi impossible : '+error.message);return}
 if(['student','parent'].includes(myRole))void notifyAdminOfStudentMessage(sentMessage?.id);
 input.value='';await loadMessages();
}
async function toggleRecording(){
 const button=$('tahaMessengerRecord'),status=$('tahaMessengerRecordStatus');
 if(recorder&&recorder.state==='recording'){recorder.stop();button.textContent='🎙️ Vocal';status.textContent='Envoi du vocal…';return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){say('Les messages vocaux ne sont pas pris en charge par ce navigateur.');return}
 try{
  recordStream=await navigator.mediaDevices.getUserMedia({audio:true});
  const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(x=>MediaRecorder.isTypeSupported(x));
  recorder=new MediaRecorder(recordStream,mime?{mimeType:mime}:undefined);const chunks=[];
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  recorder.onstop=async()=>{recordStream?.getTracks().forEach(t=>t.stop());recordStream=null;const blob=new Blob(chunks,{type:recorder.mimeType||'audio/webm'});if(blob.size){const ext=blob.type.includes('mp4')?'m4a':blob.type.includes('ogg')?'ogg':'webm';await sendAttachment(new File([blob],'message-vocal.'+ext,{type:blob.type}));}button.textContent='🎙️ Vocal';status.textContent='';};
  recorder.start();button.textContent='■ Arrêter le vocal';status.textContent='Enregistrement en cours…';
 }catch(error){say('Microphone indisponible : '+(error.message||'autorisez le microphone.'))}
}
async function call(mode){
 if(!activeId||!activeContact){say('Choisissez un contact avant de lancer un appel.');return}
 if(typeof window.tahaMessengerDirectCall!=='function'){say('Le service d’appel Messenger n’est pas chargé. Actualisez la page.');return}
 try{await window.tahaMessengerDirectCall(mode,{client,user,conversationId:activeId,contact:activeContact});say('Appel privé lancé dans TAHA MESSENGER.')}
 catch(e){say('Appel impossible : '+(e.message||'vérifiez les autorisations du micro et de la caméra.'))}
}

async function loadStudentForum(){
 const box=$('tahaStudentForumFeed');if(!box||!client)return;
 const {data,error}=await client.from('taha_student_forum_posts').select('id,parent_id,author_id,author_name,body,created_at,is_hidden,hidden_at,attachment_path,attachment_name,attachment_mime,attachment_size').order('created_at',{ascending:true}).limit(250);
 if(error){box.innerHTML='<p>Forum indisponible : '+esc(error.message)+'</p>';return}
 const rows=data||[],parents=rows.filter(x=>!x.parent_id),parentIds=new Set(parents.map(x=>x.id)),replies=rows.filter(x=>x.parent_id&&parentIds.has(x.parent_id));
 const replyMap=new Map();replies.forEach(x=>{if(!replyMap.has(x.parent_id))replyMap.set(x.parent_id,[]);replyMap.get(x.parent_id).push(x)});
 const renderPost=async(p,isReply=false)=>{
  let media='';if(p.attachment_path){const signed=await client.storage.from('taha-messenger-media').createSignedUrl(p.attachment_path,3600);const url=signed.data?.signedUrl||'';const mime=String(p.attachment_mime||'');if(url&&mime.startsWith('image/'))media='<a class="taha-forum-media" href="'+esc(url)+'" target="_blank" rel="noopener"><img src="'+esc(url)+'" alt="'+esc(p.attachment_name||'Photo partagée')+'" loading="lazy"></a>';else if(url&&mime.startsWith('video/'))media='<video class="taha-forum-media" controls playsinline preload="metadata" src="'+esc(url)+'"></video>';else if(url&&mime.startsWith('audio/'))media='<audio class="taha-forum-audio" controls preload="metadata" src="'+esc(url)+'"></audio>';else if(url)media='<a class="taha-forum-file" href="'+esc(url)+'" target="_blank" rel="noopener">📎 '+esc(p.attachment_name||'Fichier partagé')+'</a>'}
  return '<article class="taha-forum-post '+(isReply?'is-reply':'')+(p.is_hidden?' is-hidden':'')+'"><header><b>'+esc(p.author_name||'Élève TAHA')+'</b><time>'+new Date(p.created_at).toLocaleString('fr-FR',{dateStyle:'short',timeStyle:'short'})+'</time></header>'+(p.body?'<p>'+esc(p.body)+'</p>':'')+media+'<footer>'+(p.is_hidden?'<span>Masqué par l’administration</span>':(!isReply?'<button type="button" data-forum-reply="'+esc(p.id)+'" data-forum-name="'+esc(p.author_name||'Élève TAHA')+'">Répondre</button>':''))+(myRole==='admin'||myRole==='director'?'<button type="button" class="taha-forum-moderate" data-forum-hide="'+esc(p.id)+'" data-hidden="'+(p.is_hidden?'1':'0')+'">'+(p.is_hidden?'Rendre visible':'Masquer')+'</button>':'')+(p.author_id===user.id&&!p.is_hidden?'<button type="button" data-forum-edit="'+esc(p.id)+'">Modifier</button><button type="button" data-forum-delete="'+esc(p.id)+'">Supprimer</button>':'')+'</footer></article>';
 };
 const cards=[];for(const p of parents){cards.push(await renderPost(p));for(const r of (replyMap.get(p.id)||[]))cards.push(await renderPost(r,true))}
 box.innerHTML=cards.join('')||'<p class="taha-forum-empty">Soyez le premier à lancer une discussion respectueuse avec les autres élèves.</p>';
 box.querySelectorAll('[data-forum-reply]').forEach(b=>b.addEventListener('click',()=>{forumReplyTo=b.dataset.forumReply;forumReplyName=b.dataset.forumName||'un élève';$('tahaStudentForumReplying').hidden=false;$('tahaStudentForumReplying').textContent='Votre réponse à '+forumReplyName+' · Annuler';$('tahaStudentForumText').focus()}));
 box.querySelectorAll('[data-forum-edit]').forEach(b=>b.addEventListener('click',async()=>{const p=rows.find(x=>x.id===b.dataset.forumEdit);if(!p)return;const next=window.prompt('Modifier votre publication :',p.body||'');if(next===null)return;const body=next.trim();if(!body){say('La publication doit contenir un texte.');return}const {error}=await client.from('taha_student_forum_posts').update({body}).eq('id',p.id).eq('author_id',user.id);if(error){say('Modification impossible : '+error.message);return}say('Publication modifiée.');await loadStudentForum()}));
 box.querySelectorAll('[data-forum-delete]').forEach(b=>b.addEventListener('click',async()=>{if(!window.confirm('Supprimer votre publication et ses réponses ?'))return;const p=rows.find(x=>x.id===b.dataset.forumDelete);const {error}=await client.from('taha_student_forum_posts').delete().eq('id',b.dataset.forumDelete).eq('author_id',user.id);if(error){say('Suppression impossible : '+error.message);return}if(p?.attachment_path)await client.storage.from('taha-messenger-media').remove([p.attachment_path]);say('Publication supprimée.');await loadStudentForum()}));
 box.querySelectorAll('[data-forum-hide]').forEach(b=>b.addEventListener('click',async()=>{const hidden=b.dataset.hidden==='1';const {error}=await client.from('taha_student_forum_posts').update({is_hidden:!hidden,hidden_by:!hidden?user.id:null,hidden_at:!hidden?new Date().toISOString():null}).eq('id',b.dataset.forumHide);if(error){say('Modération impossible : '+error.message);return}say(hidden?'Publication remise en ligne.':'Publication masquée aux élèves.');await loadStudentForum()}));
 box.scrollTop=box.scrollHeight;
}
async function publishStudentForumPost(e){
 e.preventDefault();const input=$('tahaStudentForumText'),file=$('tahaStudentForumFile')?.files?.[0],body=input.value.trim();if(!body&&!file)return;
 if(file&&file.size>25*1024*1024){say('Fichier trop volumineux : maximum 25 Mo.');return}
 const displayName=String(window.tahaCallContext?.profile?.full_name||window.tahaCallContext?.profile?.display_name||user.user_metadata?.full_name||user.email?.split('@')[0]||'Élève TAHA').slice(0,120);
 let attachment_path=null;if(file){const name=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-100)||'media';attachment_path='forum/'+user.id+'/'+crypto.randomUUID()+'-'+name;const upload=await client.storage.from('taha-messenger-media').upload(attachment_path,file,{contentType:file.type||'application/octet-stream',upsert:false});if(upload.error){say('Envoi du média impossible : '+upload.error.message);return}}
 const {error}=await client.from('taha_student_forum_posts').insert({author_id:user.id,author_name:displayName,parent_id:forumReplyTo,body:body||(file?.type.startsWith('audio/')?'Message vocal':file?.type.startsWith('video/')?'Vidéo partagée':'Photo partagée'),attachment_path,attachment_name:file?.name||null,attachment_mime:file?.type||null,attachment_size:file?.size||null});
 if(error){say('Publication impossible : '+error.message);return}
 input.value='';if(file)$('tahaStudentForumFile').value='';forumReplyTo=null;forumReplyName='';$('tahaStudentForumReplying').hidden=true;say('Message envoyé à tous les élèves.');await loadStudentForum();
}
async function toggleForumRecording(){
 const button=$('tahaStudentForumRecord'),status=$('tahaStudentForumRecordStatus');
 if(forumRecorder&&forumRecorder.state==='recording'){forumRecorder.stop();button.textContent='🎙 Vocal';status.textContent='Envoi du vocal…';return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){say('Les vocaux ne sont pas pris en charge par ce navigateur.');return}
 try{forumRecordStream=await navigator.mediaDevices.getUserMedia({audio:true});const mime=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg;codecs=opus'].find(x=>MediaRecorder.isTypeSupported(x));forumRecorder=new MediaRecorder(forumRecordStream,mime?{mimeType:mime}:undefined);const chunks=[];
  forumRecorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
  forumRecorder.onstop=async()=>{forumRecordStream?.getTracks().forEach(t=>t.stop());forumRecordStream=null;const blob=new Blob(chunks,{type:forumRecorder.mimeType||'audio/webm'});if(blob.size){const ext=blob.type.includes('mp4')?'m4a':blob.type.includes('ogg')?'ogg':'webm';const file=new File([blob],'vocal-eleve.'+ext,{type:blob.type});$('tahaStudentForumFile').files;await publishForumMedia(file)}button.textContent='🎙 Vocal';status.textContent='';};
  forumRecorder.start();button.textContent='■ Arrêter';status.textContent='Enregistrement…';
 }catch(error){say('Microphone indisponible : '+(error.message||'autorisez le microphone.'))}
}
async function publishForumMedia(file){
 if(!file)return;const displayName=String(window.tahaCallContext?.profile?.full_name||window.tahaCallContext?.profile?.display_name||user.user_metadata?.full_name||user.email?.split('@')[0]||'Élève TAHA').slice(0,120);
 const path='forum/'+user.id+'/'+crypto.randomUUID()+'-'+file.name;const upload=await client.storage.from('taha-messenger-media').upload(path,file,{contentType:file.type||'audio/webm',upsert:false});if(upload.error){say('Envoi du vocal impossible : '+upload.error.message);return}
 const {error}=await client.from('taha_student_forum_posts').insert({author_id:user.id,author_name:displayName,parent_id:null,body:'Message vocal',attachment_path:path,attachment_name:file.name,attachment_mime:file.type||'audio/webm',attachment_size:file.size});
 if(error){say('Vocal transféré mais publication impossible : '+error.message);return}say('Message vocal envoyé à tous les élèves.');await loadStudentForum();
}


window.tahaMessengerOpenInbox=async function(){
 const panel=$('tahaMessenger'),launch=$('tahaMessengerLaunch');
 if(!panel)throw new Error('Espace TAHA MESSENGER introuvable.');
 panel.hidden=false;if(launch)launch.hidden=true;
 document.querySelector('[data-messenger-tab="chats"]')?.click();
 panel.scrollIntoView({behavior:'smooth',block:'start'});
 await start();
 if(!initialized)throw new Error('La messagerie n’a pas pu initialiser votre session. Vérifiez votre connexion TAHA puis réessayez.');
 panel.hidden=false;
 say('Bienvenue dans TAHA MESSENGER. Vos discussions, contacts, statuts et forum sont disponibles.');
 panel.scrollIntoView({behavior:'smooth',block:'start'});
 return true;
};
window.tahaMessengerOpenUser=async function(userId,mode=''){
 const panel=$('tahaMessenger'),launch=$('tahaMessengerLaunch');
 if(!panel)throw new Error('Espace TAHA MESSENGER introuvable.');
 if(!userId)throw new Error('Ce profil élève n’est pas associé à un compte TAHA.');
 panel.hidden=false;if(launch)launch.hidden=true;
 const chatTab=document.querySelector('[data-messenger-tab="chats"]');chatTab?.click();
 panel.scrollIntoView({behavior:'smooth',block:'start'});
 await start();
 let contact=contacts.find(c=>String(c.user_id)===String(userId));
 if(!contact){await loadDirectory();contact=contacts.find(c=>String(c.user_id)===String(userId));}
 if(!contact)throw new Error('Aucun compte Messenger actif ne correspond à cet élève. Vérifiez que son compte TAHA est bien lié à sa fiche.');
 const button=[...document.querySelectorAll('.taha-messenger-contact')].find(x=>x.dataset.id===String(userId));
 await openContact(contact.user_id,contact.display_name,button,contact);
 const input=$('tahaMessengerText');if(mode!=='audio'&&mode!=='video'){input?.focus({preventScroll:true});}
 panel.scrollIntoView({behavior:'smooth',block:'start'});
 if(mode==='audio'||mode==='video')await call(mode);
 return true;
};
window.tahaMessengerOpenAdmin=async function(){
 const panel=$('tahaMessenger'),launch=$('tahaMessengerLaunch');if(!panel)throw new Error('Espace TAHA MESSENGER introuvable.');
 panel.hidden=false;if(launch)launch.hidden=true;document.querySelector('[data-messenger-tab="chats"]')?.click();panel.scrollIntoView({behavior:'smooth',block:'start'});
 await start();
 let contact=contacts.find(c=>['admin','director'].includes(String(c.role||'').toLowerCase()));
 if(!contact){await loadDirectory();contact=contacts.find(c=>['admin','director'].includes(String(c.role||'').toLowerCase()));}
 if(!contact)throw new Error('Aucun compte administrateur TAHA actif n’est disponible dans Messenger.');
 const button=[...document.querySelectorAll('.taha-messenger-contact')].find(x=>x.dataset.id===String(contact.user_id));
 await openContact(contact.user_id,contact.display_name,button,contact);panel.scrollIntoView({behavior:'smooth',block:'start'});return true;
};

async function start(){
 if(initialized){await loadMessengerProfile();return true;}
 if(startPromise)return startPromise;
 startPromise=(async()=>{
 if(!window.supabase?.createClient){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2';s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}
 const ctx=window.tahaCallContext||window.tahaProfilePhotoContext?.()||null;
 client=ctx?.client||window.tahaClient||window.supabase.createClient(URL,KEY);
 const session=await client.auth.getSession();user=ctx?.user||session.data?.session?.user;
 if(!user)throw new Error('Votre session TAHA n’est pas encore prête. Revenez à votre boîte pédagogique et ouvrez Messenger à nouveau.');
 const profile=ctx?.profile||null;myRole=profile?.role||'student';
 if(!profile){const roleResult=await client.from('profiles').select('role').eq('user_id',user.id).maybeSingle();myRole=roleResult.data?.role||'student'}
 if(!['admin','director','teacher','student'].includes(myRole)){say('Ce compte n’a pas accès à TAHA MESSENGER.');return}
 setChatEnabled(false);say('Connecté à TAHA MESSENGER. Préparation de votre compte…');
 const account=await client.rpc('taha_messenger_register_account');if(account.error)throw account.error;
 // Afficher d'abord les contacts et discussions. Les contenus secondaires se chargent ensuite sans bloquer l'ouverture.
 await loadDirectory();
 const secondary=await Promise.allSettled([loadStatuses(),loadStudentForum(),loadMessengerProfile(),loadMessengerPreferences(),refreshBlockedList()]);secondary.filter(x=>x.status==='rejected').forEach(x=>console.warn('TAHA Messenger contenu secondaire:',x.reason));
 window.tahaMessengerListenCalls?.({client,user});
 if(!handlersBound){handlersBound=true;
  bindMessengerMenu();
  $('tahaMessengerProfileForm')?.addEventListener('submit',saveMessengerProfile);
 $('tahaMessengerStatusForm').addEventListener('submit',async e=>{e.preventDefault();const input=$('tahaMessengerStatusText'),file=$('tahaMessengerStatusFile')?.files?.[0],body=input.value.trim();if(!body&&!file)return;if(file&&file.size>25*1024*1024){say('Statut trop volumineux : maximum 25 Mo.');return}let attachment_path=null;if(file){const name=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-80)||'statut';attachment_path='statuses/'+user.id+'/'+crypto.randomUUID()+'-'+name;const upload=await client.storage.from('taha-messenger-media').upload(attachment_path,file,{contentType:file.type,upsert:false});if(upload.error){say('Envoi du statut impossible : '+upload.error.message);return}}const {error}=await client.from('taha_messenger_statuses').insert({user_id:user.id,body:body||(file?.type.startsWith('video/')?'Vidéo partagée':'Photo partagée'),attachment_path,attachment_mime:file?.type||null,attachment_name:file?.name||null});if(error){say('Publication impossible : '+error.message);return}input.value='';if(file)$('tahaMessengerStatusFile').value='';say('Votre statut est publié pour 24 heures.');await loadStatuses()});
 $('tahaMessengerSend').addEventListener('submit',sendText);$('tahaMessengerSearch').addEventListener('input',renderContacts);$('tahaStudentForumForm')?.addEventListener('submit',publishStudentForumPost);$('tahaStudentForumReplying')?.addEventListener('click',()=>{forumReplyTo=null;forumReplyName='';$('tahaStudentForumReplying').hidden=true});$('tahaStudentForumRecord')?.addEventListener('click',toggleForumRecording);
 $('tahaMessengerMyPhoneForm').addEventListener('submit',async e=>{e.preventDefault();const value=$('tahaMessengerMyPhone').value.trim();try{const {data,error}=await client.rpc('taha_messenger_set_phone',{p_phone:value});if(error)throw error;$('tahaMessengerContactStatus').textContent='Votre numéro TAHA est enregistré : '+data+'. Vos amis pourront vous retrouver avec ce numéro.';}catch(err){$('tahaMessengerContactStatus').textContent='Enregistrement impossible : '+err.message;}});
 $('tahaMessengerAddContactForm').addEventListener('submit',async e=>{e.preventDefault();const name=$('tahaMessengerContactName').value,phone=$('tahaMessengerContactPhone').value,button=e.currentTarget.querySelector('[type=submit]');button.disabled=true;try{await addMessengerPhoneContact(name,phone);$('tahaMessengerContactName').value='';$('tahaMessengerContactPhone').value='';}catch(err){$('tahaMessengerContactStatus').textContent='Ajout impossible : '+err.message;}finally{button.disabled=false;}});
 $('tahaMessengerImportContact').addEventListener('click',async()=>{if(!navigator.contacts?.select){$('tahaMessengerContactStatus').textContent='Import direct non pris en charge sur ce navigateur. Saisissez le nom et le numéro manuellement.';return;}try{const picked=await navigator.contacts.select(['name','tel'],{multiple:false});const c=picked?.[0];if(!c)return;$('tahaMessengerContactName').value=c.name?.[0]||'';$('tahaMessengerContactPhone').value=c.tel?.[0]||'';if($('tahaMessengerContactName').value&&$('tahaMessengerContactPhone').value)$('tahaMessengerAddContactForm').requestSubmit();}catch(err){$('tahaMessengerContactStatus').textContent='Import annulé ou refusé. Vous pouvez saisir le numéro manuellement.';}});
 $('tahaMessengerFile').addEventListener('change',e=>{if(e.target.files?.[0])sendAttachment(e.target.files[0])});
 $('tahaMessengerRecord').addEventListener('click',toggleRecording);
 $('tahaMessengerAudio').addEventListener('click',()=>call('audio'));$('tahaMessengerVideo').addEventListener('click',()=>call('video'));
 }
 if(messageNoticeChannel)await client.removeChannel(messageNoticeChannel);
 messageNoticeChannel=client.channel('taha-messenger-incoming')
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'taha_messenger_messages'},payload=>{
   const row=payload.new;if(!row||String(row.sender_id)===String(user.id))return;
   const peer=recentChatsCache.find(c=>String(c.peer_id)===String(row.sender_id));
   const contact=contacts.find(c=>String(c.user_id)===String(row.sender_id));
   const sender=peer?.display_name||contact?.display_name||'Un membre TAHA';
   const preview=String(row.body||row.attachment_name||'Nouveau message').slice(0,110);
   presenceNotice('💬 '+sender+' : '+preview);
   if(document.visibilityState==='hidden'&&'Notification'in window&&Notification.permission==='granted')void sendMessengerIncomingNotification(sender,preview,row.id);
   void loadDirectory().catch(error=>console.warn('Actualisation discussions après message:',error));
  }).subscribe();
 if(statusChannel)await client.removeChannel(statusChannel);
 statusChannel=client.channel('taha-messenger-statuses').on('postgres_changes',{event:'*',schema:'public',table:'taha_messenger_statuses'},()=>{loadStatuses().catch(e=>say('Actualisation des statuts impossible : '+e.message))}).on('postgres_changes',{event:'INSERT',schema:'public',table:'taha_messenger_status_views'},()=>{loadStatuses().catch(e=>say('Actualisation des vues impossible : '+e.message))}).subscribe();
 if(forumChannel)await client.removeChannel(forumChannel);forumChannel=client.channel('taha-student-forum').on('postgres_changes',{event:'*',schema:'public',table:'taha_student_forum_posts'},()=>loadStudentForum()).subscribe();
 await loadPresenceDirectory();
 previousOnlineIds=new Set(window.tahaOnlineUserIds);
 const refreshPresence=async()=>{
  const state=presenceChannel.presenceState();const ids=new Set();
  Object.values(state).flat().forEach(entry=>{if(entry?.user_id)ids.add(String(entry.user_id))});
  const joined=[...ids].filter(id=>!previousOnlineIds.has(id)&&id!==String(user.id));
  const left=[...previousOnlineIds].filter(id=>!ids.has(id)&&id!==String(user.id));
  window.tahaOnlineUserIds=ids;previousOnlineIds=new Set(ids);
  renderPresenceDirectory();await renderContacts().catch(e=>console.warn('Actualisation présence TAHA:',e));
  if(['admin','director','teacher'].includes(myRole)){
   joined.forEach(id=>{const p=presenceDirectory.find(x=>String(x.user_id)===id);if(p?.role==='student'){const msg=p.display_name+' vient de se connecter à TAHA.';presenceNotice('🟢 '+msg);void sendPresenceSystemNotification(msg,id);}});
  }else{
   joined.forEach(id=>{const p=presenceDirectory.find(x=>String(x.user_id)===id);if(p&&p.role!=='student'){const msg=p.display_name+' est maintenant en ligne.';presenceNotice('🟢 '+msg);void sendPresenceSystemNotification(msg,id);}});
  }
  left.forEach(id=>{const p=presenceDirectory.find(x=>String(x.user_id)===id);if(p)presenceNotice('⚪ '+p.display_name+' vient de se déconnecter.');});
 };
 if(presenceChannel)await client.removeChannel(presenceChannel);
 presenceChannel=client.channel('taha-messenger-presence',{config:{presence:{key:String(user.id)}}})
  .on('presence',{event:'sync'},refreshPresence)
  .on('presence',{event:'join'},refreshPresence)
  .on('presence',{event:'leave'},refreshPresence)
  .subscribe(async status=>{if(status==='SUBSCRIBED'){const tracked=await presenceChannel.track({user_id:String(user.id),online_at:new Date().toISOString(),role:myRole});if(tracked?.error)console.warn('Présence TAHA non publiée:',tracked.error);}});
 initialized=true;say('TAHA MESSENGER est prêt. Choisissez une discussion ou ouvrez le forum des élèves.');
 return true;
 })();
 try{return await startPromise;}finally{startPromise=null;}
}
document.addEventListener('DOMContentLoaded',()=>{
 const launch=$('tahaMessengerLaunch'),panel=$('tahaMessenger');if(!panel)return;
 const phoneTools=panel.querySelector('.taha-messenger-phone-tools');
 if(phoneTools&&!$('tahaMessengerAddContactToggle')){const toggle=document.createElement('button');toggle.type='button';toggle.id='tahaMessengerAddContactToggle';toggle.className='taha-messenger-add-contact-toggle';toggle.textContent='＋ Ajouter un contact';phoneTools.hidden=true;panel.querySelector('.taha-messenger-sidebar')?.insertBefore(toggle,phoneTools);toggle.addEventListener('click',()=>{phoneTools.hidden=!phoneTools.hidden;toggle.textContent=phoneTools.hidden?'＋ Ajouter un contact':'− Fermer les contacts personnels'});}
 const chatHead=panel.querySelector('.taha-messenger-chat-head');
 if(chatHead&&!$('tahaMessengerChatBack')){const back=document.createElement('button');back.type='button';back.id='tahaMessengerChatBack';back.className='taha-messenger-chat-back';back.textContent='‹';back.setAttribute('aria-label','Retour aux discussions');chatHead.insertBefore(back,chatHead.firstChild);back.addEventListener('click',()=>panel.classList.remove('taha-chat-open'));}
 const open=e=>{e?.preventDefault();panel.hidden=false;if(launch)launch.hidden=true;panel.classList.remove('taha-chat-open');const openForum=e?.currentTarget?.dataset?.tahaMessengerHome==='forum';start().then(()=>{if(openForum)document.querySelector('[data-messenger-tab="forum"]')?.click()}).catch(error=>say('TAHA Messenger : '+(error.message||'impossible de charger vos discussions.')));panel.scrollIntoView({behavior:'smooth',block:'start'})};
 launch?.addEventListener('click',open);
 document.querySelectorAll('[data-taha-messenger-home]').forEach(link=>link.addEventListener('click',open));
 $('tahaMessengerBack')?.addEventListener('click',()=>{panel.hidden=true;if(launch)launch.hidden=false;document.getElementById('tahaHomeBoxes')?.scrollIntoView({behavior:'smooth',block:'start'})});
 // Le lien élève utilise déjà data-taha-messenger-home et le gestionnaire commun ci-dessus.
 document.querySelectorAll('[data-messenger-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-messenger-tab]').forEach(x=>x.classList.toggle('active',x===b));const tab=b.dataset.messengerTab;panel.classList.remove('taha-chat-open');document.querySelector('.taha-messenger-layout').hidden=tab!=='chats';document.querySelector('.taha-messenger-status').hidden=tab!=='status';$('tahaStudentForum').hidden=tab!=='forum';if(tab==='chats'&&!initialized)start().catch(error=>say('TAHA Messenger : '+error.message));if(tab==='status')loadStatuses().catch(error=>say('Statuts : '+error.message));if(tab==='forum')loadStudentForum().catch(error=>say('Forum : '+error.message));}));
});
})();
// Messenger account improvements are tracked in the linked TAHA profile.
