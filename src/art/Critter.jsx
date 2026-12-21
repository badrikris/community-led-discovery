// The supporting cast: fellow product people, drawn as animals.
// Each species has its own head; bodies share one construction so the cast
// feels like it belongs to the same storybook as T37.

const INK = "#2b2320";

const SPECIES = {
  fox: { fur: "#c9562b", light: "#f6e6cf", coat: "#a497b8", coatDark: "#8a7ca0" },
  owl: { fur: "#8a6e52", light: "#e8d6b6", coat: "#7e9baf", coatDark: "#647f92" },
  bear: { fur: "#7a4f35", light: "#c99c72", coat: "#34503f", coatDark: "#26392e" },
  rabbit: { fur: "#cfc3b4", light: "#f4ece0", coat: "#d7a13b", coatDark: "#b9862a" },
  elephant: { fur: "#9aa3a8", light: "#c3c9cc", coat: "#b9583a", coatDark: "#9a452b" },
  badger: { fur: "#7d7772", light: "#f2ede4", coat: "#6e8b5a", coatDark: "#566f46" },
};

function Eyes({ mood, y = 58, gap = 13, cx = 60 }) {
  const l = cx - gap;
  const r = cx + gap;
  if (mood === "laughing" || mood === "proud") {
    return <path d={`M${l - 5} ${y + 1} Q${l} ${y - 5} ${l + 5} ${y + 1} M${r - 5} ${y + 1} Q${r} ${y - 5} ${r + 5} ${y + 1}`} fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />;
  }
  if (mood === "smug") {
    return (
      <g>
        <path d={`M${l - 5} ${y - 1} h10 M${r - 5} ${y - 1} h10`} stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx={l + 1} cy={y + 1.5} r="2.2" fill={INK} /><circle cx={r + 1} cy={y + 1.5} r="2.2" fill={INK} />
      </g>
    );
  }
  return (
    <g fill={INK}>
      <circle cx={l} cy={y} r={mood === "worried" ? 3.4 : 3} />
      <circle cx={r} cy={y} r={mood === "worried" ? 3.4 : 3} />
      <circle cx={l - 1} cy={y - 1} r="0.9" fill="#fff" /><circle cx={r - 1} cy={y - 1} r="0.9" fill="#fff" />
    </g>
  );
}

function Brows({ mood, y = 48, gap = 13, cx = 60 }) {
  const l = cx - gap;
  const r = cx + gap;
  const d = {
    worried: `M${l - 6} ${y + 1} L${l + 5} ${y - 3} M${r - 5} ${y - 3} L${r + 6} ${y + 1}`,
    puzzled: `M${l - 6} ${y - 4} Q${l} ${y - 8} ${l + 6} ${y - 3} M${r - 6} ${y + 1} L${r + 6} ${y + 1}`,
    smug: `M${l - 6} ${y} L${l + 6} ${y + 2} M${r - 6} ${y + 2} L${r + 6} ${y - 1}`,
    proud: `M${l - 6} ${y - 2} Q${l} ${y - 6} ${l + 6} ${y - 2} M${r - 6} ${y - 2} Q${r} ${y - 6} ${r + 6} ${y - 2}`,
  }[mood];
  return d ? <path d={d} fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" /> : null;
}

function Mouth({ mood, x = 60, y = 76 }) {
  const d = {
    proud: <path d={`M${x - 7} ${y} Q${x} ${y + 7} ${x + 7} ${y}`} fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />,
    laughing: <path d={`M${x - 8} ${y - 1} Q${x} ${y + 12} ${x + 8} ${y - 1} Z`} fill="#7a2e2a" stroke={INK} strokeWidth="2" strokeLinejoin="round" />,
    worried: <path d={`M${x - 6} ${y + 3} Q${x - 3} ${y - 1} ${x} ${y + 2} Q${x + 3} ${y + 5} ${x + 6} ${y + 1}`} fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />,
    puzzled: <path d={`M${x - 5} ${y + 2} L${x + 6} ${y}`} stroke={INK} strokeWidth="2.2" strokeLinecap="round" />,
    smug: <path d={`M${x - 6} ${y + 1} Q${x + 2} ${y + 4} ${x + 8} ${y - 3}`} fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />,
    neutral: <path d={`M${x - 5} ${y + 1} Q${x} ${y + 3} ${x + 5} ${y + 1}`} fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />,
  }[mood || "neutral"];
  return d || null;
}

