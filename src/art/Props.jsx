// Illustrated props for scene panels, encounter markers and small objects.
// Panel props live in a 300×210 panel, occupying roughly x 150–295.

const INK = "#2b2320";
const s = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: "round", strokeLinecap: "round" };
const PAPER = "#fbf4e4";

function Easel({ children, x = 170, y = 40, w = 118, h = 92 }) {
  return (
    <g>
      <path d={`M${x + 14} ${y + h} L${x + 4} 186 M${x + w - 14} ${y + h} L${x + w - 4} 186 M${x + w / 2} ${y + h} L${x + w / 2} 182`} {...s} fill="none" strokeWidth="3" />
      <rect x={x} y={y} width={w} height={h} fill={PAPER} {...s} />
      {children}
    </g>
  );
}

const PANEL_PROPS = {
  roadmap: () => (
    <Easel>
      <path d="M180 56 h40 M180 72 h70 M180 88 h55 M180 104 h88 M180 120 h46" {...s} strokeWidth="7" stroke="#d7a13b" />
      <path d="M180 56 h40" {...s} strokeWidth="7" stroke="#b9583a" />
      <path d="M180 88 h55" {...s} strokeWidth="7" stroke="#6e8b5a" />
      <path d="M180 120 h46" {...s} strokeWidth="7" stroke="#7e9baf" />
      <path d="M200 44 v84 M235 44 v84 M270 44 v84" stroke={INK} strokeWidth="1" strokeDasharray="3 3" opacity="0.6" />
    </Easel>
  ),
  calendar: () => (
    <g>
      <rect x="182" y="36" width="96" height="104" fill={PAPER} {...s} />
      <rect x="182" y="36" width="96" height="22" fill="#b9583a" {...s} />
      <path d="M200 30 v14 M260 30 v14" {...s} strokeWidth="4" />
      {[0, 1, 2, 3].map((r) => [0, 1, 2, 3, 4].map((c) => (
        <path key={`${r}${c}`} d={`M${190 + c * 18} ${68 + r * 18} l9 9 M${199 + c * 18} ${68 + r * 18} l-9 9`} stroke={r * 5 + c < 14 ? "#b9583a" : "#c9bba1"} strokeWidth="2" strokeLinecap="round" />
      )))}
    </g>
  ),
  whiteboard: () => (
    <Easel x={160} w={130}>
      {[[172, 52, "#d7a13b"], [204, 50, "#a497b8"], [238, 56, "#d99a82"], [176, 88, "#a9c08f"], [212, 90, "#d7a13b"], [248, 92, "#7e9baf"]].map(([x, y, c], i) => (
        <g key={i} transform={`rotate(${(i % 3) * 4 - 4} ${x + 12} ${y + 12})`}>
          <rect x={x} y={y} width="26" height="24" fill={c} stroke={INK} strokeWidth="1.4" />
          <path d={`M${x + 4} ${y + 8} h16 M${x + 4} ${y + 14} h12`} stroke={INK} strokeWidth="1.2" opacity="0.6" />
        </g>
      ))}
    </Easel>
  ),
  slides: () => (
    <g>
      <path d="M170 34 h120" {...s} strokeWidth="5" />
      <rect x="176" y="36" width="108" height="78" fill="#efe6d2" {...s} />
      <path d="M190 54 h60 M190 70 h76 M190 84 h50" stroke="#c9bba1" strokeWidth="5" strokeLinecap="round" />
      <path d="M230 114 v12 M218 126 h24" {...s} />
      <path d="M268 40 q6 10 14 4 M190 104 q20 -6 40 0" fill="none" stroke="#9a8a74" strokeWidth="1.3" strokeDasharray="2 3" />
    </g>
  ),
  chart: () => (
    <Easel>
      <path d="M182 120 V52 M182 120 H278" {...s} />
      <rect x="192" y="100" width="14" height="20" fill="#7e9baf" {...s} />
      <rect x="214" y="88" width="14" height="32" fill="#7e9baf" {...s} />
      <rect x="236" y="72" width="14" height="48" fill="#6e8b5a" {...s} />
      <rect x="258" y="54" width="14" height="66" fill="#d7a13b" {...s} />
      <path d="M256 46 l12 -8 l4 12" fill="none" {...s} />
    </Easel>
  ),
  papers: () => (
    <g>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={190 + (i % 2) * 6 - i} y={150 - i * 12} width="78" height="14" fill={i % 2 ? PAPER : "#efe4cb"} {...s} transform={`rotate(${(i % 3) - 1} 230 ${150 - i * 12})`} />
      ))}
      <rect x="186" y="164" width="88" height="16" fill="#8c6a4c" {...s} />
    </g>
  ),
  launch: () => (
    <g>
      <path d="M160 30 Q225 54 295 30" fill="none" {...s} />
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const x = 168 + i * 18;
        const y = 34 + Math.sin((i / 6) * Math.PI) * 18;
        return <path key={i} d={`M${x} ${y} l8 18 l8 -16 z`} fill={["#b9583a", "#d7a13b", "#6e8b5a", "#7e9baf"][i % 4]} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />;
      })}
      <rect x="196" y="138" width="70" height="40" fill="#f3d9c7" {...s} />
      <path d="M196 150 q9 8 17 0 q9 8 17 0 q9 8 17 0 q9 8 19 0" fill="none" stroke="#b9583a" strokeWidth="3" />
      <path d="M231 138 v-16" {...s} strokeWidth="3" />
      <path d="M231 120 q-4 -6 0 -10 q4 4 0 10" fill="#d7a13b" stroke={INK} strokeWidth="1.4" />
    </g>
  ),
  flatline: () => (
    <g>
      <rect x="168" y="40" width="122" height="88" rx="4" fill="#3d3430" {...s} />
      <rect x="176" y="48" width="106" height="72" fill="#e9efe9" />
      <path d="M182 108 L200 92 L210 104 L224 104 L238 104 L252 104 L278 104" fill="none" stroke="#b9583a" strokeWidth="3" strokeLinecap="round" />
      <path d="M182 112 h96" stroke={INK} strokeWidth="1" opacity="0.4" />
      <path d="M222 128 l-6 14 h28 l-6 -14" fill="#5a4c45" {...s} />
      <path d="M198 64 h40" stroke="#c9bba1" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
  telescope: () => (
    <g>
      <path d="M210 182 L232 120 L254 182 M232 120 V182" fill="none" {...s} strokeWidth="3" />
      <g transform="rotate(-24 232 112)">
        <rect x="186" y="100" width="90" height="22" fill="#8c3b2b" {...s} />
        <rect x="270" y="96" width="18" height="30" fill="#d7a13b" {...s} />
        <rect x="176" y="104" width="12" height="14" fill="#5a3a26" {...s} />
      </g>
      <path d="M270 40 q10 -6 20 0" fill="none" stroke="#7e9baf" strokeWidth="2" strokeLinecap="round" />
    </g>
  ),
  mirror: () => (
    <g>
      {[178, 230].map((x, i) => (
        <g key={x}>
          <rect x={x} y="86" width="46" height="58" fill={i ? "#a497b8" : "#7e9baf"} {...s} />
          <path d={`M${x} 86 l10 -14 h46 l-10 14`} fill={i ? "#c0b5d0" : "#a7bccb"} {...s} />
          <path d={`M${x + 46} 86 l10 -14 v58 l-10 14`} fill={i ? "#8a7ca0" : "#647f92"} {...s} />
          <rect x={x + 10} y="100" width="26" height="14" fill={PAPER} stroke={INK} strokeWidth="1.4" />
        </g>
      ))}
      <path d="M222 120 q4 -6 8 0" fill="none" stroke={INK} strokeWidth="1.6" />
    </g>
  ),
  tickets: () => (
    <g>
      <path d="M166 50 Q230 20 294 50 L294 64 Q230 34 166 64 Z" fill="#b9583a" {...s} />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${178 + i * 22} ${90 + (i % 2) * 14}) rotate(${i * 7 - 14})`}>
          <rect x="-12" y="-16" width="24" height="32" fill={["#d7a13b", "#a497b8", "#f3d9c7", "#a9c08f", "#7e9baf"][i]} {...s} />
          <text x="0" y="6" textAnchor="middle" fontFamily="Fraunces Variable, serif" fontWeight="700" fontSize="16" fill={INK}>1</text>
        </g>
      ))}
    </g>
  ),
  juggling: () => (
    <g>
      <path d="M180 120 Q230 20 282 120" fill="none" stroke="#9a8a74" strokeWidth="1.5" strokeDasharray="3 5" />
      {[[190, 92, "#b9583a"], [208, 58, "#d7a13b"], [232, 46, "#6e8b5a"], [256, 58, "#7e9baf"], [274, 92, "#a497b8"]].map(([x, y, c], i) => (
        <circle key={i} cx={x} cy={y} r="11" fill={c} {...s} className="bob" style={{ animationDelay: `${i * 0.25}s` }} />
      ))}
    </g>
  ),
  upchart: () => (
    <g>
      <rect x="168" y="36" width="122" height="88" rx="4" fill="#3d3430" {...s} />
      <rect x="176" y="44" width="106" height="72" fill="#e9efe9" />
      <path d="M182 108 L206 96 L222 100 L246 76 L276 52" fill="none" stroke="#6e8b5a" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M266 50 l11 1 l-2 11" fill="none" stroke="#6e8b5a" strokeWidth="3" strokeLinecap="round" />
      <path d="M200 150 h60 l-6 30 h-48 z" fill="#f3d9c7" {...s} />
      <path d="M204 150 q26 -22 52 0" fill="#fbf4e4" {...s} />
      <path d="M230 128 v-10" {...s} strokeWidth="3" />
    </g>
  ),
  door: () => (
    <g>
      <rect x="200" y="40" width="70" height="142" fill="#3d3430" {...s} />
      <path d="M270 40 L246 52 L246 170 L270 182 Z" fill="#a9876a" {...s} />
      <circle cx="252" cy="112" r="3" fill="#d7a13b" />
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={170 + i * 9} cy={184 - (i % 2) * 6} rx="4" ry="2.4" fill={INK} opacity="0.45" />
      ))}
    </g>
  ),
  memo: () => (
    <g transform="rotate(4 230 100)">
      <rect x="182" y="40" width="96" height="120" fill={PAPER} {...s} />
      <text x="230" y="72" textAnchor="middle" fontFamily="Fraunces Variable, serif" fontSize="15" fontWeight="700" fill="#b9583a">URGENT</text>
      <path d="M194 88 h70 M194 100 h56 M194 112 h66" stroke="#c9bba1" strokeWidth="3" strokeLinecap="round" />
      <text x="230" y="142" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="22" fill={INK}>by Friday</text>
      <path d="M196 148 q34 6 68 -2" fill="none" stroke={INK} strokeWidth="1.6" />
    </g>
  ),
  machine: () => (
    <g>
      <rect x="180" y="86" width="96" height="92" rx="6" fill="#7e9baf" {...s} />
      <rect x="194" y="100" width="68" height="40" rx="4" fill="#e9efe9" {...s} />
      <path d="M204 114 h20 M204 124 h36" stroke="#6e8b5a" strokeWidth="3" strokeLinecap="round" />
      <circle cx="210" cy="160" r="8" fill="#d7a13b" {...s} />
      <circle cx="246" cy="160" r="8" fill="#b9583a" {...s} />
      <path d="M228 86 V64" {...s} strokeWidth="3" />
      <g className="spin" style={{ transformOrigin: "228px 54px" }}>
        <circle cx="228" cy="54" r="12" fill="#d7a13b" {...s} />
        <path d="M228 38 v32 M212 54 h32" stroke={INK} strokeWidth="2" />
      </g>
      <path d="M276 110 q14 -4 14 -22 h-14" fill="none" {...s} />
    </g>
  ),
  map: () => (
    <g transform="rotate(-6 230 110)">
      <path d="M176 70 l36 -10 l36 10 l36 -10 v86 l-36 10 l-36 -10 l-36 10 z" fill="#efe1bf" {...s} />
      <path d="M212 60 v86 M248 70 v86" stroke={INK} strokeWidth="1.2" opacity="0.5" />
      <path d="M186 132 q20 -30 40 -12 q18 16 30 -20 q8 -18 20 -16" fill="none" stroke="#b9583a" strokeWidth="2.4" strokeDasharray="5 5" />
      <path d="M270 76 l8 8 M278 76 l-8 8" stroke="#b9583a" strokeWidth="3" strokeLinecap="round" />
      <path d="M190 90 q6 -8 14 0 q6 -8 12 0" fill="none" stroke="#6e8b5a" strokeWidth="2" />
    </g>
  ),
  tiers: () => (
    <g>
      {[[180, 96, "#e9e0cc"], [218, 78, "#d9d0ea"], [256, 56, "#f3d9a7"]].map(([x, y, c], i) => (
        <g key={i}>
          <rect x={x} y={y} width="34" height={182 - y} fill={c} {...s} />
          <path d={`M${x + 8} ${y + 14} h18 M${x + 8} ${y + 24} h14`} stroke={INK} strokeWidth="1.6" opacity="0.6" />
        </g>
      ))}
      <path d="M256 66 l34 -18 M262 56 l10 18" stroke="#b9583a" strokeWidth="4" strokeLinecap="round" />
    </g>
  ),
};

export function PanelProp({ kind }) {
  const P = PANEL_PROPS[kind];
  return P ? <P /> : null;
}

// ── Encounter markers: what each encounter looks like on the trail ──────

export function Signpost({ text = "", lines = 1, className, sway = true }) {
  return (
    <svg viewBox="0 0 160 150" className={className} aria-hidden="true">
      <g filter="url(#wobble)" className={sway ? "sway" : undefined} style={{ transformOrigin: "80px 146px" }}>
        <path d="M76 40 L74 146 L86 146 L84 40 Z" fill="#8c6a4c" {...s} />
        <path d="M18 34 L132 28 L148 46 L134 62 L20 66 Z" fill="#c9a26e" {...s} />
        <path d="M30 42 h86 M30 52 h70" stroke="#7a5638" strokeWidth="1.4" opacity="0.6" />
        {lines > 1 && <path d="M142 78 L32 82 L16 98 L30 112 L140 110 Z" fill="#b48b58" {...s} />}
        <path d="M60 146 q20 -8 40 0" fill="#6e8b5a" stroke={INK} strokeWidth="1.6" />
        {text && <text x="78" y="52" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="17" fill={INK}>{text}</text>}
      </g>
    </svg>
  );
}

/** Small illustration representing an encounter on the trail. */
export function EncounterMarker({ type, className }) {
  const body = {
    statement: (
      <g>
        <path d="M78 60 V146" {...s} strokeWidth="6" stroke="#8c6a4c" />
        <path d="M78 60 V146" stroke={INK} strokeWidth="1.4" fill="none" />
        <path d="M34 14 L124 10 L128 84 L30 90 Z" fill={PAPER} {...s} />
        <path d="M44 30 h66 M44 42 h72 M44 54 h56 M44 66 h62" stroke="#2b2320" strokeWidth="3.6" strokeLinecap="round" opacity="0.75" />
        <circle cx="40" cy="20" r="3" fill="#5a3a26" /><circle cx="118" cy="16" r="3" fill="#5a3a26" />
        <path d="M120 84 l8 -14 l2 14 z" fill="#efe1bf" {...s} />
      </g>
    ),
    scene: (
      <g>
        <path d="M54 92 L40 146 M104 92 L118 146 M79 92 V140" {...s} strokeWidth="3.4" fill="none" />
        <rect x="24" y="12" width="110" height="82" fill="#8c6a4c" {...s} />
        <rect x="32" y="20" width="94" height="66" fill="#e6dcc3" {...s} />
        <path d="M32 70 Q60 60 82 70 T126 66 V86 H32 Z" fill="#a9c08f" />
        <circle cx="56" cy="52" r="10" fill="#c9562b" {...s} />
        <circle cx="96" cy="50" r="10" fill="#8a6e52" {...s} />
        <path d="M48 66 q8 -8 16 0 M88 66 q8 -8 16 0" fill="none" {...s} />
      </g>
    ),
    dilemma: (
      <g>
        <path d="M78 146 V54" {...s} strokeWidth="6" stroke="#8c6a4c" />
        <path d="M78 66 L20 50 L14 62 L20 72 L78 82 Z" fill="#c9a26e" {...s} />
        <path d="M78 54 L138 40 L146 52 L138 62 L78 70 Z" fill="#b48b58" {...s} />
        <ellipse cx="38" cy="28" rx="20" ry="13" fill={PAPER} {...s} />
        <ellipse cx="120" cy="18" rx="20" ry="13" fill={PAPER} {...s} />
        <path d="M30 28 h16 M112 18 h16" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      </g>
    ),
    thought: (
      <g>
        <path d="M80 146 C80 120 80 110 60 90 C44 74 30 60 24 34" fill="none" stroke="#c9b48a" strokeWidth="14" strokeLinecap="round" />
        <path d="M80 146 C80 120 80 110 100 90 C116 74 130 60 136 34" fill="none" stroke="#c9b48a" strokeWidth="14" strokeLinecap="round" />
        <path d="M80 146 C80 120 80 110 60 90 C44 74 30 60 24 34 M80 146 C80 120 80 110 100 90 C116 74 130 60 136 34" fill="none" stroke={INK} strokeWidth="1.4" strokeDasharray="4 6" />
        <circle cx="80" cy="44" r="24" fill={PAPER} {...s} />
        <text x="80" y="54" textAnchor="middle" fontFamily="Fraunces Variable, serif" fontStyle="italic" fontSize="28" fill="#b9583a">if</text>
      </g>
    ),
    noticed: (
      <g>
        <path d="M58 146 C62 100 54 60 64 10 L98 10 C104 60 96 100 102 146 Z" fill="#6b4f3a" {...s} />
        <path d="M68 30 q8 10 0 24 M90 70 q-6 12 2 26" fill="none" stroke="#4b3627" strokeWidth="2" />
        <g transform="rotate(-6 80 70)">
          <rect x="46" y="40" width="68" height="78" fill={PAPER} {...s} />
          <path d="M54 58 h52 M54 70 h52 M54 82 h52 M54 94 h40" stroke="#a7bccb" strokeWidth="1" />
          <path d="M56 56 q10 -4 18 0 q10 4 24 -2 M56 68 q16 -4 30 0 M56 80 q12 4 26 -2" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="80" cy="44" r="3" fill="#b9583a" stroke={INK} strokeWidth="1.2" />
        </g>
      </g>
    ),
    open: (
      <g>
        <path d="M80 146 V70" {...s} strokeWidth="6" stroke="#8c6a4c" />
        <path d="M26 22 L134 18 L136 78 L24 82 Z" fill="#efe6d2" {...s} strokeDasharray="6 5" />
        <path d="M44 60 q10 -14 20 0 q10 14 20 0 q10 -14 20 0" fill="none" stroke="#9a8a74" strokeWidth="2" strokeLinecap="round" />
        <path d="M116 102 l14 -30 l6 4 l-14 30 z" fill="#d7a13b" {...s} />
      </g>
    ),
  }[type];
  return (
    <svg viewBox="0 0 160 150" className={className} aria-hidden="true">
      <g filter="url(#wobble)">{body}</g>
    </svg>
  );
}

export function NotebookObject({ count = 0, className }) {
  return (
    <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
      <g filter="url(#wobble)" transform="rotate(-8 60 50)">
        <rect x="18" y="14" width="78" height="74" rx="4" fill="#8c3b2b" {...s} />
        <rect x="92" y="14" width="8" height="74" fill="#efe1bf" {...s} />
        <path d="M26 14 v74" stroke="#5d2419" strokeWidth="3" />
        <rect x="38" y="30" width="44" height="20" fill="#e8d6b0" stroke={INK} strokeWidth="1.6" />
        <path d="M100 52 h10 q6 0 6 6 v10" fill="none" stroke="#5a3a26" strokeWidth="5" strokeLinecap="round" />
        <text x="60" y="45" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="15" fill={INK}>T37 · field notes</text>
        {count > 0 && <path d="M80 14 v18 l5 -5 l5 5 v-18" fill="#d7a13b" stroke={INK} strokeWidth="1.4" />}
      </g>
    </svg>
  );
}
