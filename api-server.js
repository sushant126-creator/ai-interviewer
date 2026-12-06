import { mkdirSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { dirname, resolve } from "node:path";
import express from "express";
import nodemailer from "nodemailer";

const app = express();
const port = Number(process.env.PORT || process.env.API_PORT || 3002);
const model = process.env.GROQ_MODEL || "openai/gpt-oss-20b";
const databasePath = resolve(
  process.env.CONTACT_DB_PATH || "./data/contact-messages.sqlite"
);

mkdirSync(dirname(databasePath), { recursive: true });
const database = new DatabaseSync(databasePath);
database.exec(`
  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL,
    delivery_status TEXT NOT NULL
  )
`);
const saveContactMessage = database.prepare(`
  INSERT INTO contact_messages (name, email, message, created_at, delivery_status)
  VALUES (?, ?, ?, ?, 'pending')
`);
const updateContactDelivery = database.prepare(
  "UPDATE contact_messages SET delivery_status = ? WHERE id = ?"
);

app.use(express.json({ limit: "128kb" }));

app.post("/api/contact", async (req, res) => {
  const { name, email, message } = req.body ?? {};
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim() : "";
  const cleanMessage = typeof message === "string" ? message.trim() : "";

  if (
    !cleanName ||
    cleanName.length > 150 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
    cleanEmail.length > 254 ||
    !cleanMessage ||
    cleanMessage.length > 10000
  ) {
    return res.status(400).json({
      error: { code: "INVALID_CONTACT", message: "Check the contact details and try again." },
    });
  }

  let messageId;
  try {
    const result = saveContactMessage.run(
      cleanName,
      cleanEmail,
      cleanMessage,
      new Date().toISOString()
    );
    messageId = Number(result.lastInsertRowid);
  } catch (error) {
    console.error("Could not save contact message:", error);
    return res.status(500).json({
      error: { code: "CONTACT_STORAGE_FAILED", message: "The message could not be stored." },
    });
  }

  const {
    CONTACT_TO_EMAIL,
    SMTP_HOST,
    SMTP_PORT = "587",
    SMTP_SECURE = "false",
    SMTP_USER,
    SMTP_PASS,
    SMTP_FROM,
  } = process.env;

  if (!CONTACT_TO_EMAIL || !SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    updateContactDelivery.run("not_configured", messageId);
    return res.status(503).json({
      error: {
        code: "EMAIL_NOT_CONFIGURED",
        message: "Your message was stored, but email delivery is not configured yet.",
      },
      stored: true,
    });
  }

  const smtpPort = Number(SMTP_PORT);
  if (!Number.isInteger(smtpPort) || smtpPort < 1 || smtpPort > 65535) {
    updateContactDelivery.run("not_configured", messageId);
    return res.status(503).json({
      error: {
        code: "INVALID_SMTP_CONFIG",
        message: "Your message was stored, but the SMTP port configuration is invalid.",
      },
      stored: true,
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: smtpPort,
      secure: SMTP_SECURE.toLowerCase() === "true",
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    await transporter.sendMail({
      from: SMTP_FROM || SMTP_USER,
      to: CONTACT_TO_EMAIL,
      replyTo: { name: cleanName, address: cleanEmail },
      subject: `InterviewPro contact message #${messageId}`,
      text: `Name: ${cleanName}\nEmail: ${cleanEmail}\n\n${cleanMessage}`,
    });
    updateContactDelivery.run("sent", messageId);
    return res.status(201).json({
      message: "Your message was sent and stored.",
      stored: true,
    });
  } catch (error) {
    console.error("Contact email delivery failed:", error?.code || "UNKNOWN_ERROR");
    updateContactDelivery.run("failed", messageId);
    const authenticationFailed =
      error?.code === "EAUTH" || [534, 535].includes(error?.responseCode);
    const connectionFailed = ["ECONNECTION", "ETIMEDOUT", "EDNS"].includes(error?.code);
    return res.status(502).json({
      error: {
        code: "EMAIL_DELIVERY_FAILED",
        message: authenticationFailed
          ? "Your message was stored, but Gmail rejected the SMTP login. Check SMTP_USER and use a Google App Password in SMTP_PASS."
          : connectionFailed
            ? "Your message was stored, but the SMTP server could not be reached. Check the SMTP host, port, and network."
            : "Your message was stored, but email delivery failed. Check the SMTP settings and try again.",
      },
      stored: true,
    });
  }
});

app.post("/api/chat", async (req, res) => {
  const { messages } = req.body ?? {};
  const validMessages =
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.length <= 10 &&
    messages.every(
      (message) =>
        message &&
        ["system", "user", "assistant"].includes(message.role) &&
        typeof message.content === "string"
    );

  if (!validMessages || messages.reduce((size, message) => size + message.content.length, 0) > 30000) {
    return res.status(400).json({
      error: { code: "INVALID_MESSAGES", message: "The chat request is invalid or too long." },
    });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: {
        code: "MISSING_API_KEY",
        message: "The AI service is not configured. Set GROQ_API_KEY on the server.",
      },
    });
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(30000),
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ model, messages }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const rateLimited = response.status === 429;
      return res.status(rateLimited ? 429 : 502).json({
        error: {
          code: rateLimited ? "RATE_LIMITED" : "UPSTREAM_ERROR",
          message: rateLimited
            ? "The AI service is busy. Please wait a moment and retry."
            : "The AI provider could not process the request. Check the server configuration.",
        },
      });
    }

    const content = data?.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) {
      return res.status(502).json({
        error: { code: "EMPTY_RESPONSE", message: "The AI provider returned no response." },
      });
    }

    return res.json({ content });
  } catch (error) {
    const timedOut = error?.name === "TimeoutError" || error?.name === "AbortError";
    console.error("Groq chat request failed:", error);
    return res.status(timedOut ? 504 : 502).json({
      error: {
        code: timedOut ? "TIMEOUT" : "UPSTREAM_ERROR",
        message: timedOut
          ? "The AI provider took too long to respond."
          : "Could not connect to the AI provider.",
      },
    });
  }
});

app.use("/api", (_req, res) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "The requested API endpoint was not found." },
  });
});

app.use(express.static(resolve("./dist")));
app.get(/.*/, (req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return next();
  }
  return res.sendFile(resolve("./dist/index.html"), (error) => {
    if (error) next(error);
  });
});

app.use((error, _req, res, _next) => {
  const status = error.status === 413 ? 413 : error.status === 400 ? 400 : 500;
  if (status === 500) {
    console.error("Unhandled API request error:", error);
  }
  res.status(status).json({
    error: {
      code:
        status === 413
          ? "REQUEST_TOO_LARGE"
          : status === 400
            ? "INVALID_JSON"
            : "INTERNAL_ERROR",
      message:
        status === 413
          ? "The request is too large."
          : status === 400
            ? "The request body must be valid JSON."
            : "The server could not process the request.",
    },
  });
});

const host = process.env.HOST || "0.0.0.0";
app.listen(port, host, () => {
  console.log(`InterviewPro server listening on ${host}:${port}`);
});
