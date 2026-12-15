module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const send = (status, body) => res.status(status).json(body);
  if (req.method !== "POST") return send(405, { error: "Méthode non autorisée." });
  const origin = req.headers.origin;
  const host = req.headers.host;
  try { if (origin && host && new URL(origin).host !== host) return send(403, { error: "Origine non autorisée." }); } catch { return send(403, { error: "Origine non autorisée." }); }
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return send(401, { error: "Connexion requise." });
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  const apiKey = process.env.OPENAI_API_KEY;
  if (!supabaseUrl || !supabaseKey || !apiKey) return send(503, { error: "L’assistant IA n’est pas encore activé par l’administrateur. Il manque la configuration sécurisée du service." });
  try {
    const userCheck = await fetch(supabaseUrl.replace(/\\/$/, "") + "/auth/v1/user", { headers: { apikey: supabaseKey, authorization: auth }, cache: "no-store" });
    if (!userCheck.ok) return send(401, { error: "Session invalide. Reconnectez-vous." });
    const body = req.body || {};
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 8) return send(400, { error: "Conversation invalide." });
    const messages = body.messages.map(m => ({ role: m?.role === "assistant" ? "assistant" : "user", content: String(m?.content || "").slice(0, 2000) })).filter(m => m.content.trim());
    if (!messages.length || messages[messages.length - 1].role !== "user") return send(400, { error: "Écrivez une question pour commencer." });
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST", headers: { authorization: "Bearer " + apiKey, "content-type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-6.3-astra", store: false, max_output_tokens: 700,
        instructions: "Tu es l’assistant pédagogique de TAHA ACADEMY. Réponds clairement en français, arabe ou wolof selon la langue de l’élève. Aide sur l’apprentissage du Coran, la langue arabe et les leçons islamiques. N’invente jamais de verset, hadith, citation ou référence. Pour une question de fiqh, précise les nuances, privilégie l’école malikite lorsque pertinent et indique quand le professeur doit vérifier. Ne prétends pas être un mufti ni un professeur humain. Si tu n’es pas sûr, dis-le. Ne demande et ne révèle jamais de mots de passe, données personnelles ou dossiers d’autres élèves.",
        input: messages })
    });
    const data = await upstream.json();
    if (!upstream.ok) return send(502, { error: "Le service IA a refusé la demande. Vérifiez la clé et le modèle configurés." });
    const answer = (data.output || []).flatMap(item => item.content || []).filter(part => part.type === "output_text").map(part => part.text).join("\\n").trim();
    if (!answer) return send(502, { error: "Aucune réponse n’a été reçue. Réessayez." });
    return send(200, { answer });
  } catch (error) { return send(500, { error: "Erreur temporaire du service IA. Réessayez dans un instant." }); }
};
