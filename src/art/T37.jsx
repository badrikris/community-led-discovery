// T37 — an original, upright Bengal tiger in explorer clothes.
// One drawing, many poses: the head, torso and palette never change, so he
// stays recognisable from scene to scene. Limbs are drawn as outlined "tubes".

const C = {
  ink: "#2b2320",
  fur: "#dd7a2e",
  furDark: "#c0601d",
  cream: "#f8ecd6",
  shirt: "#cdb07a",
  shirtDark: "#b8975e",
  cuff: "#e2cc9b",
  trousers: "#34503f",
  boot: "#5a3a26",
  strap: "#7a4b2a",
  nose: "#c97a6e",
  iris: "#c88f2b",
  book: "#8c3b2b",
};

function Tube({ points, width, color, outline = 2.4 }) {
  const d = `M${points.map((p) => p.join(" ")).join(" L")}`;
  return (
    <g>
      <path d={d} fill="none" stroke={C.ink} strokeWidth={width + outline * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Arm({ shoulder, elbow, hand, back = false }) {
  const fur = back ? C.furDark : C.fur;
  // rolled cuff sits a little past the elbow
  const cx = elbow[0] + (hand[0] - elbow[0]) * 0.18;
  const cy = elbow[1] + (hand[1] - elbow[1]) * 0.18;
  return (
    <g>
      <Tube points={[shoulder, elbow]} width={20} color={back ? C.shirtDark : C.shirt} />
      <Tube points={[[cx, cy], hand]} width={14} color={fur} />
      <Tube points={[elbow, [cx, cy]]} width={21} color={C.cuff} outline={2} />
      {/* forearm stripes */}
      <path
        d={`M${cx + (hand[0] - cx) * 0.45 - 5} ${cy + (hand[1] - cy) * 0.45} l10 2`}
        stroke={C.ink}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx={hand[0]} cy={hand[1]} r="9.5" fill={fur} stroke={C.ink} strokeWidth="2.4" />
    </g>
  );
}

function Notebook({ x, y, rot = -8, open = false }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {open ? (
        <>
          <path d="M-26 -14 Q-13 -18 0 -14 L0 14 Q-13 10 -26 14 Z" fill="#fbf4e4" stroke={C.ink} strokeWidth="2" />
          <path d="M0 -14 Q13 -18 26 -14 L26 14 Q13 10 0 14 Z" fill="#f4ead2" stroke={C.ink} strokeWidth="2" />
          <path d="M-21 -6 h15 M-21 0 h12 M-21 6 h14 M5 -6 h14 M5 0 h9" stroke="#9a8a74" strokeWidth="1.4" />
        </>
      ) : (
        <>
          <rect x="-15" y="-19" width="30" height="38" rx="2" fill={C.book} stroke={C.ink} strokeWidth="2.2" />
          <path d="M8 -19 v38" stroke="#5d2419" strokeWidth="3" />
          <rect x="-11" y="-12" width="15" height="7" fill="#e8d6b0" stroke={C.ink} strokeWidth="1.2" />
        </>
      )}
    </g>
  );
}

function Pencil({ x, y, rot = 30 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x="-2.5" y="-20" width="5" height="26" fill="#d7a13b" stroke={C.ink} strokeWidth="1.5" />
      <path d="M-2.5 6 L0 12 L2.5 6 Z" fill="#f1d9b0" stroke={C.ink} strokeWidth="1.2" />
    </g>
  );
}

function Head({ expression = "smile", look = [0, 0], tilt = 0, binoculars = false }) {
  const [lx, ly] = look;
  const eye = (cx) => {
    if (expression === "laugh") return <path d={`M${cx - 7} 82 Q${cx} 74 ${cx + 7} 82`} fill="none" stroke={C.ink} strokeWidth="2.8" strokeLinecap="round" />;
    const big = expression === "surprised";
    return (
      <g>
        <ellipse cx={cx} cy="80" rx={big ? 8 : 7} ry={big ? 9.5 : 8} fill="#fff8e7" stroke={C.ink} strokeWidth="1.6" />
        <circle cx={cx + lx * 2.5} cy={80 + ly * 2.5} r={big ? 5.5 : 5} fill={C.iris} />
        <ellipse cx={cx + lx * 2.8} cy={80 + ly * 2.8} rx="2" ry="3.2" fill={C.ink} />
        <circle cx={cx + lx * 2.5 - 1.8} cy={78 + ly * 2.5} r="1.2" fill="#fff" />
        {expression === "thoughtful" && <path d={`M${cx - 8} 75 Q${cx} 72 ${cx + 8} 75`} fill={C.fur} stroke={C.ink} strokeWidth="1.6" />}
      </g>
    );
  };
  const brows = {
    smile: ["M82 64 Q92 60 101 64", "M119 64 Q128 60 138 64"],
    curious: ["M82 60 Q92 55 101 62", "M119 65 Q128 63 138 65"],
    thoughtful: ["M82 66 Q92 63 101 66", "M119 62 Q128 57 138 61"],
    surprised: ["M82 59 Q92 53 101 59", "M119 59 Q128 53 138 59"],
    laugh: ["M82 66 Q92 61 101 66", "M119 66 Q128 61 138 66"],
  }[expression] || ["M82 64 Q92 60 101 64", "M119 64 Q128 60 138 64"];

  const mouth = {
    smile: <path d="M110 109 V114 M110 114 Q103 121 96 116 M110 114 Q117 121 124 116" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />,
    curious: <path d="M110 109 V114 M110 114 Q104 118 99 116 M110 114 Q116 117 121 115" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />,
    thoughtful: <path d="M110 109 V114 M103 118 Q110 116 119 119" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />,
    surprised: <g><path d="M110 109 V113" stroke={C.ink} strokeWidth="2.2" /><ellipse cx="110" cy="120" rx="5" ry="6" fill="#7a2e2a" stroke={C.ink} strokeWidth="2" /></g>,
    laugh: <g><path d="M110 109 V113" stroke={C.ink} strokeWidth="2.2" /><path d="M96 114 Q110 136 124 114 Q110 119 96 114 Z" fill="#7a2e2a" stroke={C.ink} strokeWidth="2.2" strokeLinejoin="round" /><path d="M103 124 Q110 130 117 124" fill="#d77d6f" /></g>,
  }[expression];

  return (
    <g transform={`rotate(${tilt} 110 120)`}>
      {/* ears */}
      <path d="M60 60 Q54 24 86 30 Q90 46 82 58 Z" fill={C.fur} stroke={C.ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M66 54 Q64 36 80 36 Q82 46 77 53 Z" fill="#f0cfb0" />
      <path d="M160 60 Q166 24 134 30 Q130 46 138 58 Z" fill={C.fur} stroke={C.ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M154 54 Q156 36 140 36 Q138 46 143 53 Z" fill="#f0cfb0" />
      {/* face with cheek ruffs */}
      <path
        d="M110 32 C146 32 166 54 168 80 C180 86 182 100 170 104 C174 118 160 130 148 130 C138 139 124 143 110 143 C96 143 82 139 72 130 C60 130 46 118 50 104 C38 100 40 86 52 80 C54 54 74 32 110 32 Z"
        fill={C.fur}
        stroke={C.ink}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* muzzle and brow patches */}
      <path d="M110 92 C127 92 142 100 148 113 C141 130 125 138 110 138 C95 138 79 130 72 113 C78 100 93 92 110 92 Z" fill={C.cream} />
      <ellipse cx="90" cy="67" rx="12" ry="6" fill={C.cream} />
      <ellipse cx="130" cy="67" rx="12" ry="6" fill={C.cream} />
      {/* stripes */}
      <g fill={C.ink}>
        <path d="M110 34 L104 48 L110 58 L116 48 Z" />
        <path d="M94 37 Q100 46 95 56 Q92 47 88 40 Z" />
        <path d="M126 37 Q120 46 125 56 Q128 47 132 40 Z" />
        <path d="M51 84 Q63 84 69 93 Q60 91 52 92 Z" />
        <path d="M48 100 Q60 98 68 104 Q58 104 50 107 Z" />
        <path d="M169 84 Q157 84 151 93 Q160 91 168 92 Z" />
        <path d="M172 100 Q160 98 152 104 Q162 104 170 107 Z" />
        <path d="M60 64 Q70 64 76 72 Q68 70 61 70 Z" />
        <path d="M160 64 Q150 64 144 72 Q152 70 159 70 Z" />
        <path d="M58 118 Q66 116 72 121 Q65 122 60 124 Z" />
        <path d="M162 118 Q154 116 148 121 Q155 122 160 124 Z" />
      </g>
      {!binoculars && (
        <>
          {eye(92)}
          {eye(128)}
          <path d={brows[0]} fill="none" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
          <path d={brows[1]} fill="none" stroke={C.ink} strokeWidth="3" strokeLinecap="round" />
          {/* round glasses */}
          <g fill="rgba(255,250,235,0.18)" stroke={C.ink} strokeWidth="2.4">
            <circle cx="92" cy="80" r="14" />
            <circle cx="128" cy="80" r="14" />
          </g>
          <path d="M106 79 Q110 75 114 79 M78 77 L60 70 M142 77 L160 70" fill="none" stroke={C.ink} strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}
      {/* nose, mouth, whiskers */}
      <path d="M102 100 Q110 95 118 100 Q115 108 110 109 Q105 108 102 100 Z" fill={C.nose} stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
      {mouth}
      <g stroke={C.ink} strokeWidth="1.3" strokeLinecap="round" opacity="0.8">
        <path d="M84 110 L56 104 M84 115 L54 116 M136 110 L164 104 M136 115 L166 116" />
      </g>
      <g fill={C.ink} opacity="0.7">
        <circle cx="90" cy="110" r="1.2" /><circle cx="94" cy="115" r="1.2" /><circle cx="130" cy="110" r="1.2" /><circle cx="126" cy="115" r="1.2" />
      </g>
    </g>
  );
}

function Torso() {
  return (
    <g>
      <path d="M76 150 Q110 136 144 150 L151 236 Q110 248 69 236 Z" fill={C.shirt} stroke={C.ink} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M99 144 L110 166 L121 144 Z" fill={C.cream} />
      <path d="M104 150 l6 4 l6 -4" fill="none" stroke={C.ink} strokeWidth="2" />
      <path d="M93 143 L110 168 L101 140 Z M127 143 L110 168 L119 140 Z" fill={C.cuff} stroke={C.ink} strokeWidth="2" strokeLinejoin="round" />
      <path d="M110 168 V232" stroke={C.shirtDark} strokeWidth="1.6" />
      <circle cx="113" cy="184" r="1.8" fill={C.ink} /><circle cx="113" cy="204" r="1.8" fill={C.ink} /><circle cx="113" cy="222" r="1.8" fill={C.ink} />
      {/* pocket with pencils */}
      <rect x="124" y="178" width="17" height="16" fill={C.shirtDark} stroke={C.ink} strokeWidth="1.8" />
      <path d="M128 178 v-9 M134 178 v-7" stroke={C.ink} strokeWidth="3" />
      <path d="M128 171 v-2 M134 173 v-2" stroke="#d7a13b" strokeWidth="2" />
      {/* satchel strap and belt */}
      <path d="M82 150 L146 230" stroke={C.ink} strokeWidth="9" strokeLinecap="round" />
      <path d="M82 150 L146 230" stroke={C.strap} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M70 232 Q110 242 150 232 L151 242 Q110 252 69 242 Z" fill="#6b4428" stroke={C.ink} strokeWidth="2" />
      <rect x="103" y="236" width="12" height="10" fill="#d7a13b" stroke={C.ink} strokeWidth="1.6" />
    </g>
  );
}

function Legs({ stance }) {
  const boot = (x, y, flip = 1) => (
    <path d={`M${x - 14 * flip} ${y} q0 -8 6 -8 h${16 * flip} q${8 * flip} 2 ${10 * flip} 10 z`} fill={C.boot} stroke={C.ink} strokeWidth="2.2" strokeLinejoin="round" />
  );
  if (stance === "sit") {
    return (
      <g>
        <path d="M56 238 Q110 228 164 238 L178 270 Q110 288 42 270 Z" fill={C.trousers} stroke={C.ink} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M110 252 Q100 262 84 266 M110 252 Q120 262 136 266" fill="none" stroke="#24392d" strokeWidth="2" />
        <path d="M30 270 q0 -12 12 -12 h12 l2 14 z" fill={C.boot} stroke={C.ink} strokeWidth="2.2" />
        <path d="M190 270 q0 -12 -12 -12 h-12 l-2 14 z" fill={C.boot} stroke={C.ink} strokeWidth="2.2" />
      </g>
    );
  }
  if (stance === "walk") {
    return (
      <g>
        <path d="M116 244 L140 296 L158 290 L146 238 Z" fill="#2b4335" stroke={C.ink} strokeWidth="2.4" strokeLinejoin="round" />
        {boot(160, 300, 1)}
        <path d="M76 238 L58 296 L78 300 L106 246 Z" fill={C.trousers} stroke={C.ink} strokeWidth="2.4" strokeLinejoin="round" />
        {boot(66, 308, -1)}
        <path d="M60 290 h20" stroke={C.cuff} strokeWidth="4" />
      </g>
    );
  }
  return (
    <g>
      <path d="M74 238 L72 300 L94 300 L106 246 Z" fill={C.trousers} stroke={C.ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M114 246 L126 300 L148 300 L146 238 Z" fill={C.trousers} stroke={C.ink} strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M73 292 h22 M126 292 h22" stroke="#24392d" strokeWidth="2" />
      {boot(84, 310, -1)}
      {boot(136, 310, 1)}
    </g>
  );
}

function Tail({ stance }) {
  const d =
    stance === "sit"
      ? "M160 256 C204 258 214 226 204 206 C200 198 190 200 194 210 C200 226 190 244 160 246"
      : "M146 226 C188 226 198 190 184 168 C178 160 168 166 174 174 C186 190 174 214 146 214";
  return (
    <g>
      <path d={d} fill="none" stroke={C.ink} strokeWidth="17" strokeLinecap="round" />
      <path d={d} fill="none" stroke={C.fur} strokeWidth="12" strokeLinecap="round" />
      <path d={d} fill="none" stroke={C.ink} strokeWidth="12" strokeLinecap="butt" strokeDasharray="5 13" strokeDashoffset="4" />
    </g>
  );
}

const POSES = {
  welcome: { stance: "stand", expression: "smile", look: [0.4, 0], tilt: -4, l: { e: [66, 196], h: [80, 226] }, r: { e: [170, 140], h: [178, 104] }, book: [82, 222, -14] },
  walk: { stance: "walk", expression: "curious", look: [1, 0], tilt: 3, l: { e: [70, 194], h: [90, 222] }, r: { e: [154, 198], h: [160, 228] }, book: [160, 226, 10] },
  sketch: { stance: "stand", expression: "thoughtful", look: [-0.4, 1], tilt: 6, l: { e: [72, 196], h: [94, 202] }, r: { e: [150, 196], h: [126, 196] }, book: [100, 200, -6, true], pencil: [126, 190, 40] },
  binoculars: { stance: "stand", expression: "curious", binoculars: true, tilt: -2, l: { e: [60, 168], h: [94, 98] }, r: { e: [160, 168], h: [126, 98] } },
  examine: { stance: "stand", expression: "curious", look: [1, 0.6], tilt: 10, l: { e: [74, 190], h: [98, 128] }, r: { e: [166, 176], h: [190, 160] }, magnifier: [196, 146] },
  read: { stance: "stand", expression: "thoughtful", look: [-1, -0.5], tilt: -6, l: { e: [60, 196], h: [74, 230] }, r: { e: [148, 190], h: [122, 132] } },
  laugh: { stance: "stand", expression: "laugh", tilt: -9, l: { e: [66, 196], h: [96, 212] }, r: { e: [158, 196], h: [126, 214] } },
  discover: { stance: "stand", expression: "surprised", look: [0, -0.4], tilt: 0, l: { e: [56, 150], h: [52, 110] }, r: { e: [164, 150], h: [168, 110] } },
  sit: { stance: "sit", expression: "thoughtful", look: [-0.6, -0.4], tilt: -5, l: { e: [62, 206], h: [78, 248] }, r: { e: [150, 192], h: [124, 132] } },
  listen: { stance: "sit", expression: "curious", look: [-0.8, 0], tilt: -7, l: { e: [72, 204], h: [94, 226] }, r: { e: [148, 204], h: [126, 226] }, book: [110, 226, 0, true] },
  campfire: { stance: "sit", expression: "smile", look: [-0.6, 0.3], tilt: -3, l: { e: [74, 206], h: [100, 220] }, r: { e: [146, 206], h: [120, 220] }, mug: [110, 214] },
};

/**
 * T37. `pose` picks a body arrangement; `expression` can override the face.
 * Renders into a 220×340 box (sitting poses use the lower part).
 */
export default function T37({ pose = "welcome", expression, className, title = "T37, a tiger in explorer clothes", style }) {
  const p = POSES[pose] || POSES.welcome;
  const sitting = p.stance === "sit";
  return (
    <svg viewBox={sitting ? "20 20 200 270" : "20 18 190 306"} className={className} style={style} role="img" aria-label={title}>
      <g filter="url(#wobble)">
        <Tail stance={p.stance} />
        <Legs stance={p.stance} />
        <Arm shoulder={[82, 158]} elbow={p.l.e} hand={p.l.h} back={false} />
        <Torso />
        <Head expression={expression || p.expression} look={p.look} tilt={p.tilt} binoculars={p.binoculars} />
        {p.binoculars && (
          <g>
            <rect x="80" y="70" width="26" height="30" rx="6" fill="#3d3430" stroke={C.ink} strokeWidth="2.4" />
            <rect x="114" y="70" width="26" height="30" rx="6" fill="#3d3430" stroke={C.ink} strokeWidth="2.4" />
            <rect x="104" y="78" width="12" height="10" fill="#5a4c45" stroke={C.ink} strokeWidth="2" />
            <circle cx="93" cy="74" r="9" fill="#7e9baf" stroke={C.ink} strokeWidth="2" />
            <circle cx="127" cy="74" r="9" fill="#7e9baf" stroke={C.ink} strokeWidth="2" />
            <path d="M88 70 l4 -2 M122 70 l4 -2" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
          </g>
        )}
        <Arm shoulder={[138, 158]} elbow={p.r.e} hand={p.r.h} />
        {p.book && <Notebook x={p.book[0]} y={p.book[1]} rot={p.book[2]} open={p.book[3]} />}
        {p.pencil && <Pencil x={p.pencil[0]} y={p.pencil[1]} rot={p.pencil[2]} />}
        {p.magnifier && (
          <g transform={`translate(${p.magnifier[0]} ${p.magnifier[1]})`}>
            <path d="M-6 16 L-14 34" stroke={C.ink} strokeWidth="7" strokeLinecap="round" />
            <path d="M-6 16 L-14 34" stroke="#8c3b2b" strokeWidth="4" strokeLinecap="round" />
            <circle r="16" fill="rgba(200,225,235,0.5)" stroke={C.ink} strokeWidth="3" />
            <path d="M-8 -6 q4 -6 10 -6" stroke="#fff" strokeWidth="2" fill="none" />
          </g>
        )}
        {p.mug && (
          <g transform={`translate(${p.mug[0]} ${p.mug[1]})`}>
            <path d="M-10 -14 h20 v18 q0 6 -6 6 h-8 q-6 0 -6 -6 z" fill="#7e9baf" stroke={C.ink} strokeWidth="2.2" />
            <path d="M-4 -20 q-3 -6 2 -10 M4 -20 q-3 -6 2 -10" fill="none" stroke="#9a8a74" strokeWidth="1.6" className="steam" />
          </g>
        )}
        {/* paws drawn over held objects */}
        {(p.book || p.mug) && <circle cx={p.r.h[0]} cy={p.r.h[1]} r="9.5" fill={C.fur} stroke={C.ink} strokeWidth="2.4" />}
        {p.mug && <circle cx={p.l.h[0]} cy={p.l.h[1]} r="9.5" fill={C.fur} stroke={C.ink} strokeWidth="2.4" />}
      </g>
    </svg>
  );
}

export function T37Head({ expression = "smile", className, look = [0, 0] }) {
  return (
    <svg viewBox="36 20 148 130" className={className} aria-hidden="true">
      <g filter="url(#wobble)">
        <Head expression={expression} look={look} />
      </g>
    </svg>
  );
}