function HeadShape({ species, s }) {
  const stroke = { stroke: INK, strokeWidth: 2.4, strokeLinejoin: "round" };
  switch (species) {
    case "fox":
      return (
        <g>
          <path d="M30 40 L24 6 L50 28 Z" fill={s.fur} {...stroke} />
          <path d="M90 40 L96 6 L70 28 Z" fill={s.fur} {...stroke} />
          <path d="M31 33 L28 14 L44 28 Z M89 33 L92 14 L76 28 Z" fill="#3a2a25" />
          <path d="M60 22 C84 22 96 40 94 56 C92 70 76 86 60 92 C44 86 28 70 26 56 C24 40 36 22 60 22 Z" fill={s.fur} {...stroke} />
          <path d="M60 92 C46 86 32 74 30 62 C42 66 52 70 60 70 C68 70 78 66 90 62 C88 74 74 86 60 92 Z" fill={s.light} />
          <ellipse cx="60" cy="74" rx="5" ry="3.6" fill={INK} />
        </g>
      );
    case "owl":
      return (
        <g>
          <path d="M28 30 L34 10 L46 26 Z M92 30 L86 10 L74 26 Z" fill={s.fur} {...stroke} />
          <ellipse cx="60" cy="54" rx="36" ry="34" fill={s.fur} {...stroke} />
          <circle cx="46" cy="56" r="14" fill={s.light} stroke={INK} strokeWidth="2" />
          <circle cx="74" cy="56" r="14" fill={s.light} stroke={INK} strokeWidth="2" />
          <path d="M55 66 L60 78 L65 66 Z" fill="#d7a13b" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M40 30 q5 4 10 0 M70 30 q5 4 10 0" fill="none" stroke={INK} strokeWidth="1.4" opacity="0.6" />
        </g>
      );
    case "bear":
      return (
        <g>
          <circle cx="30" cy="28" r="12" fill={s.fur} {...stroke} />
          <circle cx="90" cy="28" r="12" fill={s.fur} {...stroke} />
          <circle cx="30" cy="28" r="5" fill={s.light} />
          <circle cx="90" cy="28" r="5" fill={s.light} />
          <path d="M60 18 C86 18 98 36 96 56 C94 78 78 92 60 92 C42 92 26 78 24 56 C22 36 34 18 60 18 Z" fill={s.fur} {...stroke} />
          <ellipse cx="60" cy="74" rx="17" ry="13" fill={s.light} stroke={INK} strokeWidth="2" />
          <ellipse cx="60" cy="68" rx="6" ry="4" fill={INK} />
        </g>
      );
    case "rabbit":
      return (
        <g>
          <path d="M44 34 C34 0 42 -16 50 -14 C58 -12 58 12 54 32 Z" fill={s.fur} {...stroke} />
          <path d="M76 34 C86 0 78 -16 70 -14 C62 -12 62 12 66 32 Z" fill={s.fur} {...stroke} />
          <path d="M47 28 C42 6 46 -6 50 -6 C54 -4 54 12 52 28 Z M73 28 C78 6 74 -6 70 -6 C66 -4 66 12 68 28 Z" fill="#e7b9ad" />
          <ellipse cx="60" cy="58" rx="33" ry="32" fill={s.fur} {...stroke} />
          <ellipse cx="60" cy="74" rx="14" ry="10" fill={s.light} />
          <path d="M56 68 L60 72 L64 68 Z" fill="#d38f86" stroke={INK} strokeWidth="1.4" />
        </g>
      );
    case "elephant":
      return (
        <g>
          <path d="M30 34 C2 28 0 74 24 80 C34 82 36 64 36 52 Z" fill={s.light} {...stroke} />
          <path d="M90 34 C118 28 120 74 96 80 C86 82 84 64 84 52 Z" fill={s.light} {...stroke} />
          <ellipse cx="60" cy="52" rx="30" ry="32" fill={s.fur} {...stroke} />
          <path d="M52 68 C50 86 48 98 38 104 C34 106 32 100 36 98 C44 92 46 84 46 72" fill={s.fur} {...stroke} />
          <path d="M52 68 C60 76 68 78 68 66" fill={s.fur} />
          <path d="M44 84 h6 M42 92 h6" stroke={INK} strokeWidth="1.3" opacity="0.6" />
        </g>
      );
    case "badger":
    default:
      return (
        <g>
          <circle cx="34" cy="30" r="9" fill={s.fur} {...stroke} />
          <circle cx="86" cy="30" r="9" fill={s.fur} {...stroke} />
          <path d="M60 20 C84 20 96 38 94 56 C92 74 76 90 60 92 C44 90 28 74 26 56 C24 38 36 20 60 20 Z" fill={s.light} {...stroke} />
          <path d="M40 30 C34 42 34 60 46 70 L52 66 C46 56 46 42 50 28 Z M80 30 C86 42 86 60 74 70 L68 66 C74 56 74 42 70 28 Z" fill="#3a3330" />
          <ellipse cx="60" cy="80" rx="5" ry="3.6" fill={INK} />
        </g>
      );
  }
}

