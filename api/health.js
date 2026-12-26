module.exports = function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") {
    res.statusCode = 405;
    return res.end(JSON.stringify({ ok: false, error: "method_not_allowed" }));
  }
  res.statusCode = 200;
  return res.end(JSON.stringify({
    ok: true,
    service: "StudentOne AI",
    provider: "OpenAI Responses API",
    configured: Boolean(process.env.OPENAI_API_KEY)
  }));
};
