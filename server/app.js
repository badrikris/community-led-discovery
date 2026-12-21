import express from "express";
import crypto from "node:crypto";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { openDb } from "./db.js";
import * as ai from "./ai.js";
import { classifyText, THEMES, THEME_IDS } from "../shared/themes.js";
import { similarity } from "../shared/discovery.js";

const here = path.dirname(fileURLToPath(import.meta.url));

// ── tiny helpers ─────────────────────────────────────────────────────────
function rateLimit({ windowMs, max }) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || "unknown";
    const now = Date.now();
    const rec = hits.get(key) || { count: 0, reset: now + windowMs };
    if (now > rec.reset) { rec.count = 0; rec.reset = now + windowMs; }
    rec.count++;
    hits.set(key, rec);
    if (hits.size > 5000) for (const [k, v] of hits) if (now > v.reset) hits.delete(k);
    if (rec.count > max) return res.status(429).json({ error: "Too many requests. Please wait a moment." });
    next();
  };
}

const clean = (v, max) => String(v ?? "").replace(/\u0000/g, "").trim().slice(0, max);

function parseCookies(header = "") {
  const out = {};
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

function csvCell(v) {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // guard against spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
}

// ── app ──────────────────────────────────────────────────────────────────
export function createApp({ dbFile = process.env.DB_FILE || path.join(here, "..", "data", "safari.db"), organiserPassword = process.env.ORGANISER_PASSWORD, sessionSecret = process.env.SESSION_SECRET } = {}) {
  const app = express();
  const db = openDb(dbFile);
  const secret = sessionSecret || crypto.randomBytes(32).toString("hex");
  const secureCookies = process.env.NODE_ENV === "production";

  app.disable("x-powered-by");
  app.set("trust proxy", process.env.TRUST_PROXY === "1" ? 1 : false);
  app.use((req, res, next) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "same-origin");
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; script-src 'self'; connect-src 'self'; frame-ancestors 'none'");
    next();
  });
  app.use("/api", express.json({ limit: "64kb" }));

  // ── organiser session ──
  const sign = (payload) => {
    const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
    const mac = crypto.createHmac("sha256", secret).update(body).digest("base64url");
    return `${body}.${mac}`;
  };
  const verify = (token) => {
    if (!token || !token.includes(".")) return null;
    const [body, mac] = token.split(".");
    const expected = crypto.createHmac("sha256", secret).update(body).digest("base64url");
    const a = Buffer.from(mac); const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(body, "base64url").toString());
    return payload.exp > Date.now() ? payload : null;
  };
  const requireOrganiser = (req, res, next) => {
    if (!organiserPassword) return res.status(503).json({ error: "Organiser access is not configured. Set ORGANISER_PASSWORD on the server." });
    const session = verify(parseCookies(req.headers.cookie).safari_org);
    if (!session) return res.status(401).json({ error: "Please sign in." });
    // Simple CSRF guard for state-changing requests.
    if (req.method !== "GET" && req.headers["x-requested-with"] !== "safari") return res.status(403).json({ error: "Forbidden" });
    next();
  };

  // ── public API ──
  app.get("/api/health", (req, res) => {
    let storage = false;
    try { storage = db.ping(); } catch { storage = false; }
    res.json({ ok: true, storage, ai: ai.aiEnabled() });
  });

  const t37Limit = rateLimit({ windowMs: 60_000, max: 30 });
  const sanitiseNotebook = (nb) => (Array.isArray(nb) ? nb.slice(-40) : []).map((e) => ({
    id: clean(e.id, 60), kind: clean(e.kind, 20), text: clean(e.text, 400), reaction: clean(e.reaction, 80), note: clean(e.note, 600), themes: Array.isArray(e.themes) ? e.themes.filter((t) => THEME_IDS.includes(t)) : [], encounterId: clean(e.encounterId, 60), weight: Number(e.weight) || 1,
  }));

  app.post("/api/t37/respond", t37Limit, async (req, res) => {
    const message = clean(req.body?.message, 1200);
    if (!message) return res.status(400).json({ error: "Say something first." });
    res.json(await ai.respond({ message, notebook: sanitiseNotebook(req.body?.notebook) }));
  });

  app.post("/api/t37/topics", t37Limit, async (req, res) => {
    res.json(await ai.topics({ notebook: sanitiseNotebook(req.body?.notebook), intro: clean(req.body?.intro, 1200) }));
  });

  app.post("/api/t37/shape", t37Limit, async (req, res) => {
    const mode = req.body?.mode === "combine" ? "combine" : "refine";
    const topic = req.body?.topic && { title: clean(req.body.topic.title, 120), question: clean(req.body.topic.question, 400), context: clean(req.body.topic.context, 800) };
    const items = (Array.isArray(req.body?.items) ? req.body.items.slice(0, 8) : []).map((i) => ({ title: clean(i.title, 200), text: clean(i.text, 400), question: clean(i.question, 400), note: clean(i.note, 600), themes: Array.isArray(i.themes) ? i.themes.filter((t) => THEME_IDS.includes(t)) : undefined }));
    if (mode === "refine" && !topic?.title && !topic?.question) return res.status(400).json({ error: "Nothing to refine yet." });
    if (mode === "combine" && items.length < 2) return res.status(400).json({ error: "Choose at least two thoughts to combine." });
    res.json(await ai.shape({ mode, topic, items, instruction: clean(req.body?.instruction, 300) }));
  });

  const submitLimit = rateLimit({ windowMs: 10 * 60_000, max: 20 });
  app.post("/api/submissions", submitLimit, (req, res) => {
    const b = req.body || {};
    const clientId = clean(b.clientId, 80);
    const card = b.card || {};
    const title = clean(card.title, 120);
    const question = clean(card.question, 500);
    const introduce = ["yes", "maybe", "no"].includes(b.introduce) ? b.introduce : null;
    const attribution = ["named", "anonymous"].includes(b.attribution) ? b.attribution : null;
    const name = attribution === "named" ? clean(b.name, 80) : "";
    const email = clean(b.email, 120);
    const errors = [];
    if (!/^[A-Za-z0-9_-]{8,80}$/.test(clientId)) errors.push("Missing submission reference.");
    if (title.length < 3) errors.push("The card needs a title.");
    if (question.length < 8) errors.push("The card needs a question or problem statement.");
    if (!introduce) errors.push("Let us know whether you’d introduce it.");
    if (!attribution) errors.push("Let us know whether your name can go with it.");
    if (attribution === "named" && name.length < 1) errors.push("Add the name you’d like shown.");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("That email address doesn’t look quite right.");
    if (errors.length) return res.status(400).json({ error: errors.join(" ") });

    const context = clean(card.context, 1500);
    const explore = clean(card.explore, 1000);
    const declared = Array.isArray(b.themes) ? b.themes.filter((t) => THEME_IDS.includes(t)) : [];
    const themes = [...new Set([...declared, ...classifyText(`${title} ${question} ${context} ${explore}`)])].slice(0, 5);
    const journey = { locationsVisited: Math.min(Number(b.journey?.locationsVisited) || 0, 50), thoughtsSaved: Math.min(Number(b.journey?.thoughtsSaved) || 0, 500) };
    try {
      const result = db.createSubmission({ clientId, title, question, context, explore, themes, introduce, attribution, name, email: introduce !== "no" || attribution === "named" ? email : "", journey });
      res.status(result.duplicate ? 200 : 201).json(result);
    } catch (err) {
      console.error("[submissions] storage failed:", err);
      res.status(503).json({ error: "We couldn’t save that just now. Nothing was submitted; please try again." });
    }
  });

  // ── organiser API ──
  const loginLimit = rateLimit({ windowMs: 15 * 60_000, max: 10 });
  app.post("/api/organiser/login", loginLimit, (req, res) => {
    if (!organiserPassword) return res.status(503).json({ error: "Organiser access is not configured. Set ORGANISER_PASSWORD on the server." });
    const given = crypto.createHash("sha256").update(String(req.body?.password || "")).digest();
    const expected = crypto.createHash("sha256").update(organiserPassword).digest();
    if (!crypto.timingSafeEqual(given, expected)) return res.status(401).json({ error: "That password isn’t right." });
    const token = sign({ role: "organiser", exp: Date.now() + 12 * 3600_000 });
    res.setHeader("Set-Cookie", `safari_org=${token}; HttpOnly; SameSite=Strict; Path=/api/organiser; Max-Age=43200${secureCookies ? "; Secure" : ""}`);
    res.json({ ok: true });
  });
  app.post("/api/organiser/logout", (req, res) => {
    res.setHeader("Set-Cookie", "safari_org=; HttpOnly; SameSite=Strict; Path=/api/organiser; Max-Age=0");
    res.json({ ok: true });
  });

  const withAnalysis = (rows) => {
    return rows.map((r) => {
      const similar = rows
        .filter((o) => o.id !== r.id)
        .map((o) => ({ id: o.id, title: o.title, score: similarity(r, o) }))
        .filter((o) => o.score >= 0.25)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)
        .map((o) => ({ ...o, score: Math.round(o.score * 100) / 100 }));
      return { ...r, similar };
    });
  };

  app.get("/api/organiser/session", requireOrganiser, (req, res) => res.json({ ok: true }));

  app.get("/api/organiser/submissions", requireOrganiser, (req, res) => {
    const rows = withAnalysis(db.list());
    const counts = {};
    for (const r of rows) for (const t of r.themes) counts[t] = (counts[t] || 0) + 1;
    const themes = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([id, count]) => ({ id, label: THEMES[id]?.label || id, count, submissionIds: rows.filter((r) => r.themes.includes(id)).map((r) => r.id) }));
    res.json({ submissions: rows, themes });
  });

  app.patch("/api/organiser/submissions/:id", requireOrganiser, (req, res) => {
    const updated = db.updateMeta(req.params.id, { shortlisted: req.body?.shortlisted, tableAssignment: req.body?.tableAssignment, organiserNote: req.body?.organiserNote });
    if (!updated) return res.status(404).json({ error: "Not found" });
    res.json(updated);
  });

  app.get("/api/organiser/export.csv", requireOrganiser, (req, res) => {
    const rows = db.list();
    const head = ["id", "created_at", "title", "question", "context", "hopes_to_explore", "themes", "willing_to_introduce", "attribution", "name", "email", "shortlisted", "table", "organiser_note", "locations_visited", "thoughts_saved"];
    const lines = [head.join(",")];
    for (const r of rows) {
      lines.push([r.id, r.createdAt, r.title, r.question, r.context, r.explore, r.themes.map((t) => THEMES[t]?.label || t).join("; "), r.introduce, r.attribution, r.name, r.email, r.shortlisted ? "yes" : "no", r.tableAssignment, r.organiserNote, r.journey?.locationsVisited ?? "", r.journey?.thoughtsSaved ?? ""].map(csvCell).join(","));
    }
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", `attachment; filename="product-safari-topics-${new Date().toISOString().slice(0, 10)}.csv"`);
    res.send("\uFEFF" + lines.join("\r\n"));
  });

  app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

  // ── static front end (production) ──
  const dist = path.join(here, "..", "dist");
  if (fs.existsSync(dist)) {
    app.use(express.static(dist, { maxAge: "7d", index: false, setHeaders: (res, p) => { if (p.endsWith(".html")) res.setHeader("Cache-Control", "no-cache"); } }));
    app.get("*", (req, res) => { res.setHeader("Cache-Control", "no-cache"); res.sendFile(path.join(dist, "index.html")); });
  }

  app.use((err, req, res, next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Malformed request." });
    if (err.type === "entity.too.large") return res.status(413).json({ error: "That’s a bit too long." });
    console.error(err);
    res.status(500).json({ error: "Something went wrong on our side." });
  });

  app.locals.db = db;
  return app;
}
