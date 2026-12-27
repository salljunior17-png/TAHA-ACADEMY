import { createClient } from "npm:@supabase/supabase-js@2";
import { AccessToken } from "npm:livekit-server-sdk@2.21.0";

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

const invalid = () => json({ success: false, error: "Salle invalide, invitation expirée ou cours non ouvert." }, 404);

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ success: false, error: "Méthode non autorisée." }, 405);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const livekitUrl = Deno.env.get("LIVEKIT_URL");
  const livekitApiKey = Deno.env.get("LIVEKIT_API_KEY");
  const livekitApiSecret = Deno.env.get("LIVEKIT_API_SECRET");

  if (!supabaseUrl || !serviceKey || !anonKey || !livekitUrl || !livekitApiKey || !livekitApiSecret) {
    return json({ success: false, error: "Le service de cours n'est pas encore configuré." }, 503);
  }

  const authorization = req.headers.get("Authorization") || "";
  const jwt = authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
  if (!jwt) return json({ success: false, error: "Connexion requise." }, 401);

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const adminDb = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  try {
    const { data: authData, error: authError } = await authClient.auth.getUser(jwt);
    const user = authData?.user;
    if (authError || !user) return json({ success: false, error: "Session invalide. Reconnectez-vous." }, 401);

    const { data: profile, error: profileError } = await adminDb
      .from("profiles")
      .select("role,student_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (profileError || !profile) return json({ success: false, error: "Profil TAHA introuvable." }, 403);

    const body = await req.json().catch(() => ({}));
    const roomId = String(body?.room_id || "").trim();
    const inviteToken = String(body?.invite_token || "").trim().toLowerCase();
    if (!/^[0-9a-f-]{36}$/i.test(roomId) && !/^[a-f0-9]{64}$/.test(inviteToken)) return invalid();

    let roomQuery = adminDb.from("taha_call_rooms")
      .select("id,title,status,student_id,created_by")
      .eq("status", "live");

    if (roomId && profile.role === "admin") {
      roomQuery = roomQuery.eq("id", roomId);
    } else {
      if (!/^[a-f0-9]{64}$/.test(inviteToken)) return invalid();
      const { data: invite } = await adminDb.from("taha_call_invites")
        .select("id,call_room_id")
        .eq("invite_token", inviteToken)
        .is("revoked_at", null)
        .gt("expires_at", new Date().toISOString())
        .maybeSingle();
      if (!invite) return invalid();
      roomQuery = roomQuery.eq("id", invite.call_room_id);
    }

    const { data: room, error: roomError } = await roomQuery.maybeSingle();
    if (roomError || !room) return invalid();

    const isStaff = ["admin", "director", "teacher"].includes(profile.role);
    if (isStaff) {
      if (profile.role !== "admin" && room.created_by !== user.id) {
        return json({ success: false, error: "Cette salle ne vous est pas attribuée." }, 403);
      }
    } else if (["student", "parent"].includes(profile.role) && profile.student_id) {
      const { data: student } = await adminDb.from("students")
        .select("id,status,archived_at")
        .eq("id", profile.student_id)
        .maybeSingle();
      if (!student || student.status !== "active" || student.archived_at) {
        return json({ success: false, error: "Votre boîte élève n'est pas active." }, 403);
      }
      if (room.student_id && room.student_id !== student.id) {
        return json({ success: false, error: "Cette salle est réservée à un autre élève." }, 403);
      }
    } else {
      return json({ success: false, error: "Accès réservé aux membres autorisés de TAHA Academy." }, 403);
    }

    // Use opaque identifiers: participant names and student details are not put in the room identity.
    const roomName = "taha-" + room.id;
    const token = new AccessToken(livekitApiKey, livekitApiSecret, {
      identity: user.id,
      name: user.id,
      ttl: "10m",
    });
    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    return json({
      success: true,
      serverUrl: livekitUrl,
      participantToken: await token.toJwt(),
      roomName,
      roomTitle: room.title,
    });
  } catch {
    return json({ success: false, error: "Impossible de préparer votre accès au cours. Réessayez." }, 400);
  }
});
