import { Tree, Pine, PlaceArt } from "./Places.jsx";

const INK = "#2b2320";

/** The opening panorama: a winding trail into the world of product management. */
export function OpeningLandscape({ className }) {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <rect width="1600" height="900" fill="#f4ead5" />
      <circle cx="640" cy="200" r="80" fill="#f0c873" opacity="0.85" />
      <g filter="url(#wobble-soft)">
        <path d="M0 430 Q200 330 420 390 Q640 300 860 370 Q1080 290 1300 360 Q1460 320 1600 380 V900 H0 Z" fill="#a7bccb" />
        <path d="M0 470 Q240 400 480 450 Q760 380 1000 440 Q1240 390 1600 450 V900 H0 Z" fill="#b9add0" opacity="0.8" />
        {/* distant destinations on the horizon */}
        <g transform="translate(250 300) scale(0.5)" opacity="0.75"><PlaceArt id="mountain" /></g>
        <g transform="translate(1440 360) scale(0.36)" opacity="0.75"><PlaceArt id="watchtower" /></g>
        <g transform="translate(560 380) scale(0.36)" opacity="0.75"><PlaceArt id="circus" /></g>
        <path d="M0 560 Q300 470 620 530 Q900 480 1180 520 Q1420 490 1600 530 V900 H0 Z" fill="#8fa874" />
        <path d="M0 640 Q260 580 560 620 Q860 570 1160 630 Q1400 600 1600 640 V900 H0 Z" fill="#6e8b5a" />
        <path d="M0 640 Q260 580 560 620 Q860 570 1160 630 Q1400 600 1600 640 V900 H0 Z" fill="url(#hatch-light)" />
        {/* the trail */}
        <path d="M420 900 C520 800 700 780 760 720 C820 660 700 620 760 580 C820 545 900 540 960 520" fill="none" stroke={INK} strokeWidth="64" strokeLinecap="round" />
        <path d="M420 900 C520 800 700 780 760 720 C820 660 700 620 760 580 C820 545 900 540 960 520" fill="none" stroke="#e2cf9f" strokeWidth="58" strokeLinecap="round" />
        <path d="M420 900 C520 800 700 780 760 720 C820 660 700 620 760 580 C820 545 900 540 960 520" fill="none" stroke="#c9b48a" strokeWidth="2" strokeDasharray="6 14" />
        <path d="M0 760 Q240 700 420 740 Q500 760 520 900 H0 Z" fill="#34503f" />
        <path d="M1600 740 Q1380 690 1160 760 Q1060 800 1040 900 H1600 Z" fill="#2f4b3a" />
      </g>
      <g filter="url(#wobble)">
        <Pine x={90} y={760} h={190} fill="#2f4b3a" />
        <Pine x={200} y={780} h={140} fill="#34503f" />
        <Tree x={1460} y={600} r={86} fill="#4f6f4a" sway />
        <Pine x={1320} y={800} h={170} fill="#2b4335" />
        <Tree x={1110} y={520} r={34} fill="#6e8b5a" sway />
        <Tree x={640} y={560} r={26} fill="#4f6f4a" />
        {/* signpost at the trail head */}
        <g className="sway" style={{ transformOrigin: "610px 840px" }}>
          <path d="M604 700 L602 840 L616 840 L614 700 Z" fill="#8c6a4c" stroke={INK} strokeWidth="2.2" />
          <path d="M540 700 L680 694 L700 714 L682 734 L542 738 Z" fill="#c9a26e" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <text x="616" y="724" textAnchor="middle" fontFamily="Caveat, cursive" fontSize="26" fill={INK}>this way</text>
        </g>
        {/* birds */}
        <path d="M760 170 q10 -10 20 0 q10 -10 20 0 M830 140 q8 -8 16 0 q8 -8 16 0" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" className="drift" />
      </g>
    </svg>
  );
}

const SKIES = {
  maze: ["#e9eccf", "#b8c98f"], swamp: ["#dfe5d8", "#9fae7d"], mountain: ["#e7e0ef", "#a9c08f"], woods: ["#e4ead3", "#6e8b5a"],
  watchtower: ["#f2e6c9", "#c3b98c"], circus: ["#f6e3cc", "#b8c98f"], valley: ["#f4e7c8", "#c9b48a"], wonderland: ["#ece4f2", "#c0b5d0"],
  expedition: ["#efe7cf", "#b8c98f"], frontier: ["#f7e5c2", "#d9c58f"], uncharted: ["#f1ead8", "#d8cdb0"], clearing: ["#e8eed6", "#bccd94"], campfire: ["#3b3346", "#5d6a4c"],
};

/** A wide backdrop for a location, with its vignette enlarged on the right. */
export function PlaceBackdrop({ id, className }) {
  const [sky, ground] = SKIES[id] || SKIES.clearing;
  const night = id === "campfire";
  return (
    <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      <rect width="1200" height="420" fill={sky} />
      {night && [[120, 60], [300, 110], [520, 40], [760, 90], [980, 50], [1100, 130], [640, 140]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.2" fill="#f4ead5" className="twinkle" style={{ animationDelay: `${i * 0.4}s` }} />)}
      <g filter="url(#wobble-soft)">
        <path d="M0 250 Q200 190 420 230 Q660 180 900 230 Q1060 200 1200 220 V420 H0 Z" fill={night ? "#4b4a5e" : "#a7bccb"} opacity="0.7" />
        <path d="M0 300 Q260 250 520 290 Q800 240 1200 290 V420 H0 Z" fill={ground} />
        <path d="M0 300 Q260 250 520 290 Q800 240 1200 290 V420 H0 Z" fill="url(#hatch-light)" />
        <path d="M0 420 Q200 340 420 370 Q600 390 700 420 Z" fill={night ? "#3e4a37" : "#6e8b5a"} opacity="0.85" />
      </g>
      <g transform="translate(620 60) scale(1.75)">
        <PlaceArt id={id} />
      </g>
      <g filter="url(#wobble)">
        <Pine x={60} y={380} h={130} fill={night ? "#26302a" : "#34503f"} />
        <Pine x={1160} y={400} h={150} fill={night ? "#202a24" : "#2f4b3a"} />
      </g>
    </svg>
  );
}
