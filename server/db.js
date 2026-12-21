// Persistent storage for approved submissions, using Node's built-in SQLite.
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export function openDb(file) {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS submissions (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      title TEXT NOT NULL,
      question TEXT NOT NULL,
      context TEXT NOT NULL DEFAULT '',
      explore TEXT NOT NULL DEFAULT '',
      themes TEXT NOT NULL DEFAULT '[]',
      introduce TEXT NOT NULL,
      attribution TEXT NOT NULL,
      name TEXT,
      email TEXT,
      journey TEXT NOT NULL DEFAULT '{}',
      shortlisted INTEGER NOT NULL DEFAULT 0,
      table_assignment TEXT NOT NULL DEFAULT '',
      organiser_note TEXT NOT NULL DEFAULT ''
    );
  `);

  const insert = db.prepare(`INSERT INTO submissions
    (id, client_id, created_at, title, question, context, explore, themes, introduce, attribution, name, email, journey)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const byClient = db.prepare("SELECT id, created_at FROM submissions WHERE client_id = ?");
  const all = db.prepare("SELECT * FROM submissions ORDER BY created_at DESC");
  const byId = db.prepare("SELECT * FROM submissions WHERE id = ?");
  const update = db.prepare("UPDATE submissions SET shortlisted = ?, table_assignment = ?, organiser_note = ? WHERE id = ?");

  const toRow = (r) => r && {
    id: r.id,
    createdAt: r.created_at,
    title: r.title,
    question: r.question,
    context: r.context,
    explore: r.explore,
    themes: JSON.parse(r.themes || "[]"),
    introduce: r.introduce,
    attribution: r.attribution,
    name: r.name || "",
    email: r.email || "",
    journey: JSON.parse(r.journey || "{}"),
    shortlisted: !!r.shortlisted,
    tableAssignment: r.table_assignment,
    organiserNote: r.organiser_note,
  };

  return {
    /** Insert once per client_id. Returns { id, duplicate }. */
    createSubmission(s) {
      const existing = byClient.get(s.clientId);
      if (existing) return { id: existing.id, createdAt: existing.created_at, duplicate: true };
      const id = crypto.randomUUID();
      const createdAt = new Date().toISOString();
      try {
        insert.run(id, s.clientId, createdAt, s.title, s.question, s.context, s.explore, JSON.stringify(s.themes),
          s.introduce, s.attribution, s.name || null, s.email || null, JSON.stringify(s.journey || {}));
      } catch (err) {
        // Concurrent duplicate: the unique constraint won the race.
        const again = byClient.get(s.clientId);
        if (again) return { id: again.id, createdAt: again.created_at, duplicate: true };
        throw err;
      }
      return { id, createdAt, duplicate: false };
    },
    list() {
      return all.all().map(toRow);
    },
    get(id) {
      return toRow(byId.get(id));
    },
    updateMeta(id, { shortlisted, tableAssignment, organiserNote }) {
      const cur = toRow(byId.get(id));
      if (!cur) return null;
      update.run(
        shortlisted === undefined ? (cur.shortlisted ? 1 : 0) : (shortlisted ? 1 : 0),
        tableAssignment === undefined ? cur.tableAssignment : String(tableAssignment).slice(0, 60),
        organiserNote === undefined ? cur.organiserNote : String(organiserNote).slice(0, 1000),
        id,
      );
      return toRow(byId.get(id));
    },
    ping() {
      db.prepare("SELECT 1").get();
      return true;
    },
    close() {
      db.close();
    },
  };
}
