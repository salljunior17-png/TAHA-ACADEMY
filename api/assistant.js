export const config = { runtime: "nodejs" };

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" } });

export default async function handler(request) {
  if (request.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) return json({ error: "Origine non autorisée." }, 403);
  const auth = request.headers.get("authorization") || "";
  if (!auth.startsWith("Bearer ")) return json({ error: "Connexion requise." }, 401);
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!supabaseUrl || !supabaseKey || !apiKey) return json({ error: "L’assistant IA n’est pas encore activé par l’administrateur. Il manque la configuration sécurisée du service." }, 503);
  try {
    const userCheck = await fetch(supabaseUrl.replace(/\/$/, "") + "/auth/v1/user", { headers: { apikey: supabaseKey, authorization: auth }, cache: "no-store" });
    if (!userCheck.ok) return json({ error: "Session invalide. Reconnectez-vous." }, 401);
    const body = await request.json();
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 8) return json({ error: "Conversation invalide." }, 400);
    const messages = body.messages.map(m => ({ role: m?.role === "assistant" ? "assistant" : "user", content: String(m?.content || "").slice(0, 2000) })).filter(m => m.content.trim());
    if (!messages.length || messages[messages.length - 1].role !== "user") return json({ error: "Écrivez une question pour commencer." }, 400);
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST", headers: { authorization: "Bearer " + apiKey, "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-6.3-astra", store: false, max_output_tokens: 700,
        instructions: "Tu es l’assistant pédagogique de TAHA ACADEMY. Réponds clairement en français, arabe ou wolof selon la langue de l’élève. Aide sur l’apprentissage du Coran, la langue arabe et les leçons islamiques. N’invente jamais de verset, hadith, citation ou référence. Pour une question de fiqh, précise les nuances, privilégie l’école malikite lorsque pertinent et indique quand le professeur doit vérifier. Ne prétends pas être un mufti ni un professeur humain. Si tu n’es pas sûr, dis-le. Ne demande et ne révèle jamais de mots de passe, données personnelles ou dossiers d’autres élèves.",
        input: messages })
    });
    const data = await upstream.json();
    if (!upstream.ok) return json({ error: "Le service IA a refusé la demande. Vérifiez la clé et le modèle configurés." }, 502);
    const answer = (data.output || []).flatMap(item => item.content || []).filter(part => part.type === "output_text").map(part => part.text).join("\n").trim();
    if (!answer) return json({ error: "Aucune réponse n’a été reçue. Réessayez." }, 502);
    return json({ answer });
  } catch (error) {
    return json({ error: "Erreur temporaire du service IA. Réessayez dans un instant." }, 500);
  }
}
