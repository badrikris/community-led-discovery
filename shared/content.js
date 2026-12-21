// Curated encounter content for Product Safari.
// Everything here is configurable: add a location, add encounters that point at
// it, and tag them with themes from shared/themes.js. The world, the notebook,
// the pattern-noticing and the organiser clustering all pick it up.
//
// Encounter types:
//   scene     – a short illustrated two-panel situation
//   statement – a bold observation on a poster
//   dilemma   – two characters who disagree
//   thought   – a mini thought experiment ("What if…")
//   noticed   – a page from T37's notebook
//   open      – an invitation to bring something of one's own

export const LOCATIONS = [
  {
    id: "maze",
    name: "The Roadmap Maze",
    short: "Roadmap Maze",
    arrival: "Every path in here was promised to someone. Mind the dead ends.",
    blurb: "Hedges planted in quarterly rows. Most of them lead somewhere. Some lead to Q4.",
  },
  {
    id: "swamp",
    name: "The OKR Swamp",
    short: "OKR Swamp",
    arrival: "Lovely in January. By March you can’t see the bottom.",
    blurb: "Objectives float. Key results sink. Nobody is entirely sure which is which.",
  },
  {
    id: "mountain",
    name: "ROI Mountain",
    short: "ROI Mountain",
    arrival: "The view is excellent, once you’ve justified the climb.",
    blurb: "Everyone agrees the summit exists. Opinions differ on the route and the cost of boots.",
  },
  {
    id: "woods",
    name: "The Customer Whispering Woods",
    short: "Whispering Woods",
    arrival: "Listen carefully. The trees rarely say what they mean the first time.",
    blurb: "Customers live here. They speak softly, mostly in solutions.",
  },
  {
    id: "watchtower",
    name: "The Competitor Watchtower",
    short: "Competitor Watchtower",
    arrival: "Wonderful view of everyone else. Hard to see your own feet from up here.",
    blurb: "A tall, creaky tower with an excellent telescope and a slight lean towards panic.",
  },
  {
    id: "circus",
    name: "The Stakeholder Circus",
    short: "Stakeholder Circus",
    arrival: "Three rings, twelve ringmasters, one product manager. Step right up.",
    blurb: "Every act is the main act. The product manager sells tickets, sweeps up and juggles.",
  },
  {
    id: "valley",
    name: "The Valley of Vanity Metrics",
    short: "Vanity Valley",
    arrival: "Everything here goes up and to the right. Suspicious, isn’t it?",
    blurb: "Gleaming columns of numbers. Polished daily. Rarely asked what they’re for.",
  },
  {
    id: "wonderland",
    name: "AI Wonderland",
    short: "AI Wonderland",
    arrival: "Things grow very quickly here. Whether they should is another matter.",
    blurb: "Doors that open onto other doors. Machines that build machines. A great deal of excitement.",
  },
  {
    id: "expedition",
    name: "The Discovery Expedition",
    short: "Discovery Expedition",
    arrival: "Base camp. Everyone means to go exploring right after this sprint.",
    blurb: "Maps half-drawn, boots by the tent, an experiment that is always starting next week.",
  },
  {
    id: "frontier",
    name: "The Growth Frontier",
    short: "Growth Frontier",
    arrival: "Wide open land. Fences go up faster than anyone can farm it.",
    blurb: "New markets, new pricing, new plans. Also a few wagons that never quite arrived.",
  },
  {
    id: "uncharted",
    name: "Uncharted Territory",
    short: "Uncharted Territory",
    arrival: "My map runs out here. That’s usually where it gets interesting.",
    blurb: "The edge of the map. Bring your own questions; there’s room for them.",
  },
];

export const LOCATION_BY_ID = Object.fromEntries(LOCATIONS.map((l) => [l.id, l]));

// Cast for illustrated scenes. Species are drawn by the Critter component.
export const CAST = {
  fox: { name: "Farah the fox", role: "Sales lead" },
  owl: { name: "Oren the owl", role: "Product manager" },
  bear: { name: "Bharat the bear", role: "Head of product" },
  rabbit: { name: "Rhea the rabbit", role: "Product manager" },
  elephant: { name: "Eli the elephant", role: "Finance director" },
  badger: { name: "Bo the badger", role: "Engineering lead" },
};

