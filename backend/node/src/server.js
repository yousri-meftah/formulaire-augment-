import express from "express";
import cors from "cors";
import Groq from "groq-sdk";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { randomUUID } from "crypto";
import { jsonrepair } from "jsonrepair";
import path from "path";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));

const DATA_DIR = path.join(process.cwd(), "backend/node/data");
const DB_PATH = path.join(DATA_DIR, "db.sqlite");
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(DB_PATH);
ensureSchema(db);

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY || "XXX" });
const MODEL = process.env.GROQ_MODEL || "llama-3.1-8b-instant";

const SYSTEM_PROMPT = `
You are Axolotl AI generating structured JSON for the Nexus Dynamic Form.
Return ONLY valid JSON that matches this schema, with no markdown or prose:
{
  "intent": "contact" | "donation" | "volunteering" | "information_request" | "other",
  "summary": "short description of what you understood",
  "extracted_data": { "key": "value" },
  "fields": [ { "label": str, "id": str, "type": "text"|"email"|"number"|"textarea"|"select"|"date", "required": bool, "options": [str]? } ],
  "pdf": { "title": str, "content": [ { "type": "header"|"text"|"form_fields", "value": str or array of fields } ] },
  "thank_you_page": { "title": str, "message": str, "year": number, "mission": str },
  "frontend_code": { "react": str, "angular": str },
  "architecture": { "workflow": [str, ...] }
}
Always include at least name and email fields. Proactively expand the form with additional relevant fields (including hidden/system/helper fields if helpful) beyond what the user explicitly mentions. Keep values concise and include useful defaults/options where possible.
`;

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/auth/register", (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: "email and password required" });

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) return res.status(409).json({ error: "user already exists" });

  const hash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)")
    .run(email, hash);

  const token = createToken({ id: info.lastInsertRowid, email });
  res.json({ token, user: { id: info.lastInsertRowid, email } });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: "email and password required" });

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: "invalid credentials" });
  }

  const token = createToken({ id: user.id, email });
  res.json({ token, user: { id: user.id, email } });
});

app.get("/api/forms", authMiddleware, (req, res) => {
  const rows = db.prepare("SELECT id, data, share_token, created_at FROM forms WHERE user_id = ? ORDER BY created_at DESC").all(req.user.id);
  res.json({
    forms: rows.map((row) => {
      const data = JSON.parse(row.data);
      return { id: row.id, share_token: row.share_token, summary: data.summary ?? "Untitled form", intent: data.intent ?? "other" };
    }),
  });
});

app.post("/api/forms", authMiddleware, (req, res) => {
  const initial = defaultForm();
  const info = db
    .prepare("INSERT INTO forms (user_id, data, share_token) VALUES (?, ?, ?)")
    .run(req.user.id, JSON.stringify(initial), null);
  res.json({ form_id: Number(info.lastInsertRowid), form: initial, share_token: null });
});

app.get("/api/form/:id", authMiddleware, (req, res) => {
  const form = db.prepare("SELECT * FROM forms WHERE id = ? AND user_id = ?").get(req.params.id, req.user.id);
  if (!form) return res.status(404).json({ error: "Form not found" });
  res.json({ form: JSON.parse(form.data), share_token: form.share_token, form_id: form.id });
});

app.post("/api/chat", authMiddleware, async (req, res) => {
  const { message, lang = "en", form_id } = req.body ?? {};
  if (!message) return res.status(400).json({ error: "message is required" });

  let form = null;
  if (form_id) {
    form = db.prepare("SELECT * FROM forms WHERE id = ? AND user_id = ?").get(form_id, req.user.id);
  } else {
    const initial = defaultForm();
    const info = db
      .prepare("INSERT INTO forms (user_id, data, share_token) VALUES (?, ?, ?)")
      .run(req.user.id, JSON.stringify(initial), null);
    form = { id: Number(info.lastInsertRowid), data: JSON.stringify(initial), share_token: null };
  }

  const currentForm = form ? JSON.parse(form.data) : defaultForm();

  const messages = [
    { role: "system", content: SYSTEM_PROMPT },
    {
      role: "user",
      content: `Language: ${lang}
Current form JSON (edit if needed): ${JSON.stringify(currentForm)}
User message: ${message}`,
    },
  ];

  try {
    const completion = await groq.chat.completions.create({
      model: MODEL,
      messages,
      max_tokens: 512,
      temperature: 0.7,
    });

    const raw = completion?.choices?.[0]?.message?.content || "";
    const parsed = extractJsonBlock(raw);
    const normalized = normalizeResponse(parsed);

    const shareToken = form?.share_token ?? null;
    const formId = form?.id ?? null;

    db.prepare("UPDATE forms SET data = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(
      JSON.stringify(normalized),
      formId,
    );

    res.json({ form: normalized, share_token: shareToken, form_id: formId });
  } catch (error) {
    console.error("Nexus chat error:", error);
    res.status(502).json({ error: "Failed to generate Nexus form response", detail: error?.message });
  }
});

