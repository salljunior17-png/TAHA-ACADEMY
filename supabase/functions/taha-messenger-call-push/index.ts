import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: cors });

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
const auth = createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function secret(name: string): Promise<string> {
  const { data, error } = await admin.rpc("taha_get_push_secret", { secret_name: name });
  if (error || !data) throw new Error("Push configuration unavailable");
  return String(data);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Authentification requise" }, 401);
    const { data: authData, error: authError } = await auth.auth.getUser(token);
    const user = authData?.user;
    if (authError || !user) return json({ error: "Session invalide" }, 401);

    const body = await req.json().catch(() => ({}));
    const callId = String(body.call_id || "");
    if (!/^[0-9a-f-]{36}$/i.test(callId)) return json({ error: "Appel invalide" }, 400);

    const { data: call, error: callError } = await admin.from("taha_messenger_calls")
      .select("id,caller_id,callee_id,mode,status,conversation_id")
      .eq("id", callId).maybeSingle();
    if (callError) throw callError;
    if (!call || call.caller_id !== user.id || call.status !== "ringing") {
      return json({ error: "Appel introuvable ou non autorisé" }, 403);
    }

    const { data: recipient, error: recipientError } = await admin.from("taha_push_subscriptions")
      .select("id,subscription").eq("user_id", call.callee_id);
    if (recipientError) throw recipientError;

    const { data: callerProfile } = await admin.from("taha_messenger_profiles")
      .select("display_name").eq("user_id", user.id).maybeSingle();
    const { data: callerAuth } = await admin.auth.admin.getUserById(user.id);
    const callerName = String(callerProfile?.display_name || callerAuth?.user?.email?.split("@")[0] || "Un membre TAHA").slice(0, 100);

    const publicKey = await secret("taha_vapid_public");
    const privateKey = await secret("taha_vapid_private");
    webpush.setVapidDetails("https://taha-academy-sigma.vercel.app", publicKey, privateKey);

    let delivered = 0;
    for (const sub of (recipient || [])) {
      try {
        await webpush.sendNotification(sub.subscription, JSON.stringify({
          title: call.mode === "audio" ? "🎙️ Appel audio entrant · TAHA" : "📹 Appel vidéo entrant · TAHA",
          body: callerName + " vous appelle. Touchez pour ouvrir TAHA Messenger et répondre.",
          tag: "taha-messenger-call-" + call.id,
          url: "/#tahaMessenger",
          kind: "incoming_call_request"
        }), { TTL: 120, urgency: "high" });
        delivered++;
      } catch (error: any) {
        if ([404, 410].includes(error?.statusCode)) {
          await admin.from("taha_push_subscriptions").delete().eq("id", sub.id);
        } else {
          console.error("TAHA Messenger call push failed", error?.statusCode, String(error));
        }
      }
    }
    return json({ ok: true, eligibleAccounts: 1, subscribedAccounts: (recipient || []).length, delivered });
  } catch (error) {
    console.error("TAHA Messenger call push error", error);
    return json({ error: "Notification d’appel Messenger indisponible" }, 500);
  }
});
