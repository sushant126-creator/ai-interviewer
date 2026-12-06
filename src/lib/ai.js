import { ApiError } from "./ApiError";

const TIMEOUT_MS = 30000;
const MAX_RETRIES = 2;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// One request with a timeout. Turns every failure into an ApiError.
async function request(messages) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      signal: controller.signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages }),
    });

    if (!res.ok) {
      // The server sends { error: { code, message } }, but never trust it
      const body = await res.json().catch(() => null);
      const code = body?.error?.code ?? "HTTP_" + res.status;
      const message = body?.error?.message ?? "Something went wrong.";
      const retryable =
        code !== "MISSING_API_KEY" && (res.status === 429 || res.status >= 500);
      throw new ApiError(code, message, { retryable });
    }

    const data = await res.json().catch(() => null);
    if (!data?.content) {
      throw new ApiError("EMPTY_RESPONSE", "The AI returned nothing.", { retryable: true });
    }
    return data.content;
  } catch (err) {
    if (err instanceof ApiError) throw err;
    if (err.name === "AbortError") {
      throw new ApiError("TIMEOUT", "The request took too long.", { retryable: true });
    }
    // fetch throws a TypeError when the network is down
    throw new ApiError("NETWORK", "Can't reach the server. Check your internet.", {
      retryable: true,
    });
  } finally {
    clearTimeout(timer);
  }
}

// Retry with exponential backoff, only for errors that can succeed later
async function withRetry(fn) {
  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (!err.retryable || attempt === MAX_RETRIES) break;
      await wait(1000 * 2 ** attempt); // 1s, then 2s
    }
  }
  throw lastError;
}

// Parse and validate the JSON the AI sent back
function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError("BAD_JSON", "The AI sent an unreadable answer. Please try again.", {
      retryable: true,
    });
  }
}

async function askJson(messages, validate) {
  return withRetry(async () => {
    const data = parseJson(await request(messages));
    if (!validate(data)) {
      throw new ApiError("BAD_SHAPE", "The AI answer was incomplete. Please try again.", {
        retryable: true,
      });
    }
    return data;
  });
}

export async function generateQuestions({ skills, companyType, experience, count = 5 }) {
  const data = await askJson(
    [
      {
        role: "system",
        content: 'You are a technical interviewer. Reply only with JSON: {"questions": ["...", "..."]}.',
      },
      {
        role: "user",
        content: `Create ${count} interview questions.
Skills: ${skills}
Company type: ${companyType}
Experience: ${experience}
Mix technical and behavioral questions, easier first.`,
      },
    ],
    (d) =>
      Array.isArray(d.questions) &&
      d.questions.length > 0 &&
      d.questions.every((q) => typeof q === "string")
  );
  return data.questions;
}

export async function evaluateAnswer({ question, answer }) {
  const data = await askJson(
    [
      {
        role: "system",
        content:
          'You are a strict but kind interviewer. Reply only with JSON: {"score": number 0-10, "feedback": "2-3 sentences", "improvement": "one concrete tip"}.',
      },
      { role: "user", content: `Question: ${question}\nCandidate answer: ${answer}` },
    ],
    (d) => typeof d.score === "number" && typeof d.feedback === "string"
  );
  return { ...data, score: Math.max(0, Math.min(10, data.score)) };
}

// Message to show the user for each error code
export function friendlyMessage(err) {
  const map = {
    RATE_LIMITED: "Lots of people are using this right now. Wait a few seconds and retry.",
    TIMEOUT: "The AI is taking too long. Please retry.",
    NETWORK: "You seem to be offline. Check your connection and retry.",
    TOO_LONG: "Your answer is too long. Shorten it and submit again.",
  };
  return map[err?.code] ?? err?.message ?? "Something went wrong. Please try again.";
}