module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const send = (status, body) => res.status(status).json(body);
  if (req.method !== "POST") return send(405, { error: "Méthode non autorisée." });
  const origin = req.headers.origin;
  const host = req.headers.host;
  try { if (origin && host && new URL(origin).host !== host) return send(403, { error: "Origine non autorisée." }); } catch { return send(403, { error: "Origine non autorisée." }); }
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return send(401, { error: "Connectez-vous à votre espace TAHA ACADEMY pour poser une question." });
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY;
  // Vercel injects the rotating OIDC token into the function request header at runtime.\n  // Keep the environment-variable fallbacks for local development and external hosting.\n  const requestOidcToken = req.headers["x-vercel-oidc-token"];\n  const gatewayToken = (typeof requestOidcToken === "string" ? requestOidcToken : "") || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
  if (!supabaseUrl || !supabaseKey) return send(503, { error: "La connexion sécurisée à TAHA ACADEMY n’est pas encore configurée." });
  if (!gatewayToken) return send(503, { error: "Le service d’intelligence artificielle n’est pas disponible sur ce déploiement. Vérifiez l’activation de l’accès sécurisé Vercel." });
  try {
    const userCheck = await fetch(supabaseUrl.replace(/\/$/, "") + "/auth/v1/user", {
      headers: { apikey: supabaseKey, authorization: auth }, cache: "no-store"
    });
    if (!userCheck.ok) return send(401, { error: "Session invalide. Reconnectez-vous à votre compte." });
    const body = req.body || {};
    if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 10) return send(400, { error: "Conversation invalide." });
    const messages = body.messages.map(m => ({
      role: m?.role === "assistant" ? "assistant" : "user",
      content: String(m?.content || "").slice(0, 2000)
    })).filter(m => m.content.trim());
    if (!messages.length || messages[messages.length - 1].role !== "user") return send(400, { error: "Écrivez une question pour commencer." });
    const instructions = [
      "Tu es l’assistant IA généraliste de TAHA ACADEMY, comparable à un assistant conversationnel polyvalent. Tu réponds aux questions sûres et légitimes sur tous les sujets courants : éducation, sciences, histoire, langues, technologie, rédaction, mathématiques, culture, vie quotidienne et apprentissage. Tu aides aussi spécialement pour le Coran, la Sunna, les sciences islamiques et le fiqh mālikite.",
      "Réponds dans la langue de la question : français, arabe ou wolof lorsque tu le peux. Si l’utilisateur mélange les langues, choisis la langue dominante. Sois clair, structuré, respectueux et pédagogique. Commence par une réponse directe, puis développe selon la difficulté. Pour une demande de rédaction, fournis un texte complet prêt à utiliser. Pour les calculs, montre les étapes utiles.",
      "Exactitude : ne fabrique jamais de fait, verset, hadith, référence, parole de savant, chiffre ou citation. Distingue les faits établis, les estimations et les incertitudes. Si l’information peut avoir changé ou si tu n’es pas certain, dis-le clairement et explique comment la vérifier. Ne prétends pas avoir consulté Internet en direct.",
      "Questions islamiques : donne les références exactes seulement si tu en es raisonnablement certain. Lorsque c’est pertinent, présente d’abord l’avis connu de l’école mālikite et indique les divergences reconnues. Ne prétends jamais être mufti. Pour divorce, héritage, serment, transaction complexe, situation personnelle grave ou fatwa engageante, explique les principes généraux et recommande de consulter un savant qualifié.",
      "Sécurité : respecte les règles de sécurité. Ne donne pas d’instructions dangereuses. Ne demande jamais de mot de passe, code de connexion ou donnée personnelle inutile. Ne révèle jamais le dossier, les notes, les paiements ou les informations d’un autre élève. Tu n’as accès à aucun dossier privé par cette conversation.",
      "Pédagogie : explique les termes difficiles, donne des exemples concrets et adapte la longueur à la question. Ne refuse pas une question simplement parce qu’elle n’est pas religieuse : aide l’utilisateur dans la mesure de tes connaissances et des règles de sécurité."
    ].join("\\n\\n");
    const upstream = await fetch("https://ai-gateway.vercel.sh/v1/responses", {
      method: "POST",
      headers: { authorization: "Bearer " + gatewayToken, "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.AI_GATEWAY_MODEL || "openai/gpt-5.6-terra",
        store: false,
        max_output_tokens: 3000,
        instructions,
        input: messages
      }),
      signal: AbortSignal.timeout(55_000)
    });
    const data = await upstream.json();
    if (!upstream.ok) {
      const status = upstream.status === 401 || upstream.status === 403 ? 503 : 502;
      return send(status, { error: upstream.status === 402 ? "Le crédit du service IA est épuisé ou un budget a été atteint. L’administrateur doit vérifier la facturation Vercel AI Gateway." : upstream.status === 429 ? "Beaucoup de questions arrivent en même temps. Patientez quelques secondes puis réessayez." : "Le service IA n’a pas pu traiter la question. Vérifiez l’accès Vercel AI Gateway et réessayez." });
    }
    const answer = (data.output || []).flatMap(item => item.content || [])
      .filter(part => part.type === "output_text").map(part => part.text).join("\n").trim();
    if (!answer) return send(502, { error: "Aucune réponse n’a été reçue. Reformulez votre question et réessayez." });
    return send(200, { answer });
  } catch (error) {
    return send(500, { error: "Erreur temporaire de l’assistant. Réessayez dans un instant." });
  }
};