export const ENCOUNTERS = [
  // ── The Roadmap Maze ─────────────────────────────────────────────
  {
    id: "maze-scene-promises",
    location: "maze",
    type: "scene",
    themes: ["prioritisation", "stakeholders", "strategy"],
    teaser: "A roadmap, presented with great confidence",
    panels: [
      { cast: [{ who: "bear", mood: "proud" }], prop: "roadmap", caption: "January. The roadmap is unveiled. Every quarter is full. Every stakeholder sees their request with a date beside it." },
      { cast: [{ who: "bear", mood: "worried" }, { who: "fox", mood: "puzzled" }], prop: "calendar", caption: "September. The dates have become apologies. Somebody asks what the roadmap was actually for." },
    ],
    t37: "Somewhere between the roadmap and reality, something went missing.",
  },
  {
    id: "maze-statement-promises",
    location: "maze",
    type: "statement",
    themes: ["strategy", "prioritisation", "stakeholders"],
    text: "Most roadmaps are lists of promises rather than expressions of strategy.",
    t37: "I wrote this on a signpost. Three people have tried to add dates to it.",
  },
  {
    id: "maze-dilemma-bigcustomer",
    location: "maze",
    type: "dilemma",
    themes: ["strategy", "prioritisation", "stakeholders", "growth"],
    teaser: "Two voices at a fork in the hedge",
    a: { who: "fox", line: "Our biggest customer wants this. We should build it." },
    b: { who: "owl", line: "If we keep doing that, we’ll never have a coherent product." },
    tension: "Customer requests versus product strategy",
    t37: "Both of them have a point, don’t they?",
  },
  {
    id: "maze-thought-three",
    location: "maze",
    type: "thought",
    themes: ["prioritisation", "strategy", "stakeholders"],
    text: "What if you could include only three things on your roadmap next year?",
    t37: "Which three survive is interesting. Who would be upset about the fourth is more interesting.",
  },
  {
    id: "maze-noticed-yes",
    location: "maze",
    type: "noticed",
    themes: ["prioritisation", "strategy"],
    text: "Saying yes to something often means silently saying no to something else.",
  },

  // ── The OKR Swamp ───────────────────────────────────────────────
  {
    id: "swamp-statement-independent",
    location: "swamp",
    type: "statement",
    themes: ["okrs", "prioritisation", "culture"],
    text: "OKRs often exist independently of the decisions teams actually make.",
    t37: "Found this one half-submerged. It had been there since last quarter.",
  },
  {
    id: "swamp-scene-offsite",
    location: "swamp",
    type: "scene",
    themes: ["okrs", "culture", "metrics"],
    teaser: "An offsite, and what came after",
    panels: [
      { cast: [{ who: "rabbit", mood: "proud" }, { who: "badger", mood: "neutral" }], prop: "whiteboard", caption: "January. Two days at an offsite. Ambitious objectives, carefully worded key results, a team photograph." },
      { cast: [{ who: "rabbit", mood: "puzzled" }], prop: "slides", caption: "March. ‘Remind me, what were our OKRs?’ They live in a deck nobody opens. The roadmap carried on regardless." },
    ],
    t37: "Goals that change no decisions are mostly decoration.",
  },
  {
    id: "swamp-dilemma-ambition",
    location: "swamp",
    type: "dilemma",
    themes: ["okrs", "leadership", "culture"],
    teaser: "An argument at the water’s edge",
    a: { who: "badger", line: "OKRs should be ambitious. Hitting seventy per cent is success." },
    b: { who: "elephant", line: "Then why is everyone judged on hitting a hundred?" },
    tension: "Ambition versus accountability",
    t37: "Ambition and accountability, sharing one spreadsheet. Uneasy roommates.",
  },
  {
    id: "swamp-thought-milestones",
    location: "swamp",
    type: "thought",
    themes: ["okrs", "metrics", "delivery"],
    text: "What if you could no longer measure product success through delivery milestones?",
    t37: "Take away ‘we shipped it’ and see what’s left to say. Sometimes quite a lot. Sometimes very little.",
  },
  {
    id: "swamp-noticed-costume",
    location: "swamp",
    type: "noticed",
    themes: ["okrs", "metrics"],
    text: "A surprising number of key results are outputs wearing an outcome costume.",
  },

  // ── ROI Mountain ────────────────────────────────────────────────
  {
    id: "mountain-scene-businesscase",
    location: "mountain",
    type: "scene",
    themes: ["roi", "metrics", "leadership"],
    teaser: "A business case, and a year later",
    panels: [
      { cast: [{ who: "owl", mood: "proud" }, { who: "elephant", mood: "neutral" }], prop: "chart", caption: "The business case is approved. The feature will lift revenue by twelve per cent. The spreadsheet is very convincing." },
      { cast: [{ who: "owl", mood: "neutral" }], prop: "papers", caption: "A year later, nobody has checked whether it did. Everyone is busy writing the next business case." },
    ],
    t37: "We spend a great deal of effort predicting value and surprisingly little checking it.",
  },
  {
    id: "mountain-statement-story",
    location: "mountain",
    type: "statement",
    themes: ["roi", "strategy"],
    text: "A business case is often a confident story about an uncertain future.",
    t37: "Not a bad thing, necessarily. Stories are how we decide. The trouble starts when we forget it’s a story.",
  },
  {
    id: "mountain-dilemma-proof",
    location: "mountain",
    type: "dilemma",
    themes: ["roi", "discovery", "leadership"],
    teaser: "A standoff on the switchback",
    a: { who: "elephant", line: "Show me the return before we invest." },
    b: { who: "owl", line: "We can’t know the return until we’ve learned something. Learning costs money." },
    tension: "Certainty versus learning",
    t37: "Certainty wants evidence. Evidence wants investment. Round and round the mountain.",
  },
  {
    id: "mountain-thought-replace",
    location: "mountain",
    type: "thought",
    themes: ["roi", "prioritisation", "techdebt", "strategy"],
    text: "What if every new feature had to replace an existing one?",
    t37: "Products tend to only ever get bigger. I sometimes wonder what they’d look like if they had to stay the same size.",
  },
  {
    id: "mountain-noticed-notbuild",
    location: "mountain",
    type: "noticed",
    themes: ["roi", "strategy", "prioritisation"],
    text: "Some of the most valuable product decisions involve choosing not to build.",
  },

  // ── The Customer Whispering Woods ───────────────────────────────
  {
    id: "woods-scene-requested",
    location: "woods",
    type: "scene",
    themes: ["discovery", "adoption", "prioritisation"],
    teaser: "The most requested feature",
    panels: [
      { cast: [{ who: "rabbit", mood: "proud" }], prop: "launch", caption: "‘The most requested feature of the year is live!’ Champagne in the team channel. Sales sends a newsletter." },
      { cast: [{ who: "rabbit", mood: "worried" }], prop: "flatline", caption: "Four months later. The usage line is flat. The customers who asked for it are still using the old workaround." },
    ],
    t37: "Funny how asking for something and using it are two entirely different things.",
  },
  {
    id: "woods-statement-request",
    location: "woods",
    type: "statement",
    themes: ["discovery", "prioritisation"],
    text: "A customer’s feature request is sometimes a poor description of their real problem.",
    t37: "Customers are experts in their problems. We keep asking them to be experts in our solutions.",
  },
  {
    id: "woods-dilemma-twelve",
    location: "woods",
    type: "dilemma",
    themes: ["discovery", "delivery"],
    teaser: "A quiet disagreement under the oaks",
    a: { who: "fox", line: "We spoke to twelve customers. That’s enough to decide." },
    b: { who: "owl", line: "Twelve customers who already like us." },
    tension: "Enough evidence versus the right evidence",
    t37: "The quiet ones in the woods rarely come to the interview.",
  },
  {
    id: "woods-thought-problems",
    location: "woods",
    type: "thought",
    themes: ["discovery", "prioritisation"],
    text: "What if customers could only describe problems, never request features?",
    t37: "I suspect half the backlog would vanish overnight. The other half would get much clearer.",
  },
  {
    id: "woods-noticed-layers",
    location: "woods",
    type: "noticed",
    themes: ["discovery", "collaboration"],
    text: "Many product teams know their customers through three layers of other people’s summaries.",
  },

  // ── The Competitor Watchtower ───────────────────────────────────
  {
    id: "watch-statement-markets",
    location: "watchtower",
    type: "statement",
    themes: ["market", "strategy", "role"],
    text: "Product managers spend too much time managing products and too little time understanding markets.",
    t37: "Nailed to the top of the tower, where it’s hardest to read.",
  },
  {
    id: "watch-scene-parity",
    location: "watchtower",
    type: "scene",
    themes: ["market", "strategy"],
    teaser: "Something spotted through the telescope",
    panels: [
      { cast: [{ who: "fox", mood: "worried" }, { who: "bear", mood: "worried" }], prop: "telescope", caption: "A competitor launches a new feature. An urgent meeting is called. The roadmap is rearranged before lunch." },
      { cast: [{ who: "bear", mood: "puzzled" }], prop: "mirror", caption: "Six weeks later, the same feature ships. So does everyone else’s. Customers can no longer tell the products apart." },
    ],
    t37: "Chasing a competitor is an efficient way of arriving exactly where they were.",
  },
  {
    id: "watch-dilemma-parity",
    location: "watchtower",
    type: "dilemma",
    themes: ["market", "strategy", "growth"],
    teaser: "Two lookouts, one telescope",
    a: { who: "badger", line: "We need parity before we can differentiate." },
    b: { who: "owl", line: "Parity is a treadmill. Differentiation is a choice." },
    tension: "Parity versus differentiation",
    t37: "One of them is watching the competitor. The other is watching the customer. Both think they’re watching the market.",
  },
  {
    id: "watch-thought-copy",
    location: "watchtower",
    type: "thought",
    themes: ["market", "strategy"],
    text: "What if competitors could replicate every feature you built within a week?",
    t37: "Then whatever still made you different would be worth knowing about.",
  },
  {
    id: "watch-noticed-changed",
    location: "watchtower",
    type: "noticed",
    themes: ["market", "strategy"],
    text: "Everyone says they watch the market. Few can name a decision they changed because of it.",
  },

  // ── The Stakeholder Circus ──────────────────────────────────────
  {
    id: "circus-scene-juggling",
    location: "circus",
    type: "scene",
    themes: ["stakeholders", "prioritisation", "influence"],
    teaser: "Tonight’s main act",
    panels: [
      { cast: [{ who: "fox", mood: "smug" }, { who: "elephant", mood: "smug" }, { who: "badger", mood: "smug" }], prop: "tickets", caption: "Five stakeholders. Five requests. Each one is, of course, the top priority." },
      { cast: [{ who: "rabbit", mood: "laughing" }], prop: "juggling", caption: "The product manager juggles all five and keeps smiling. Nobody notices the juggling has become the job." },
    ],
    t37: "Ah, prioritisation. Where everything is urgent and nothing is optional.",
  },
  {
    id: "circus-statement-influence",
    location: "circus",
    type: "statement",
    themes: ["influence", "stakeholders", "collaboration"],
    text: "Influence without authority is mostly the patient work of making other people’s goals visible to each other.",
    t37: "Less persuasion than you’d think. More translation.",
  },
  {
    id: "circus-dilemma-dates",
    location: "circus",
    type: "dilemma",
    themes: ["stakeholders", "leadership", "delivery"],
    teaser: "Backstage, between acts",
    a: { who: "elephant", line: "Just tell me what we’re shipping and when." },
    b: { who: "rabbit", line: "If I commit to dates now, I’m committing to guesses." },
    tension: "Predictability versus honesty about uncertainty",
    t37: "Both perfectly reasonable. Put them together and you get a meeting.",
  },
  {
    id: "circus-thought-slides",
    location: "circus",
    type: "thought",
    themes: ["influence", "stakeholders"],
    text: "What if you had to win support for your next decision without a single slide?",
    t37: "I suspect the corridor conversations would suddenly look like the real work.",
  },
  {
    id: "circus-noticed-outside",
    location: "circus",
    type: "noticed",
    themes: ["influence", "collaboration", "culture"],
    text: "The most important product conversations sometimes happen outside product meetings.",
  },

  // ── The Valley of Vanity Metrics ────────────────────────────────
  {
    id: "valley-statement-unsuccessful",
    location: "valley",
    type: "statement",
    themes: ["metrics", "strategy", "adoption"],
    text: "A product can have excellent metrics and still be unsuccessful.",
    t37: "And, occasionally, the other way round. Which is even more confusing.",
  },
  {
    id: "valley-scene-signups",
    location: "valley",
    type: "scene",
    themes: ["metrics", "adoption", "growth"],
    teaser: "A celebration in the valley",
    panels: [
      { cast: [{ who: "fox", mood: "laughing" }, { who: "bear", mood: "proud" }], prop: "upchart", caption: "Sign-ups are up forty per cent. There is cake. The chart goes in the board deck." },
      { cast: [{ who: "owl", mood: "worried" }], prop: "door", caption: "Quietly, most new users leave in their first week. Nobody put that line on the dashboard." },
    ],
    t37: "Some numbers are chosen because they go up.",
  },
  {
    id: "valley-dilemma-judgement",
    location: "valley",
    type: "dilemma",
    themes: ["metrics", "leadership", "culture"],
    teaser: "Two figures by the tallest column",
    a: { who: "badger", line: "If we can’t measure it, we shouldn’t do it." },
    b: { who: "bear", line: "Some of our best decisions never had a metric." },
    tension: "Data-driven decisions versus experienced judgement",
    t37: "Data without judgement is noise. Judgement without data is a hunch. Most teams are confident about one of them.",
  },
  {
    id: "valley-thought-nometrics",
    location: "valley",
    type: "thought",
    themes: ["metrics", "discovery"],
    text: "What if your product team had no access to usage metrics for a month?",
    t37: "Who would you go and talk to first? That might be telling.",
  },
  {
    id: "valley-noticed-disproved",
    location: "valley",
    type: "noticed",
    themes: ["metrics", "discovery", "delivery"],
    text: "We measure how quickly things are built, but rarely how quickly assumptions are disproved.",
  },

  // ── AI Wonderland ───────────────────────────────────────────────
  {
    id: "wonder-statement-deciding",
    location: "wonderland",
    type: "statement",
    themes: ["ai", "strategy", "prioritisation"],
    text: "AI has made building easier, but deciding what to build harder.",
    t37: "The workshop got faster. The question of what to make in it didn’t.",
  },
  {
    id: "wonder-scene-friday",
    location: "wonderland",
    type: "scene",
    themes: ["ai", "strategy", "stakeholders"],
    teaser: "An urgent request from upstairs",
    panels: [
      { cast: [{ who: "elephant", mood: "worried" }, { who: "owl", mood: "puzzled" }], prop: "memo", caption: "Monday: ‘We need an AI strategy by Friday.’" },
      { cast: [{ who: "owl", mood: "proud" }], prop: "machine", caption: "Friday: there is a chatbot. It is rather impressive. Nobody can say which customer problem it solves." },
    ],
    t37: "A solution looking for a problem is still looking, however clever it is.",
  },
  {
    id: "wonder-dilemma-adopt",
    location: "wonderland",
    type: "dilemma",
    themes: ["ai", "strategy", "market"],
    teaser: "Two voices under the clockwork trees",
    a: { who: "fox", line: "If we don’t ship AI features now, we’ll look outdated." },
    b: { who: "owl", line: "If we ship them without real value, we’ll look worse." },
    tension: "AI adoption versus proven customer value",
    t37: "Fear of missing out, meet fear of looking foolish. You two should talk.",
  },
  {
    id: "wonder-thought-prototype",
    location: "wonderland",
    type: "thought",
    themes: ["ai", "role", "collaboration"],
    text: "What if anyone in your company could build a working prototype in an afternoon? What would product managers be for?",
    t37: "I have a guess. I’d rather hear yours.",
  },
  {
    id: "wonder-noticed-judgement",
    location: "wonderland",
    type: "noticed",
    themes: ["ai", "role", "strategy"],
    text: "When building gets cheap, judgement becomes the expensive part.",
  },

  // ── The Discovery Expedition ────────────────────────────────────
  {
    id: "exp-statement-busy",
    location: "expedition",
    type: "statement",
    themes: ["discovery", "delivery", "culture"],
    text: "Continuous discovery is an excellent idea until everyone becomes busy.",
    t37: "Pinned to the tent flap. The tent has not been opened since the last release.",
  },
  {
    id: "exp-scene-experiment",
    location: "expedition",
    type: "scene",
    themes: ["discovery", "delivery", "culture"],
    teaser: "An experiment, planned and unplanned",
    panels: [
      { cast: [{ who: "rabbit", mood: "proud" }, { who: "badger", mood: "neutral" }], prop: "map", caption: "The team plans a two-week experiment to test their riskiest assumption. Everyone agrees it’s sensible." },
      { cast: [{ who: "badger", mood: "worried" }], prop: "calendar", caption: "The experiment is cancelled to hit a deadline. The assumption ships anyway, untested." },
    ],
    t37: "Uncertainty doesn’t go away when you stop looking at it.",
  },
  {
    id: "exp-dilemma-discovery",
    location: "expedition",
    type: "dilemma",
    themes: ["discovery", "delivery", "collaboration"],
    teaser: "An argument over the camp map",
    a: { who: "badger", line: "We need to ship. Discovery can wait until next quarter." },
    b: { who: "rabbit", line: "Shipping the wrong thing faster isn’t progress." },
    tension: "Discovery versus delivery",
    t37: "Next quarter is a wonderful place. Everything is going to happen there.",
  },
  {
    id: "exp-dilemma-debt",
    location: "expedition",
    type: "dilemma",
    themes: ["techdebt", "prioritisation", "collaboration"],
    teaser: "By the broken cart wheel",
    a: { who: "fox", line: "Customers can’t see technical debt. They can see new features." },
    b: { who: "badger", line: "They can see everything getting slower." },
    tension: "Technical debt versus new capabilities",
    t37: "Debt is invisible right up until it’s the only thing anyone can see.",
  },
  {
    id: "exp-noticed-innovation",
    location: "expedition",
    type: "noticed",
    themes: ["culture", "discovery", "leadership"],
    text: "Everyone wants innovation. Nobody wants uncertainty.",
  },

  // ── The Growth Frontier ─────────────────────────────────────────
  {
    id: "front-statement-discounts",
    location: "frontier",
    type: "statement",
    themes: ["growth", "roi", "strategy"],
    text: "Growth that depends on discounts is often a delayed conversation about value.",
    t37: "Painted on a fence post. Someone has added ‘limited time only’ underneath.",
  },
  {
    id: "front-dilemma-deal",
    location: "frontier",
    type: "dilemma",
    themes: ["growth", "strategy", "stakeholders", "roi"],
    teaser: "Two riders at the fence line",
    a: { who: "elephant", line: "This deal closes the quarter. One custom feature, that’s all." },
    b: { who: "owl", line: "One custom feature every quarter is a different product." },
    tension: "Short-term revenue versus long-term differentiation",
    t37: "The quarter always ends. The product has to live with what we said to get there.",
  },
  {
    id: "front-scene-pricing",
    location: "frontier",
    type: "scene",
    themes: ["growth", "roi", "discovery"],
    teaser: "A new pricing page goes up",
    panels: [
      { cast: [{ who: "fox", mood: "proud" }], prop: "tiers", caption: "Launch day. Three beautifully designed plans. The top one has a ribbon on it." },
      { cast: [{ who: "fox", mood: "puzzled" }], prop: "papers", caption: "Customers keep choosing the cheapest plan, then asking for the features from the expensive one." },
    ],
    t37: "Pricing is a strategy conversation that wandered into a spreadsheet.",
  },
  {
    id: "front-dilemma-speed",
    location: "frontier",
    type: "dilemma",
    themes: ["delivery", "techdebt", "culture", "growth"],
    teaser: "Beside a wagon with three wheels",
    a: { who: "fox", line: "Ship it now. We’ll fix it later." },
    b: { who: "badger", line: "We’ve been fixing ‘later’ for two years." },
    tension: "Speed versus quality",
    t37: "‘Later’ is the busiest place in most companies.",
  },
  {
    id: "front-thought-recommend",
    location: "frontier",
    type: "thought",
    themes: ["growth", "adoption", "strategy"],
    text: "What if your product could only grow through customers recommending it?",
    t37: "Which parts of the product would people actually mention to a friend? Which would they apologise for?",
  },

  // ── Uncharted Territory ─────────────────────────────────────────
  {
    id: "unch-open-missing",
    location: "uncharted",
    type: "open",
    themes: [],
    text: "Perhaps there’s something we’re missing entirely.",
    t37: "My map is far from complete. If there’s a place in product management I haven’t drawn, I’d like to hear about it.",
  },
  {
    id: "unch-statement-role",
    location: "uncharted",
    type: "statement",
    themes: ["role", "leadership"],
    text: "The role of the product manager keeps changing faster than anyone updates the job description.",
    t37: "Ask ten product managers what the job is and you get eleven answers. All of them correct, somehow.",
  },
  {
    id: "unch-scene-alignment",
    location: "uncharted",
    type: "scene",
    themes: ["collaboration", "culture", "influence"],
    teaser: "Three plans, one meeting",
    panels: [
      { cast: [{ who: "owl", mood: "proud" }, { who: "badger", mood: "proud" }, { who: "rabbit", mood: "proud" }], prop: "whiteboard", caption: "Product, design and engineering each present ‘the plan’ for the quarter." },
      { cast: [{ who: "owl", mood: "puzzled" }, { who: "badger", mood: "puzzled" }], prop: "papers", caption: "They are three different plans. Everyone has been in exactly the same meetings." },
    ],
    t37: "Alignment is easier to announce than to achieve.",
  },
  {
    id: "unch-thought-nopm",
    location: "uncharted",
    type: "thought",
    themes: ["role", "culture", "collaboration"],
    text: "What if your team had no product manager for six months? What would break first, and what would quietly improve?",
    t37: "An uncomfortable question. Uncomfortable questions are usually the useful ones.",
  },
  {
    id: "unch-dilemma-leader",
    location: "uncharted",
    type: "dilemma",
    themes: ["leadership", "role", "culture"],
    teaser: "Two travellers at the edge of the map",
    a: { who: "bear", line: "My job is to make the product decisions." },
    b: { who: "rabbit", line: "My job is to make sure good decisions get made, mostly by other people." },
    tension: "Deciding versus enabling decisions",
    t37: "Two very different jobs with the same title.",
  },
  {
    id: "unch-noticed-culture",
    location: "uncharted",
    type: "noticed",
    themes: ["culture", "leadership", "role"],
    text: "Product culture is whatever happens when the product manager isn’t in the room.",
  },
];

