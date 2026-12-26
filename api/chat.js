const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

const requestCounts = new Map();
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 12;

function json(res, status, payload, headers = {}) {
  res.statusCode = status;
  for (const [key, value] of Object.entries({ ...JSON_HEADERS, ...headers })) res.setHeader(key, value);
  res.end(JSON.stringify(payload));
}

function allowedOrigins() {
  const configured = (process.env.SITE_ORIGINS || "https://danishmehr.github.io")
    .split(",").map(x => x.trim()).filter(Boolean);
  if (process.env.VERCEL_URL) configured.push("https://" + process.env.VERCEL_URL);
  if (process.env.SITE_ORIGIN) configured.push(process.env.SITE_ORIGIN);
  return [...new Set(configured)];
}

function rateLimited(key) {
  const now = Date.now();
  const current = requestCounts.get(key);
  if (!current || now - current.startedAt >= WINDOW_MS) {
    requestCounts.set(key, { startedAt: now, count: 1 });
    return false;
  }
  current.count += 1;
  return current.count > MAX_REQUESTS;
}

module.exports = async function handler(req, res) {
  const origins = allowedOrigins();
  const origin = req.headers.origin || "";
  if (origin && !origins.includes(origin)) {
    return json(res, 403, { error: "origin_not_allowed" });
  }
  if (origin) res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    return res.end();
  }
  if (req.method !== "POST") return json(res, 405, { error: "method_not_allowed" });
  if (!process.env.OPENAI_API_KEY) return json(res, 503, { error: "server_not_configured" });

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { return json(res, 400, { error: "invalid_json" }); }
  }
  if (!body || typeof body !== "object") return json(res, 400, { error: "invalid_json" });

  const message = typeof body.message === "string" ? body.message.trim() : "";
  const exam = typeof body.exam === "string" ? body.exam.trim().slice(0, 120) : "General studies";
  if (!message || message.length > 8000) return json(res, 400, { error: "invalid_request" });

  const forwarded = req.headers["x-forwarded-for"];
  const ip = (typeof forwarded === "string" ? forwarded.split(",")[0] : "unknown").trim();
  if (rateLimited(ip)) return json(res, 429, { error: "rate_limited" });

  const instructions = [
    "You are StudentOne AI, a rigorous educational tutor for students in India, including Jammu and Kashmir.",
    "Teach step by step, adapt to the learner's level, and use worked examples, practice questions and revision summaries when useful.",
    "Never invent official recruitment notices, vacancies, eligibility rules, deadlines, results, examination dates or URLs.",
    "For current administrative information, distinguish general knowledge from verified current facts and direct the learner to the issuing authority's official website.",
    "For MCQs, provide one unambiguous correct answer and explain the reasoning. Acknowledge uncertainty.",
    "Do not claim to have accessed private records, uploaded documents or live sources unless they are actually supplied.",
    "Use clear formal English unless another language is requested.",
    "Exam context: " + (exam || "General studies")
  ].join("\n");

  let upstream;
  try {
    upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + process.env.OPENAI_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        instructions,
        input: message,
        store: false,
        max_output_tokens: 1800
      })
    });
  } catch {
    return json(res, 502, { error: "upstream_unavailable" });
  }

  const result = await upstream.json().catch(() => ({}));
  if (!upstream.ok) {
    const code = result?.error?.code || result?.error?.type || "";
    if (upstream.status === 429 && String(code).includes("quota")) {
      return json(res, 429, { error: "quota_exceeded" });
    }
    if (upstream.status === 429) return json(res, 429, { error: "rate_limited" });
    return json(res, 502, { error: "upstream_unavailable" });
  }

  const reply = typeof result.output_text === "string"
    ? result.output_text
    : (result.output || []).flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text || "").join("\n");
  if (!reply) return json(res, 502, { error: "upstream_unavailable" });
  return json(res, 200, { reply });
};