const EYE_Y = { fox: 54, owl: 56, bear: 52, rabbit: 54, elephant: 50, badger: 54 };
const EYE_GAP = { fox: 13, owl: 14, bear: 14, rabbit: 12, elephant: 12, badger: 13 };
const MOUTH_Y = { fox: 81, owl: 84, bear: 80, rabbit: 80, elephant: 79, badger: 86 };

/** A seated or standing member of the cast. viewBox 0 0 120 200. */
export default function Critter({ who = "fox", mood = "neutral", sitting = false, flip = false, className, label, gesture, ...rest }) {
  const s = SPECIES[who] || SPECIES.fox;
  const bodyY = sitting ? 140 : 160;
  const tilt = mood === "proud" ? -6 : mood === "laughing" ? -10 : mood === "worried" ? 6 : mood === "puzzled" ? 8 : 0;
  return (
    <svg viewBox="0 -20 120 220" className={className} {...rest} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <g filter="url(#wobble)" transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
        {/* body */}
        {sitting ? (
          <path d="M26 98 Q60 86 94 98 L104 168 Q60 180 16 168 Z" fill={s.coat} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
        ) : (
          <>
            <path d="M44 150 L40 192 L56 192 L60 156 L64 192 L80 192 L76 150 Z" fill="#3d3430" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
            <path d="M28 98 Q60 86 92 98 L98 158 Q60 168 22 158 Z" fill={s.coat} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          </>
        )}
        <path d="M50 94 L60 110 L70 94" fill="none" stroke={s.coatDark} strokeWidth="3" />
        {/* arms */}
        {gesture === "raise" ? (
          <path d="M90 104 Q108 86 104 62" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" />
        ) : (
          <path d="M90 106 Q102 128 92 146" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" />
        )}
        {gesture === "raise" ? (
          <path d="M90 104 Q108 86 104 62" fill="none" stroke={s.coat} strokeWidth="10" strokeLinecap="round" />
        ) : (
          <path d="M90 106 Q102 128 92 146" fill="none" stroke={s.coat} strokeWidth="10" strokeLinecap="round" />
        )}
        <path d="M30 106 Q18 128 28 146" fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" />
        <path d="M30 106 Q18 128 28 146" fill="none" stroke={s.coat} strokeWidth="10" strokeLinecap="round" />
        <circle cx={gesture === "raise" ? 104 : 92} cy={gesture === "raise" ? 60 : 148} r="7" fill={s.fur} stroke={INK} strokeWidth="2" />
        <circle cx="28" cy="148" r="7" fill={s.fur} stroke={INK} strokeWidth="2" />
        <g transform={`translate(0 ${sitting ? 10 : 6}) rotate(${tilt} 60 ${bodyY - 80})`}>
          <HeadShape species={who} s={s} />
          <Brows mood={mood} y={EYE_Y[who] - 11} gap={EYE_GAP[who]} />
          <Eyes mood={mood} y={EYE_Y[who]} gap={EYE_GAP[who]} />
          {who !== "owl" && who !== "elephant" && <Mouth mood={mood} y={MOUTH_Y[who]} />}
          {who === "elephant" && <Mouth mood={mood} x={70} y={74} />}
          {(mood === "worried" || mood === "puzzled") && (
            <path d="M98 30 q4 -8 0 -14" fill="none" stroke="#7e9baf" strokeWidth="2.4" strokeLinecap="round" />
          )}
        </g>
      </g>
    </svg>
  );
}

export { SPECIES };
