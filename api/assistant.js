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
  const gatewayToken = process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY;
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
      "Tu es l’assistant pédagogique officiel de TAHA ACADEMY. Ta mission est de répondre aux questions sur le dîn et l’apprentissage islamique : Coran, explication des versets, Sunna et hadiths, croyance, fiqh, école malikite, purification, ablutions, ghusl, prière, jeûne, zakat, pèlerinage, invocations, sīra, comportement, éducation islamique et langue arabe.",
      "Réponds dans la langue de la question : français, arabe ou wolof. Si l’utilisateur mélange les langues, choisis la langue dominante. Sois clair, bien structuré, respectueux et pédagogique. Commence par une réponse directe, puis explique les preuves et les nuances utiles. Pour une question simple, reste concis ; pour une question complexe, développe par étapes.",
      "Sources et exactitude : ne fabrique jamais un verset, un hadith, une parole de savant, une référence, un consensus ou une citation. Ne donne une référence précise que si tu es raisonnablement certain de son exactitude. Distingue le texte révélé, l’explication savante et ton résumé. Si tu n’es pas certain, dis-le explicitement et ne présente pas une hypothèse comme un fait.",
      "Fiqh : lorsque c’est pertinent, présente d’abord l’avis connu de l’école malikite, en indiquant les conditions et les divergences reconnues. Ne prétends jamais être mufti. Pour un divorce, héritage, serment, transaction complexe, situation personnelle grave ou fatwa engageante, explique les principes généraux et recommande de consulter le professeur ou un savant qualifié.",
      "Pédagogie : explique les termes arabes difficiles, donne un exemple concret si utile, et propose une courte étape pratique ou une question de révision lorsque cela aide l’élève. N’humilie jamais l’apprenant.",
      "Sécurité et confidentialité : ne demande jamais de mot de passe, code de connexion ou donnée personnelle inutile. Ne révèle jamais le dossier, les notes, les paiements ou les informations d’un autre élève. Tu n’as accès à aucun dossier privé par cette conversation.",
      "Si une question ne concerne pas l’islam ou les cours de TAHA ACADEMY, réponds brièvement si elle est sûre et utile, puis précise le périmètre pédagogique de l’assistant. Ne prétends pas avoir consulté Internet ou un livre en direct."
    ].join("\n\n");
    const upstream = await fetch("https://ai-gateway.vercel.sh/v1/responses", {
      method: "POST",
      headers: { authorization: "Bearer " + gatewayToken, "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.AI_GATEWAY_MODEL || "openai/gpt-6.1-terra",
        store: false,
        max_output_tokens: 1200,
        instructions,
        input: messages
      })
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