export const ENCOUNTER_BY_ID = Object.fromEntries(ENCOUNTERS.map((e) => [e.id, e]));

// How participants can respond to each encounter type. `weight` is used to
// notice patterns; `invite` asks (optionally) for their own words.
export const REACTIONS = {
  scene: [
    { id: "experienced", label: "I’ve experienced this", weight: 1.5, invite: "What happened? A line is plenty." },
    { id: "wonder", label: "I wonder why this happens", weight: 1.5, invite: "Any guesses? Or just leave the question here." },
    { id: "different", label: "I have a different perspective", weight: 1.5, invite: "How do you see it?" },
    { id: "skip", label: "Keep exploring", weight: 0 },
  ],
  statement: [
    { id: "resonates", label: "This resonates", weight: 1 },
    { id: "disagree", label: "I see it differently", weight: 1.5, invite: "What’s your version?" },
    { id: "story", label: "I have a story about this", weight: 1.5, invite: "Tell it in a sentence, if you like." },
    { id: "discuss", label: "Worth discussing", weight: 2 },
    { id: "skip", label: "Move on", weight: 0 },
  ],
  dilemma: [
    { id: "sideA", label: "I lean towards {a}", weight: 1 },
    { id: "sideB", label: "I lean towards {b}", weight: 1 },
    { id: "third", label: "There’s another way to see this", weight: 1.5, invite: "What’s the third perspective?" },
    { id: "discuss", label: "Bookmark this dilemma", weight: 2 },
    { id: "skip", label: "Keep walking", weight: 0 },
  ],
  thought: [
    { id: "ponder", label: "Let me sit with this", weight: 1, invite: "Any first thoughts? Entirely optional." },
    { id: "explore", label: "I’d like to explore this", weight: 2 },
    { id: "skip", label: "Not for me", weight: 0 },
  ],
  noticed: [
    { id: "save", label: "Save this thought", weight: 1 },
    { id: "discuss", label: "Worth discussing", weight: 2 },
    { id: "disagree", label: "Hmm. I’m not so sure", weight: 1.5, invite: "Where does it fall down?" },
    { id: "skip", label: "Keep wandering", weight: 0 },
  ],
};

