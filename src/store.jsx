import { createContext, useContext, useEffect, useMemo, useReducer, useState, useCallback } from "react";
import { ENCOUNTER_BY_ID, REACTIONS } from "../shared/content.js";
import { classifyText } from "../shared/themes.js";

const KEY = "product-safari:v1";

export const initialState = {
  version: 1,
  started: false,
  intro: "",
  visited: [],
  reactions: {},
  notebook: [],
  talk: [],
  connections: { offered: [], dismissed: [], kept: [] },
  sinceOffer: 0,
  cards: [],
  declined: false,
};

export const uid = (p = "") => `${p}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

function encounterText(enc) {
  if (!enc) return "";
  if (enc.type === "scene") return `${enc.teaser}. ${enc.t37}`;
  if (enc.type === "dilemma") return `${enc.tension}. “${enc.a.line}” / “${enc.b.line}”`;
  return enc.text;
}

function reducer(state, action) {
  switch (action.type) {
    case "start":
      return { ...state, started: true };
    case "intro": {
      const text = action.text.trim();
      if (!text) return state;
      const entry = { id: uid("n"), kind: "personal", text, note: "", themes: classifyText(text), weight: 2, at: Date.now(), origin: "arrived" };
      return { ...state, started: true, intro: text, notebook: [...state.notebook.filter((e) => e.origin !== "arrived"), entry] };
    }
    case "visit":
      return state.visited.includes(action.id) ? state : { ...state, visited: [...state.visited, action.id] };
    case "react": {
      const { encounterId, reactionId, note = "" } = action;
      const enc = ENCOUNTER_BY_ID[encounterId];
      const reaction = REACTIONS[enc.type]?.find((r) => r.id === reactionId);
      const reactions = { ...state.reactions, [encounterId]: reactionId };
      const existing = state.notebook.find((e) => e.encounterId === encounterId && e.kind === "encounter");
      if (!reaction || reaction.weight === 0) {
        return { ...state, reactions, notebook: existing && !existing.note ? state.notebook.filter((e) => e !== existing) : state.notebook };
      }
      let label = reaction.label;
      if (enc.type === "dilemma") label = label.replace("{a}", `“${enc.a.line}”`).replace("{b}", `“${enc.b.line}”`);
      const entry = {
        id: existing?.id || uid("e"),
        kind: "encounter",
        encounterId,
        location: enc.location,
        type: enc.type,
        text: encounterText(enc),
        reaction: label,
        reactionId,
        note: note || existing?.note || "",
        themes: enc.themes,
        weight: reaction.weight,
        at: Date.now(),
      };
      const notebook = existing ? state.notebook.map((e) => (e.id === existing.id ? entry : e)) : [...state.notebook, entry];
      return { ...state, reactions, notebook, sinceOffer: state.sinceOffer + 1 };
    }
    case "note": {
      const text = action.text.trim();
      if (!text) return state;
      const entry = { id: uid("n"), kind: action.kind || "personal", text, note: "", themes: classifyText(text), weight: 1.5, at: Date.now(), location: action.location };
      return { ...state, notebook: [...state.notebook, entry], sinceOffer: state.sinceOffer + 1 };
    }
    case "annotate":
      return { ...state, notebook: state.notebook.map((e) => (e.id === action.id ? { ...e, note: action.note } : e)) };
    case "remove": {
      const removed = state.notebook.find((e) => e.id === action.id);
      const reactions = { ...state.reactions };
      if (removed?.encounterId) delete reactions[removed.encounterId];
      return { ...state, reactions, notebook: state.notebook.filter((e) => e.id !== action.id), intro: removed?.origin === "arrived" ? "" : state.intro };
    }
    case "talk":
      return { ...state, talk: [...state.talk, ...action.lines].slice(-40) };
    case "offer":
      return { ...state, sinceOffer: 0, connections: { ...state.connections, offered: [...new Set([...state.connections.offered, action.id])] } };
    case "dismissConnection":
      return { ...state, connections: { ...state.connections, dismissed: [...new Set([...state.connections.dismissed, action.id])] } };
    case "keepConnection":
      return { ...state, connections: { ...state.connections, kept: [...new Set([...state.connections.kept, action.id])] } };
    case "saveCard": {
      const exists = state.cards.some((c) => c.id === action.card.id);
      return { ...state, declined: false, cards: exists ? state.cards.map((c) => (c.id === action.card.id ? { ...c, ...action.card } : c)) : [...state.cards, action.card] };
    }
    case "removeCard":
      return { ...state, cards: state.cards.filter((c) => c.id !== action.id || c.submitted) };
    case "submitted":
      return { ...state, cards: state.cards.map((c) => (c.id === action.id ? { ...c, submitted: action.result } : c)) };
    case "decline":
      return { ...state, declined: true };
    case "reset":
      return { ...initialState };
    default:
      return state;
  }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw);
    return parsed?.version === 1 ? { ...initialState, ...parsed } : initialState;
  } catch {
    return initialState;
  }
}

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or unavailable: the safari still works for this visit */
    }
  }, [state]);
  return <Ctx.Provider value={useMemo(() => ({ state, dispatch }), [state])}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx);
}

// ── tiny hash router ────────────────────────────────────────────────────
function parseHash() {
  const h = window.location.hash.replace(/^#\/?/, "");
  const parts = h.split("/").filter(Boolean).map(decodeURIComponent);
  return { name: parts[0] || "", params: parts.slice(1) };
}

export function useRoute() {
  const [route, setRoute] = useState(parseHash);
  useEffect(() => {
    const on = () => setRoute(parseHash());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}

export function go(path, { replace = false } = {}) {
  const target = `#/${path}`;
  if (replace) window.history.replaceState(null, "", target);
  else if (window.location.hash !== target) window.location.hash = target;
  if (replace) window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export function usePrefersReducedMotion() {
  const [r, setR] = useState(() => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const m = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!m) return;
    const on = () => setR(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return r;
}

export function useMedia(query) {
  const get = useCallback(() => window.matchMedia?.(query).matches, [query]);
  const [m, setM] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const on = () => setM(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return m;
}
