import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

const invalid = () => json({ success: false, error: "Lien invalide, expiré ou séance terminée." }, 404);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ success: false, error: "Méthode non autorisée." }, 405);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!url || !serviceKey || !anonKey) return json({ success: false, error: "Service temporairement indisponible." }, 503);

  const adminDb = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  try {
    const body = await req.json();
    const action = String(body?.action || "");
    if (action === "request") {
      const inviteToken = String(body?.invite_token || "").trim().toLowerCase();
      const participantName = String(body?.participant_name || "").trim().slice(0, 100);
      if (!/^[a-f0-9]{64}$/.test(inviteToken) || participantName.length < 2) return invalid();
      const { data: invite } = await adminDb.from("taha_call_invites")
        .select("id,call_room_id").eq("invite_token", inviteToken)
        .is("revoked_at", null).gt("expires_at", new Date().toISOString()).maybeSingle();
      if (!invite) return invalid();
      const authorization = req.headers.get("Authorization") || "";
      const jwt = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
      if (!jwt) return json({ success: false, error: "Connectez-vous avec votre code élève avant de demander l’accès." }, 401);
      const authClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
      const { data: authData, error: authError } = await authClient.auth.getUser(jwt);
      if (authError || !authData?.user) return json({ success: false, error: "Session élève invalide. Reconnectez-vous." }, 401);
      const { data: profile, error: profileError } = await adminDb.from("profiles")
        .select("role,student_id").eq("user_id", authData.user.id).maybeSingle();
      if (profileError || !profile || !["student", "parent"].includes(profile.role) || !profile.student_id) {
        return json({ success: false, error: "Cette invitation est réservée à un compte élève ou parent relié à un dossier." }, 403);
      }
      const { data: room } = await adminDb.from("taha_call_rooms")
        .select("id,status,student_id,created_by").eq("id", invite.call_room_id).maybeSingle();
      if (!room || room.status === "ended") return invalid();
      if (room.student_id && room.student_id !== profile.student_id) {
        return json({ success: false, error: "Cette salle est réservée à un autre élève." }, 403);
      }
      const { data: student } = await adminDb.from("students").select("full_name,status,archived_at")
        .eq("id", profile.student_id).maybeSingle();
      if (!student || student.status !== "active" || student.archived_at) {
        return json({ success: false, error: "Le dossier élève n’est pas actif. Contactez le professeur." }, 403);
      }
      const verifiedParticipantName = String(student.full_name || participantName).trim().slice(0, 100);
      if (verifiedParticipantName.length < 2) return invalid();
      const requestToken = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
      const { data: request, error } = await adminDb.from("taha_call_join_requests")
        .insert({
          call_room_id: room.id,
          invite_id: invite.id,
          participant_name: verifiedParticipantName,
          request_token: requestToken,
          status: room.status === "live" && room.student_id === profile.student_id ? "approved" : "pending",
          reviewed_at: room.status === "live" && room.student_id === profile.student_id ? new Date().toISOString() : null,
          reviewed_by: room.status === "live" && room.student_id === profile.student_id ? room.created_by : null,
        })
        .select("id,status").single();
      if (error || !request) return json({ success: false, error: "Votre demande n’a pas pu être enregistrée. Réessayez." }, 500);
      return json({ success: true, request_id: request.id, request_token: requestToken, room_id: room.id, status: request.status });
    }

    if (action === "request_teacher_call") {
      const authorization = req.headers.get("Authorization") || "";
      const jwt = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
      if (!jwt) return json({ success: false, error: "Connectez-vous à votre boîte élève." }, 401);
      const authClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
      const { data: authData, error: authError } = await authClient.auth.getUser(jwt);
      if (authError || !authData?.user) return json({ success: false, error: "Session élève invalide. Reconnectez-vous." }, 401);
      const { data: profile, error: profileError } = await adminDb.from("profiles")
        .select("role,student_id").eq("user_id", authData.user.id).maybeSingle();
      if (profileError || !profile || !["student","parent"].includes(profile.role) || !profile.student_id) {
        return json({ success: false, error: "Cette fonction est réservée à un compte élève relié à une boîte." }, 403);
      }
      const { data: student } = await adminDb.from("students").select("id,full_name,status,archived_at")
        .eq("id", profile.student_id).maybeSingle();
      if (!student || student.status !== "active" || student.archived_at) {
        return json({ success: false, error: "Votre boîte élève n’est pas active. Contactez le professeur." }, 403);
      }
      const mode = body?.mode === "audio" ? "audio" : "video";
      const { data: existing } = await adminDb.from("taha_call_rooms")
        .select("id,status").eq("student_id", student.id).in("status", ["scheduled","live"])
        .order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (existing) {
        return json({ success: false, error: existing.status === "live"
          ? "Un cours est déjà ouvert pour votre boîte. Appuyez sur « Rejoindre mon cours en direct »."
          : "Votre demande d’appel est déjà en attente. Le professeur doit l’accepter." }, 409);
      }
      const roomName = "taha-academy-student-" + Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2,"0")).join("");
      const roomPassword = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2,"0")).join("");
      const { data: room, error: roomError } = await adminDb.from("taha_call_rooms").insert({
        title: (mode === "audio" ? "Demande d’appel audio — " : "Demande de cours vidéo — ") + student.full_name,
        student_id: student.id, room_name: roomName, room_password: roomPassword,
        mode, status: "scheduled", planned_duration_minutes: 120, created_by: authData.user.id
      }).select("id").single();
      if (roomError || !room) return json({ success: false, error: "Impossible de préparer votre appel. Réessayez." }, 500);
      const inviteToken = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,"0")).join("");
      const { data: invite, error: inviteError } = await adminDb.from("taha_call_invites").insert({
        call_room_id: room.id, invite_token: inviteToken, created_by: authData.user.id,
        expires_at: new Date(Date.now() + 24*60*60*1000).toISOString()
      }).select("id").single();
      if (inviteError || !invite) {
        await adminDb.from("taha_call_rooms").delete().eq("id", room.id);
        return json({ success: false, error: "Impossible de préparer le lien sécurisé de l’appel." }, 500);
      }
      const requestToken = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2,"0")).join("");
      const { data: request, error: requestError } = await adminDb.from("taha_call_join_requests").insert({
        call_room_id: room.id, invite_id: invite.id, participant_name: student.full_name, request_token: requestToken
      }).select("id").single();
      if (requestError || !request) {
        await adminDb.from("taha_call_invites").delete().eq("id", invite.id);
        await adminDb.from("taha_call_rooms").delete().eq("id", room.id);
        return json({ success: false, error: "Votre demande d’appel n’a pas pu être enregistrée." }, 500);
      }
      return json({ success: true, request_id: request.id, request_token: requestToken, invite_token: inviteToken, status: "pending" });
    }

    if (action === "active_for_student") {
      const authorization = req.headers.get("Authorization") || "";
      const jwt = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
      if (!jwt) return json({ success: false, error: "Connectez-vous à votre boîte élève." }, 401);
      const authClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
      const { data: authData, error: authError } = await authClient.auth.getUser(jwt);
      if (authError || !authData?.user) return json({ success: false, error: "Session élève invalide. Reconnectez-vous." }, 401);
      const { data: profile, error: profileError } = await adminDb.from("profiles")
        .select("role,student_id").eq("user_id", authData.user.id).maybeSingle();
      if (profileError || !profile || !["student","parent"].includes(profile.role) || !profile.student_id) {
        return json({ success: false, error: "Cette fonction est réservée à un compte élève relié à une boîte." }, 403);
      }
      const { data: student } = await adminDb.from("students").select("id,status,archived_at")
        .eq("id", profile.student_id).maybeSingle();
      if (!student || student.status !== "active" || student.archived_at) {
        return json({ success: false, error: "Votre boîte élève n’est pas active. Contactez le professeur." }, 403);
      }
      const { data: room } = await adminDb.from("taha_call_rooms")
        .select("id,title,status,student_id").eq("student_id", student.id)
        .eq("status","live").order("started_at",{ascending:false}).limit(1).maybeSingle();
      if (!room) return json({ success: true, active: false, invite_token: null });
      const { data: invite } = await adminDb.from("taha_call_invites")
        .select("invite_token").eq("call_room_id",room.id).is("revoked_at",null)
        .gt("expires_at",new Date().toISOString()).order("created_at",{ascending:false}).limit(1).maybeSingle();
      if (!invite?.invite_token) return json({ success: true, active: false, invite_token: null });
      return json({ success: true, active: true, title: room.title, invite_token: invite.invite_token });
    }

    if (action === "check") {
      const requestId = String(body?.request_id || "");
      const requestToken = String(body?.request_token || "");
      if (!/^[a-f0-9-]{36}$/i.test(requestId) || !/^[a-f0-9]{64}$/.test(requestToken)) return invalid();
      const { data: request } = await adminDb.from("taha_call_join_requests")
        .select("id,status,participant_name,call_room_id,request_token")
        .eq("id", requestId).eq("request_token", requestToken).maybeSingle();
      if (!request) return invalid();
      if (request.status === "rejected") return json({ success: true, status: "rejected" });
      if (request.status !== "approved") return json({ success: true, status: "pending" });
      const { data: room } = await adminDb.from("taha_call_rooms")
        .select("id,title,room_name,room_password,mode,status,scheduled_at,started_at")
        .eq("id", request.call_room_id).maybeSingle();
      if (!room || room.status === "ended") return invalid();
      if (room.status !== "live") return json({ success: true, status: "pending" });
      return json({ success: true, status: "approved", room: { ...room, participant_name: request.participant_name } });
    }

    const authorization = req.headers.get("Authorization") || "";
    const jwt = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
    if (!jwt) return json({ success: false, error: "Connexion administrateur requise." }, 401);
    const authClient = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false } });
    const { data: authData, error: authError } = await authClient.auth.getUser(jwt);
    const user = authData?.user;
    if (authError || !user || String(user.email || "").toLowerCase() !== "salljunior17@gmail.com") {
      return json({ success: false, error: "Action réservée à l’administrateur TAHA." }, 403);
    }

    if (action === "list") {
      const { data, error } = await adminDb.from("taha_call_join_requests")
        .select("id,call_room_id,participant_name,created_at,status,taha_call_rooms(title)")
        .eq("status", "pending").order("created_at", { ascending: true }).limit(100);
      if (error) return json({ success: false, error: "Impossible de charger les demandes." }, 500);
      return json({ success: true, requests: data || [] });
    }

    if (action === "decide") {
      const requestId = String(body?.request_id || "");
      const decision = String(body?.decision || "");
      if (!/^[a-f0-9-]{36}$/i.test(requestId) || !["approved", "rejected"].includes(decision)) {
        return json({ success: false, error: "Décision invalide." }, 400);
      }
      const { data: pending } = await adminDb.from("taha_call_join_requests")
        .select("id,call_room_id").eq("id", requestId).eq("status", "pending").maybeSingle();
      if (!pending) return json({ success: false, error: "Cette demande a déjà été traitée ou n’existe plus." }, 409);
      if (decision === "approved") {
        const { error: roomError } = await adminDb.from("taha_call_rooms")
          .update({ status: "live", started_at: new Date().toISOString() })
          .eq("id", pending.call_room_id).neq("status", "ended");
        if (roomError) return json({ success: false, error: "Impossible d’ouvrir la salle de cours." }, 500);
      } else {
        await adminDb.from("taha_call_rooms").update({ status: "ended", ended_at: new Date().toISOString() }).eq("id", pending.call_room_id);
      }
      const { data, error } = await adminDb.from("taha_call_join_requests")
        .update({ status: decision, reviewed_at: new Date().toISOString(), reviewed_by: user.id })
        .eq("id", requestId).eq("status", "pending").select("id,status").maybeSingle();
      if (error || !data) return json({ success: false, error: "Cette demande a déjà été traitée ou n’existe plus." }, 409);
      return json({ success: true, request: data });
    }
    return json({ success: false, error: "Action inconnue." }, 400);
  } catch {
    return json({ success: false, error: "Une erreur est survenue. Réessayez." }, 400);
  }
});