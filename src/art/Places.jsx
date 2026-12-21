// Location vignettes. Each is drawn in a 300×220 box so it can sit on the
// world map, in the mobile journey, or enlarged as a location's backdrop.

const INK = "#2b2320";
const s = { stroke: INK, strokeWidth: 2.2, strokeLinejoin: "round", strokeLinecap: "round" };

function Mound({ fill = "#a9c08f", d = "M10 196 Q60 150 150 152 Q240 150 292 196 Q150 214 10 196 Z" }) {
  return (
    <g>
      <path d={d} fill={fill} {...s} />
      <path d={d} fill="url(#hatch-light)" />
    </g>
  );
}

function Tree({ x, y, r = 22, fill = "#4f6f4a", trunk = "#6b4f3a", sway }) {
  return (
    <g className={sway ? "leaves" : undefined} style={sway ? { transformOrigin: `${x}px ${y + r * 1.6}px`, animationDelay: `${(x % 7) * 0.3}s` } : undefined}>
      <path d={`M${x - 3} ${y + r * 0.6} L${x - 4} ${y + r * 1.6} L${x + 4} ${y + r * 1.6} L${x + 3} ${y + r * 0.6} Z`} fill={trunk} {...s} />
      <path d={`M${x} ${y - r} C${x + r * 1.1} ${y - r} ${x + r * 1.2} ${y + r * 0.2} ${x + r * 0.7} ${y + r * 0.7} C${x + r * 0.3} ${y + r} ${x - r * 0.3} ${y + r} ${x - r * 0.7} ${y + r * 0.7} C${x - r * 1.2} ${y + r * 0.2} ${x - r * 1.1} ${y - r} ${x} ${y - r} Z`} fill={fill} {...s} />
      <path d={`M${x - r * 0.4} ${y - r * 0.2} q${r * 0.3} -${r * 0.3} ${r * 0.6} 0`} fill="none" stroke={INK} strokeWidth="1.2" opacity="0.5" />
    </g>
  );
}

function Pine({ x, y, h = 50, fill = "#34503f" }) {
  return (
    <g>
      <path d={`M${x} ${y - h} L${x + h * 0.32} ${y - h * 0.35} L${x + h * 0.18} ${y - h * 0.35} L${x + h * 0.4} ${y} L${x - h * 0.4} ${y} L${x - h * 0.18} ${y - h * 0.35} L${x - h * 0.32} ${y - h * 0.35} Z`} fill={fill} {...s} />
      <path d={`M${x} ${y} v8`} {...s} strokeWidth="4" stroke="#6b4f3a" />
    </g>
  );
}

