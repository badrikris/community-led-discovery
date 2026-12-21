// Rule-based discovery engine. Runs in the browser (so the safari works even
// if the server or AI is unavailable) and on the server (as the AI fallback).
import { CONNECTIONS, ENCOUNTER_BY_ID, REACTION_REPLIES, LOCATIONS, ENCOUNTERS } from "./content.js";
import { classifyText, THEMES } from "./themes.js";

export function hashString(s = "") {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function pick(list, seed = "") {
  if (!list || !list.length) return "";
  return list[hashString(seed) % list.length];
}

export function replyForReaction(reactionId, encounterId) {
  return pick(REACTION_REPLIES[reactionId] || REACTION_REPLIES.save, `${reactionId}:${encounterId}`);
}

/** Themes for a notebook entry: curated encounter themes plus anything in the participant's own words. */
export function entryThemes(entry) {
  const base = entry.themes && entry.themes.length ? entry.themes : (ENCOUNTER_BY_ID[entry.encounterId]?.themes || []);
  const fromWords = entry.note ? classifyText(entry.note) : [];
  const fromText = entry.kind !== "encounter" && entry.text ? classifyText(entry.text) : [];
  return [...new Set([...base, ...fromWords, ...fromText])];
}

export function entryWeight(entry) {
  let w = entry.weight ?? 1;
  if (entry.note && entry.note.trim().length > 3) w += 1;
  if (entry.kind === "personal" || entry.kind === "conversation") w += 0.5;
  return w;
}

export function themeScores(entries) {
  const scores = {};
  for (const e of entries) {
    const w = entryWeight(e);
    for (const t of entryThemes(e)) scores[t] = (scores[t] || 0) + w;
  }
  return scores;
}

/**
 * Find possible connections between saved thoughts. Only returns a connection
 * when there is genuine support: at least three entries touching it, from at
 * least two distinct sources, and at least one touching its core theme.
 */
export function findConnections(entries, { minEntries = 3 } = {}) {
  const results = [];
  for (const c of CONNECTIONS) {
    const support = entries.filter((e) => entryThemes(e).some((t) => c.themes.includes(t)));
    const core = support.filter((e) => entryThemes(e).some((t) => c.core.includes(t)));
    const sources = new Set(support.map((e) => e.encounterId || e.id));
    if (support.length < minEntries || sources.size < 2 || core.length < 1) continue;
    const score = support.reduce((s, e) => {
      const overlap = entryThemes(e).filter((t) => c.themes.includes(t)).length;
      return s + entryWeight(e) * (1 + 0.25 * (overlap - 1));
    }, 0);
    results.push({ connection: c, entryIds: support.map((e) => e.id), score });
  }
  return results.sort((a, b) => b.score - a.score);
}

function firstWords(s, n) {
  const words = String(s).replace(/\s+/g, " ").trim().split(" ");
  const out = words.slice(0, n).join(" ");
  return words.length > n ? `${out}…` : out;
}

function participantWords(entries) {
  return entries.filter((e) => e.note && e.note.trim()).map((e) => e.note.trim());
}

/**
 * Suggest one to three discussion topics. Context is built only from the
 * participant's own words; nothing is invented about their circumstances.
 */
export function suggestTopics(entries, { intro = "" } = {}) {
  const topics = [];
  const conns = findConnections(entries, { minEntries: 2 });
  const used = new Set();
  for (const { connection, entryIds } of conns) {
    if (topics.length >= 3) break;
    const relevant = entries.filter((e) => entryIds.includes(e.id));
    const words = participantWords(relevant);
    const variant = connection.topics[topics.length === 0 ? 0 : (hashString(entryIds.join()) % connection.topics.length)];
    if (used.has(variant.title)) continue;
    used.add(variant.title);
    topics.push({
      id: `t-${connection.id}`,
      title: variant.title,
      question: variant.question,
      context: words.length ? words.slice(0, 2).map((w) => `“${firstWords(w, 40)}”`).join(" ") : "",
      explore: "",
      basedOn: entryIds,
      why: `Drawn from ${relevant.length} things you saved about ${connection.phrase}.`,
    });
  }

  // The participant's own thread, in their own words.
  const personal = entries.filter((e) => (e.kind === "personal" || e.kind === "conversation") && e.text);
  const ownText = intro?.trim() || personal[0]?.text;
  if (ownText && topics.length < 3) {
    topics.unshift({
      id: "t-own",
      title: firstWords(ownText, 9).replace(/[.?!]$/, ""),
      question: /\?\s*$/.test(ownText.trim()) ? ownText.trim() : `What can product managers learn from each other about this: ${firstWords(ownText, 30)}`,
      context: "",
      explore: "",
      basedOn: personal.map((e) => e.id),
      why: "In your own words, from what you brought with you.",
    });
  }

  // A single strong encounter can still be a topic.
  if (!topics.length) {
    const strong = [...entries].sort((a, b) => entryWeight(b) - entryWeight(a))[0];
    if (strong) {
      const enc = ENCOUNTER_BY_ID[strong.encounterId];
      const text = enc?.text || enc?.tension || enc?.t37 || strong.text;
      topics.push({
        id: `t-${strong.id}`,
        title: enc?.tension || firstWords(text, 9),
        question: enc?.type === "thought" ? text : `Is it true that ${lowerFirst(text).replace(/[.]$/, "")}? And if so, what do we do about it?`,
        context: strong.note ? `“${firstWords(strong.note, 40)}”` : "",
        explore: "",
        basedOn: [strong.id],
        why: "The one that seemed to catch your attention most.",
      });
    }
  }
  return topics.slice(0, 3);
}

function lowerFirst(s = "") {
  return s.charAt(0).toLowerCase() + s.slice(1);
}

/** Offer alternative phrasings of a topic without changing its intent. */
export function refineTopic(topic, instruction = "") {
  const title = (topic.title || "").trim();
  const q = (topic.question || "").trim().replace(/\?$/, "");
  const core = lowerFirst(title);
  const variants = [];
  const wants = instruction.toLowerCase();
  if (wants.includes("short") || wants.includes("simpl")) {
    variants.push({ title: firstWords(title, 6).replace(/…$/, ""), question: `${firstWords(q, 14).replace(/…$/, "")}?` });
  }
  variants.push({ title, question: `What have product managers actually tried when it comes to ${core}, and what happened?` });
  variants.push({ title, question: `When does ${core} become a real problem, and when is it simply part of the job?` });
  variants.push({ title: `Rethinking ${core}`, question: `If we started from scratch, how would we approach ${core} differently?` });
  return variants.slice(0, 3);
}

/** Combine several thoughts or topics into one exploration. */
export function combineItems(items) {
  const texts = items.map((i) => i.title || i.text || "").filter(Boolean);
  const themes = {};
  for (const i of items) for (const t of i.themes || classifyText(`${i.title || ""} ${i.text || ""} ${i.note || ""}`)) themes[t] = (themes[t] || 0) + 1;
  const top = Object.entries(themes).sort((a, b) => b[1] - a[1]).map(([t]) => THEMES[t]?.label.toLowerCase()).filter(Boolean);
  const title = top.length >= 2 ? `Where ${top[0]} meets ${top[1]}` : `A thread through ${texts.length} thoughts`;
  const notes = items.map((i) => i.note).filter(Boolean);
  return {
    title,
    question: `What connects ${texts.slice(0, 3).map((t) => `“${firstWords(t, 10)}”`).join(" and ")}, and what does that suggest about how we work?`,
    context: notes.slice(0, 2).map((n) => `“${firstWords(n, 40)}”`).join(" "),
    explore: "",
  };
}

// Reflective responses for free-text conversation, by theme.
const THEME_REFLECTIONS = {
  okrs: ["So the goals exist, but the work seems to have a life of its own. Interesting.", "Goals that don’t change decisions. That’s a common creature in the swamp."],
  metrics: ["The numbers are there. Whether they mean anything is another question.", "Measured, certainly. Understood is a different word."],
  roi: ["Everyone wants the return. Fewer people want to pay for finding out.", "A business case and a business result, walking in opposite directions."],
  discovery: ["So what customers say and what they need aren’t quite the same thing.", "The customer is speaking. The question is what they’re actually saying."],
  prioritisation: ["Everything matters, so nothing can wait. A familiar knot.", "So the hard part isn’t choosing. It’s living with what you didn’t choose."],
  stakeholders: ["Several people, several definitions of ‘important’.", "So the product is shaped as much by who asks as by what’s needed."],
  influence: ["So it comes down to moving people you can’t instruct.", "Influence, the long way round. It’s usually the only way."],
  strategy: ["So the strategy exists, but it isn’t the thing doing the deciding.", "A coherent product is harder to keep than to describe."],
  market: ["Watching the market and learning from it aren’t quite the same activity.", "So the competitor sets the agenda more than you’d like."],
  growth: ["Growth, but at a price you’re not sure about.", "So the number goes up. The question is whether the product does."],
  ai: ["So building got easier, and deciding didn’t.", "A clever answer, still looking for its question."],
  adoption: ["Built, launched, and then very quiet. A familiar little mystery.", "So the gap is between shipping it and anyone caring."],
  culture: ["That sounds less like a process problem and more like a habit.", "So the team knows what it should do. Something else decides what it does."],
  techdebt: ["The invisible work, becoming very visible.", "So ‘later’ has arrived."],
  delivery: ["So the delivery machine is winning the argument.", "Speed, and the question of speed towards what."],
  leadership: ["So the question is what leading actually means here.", "Leadership as deciding, or as making decisions possible. Different jobs."],
  collaboration: ["Everyone in the same meetings, somehow on different pages.", "So the seams between teams are where things fray."],
  role: ["The job keeps shifting under your feet. Interesting.", "So it isn’t quite clear what a product manager is for, there."],
};

const GENERIC_REFLECTIONS = [
  "That reminds me of something interesting. Let’s keep it in the notebook.",
  "There might be a better question hiding in there.",
  "Let’s leave that thought here for a while.",
  "Hm. I hadn’t drawn that part of the map.",
];

const FOLLOW_UPS = [
  "What makes it hard, would you say?",
  "Is that something you see often, or was it once?",
  "Who else would recognise that, do you think?",
  "",
  "",
];

/** Rule-based T37 reply to something the participant says. */
export function ruleReply(message = "") {
  const text = String(message).trim();
  const lower = text.toLowerCase();
  const themes = classifyText(text);
  const seed = text;
  if (!text) return { reply: "Take your time.", themes: [] };
  if (/\b(disagree|not true|wrong|nonsense|don'?t agree|don’t agree|rubbish)\b/.test(lower)) {
    return { reply: "Good. A disagreement is usually a better starting point than an agreement. What’s your version?", themes };
  }
  if (/\b(confus|don'?t understand|don’t understand|not sure what|unclear)\b/.test(lower)) {
    return { reply: "Confusion is underrated. It usually means the question is real. What part feels muddiest?", themes };
  }
  if (/\b(hello|hi|hey)\b/.test(lower) && text.length < 20) {
    return { reply: "Hello. Say whatever’s on your mind. I’m mostly listening.", themes };
  }
  let reply;
  if (themes.length) {
    reply = pick(THEME_REFLECTIONS[themes[0]], seed);
    if (themes.length > 1 && hashString(seed) % 3 === 0) reply += ` And something about ${THEMES[themes[1]].label.toLowerCase()} in there too.`;
  } else {
    reply = pick(GENERIC_REFLECTIONS, seed);
  }
  const follow = text.length < 140 ? pick(FOLLOW_UPS, seed + "f") : "";
  return { reply: follow ? `${reply} ${follow}` : reply, themes };
}

/** Suggest somewhere to wander next, based on emerging interests. */
export function suggestNextPlace(entries, visited = [], currentId) {
  const scores = themeScores(entries);
  const top = Object.entries(scores).sort((a, b) => b[1] - a[1]).map(([t]) => t).slice(0, 3);
  const engaged = new Set(entries.map((e) => e.encounterId));
  let best = null;
  for (const loc of LOCATIONS) {
    if (loc.id === currentId) continue;
    const encs = ENCOUNTERS.filter((e) => e.location === loc.id && !engaged.has(e.id));
    let s = 0;
    for (const e of encs) for (const t of e.themes) if (top.includes(t)) s += 3 - top.indexOf(t);
    if (!visited.includes(loc.id)) s += 1;
    if (!best || s > best.score) best = { location: loc, score: s, theme: top[0] };
  }
  return top.length && best && best.score > 2 ? best : null;
}

/** Token-based similarity, for organisers grouping related submissions. */
const STOP = new Set("a an the and or of to in on for with is are be we our how what why when can do does that this it as at by from into rather than more most product products managers manager pm pms".split(" "));
export function tokens(s = "") {
  return new Set(String(s).toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)));
}
export function similarity(a, b) {
  const ta = tokens(`${a.title} ${a.question} ${a.context}`);
  const tb = tokens(`${b.title} ${b.question} ${b.context}`);
  let inter = 0;
  for (const t of ta) if (tb.has(t)) inter++;
  const jac = inter / Math.max(1, ta.size + tb.size - inter);
  const tha = new Set(a.themes || []);
  const thb = b.themes || [];
  const themeOverlap = thb.filter((t) => tha.has(t)).length / Math.max(1, Math.max(tha.size, thb.length));
  return 0.6 * jac + 0.4 * themeOverlap;
}
