(() => {
  const SUPABASE_URL = 'https://wtxuzsycptlhzezfdulr.supabase.co';
  const SUPABASE_KEY = 'sb_publishable__H6smlWB3TYFqg1pAAxUMg_zUmTOYY0';
  const GATEWAY = SUPABASE_URL + '/functions/v1/call-join-gateway';
  let ctx = null, activeApi = null, activeRoom = null, activeIsHost = false, roomStatusTimer = null, conferenceJoined = false, nativeHandoffRoomId = null, callHistoryGuard = false;
  let callPanelOriginalParent = null, callPanelOriginalNextSibling = null;
  let initUserId = '', pollingTimer = null, jitsiLoader = null, messengerCallListenerUserId = '';
  let requestsInitialized = false, seenCallRequestIds = new Set(), callAudioContext = null;
  let masterclassWhatsappQueue = [];

  const byId = id => document.getElementById(id);
  const status = (id, message) => {
    const node = byId(id);
    if (node) node.textContent = message;
    if (id === 'tahaCallStudentStatus') {
      const boxStatus = byId('tahaStudentBoxCallStatus');
      if (boxStatus) boxStatus.textContent = message;
    }
  };
  const randomHex = bytes => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), b => b.toString(16).padStart(2, '0')).join('');
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const getToken = async () => {
    const result = await ctx.client.auth.getSession();
    const token = result.data?.session?.access_token;
    if (!token) throw new Error('Votre session a expiré. Reconnectez-vous.');
    return token;
  };
  async function gateway(body, needsAuth = true) {
    const headers = {'Content-Type':'application/json','apikey':SUPABASE_KEY};
    if (needsAuth) headers.Authorization = 'Bearer ' + await getToken();
    const response = await fetch(GATEWAY, {method:'POST',headers,body:JSON.stringify(body)});
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.error || 'Le service de salle est indisponible.');
    return data;
  }
  async function loadJitsi() {
    if (window.JitsiMeetExternalAPI) return;
    if (jitsiLoader) return jitsiLoader;
    jitsiLoader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://meet.jit.si/external_api.js';
      script.async = true;
      script.onload = () => {
        if (window.JitsiMeetExternalAPI) resolve();
        else { jitsiLoader = null; reject(new Error('Le service vidéo n’a pas répondu. Réessayez dans quelques instants.')); }
      };
      script.onerror = () => {
        jitsiLoader = null;
        script.remove();
        reject(new Error('Impossible de charger le service vidéo. Vérifiez votre connexion, puis réessayez.'));
      };
      document.head.appendChild(script);
    });
    return jitsiLoader;
  }
  function restoreCallPanel() {
    const panel = byId('tahaCallLivePanel');
    if (!panel) return;
    panel.hidden = true;
    panel.classList.remove('taha-call-live-overlay');
    if (callPanelOriginalParent) {
      if (callPanelOriginalNextSibling && callPanelOriginalNextSibling.parentNode === callPanelOriginalParent) {
        callPanelOriginalParent.insertBefore(panel, callPanelOriginalNextSibling);
      } else {
        callPanelOriginalParent.appendChild(panel);
      }
    }
    callPanelOriginalParent = null;
    callPanelOriginalNextSibling = null;
  }
  function showRoom(room, isHost) {
    activeRoom = room; activeIsHost = isHost; conferenceJoined = false;
    if (roomStatusTimer) { clearInterval(roomStatusTimer); roomStatusTimer = null; }
    const panel = byId('tahaCallLivePanel');
    const mount = byId('tahaCallJitsi');
    if (!panel || !mount) return;
    // Keep the current dashboard/lesson page mounted. Show the live call as an
    // in-place modal layer instead of navigating to a different section or resetting the app.
    if (!callPanelOriginalParent) {
      callPanelOriginalParent = panel.parentNode;
      callPanelOriginalNextSibling = panel.nextSibling;
    }
    if (panel.parentNode !== document.body) document.body.appendChild(panel);
    panel.classList.add('taha-call-live-overlay');
    panel.hidden = false;
    panel.classList.remove('taha-call-live-mini');
    // Le bouton Retour du navigateur minimise la salle au lieu de quitter la conférence.
    if (!callHistoryGuard) {
      try { history.pushState({tahaCallActive:true}, '', location.href); callHistoryGuard = true; } catch (_) {}
    }
    if (!window.__tahaCallPopstateBound) {
      window.__tahaCallPopstateBound = true;
      window.addEventListener('popstate', () => {
        if (!activeRoom) { callHistoryGuard = false; return; }
        const livePanel = byId('tahaCallLivePanel');
        const returnButton = byId('tahaCallReturnSite');
        if (livePanel && !livePanel.classList.contains('taha-call-live-mini')) {
          livePanel.classList.add('taha-call-live-mini');
          if (returnButton) returnButton.textContent = '↗ Revenir à l’appel';
          const targetId = ['admin','director','teacher'].includes(ctx?.profile?.role) ? 'dashboardOverview' : 'espace-eleves';
          document.getElementById(targetId)?.scrollIntoView({behavior:'smooth',block:'start'});
          status('tahaCallMediaStatus','Retour au site effectué. Votre appel reste connecté dans la fenêtre réduite.');
        }
        try { history.pushState({tahaCallActive:true}, '', location.href); callHistoryGuard = true; } catch (_) {}
      });
    }
    const returnSiteButton = byId('tahaCallReturnSite');
    if (returnSiteButton) {
      returnSiteButton.textContent = '↙ Retour au tableau de bord';
      returnSiteButton.setAttribute('aria-label','Retourner au site sans quitter l’appel audio/vidéo');
      returnSiteButton.onclick = () => {
        const mini = !panel.classList.contains('taha-call-live-mini');
        // Keep the same Jitsi iframe mounted: never hang up, dispose, or reload it.
        panel.classList.toggle('taha-call-live-mini', mini);
        returnSiteButton.textContent = mini ? '↗ Revenir à l’appel' : '↙ Tableau de bord (appel actif)';
        returnSiteButton.setAttribute('aria-label', mini
          ? 'Revenir à l’appel en plein écran sans le quitter'
          : 'Afficher le tableau de bord tout en maintenant l’appel audio et vidéo');
        if (mini) {
          const targetId = ['admin','director','teacher'].includes(ctx?.profile?.role) ? 'dashboardOverview' : 'espace-eleves';
          const target = document.getElementById(targetId);
          if (target) {
            try { history.replaceState(null, '', '#' + targetId); } catch (_) {}
            target.scrollIntoView({behavior:'smooth', block:'start'});
          }
          status('tahaCallMediaStatus','Le tableau de bord est affiché. La caméra, le microphone et la connexion de l’appel restent actifs dans la petite fenêtre. Touchez « Revenir à l’appel » pour agrandir la salle.');
        }
      };
    }
    byId('tahaCallEndRoom').hidden = !isHost;
    // Les commandes TAHA ne sont actives qu'après l'entrée réelle dans la conférence Jitsi.
    // Avant « Rejoindre », l'iframe de pré-connexion ne possède pas encore les pistes média.
    if (byId('tahaCallMicToggle')) byId('tahaCallMicToggle').disabled = true;
    if (byId('tahaCallCameraToggle')) byId('tahaCallCameraToggle').disabled = true;
    if (byId('tahaCallCameraFlip')) byId('tahaCallCameraFlip').disabled = true;
    if (byId('tahaCallShareScreen')) byId('tahaCallShareScreen').disabled = true;
    byId('tahaCallLeaveRoom').hidden = isHost;
    const pauseButton = byId('tahaCallPauseRoom');
    if (pauseButton) { pauseButton.hidden = false; pauseButton.textContent = '⏸ Mettre mon cours en pause'; pauseButton.dataset.paused = 'no'; }
    mount.innerHTML = '<div class="taha-call-loading">Vérification du microphone et de la caméra…</div>';
    status('tahaCallLiveTitle', room.title || 'Cours en direct');
    // Vérifier l'état de la séance afin que la fin décidée par le professeur
    // ferme aussi l'écran vidéo du téléphone de l'élève.
    roomStatusTimer = window.setInterval(async () => {
      if (activeRoom?.id !== room.id) { clearInterval(roomStatusTimer); roomStatusTimer = null; return; }
      try {
        const current = await ctx.client.from('taha_call_rooms').select('status').eq('id', room.id).maybeSingle();
        if (current.error || current.data?.status === 'live') return;
        if (roomStatusTimer) { clearInterval(roomStatusTimer); roomStatusTimer = null; }
        const closingApi = activeApi; activeApi = null;
        if (closingApi) { try { closingApi.executeCommand('hangup'); closingApi.dispose(); } catch (_) {} }
        restoreCallPanel();
        activeRoom = null; activeIsHost = false;
        status(isHost ? 'tahaCallAdminStatus' : 'tahaCallStudentStatus','Le professeur a terminé le cours. L’appel est fermé.');
      } catch (error) { console.warn('TAHA room status check failed', error); }
    }, 4000);
    // Ne pas demander getUserMedia sur l’origine TAHA avant Jitsi.
    // Sur iOS/Safari et dans les navigateurs intégrés, cet appel préalable peut être
    // refusé (permissions propres à l’origine ou absence de geste utilisateur) et
    // empêcher complètement l’ouverture de la salle. Jitsi demande les appareils
    // depuis son propre iframe, autorisé ci-dessous avant sa navigation.
    status('tahaCallMediaStatus','La salle va afficher l’écran de préparation. Appuyez sur « Rejoindre » dans cet écran, puis autorisez le microphone et la caméra. Si les commandes restent bloquées, ouvrez la salle dans le navigateur.');
    loadJitsi().then(() => {
      mount.innerHTML = '';
      if (activeApi) { try { activeApi.dispose(); } catch (_) {} activeApi = null; }
      // Le bouton hangup intégré de Jitsi permettait à un participant de quitter
      // la séance par erreur. La fin officielle passe par le bouton TAHA réservé
      // au responsable de la séance ; une fermeture inattendue sera reconnectée.
      const buttons = room.mode === 'audio'
        ? ['microphone','desktop','chat','raisehand','participants-pane']
        : ['microphone','camera','desktop','chat','raisehand','participants-pane','tileview'];
      const iframePermissions = "camera https://meet.jit.si; microphone https://meet.jit.si; autoplay https://meet.jit.si; display-capture https://meet.jit.si; fullscreen https://meet.jit.si; speaker-selection https://meet.jit.si";
      const micButton = byId('tahaCallMicToggle');
      const cameraButton = byId('tahaCallCameraToggle');
      const cameraFlipButton = byId('tahaCallCameraFlip');
      const directButton = byId('tahaCallOpenStandalone');
      const shareScreenButton = byId('tahaCallShareScreen');
      if (shareScreenButton) {
        // Même commande Jitsi pour l’administrateur et l’élève : laisser Jitsi
        // et le système décider si le partage est disponible sur cet appareil.
        shareScreenButton.hidden = false;
        shareScreenButton.disabled = true;
        shareScreenButton.textContent = '🖥️ Partage écran';
        shareScreenButton.setAttribute('aria-label','Partager mon écran avec les participants sans quitter le cours');
        shareScreenButton.onclick = () => {
          if (!activeApi || !conferenceJoined) {
            status('tahaCallMediaStatus','Rejoignez d’abord le cours et attendez la connexion complète avant de partager votre écran.');
            return;
          }
          const ua = navigator.userAgent || '';
          const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
          const canCapture = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
          if (!canCapture) {
            // Détecter la capacité réelle du navigateur : Safari 27+ sur iPhone prend
            // désormais en charge getDisplayMedia, contrairement aux versions iOS antérieures.
            // Ne jamais fermer la conférence ni basculer vers une autre application.
            status('tahaCallMediaStatus', isIOS
              ? 'Votre appel reste actif dans TAHA. Cette version de Safari/iOS ne propose pas encore le partage d’écran dans les sites web. Mettez iOS à jour vers une version qui prend en charge le partage Web, puis rechargez TAHA.'
              : 'Votre appel reste actif dans TAHA. Ce navigateur ne propose pas le partage d’écran intégré. Essayez un navigateur qui prend en charge getDisplayMedia, par exemple Chrome ou Edge sur ordinateur.');
            return;
          }
          try {
            activeApi.executeCommand('toggleShareScreen');
            status('tahaCallMediaStatus','Demande de partage envoyée. Choisissez « Tout l’écran » ou la fenêtre à partager. Le partage sera confirmé ici lorsqu’il démarrera. Le professeur et l’élève peuvent tous deux partager leur écran.');
          } catch (error) {
            status('tahaCallMediaStatus','Le partage d’écran est indisponible dans ce navigateur : ' + (error?.message || 'fonction non autorisée') + '. Vérifiez les autorisations du navigateur.');
          }
        };
      }
      let micMuted = false;
      let cameraMuted = room.mode === 'audio';
      if (micButton) { micButton.disabled = true; micButton.textContent = '🎙️ Micro (après connexion)'; micButton.setAttribute('aria-label','Le micro sera disponible après la connexion au cours'); }
      if (cameraButton) { cameraButton.disabled = true; cameraButton.textContent = room.mode === 'audio' ? 'Caméra indisponible' : '📷 Caméra (après connexion)'; cameraButton.setAttribute('aria-label','La caméra sera disponible après la connexion au cours'); }
      if (cameraFlipButton) { cameraFlipButton.hidden = room.mode === 'audio'; cameraFlipButton.disabled = true; }
      if (directButton) { directButton.hidden = false; directButton.textContent = '↗ Ouvrir dans Safari / navigateur (micro + caméra)'; directButton.onclick = () => { const url = 'https://meet.jit.si/' + encodeURIComponent(room.room_name); const opened = window.open(url, '_blank'); if (opened) { try { opened.opener = null; } catch (_) {} status('tahaCallMediaStatus','Salle ouverte directement dans le navigateur. Autorisez le microphone et la caméra pour meet.jit.si, puis appuyez sur Rejoindre.'); } else { status('tahaCallMediaStatus','Ouverture bloquée : utilisez le menu Partager de Safari ou copiez ce lien : ' + url); try { navigator.clipboard.writeText(url); } catch (_) {} } }; }
      if (micButton) micButton.onclick = () => {
        if (!activeApi || !conferenceJoined) return;
        try { activeApi.executeCommand('toggleAudio'); } catch (_) {}
      };
      if (cameraButton) cameraButton.onclick = () => {
        if (!activeApi || !conferenceJoined || room.mode === 'audio') return;
        try { activeApi.executeCommand('toggleVideo'); } catch (_) { status('tahaCallMediaStatus','Impossible de modifier la caméra. Vérifiez son autorisation sur le téléphone.'); }
      };
      if (cameraFlipButton) cameraFlipButton.onclick = () => {
        if (!activeApi || !conferenceJoined || room.mode === 'audio') return;
        try { activeApi.executeCommand('toggleCamera'); status('tahaCallMediaStatus','Changement de caméra demandé : avant / arrière.'); }
        catch (_) { status('tahaCallMediaStatus','Le changement de caméra n’est pas disponible sur cet appareil.'); }
      };
      // Jitsi crée son iframe lui-même. Poser "allow" après son insertion est trop tard :
      // le navigateur peut déjà avoir évalué Permissions Policy et bloqué caméra/micro.
      // Intercepter uniquement l'insertion dans ce conteneur pour définir les permissions AVANT navigation.
      const nativeAppend = mount.appendChild.bind(mount);
      const nativeInsert = mount.insertBefore.bind(mount);
      const prepareJitsiFrame = node => {
        if (node?.tagName === 'IFRAME') {
          node.setAttribute('allow', iframePermissions);
          node.setAttribute('allowusermedia', '');
          node.setAttribute('allowfullscreen', '');
          node.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
          node.setAttribute('title', 'Salle de cours TAHA Academy Online');
        }
        return node;
      };
      mount.appendChild = node => nativeAppend(prepareJitsiFrame(node));
      mount.insertBefore = (node, before) => nativeInsert(prepareJitsiFrame(node), before);
      activeApi = new window.JitsiMeetExternalAPI('meet.jit.si', {
        roomName: room.room_name,
        parentNode: mount,
        width: '100%',
        height: '100%',
        userInfo: {displayName: room.participant_name || ctx.student?.full_name || ctx.user?.email || 'TAHA Academy'},
        configOverwrite: {
          prejoinConfig: {enabled:true, hideDisplayName:false},
          // Keep the Jitsi pre-join screen so a real tap on « Rejoindre » can
          // trigger camera/microphone permission prompts on iOS and Android.
          startWithAudioMuted:false,
          startWithVideoMuted:room.mode === 'audio',
          disableDeepLinking:true,
          enableWelcomePage:false,
          enableLobbyChat:true,
          // Keep browser screen sharing available in both audio and video lessons.
          disableScreensharing:false,
          desktopSharingFrameRate:{min:5,max:15},
          resolution:720,
          constraints:{video:{height:{ideal:720,max:720,min:180},width:{ideal:1280}}},
          toolbarButtons:buttons
        },
        interfaceConfigOverwrite: {SHOW_JITSI_WATERMARK:false, SHOW_BRAND_WATERMARK:false, MOBILE_APP_PROMO:false}
      });
      // Restaure les méthodes natives après création du cadre; les permissions sont déjà posées.
      mount.appendChild = nativeAppend;
      mount.insertBefore = nativeInsert;
      const jitsiFrame = mount.querySelector('iframe');
      if (jitsiFrame) {
        jitsiFrame.setAttribute('allow', iframePermissions);
        jitsiFrame.setAttribute('allowusermedia', '');
        jitsiFrame.setAttribute('allowfullscreen', '');
        jitsiFrame.setAttribute('title', 'Salle de cours TAHA Academy Online');
      }
      activeApi.addEventListener('screenSharingStatusChanged', event => {
        const sharing = !!event?.on;
        if (shareScreenButton) shareScreenButton.textContent = sharing ? '■ Arrêter le partage écran' : '🖥️ Partage écran';
        status('tahaCallMediaStatus', sharing
          ? '✓ Partage écran actif : les participants de la salle, dont votre élève, doivent maintenant voir votre écran. L’appel audio/vidéo continue.'
          : 'Le partage écran est arrêté. L’appel audio/vidéo continue.');
      });
      activeApi.addEventListener('connectionFailed', event => {
        status('tahaCallMediaStatus','Connexion vidéo interrompue. Vérifiez Internet sur les deux appareils et essayez de rejoindre à nouveau. ' + (event?.message || ''));
      });
      activeApi.addEventListener('conferenceFailed', event => {
        status('tahaCallMediaStatus','La salle n’a pas pu établir la conférence. Vérifiez la connexion et les autorisations caméra/microphone. ' + (event?.message || event?.name || ''));
      });
      activeApi.addEventListener('videoConferenceJoined', () => {
        conferenceJoined = true;
        if (shareScreenButton) shareScreenButton.disabled = false;
        if (byId('tahaCallMicToggle')) byId('tahaCallMicToggle').disabled = false;
        if (byId('tahaCallCameraToggle')) byId('tahaCallCameraToggle').disabled = room.mode === 'audio';
        if (byId('tahaCallCameraFlip')) byId('tahaCallCameraFlip').disabled = room.mode === 'audio';
        status('tahaCallMediaStatus','Vous êtes connecté. Les commandes micro et caméra TAHA sont maintenant actives. Si le navigateur demande une autorisation, choisissez Autoriser.');
        if (isHost && room.room_password) {
          try { activeApi.executeCommand('password', room.room_password); } catch (_) {}
        }
      });
      activeApi.addEventListener('devicePermissionsChanged', event => {
        const permissions = event?.permissions || {};
        const blocked = [];
        const explain = reason => reason === 'policy' ? 'bloqué par les permissions de la fenêtre vidéo' : reason === 'browser' ? 'bloqué dans les réglages du navigateur' : reason === 'os' ? 'bloqué dans les réglages du téléphone' : 'refusé dans le navigateur';
        if (permissions.audio?.state === 'denied') blocked.push('microphone ' + explain(permissions.audio.reason));
        if (room.mode !== 'audio' && permissions.video?.state === 'denied') blocked.push('caméra ' + explain(permissions.video.reason));
        if (blocked.length) status('tahaCallMediaStatus','Accès impossible : ' + blocked.join(' ; ') + '. Autorisez les deux appareils pour TAHA / meet.jit.si, puis réessayez dans cette salle.');
        else if (permissions.audio?.state === 'granted' && (room.mode === 'audio' || permissions.video?.state === 'granted')) status('tahaCallMediaStatus','Autorisations du microphone' + (room.mode === 'audio' ? ' accordée.' : ' et de la caméra accordées.') + ' Vérifiez que les boutons micro et caméra sont activés.');
      });
      activeApi.addEventListener('cameraError', event => {
        status('tahaCallMediaStatus','La caméra ne démarre pas : ' + (event?.message || event?.type || 'autorisation ou appareil indisponible') + '. Autorisez la caméra dans les réglages du navigateur et du téléphone, puis réessayez.');
      });
      activeApi.addEventListener('micError', event => {
        status('tahaCallMediaStatus','Le microphone ne démarre pas : ' + (event?.message || event?.type || 'autorisation ou appareil indisponible') + '. Autorisez le microphone dans les réglages du navigateur et du téléphone, puis réessayez.');
      });
      activeApi.addEventListener('videoMuteStatusChanged', event => {
        cameraMuted = !!event.muted;
        if (cameraButton && room.mode !== 'audio') { cameraButton.textContent = cameraMuted ? '▶ Réactiver caméra' : '📷 Couper la caméra'; cameraButton.setAttribute('aria-label',cameraMuted ? 'Reprendre ma caméra' : 'Mettre ma caméra en pause'); }
        status('tahaCallMediaStatus',cameraMuted ? 'Votre caméra est coupée. Vous pouvez la réactiver.' : 'Votre caméra est activée.');
      });
      activeApi.addEventListener('audioMuteStatusChanged', event => {
        micMuted = !!event.muted;
        if (micButton) { micButton.textContent = micMuted ? '▶ Réactiver micro' : '🎙️ Couper le micro'; micButton.setAttribute('aria-label',micMuted ? 'Réactiver mon microphone' : 'Mettre mon microphone en pause'); }
        status('tahaCallMediaStatus',micMuted ? 'Votre microphone est coupé. Vous pouvez le réactiver.' : 'Votre microphone est activé.');
      });
            activeApi.addEventListener('participantJoined', event => {
        status('tahaCallMediaStatus','Un participant a rejoint le cours.');
      });
      activeApi.addEventListener('passwordRequired', () => {
        if (room.room_password) activeApi.executeCommand('password', room.room_password);
      });
      activeApi.addEventListener('videoConferenceLeft', async () => {
        conferenceJoined = false;
        if (shareScreenButton) shareScreenButton.disabled = true;
        if (byId('tahaCallMicToggle')) byId('tahaCallMicToggle').disabled = true;
        if (byId('tahaCallCameraToggle')) byId('tahaCallCameraToggle').disabled = true;
        if (byId('tahaCallCameraFlip')) byId('tahaCallCameraFlip').disabled = true;
        // Certains téléphones suspendent la WebView pendant un appel GSM.
        // Si Jitsi signale une sortie inattendue, reprendre la même salle si elle est toujours active.
        const roomId = room.id;
        if (nativeHandoffRoomId === roomId) return;
        window.setTimeout(async () => {
          if (activeRoom?.id !== roomId) return;
          try {
            const current = await ctx.client.from('taha_call_rooms')
              .select('id,status,room_name,room_password,mode,title,student_id,planned_duration_minutes')
              .eq('id', roomId).maybeSingle();
            if (current.data?.status === 'live' && activeRoom?.id === roomId) {
              if (activeApi) { try { activeApi.dispose(); } catch (_) {} activeApi = null; }
              status('tahaCallMediaStatus','La connexion a été interrompue par le téléphone. Retour automatique au cours…');
              showRoom({...room,...current.data}, isHost);
            }
          } catch (error) { console.warn('TAHA resume after conference leave', error); }
        }, 1200);
      });
      activeApi.addEventListener('readyToClose', async () => {
        if (nativeHandoffRoomId === room.id) return;
        const closingApi = activeApi;
        activeApi = null;
        if (closingApi) { try { closingApi.dispose(); } catch (_) {} }
        // Ne jamais marquer une séance comme terminée sur une simple fermeture
        // de fenêtre Jitsi. Seul le bouton « Terminer la séance » change le statut.
        try {
          const current = await ctx.client.from('taha_call_rooms')
            .select('id,status,room_name,room_password,mode,title,student_id,planned_duration_minutes')
            .eq('id', room.id).maybeSingle();
          if (current.data && current.data.status === 'live' && activeRoom?.id === room.id) {
            mount.innerHTML = '<p class="taha-call-loading">La connexion a été interrompue. Reconnexion au cours…</p>';
            window.setTimeout(() => {
              if (activeRoom?.id === room.id && !activeApi) showRoom({...room,...current.data}, isHost);
            }, 1800);
            return;
          }
        } catch (error) {
          console.warn('TAHA call status check failed after Jitsi closed', error);
        }
        mount.innerHTML = '<p class="taha-call-ended">La séance est terminée.</p>';
      });
      activeApi.addEventListener('errorOccurred', event => {
        if (byId('tahaCallMicToggle')) byId('tahaCallMicToggle').disabled = true;
        if (byId('tahaCallCameraToggle')) byId('tahaCallCameraToggle').disabled = true;
        status('tahaCallMediaStatus','La salle rencontre une erreur de connexion. Vérifiez Internet, puis quittez et rejoignez de nouveau la salle.');
        
      });
    }).catch(error => {
      const directButton = byId('tahaCallOpenStandalone');
      if (directButton) { directButton.hidden = false; directButton.textContent = '↻ Réessayer la salle'; directButton.onclick = () => showRoom(room,isHost); }
      const reason = error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError'
        ? 'Accès refusé. Autorisez le microphone et la caméra pour TAHA et la salle intégrée dans les réglages du navigateur et du téléphone, puis réessayez.'
        : error?.name === 'NotFoundError'
          ? 'Aucun microphone ou aucune caméra compatible détecté sur cet appareil.'
          : 'Impossible de charger la salle vidéo : ' + (error?.message || 'vérifiez la connexion et réessayez.');
      status('tahaCallMediaStatus',reason);
      mount.innerHTML = '<p class="taha-call-error">' + escapeHtml(reason) + '</p>';
    });
  }
  async function createRoom(event) {
    event.preventDefault();
    const form = event.currentTarget, button = form.querySelector('button[type=submit]');
    if (button) button.disabled = true;
    try {
      const values = new FormData(form);
      const roomName = 'taha-academy-' + randomHex(24);
      const password = randomHex(12);
      const roomPayload = {
        title:String(values.get('title') || '').trim(),
        student_id:values.get('student_id') || null,
        room_name:roomName,
        room_password:password,
        mode:values.get('mode') || 'video',
        status:'scheduled',
        scheduled_at:values.get('scheduled_at') || null,
        planned_duration_minutes:(Number(values.get('duration_hours') || 0) * 60) + Number(values.get('duration_extra_minutes') || 0),
        created_by:ctx.user.id
      };
      if (!roomPayload.title) throw new Error('Donnez un titre au cours.');
      const hours = Number(values.get('duration_hours'));
      const minutes = Number(values.get('duration_extra_minutes'));
      if (!Number.isInteger(hours) || hours < 0 || hours > 24 || !Number.isInteger(minutes) || minutes < 0 || minutes > 59) throw new Error('Choisissez une durée valide en heures et en minutes.');
      if (roomPayload.planned_duration_minutes < 1 || roomPayload.planned_duration_minutes > 1440) throw new Error('La durée totale doit être comprise entre 1 minute et 24 heures.');
      const inserted = await ctx.client.from('taha_call_rooms').insert(roomPayload).select('id,title,room_name,room_password,mode,status,scheduled_at,student_id,planned_duration_minutes').single();
      if (inserted.error || !inserted.data) throw inserted.error || new Error('Impossible de créer la salle.');
      const token = randomHex(32);
      const invite = await ctx.client.from('taha_call_invites').insert({
        call_room_id:inserted.data.id, invite_token:token, created_by:ctx.user.id,
        expires_at:new Date(Date.now() + 7*24*60*60*1000).toISOString()
      });
      if (invite.error) throw invite.error;
      const link = location.origin + '/?call=' + token + '#espace-eleves';
      byId('tahaCallInviteLink').value = link;
      byId('tahaCallInviteActions').hidden = false;
      byId('tahaCallInviteWhatsapp').href = 'https://wa.me/?text=' + encodeURIComponent('Bonjour, voici le lien de votre cours TAHA Academy Online : ' + link);
      status('tahaCallAdminStatus','Salle créée. Partagez le lien avec l’élève. Les élèves devront se connecter à leur compte TAHA et demander l’accès.');
      form.reset();
      await loadAdminRooms();
    } catch (error) {
      status('tahaCallAdminStatus',error.message || 'Erreur lors de la création de la salle.');
    } finally { button.disabled = false; }
  }

  function getActiveStudentRows() {
    return (window.tahaAdminStudents || []).filter(student => student.status === 'active');
  }
  function normalizeWaPhone(student) {
    let phone = String(student.guardian_phone || student.phone || student.whatsapp || '').replace(/\D/g,'');
    if (phone.startsWith('00')) phone = phone.slice(2);
    if (phone.length === 9 && /^[37]/.test(phone)) phone = '221' + phone;
    return phone;
  }
  function renderMasterclassRecipients() {
    const box = byId('tahaMasterclassRecipients');
    if (!box) return;
    const students = getActiveStudentRows();
    box.innerHTML = students.map(student => {
      const phone = normalizeWaPhone(student);
      return '<label class="taha-masterclass-recipient"><input type="checkbox" value="' + escapeHtml(student.id) + '" data-wa-phone="' + escapeHtml(phone) + '" ' + (phone ? '' : 'disabled') + '><span>' + escapeHtml(student.full_name || student.first_name || 'Élève') + '</span>' + (!phone ? '<small>WhatsApp manquant</small>' : '') + '</label>';
    }).join('') || '<p>Aucun élève actif trouvé.</p>';
    const all = byId('tahaMasterclassSelectAll');
    if (all) all.checked = false;
  }
  async function ensureMasterclassRoomAndInvite() {
    if (!ctx?.client || !ctx?.user || !['admin','director','teacher'].includes(ctx.profile?.role)) {
      throw new Error('Connectez-vous avec le compte administrateur TAHA.');
    }
    let {data:room,error:roomError} = await ctx.client.from('taha_call_rooms')
      .select('id,title,room_name,room_password,mode,status,scheduled_at,student_id,planned_duration_minutes')
      .eq('title','Cours magistral').is('student_id',null).neq('status','ended')
      .order('created_at',{ascending:false}).limit(1).maybeSingle();
    if (roomError) throw roomError;
    if (!room) {
      const roomName = 'taha-academy-masterclass-' + randomHex(24);
      const created = await ctx.client.from('taha_call_rooms').insert({
        title:'Cours magistral',
        student_id:null,
        room_name:roomName,
        room_password:randomHex(12),
        mode:'video',
        status:'scheduled',
        planned_duration_minutes:120,
        created_by:ctx.user.id
      }).select('id,title,room_name,room_password,mode,status,scheduled_at,student_id,planned_duration_minutes').single();
      if (created.error || !created.data) throw created.error || new Error('Impossible de préparer la salle du cours magistral.');
      room = created.data;
    }
    let {data:invite,error:inviteError} = await ctx.client.from('taha_call_invites')
      .select('id,invite_token,expires_at,revoked_at')
      .eq('call_room_id',room.id).is('revoked_at',null)
      .gt('expires_at',new Date().toISOString())
      .order('created_at',{ascending:false}).limit(1).maybeSingle();
    if (inviteError) throw inviteError;
    if (!invite) {
      const token = randomHex(32);
      const createdInvite = await ctx.client.from('taha_call_invites').insert({
        call_room_id:room.id,
        invite_token:token,
        created_by:ctx.user.id,
        expires_at:new Date(Date.now()+30*24*60*60*1000).toISOString()
      }).select('id,invite_token,expires_at,revoked_at').single();
      if (createdInvite.error || !createdInvite.data) throw createdInvite.error || new Error('Impossible de créer le lien du cours magistral.');
      invite = createdInvite.data;
    }
    return {room,invite};
  }
  async function refreshMasterclassLink() {
    const linkNode = byId('tahaMasterclassAccessLink');
    if (!ctx || !linkNode) return false;
    linkNode.dataset.ready = 'no';
    try {
      const {room,invite} = await ensureMasterclassRoomAndInvite();
      linkNode.href = location.origin + '/?espace=eleve&call=' + encodeURIComponent(invite.invite_token) + '#espace-eleves';
      linkNode.dataset.ready = 'yes';
      linkNode.dataset.roomId = room.id;
      return true;
    } catch (error) {
      linkNode.dataset.ready = 'no';
      status('tahaMasterclassPushStatus','Préparation du lien impossible : ' + (error.message || 'erreur inconnue'));
      return false;
    }
  }
  async function sendMasterclassWhatsApp() {
    const linkNode = byId('tahaMasterclassAccessLink');
    const chosen = Array.from(byId('tahaMasterclassRecipients')?.querySelectorAll('input[type=checkbox]:checked') || []);
    if (!chosen.length) return status('tahaMasterclassPushStatus','Cochez au moins un élève à inviter.');
    if (!linkNode?.href || linkNode.dataset.ready !== 'yes') {
      const ready = await refreshMasterclassLink();
      if (!ready) return;
    }
    const message = 'Bonjour, votre professeur vous invite au Cours magistral de TAHA ACADEMY. Ouvrez ce lien : ' + linkNode.href + ' puis connectez-vous avec votre code élève. Votre demande sera envoyée au professeur, qui acceptera votre entrée dans la salle audio/vidéo.';
    masterclassWhatsappQueue = chosen.map(input => ({
      name:input.closest('label')?.querySelector('span')?.textContent?.trim() || 'Élève',
      url:'https://wa.me/' + input.dataset.waPhone + '?text=' + encodeURIComponent(message)
    }));
    const next = byId('tahaMasterclassNextWhatsApp');
    if (next) next.hidden = false;
    openNextMasterclassWhatsApp();
  }
  function openNextMasterclassWhatsApp() {
    const next = byId('tahaMasterclassNextWhatsApp');
    if (!masterclassWhatsappQueue.length) {
      if (next) next.hidden = true;
      status('tahaMasterclassPushStatus','Toutes les conversations WhatsApp sélectionnées ont été ouvertes. Dans chacune, appuyez sur « Envoyer » pour transmettre le lien.');
      return;
    }
    const item = masterclassWhatsappQueue.shift();
    const tab = window.open(item.url,'_blank');
    if (!tab) {
      masterclassWhatsappQueue.unshift(item);
      status('tahaMasterclassPushStatus','Le navigateur a bloqué WhatsApp. Autorisez les fenêtres surgissantes pour TAHA, puis appuyez sur « Ouvrir le prochain WhatsApp ».');
      if (next) { next.hidden = false; next.textContent = 'Réessayer WhatsApp'; }
      return;
    }
    if (next) {
      next.hidden = masterclassWhatsappQueue.length === 0;
      next.textContent = 'Ouvrir le prochain WhatsApp (' + masterclassWhatsappQueue.length + ' restant(s))';
    }
    status('tahaMasterclassPushStatus','Conversation WhatsApp ouverte pour ' + item.name + '. Appuyez sur « Envoyer » dans WhatsApp.' + (masterclassWhatsappQueue.length ? ' Puis revenez ici et ouvrez le prochain contact.' : ''));
  }
    async function notifyMasterclassStarted(room) {
    const session = await ctx.client.auth.getSession();
    const token = session.data?.session?.access_token;
    if (!token) throw new Error('Session TAHA expirée. Reconnectez-vous pour prévenir les élèves.');
    const response = await fetch(SUPABASE_URL + '/functions/v1/taha-spiritual-push', {
      method:'POST',
      headers:{'Content-Type':'application/json','apikey':SUPABASE_KEY,'Authorization':'Bearer '+token},
      body:JSON.stringify({action:'masterclass_started',room_id:room.id})
    });
    const result = await response.json().catch(()=>({}));
    if (!response.ok || !result.ok) throw new Error(result.error || 'Le service de notifications n’a pas confirmé l’envoi.');
    return result;
  }
  async function notifyIndividualCallStarted(room) {
    const session = await ctx.client.auth.getSession();
    const token = session.data?.session?.access_token;
    if (!token) throw new Error('Session TAHA expirée. Reconnectez-vous.');
    const response = await fetch(SUPABASE_URL + '/functions/v1/taha-call-push', {
      method:'POST',
      headers:{'Content-Type':'application/json','apikey':SUPABASE_KEY,'Authorization':'Bearer '+token},
      body:JSON.stringify({room_id:room.id})
    });
    const result = await response.json().catch(()=>({}));
    if (!response.ok || !result.ok) throw new Error(result.error || 'Envoi de l’appel impossible.');
    return result;
  }
  async function startRoom(room) {
    try {
      const firstStart = room.status !== 'live';
      const update = await ctx.client.from('taha_call_rooms').update({status:'live',started_at:firstStart?new Date().toISOString():undefined}).eq('id',room.id);
      if (update.error) throw update.error;
      room.status = 'live';
      showRoom(room,true);
      let notice = '';
      if (firstStart && room.title === 'Cours magistral' && !room.student_id) {
        try {
          const push = await notifyMasterclassStarted(room);
          notice = push.delivered > 0
            ? ' Notification push acceptée pour '+push.delivered+' appareil(s) sur '+push.eligibleAccounts+' comptes élèves/parents.'
            : ' Aucun appareil élève/parent n’a encore activé les notifications push.';
        } catch (pushError) {
          notice = ' Le cours est ouvert, mais l’envoi des notifications a échoué : '+(pushError.message||'erreur inconnue');
        }
      }
      if (firstStart && room.student_id) {
        try {
          const push = await notifyIndividualCallStarted(room);
          notice = push.delivered > 0
            ? ' Appel envoyé : notification acceptée sur '+push.delivered+' appareil(s) lié(s) à cet élève.'
            : ' Appel ouvert, mais aucun téléphone de cet élève/parent n’a activé les notifications.';
        } catch (pushError) {
          notice = ' Appel ouvert, mais notification non envoyée : '+(pushError.message||'erreur inconnue');
        }
      }
      status('tahaCallAdminStatus','Cours lancé. Restez dans la salle pour accueillir les élèves.'+notice);
      await loadAdminRooms();
    } catch (error) { status('tahaCallAdminStatus',error.message || 'Impossible de lancer le cours.'); }
  }
  window.tahaStartMasterclass = async function() {
    const button = byId('tahaMasterclassStartButton');
    if (!ctx || !['admin','director','teacher'].includes(ctx.profile?.role)) return status('tahaMasterclassPushStatus','Connectez-vous avec le compte administrateur TAHA.');
    if (button) { button.disabled = true; button.textContent = 'Préparation du cours…'; }
    try {
      const {room,invite} = await ensureMasterclassRoomAndInvite();
      const linkNode = byId('tahaMasterclassAccessLink');
      if (linkNode) {
        linkNode.href = location.origin + '/?espace=eleve&call=' + encodeURIComponent(invite.invite_token) + '#espace-eleves';
        linkNode.dataset.ready = 'yes';
        linkNode.dataset.roomId = room.id;
      }
      await startRoom(room);
    } catch (error) {
      status('tahaMasterclassPushStatus','Démarrage impossible : ' + (error.message || 'erreur inconnue'));
    } finally {
      if (button) { button.disabled = false; button.textContent = '🎥 Démarrer le cours et prévenir les élèves'; }
    }
  };
  async function endRoom() {
    if (!activeRoom || !activeIsHost) return;
    if (!confirm('Terminer cette séance pour tous les participants ?')) return;
    try {
      const reusableMasterclass = activeRoom.title === 'Cours magistral' && !activeRoom.student_id;
      const result = await ctx.client.from('taha_call_rooms').update({
        status:reusableMasterclass ? 'scheduled' : 'ended',
        ended_at:new Date().toISOString()
      }).eq('id',activeRoom.id);
      if (result.error) throw result.error;
      if (roomStatusTimer) { clearInterval(roomStatusTimer); roomStatusTimer = null; }
      if (activeApi) { try { activeApi.executeCommand('hangup'); activeApi.dispose(); } catch (_) {} activeApi = null; }
      restoreCallPanel();
      status('tahaCallAdminStatus','Cours terminé pour tous les participants.');
      await loadAdminRooms();
    } catch (error) { status('tahaCallAdminStatus',error.message || 'Impossible de terminer la séance.'); }
  }
  async function leaveRoom() {
    if (activeIsHost || !activeRoom) return;
    if (!confirm('Quitter ce cours maintenant ? Le professeur et les autres participants pourront continuer.')) return;
    if (roomStatusTimer) { clearInterval(roomStatusTimer); roomStatusTimer = null; }
    const leavingApi = activeApi;
    activeApi = null;
    if (leavingApi) { try { leavingApi.executeCommand('hangup'); leavingApi.dispose(); } catch (_) {} }
    byId('tahaCallLivePanel').hidden = true;
    status('tahaCallStudentStatus','Vous avez quitté le cours. Le professeur peut continuer avec les autres participants.');
    activeRoom = null;
    callHistoryGuard = false;
  }
  function toggleCoursePause() {
    if (!activeApi) return;
    const button = byId('tahaCallPauseRoom');
    const paused = button?.dataset.paused === 'yes';
    try {
      activeApi.executeCommand('toggleAudio');
      if (activeRoom?.mode !== 'audio') activeApi.executeCommand('toggleVideo');
      if (button) {
        button.dataset.paused = paused ? 'no' : 'yes';
        button.textContent = paused ? '⏸ Mettre mon cours en pause' : '▶ Reprendre mon cours';
      }
      status('tahaCallMediaStatus', paused
        ? 'Votre micro et votre caméra sont réactivés.'
        : 'Votre micro et votre caméra sont en pause. Le cours continue pour les autres participants.');
    } catch (error) {
      status('tahaCallMediaStatus','Impossible de modifier la pause audio/vidéo. Réessayez.');
    }
  }
  async function archiveRoom(roomId) {
    const room = window.tahaCallRoomsCache?.find(item => item.id === roomId);
    if (!room) return status('tahaCallAdminStatus','Salle introuvable. Actualisez la liste.');
    const wasLive = room.status === 'live';
    const prompt = wasLive
      ? 'Terminer maintenant cette séance pour tous les participants et retirer définitivement cette salle de la liste ?'
      : 'Retirer directement la salle « ' + room.title + ' » de la liste ? Elle sera archivée.';
    if (!confirm(prompt)) return;
    try {
      const archived = await ctx.client.from('taha_call_rooms')
        .update({status:'ended',ended_at:new Date().toISOString()})
        .eq('id',roomId);
      if (archived.error) throw archived.error;
      // Revoke every invitation for this room so nobody can join after it is archived.
      const revoked = await ctx.client.from('taha_call_invites')
        .update({revoked_at:new Date().toISOString()})
        .eq('call_room_id',roomId).is('revoked_at',null);
      if (revoked.error) throw revoked.error;
      if (activeRoom?.id === roomId) {
        if (activeApi) { try { activeApi.executeCommand('hangup'); activeApi.dispose(); } catch (_) {} activeApi = null; }
        if (byId('tahaCallLivePanel')) byId('tahaCallLivePanel').hidden = true;
        activeRoom = null;
        activeIsHost = false;
      }
      status('tahaCallAdminStatus',wasLive
        ? 'Séance terminée pour tous et salle retirée de la liste. Les données des élèves sont conservées.'
        : 'Salle retirée de la liste. Les données des élèves sont conservées.');
      await loadAdminRooms();
    } catch (error) {
      status('tahaCallAdminStatus','Impossible de terminer et retirer cette salle : ' + (error.message || 'erreur inconnue'));
    }
  }
  async function loadAdminRooms() {
    if (!ctx || !['admin','director','teacher'].includes(ctx.profile.role)) return;
    const box = byId('tahaCallRoomList');
    if (!box) return;
    const result = await ctx.client.from('taha_call_rooms')
      .select('id,title,room_name,room_password,mode,status,scheduled_at,student_id,planned_duration_minutes')
      .neq('status','ended').order('created_at',{ascending:false}).limit(30);
    if (result.error) { box.textContent = 'Impossible de charger les salles : ' + result.error.message; return; }
    window.tahaCallRoomsCache = result.data || [];
    box.innerHTML = (result.data || []).map(room =>
      '<article class="taha-call-room-card"><div><b>' + escapeHtml(room.title) + '</b><small>' +
      (room.mode === 'audio' ? 'Audio' : 'Audio + vidéo') + ' · ' + escapeHtml(room.status) +
      (room.scheduled_at ? ' · ' + escapeHtml(new Date(room.scheduled_at).toLocaleString()) : '') +
      '</small></div><div class="taha-call-request-actions"><button type="button" data-call-start="' + room.id + '">' + (room.status === 'live' ? 'Ouvrir la salle' : 'Lancer le cours') + '</button>' +
      (room.title === 'Cours magistral' && !room.student_id ? '<button type="button" data-call-mode="' + room.id + '">' + (room.mode === 'audio' ? 'Passer en vidéo' : 'Passer en audio') + '</button>' : '') +
      '<button type="button" class="taha-call-delete-room" data-call-delete="' + room.id + '" aria-label="Archiver cette salle" title="Archiver cette salle">⋮ Supprimer</button>' +
      '</div></article>'
    ).join('') || '<p>Aucune salle active. Créez votre première séance ci-dessus.</p>';
    box.querySelectorAll('[data-call-start]').forEach(button => button.addEventListener('click',() => {
      const room = (result.data || []).find(x => x.id === button.dataset.callStart);
      if (room) startRoom(room);
    }));
    box.querySelectorAll('[data-call-delete]').forEach(button => button.addEventListener('click',async() => {
      button.disabled = true;
      await archiveRoom(button.dataset.callDelete);
      button.disabled = false;
    }));
    box.querySelectorAll('[data-call-mode]').forEach(button => button.addEventListener('click',async() => {
      button.disabled = true;
      const room = (result.data || []).find(x => x.id === button.dataset.callMode);
      if (!room) return;
      const nextMode = room.mode === 'audio' ? 'video' : 'audio';
      const changed = await ctx.client.from('taha_call_rooms').update({mode:nextMode}).eq('id',room.id);
      if (changed.error) { status('tahaCallAdminStatus','Impossible de changer le mode : ' + changed.error.message); button.disabled = false; return; }
      status('tahaCallAdminStatus','Cours magistral réglé en mode ' + (nextMode === 'audio' ? 'audio uniquement' : 'audio et vidéo') + '.');
      await loadAdminRooms();
    }));
  }
  function playCallAlert() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      callAudioContext = callAudioContext || new AudioContextClass();
      if (callAudioContext.state === 'suspended') callAudioContext.resume();
      const now = callAudioContext.currentTime;
      // Sonnerie originale TAHA, mélodie instrumentale d'inspiration orientale.
      // Aucun verset ni récitation coranique n'est utilisé comme alarme.
      const notes = [659,784,988,1175,988,784,659,784,988,1318,1175,988,784,659];
      notes.forEach((frequency, index) => {
        const offset = index * 0.19;
        const oscillator = callAudioContext.createOscillator();
        const gain = callAudioContext.createGain();
        oscillator.type = 'triangle';
        oscillator.frequency.setValueAtTime(frequency, now + offset);
        gain.gain.setValueAtTime(0.0001, now + offset);
        gain.gain.exponentialRampToValueAtTime(0.34, now + offset + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.18);
        oscillator.connect(gain); gain.connect(callAudioContext.destination);
        oscillator.start(now + offset); oscillator.stop(now + offset + 0.19);
      });
      try { if (navigator.vibrate) navigator.vibrate([900,220,900,220,1400]); } catch (_) {}
    } catch (_) {}
  }
  async function enableCallAlerts(statusId = 'tahaCallAlertStatus') {
    const say = message => status(statusId, message);
    try {
      if (!ctx?.user) throw new Error('Connectez-vous à votre compte TAHA avant d’activer les appels.');
      if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
        throw new Error('Les appels en arrière-plan ne sont pas pris en charge par ce navigateur. Installez TAHA sur l’écran d’accueil et utilisez un navigateur compatible.');
      }
      const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const installed = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
      if (isIOS && !installed) throw new Error('Sur iPhone, ajoutez d’abord TAHA à l’écran d’accueil, ouvrez son icône, puis activez les appels.');
      let permission = Notification.permission;
      if (permission !== 'granted') permission = await Notification.requestPermission();
      if (permission !== 'granted') throw new Error('Autorisez les notifications TAHA dans les réglages du téléphone.');
      const registration = await navigator.serviceWorker.register('/service-worker.js');
      const ready = await navigator.serviceWorker.ready;
      const keyResponse = await fetch(SUPABASE_URL + '/functions/v1/taha-spiritual-push?action=public-key', {headers:{apikey:SUPABASE_KEY}});
      const keyData = await keyResponse.json().catch(() => ({}));
      if (!keyResponse.ok || !keyData.publicKey) throw new Error('Clé de notification indisponible.');
      const b64 = keyData.publicKey, pad = '='.repeat((4 - b64.length % 4) % 4);
      const raw = atob(b64.replace(/-/g,'+').replace(/_/g,'/') + pad);
      const applicationServerKey = Uint8Array.from(raw, c => c.charCodeAt(0));
      const session = await ctx.client.auth.getSession();
      const token = session.data?.session?.access_token;
      if (!token) throw new Error('Session TAHA expirée. Reconnectez-vous.');
      const headers = {'Content-Type':'application/json','apikey':SUPABASE_KEY,'Authorization':'Bearer '+token};
      let subscription = await ready.pushManager.getSubscription();
      let renewedSubscription = false;
      if (subscription) {
        const currentKey = subscription.options?.applicationServerKey;
        const currentBytes = currentKey ? new Uint8Array(currentKey) : null;
        const keyMatches = !!currentBytes && currentBytes.length === applicationServerKey.length && currentBytes.every((byte,index)=>byte===applicationServerKey[index]);
        if (!keyMatches) {
          const removed = await fetch(SUPABASE_URL+'/functions/v1/taha-spiritual-push',{method:'POST',headers,body:JSON.stringify({action:'unsubscribe',endpoint:subscription.endpoint})});
          const removedData = await removed.json().catch(()=>({}));
          if (!removed.ok || !removedData.ok) throw new Error(removedData.error||'Impossible de renouveler l’ancienne inscription aux appels.');
          if (!await subscription.unsubscribe()) throw new Error('Impossible de renouveler cette inscription aux notifications.');
          subscription = null;
          renewedSubscription = true;
        }
      }
      if (!subscription) subscription = await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
      const saved = await fetch(SUPABASE_URL + '/functions/v1/taha-spiritual-push', {
        method:'POST',
        headers,
        body:JSON.stringify({action:'subscribe',subscription:subscription.toJSON()})
      });
      const savedData = await saved.json().catch(() => ({}));
      if (!saved.ok || !savedData.subscribed) throw new Error(savedData.error || 'Impossible d’enregistrer ce téléphone pour les appels.');
      const sendDeviceTest = async () => {
        const response = await fetch(SUPABASE_URL + '/functions/v1/taha-spiritual-push', {
          method:'POST',headers,body:JSON.stringify({action:'test_push',endpoint:subscription.endpoint})
        });
        const data = await response.json().catch(()=>({}));
        if (!response.ok || !data.ok) throw new Error(data.error||'Le test de notification a échoué.');
        return data;
      };
      let testData = await sendDeviceTest();
      if (Number(testData.accepted||0)<1 && !renewedSubscription) {
        const removed = await fetch(SUPABASE_URL+'/functions/v1/taha-spiritual-push',{method:'POST',headers,body:JSON.stringify({action:'unsubscribe',endpoint:subscription.endpoint})});
        const removedData = await removed.json().catch(()=>({}));
        if (!removed.ok || !removedData.ok) throw new Error(removedData.error||'Impossible de renouveler cette inscription.');
        if (!await subscription.unsubscribe()) throw new Error('Le téléphone n’a pas pu renouveler son inscription.');
        subscription = await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey});
        const savedAgain = await fetch(SUPABASE_URL+'/functions/v1/taha-spiritual-push',{method:'POST',headers,body:JSON.stringify({action:'subscribe',subscription:subscription.toJSON()})});
        const savedAgainData = await savedAgain.json().catch(()=>({}));
        if (!savedAgain.ok || !savedAgainData.subscribed) throw new Error(savedAgainData.error||'La nouvelle inscription n’a pas pu être enregistrée.');
        const refresh = await fetch(SUPABASE_URL+'/functions/v1/taha-spiritual-push',{method:'POST',headers,body:JSON.stringify({action:'refresh'})});
        const refreshData = await refresh.json().catch(()=>({}));
        if (!refresh.ok || !refreshData.ok) throw new Error(refreshData.error||'Les rappels ne peuvent pas être reprogrammés.');
        renewedSubscription = true;
        testData = await sendDeviceTest();
      }
      if (!Number(testData.accepted||0)) throw new Error('Le service push refuse encore cet appareil. Vérifiez les autorisations de notifications du téléphone puis réessayez.');
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) { callAudioContext = callAudioContext || new AudioContextClass(); await callAudioContext.resume(); }
      say((renewedSubscription?'Inscription renouvelée. ':'')+'Notifications d’appel enregistrées. Test push accepté ('+testData.accepted+'). Les alertes peuvent arriver écran verrouillé si Internet et les autorisations du téléphone restent actifs.');
      playCallAlert();
    } catch (error) {
      say(error.message || 'Impossible d’activer les notifications d’appel sur cet appareil.');
    }
  }
  let incomingOverlayRequestId = null;
  let incomingRingtoneTimer = null;
  let incomingRequestsById = new Map();
  async function acceptIncomingRequest(requestId) {
    await gateway({action:'decide',request_id:requestId,decision:'approved'});
    const request = incomingRequestsById.get(requestId);
    const linkedRoom = request?.taha_call_rooms;
    const roomId = request?.call_room_id || linkedRoom?.id;
    let room = linkedRoom && linkedRoom.room_name ? linkedRoom : null;
    if (!room && roomId) {
      const result = await ctx.client.from('taha_call_rooms')
        .select('id,title,room_name,room_password,mode,status,scheduled_at,student_id,planned_duration_minutes')
        .eq('id',roomId).single();
      if (result.error || !result.data) throw result.error || new Error('Salle acceptée, mais introuvable.');
      room = result.data;
    }
    if (!room) throw new Error('Demande acceptée, mais les informations de la salle sont manquantes. Ouvrez la salle depuis « Mes appels ».');
    hideIncomingCallOverlay();
    status('tahaCallAdminStatus','Appel accepté. Ouverture de la salle sans quitter votre page…');
    showRoom(room,true);
    // Refresh only the request list; do not change location, hash, route, or page state.
    await loadRequests();
  }
  function stopIncomingRingtone() {
    if (incomingRingtoneTimer) { clearInterval(incomingRingtoneTimer); incomingRingtoneTimer = null; }
  }
  function ringIncomingRequest() {
    // Vibration must not depend on WebAudio: some browsers suspend audio until
    // the teacher explicitly unlocks it with the "Activer les alertes" button.
    const vibrate = () => { try { if (navigator.vibrate) navigator.vibrate([1000,180,1000,180,1500]); } catch (_) {} };
    const playPair = () => { if (callAudioContext && callAudioContext.state === 'running') playCallAlert(); };
    playPair();
    vibrate();
    if (!incomingRingtoneTimer) incomingRingtoneTimer = setInterval(() => { playPair(); vibrate(); },2200);
  }
  function showIncomingCallOverlay(request) {
    if (!request || !request.id || !['admin','director','teacher'].includes(ctx?.profile?.role)) return;
    let overlay = document.getElementById('tahaIncomingCallOverlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'tahaIncomingCallOverlay';
      overlay.className = 'taha-incoming-call-overlay';
      overlay.setAttribute('role','alertdialog');
      overlay.setAttribute('aria-modal','true');
      overlay.innerHTML = '<div class="taha-incoming-call-card"><div class="taha-incoming-call-pulse">☎</div><span class="eyebrow">APPEL ENTRANT · TAHA ACADEMY</span><h3 id="tahaIncomingCallName">Un élève vous appelle</h3><p id="tahaIncomingCallCourse">Demande de cours en attente</p><div class="taha-incoming-call-actions"><button type="button" id="tahaIncomingCallAnswer">✓ DÉCROCHER</button><button type="button" id="tahaIncomingCallDismiss">Voir plus tard</button></div></div>';
      document.body.appendChild(overlay);
      const style = document.createElement('style');
      style.textContent = '.taha-incoming-call-overlay{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(4,25,19,.78);backdrop-filter:blur(5px)}.taha-incoming-call-card{width:min(440px,100%);padding:28px 22px;text-align:center;border-radius:24px;background:#fffefa;box-shadow:0 24px 90px rgba(0,0,0,.35);border:2px solid #d5b66e}.taha-incoming-call-pulse{display:grid;place-items:center;width:76px;height:76px;margin:0 auto 16px;border-radius:50%;background:#0c604c;color:#fff;font-size:38px;animation:tahaRingPulse 1.1s infinite}.taha-incoming-call-card h3{font-size:25px;color:#0b4435;margin:12px 0 7px}.taha-incoming-call-card p{color:#53665c}.taha-incoming-call-actions{display:grid;gap:10px;margin-top:22px}.taha-incoming-call-actions button{border:0;border-radius:13px;padding:15px;font-size:15px;font-weight:900;cursor:pointer}.taha-incoming-call-actions #tahaIncomingCallAnswer{background:#0c604c;color:white}.taha-incoming-call-actions #tahaIncomingCallDismiss{background:#edf3ed;color:#164536}@keyframes tahaRingPulse{0%,100%{transform:scale(1);box-shadow:0 0 0 0 rgba(12,96,76,.3)}50%{transform:scale(1.08);box-shadow:0 0 0 14px rgba(12,96,76,0)}}';
      document.head.appendChild(style);
      overlay.querySelector('#tahaIncomingCallAnswer').addEventListener('click',async()=>{
        const id=overlay.dataset.requestId;
        const answer=overlay.querySelector('#tahaIncomingCallAnswer');
        answer.disabled=true; answer.textContent='Connexion…';
        try {
          await acceptIncomingRequest(id);
        } catch(error) { status('tahaCallAdminStatus',error.message||'Impossible de décrocher.'); answer.disabled=false; answer.textContent='✓ DÉCROCHER'; }
      });
      overlay.querySelector('#tahaIncomingCallDismiss').addEventListener('click',()=>{hideIncomingCallOverlay();});
    }
    if (incomingOverlayRequestId === request.id && !overlay.hidden) return;
    incomingOverlayRequestId=request.id;
    overlay.dataset.requestId=request.id;
    overlay.querySelector('#tahaIncomingCallName').textContent=request.participant_name+' vous appelle';
    overlay.querySelector('#tahaIncomingCallCourse').textContent=request.taha_call_rooms?.title || 'Demande de cours en ligne';
    overlay.hidden=false;
    const answer=overlay.querySelector('#tahaIncomingCallAnswer');
    answer.disabled=false; answer.textContent='✓ DÉCROCHER';
    ringIncomingRequest();
  }
  function hideIncomingCallOverlay() {
    const overlay=document.getElementById('tahaIncomingCallOverlay');
    if(overlay)overlay.hidden=true;
    incomingOverlayRequestId=null;
    stopIncomingRingtone();
  }
  async function loadRequests() {
    if (!ctx || !['admin','director','teacher'].includes(ctx.profile.role)) return;
    const box = byId('tahaCallRequests');
    if (!box) return;
    try {
      const result = await gateway({action:'list'});
      const requests = result.requests || [];
      incomingRequestsById = new Map(requests.map(request => [request.id,request]));
      if (requests.length) showIncomingCallOverlay(requests[0]);
      else hideIncomingCallOverlay();
      const currentIds = new Set(requests.map(request => request.id));
      const newRequests = requests.filter(request => !seenCallRequestIds.has(request.id));
      if (requestsInitialized && newRequests.length) {
        playCallAlert();
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('TAHA Academy — demande de cours', {body:newRequests.length === 1 ? (newRequests[0].participant_name + ' demande à rejoindre le cours.') : (newRequests.length + ' élèves demandent à rejoindre le cours.'), tag:'taha-call-requests'});
        }
        status('tahaCallAlertStatus', newRequests.length + ' nouvelle(s) demande(s) : acceptez l’élève dans « Demandes d’accès ».');
      }
      seenCallRequestIds = currentIds;
      requestsInitialized = true;
      box.innerHTML = requests.map(request =>
        '<article class="taha-call-request"><div><b>' + escapeHtml(request.participant_name) + '</b><small>' +
        escapeHtml(request.taha_call_rooms?.title || 'Cours TAHA') + '</small></div><div class="taha-call-request-actions">' +
        '<button type="button" data-call-decision="approved" data-request-id="' + request.id + '">Accepter</button>' +
        '<button type="button" data-call-decision="rejected" data-request-id="' + request.id + '">Refuser</button></div></article>'
      ).join('') || '<p>Aucune demande en attente.</p>';
      box.querySelectorAll('[data-call-decision]').forEach(button => button.addEventListener('click',async() => {
        button.disabled = true;
        try {
          if (button.dataset.callDecision === 'approved') await acceptIncomingRequest(button.dataset.requestId);
          else { await gateway({action:'decide',request_id:button.dataset.requestId,decision:'rejected'}); await loadRequests(); }
        } catch (error) { status('tahaCallAdminStatus',error.message); button.disabled = false; }
      }));
    } catch (error) { box.textContent = error.message; }
  }
  window.joinTahaStudentActiveCall = async function () {
    if (!ctx?.client || !ctx?.user || !['student','parent'].includes(ctx.profile?.role)) {
      status('tahaStudentBoxCallStatus','Connectez-vous à votre boîte élève avant de rejoindre le cours.');
      return;
    }
    const button = byId('tahaStudentBoxJoinCall');
    if (button) { button.disabled = true; button.textContent = 'Recherche du cours…'; }
    try {
      const result = await gateway({action:'active_for_student'});
      if (!result.invite_token) throw new Error('Aucun appel en direct n’est ouvert pour votre boîte pour le moment.');
      status('tahaStudentBoxCallStatus','Cours trouvé : ' + (result.title || 'TAHA Online') + '. Envoi de votre demande au professeur…');
      await requestAccess(result.invite_token);
    } catch (error) {
      status('tahaStudentBoxCallStatus',error.message || 'Impossible de rejoindre le cours.');
    } finally {
      if (button) { button.disabled = false; button.textContent = 'Rejoindre mon cours en direct'; }
    }
  };

  async function notifyTeacherCallRequest(inviteToken, participantName) {
    const session = await ctx.client.auth.getSession();
    const accessToken = session.data?.session?.access_token;
    if (!accessToken) return {delivered:0};
    const response = await fetch(SUPABASE_URL + '/functions/v1/taha-call-request-push', {
      method:'POST',
      headers:{'Content-Type':'application/json','apikey':SUPABASE_KEY,'Authorization':'Bearer '+accessToken},
      body:JSON.stringify({invite_token:inviteToken,participant_name:participantName})
    });
    const result = await response.json().catch(()=>({}));
    if (!response.ok || !result.ok) throw new Error(result.error || 'Notification du professeur impossible.');
    return result;
  }
  async function hasCallPushSubscription() {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted' || !('serviceWorker' in navigator)) return false;
      const ready = await navigator.serviceWorker.ready;
      return !!(await ready.pushManager.getSubscription());
    } catch (_) { return false; }
  }
  async function requestAccess(token) {
    const button = byId('tahaCallRequestAccess');
    if (!token) {
      let raw = byId('tahaCallInviteToken')?.value.trim() || '';
      try { if (raw.includes('://')) raw = new URL(raw).searchParams.get('call') || ''; } catch (_) {}
      token = raw;
    }
    if (!/^[a-f0-9]{64}$/i.test(token || '')) {
      status('tahaCallStudentStatus','Lien ou code TAHA invalide. Collez le lien complet reçu du professeur.');
      return;
    }
    if (!await hasCallPushSubscription()) {
      status('tahaCallStudentAlertStatus','La sonnerie en arrière-plan n’est pas encore activée. Vous pouvez continuer si TAHA reste ouvert, mais activez les notifications pour recevoir les appels lorsque le site est fermé.');
    }
    if (button) button.disabled = true;
    try {
      const name = byId('tahaCallParticipantName')?.value.trim() || ctx.student?.full_name || ctx.user?.email || 'Élève TAHA';
      const result = await gateway({action:'request',invite_token:token,participant_name:name});
      if (result.status === 'approved') {
        status('tahaCallStudentStatus','Cours en direct trouvé. Connexion à la salle…');
      } else {
        status('tahaCallStudentStatus','📞 Votre appel sonne chez le professeur. Gardez cette page ouverte : il peut décrocher à tout moment.');
      }
      // Also notify the teacher when a student joins a room that is already live.
      // That path is auto-approved by the gateway, so it must not skip the teacher's push alert.
      try {
        const push = await notifyTeacherCallRequest(token, name);
        if (push.delivered > 0) {
          status('tahaCallStudentStatus',result.status === 'approved'
            ? '📞 Connexion au cours en direct. Le professeur a aussi reçu une notification sur son téléphone.'
            : '📞 Votre appel sonne chez le professeur. Une notification a été envoyée sur son téléphone.');
        } else if (result.status !== 'approved') {
          status('tahaCallStudentStatus','📞 Appel en attente. Le professeur doit activer les notifications TAHA sur son téléphone. Gardez cette page ouverte.');
        }
      } catch (pushError) {
        console.warn('Teacher call-request push failed',pushError);
        if (result.status !== 'approved') {
          status('tahaCallStudentStatus','Appel en attente. La notification du téléphone du professeur n’a pas été confirmée ; gardez cette page ouverte.');
        }
      }
      await pollDecision(result.request_id,result.request_token);
    } catch (error) {
      status('tahaCallStudentStatus',error.message || 'Impossible d’envoyer la demande.');
      if (button) button.disabled = false;
    }
  }
  async function requestTeacherCall(mode = 'video', sourceButton = null) {
    const button = sourceButton || byId('tahaStudentRequestTeacherCall');
    if (!ctx?.user || !['student','parent'].includes(ctx.profile?.role)) {
      status('tahaCallStudentStatus','Connectez-vous à votre boîte élève pour appeler le professeur.');
      return;
    }
    if (button) { button.disabled = true; button.textContent = 'Envoi de la demande…'; }
    try {
      const result = await gateway({action:'request_teacher_call',mode:mode === 'audio' ? 'audio' : 'video'});
      status('tahaCallStudentStatus','📞 Appel lancé : le téléphone du professeur est averti. Attendez qu’il décroche.');
      try {
        const push = await notifyTeacherCallRequest(result.invite_token, ctx.student?.full_name || ctx.user?.email || 'Élève TAHA');
        if (push.delivered > 0) status('tahaCallStudentStatus','📞 Appel entrant transmis au téléphone du professeur. Attendez qu’il décroche.');
        else status('tahaCallStudentStatus','📞 Appel en attente : le professeur sera averti dans TAHA. Gardez cette page ouverte.');
      } catch (pushError) {
        console.warn('Teacher call-request push failed',pushError);
        status('tahaCallStudentStatus','Appel en attente. La notification téléphone n’a pas été confirmée ; le professeur verra la demande dans TAHA si son compte est ouvert.');
      }
      await pollDecision(result.request_id,result.request_token);
    } catch (error) {
      status('tahaCallStudentStatus',error.message || 'Impossible d’envoyer la demande d’appel.');
    } finally {
      if (button) { button.disabled = false; button.textContent = mode === 'audio' ? '🎙️ Appeler le professeur en audio' : '📹 Appeler le professeur en vidéo'; }
    }
  }

  window.requestTahaTeacherCall = requestTeacherCall;

  async function pollDecision(requestId,requestToken) {
    if (pollingTimer) clearTimeout(pollingTimer);
    let attempts = 0;
    const poll = async () => {
      attempts++;
      try {
        const result = await gateway({action:'check',request_id:requestId,request_token:requestToken},false);
        if (result.status === 'approved' && result.room) {
          status('tahaCallStudentStatus','✓ Cours en direct disponible. Connexion à votre salle…');
          showRoom(result.room,false);
          return;
        }
        if (result.status === 'rejected') {
          status('tahaCallStudentStatus','Le professeur n’a pas accepté cette demande. Contactez-le pour plus d’informations.');
          byId('tahaCallRequestAccess').disabled = false;
          return;
        }
        if (attempts < 180) pollingTimer = setTimeout(poll,4000);
        else status('tahaCallStudentStatus','La demande est toujours en attente. Rechargez la page ou contactez le professeur.');
      } catch (error) { status('tahaCallStudentStatus',error.message); }
    };
    await poll();
  }
  window.createTahaStudentCallInvite = async function(student, mode) {
    const popup = window.open('about:blank','_blank');
    const statusNode = byId('tahaFolderCallStatus');
    const say = message => { if(statusNode) statusNode.textContent = message; };
    if (!ctx?.user || !['admin','director','teacher'].includes(ctx.profile?.role)) {
      if(popup)popup.close(); say('Connectez-vous comme administrateur pour lancer un appel.'); return;
    }
    if (!student?.id) { if(popup)popup.close(); say('Dossier élève introuvable.'); return; }
    enableCallAlerts();
    say('Création de la salle sécurisée…');
    try {
      const roomName = 'taha-academy-' + randomHex(24);
      const password = randomHex(12);
      const created = await ctx.client.from('taha_call_rooms').insert({
        title:(mode === 'audio' ? 'Appel audio — ' : 'Appel vidéo — ') + (student.full_name || 'Élève TAHA'),
        student_id:student.id, room_name:roomName, room_password:password,
        mode:mode === 'audio' ? 'audio' : 'video', status:'live',
        planned_duration_minutes:120, started_at:new Date().toISOString(), created_by:ctx.user.id
      }).select('id,title,room_name,room_password,mode,status,scheduled_at,student_id,planned_duration_minutes').single();
      if(created.error || !created.data)throw created.error || new Error('Impossible de créer la salle.');
      const token=randomHex(32);
      const invitation=await ctx.client.from('taha_call_invites').insert({
        call_room_id:created.data.id,invite_token:token,created_by:ctx.user.id,
        expires_at:new Date(Date.now()+24*60*60*1000).toISOString()
      });
      if(invitation.error)throw invitation.error;
      const params=new URLSearchParams({espace:'eleve',call:token});
      if(student.student_code)params.set('student_code',student.student_code);
      const link=location.origin+'/?'+params.toString()+'#espace-eleves';
      let phone=String(student.guardian_phone||student.phone||'').replace(/[^0-9]/g,'');
      if(phone.startsWith('00'))phone=phone.slice(2);
      if(phone.length===9&&/^[37]/.test(phone))phone='221'+phone;
      const message='Bonjour '+(student.first_name||student.full_name||'élève')+', votre professeur vous appelle maintenant sur TAHA Academy Online ('+(mode==='audio'?'appel audio':'appel vidéo')+').\n\nOuvrez ce lien : '+link+'\nCode élève : '+(student.student_code||'votre code personnel')+'\nAdresse de connexion : '+(student.login_email||student.email||'votre adresse habituelle')+'\nSaisissez uniquement votre code élève, puis appuyez sur « Se connecter ». Ouvrez votre boîte et appuyez sur « Rejoindre mon cours en direct ». Le professeur acceptera votre entrée.\n\nNe partagez pas votre mot de passe.';
      showRoom(created.data,true);
      try {
        const push = await notifyIndividualCallStarted(created.data);
        if (push.delivered > 0) say('Appel ouvert. Notification envoyée à '+push.delivered+' appareil(s) lié(s) à cet élève.');
      } catch (pushError) {
        console.warn('Individual call push failed',pushError);
        say('Salle ouverte sur votre écran. Notification téléphone non confirmée : '+(pushError.message||''));
      }
      if(phone) {
        const wa='https://wa.me/'+phone+'?text='+encodeURIComponent(message);
        if(popup)popup.location.href=wa;else say('Salle créée et appel lancé. WhatsApp a été bloqué : copiez le lien pour l’envoyer. '+link);
      } else {
        if(popup)popup.close();
        try { await navigator.clipboard.writeText(message); } catch(_) {}
        say('Salle créée et appel lancé. Aucun numéro WhatsApp n’est renseigné pour cet élève. Invitation à copier : '+link);
      }
      say('Appel '+(mode==='audio'?'audio':'vidéo')+' lancé pour '+(student.full_name||'cet élève')+'. La salle s’ouvre directement ici ; envoyez aussi l’invitation WhatsApp pour que l’élève rejoigne.');
      await loadAdminRooms();
    } catch(error) {
      if(popup)popup.close();
      say('Appel impossible : '+(error.message||'erreur inconnue'));
    }
  };

  function initInvite() {
    const token = new URLSearchParams(location.search).get('call');
    const box = byId('tahaCallStudentPanel');
    if (!token || !box) return;
    box.hidden = false;
    if (!/^[a-f0-9]{64}$/i.test(token)) { status('tahaCallStudentStatus','Ce lien de cours est invalide.'); return; }
    status('tahaCallStudentStatus','Lien reconnu. Vérification de votre accès et envoi de la demande au professeur…');
    const inviteInput = byId('tahaCallInviteToken');
    if (inviteInput) inviteInput.value = token;
    if (ctx?.profile && ['student','parent'].includes(ctx.profile.role) && !box.dataset.autoRequestStarted) {
      box.dataset.autoRequestStarted = 'yes';
      requestAccess(token);
    }
  }
  // Après une interruption système (appel GSM, verrouillage ou retour réseau),
  // laisser Jitsi reprendre sa connexion. Si son iframe a été fermé, réouvrir
  // la même salle tant que le responsable ne l'a pas terminée.
  let resumeCheckPending = false;
  async function resumeActiveCourseAfterInterruption() {
    if (resumeCheckPending || !activeRoom || !ctx?.client || document.visibilityState !== 'visible') return;
    resumeCheckPending = true;
    try {
      await new Promise(resolve => window.setTimeout(resolve, 1800));
      if (!activeRoom || document.visibilityState !== 'visible') return;
      const room = activeRoom;
      const result = await ctx.client.from('taha_call_rooms')
        .select('id,status,room_name,room_password,mode,title,student_id,planned_duration_minutes')
        .eq('id', room.id).maybeSingle();
      if (result.data?.status !== 'live' || activeRoom?.id !== room.id) return;
      if (!activeApi) {
        status('tahaCallMediaStatus','Retour au cours après une interruption du téléphone. Reconnexion…');
        showRoom({...room,...result.data}, activeIsHost);
      } else {
        status('tahaCallMediaStatus','Vous êtes revenu dans TAHA. La salle reste ouverte ; le navigateur rétablit la connexion audio/vidéo.');
      }
    } catch (error) {
      console.warn('TAHA resume after phone interruption', error);
    } finally { resumeCheckPending = false; }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') resumeActiveCourseAfterInterruption();
  });
  window.addEventListener('online', resumeActiveCourseAfterInterruption);

  window.initTahaOnlineCalls = function (next) {
    if (!next?.client || !next?.profile || !next?.user) return;
    ctx = next;
    window.tahaCallContext = next;
    // Keep direct-call reception active as soon as a member signs in, even when
    // the Messenger panel is closed. Otherwise the callee never sees the incoming call.
    if (window.tahaMessengerListenCalls && messengerCallListenerUserId !== next.user.id) {
      messengerCallListenerUserId = next.user.id;
      Promise.resolve(window.tahaMessengerListenCalls({client: next.client, user: next.user}))
        .catch(error => { messengerCallListenerUserId = ''; console.warn('TAHA incoming-call listener failed:', error); });
    }
    if (initUserId === next.user.id) { loadAdminRooms(); loadRequests(); renderMasterclassRecipients(); refreshMasterclassLink(); return; }
    initUserId = next.user.id;
    const founderAlertsButton = byId('tahaFounderCallEnableAlerts');
    if (founderAlertsButton && !founderAlertsButton.dataset.bound) {
      founderAlertsButton.dataset.bound = 'yes';
      founderAlertsButton.addEventListener('click', async () => {
        founderAlertsButton.disabled = true;
        founderAlertsButton.textContent = '⏳ Activation en cours…';
        try {
          await enableCallAlerts('tahaFounderCallAlertStatus');
          const enabled = await hasCallPushSubscription();
          founderAlertsButton.textContent = enabled ? '✓ Sonnerie et notifications activées' : '🔔 Réessayer l’activation';
        } catch (error) {
          founderAlertsButton.textContent = '🔔 Réessayer l’activation';
          status('tahaFounderCallAlertStatus', error?.message || 'Activation impossible. Vérifiez les autorisations du téléphone.');
        } finally { founderAlertsButton.disabled = false; }
      });
      hasCallPushSubscription().then(enabled => {
        if (!enabled) return;
        founderAlertsButton.textContent = '✓ Sonnerie déjà activée sur ce téléphone';
        const note = byId('tahaFounderCallAlertStatus');
        if (note) note.textContent = 'Ce téléphone est déjà enregistré pour recevoir les notifications TAHA.';
      }).catch(() => {});
    }
    const admin = ['admin','director','teacher'].includes(next.profile.role);
    const adminPanel = byId('tahaCallAdminPanel');
    if (adminPanel) adminPanel.hidden = !admin;
    const studentPanel = byId('tahaCallStudentPanel');
    if (studentPanel) studentPanel.hidden = admin;
    const studentCallButton = byId('tahaStudentRequestTeacherCall');
    if (!admin && studentCallButton && !studentCallButton.dataset.bound) {
      studentCallButton.dataset.bound = 'yes';
      studentCallButton.addEventListener('click', () => requestTeacherCall(byId('tahaStudentCallMode')?.value || 'video', studentCallButton));
    }
    const studentButton = byId('tahaCallRequestAccess');
    if (!admin && studentButton && !studentButton.dataset.bound) {
      studentButton.dataset.bound = 'yes';
      studentButton.addEventListener('click', () => requestAccess());
    }
    const form = byId('tahaCallCreateForm');
    if (admin && form && !form.dataset.bound) {
      form.dataset.bound = 'yes';
      form.addEventListener('submit',createRoom);
      byId('tahaCallRefreshRequests')?.addEventListener('click',loadRequests);
      byId('tahaCallRefreshRooms')?.addEventListener('click',loadAdminRooms);
      byId('tahaMasterclassStartButton')?.addEventListener('click',()=>window.tahaStartMasterclass());
      byId('tahaMasterclassSendWhatsApp')?.addEventListener('click',sendMasterclassWhatsApp);
      byId('tahaMasterclassNextWhatsApp')?.addEventListener('click',openNextMasterclassWhatsApp);
      byId('tahaMasterclassAccessLink')?.addEventListener('click',async event => {
        const link = byId('tahaMasterclassAccessLink');
        if (link?.dataset.ready === 'yes') return;
        event.preventDefault();
        const ready = await refreshMasterclassLink();
        if (ready && link?.href) window.open(link.href,'_blank','noopener,noreferrer');
      });
      byId('tahaMasterclassSelectAll')?.addEventListener('change',event => { byId('tahaMasterclassRecipients')?.querySelectorAll('input[type=checkbox]:not(:disabled)').forEach(input => input.checked = event.target.checked); });
      byId('tahaCallEndRoom')?.addEventListener('click',endRoom);
      byId('tahaCallCopyLink')?.addEventListener('click',async() => {
        const input = byId('tahaCallInviteLink');
        try { await navigator.clipboard.writeText(input.value); status('tahaCallAdminStatus','Lien copié. Vous pouvez l’envoyer à l’élève.'); }
        catch (_) { input.select(); status('tahaCallAdminStatus','Sélectionnez et copiez le lien affiché.'); }
      });
      byId('tahaCallEnableAlerts')?.addEventListener('click',()=>enableCallAlerts('tahaCallAlertStatus'));
      loadAdminRooms(); loadRequests(); renderMasterclassRecipients(); refreshMasterclassLink();
      window.setInterval(() => { if (['admin','director','teacher'].includes(ctx?.profile?.role)) loadRequests(); },5000);
    }
    // Bind the student alert button for student accounts too. Previously this
    // listener was nested inside the admin-only form block, so student devices
    // could never subscribe to background call notifications.
    const studentAlertsButton = byId('tahaCallStudentEnableAlerts');
    if (studentAlertsButton && !studentAlertsButton.dataset.bound) {
      studentAlertsButton.dataset.bound = 'yes';
      studentAlertsButton.addEventListener('click',()=>enableCallAlerts('tahaCallStudentAlertStatus'));
    }
    if (!admin && studentPanel) {
      studentPanel.hidden = false;
      hasCallPushSubscription().then(enabled => {
        const alertStatus = byId('tahaCallStudentAlertStatus');
        if (alertStatus) alertStatus.textContent = enabled
          ? '✓ Ce téléphone est enregistré pour recevoir les appels TAHA.'
          : 'ÉTAPE OBLIGATOIRE — Activez la sonnerie une seule fois sur ce téléphone pour recevoir les appels même lorsque TAHA est fermé.';
        if (studentAlertsButton) studentAlertsButton.textContent = enabled ? '✓ Sonnerie des appels activée' : '🔔 Activer la sonnerie des appels (obligatoire)';
      });
    }
    byId('tahaMasterclassEnablePush')?.addEventListener('click',()=>enableCallAlerts('tahaMasterclassPushStatus'));
    const pauseRoomButton = byId('tahaCallPauseRoom');
    if (pauseRoomButton && !pauseRoomButton.dataset.bound) {
      pauseRoomButton.dataset.bound = 'yes';
      pauseRoomButton.addEventListener('click',toggleCoursePause);
    }
    byId('tahaCallLeaveRoom')?.addEventListener('click',leaveRoom);
    const studentSelect = byId('tahaCallStudentTarget');
    if (studentSelect && window.tahaAdminStudents) {
      studentSelect.innerHTML = '<option value="">Cours collectif / aucun élève ciblé</option>' +
        window.tahaAdminStudents.filter(x => x.status === 'active').map(x => '<option value="' + x.id + '">' + escapeHtml(x.full_name) + '</option>').join('');
    }
    initInvite();
  };
})();