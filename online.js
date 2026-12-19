/* TAHA ACADEMY ONLINE — integrated audio/video rooms, sharing and WhatsApp invitations */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
  const isAdmin = () => !!currentTahaUser && currentTahaProfile?.role === 'admin';
  let activeApi = null;
  let activeRoom = null;
  let students = [];
  let roomRows = [];
  let autoJoinStarted = false;
  let closingCall = false;
  let jitsiLoader = null;

  function status(message) {
    const node = $('tahaCallAccessStatus');
    if (node) node.textContent = message;
  }

  function randomHex(bytes) {
    const data = new Uint8Array(bytes);
    crypto.getRandomValues(data);
    return Array.from(data, (n) => n.toString(16).padStart(2, '0')).join('');
  }

  function normalizePhone(value) {
    let number = String(value || '').replace(/\D/g, '');
    if (number.startsWith('00')) number = number.slice(2);
    if (number.length === 9 && /^[37]/.test(number)) number = '221' + number;
    return number.startsWith('221') ? number : '';
  }

  function roomLink(room) {
    if (room?.invite_token) return location.origin + '/?tahaInvite=' + encodeURIComponent(room.invite_token) + '#tahaOnlineCalls';
    return location.origin + '/?tahaCall=' + encodeURIComponent(room.id) + '#tahaOnlineCalls';
  }

  async function createInvite(roomId) {
    if (!tahaClient || !currentTahaUser || !isAdmin()) throw new Error('Seul le professeur peut créer un lien d’invitation.');
    const token = randomHex(32);
    const expiresAt = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
    const { data, error } = await tahaClient.from('taha_call_invites')
      .insert({ call_room_id: roomId, invite_token: token, expires_at: expiresAt, created_by: currentTahaUser.id })
      .select('id,call_room_id,invite_token,expires_at')
      .single();
    if (error) throw error;
    return data;
  }

  function whatsappLink(room, student, phoneOverride) {
    const link = roomLink(room);
    const message = [
      'Bonjour, voici votre invitation pour le cours ' + (room.title || 'TAHA ACADEMY Online') + '.',
      room.mode === 'audio' ? 'Appel audio TAHA ACADEMY.' : 'Appel vidéo et audio TAHA ACADEMY.',
      'Lien commun TAHA ACADEMY : ' + location.origin + '/#espace-eleves',
      'Connectez-vous avec votre code élève et votre mot de passe personnels.',
      'Lien de cette séance : ' + link,
      'Après connexion, demandez l’autorisation d’entrée. Le professeur validera votre accès.'
    ].join('\n');
    const phone = normalizePhone(phoneOverride || student?.guardian_phone || student?.phone || '');
    return 'https://wa.me/' + phone + '?text=' + encodeURIComponent(message);
  }

  function loadJitsiApi() {
    if (window.JitsiMeetExternalAPI) return Promise.resolve();
    if (jitsiLoader) return jitsiLoader;
    jitsiLoader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://meet.jit.si/external_api.js';
      script.async = true;
      script.onload = () => window.JitsiMeetExternalAPI ? resolve() : reject(new Error('L’API Jitsi n’a pas pu être initialisée.'));
      script.onerror = () => reject(new Error('Impossible de charger le service de réunion. Vérifiez votre connexion.'));
      document.head.appendChild(script);
    });
    return jitsiLoader;
  }

  async function loadStudents() {
    if (!isAdmin()) return;
    const select = $('tahaCallStudentTarget');
    if (!select) return;
    const { data, error } = await tahaClient
      .from('students')
      .select('id,full_name,phone,guardian_phone,status,archived_at')
      .is('archived_at', null)
      .order('full_name');
    if (error) {
      status('Impossible de charger les élèves pour les invitations : ' + error.message);
      return;
    }
    students = (data || []).filter((student) => student.status === 'active');
    select.innerHTML = '<option value="">Tous les élèves actifs</option>' +
      students.map((student) => '<option value="' + escapeHtml(student.id) + '">' + escapeHtml(student.full_name) + '</option>').join('');
  }

  function renderRooms() {
    const host = $('tahaCallRoomList');
    if (!host) return;
    if (!roomRows.length) {
      host.innerHTML = '<div class="taha-call-empty"><span>🎥</span><b>Aucune séance disponible</b><p>Le professeur pourra créer ici un appel audio ou vidéo et partager son lien avec les élèves.</p></div>';
      return;
    }
    host.innerHTML = roomRows.map((room) => {
      const student = students.find((item) => item.id === room.student_id) ||
        (currentTahaStudent?.id === room.student_id ? currentTahaStudent : null);
      const state = room.status === 'live' ? 'En direct' : room.status === 'ended' ? 'Terminée' : 'Programmée';
      const date = room.scheduled_at ? new Date(room.scheduled_at).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : 'Horaire libre';
      const audience = room.student_id ? (student?.full_name || 'Élève attribué') : 'Tous les élèves autorisés';
      const shareActions = isAdmin() && room.status !== 'ended'
        ? '<button class="secondary-btn" type="button" data-copy-taha-room="' + escapeHtml(room.id) + '">Copier le lien invité</button><a class="secondary-btn" target="_blank" rel="noopener noreferrer" href="' + escapeHtml(whatsappLink(room, student)) + '">Partager sur WhatsApp</a>'
        : '';
      return '<article class="taha-call-room-card">' +
        '<div class="taha-call-room-top"><span>' + (room.mode === 'audio' ? '🎙️ Appel audio' : '🎥 Appel vidéo + audio') + '</span><span class="taha-call-status ' + (room.status === 'live' ? 'live' : room.status === 'ended' ? 'ended' : '') + '">' + state + '</span></div>' +
        '<h5>' + escapeHtml(room.title) + '</h5>' +
        '<p>Pour : ' + escapeHtml(audience) + '<br>Horaire : ' + escapeHtml(date) + '</p>' +
        '<div class="taha-call-passcode"><span>Code de salle</span><b>' + escapeHtml(room.room_password || '—') + '</b></div>' +
        '<div class="taha-call-room-actions">' +
          '<button class="primary-btn" type="button" data-join-taha-room="' + escapeHtml(room.id) + '">Rejoindre la salle</button>' +
          shareActions +
        '</div></article>';
    }).join('');

    host.querySelectorAll('[data-join-taha-room]').forEach((button) => {
      button.addEventListener('click', () => joinRoomById(button.dataset.joinTahaRoom));
    });
    host.querySelectorAll('[data-copy-taha-room]').forEach((button) => {
      button.addEventListener('click', async () => {
        const room = roomRows.find((item) => item.id === button.dataset.copyTahaRoom);
        if (!room) return;
        try {
          await navigator.clipboard.writeText(roomLink(room));
          button.textContent = 'Lien copié ✓';
        } catch (_) {
          status('La copie est indisponible. Ouvrez le partage WhatsApp ou copiez le lien depuis la barre d’adresse.');
        }
      });
    });
  }

  async function loadRooms() {
    const host = $('tahaCallRoomList');
    if (!host) return;
    if (!tahaClient || !currentTahaUser) {
      host.innerHTML = '<p class="taha-call-wait">Connectez-vous à votre espace élève pour afficher vos séances. Pour un cours collectif, ouvrez le lien reçu et demandez votre autorisation d’entrée.</p>';
      return;
    }
    host.innerHTML = '<p class="taha-call-wait">Chargement des salles TAHA Online…</p>';
    const { data, error } = await tahaClient
      .from('taha_call_rooms')
      .select('id,title,student_id,room_name,room_password,mode,status,scheduled_at,started_at,ended_at,created_by')
      .order('created_at', { ascending: false })
      .limit(40);
    if (error) {
      host.innerHTML = '<p class="taha-call-error">Impossible de charger les salles : ' + escapeHtml(error.message) + '</p>';
      return;
    }
    roomRows = data || [];
    if (isAdmin() && roomRows.length) {
      const ids = roomRows.map((room) => room.id);
      const { data: invites, error: inviteError } = await tahaClient.from('taha_call_invites')
        .select('call_room_id,invite_token,expires_at')
        .in('call_room_id', ids)
        .is('revoked_at', null)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });
      if (!inviteError) {
        const latest = new Map();
        (invites || []).forEach((invite) => { if (!latest.has(invite.call_room_id)) latest.set(invite.call_room_id, invite); });
        for (const room of roomRows) {
          let invite = latest.get(room.id);
          if (!invite && room.status !== 'ended') {
            try { invite = await createInvite(room.id); } catch (_) {}
          }
          if (invite) room.invite_token = invite.invite_token;
        }
      }
    }
    renderRooms();
  }

  async function createRoom(studentId, title, scheduledAt, mode) {
    if (!tahaClient || !currentTahaUser || !isAdmin()) {
      throw new Error('Seul le professeur administrateur peut créer une salle.');
    }
    const room = {
      title: String(title || 'Cours TAHA ACADEMY Online').trim().slice(0, 140),
      student_id: studentId || null,
      room_name: 'taha-academy-' + randomHex(18),
      room_password: '',
      mode: mode === 'audio' ? 'audio' : 'video',
      status: 'scheduled',
      scheduled_at: scheduledAt || null,
      created_by: currentTahaUser.id,
      recording_consent_required: true
    };
    if (!room.title) throw new Error('Donnez un titre à la séance.');
    const { data, error } = await tahaClient.from('taha_call_rooms').insert(room).select('*').single();
    if (error) throw error;
    const invite = await createInvite(data.id);
    data.invite_token = invite.invite_token;
    roomRows.unshift(data);
    renderRooms();
    return { room: data, link: roomLink(data), hostLink: location.origin + '/?tahaCall=' + encodeURIComponent(data.id) + '#tahaOnlineCalls' };
  }

  window.tahaCreateCallRoomForStudent = async function (studentId, title, scheduledAt) {
    const created = await createRoom(studentId, title, scheduledAt, 'video');
    return created;
  };
  window.tahaJoinCallRoom = joinRoomById;
  window.tahaRefreshCallRooms = loadRooms;

  async function joinRoomById(id) {
    if (!tahaClient || !currentTahaUser) {
      status('Connectez-vous à votre compte TAHA ACADEMY pour rejoindre cet appel.');
      $('authPanel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const { data, error } = await tahaClient.from('taha_call_rooms').select('*').eq('id', id).single();
    if (error || !data || (!isAdmin() && data.student_id !== currentTahaStudent?.id)) {
      status('Cette salle n’est pas accessible à votre compte. Vérifiez que le professeur vous a envoyé le bon lien.');
      return;
    }
    await joinRoom(data);
  }

  async function joinRoomByInvite(token) {
    if (!tahaClient) await tahaClientReady;
    if (!tahaClient || !/^[a-f0-9]{64}$/i.test(String(token || ''))) {
      status('Lien de cours invalide. Demandez au professeur un nouveau lien.');
      return;
    }
    if (!currentTahaUser || !currentTahaProfile || !['student', 'parent'].includes(currentTahaProfile.role)) {
      status('Pour rejoindre ce cours, connectez-vous avec votre code élève TAHA et votre mot de passe.');
      $('authPanel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      $('loginEmail')?.focus({ preventScroll: true });
      return;
    }
    const participantName = String(currentTahaStudent?.full_name || currentTahaUser?.user_metadata?.full_name || '').trim();
    if (participantName.length < 2) {
      status('Votre dossier élève n’est pas associé à ce compte. Contactez le professeur.');
      return;
    }
    status('Envoi de votre demande d’autorisation au professeur…');
    const { data, error } = await tahaClient.functions.invoke('call-join-gateway', {
      body: { action: 'request', invite_token: String(token).toLowerCase(), participant_name: participantName }
    });
    if (error || !data?.success || !data?.request_id || !data?.request_token) {
      status(data?.error || error?.message || 'Votre demande n’a pas pu être envoyée. Vérifiez le lien et réessayez.');
      return;
    }
    status('Demande envoyée. Vous devez attendre que le professeur autorise votre entrée.');
    for (let attempt = 0; attempt < 120; attempt++) {
      await new Promise(resolve => setTimeout(resolve, 3000));
      const checked = await tahaClient.functions.invoke('call-join-gateway', {
        body: { action: 'check', request_id: data.request_id, request_token: data.request_token }
      });
      if (checked.error || !checked.data?.success) {
        status(checked.data?.error || 'Vérification de votre demande impossible. Gardez cette page ouverte et contactez le professeur.');
        return;
      }
      if (checked.data.status === 'rejected') {
        status('Le professeur n’a pas autorisé votre entrée dans cette séance.');
        return;
      }
      if (checked.data.status === 'approved' && checked.data.room) {
        status('Votre entrée est autorisée. Connexion à la salle…');
        await joinRoom(checked.data.room);
        return;
      }
    }
    status('Votre demande est toujours en attente. Gardez le lien et réessayez un peu plus tard.');
  }

  async function joinRoom(room) {
    if (activeApi) await leaveCall(false);
    const stage = $('tahaCallStage');
    const mount = $('tahaCallMount');
    const title = $('tahaCallStageTitle');
    const state = $('tahaCallStageStatus');
    const share = $('tahaCallShareScreen');
    const record = $('tahaLessonRecordButton');
    if (!stage || !mount) return;
    activeRoom = room;
    closingCall = false;
    stage.hidden = false;
    title.textContent = room.title || 'Salle TAHA ACADEMY Online';
    state.textContent = 'Connexion à la salle audio / vidéo…';
    mount.innerHTML = '<div class="taha-call-loading">Préparation de votre salle de cours…</div>';
    const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (share) {
      share.hidden = mobile;
      share.textContent = '▣ Partager mon écran';
    }
    if (record) record.hidden = true;
    stage.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      await loadJitsiApi();
      if (!activeRoom || activeRoom.id !== room.id) return;
      mount.innerHTML = '';
      const displayName = room.participant_name || currentTahaStudent?.full_name ||
        currentTahaUser?.user_metadata?.full_name ||
        currentTahaUser?.email || 'Participant TAHA';
      const language = currentTahaStudent?.preferred_language || 'fr';
      activeApi = new window.JitsiMeetExternalAPI('meet.jit.si', {
        roomName: room.room_name,
        parentNode: mount,
        width: '100%',
        height: '100%',
        lang: language,
        userInfo: { displayName },
        configOverwrite: {
          prejoinPageEnabled: true,
          startWithAudioMuted: false,
          startWithVideoMuted: room.mode === 'audio',
          enableWelcomePage: false,
          disableDeepLinking: true,
          toolbarButtons: mobile
            ? ['microphone', 'camera', 'chat', 'participants-pane', 'hangup', 'settings', 'raisehand', 'tileview', 'fullscreen']
            : ['microphone', 'camera', 'desktop', 'chat', 'participants-pane', 'hangup', 'settings', 'raisehand', 'tileview', 'fullscreen']
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: true,
          SHOW_WATERMARK_FOR_GUESTS: true
        }
      });
      activeApi.addEventListener('videoConferenceJoined', async () => {
        if (!activeApi || !activeRoom || activeRoom.id !== room.id) return;
        state.textContent = room.mode === 'audio' ? 'Appel audio connecté. Vous pouvez activer la caméra avec le bouton caméra.' : 'Vous êtes connecté à la séance.';
        try { activeApi.executeCommand('displayName', displayName); } catch (_) {}
        if (isAdmin()) {
          const { error } = await tahaClient.from('taha_call_rooms')
            .update({ status: 'live', started_at: room.started_at || new Date().toISOString() })
            .eq('id', room.id);
          if (!error) room.status = 'live';
        }
      });
      activeApi.addEventListener('participantRoleChanged', (event) => {
        if (event?.role === 'moderator' && isAdmin() && room.room_password) {
          try {
            activeApi.executeCommand('password', room.room_password);
            state.textContent = 'Salle ouverte. Le code de protection a été appliqué par le modérateur.';
          } catch (_) {}
        }
      });
      activeApi.addEventListener('videoConferenceLeft', () => leaveCall(true));
      activeApi.addEventListener('readyToClose', () => leaveCall(true));
      activeApi.addEventListener('micError', () => { state.textContent = 'Microphone indisponible : autorisez son accès dans le navigateur.'; });
      activeApi.addEventListener('cameraError', () => { state.textContent = 'Caméra indisponible : autorisez son accès ou continuez en audio.'; });
      activeApi.addEventListener('errorOccurred', () => { state.textContent = 'Une erreur est survenue dans la salle. Vérifiez le réseau, le micro et la caméra.'; });
    } catch (error) {
      mount.innerHTML = '<div class="taha-call-error">' + escapeHtml(error.message || 'Impossible de démarrer la salle.') + '</div>';
      state.textContent = 'Connexion impossible.';
    }
  }

  async function leaveCall(updateStatus = true) {
    if (closingCall) return;
    closingCall = true;
    const room = activeRoom;
    const api = activeApi;
    activeApi = null;
    activeRoom = null;
    if (api) {
      try { api.executeCommand('hangup'); } catch (_) {}
      try { api.dispose(); } catch (_) {}
    }
    const stage = $('tahaCallStage');
    if (stage) stage.hidden = true;
    const mount = $('tahaCallMount');
    if (mount) mount.innerHTML = '';
    if (room && updateStatus && isAdmin() && tahaClient) {
      await tahaClient.from('taha_call_rooms')
        .update({ status: 'ended', ended_at: new Date().toISOString() })
        .eq('id', room.id);
    }
    closingCall = false;
    await loadRooms();
  }

  async function loadPendingJoinRequests() {
    const panel = $('tahaCallJoinRequests');
    if (!panel || !isAdmin() || !tahaClient) return;
    const { data, error } = await tahaClient.functions.invoke('call-join-gateway', { body: { action: 'list' } });
    if (error || !data?.success) {
      panel.innerHTML = '<p class="taha-call-error">Impossible de charger les demandes d’accès.</p>';
      return;
    }
    const requests = data.requests || [];
    panel.innerHTML = '<h4>Demandes d’autorisation des élèves</h4>' +
      (requests.length ? requests.map(item => {
        const title = item.taha_call_rooms?.title || 'Cours collectif';
        const date = item.created_at ? new Date(item.created_at).toLocaleString('fr-FR') : '';
        return '<article class="taha-call-room-card"><b>' + escapeHtml(item.participant_name) + '</b><p>' +
          escapeHtml(title) + ' · ' + escapeHtml(date) + '</p>' +
          '<button class="primary-btn" type="button" data-approve-call-request="' + escapeHtml(item.id) + '">Autoriser l’entrée</button> ' +
          '<button class="secondary-btn" type="button" data-reject-call-request="' + escapeHtml(item.id) + '">Refuser</button></article>';
      }).join('') : '<p class="taha-call-wait">Aucune demande en attente.</p>');
    panel.querySelectorAll('[data-approve-call-request]').forEach(button => {
      button.addEventListener('click', () => decideJoinRequest(button.dataset.approveCallRequest, 'approved'));
    });
    panel.querySelectorAll('[data-reject-call-request]').forEach(button => {
      button.addEventListener('click', () => decideJoinRequest(button.dataset.rejectCallRequest, 'rejected'));
    });
  }

  async function decideJoinRequest(requestId, decision) {
    if (!isAdmin() || !tahaClient) return;
    const { data, error } = await tahaClient.functions.invoke('call-join-gateway', {
      body: { action: 'decide', request_id: requestId, decision }
    });
    if (error || !data?.success) {
      status(data?.error || error?.message || 'La décision n’a pas pu être enregistrée.');
      return;
    }
    status(decision === 'approved' ? 'Entrée autorisée.' : 'Demande refusée.');
    await loadPendingJoinRequests();
  }

  function bindUi() {
    const form = $('tahaCallCreateForm');
    if (form && !form.dataset.bound) {
      form.dataset.bound = 'true';
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const button = $('tahaCallCreateButton');
        const output = $('tahaCallCreateStatus');
        const values = new FormData(form);
        if (!button || button.disabled) return;
        // Open the WhatsApp tab during the direct click gesture so mobile browsers do not block it.
        const whatsappTab = window.open('about:blank', '_blank');
        button.disabled = true;
        button.textContent = 'Création de votre salle…';
        output.textContent = 'Création de la salle TAHA Online…';
        try {
          const scheduled = values.get('scheduled_at');
          const title = String(values.get('title') || '').trim() || 'Cours TAHA ACADEMY Online';
          const created = await createRoom(values.get('student_id'), title, scheduled ? new Date(scheduled).toISOString() : null, values.get('mode'));
          const targetStudent = students.find((item) => item.id === created.room.student_id) || null;
          const shareUrl = whatsappLink(created.room, targetStudent, values.get('whatsapp_phone'));
          let copied = false;
          try { await navigator.clipboard.writeText(created.link); copied = true; } catch (_) {}
          if (whatsappTab && !whatsappTab.closed) whatsappTab.location.href = shareUrl;
          const waAction = '<a class="secondary-btn" target="_blank" rel="noopener noreferrer" href="' + escapeHtml(shareUrl) + '">Ouvrir WhatsApp</a>';
          output.innerHTML = '<strong>Votre salle est créée !</strong> ' +
            '<p>Le professeur entre directement dans la salle. Le lien ci-dessous est celui à transmettre à l’élève : il se connecte avec son code et son mot de passe avant de demander l’accès.</p>' +
            (copied ? '<span>Lien d’invitation copié ✓</span> ' : '') +
            '<a class="primary-btn" href="' + escapeHtml(created.hostLink) + '">Ouvrir la salle du professeur</a> ' +
            '<a class="secondary-btn" href="' + escapeHtml(created.link) + '" target="_blank" rel="noopener noreferrer">Lien d’invitation élève</a> ' +
            waAction +
            ' <button class="secondary-btn" type="button" id="copyNewTahaCallLink">Copier le lien élève</button>';
          $('copyNewTahaCallLink')?.addEventListener('click', async () => {
            try { await navigator.clipboard.writeText(created.link); output.insertAdjacentText('beforeend', ' — Lien copié ✓'); }
            catch (_) { output.insertAdjacentText('beforeend', ' — Copiez le lien d’invitation depuis la barre d’adresse.'); }
          });
          await loadRooms();
          await joinRoom(created.room);
        } catch (error) {
          if (whatsappTab && !whatsappTab.closed) whatsappTab.close();
          output.textContent = 'Création impossible : ' + (error.message || 'erreur inconnue') + '. Vérifiez que vous êtes connecté avec le compte administrateur TAHA.';
        } finally {
          button.disabled = false;
          button.textContent = '📞 LANCER L’APPEL ET ENVOYER LE LIEN';
        }
      });
    }
    $('tahaCallRefresh')?.addEventListener('click', async () => { await loadRooms(); await loadPendingJoinRequests(); });
    $('tahaCallLeave')?.addEventListener('click', () => leaveCall(true));
    $('tahaCallShareScreen')?.addEventListener('click', () => {
      if (!activeApi) return;
      if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        status('Le partage d’écran n’est généralement pas disponible dans les navigateurs mobiles. Utilisez Chrome ou Edge sur ordinateur.');
        return;
      }
      try {
        activeApi.executeCommand('toggleShareScreen');
        $('tahaCallStageStatus').textContent = 'Choisissez la fenêtre, l’onglet ou l’écran à partager.';
      } catch (_) {
        status('Le partage d’écran n’est pas pris en charge par ce navigateur.');
      }
    });
  }

  async function initialize() {
    if (!tahaClient) {
      status('Le service de connexion TAHA n’est pas disponible. Rechargez la page.');
      return;
    }
    bindUi();
    const params = new URLSearchParams(location.search);
    const inviteToken = params.get('tahaInvite');
    if (inviteToken) {
      if (!autoJoinStarted) {
        autoJoinStarted = true;
        await joinRoomByInvite(inviteToken);
      }
      return;
    }
    if (!currentTahaUser) {
      status('Connectez-vous à votre espace élève pour afficher vos séances. Pour un cours collectif, ouvrez le lien reçu et demandez votre autorisation d’entrée, sans mot de passe de salle.');
      return;
    }
    const adminPanel = $('tahaCallAdmin');
    if (adminPanel) adminPanel.hidden = !isAdmin();
    const requestsPanel = $('tahaCallJoinRequests');
    if (requestsPanel) requestsPanel.hidden = !isAdmin();
    if (isAdmin()) await loadStudents();
    await loadRooms();
    if (isAdmin()) {
      await loadPendingJoinRequests();
      if (!window.tahaJoinRequestRefresh) window.tahaJoinRequestRefresh = setInterval(loadPendingJoinRequests, 8000);
    }
    const roomId = params.get('tahaCall');
    if (roomId && !autoJoinStarted) {
      autoJoinStarted = true;
      await joinRoomById(roomId);
    }
  }

  async function boot() {
    try {
      await tahaClientReady;
      if (!tahaClient) {
        status('Le service de connexion TAHA n’est pas disponible. Rechargez la page.');
        return;
      }
      await loadTahaSession?.();
      await initialize();
      if (!window.tahaOnlineAuthBound) {
        window.tahaOnlineAuthBound = true;
        tahaClient.auth.onAuthStateChange(() => {
          setTimeout(async () => {
            autoJoinStarted = false;
            await loadTahaSession?.();
            await initialize();
          }, 250);
        });
      }
    } catch (error) {
      status('TAHA Online n’a pas pu démarrer : ' + (error.message || 'erreur inconnue'));
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();