// T37's replies to each reaction. Picked deterministically so they vary across
// encounters without feeling random.
export const REACTION_REPLIES = {
  experienced: ["Then you know it better than my drawing does.", "A familiar little mystery, then.", "I thought it might ring a bell."],
  wonder: ["So do I. That’s rather the point of coming here.", "A good question to carry around for a while.", "Let’s leave that thought here for a while."],
  different: ["Good. The drawing was only ever one angle.", "That’s more interesting than agreeing with me.", "I’d like to hear the other side of this one."],
  resonates: ["I thought it might.", "Noted. In ink.", "It does have a way of sticking."],
  disagree: ["Excellent. A disagreement is a better start than a nod.", "Fair. I wrote it in pencil for a reason.", "Then there’s something worth talking about."],
  story: ["Stories are usually where the interesting bits hide.", "I’d trust your story over my signpost."],
  discuss: ["I’ll fold the corner of that page.", "Worth a conversation around the fire, I think.", "Into the notebook it goes."],
  sideA: ["A reasonable place to stand.", "Plenty of good people stand there."],
  sideB: ["A reasonable place to stand.", "That side has its admirers."],
  third: ["There usually is. That’s often the interesting one.", "Now that’s a perspective I didn’t draw."],
  ponder: ["Take your time. Not everything needs an answer today.", "Let’s leave that thought here for a while."],
  explore: ["Then we’ll keep it close.", "I had a feeling about that one."],
  save: ["Into the notebook.", "Kept."],
  skip: ["Onwards, then.", "Plenty more to see.", "Not everything is for everyone."],
};

