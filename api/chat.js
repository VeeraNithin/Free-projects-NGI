module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: { message: "Method not allowed. Use POST." } });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: {
        message: "OPENROUTER_API_KEY is not set in Vercel Environment Variables."
      }
    });
  }

  try {
    const { model, messages, appTitle } = req.body || {};

    if (!model || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: { message: "Missing required fields: model and messages." }
      });
    }

    const referer =
      req.headers.origin ||
      (req.headers.host ? `https://${req.headers.host}` : undefined);

    const headers = {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "X-Title": appTitle || "LearnMate / TeachMate"
    };
    if (referer) headers["HTTP-Referer"] = referer;

    const upstream = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers,
      body: JSON.stringify({ model, messages })
    });

    const data = await upstream.json().catch(() => ({}));
    return res.status(upstream.status).json(data);
  } catch (err) {
    return res.status(500).json({
      error: { message: err?.message || "Server error contacting OpenRouter." }
    });
  }
};