app.post("/api/share", authMiddleware, (req, res) => {
  const { form_id } = req.body ?? {};
  if (!form_id) return res.status(400).json({ error: "form_id is required" });
  const form = db.prepare("SELECT * FROM forms WHERE id = ? AND user_id = ?").get(form_id, req.user.id);
  if (!form) return res.status(404).json({ error: "Form not found" });

  const token = form.share_token || randomUUID();
  db.prepare("UPDATE forms SET share_token = ? WHERE id = ?").run(token, form.id);
  res.json({ share_token: token, share_url: `/share/${token}`, form_id: form.id });
});

app.get("/api/share/:token", (req, res) => {
  const form = db.prepare("SELECT * FROM forms WHERE share_token = ?").get(req.params.token);
  if (!form) return res.status(404).json({ error: "Form not found" });
  res.json({ form: JSON.parse(form.data), share_token: form.share_token });
});

app.post("/api/submissions", (req, res) => {
  const { data, share_token } = req.body ?? {};
  if (!data || typeof data !== "object") return res.status(400).json({ error: "data is required" });
  if (!share_token) return res.status(400).json({ error: "share_token is required" });

  const form = db.prepare("SELECT * FROM forms WHERE share_token = ?").get(share_token);
  if (!form) return res.status(404).json({ error: "Form not found" });

  db.prepare("INSERT INTO submissions (form_id, data) VALUES (?, ?)").run(form.id, JSON.stringify(data));
  res.json({ ok: true });
});

app.get("/api/dashboard/submissions", authMiddleware, (req, res) => {
  const formId = req.query.form_id ? Number(req.query.form_id) : null;
  if (!formId) return res.status(400).json({ error: "form_id query param is required" });

  const rows = db
    .prepare(
      `
      SELECT s.id, s.created_at, s.data
      FROM submissions s
      JOIN forms f ON f.id = s.form_id
      WHERE f.user_id = ? AND f.id = ?
      ORDER BY s.created_at DESC
    `,
    )
    .all(req.user.id, formId)
    .map((row) => ({
      id: row.id,
      created_at: row.created_at,
      data: JSON.parse(row.data),
    }));
  res.json({ submissions: rows });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Nexus Express backend listening on http://localhost:${PORT}`);
});

function createToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "unauthorized" });
  const token = auth.slice("Bearer ".length);
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "invalid token" });
  }
}

function ensureSchema(dbInstance) {
  dbInstance
    .prepare(
      `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `,
    )
    .run();

  dbInstance
    .prepare(
      `
      CREATE TABLE IF NOT EXISTS forms (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        data TEXT NOT NULL,
        share_token TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (id)
      );
    `,
    )
    .run();

  dbInstance
    .prepare(
      `
      CREATE TABLE IF NOT EXISTS submissions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        form_id INTEGER NOT NULL,
        data TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (form_id) REFERENCES forms (id)
      );
    `,
    )
    .run();
}

function extractJsonBlock(text) {
  const match = text.match(/{[\s\S]*}/);
  if (!match) {
    throw new Error("Model response did not contain JSON");
  }
  let cleaned = match[0].trim();
  cleaned = cleaned.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();

  for (let i = 0; i < 5; i++) {
    try {
      return JSON.parse(cleaned);
    } catch (err) {
      const next = cleaned.replace(/,\s*([}\]])/g, "$1");
      const controlStripped = next.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ");
      if (controlStripped !== cleaned) {
        cleaned = controlStripped;
        continue;
      }
      if (next !== cleaned) {
        cleaned = next;
        continue;
      }
      // As a last resort, try jsonrepair
      try {
        const repaired = jsonrepair(cleaned);
        return JSON.parse(repaired);
      } catch {
        throw err;
      }
    }
  }
  throw new Error("Unable to parse model JSON after sanitization");
}