// Patterns T37 can quietly notice across saved thoughts.
// `themes` are matched against notebook entries; `observe` is what T37 says
// (always tentative); `topics` seed suggestions in the clearing.
export const CONNECTIONS = [
  {
    id: "requests-value",
    themes: ["discovery", "adoption", "prioritisation", "stakeholders"],
    core: ["discovery", "adoption"],
    phrase: "the gap between what customers ask for and what actually creates value",
    observe: "I notice you’ve been drawn to a few things about the gap between what customers ask for and what actually creates value.",
    topics: [
      { title: "The gap between customer requests and customer value", question: "How can product managers discover what customers genuinely need when requests are often shaped by existing solutions?" },
      { title: "When the requested feature goes unused", question: "Why do highly requested features so often go unused, and what should we do differently before building them?" },
    ],
  },
  {
    id: "measuring-impact",
    themes: ["okrs", "metrics", "roi"],
    core: ["okrs", "metrics", "roi"],
    phrase: "how we know whether product work is making a meaningful difference",
    observe: "You seem interested in how we know whether product work is making a meaningful difference.",
    topics: [
      { title: "The purpose of OKRs", question: "What makes OKRs influence real product decisions rather than become a quarterly reporting exercise?" },
      { title: "Measuring value before it exists", question: "How can product managers make a credible case for an initiative when its outcome is still uncertain?" },
      { title: "Metrics that tell the truth", question: "How do we choose measures that reveal whether a product is succeeding, rather than numbers that simply go up?" },
    ],
  },
  {
    id: "strategy-coherence",
    themes: ["strategy", "prioritisation", "market", "stakeholders"],
    core: ["strategy"],
    phrase: "keeping a product coherent while everything pulls in different directions",
    observe: "A few of your pages are about keeping a product coherent while customers, competitors and colleagues all pull in different directions.",
    topics: [
      { title: "Roadmaps as strategy, not promises", question: "How can a roadmap express a strategy rather than a list of commitments to whoever asked loudest?" },
      { title: "Differentiation in a copy-paste market", question: "When competitors can match features quickly, what actually keeps a product distinct?" },
    ],
  },
  {
    id: "influence",
    themes: ["stakeholders", "influence", "collaboration", "leadership"],
    core: ["influence", "stakeholders"],
    phrase: "how product managers move people without formal authority",
    observe: "There’s a thread here about how product managers move people when they can’t simply tell them what to do.",
    topics: [
      { title: "Influence without authority", question: "What actually works when a product manager needs stakeholders to change direction but has no authority to insist?" },
      { title: "Honest commitments", question: "How do we give stakeholders the predictability they need without pretending uncertainty doesn’t exist?" },
    ],
  },
  {
    id: "ai-judgement",
    themes: ["ai", "strategy", "role", "discovery"],
    core: ["ai"],
    phrase: "what to build when building itself is getting cheap",
    observe: "You keep wandering back to AI, and to the question of what to build when building itself is getting cheap.",
    topics: [
      { title: "Deciding what to build when building is cheap", question: "As AI makes building faster, how should product managers decide what is genuinely worth building?" },
      { title: "AI features versus customer value", question: "How do we separate AI that solves real customer problems from AI shipped to avoid looking outdated?" },
    ],
  },
  {
    id: "learning-delivery",
    themes: ["discovery", "delivery", "culture", "techdebt"],
    core: ["delivery"],
    phrase: "making room for learning inside a delivery machine",
    observe: "I see a pattern about making room for learning when the delivery machine never stops.",
    topics: [
      { title: "Discovery when everyone is busy", question: "How do teams keep discovery alive when delivery pressure always seems more urgent?" },
      { title: "The cost of ‘later’", question: "How should product teams weigh technical debt and quality against the pull of new capabilities?" },
    ],
  },
  {
    id: "pm-role",
    themes: ["role", "leadership", "culture", "collaboration"],
    core: ["role", "leadership"],
    phrase: "what a product manager is actually for",
    observe: "Several things you’ve saved circle around a bigger question: what a product manager is actually for, and how that’s changing.",
    topics: [
      { title: "What is a product manager for?", question: "As teams, tools and expectations change, what is the distinctive contribution of a product manager?" },
      { title: "Product culture beyond the product manager", question: "How do we build product thinking that holds up when the product manager isn’t in the room?" },
    ],
  },
  {
    id: "durable-growth",
    themes: ["growth", "roi", "market", "strategy"],
    core: ["growth"],
    phrase: "growth that lasts rather than growth that is bought",
    observe: "You seem drawn to the difference between growth that lasts and growth that’s bought for a quarter.",
    topics: [
      { title: "Growth that lasts", question: "How can product teams pursue revenue targets without trading away long-term differentiation?" },
      { title: "Pricing as product strategy", question: "What would change if product managers treated pricing and packaging as part of the product?" },
    ],
  },
];

export const CONNECTION_BY_ID = Object.fromEntries(CONNECTIONS.map((c) => [c.id, c]));

// Things T37 says now and then, unprompted, while wandering.
export const ASIDES = [
  "Everyone wants innovation. Nobody wants uncertainty.",
  "That reminds me of something interesting.",
  "There might be a better question hiding in there.",
  "Not everything needs an answer today.",
  "Somewhere between the roadmap and reality, something went missing.",
];
