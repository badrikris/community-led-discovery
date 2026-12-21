import { test } from "node:test";
import assert from "node:assert/strict";
import { ENCOUNTERS, LOCATIONS, REACTIONS, CONNECTIONS } from "../shared/content.js";
import { THEME_IDS } from "../shared/themes.js";
import { findConnections, suggestTopics, ruleReply, suggestNextPlace } from "../shared/discovery.js";

const entry = (id, encounterId, extra = {}) => ({ id, kind: "encounter", encounterId, weight: 1, ...extra });

test("content is well formed", () => {
  const ids = new Set();
  for (const e of ENCOUNTERS) {
    assert.ok(!ids.has(e.id), `duplicate id ${e.id}`);
    ids.add(e.id);
    assert.ok(LOCATIONS.some((l) => l.id === e.location), `${e.id} has unknown location`);
    for (const t of e.themes) assert.ok(THEME_IDS.includes(t), `${e.id} has unknown theme ${t}`);
    if (e.type !== "open") assert.ok(REACTIONS[e.type], `${e.id} type has reactions`);
  }
  for (const c of CONNECTIONS) for (const t of c.themes) assert.ok(THEME_IDS.includes(t));
  // every content area is represented somewhere in the world
  const covered = new Set(ENCOUNTERS.flatMap((e) => e.themes));
  for (const t of THEME_IDS) assert.ok(covered.has(t), `theme ${t} has no encounters`);
  for (const l of LOCATIONS) assert.ok(ENCOUNTERS.filter((e) => e.location === l.id).length >= 4, `${l.id} needs encounters`);
});

test("participant with nothing saved gets no pattern and no topics", () => {
  assert.equal(findConnections([]).length, 0);
  assert.equal(suggestTopics([]).length, 0);
});

test("two saves are not enough for T37 to claim a pattern", () => {
  const nb = [entry("a", "woods-scene-requested"), entry("b", "woods-statement-request")];
  assert.equal(findConnections(nb).length, 0);
});

test("related saves surface the customer-value connection", () => {
  const nb = [entry("a", "woods-scene-requested"), entry("b", "woods-statement-request"), entry("c", "maze-dilemma-bigcustomer")];
  assert.equal(findConnections(nb)[0].connection.id, "requests-value");
});

test("measurement interests surface the impact connection", () => {
  const nb = [entry("a", "swamp-statement-independent"), entry("b", "valley-statement-unsuccessful"), entry("c", "mountain-scene-businesscase")];
  assert.equal(findConnections(nb)[0].connection.id, "measuring-impact");
});

test("several unrelated thoughts still produce a sensible suggestion", () => {
  const nb = [entry("a", "wonder-statement-deciding"), entry("b", "circus-noticed-outside"), entry("c", "front-dilemma-speed")];
  const topics = suggestTopics(nb);
  assert.ok(topics.length >= 1);
});

test("a participant who arrives with a problem keeps their own words", () => {
  const intro = "Our roadmap keeps getting rewritten by whoever shouted last";
  const topics = suggestTopics([{ id: "p", kind: "personal", text: intro, weight: 2 }], { intro });
  assert.ok(topics[0].title.startsWith("Our roadmap keeps getting rewritten"));
  assert.ok(topics[0].question.includes("Our roadmap"));
});

test("disagreement is welcomed, not argued with", () => {
  assert.match(ruleReply("I completely disagree with that poster").reply, /disagreement/i);
});

test("suggestions point somewhere not yet visited", () => {
  const nb = [entry("a", "swamp-statement-independent"), entry("b", "swamp-scene-offsite")];
  const s = suggestNextPlace(nb, ["swamp"], "swamp");
  assert.ok(s && s.location.id !== "swamp");
});
