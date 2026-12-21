import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";

let server;
let base;

before(async () => {
  delete process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_AUTH_TOKEN;
  const app = createApp({ dbFile: ":memory:", organiserPassword: "correct horse", sessionSecret: "test-secret" });
  await new Promise((r) => { server = app.listen(0, r); });
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

const post = (path, body, headers = {}) =>
  fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });

const card = (over = {}) => ({
  clientId: "card_test_0001",
  card: { title: "The purpose of OKRs", question: "What makes OKRs influence real product decisions?", context: "Our OKRs live in a deck.", explore: "" },
  themes: ["okrs"],
  introduce: "maybe",
  attribution: "anonymous",
  ...over,
});

async function login() {
  const res = await post("/api/organiser/login", { password: "correct horse" });
  assert.equal(res.status, 200);
  return res.headers.get("set-cookie").split(";")[0];
}

test("health reports storage and AI status", async () => {
  const res = await fetch(base + "/api/health");
  const body = await res.json();
  assert.equal(body.storage, true);
  assert.equal(body.ai, false);
});

test("a submission is stored once, even if sent twice", async () => {
  const first = await post("/api/submissions", card());
  assert.equal(first.status, 201);
  const a = await first.json();
  const second = await post("/api/submissions", card());
  assert.equal(second.status, 200);
  const b = await second.json();
  assert.equal(b.id, a.id);
  assert.equal(b.duplicate, true);
});

test("invalid submissions are rejected with a reason", async () => {
  const res = await post("/api/submissions", card({ clientId: "card_test_0002", card: { title: "", question: "x" }, introduce: "sometimes" }));
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.match(body.error, /title/);
});

test("named attribution needs a name; anonymous discards one", async () => {
  const missing = await post("/api/submissions", card({ clientId: "card_test_0003", attribution: "named" }));
  assert.equal(missing.status, 400);
  const anon = await post("/api/submissions", card({ clientId: "card_test_0004", attribution: "anonymous", name: "Should Not Be Stored" }));
  assert.equal(anon.status, 201);
  const cookie = await login();
  const list = await (await fetch(base + "/api/organiser/submissions", { headers: { cookie } })).json();
  assert.ok(!list.submissions.some((s) => s.name === "Should Not Be Stored"), "names are only kept when the participant asks for attribution");
});

test("organiser endpoints require a session", async () => {
  const res = await fetch(base + "/api/organiser/submissions");
  assert.equal(res.status, 401);
  const bad = await post("/api/organiser/login", { password: "nope" });
  assert.equal(bad.status, 401);
});

test("organisers can list, shortlist, assign tables and export CSV", async () => {
  await post("/api/submissions", card({ clientId: "card_test_0005", attribution: "named", name: "=HYPERLINK(1)", email: "pm@example.com", introduce: "yes" }));
  const cookie = await login();
  const list = await (await fetch(base + "/api/organiser/submissions", { headers: { cookie } })).json();
  assert.ok(list.submissions.length >= 3);
  assert.ok(list.themes.some((t) => t.id === "okrs"));
  assert.ok(list.submissions[0].similar.length >= 1, "identical topics are flagged as similar");
  const target = list.submissions.find((s) => s.email === "pm@example.com");

  const noCsrf = await fetch(base + `/api/organiser/submissions/${target.id}`, { method: "PATCH", headers: { cookie, "Content-Type": "application/json" }, body: JSON.stringify({ shortlisted: true }) });
  assert.equal(noCsrf.status, 403);

  const patched = await fetch(base + `/api/organiser/submissions/${target.id}`, {
    method: "PATCH",
    headers: { cookie, "Content-Type": "application/json", "X-Requested-With": "safari" },
    body: JSON.stringify({ shortlisted: true, tableAssignment: "3" }),
  });
  const updated = await patched.json();
  assert.equal(updated.shortlisted, true);
  assert.equal(updated.tableAssignment, "3");
  assert.equal(updated.question, "What makes OKRs influence real product decisions?", "original submission text is preserved");

  const csv = await (await fetch(base + "/api/organiser/export.csv", { headers: { cookie } })).text();
  assert.match(csv, /The purpose of OKRs/);
  assert.match(csv, /"'=HYPERLINK\(1\)"/, "formula-looking cells are neutralised");
});

test("T37 replies through the rule-based fallback without an API key", async () => {
  const res = await post("/api/t37/respond", { message: "Our OKRs don't really influence what we work on", notebook: [] });
  const body = await res.json();
  assert.equal(body.source, "rules");
  assert.ok(body.reply.length > 10);
  assert.ok(body.themes.includes("okrs"));
});

test("topic suggestions come from saved thoughts and never invent context", async () => {
  const notebook = [
    { id: "e1", kind: "encounter", encounterId: "woods-scene-requested", text: "The most requested feature", reaction: "I’ve experienced this", note: "Bulk export nobody uses", weight: 1.5 },
    { id: "e2", kind: "encounter", encounterId: "woods-statement-request", text: "A customer’s feature request…", reaction: "Worth discussing", weight: 2 },
    { id: "e3", kind: "encounter", encounterId: "maze-dilemma-bigcustomer", text: "Customer requests versus product strategy", reaction: "Bookmark", weight: 2 },
  ];
  const res = await post("/api/t37/topics", { notebook });
  const body = await res.json();
  assert.ok(body.topics.length >= 1 && body.topics.length <= 3);
  assert.equal(body.topics[0].title, "The gap between customer requests and customer value");
  for (const t of body.topics) {
    if (t.context) assert.match(t.context, /Bulk export nobody uses/);
  }
});

test("refine and combine offer alternatives", async () => {
  const r = await (await post("/api/t37/shape", { mode: "refine", topic: { title: "The purpose of OKRs", question: "Why do OKRs drift?" } })).json();
  assert.ok(r.variants.length >= 2);
  const c = await (await post("/api/t37/shape", { mode: "combine", items: [{ text: "OKRs live in a deck", themes: ["okrs"] }, { text: "Sign-ups up, retention down", themes: ["metrics"] }] })).json();
  assert.equal(c.variants.length, 1);
  assert.ok(c.variants[0].title);
});

test("when storage fails, a submission is refused rather than faked", async () => {
  const app = createApp({ dbFile: ":memory:", organiserPassword: "x", sessionSecret: "s" });
  app.locals.db.close();
  const srv = await new Promise((r) => { const s = app.listen(0, () => r(s)); });
  try {
    const url = `http://127.0.0.1:${srv.address().port}`;
    const health = await (await fetch(url + "/api/health")).json();
    assert.equal(health.storage, false);
    const res = await fetch(url + "/api/submissions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(card({ clientId: "card_test_down1" })) });
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.ok(!body.id, "no id is returned for an unsaved submission");
  } finally {
    srv.close();
  }
});
