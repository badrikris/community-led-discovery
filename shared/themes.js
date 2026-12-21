// Underlying content themes. Participants never pick these; they are used
// quietly to notice patterns and to help organisers cluster submissions.

export const THEMES = {
  strategy: { label: "Product strategy and differentiation", keywords: ["strategy", "strategic", "differentiat", "vision", "coherent", "position", "focus", "bet", "moat"] },
  discovery: { label: "Customer discovery", keywords: ["customer", "user", "interview", "research", "discovery", "problem", "need", "feedback", "request", "jobs to be done", "jtbd"] },
  prioritisation: { label: "Prioritisation", keywords: ["priorit", "roadmap", "backlog", "trade-off", "tradeoff", "trade off", "say no", "saying no", "urgent", "focus"] },
  okrs: { label: "OKRs and outcome measurement", keywords: ["okr", "objective", "key result", "goal", "outcome", "target", "kpi"] },
  metrics: { label: "Product metrics", keywords: ["metric", "measure", "dashboard", "data", "analytics", "number", "kpi", "north star", "retention", "engagement"] },
  roi: { label: "ROI and business viability", keywords: ["roi", "business case", "revenue", "cost", "invest", "budget", "viab", "profit", "margin", "payback", "value"] },
  market: { label: "Market and competitor intelligence", keywords: ["competitor", "competition", "market", "parity", "benchmark", "rival", "industry", "trend"] },
  stakeholders: { label: "Stakeholder management", keywords: ["stakeholder", "sales", "exec", "leadership team", "ceo", "cto", "boss", "management", "board", "hippo", "politic"] },
  influence: { label: "Influence without authority", keywords: ["influence", "authority", "persuade", "convince", "buy-in", "buy in", "alignment", "align", "trust"] },
  growth: { label: "Product growth and monetisation", keywords: ["growth", "grow", "pricing", "price", "monetis", "monetiz", "acquisition", "conversion", "churn", "upsell", "plg", "funnel", "discount"] },
  ai: { label: "AI product opportunities", keywords: [" ai", "ai ", "llm", "genai", "gen ai", "machine learning", " ml ", "model", "agent", "automation", "copilot", "chatbot"] },
  adoption: { label: "Product adoption", keywords: ["adoption", "adopt", "usage", "nobody uses", "no one uses", "onboarding", "activation", "launch", "engagement"] },
  culture: { label: "Product culture", keywords: ["culture", "mindset", "team", "blame", "psychological", "habit", "ritual", "process", "agile", "scrum"] },
  techdebt: { label: "Technical debt", keywords: ["tech debt", "technical debt", "legacy", "refactor", "platform", "infrastructure", "reliability", "bugs", "quality"] },
  delivery: { label: "Discovery and delivery", keywords: ["deliver", "ship", "deadline", "velocity", "sprint", "release", "speed", "experiment", "build"] },
  leadership: { label: "Product leadership", keywords: ["lead", "leader", "head of product", "cpo", "manager", "hire", "hiring", "coach", "mentor", "career"] },
  collaboration: { label: "Cross-functional collaboration", keywords: ["design", "engineer", "cross-functional", "cross functional", "collaborat", "silo", "handoff", "hand-off", "marketing", "support"] },
  role: { label: "The evolving role of product managers", keywords: ["role of", "pm role", "product manager", "product owner", "job description", "future of", "what pms", "what a pm", "career"] },
};

export const THEME_IDS = Object.keys(THEMES);

/** Classify free text into likely themes using simple keyword matching. */
export function classifyText(text = "") {
  const t = ` ${String(text).toLowerCase()} `;
  const scores = {};
  for (const [id, def] of Object.entries(THEMES)) {
    let s = 0;
    for (const k of def.keywords) if (t.includes(k)) s += 1;
    if (s) scores[id] = s;
  }
  return Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => id);
}
