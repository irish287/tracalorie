// Tracalorie Vercel Serverless Proxy for Gemini API
// Keeps GEMINI_API_KEY strictly server-side in Vercel Environment Variables.

const MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-1.5-flash'
];

export default async function handler(req, res) {
  // CORS headers so Median / WebView / local testing work smoothly
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Health check endpoint (GET /api/gemini)
  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      service: 'Tracalorie Gemini Proxy',
      configured: Boolean(process.env.GEMINI_API_KEY)
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.gemini_api_key;
  if (!apiKey) {
    return res.status(500).json({
      error: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.'
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!body || !Array.isArray(body.contents)) {
      return res.status(400).json({ error: 'Invalid request body: missing contents array.' });
    }

    let lastError = null;
    for (const model of MODELS) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const upstream = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      if (upstream.ok) {
        const data = await upstream.json();
        return res.status(200).json(data);
      }

      const errText = await upstream.text();
      lastError = { status: upstream.status, model, detail: errText.slice(0, 400) };

      // Only try fallback model on 404 (model not found/deprecated)
      if (upstream.status !== 404) {
        break;
      }
    }

    return res.status(lastError ? lastError.status : 500).json({
      error: `Gemini API error (${lastError ? lastError.model : 'unknown'}): ${lastError ? lastError.detail : 'Unknown error'}`
    });
  } catch (err) {
    return res.status(500).json({
      error: err && err.message ? err.message : 'Internal server error'
    });
  }
}
