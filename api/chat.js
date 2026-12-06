function fail(res, status, code, message) {
  return res.status(status).json({ error: { code, message } });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return fail(res, 405, "METHOD_NOT_ALLOWED", "Use POST.");
  }

  if (!process.env.OPENAI_API_KEY) {
    return fail(res, 500, "SERVER_MISCONFIGURED", "The server is not set up correctly.");
  }

  const { messages } = req.body ?? {};

  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 6) {
    return fail(res, 400, "BAD_REQUEST", "Invalid request.");
  }
  if (messages.some((m) => typeof m.content !== "string" || m.content.length > 4000)) {
    return fail(res, 400, "TOO_LONG", "Your answer is too long. Keep it under 4000 characters.");
  }

  // Stop waiting if OpenAI takes too long
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini", // check the OpenAI docs for current model names
        messages: messages.map((m) => ({ role: m.role, content: m.content })),
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 1200,
      }),
    });

    if (response.status === 429) {
      return fail(res, 429, "RATE_LIMITED", "Too many requests. Please wait a moment.");
    }
    if (!response.ok) {
      return fail(res, 502, "UPSTREAM_ERROR", "The AI service had a problem.");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      return fail(res, 502, "EMPTY_RESPONSE", "The AI returned nothing.");
    }

    return res.status(200).json({ content });
  } catch (err) {
    if (err.name === "AbortError") {
      return fail(res, 504, "TIMEOUT", "The AI took too long to answer.");
    }
    return fail(res, 500, "SERVER_ERROR", "Something went wrong on the server.");
  } finally {
    clearTimeout(timer);
  }
}