(() => {
  let client=null,user=null,call=null,watcher=null,incoming=null,ringTimer=null,ringAudio=null,ringPoll=null;
  let jitsiApi=null,jitsiLoader=null,joining=false,overlay=null,side=null;
  const byId=id=>document.getElementById(id);
  const randomHex=bytes=>Array.from(crypto.getRandomValues(new Uint8Array(bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  function ui(){
    if(overlay)return overlay;
    overlay=document.createElement('div');overlay.id='tahaMessengerCallUi';overlay.hidden=true;
    overlay.innerHTML='<div class="tm-call-card"><h3 id="tmCallTitle">Appel TAHA MESSENGER</h3><p id="tmCallInfo">Connexion sécurisée entre membres TAHA</p><div id="tmJitsiMount" class="tm-jitsi-mount"><div class="tm-call-placeholder">Préparation de la salle audio/vidéo…</div></div><div id="tmIncomingActions" hidden><button id="tmAccept" type="button">Répondre</button><button id="tmReject" type="button">Refuser</button></div><div id="tmActiveActions" hidden><button id="tmOpenStandalone" type="button">↗ Ouvrir dans Safari / navigateur</button><button id="tmEnd" type="button">Terminer l’appel</button></div></div>';
    document.body.appendChild(overlay);
    overlay.querySelector('#tmAccept').onclick=accept;
    overlay.querySelector('#tmReject').onclick=reject;
    overlay.querySelector('#tmEnd').onclick=end;
    return overlay;
  }
  function show(title,info,incomingMode=false){
    const el=ui();el.hidden=false;
    el.querySelector('#tmCallTitle').textContent=title;
    el.querySelector('#tmCallInfo').textContent=info;
    el.querySelector('#tmIncomingActions').hidden=!incomingMode;
    el.querySelector('#tmActiveActions').hidden=incomingMode;
  }
  function stopRing(){
    if(ringTimer){clearInterval(ringTimer);ringTimer=null}
    // Keep the audio context alive: closing it here meant the next incoming
    // call tried to start sound without a fresh user gesture and was muted.
    if(ringPoll){clearInterval(ringPoll);ringPoll=null}
    if(navigator.vibrate)navigator.vibrate(0);
  }
  function unlockCallAudio(){
    try{
      const AudioCtx=window.AudioContext||window.webkitAudioContext;
      if(!AudioCtx)return;
      if(!ringAudio||ringAudio.state==='closed')ringAudio=new AudioCtx();
      if(ringAudio.state==='suspended')void ringAudio.resume();
      if('Notification'in window&&Notification.permission==='default'){
        void Notification.requestPermission().catch(()=>{});
      }
    }catch(_){}
  }
  // Unlock sound and notification permission on the first real interaction
  // with TAHA, before an incoming call arrives.
  ['pointerdown','touchstart','keydown'].forEach(type=>{
    document.addEventListener(type,unlockCallAudio,{passive:true});
  });
  function ring(){
    stopRing();
    const tick=()=>{
      try{
        const AudioCtx=window.AudioContext||window.webkitAudioContext;
        if(!AudioCtx)return;
        ringAudio=ringAudio||new AudioCtx();
        if(ringAudio.state==='suspended')void ringAudio.resume();
        if(ringAudio.state!=='running')return;
        const osc=ringAudio.createOscillator(),gain=ringAudio.createGain();
        osc.type='sine';osc.frequency.value=880;
        gain.gain.setValueAtTime(.0001,ringAudio.currentTime);
        gain.gain.exponentialRampToValueAtTime(.12,ringAudio.currentTime+.04);
        gain.gain.exponentialRampToValueAtTime(.0001,ringAudio.currentTime+.65);
        osc.connect(gain);gain.connect(ringAudio.destination);osc.start();osc.stop(ringAudio.currentTime+.7);
      }catch(_){}
      if(navigator.vibrate)navigator.vibrate([350,180,350]);
    };
    tick();ringTimer=setInterval(tick,1800);
  }
  async function loadJitsi(){
    if(window.JitsiMeetExternalAPI)return;
    if(jitsiLoader)return jitsiLoader;
    jitsiLoader=new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src='https://meet.jit.si/external_api.js';script.async=true;
      script.onload=()=>window.JitsiMeetExternalAPI?resolve():reject(new Error('Le service vidéo ne répond pas.'));
      script.onerror=()=>reject(new Error('Impossible de charger la salle vidéo. Vérifiez Internet.'));
      document.head.appendChild(script);
    });
    return jitsiLoader;
  }
  function close(){
    stopRing();
    if(watcher&&client)client.removeChannel(watcher);watcher=null;
    if(jitsiApi){try{jitsiApi.executeCommand('hangup');jitsiApi.dispose()}catch(_){}jitsiApi=null}
    joining=false;call=null;side=null;
    if(overlay){
      const mount=overlay.querySelector('#tmJitsiMount');
      if(mount)mount.innerHTML='<div class="tm-call-placeholder">Appel terminé.</div>';
      overlay.hidden=true;
    }
  }
  async function joinConference(row){
    if(joining||jitsiApi||!row||!(row.status==='accepted'||(side==='caller'&&row.status==='ringing')))return;
    joining=true;stopRing();
    show(row.status==='ringing'&&side==='caller'?'Appel sortant':'Appel accepté',row.status==='ringing'&&side==='caller'?'La salle est ouverte. Vous pouvez préparer votre caméra et votre microphone pendant que votre correspondant reçoit la sonnerie.':'La salle sécurisée se prépare. Appuyez sur « Rejoindre » et autorisez la caméra et le microphone.');
    const mount=ui().querySelector('#tmJitsiMount');
    mount.innerHTML='<div class="tm-call-placeholder">Connexion au service audio/vidéo…</div>';
    const initialInfo=ui().querySelector('#tmCallInfo');
    if(initialInfo)initialInfo.textContent='La salle TAHA se charge. Si la zone vidéo reste grise ou affiche une icône de fichier, utilisez « Ouvrir dans Safari / navigateur » pour rejoindre la même salle.';
    try{
      await loadJitsi();
      if(!call||call.id!==row.id)return;
      mount.innerHTML='';
      const roomName='taha-messenger-'+String(row.id).replace(/-/g,'')+'-'+randomHex(8);
      // The room identifier is shared through the call record so both sides join exactly the same room.
      const sharedRoom='taha-messenger-'+String(row.id).replace(/-/g,'');
      const standaloneButton=ui().querySelector('#tmOpenStandalone');
      if(standaloneButton){
        standaloneButton.textContent='↗ Si l’écran est gris : ouvrir l’appel dans Safari / navigateur';
        standaloneButton.onclick=()=>{
          const url='https://meet.jit.si/'+encodeURIComponent(sharedRoom);
          const opened=window.open(url,'_blank');
          const info=ui().querySelector('#tmCallInfo');
          if(opened){
            try{opened.opener=null}catch(_){}
            if(info)info.textContent='Même salle TAHA ouverte dans le navigateur. Autorisez le microphone et la caméra, puis appuyez sur Rejoindre. Ne terminez pas l’appel TAHA.';
          }else{
            if(info)info.textContent='Le navigateur a bloqué l’ouverture. Copiez le lien et ouvrez-le dans Chrome ou Safari : '+url;
            try{navigator.clipboard.writeText(url)}catch(_){}
          }
        };
      }
      const iframePermissions="camera *; microphone *; autoplay *; display-capture *; fullscreen *; speaker-selection *";
      const nativeAppend=mount.appendChild.bind(mount),nativeInsert=mount.insertBefore.bind(mount);
      const prepareFrame=node=>{
        if(node?.tagName==='IFRAME'){
          node.setAttribute('allow',iframePermissions);
          node.setAttribute('allowfullscreen','');
          node.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
          node.setAttribute('title','Appel TAHA audio et vidéo');
        }
        return node;
      };
      mount.appendChild=node=>nativeAppend(prepareFrame(node));
      mount.insertBefore=(node,before)=>nativeInsert(prepareFrame(node),before);
      jitsiApi=new window.JitsiMeetExternalAPI('meet.jit.si',{
        roomName:sharedRoom,parentNode:mount,width:'100%',height:'100%',lang:'fr',
        userInfo:{displayName:(user?.user_metadata?.full_name||user?.email||'Membre TAHA').slice(0,80)},
        configOverwrite:{
          prejoinConfig:{enabled:true,hideDisplayName:true},
          startWithAudioMuted:false,startWithVideoMuted:row.mode!=='video',
          disableDeepLinking:true,enableWelcomePage:false,
          disableScreensharing:false,desktopSharingFrameRate:{min:5,max:15},
          resolution:720, constraints:{video:{height:{ideal:720,max:720,min:180},width:{ideal:1280}}},
          toolbarButtons:row.mode==='video'?['microphone','camera','desktop','chat','raisehand','participants-pane','tileview']:['microphone','chat','raisehand','participants-pane']
        },
        interfaceConfigOverwrite:{MOBILE_APP_PROMO:false}
      });
      mount.appendChild=nativeAppend;mount.insertBefore=nativeInsert;
      const frame=mount.querySelector('iframe');
      if(frame){frame.setAttribute('allow',iframePermissions);frame.setAttribute('allowfullscreen','');frame.setAttribute('title','Appel TAHA audio et vidéo');}
      jitsiApi.addEventListener('videoConferenceJoined',()=>{
        show('Appel en cours','Vous êtes dans la salle. Vérifiez que votre caméra et votre microphone sont activés.');
      });
      jitsiApi.addEventListener('devicePermissionsChanged',e=>{
        const p=e?.permissions||{};
        if(p.audio?.state==='denied'||(row.mode==='video'&&p.video?.state==='denied')){
          const missing=[p.audio?.state==='denied'?'microphone':'',row.mode==='video'&&p.video?.state==='denied'?'caméra':''].filter(Boolean).join(' et ');
          const info=ui().querySelector('#tmCallInfo');
          if(info)info.textContent='Autorisation refusée pour le '+missing+'. Autorisez-la dans les réglages du navigateur et du téléphone, puis réessayez.';
        }
      });
      jitsiApi.addEventListener('cameraError',()=>{const n=ui().querySelector('#tmCallInfo');if(n)n.textContent='Caméra inaccessible. Vérifiez les autorisations et qu’aucune autre application ne l’utilise.'});
      jitsiApi.addEventListener('micError',()=>{const n=ui().querySelector('#tmCallInfo');if(n)n.textContent='Microphone inaccessible. Vérifiez les autorisations du navigateur et du téléphone.'});
      jitsiApi.addEventListener('readyToClose',()=>{if(call?.id===row.id){const n=ui().querySelector('#tmCallInfo');if(n)n.textContent='Vous avez quitté la salle. Utilisez « Terminer l’appel » pour clôturer.'}});
      jitsiApi.addEventListener('errorOccurred',()=>{const n=ui().querySelector('#tmCallInfo');if(n)n.textContent='Erreur de connexion à la salle. Vérifiez Internet et réessayez.'});
    }catch(e){
      mount.innerHTML='<div class="tm-call-placeholder">'+String(e?.message||'Impossible de démarrer l’appel.')+'</div>';
      const n=ui().querySelector('#tmCallInfo');if(n)n.textContent='La salle audio/vidéo n’a pas pu démarrer.';
    }finally{joining=false}
  }
  async function sync(row){
    if(!call||row.id!==call.id)return;
    call=row;
    if(row.status==='accepted'){stopRing();await joinConference(row)}
    if(['rejected','ended','missed'].includes(row.status)){
      show(row.status==='rejected'?'Appel refusé':'Appel terminé','La communication est terminée.');
      setTimeout(close,1000);
    }
  }
  function watch(){
    if(watcher&&client)client.removeChannel(watcher);
    watcher=client.channel('taha-messenger-call-'+call.id)
      .on('postgres_changes',{event:'*',schema:'public',table:'taha_messenger_calls',filter:'id=eq.'+call.id},e=>sync(e.new))
      .subscribe(async state=>{
        if(state==='SUBSCRIBED'&&call){
          const {data,error}=await client.from('taha_messenger_calls').select('*').eq('id',call.id).maybeSingle();
          if(!error&&data)await sync(data);
        }
      });
  }
  async function accept(){
    if(!call)return;
    try{
      stopRing();side='callee';
      const {data,error}=await client.from('taha_messenger_calls').update({status:'accepted'}).eq('id',call.id).eq('status','ringing').select('*').single();
      if(error||!data)throw error||new Error('Cet appel n’est plus disponible.');
      call=data;watch();await joinConference(data);
    }catch(e){show('Appel impossible',e.message,true)}
  }
  async function reject(){
    stopRing();
    if(call)await client.from('taha_messenger_calls').update({status:'rejected'}).eq('id',call.id);
    close();
  }
  async function end(){
    const current=call;
    if(current)await client.from('taha_messenger_calls').update({status:'ended'}).eq('id',current.id);
    close();
  }
  async function start(mode,ctx){
    client=ctx.client;user=ctx.user;
    if(!ctx.conversationId||!ctx.contact?.user_id)throw new Error('Choisissez un contact et ouvrez sa discussion.');
    if(!window.isSecureContext||!navigator.mediaDevices)throw new Error('Les appels nécessitent une page HTTPS et un navigateur autorisant caméra et microphone.');
    if(!navigator.onLine)throw new Error('Aucune connexion Internet. Vérifiez le réseau puis réessayez.');
    try{
      side='caller';
      const {data,error}=await client.from('taha_messenger_calls').insert({
        conversation_id:ctx.conversationId,caller_id:user.id,callee_id:ctx.contact.user_id,
        mode:mode==='audio'?'audio':'video',status:'ringing',
        caller_candidates:[],callee_candidates:[]
      }).select('*').single();
      if(error)throw error;
      call=data;watch();
      show('Appel sortant','Appel '+(mode==='video'?'vidéo':'audio')+' vers '+ctx.contact.display_name+'…');
      // Web Push alerts the callee even when TAHA is not currently open.
      void client.functions.invoke('taha-messenger-call-push',{body:{call_id:data.id}})
        .then(({data:pushData,error:pushError})=>{
          // Une réponse Web Push tardive ne doit jamais remplacer l’état de la salle
          // après que l’élève a accepté l’appel : Push et média sont deux services distincts.
          if(call?.id!==data.id||call.status!=='ringing')return;
          const info=ui().querySelector('#tmCallInfo');
          if(pushError){
            console.warn('TAHA Messenger background call notification failed:',pushError);
            if(info)info.textContent='Notification en arrière-plan non confirmée. Cela n’empêche pas l’appel si TAHA est ouvert.';
          }else if(Number(pushData?.delivered||0)>0){
            if(info)info.textContent='Notification en arrière-plan transmise à '+pushData.delivered+' appareil(s).';
          }else if(info){
            info.textContent='Notification en arrière-plan non activée sur le téléphone du correspondant. Il peut tout de même répondre si TAHA est ouvert.';
          }
        }).catch(error=>{
          console.warn('TAHA Messenger push:',error);
          if(call?.id===data.id&&call.status==='ringing'){
            const info=ui().querySelector('#tmCallInfo');
            if(info)info.textContent='Notification en arrière-plan indisponible. Gardez TAHA ouvert pour recevoir l’appel.';
          }
        });
      const info=ui().querySelector('#tmCallInfo');
      if(info)info.textContent='Appel envoyé. Préparation de votre caméra et de votre microphone pendant que votre correspondant reçoit la sonnerie.';
      // Ouvrir immédiatement la même salle partagée côté appelant : le professeur
      // voit l’écran de pré-connexion et peut autoriser ses appareils sans attendre
      // que l’élève réponde. Le correspondant rejoint cette salle après acceptation.
      void joinConference({...data,status:'accepted'});
      setTimeout(()=>{if(call?.id===data.id&&call.status==='ringing')end()},45000);
    }catch(e){close();throw e}
  }
  async function listen(ctx){
    client=ctx.client;user=ctx.user;
    if(incoming)client.removeChannel(incoming);
    const present=row=>{
      if(call||!row||row.status!=='ringing'||row.callee_id!==user.id)return;
      call=row;side='callee';
      show('Appel entrant','Un membre TAHA vous appelle en '+(row.mode==='video'?'vidéo':'audio')+'. Appuyez sur Répondre.',true);
      ring();
      try{if('Notification'in window&&Notification.permission==='granted')new Notification('Appel entrant TAHA',{body:'Un membre vous appelle. Ouvrez TAHA pour répondre.',tag:'taha-call-'+row.id})}catch(_){}
    };
    const poll=async()=>{
      if(call||!user)return;
      const {data,error}=await client.from('taha_messenger_calls').select('*').eq('callee_id',user.id).eq('status','ringing').order('created_at',{ascending:false}).limit(1).maybeSingle();
      if(!error&&data)present(data);
    };
    incoming=client.channel('taha-messenger-incoming-'+user.id)
      .on('postgres_changes',{event:'INSERT',schema:'public',table:'taha_messenger_calls',filter:'callee_id=eq.'+user.id},e=>present(e.new))
      .subscribe(state=>{
        if(state==='SUBSCRIBED')void poll();
        if(state==='CHANNEL_ERROR'||state==='TIMED_OUT'||state==='CLOSED'){
          // Polling remains active as a fallback when realtime reconnects.
          console.warn('TAHA incoming-call realtime state:',state);
        }
      });
    await poll();
    if(ringPoll)clearInterval(ringPoll);
    ringPoll=setInterval(poll,1000);
  }
  window.tahaMessengerDirectCall=start;
  window.tahaMessengerListenCalls=listen;
  window.tahaMessengerEndDirectCall=end;
})();