const PLACES = {
  maze: () => (
    <g>
      <Mound fill="#b8c98f" />
      {[
        "M40 186 V150 H120 V138", "M60 186 V166 H100", "M140 190 V140 H220 V176", "M160 150 V176 H200",
        "M240 186 V150 H262", "M120 150 V176", "M200 140 V124 H90 V140",
      ].map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke={INK} strokeWidth="15" strokeLinejoin="round" strokeLinecap="round" />
          <path d={d} fill="none" stroke="#4f6f4a" strokeWidth="11" strokeLinejoin="round" strokeLinecap="round" />
        </g>
      ))}
      <path d="M150 104 V136" {...s} strokeWidth="4" stroke="#6b4f3a" />
      <g className="sway" style={{ transformOrigin: "150px 136px" }}>
        <path d="M150 88 L196 84 L206 94 L196 104 L150 104 Z" fill="#d7a13b" {...s} />
        <path d="M150 92 L108 88 L98 98 L108 108 L150 108 Z" fill="#c9a26e" {...s} />
        <text x="175" y="99" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="12" fill={INK}>Q3</text>
        <text x="124" y="103" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="12" fill={INK}>Q4?</text>
      </g>
      <Tree x={268} y={120} r={18} fill="#6e8b5a" />
    </g>
  ),
  swamp: () => (
    <g>
      <Mound fill="#9fae7d" />
      <path d="M44 186 Q70 160 150 162 Q236 162 258 186 Q150 200 44 186 Z" fill="#6f8f88" {...s} />
      <path d="M70 180 q20 -4 40 0 M160 176 q20 -4 40 0 M120 188 q14 -3 28 0" fill="none" stroke="#cfe0d8" strokeWidth="2" strokeLinecap="round" className="ripple" />
      <g transform="rotate(12 130 150)">
        <path d="M130 130 V178" {...s} strokeWidth="4" stroke="#6b4f3a" />
        <rect x="104" y="112" width="52" height="26" fill="#efe1bf" {...s} />
        <text x="130" y="130" textAnchor="middle" fontFamily="Fraunces Variable, serif" fontWeight="700" fontSize="13" fill={INK}>OKR 3.2</text>
      </g>
      {[30, 46, 236, 252, 266].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 186 q-2 -30 ${i % 2 ? 4 : -4} -46`} fill="none" stroke="#4f6f4a" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx={x + (i % 2 ? 4 : -4)} cy={146 + (i % 3) * 4} rx="4" ry="11" fill="#7a5638" {...s} />
        </g>
      ))}
      <ellipse cx="196" cy="172" rx="16" ry="6" fill="#6e8b5a" {...s} />
      <path d="M90 150 q10 -24 26 -16" fill="none" stroke="#9a8a74" strokeWidth="1.4" strokeDasharray="2 4" />
    </g>
  ),
  mountain: () => (
    <g>
      <path d="M20 196 L120 40 L150 70 L176 30 L284 196 Z" fill="#9a8fae" {...s} />
      <path d="M20 196 L120 40 L150 70 L176 30 L284 196 Z" fill="url(#hatch)" />
      <path d="M100 72 L120 40 L136 56 L126 64 L116 58 Z M162 52 L176 30 L192 56 L180 52 L172 60 Z" fill="#fbf4e4" {...s} />
      <path d="M150 196 Q110 176 150 156 Q196 140 150 120 Q118 106 160 90 Q190 78 172 52" fill="none" stroke="#b9583a" strokeWidth="2.4" strokeDasharray="5 5" />
      <path d="M176 30 V8" {...s} strokeWidth="2.6" />
      <path d="M176 8 L198 14 L176 20 Z" fill="#d7a13b" {...s} className="flag" style={{ transformOrigin: "176px 14px" }} />
      <Mound fill="#a9c08f" d="M6 200 Q80 172 150 182 Q230 170 296 200 Z" />
    </g>
  ),
  woods: () => (
    <g>
      <Mound fill="#a9c08f" />
      <Pine x={40} y={180} h={86} fill="#34503f" />
      <Tree x={100} y={120} r={34} fill="#4f6f4a" sway />
      <Pine x={262} y={182} h={96} fill="#2f4b3a" />
      <Tree x={196} y={110} r={40} fill="#6e8b5a" sway />
      <Pine x={150} y={186} h={64} fill="#405f4b" />
      {/* whispering: little drifting speech marks between trees */}
      <path d="M128 92 q8 -6 16 0 q8 6 16 0" fill="none" stroke="#fbf4e4" strokeWidth="2.6" strokeLinecap="round" className="drift" />
      <path d="M232 70 q6 -5 12 0 q6 5 12 0" fill="none" stroke="#fbf4e4" strokeWidth="2.4" strokeLinecap="round" className="drift" style={{ animationDelay: "1.2s" }} />
      <ellipse cx="148" cy="194" rx="40" ry="6" fill="#c9b48a" {...s} />
    </g>
  ),
  watchtower: () => (
    <g>
      <Mound fill="#c3b98c" />
      <g transform="rotate(3 150 190)">
        <path d="M118 190 L132 60 M182 190 L168 60 M122 150 L178 110 M178 150 L122 110 M126 110 H174 M120 150 H180" fill="none" {...s} strokeWidth="5" stroke="#6b4f3a" />
        <path d="M118 190 L132 60 M182 190 L168 60" fill="none" stroke={INK} strokeWidth="1.4" />
        <rect x="118" y="44" width="64" height="20" fill="#8c6a4c" {...s} />
        <path d="M112 44 L150 18 L188 44 Z" fill="#b9583a" {...s} />
        <g transform="rotate(-18 176 52)">
          <rect x="176" y="46" width="44" height="10" fill="#d7a13b" {...s} />
          <rect x="216" y="43" width="8" height="16" fill="#8c3b2b" {...s} />
        </g>
      </g>
      <path d="M40 60 q6 -6 12 0 M60 52 q5 -5 10 0" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
      <Tree x={58} y={150} r={20} fill="#6e8b5a" />
      <Tree x={248} y={154} r={18} fill="#4f6f4a" />
    </g>
  ),
  circus: () => (
    <g>
      <Mound fill="#b8c98f" />
      <path d="M60 186 L70 110 L150 62 L230 110 L240 186 Z" fill="#fbf4e4" {...s} />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${150} 62 L${78 + i * 40} 112 L${86 + i * 40} 186 L${106 + i * 40} 186 L${98 + i * 40} 112 Z`} fill="#b9583a" stroke={INK} strokeWidth="1.4" />
      ))}
      <path d="M70 110 Q90 124 110 110 Q130 124 150 110 Q170 124 190 110 Q210 124 230 110" fill="#d7a13b" {...s} />
      <path d="M150 62 V30" {...s} strokeWidth="3" />
      <path d="M150 30 L176 38 L150 46 Z" fill="#7e9baf" {...s} className="flag" style={{ transformOrigin: "150px 38px" }} />
      <path d="M134 186 Q150 140 166 186 Z" fill="#3d3430" {...s} />
      <circle cx="44" cy="120" r="8" fill="#a497b8" {...s} className="bob" />
      <circle cx="258" cy="130" r="7" fill="#d7a13b" {...s} className="bob" style={{ animationDelay: ".6s" }} />
    </g>
  ),
  valley: () => (
    <g>
      <path d="M0 120 Q60 200 150 196 Q240 200 300 120 L300 210 L0 210 Z" fill="#c9b48a" {...s} />
      <path d="M0 120 Q60 200 150 196 Q240 200 300 120" fill="none" stroke={INK} strokeWidth="2" />
      {[[70, 60, "#d7a13b"], [110, 40, "#b9583a"], [150, 20, "#d7a13b"], [190, 46, "#7e9baf"], [228, 70, "#a497b8"]].map(([x, h, c], i) => (
        <g key={i}>
          <rect x={x - 12} y={h + 70} width="24" height={196 - h - 80} fill={c} {...s} />
          <rect x={x - 16} y={h + 62} width="32" height="10" fill="#efe1bf" {...s} />
          <path d={`M${x - 6} ${h + 80} v${100 - h}`} stroke="#fbf4e4" strokeWidth="3" opacity="0.6" />
        </g>
      ))}
      <path d="M150 82 l-10 -14 h20 z" fill="#d7a13b" {...s} />
      <path d="M144 66 q6 -14 12 0" fill="#d7a13b" {...s} />
      <path d="M40 186 q30 -6 60 0 M200 188 q30 -6 60 0" fill="none" stroke="#7a5638" strokeWidth="1.6" />
    </g>
  ),
  wonderland: () => (
    <g>
      <Mound fill="#c0b5d0" />
      {/* clockwork tree */}
      <path d="M90 190 V96" {...s} strokeWidth="6" stroke="#6b4f3a" />
      <g className="spin-slow" style={{ transformOrigin: "90px 84px" }}>
        <circle cx="90" cy="84" r="30" fill="#a9c08f" {...s} />
        {[0, 45, 90, 135].map((a) => (
          <path key={a} d="M90 50 v68" stroke={INK} strokeWidth="1.6" transform={`rotate(${a} 90 84)`} />
        ))}
        <circle cx="90" cy="84" r="9" fill="#d7a13b" {...s} />
      </g>
      {/* a door standing alone */}
      <rect x="170" y="94" width="44" height="90" fill="#7e9baf" {...s} />
      <path d="M214 94 L200 102 L200 178 L214 184 Z" fill="#b9583a" {...s} />
      <circle cx="205" cy="142" r="2.6" fill="#d7a13b" />
      <path d="M172 96 h40 v86 h-40 z" fill="none" stroke="#fbf4e4" strokeWidth="1.4" strokeDasharray="2 5" />
      {/* oversized mushrooms */}
      <path d="M240 186 V150" {...s} strokeWidth="9" stroke="#efe1bf" />
      <path d="M216 152 Q240 110 266 152 Z" fill="#d99a82" {...s} />
      <circle cx="234" cy="138" r="3" fill="#fbf4e4" /><circle cx="248" cy="132" r="4" fill="#fbf4e4" />
      <path d="M40 188 V170" {...s} strokeWidth="6" stroke="#efe1bf" />
      <path d="M26 172 Q40 146 54 172 Z" fill="#a497b8" {...s} />
      <path d="M130 50 l6 -10 l6 10 l-6 10 z" fill="#fbf4e4" stroke={INK} strokeWidth="1.4" className="drift" />
    </g>
  ),
  expedition: () => (
    <g>
      <Mound fill="#b8c98f" />
      <path d="M60 186 L120 96 L180 186 Z" fill="#d7a13b" {...s} />
      <path d="M120 96 L104 186 H136 Z" fill="#3d3430" {...s} />
      <path d="M120 96 L130 186" stroke={INK} strokeWidth="1.4" />
      <path d="M120 96 V82" {...s} strokeWidth="2.4" />
      <g transform="rotate(-8 230 166)">
        <path d="M196 156 l22 -6 l22 6 l22 -6 v30 l-22 6 l-22 -6 l-22 6 z" fill="#efe1bf" {...s} />
        <path d="M204 172 q12 -12 24 0 q12 10 24 -6" fill="none" stroke="#b9583a" strokeWidth="1.8" strokeDasharray="3 3" />
      </g>
      <g transform="translate(232 112)">
        <path d="M0 0 V30" {...s} strokeWidth="2" />
        <rect x="-8" y="30" width="16" height="20" rx="3" fill="#f3c46b" {...s} className="glow" />
      </g>
      <path d="M190 190 l6 -10 h10 l4 10 z" fill="#5a3a26" {...s} />
      <Pine x={34} y={176} h={60} fill="#34503f" />
      <Pine x={272} y={168} h={54} fill="#405f4b" />
    </g>
  ),
  frontier: () => (
    <g>
      <circle cx="230" cy="96" r="34" fill="#f3c46b" {...s} />
      <Mound fill="#d9c58f" d="M0 196 Q90 146 170 166 Q240 150 300 170 L300 210 L0 210 Z" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${30 + i * 30} ${184 - i * 3} v-26`} {...s} strokeWidth="4" stroke="#7a5638" />
      ))}
      <path d="M28 168 L182 152 M28 178 L182 162" stroke="#7a5638" strokeWidth="3" />
      {/* a wagon */}
      <path d="M194 156 h64 v-18 q-32 -30 -64 0 z" fill="#fbf4e4" {...s} />
      <rect x="190" y="156" width="72" height="14" fill="#8c3b2b" {...s} />
      <circle cx="206" cy="178" r="10" fill="none" {...s} strokeWidth="3" />
      <circle cx="248" cy="178" r="10" fill="none" {...s} strokeWidth="3" />
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M${40 + i * 34} 200 q4 -14 0 -20 M${40 + i * 34} 192 q6 -4 10 -2`} fill="none" stroke="#4f6f4a" strokeWidth="2" strokeLinecap="round" />
      ))}
    </g>
  ),
  uncharted: () => (
    <g>
      <path d="M20 40 L280 28 L286 196 L14 200 Z" fill="#efe1bf" {...s} />
      <path d="M20 40 L280 28 L286 196 L14 200 Z" fill="url(#dots)" />
      <path d="M40 160 Q70 120 110 140 Q150 160 170 110 Q186 76 230 90" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="2 6" />
      <path d="M60 80 q20 -10 40 0 q-6 14 -20 12 q-14 -2 -20 -12 z" fill="none" stroke="#7e9baf" strokeWidth="1.6" strokeDasharray="4 4" />
      <text x="150" y="70" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="20" fill="#9a8a74">here be questions</text>
      <path d="M230 150 q10 -12 20 0 q10 12 20 0" fill="none" stroke="#7e9baf" strokeWidth="2.6" strokeLinecap="round" className="drift" />
      <path d="M244 140 q4 -8 10 -4" fill="none" stroke="#7e9baf" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M270 32 L286 196" stroke={INK} strokeWidth="1" opacity="0.4" />
      <path d="M50 186 l10 -6 l10 6" fill="none" stroke={INK} strokeWidth="1.6" />
      <circle cx="232" cy="92" r="5" fill="#b9583a" {...s} />
    </g>
  ),
  clearing: () => (
    <g>
      <Mound fill="#bccd94" d="M10 196 Q80 160 150 162 Q220 160 290 196 Q150 212 10 196 Z" />
      <Tree x={40} y={110} r={30} fill="#4f6f4a" sway />
      <Tree x={262} y={104} r={34} fill="#6e8b5a" sway />
      <Pine x={210} y={150} h={58} fill="#34503f" />
      <ellipse cx="150" cy="176" rx="40" ry="9" fill="#d8c79a" {...s} />
      <rect x="112" y="150" width="70" height="20" rx="10" fill="#8c6a4c" {...s} />
      <ellipse cx="182" cy="160" rx="6" ry="10" fill="#c9a26e" {...s} />
      <path d="M130 140 l20 -4 l20 4 v10 l-20 -4 l-20 4 z" fill="#fbf4e4" {...s} />
    </g>
  ),
  campfire: () => (
    <g>
      <circle cx="150" cy="150" r="90" fill="url(#fireglow)" className="flicker" />
      <ellipse cx="150" cy="184" rx="118" ry="20" fill="#5d6a4c" stroke="#2b2320" strokeWidth="2" />
      <path d="M118 180 L182 168 M118 168 L182 182" {...s} strokeWidth="9" stroke="#6b4f3a" />
      <path d="M130 172 Q124 140 142 124 Q140 144 150 150 Q152 126 166 112 Q166 140 172 150 Q178 160 170 174 Z" fill="#e9853a" {...s} className="flame" style={{ transformOrigin: "150px 174px" }} />
      <path d="M142 172 Q140 156 150 146 Q154 160 160 162 Q162 170 158 174 Z" fill="#f3c46b" className="flame" style={{ transformOrigin: "150px 174px", animationDelay: ".3s" }} />
      {[[70, 176], [230, 176], [96, 188], [204, 190]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="16" ry="6" fill="#7a5638" {...s} />
      ))}
      <path d="M150 112 q-8 -16 4 -30 q8 -10 0 -24" fill="none" stroke="#9a8a74" strokeWidth="2" opacity="0.6" className="drift" />
    </g>
  ),
};

/** Render a vignette group (for embedding inside another SVG). */
export function PlaceArt({ id }) {
  const P = PLACES[id];
  return P ? <g filter="url(#wobble)"><P /></g> : null;
}

/** A standalone vignette SVG. */
export function Vignette({ id, className, label }) {
  return (
    <svg viewBox="0 0 300 220" className={className} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <PlaceArt id={id} />
    </svg>
  );
}

export { Tree, Pine };
