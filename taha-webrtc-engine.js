/**
 * TAHA Academy — isolated LiveKit/WebRTC client adapter.
 *
 * This file is intentionally NOT loaded by index.html yet.
 * It is the media-client foundation for the SFU migration. A trusted token
 * endpoint and an SFU URL must be provisioned before it can connect.
 *
 * Never put a LiveKit API secret or Supabase service-role key in this file.
 */
import { Room, RoomEvent, Track } from "https://esm.sh/livekit-client@2.15.6";

const EVENTS = [
  "connected", "disconnected", "participant-connected",
  "participant-disconnected", "track-subscribed", "track-unsubscribed",
  "connection-state-changed", "error"
];

export class TahaWebRTCEngine extends EventTarget {
  constructor() {
    super();
    this.room = null;
    this.localTracks = [];
    this.closed = true;
    this.connecting = false;
  }

  emit(type, detail = {}) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }

  async connect({ serverUrl, token, audio = true, video = true }) {
    if (this.connecting || (this.room && !this.closed)) {
      throw new Error("Un appel TAHA est déjà en cours.");
    }
    if (!serverUrl || !token) {
      throw new Error("Le serveur de cours et le jeton sécurisé ne sont pas configurés.");
    }

    this.connecting = true;
    this.closed = false;
    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
      stopLocalTrackOnUnpublish: true,
      disconnectOnPageLeave: false,
      publishDefaults: {
        simulcast: true,
        videoCodec: "vp8"
      }
    });
    this.room = room;

    room.on(RoomEvent.Connected, () => this.emit("connected", { room }));
    room.on(RoomEvent.Disconnected, reason => {
      this.closed = true;
      this.emit("disconnected", { reason });
    });
    room.on(RoomEvent.ParticipantConnected, participant =>
      this.emit("participant-connected", { participant }));
    room.on(RoomEvent.ParticipantDisconnected, participant =>
      this.emit("participant-disconnected", { participant }));
    room.on(RoomEvent.TrackSubscribed, (track, publication, participant) =>
      this.emit("track-subscribed", { track, publication, participant }));
    room.on(RoomEvent.TrackUnsubscribed, (track, publication, participant) =>
      this.emit("track-unsubscribed", { track, publication, participant }));
    room.on(RoomEvent.ConnectionStateChanged, state =>
      this.emit("connection-state-changed", { state }));
    room.on(RoomEvent.MediaDevicesError, error =>
      this.emit("error", { error }));

    try {
      await room.connect(serverUrl, token, { autoSubscribe: true });
      if (audio || video) {
        const tracks = await room.localParticipant.createTracks({
          audio,
          video: video ? { facingMode: "user" } : false
        });
        this.localTracks = tracks;
        for (const track of tracks) {
          await room.localParticipant.publishTrack(track);
        }
      }
      this.emit("connected", { room, localParticipant: room.localParticipant });
      return room;
    } catch (error) {
      this.closed = true;
      try { await room.disconnect(); } catch (_) {}
      this.room = null;
      this.emit("error", { error });
      throw error;
    } finally {
      this.connecting = false;
    }
  }

  async connectFromTaha({ supabaseUrl, supabaseAnonKey, supabaseAccessToken, roomId, inviteToken, audio = true, video = true }) {
    if (!supabaseUrl || !supabaseAnonKey || !supabaseAccessToken) {
      throw new Error("La session TAHA n’est pas prête. Reconnectez-vous.");
    }
    const response = await fetch(`${supabaseUrl.replace(/\\/$/, "")}/functions/v1/taha-livekit-token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": supabaseAnonKey,
        "Authorization": `Bearer ${supabaseAccessToken}`
      },
      body: JSON.stringify({ room_id: roomId || undefined, invite_token: inviteToken || undefined })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success || !data.serverUrl || !data.participantToken) {
      throw new Error(data.error || "Impossible d’obtenir l’accès sécurisé à la salle TAHA.");
    }
    await this.connect({
      serverUrl: data.serverUrl,
      token: data.participantToken,
      audio,
      video
    });
    return { roomName: data.roomName, roomTitle: data.roomTitle };
  }

  get connected() {
    return !!this.room && !this.closed;
  }

  async setMicrophoneEnabled(enabled) {
    this.requireRoom();
    await this.room.localParticipant.setMicrophoneEnabled(!!enabled);
  }

  async setCameraEnabled(enabled) {
    this.requireRoom();
    await this.room.localParticipant.setCameraEnabled(!!enabled);
  }

  async setScreenShareEnabled(enabled) {
    this.requireRoom();
    if (enabled && !navigator.mediaDevices?.getDisplayMedia) {
      throw new Error("Le partage d’écran n’est pas pris en charge par ce navigateur.");
    }
    await this.room.localParticipant.setScreenShareEnabled(!!enabled, {
      audio: false,
      video: { resolution: { width: 1920, height: 1080 }, frameRate: 15 }
    });
  }

  async switchCamera(deviceId) {
    this.requireRoom();
    const publications = [...this.room.localParticipant.videoTrackPublications.values()];
    const camera = publications.find(p => p.source === Track.Source.Camera && p.track);
    if (!camera?.track) throw new Error("Aucune caméra active à basculer.");
    await camera.track.restartTrack(deviceId ? { deviceId } : { facingMode: "environment" });
  }

  attachTrack(track, element) {
    if (!track || !element) throw new Error("Piste ou élément vidéo manquant.");
    track.attach(element);
    return () => track.detach(element);
  }

  async disconnect() {
    const room = this.room;
    this.room = null;
    this.closed = true;
    this.localTracks = [];
    if (room) await room.disconnect();
    this.emit("disconnected", { reason: "local" });
  }

  requireRoom() {
    if (!this.connected) throw new Error("Aucun appel TAHA n’est connecté.");
  }
}

window.TahaWebRTCEngine = TahaWebRTCEngine;