function sanitizeFields(fields) {
  const allowed = new Set(["text", "email", "number", "textarea", "select", "date", "hidden"]);
  const cleaned = [];

  if (Array.isArray(fields)) {
    for (const field of fields) {
      if (!field || typeof field !== "object") continue;
      const incomingType = field.type && typeof field.type === "string" ? field.type : "text";
      const normalizedType = allowed.has(incomingType) ? incomingType : "text";
      const entry = {
        label: (field.label || "Field").toString().trim() || "Field",
        id: (field.id || "field").toString().trim() || "field",
        type: normalizedType,
        required: Boolean(field.required),
      };
      if (normalizedType === "select") {
        const options = Array.isArray(field.options) ? field.options : ["Option 1", "Option 2"];
        entry.options = options.map(String);
      } else if (Array.isArray(field.options)) {
        entry.options = field.options.map(String);
      }
      cleaned.push(entry);
    }
  }

  const baseFields = [
    { label: "Full Name", id: "name", type: "text", required: true },
    { label: "Email Address", id: "email", type: "email", required: true },
  ];
  const existingIds = new Set(cleaned.map((f) => f.id));
  for (const base of baseFields) {
    if (!existingIds.has(base.id)) cleaned.unshift(base);
  }

  return cleaned;
}

function sanitizePdfContent(content, fields) {
  const sanitized = [];
  if (Array.isArray(content)) {
    for (const item of content) {
      if (!item || typeof item !== "object") continue;
      if (!["header", "text", "form_fields"].includes(item.type)) continue;
      if (item.type === "form_fields") {
        sanitized.push({ type: "form_fields", value: fields });
      } else {
        sanitized.push({ type: item.type, value: String(item.value ?? "") });
      }
    }
  }

  if (!sanitized.length) {
    sanitized.push({ type: "header", value: "Nexus Dynamic Form" });
    sanitized.push({ type: "form_fields", value: fields });
  }
  return sanitized;
}

function normalizeResponse(data) {
  const fields = sanitizeFields(data?.fields ?? []);
  const pdfTitle = data?.pdf?.title ?? "Nexus Dynamic Form";

  return {
    intent: data?.intent ?? "other",
    summary:
      data?.summary ??
      "Axolotl AI generated a personalized dynamic form for your request.",
    extracted_data: data?.extracted_data ?? {},
    fields,
    pdf: {
      title: pdfTitle,
      content: sanitizePdfContent(data?.pdf?.content ?? [], fields),
    },
    thank_you_page:
      data?.thank_you_page ?? {
        title: "Signal Received!",
        message: "The Nexus has processed your request.",
        year: 2025,
        mission: "Bridge human intent with adaptive forms for the Nuit de l'Info 2025.",
      },
    frontend_code:
      data?.frontend_code ?? {
        react: "// React form renderer goes here",
        angular: "// Angular form renderer goes here",
      },
    architecture:
      data?.architecture ?? {
        workflow: ["User submits request", "LLM creates form JSON", "Frontend renders dynamic form"],
      },
  };
}

function defaultForm() {
  return {
    intent: "contact",
    summary: "Starter form. Ask the assistant to add or remove fields.",
    extracted_data: {},
    fields: [
      { label: "Full Name", id: "name", type: "text", required: true },
      { label: "Email Address", id: "email", type: "email", required: true },
      { label: "Subject", id: "subject", type: "text", required: false },
      { label: "Message", id: "message", type: "textarea", required: true },
    ],
    pdf: { title: "Nexus Dynamic Form", content: [] },
    thank_you_page: {
      title: "Signal Received!",
      message: "The Nexus has processed your request.",
      year: 2025,
      mission: "Bridge human intent with adaptive forms for the Nuit de l'Info 2025.",
    },
    frontend_code: { react: "", angular: "" },
    architecture: { workflow: [] },
  };
}
