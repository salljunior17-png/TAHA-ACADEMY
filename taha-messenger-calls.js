(()=> {
let client=null,user=null,call=null,pc=null,local=null,remote=null,watcher=null,incoming=null,side=null,seen=new Set(),overlay=null,pendingCandidates=[],ringTimer=null,ringAudio=null,ringPoll=null;
function ui(){
 if(overlay)return overlay;
 overlay=document.createElement('div');overlay.id='tahaMessengerCallUi';overlay.hidden=true;
 overlay.innerHTML='<div class="tm-call-card"><h3 id="tmCallTitle">Appel TAHA MESSENGER</h3><p id="tmCallInfo">Connexion sécurisée entre membres TAHA</p><div class="tm-call-videos"><video id="tmRemote" autoplay playsinline></video><video id="tmLocal" autoplay muted playsinline></video></div><div id="tmIncomingActions" hidden><button id="tmAccept">Répondre</button><button id="tmReject">Refuser</button></div><div id="tmActiveActions" hidden><button id="tmMute">Couper le micro</button><button id="tmCamera">Couper la caméra</button><button id="tmEnd">Terminer l’appel</button></div></div>';
 document.body.appendChild(overlay);
 overlay.querySelector('#tmAccept').onclick=accept;overlay.querySelector('#tmReject').onclick=reject;overlay.querySelector('#tmEnd').onclick=end;
 overlay.querySelector('#tmMute').onclick=()=>{const t=local?.getAudioTracks()[0];if(t)t.enabled=!t.enabled;overlay.querySelector('#tmMute').textContent=t?.enabled?'Couper le micro':'Activer le micro'};
 overlay.querySelector('#tmCamera').onclick=()=>{const t=local?.getVideoTracks()[0];if(t)t.enabled=!t.enabled;overlay.querySelector('#tmCamera').textContent=t?.enabled?'Couper la caméra':'Activer la caméra'};
 return overlay;
}
function show(title,info,incomingMode=false){const el=ui();el.hidden=false;el.querySelector('#tmCallTitle').textContent=title;el.querySelector('#tmCallInfo').textContent=info;el.querySelector('#tmIncomingActions').hidden=!incomingMode;el.querySelector('#tmActiveActions').hidden=incomingMode}
function stopRing(){if(ringTimer){clearInterval(ringTimer);ringTimer=null}if(ringAudio){try{ringAudio.close()}catch(_){}ringAudio=null}if(ringPoll){clearInterval(ringPoll);ringPoll=null}if(navigator.vibrate)navigator.vibrate(0)}\nfunction ring(){stopRing();const tick=()=>{try{ringAudio=ringAudio||new (window.AudioContext||window.webkitAudioContext)();if(ringAudio.state==='suspended')ringAudio.resume();const osc=ringAudio.createOscillator(),gain=ringAudio.createGain();osc.type='sine';osc.frequency.value=880;gain.gain.setValueAtTime(0.0001,ringAudio.currentTime);gain.gain.exponentialRampToValueAtTime(0.12,ringAudio.currentTime+0.04);gain.gain.exponentialRampToValueAtTime(0.0001,ringAudio.currentTime+0.65);osc.connect(gain);gain.connect(ringAudio.destination);osc.start();osc.stop(ringAudio.currentTime+0.7)}catch(_){}if(navigator.vibrate)navigator.vibrate([350,180,350])};tick();ringTimer=setInterval(tick,1800)}\nfunction close(){stopRing();if(watcher&&client)client.removeChannel(watcher);watcher=null;if(pc){pc.ontrack=null;pc.onicecandidate=null;pc.close();pc=null}local?.getTracks().forEach(t=>t.stop());local=null;remote=null;call=null;side=null;seen.clear();pendingCandidates=[];if(overlay){const r=overlay.querySelector('#tmRemote'),l=overlay.querySelector('#tmLocal');if(r){r.pause();r.srcObject=null}if(l){l.pause();l.srcObject=null}overlay.hidden=true}}
async function prepare(mode){
 local=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:mode==='video'?{facingMode:'user',width:{ideal:1280},height:{ideal:720}}:false});
 remote=new MediaStream();const el=ui();el.querySelector('#tmRemote').srcObject=remote;el.querySelector('#tmLocal').srcObject=local;
 pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]});
 local.getTracks().forEach(t=>pc.addTrack(t,local));pc.ontrack=async e=>{const stream=e.streams?.[0];if(stream){stream.getTracks().forEach(t=>{if(!remote.getTracks().some(x=>x.id===t.id))remote.addTrack(t)})}else if(e.track&&!remote.getTracks().some(t=>t.id===e.track.id))remote.addTrack(e.track);const video=ui().querySelector('#tmRemote');video.srcObject=remote;try{await video.play()}catch(_){show('Appel connecté','Touchez la vidéo pour activer le son si le téléphone le demande.')}};
 pc.onicecandidate=e=>{if(e.candidate){const c=e.candidate.toJSON();if(call)pushCandidate(c).catch(()=>{});else pendingCandidates.push(c)}};
 pc.onconnectionstatechange=()=>{if(!pc)return;if(pc.connectionState==='failed')show('Connexion échouée','Le réseau mobile ou Wi-Fi bloque peut-être la liaison. Réessayez avec une autre connexion.');else if(pc.connectionState==='disconnected')show('Connexion interrompue','Tentative de rétablissement de l’appel…')};
}
async function pushCandidate(c){const field=side==='caller'?'caller_candidates':'callee_candidates';const {data}=await client.from('taha_messenger_calls').select(field).eq('id',call.id).single();const arr=data?.[field]||[];arr.push(c);await client.from('taha_messenger_calls').update({[field]:arr}).eq('id',call.id)}
async function sync(row){
 if(!call||row.id!==call.id||!pc)return;call=row;
 if(side==='caller'&&row.answer&&pc?.signalingState==='have-local-offer')await pc.setRemoteDescription(row.answer);
 if(side==='callee'&&row.offer&&pc?.signalingState==='stable')await pc.setRemoteDescription(row.offer);
 const list=side==='caller'?(row.callee_candidates||[]):(row.caller_candidates||[]);
 for(const c of list){const k=JSON.stringify(c);if(seen.has(k))continue;seen.add(k);try{await pc?.addIceCandidate(c)}catch(e){}}
 if(['rejected','ended','missed'].includes(row.status)){show(row.status==='rejected'?'Appel refusé':'Appel terminé','La communication est terminée.');setTimeout(close,1200)}
}
function watch(){if(watcher)client.removeChannel(watcher);watcher=client.channel('taha-messenger-call-'+call.id).on('postgres_changes',{event:'*',schema:'public',table:'taha_messenger_calls',filter:'id=eq.'+call.id},e=>sync(e.new)).subscribe(async status=>{if(status==='SUBSCRIBED'&&call){const {data,error}=await client.from('taha_messenger_calls').select('*').eq('id',call.id).maybeSingle();if(!error&&data)await sync(data)}})}
async function accept(){
 try{side='callee';seen.clear();await prepare(call.mode);await pc.setRemoteDescription(call.offer);const answer=await pc.createAnswer();await pc.setLocalDescription(answer);const {error}=await client.from('taha_messenger_calls').update({answer:pc.localDescription.toJSON(),status:'accepted'}).eq('id',call.id);if(error)throw error;watch();show('Appel en cours','Vous êtes connecté à votre correspondant.')}catch(e){show('Appel impossible',e.message)}
}
async function reject(){stopRing();if(call)await client.from('taha_messenger_calls').update({status:'rejected'}).eq('id',call.id);close()}
async function end(){if(call)await client.from('taha_messenger_calls').update({status:'ended'}).eq('id',call.id);close()}
async function start(mode,ctx){
 client=ctx.client;user=ctx.user;if(!ctx.conversationId||!ctx.contact?.user_id)throw new Error('Choisissez un contact et ouvrez sa discussion.');
 if(!navigator.mediaDevices?.getUserMedia||!window.RTCPeerConnection)throw new Error('Les appels nécessitent un navigateur récent en HTTPS.');
 if(!navigator.onLine)throw new Error('Aucune connexion Internet. Vérifiez le réseau puis réessayez.');
 try{side='caller';seen.clear();await prepare(mode);const offer=await pc.createOffer();await pc.setLocalDescription(offer);
 const {data,error}=await client.from('taha_messenger_calls').insert({conversation_id:ctx.conversationId,caller_id:user.id,callee_id:ctx.contact.user_id,mode,status:'ringing',offer:pc.localDescription.toJSON()}).select('*').single();if(error)throw error;call=data;watch();for(const c of pendingCandidates.splice(0))pushCandidate(c).catch(()=>{});show('Appel sortant','Appel '+(mode==='video'?'vidéo':'audio')+' vers '+ctx.contact.display_name+'…');setTimeout(()=>{if(call?.status==='ringing')end()},45000);
 }catch(e){close();throw e}
}
async function listen(ctx){
 client=ctx.client;user=ctx.user;if(incoming)client.removeChannel(incoming);
 const present=row=>{if(call||!row||row.status!=='ringing'||row.callee_id!==user.id)return;call=row;side='callee';show('Appel entrant','Un membre TAHA vous appelle en '+(call.mode==='video'?'vidéo':'audio')+'. Appuyez sur Répondre.',true);ring();try{if('Notification'in window&&Notification.permission==='granted')new Notification('Appel entrant TAHA',{body:'Un membre vous appelle. Ouvrez TAHA pour répondre.',tag:'taha-call-'+row.id})}catch(_){}};
 incoming=client.channel('taha-messenger-incoming-'+user.id).on('postgres_changes',{event:'INSERT',schema:'public',table:'taha_messenger_calls',filter:'callee_id=eq.'+user.id},e=>present(e.new)).subscribe();
 // Secours si Realtime manque un événement ou se reconnecte : rechercher les appels entrants en attente.
 const poll=async()=>{if(call||!user)return;const {data,error}=await client.from('taha_messenger_calls').select('*').eq('callee_id',user.id).eq('status','ringing').order('created_at',{ascending:false}).limit(1).maybeSingle();if(!error&&data)present(data)};
 await poll();ringPoll=setInterval(poll,2500);
}
window.tahaMessengerDirectCall=start;window.tahaMessengerListenCalls=listen;window.tahaMessengerEndDirectCall=end;
})();