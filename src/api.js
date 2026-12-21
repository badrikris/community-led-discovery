// Client for the Product Safari server. T37's thinking falls back to the
// in-browser rule engine whenever the server can't be reached; submissions
// never do: they either reach storage or report an error.
import { ruleReply, suggestTopics, refineTopic, combineItems } from "../shared/discovery.js";

async function post(url, body, { timeout = 30000 } = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(t);
  }
}

const trimNotebook = (nb) => nb.map(({ id, kind, text, reaction, note, themes, encounterId, weight }) => ({ id, kind, text, reaction, note, themes, encounterId, weight }));

export async function askT37(message, notebook) {
  try {
    return await post("/api/t37/respond", { message, notebook: trimNotebook(notebook) });
  } catch {
    return { ...ruleReply(message), source: "local" };
  }
}

export async function fetchTopics(notebook, intro) {
  try {
    return await post("/api/t37/topics", { notebook: trimNotebook(notebook), intro }, { timeout: 45000 });
  } catch {
    return { topics: suggestTopics(notebook, { intro }), source: "local" };
  }
}

export async function shapeTopic(payload) {
  try {
    return await post("/api/t37/shape", payload, { timeout: 45000 });
  } catch {
    if (payload.mode === "combine") return { variants: [combineItems(payload.items)], source: "local" };
    return { variants: refineTopic(payload.topic, payload.instruction), source: "local" };
  }
}

export async function health() {
  try {
    const res = await fetch("/api/health", { cache: "no-store" });
    if (!res.ok) return { ok: false, storage: false };
    return await res.json();
  } catch {
    return { ok: false, storage: false };
  }
}

/** Submit a discovery card. Throws on failure; never pretends to succeed. */
export async function submitCard(payload) {
  return post("/api/submissions", payload, { timeout: 20000 });
}
