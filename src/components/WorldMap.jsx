import { useEffect, useMemo, useRef } from "react";
import { LOCATIONS, LOCATION_BY_ID, ENCOUNTERS, ASIDES } from "../../shared/content.js";
import { suggestNextPlace, pick } from "../../shared/discovery.js";
import { PlaceArt, Vignette, Tree, Pine } from "../art/Places.jsx";
import T37 from "../art/T37.jsx";
import { T37Says } from "./Bits.jsx";
import { go, useMedia, useStore } from "../store.jsx";

const INK = "#2b2320";
const W = 2600;
const H = 1200;

const POS = {
  start: [110, 640],
  maze: [360, 290], woods: [660, 700], expedition: [330, 1000],
  swamp: [980, 290], circus: [1200, 640], wonderland: [1000, 1010],
  mountain: [1560, 260], valley: [1720, 720], frontier: [1560, 1030],
  watchtower: [2140, 280], clearing: [2120, 660], uncharted: [2200, 1010], campfire: [2440, 700],
};

const SEGMENTS = [
  ["start", "woods", 1], ["woods", "circus", 1], ["circus", "valley", 1], ["valley", "clearing", 1], ["clearing", "campfire", 1],
  ["woods", "maze"], ["woods", "expedition"], ["circus", "swamp"], ["circus", "wonderland"], ["valley", "mountain"], ["valley", "frontier"],
  ["clearing", "watchtower"], ["clearing", "uncharted"], ["maze", "swamp"], ["swamp", "mountain"], ["mountain", "watchtower"],
  ["expedition", "wonderland"], ["wonderland", "frontier"], ["frontier", "uncharted"],
];

const anchor = (id) => {
  const [x, y] = POS[id];
  return id === "start" ? [x, y + 60] : [x, y + 82];
};

function segPath(a, b, i) {
  const [x1, y1] = anchor(a);
  const [x2, y2] = anchor(b);
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const bend = (i % 2 ? 1 : -1) * 0.18;
  return `M${x1} ${y1} Q${mx - dy * bend} ${my + dx * bend} ${x2} ${y2}`;
}

const SPECIAL = {
  clearing: { name: "The Clearing", note: "where thoughts are gathered", route: "clearing" },
  campfire: { name: "The Community Campfire", note: "where questions find company", route: "campfire" },
};

function placeLabel(id) {
  return LOCATION_BY_ID[id]?.name || SPECIAL[id]?.name;
}

function useMapAside() {
  const { state } = useStore();
  return useMemo(() => {
    if (!state.visited.length && !state.notebook.length) return "Wander wherever you like. There’s no right order, and no need to see everything.";
    const s = suggestNextPlace(state.notebook, state.visited);
    if (s && state.notebook.length >= 2) return `If I were you, I might wander towards ${s.location.name}. Only a hunch.`;
    return pick(ASIDES, String(state.visited.length));
  }, [state.notebook, state.visited]);
}

function Panorama() {
  const { state } = useStore();
  const scroller = useRef(null);
  const drag = useRef(null);
  const suggestion = useMemo(() => (state.notebook.length >= 2 ? suggestNextPlace(state.notebook, state.visited) : null), [state.notebook, state.visited]);
  const here = state.visited[state.visited.length - 1] || "start";
  const [tx, ty] = anchor(here);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const svgW = el.scrollWidth;
    const target = (POS[here][0] / W) * svgW - el.clientWidth / 2;
    el.scrollLeft = Math.max(0, target);
  }, [here]);

  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.target.closest("[role=button]")) return;
    drag.current = { x: e.clientX, left: scroller.current.scrollLeft };
  };
  const onPointerMove = (e) => {
    if (!drag.current) return;
    scroller.current.scrollLeft = drag.current.left - (e.clientX - drag.current.x);
  };
  const end = () => (drag.current = null);

  const open = (id) => go(SPECIAL[id] ? SPECIAL[id].route : `place/${id}`);
  const onKey = (id) => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open(id);
    }
  };

  return (
    <div className="panorama" ref={scroller} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={end} onPointerLeave={end}>
      <svg viewBox={`0 0 ${W} ${H}`} className="panorama__svg" role="group" aria-label="Map of the product management world">
        <rect width={W} height={H} fill="#efe3c8" />
        <g filter="url(#wobble-soft)" aria-hidden="true">
          <path d={`M0 160 Q400 80 800 150 Q1300 60 1800 140 Q2200 80 ${W} 140 V${H} H0 Z`} fill="#e4dcc0" />
          <path d={`M0 470 Q500 380 1000 460 Q1500 380 2000 470 Q2300 420 ${W} 460 V${H} H0 Z`} fill="#d9d6b0" />
          <path d={`M0 820 Q520 740 1060 830 Q1560 760 2060 840 Q2340 800 ${W} 830 V${H} H0 Z`} fill="#cdd2a4" />
          <path d={`M0 820 Q520 740 1060 830 Q1560 760 2060 840 Q2340 800 ${W} 830 V${H} H0 Z`} fill="url(#hatch-light)" />
          {/* river */}
          <path d="M1380 0 C1300 220 1460 360 1360 520 C1280 650 1420 800 1340 1000 C1300 1100 1360 1160 1340 1200" fill="none" stroke={INK} strokeWidth="34" />
          <path d="M1380 0 C1300 220 1460 360 1360 520 C1280 650 1420 800 1340 1000 C1300 1100 1360 1160 1340 1200" fill="none" stroke="#a7bccb" strokeWidth="29" />
          <path d="M1370 100 q-10 20 0 40 M1350 600 q10 20 0 40 M1330 960 q-10 20 0 40" fill="none" stroke="#e8f0f2" strokeWidth="3" strokeLinecap="round" className="ripple" />
        </g>
        {/* trails */}
        <g aria-hidden="true">
          {SEGMENTS.map(([a, b, main], i) => (
            <g key={`${a}-${b}`}>
              <path d={segPath(a, b, i)} fill="none" stroke={INK} strokeWidth={main ? 30 : 20} strokeLinecap="round" opacity="0.9" />
              <path d={segPath(a, b, i)} fill="none" stroke="#e2cf9f" strokeWidth={main ? 25 : 15} strokeLinecap="round" />
              <path d={segPath(a, b, i)} fill="none" stroke="#b49a6a" strokeWidth="2" strokeDasharray="4 12" />
            </g>
          ))}
        </g>
        {/* scattered scenery */}
        <g filter="url(#wobble)" aria-hidden="true">
          {[[140, 180, 40], [520, 120, 30], [800, 480, 34], [1080, 470, 28], [1900, 480, 36], [2400, 300, 44], [2520, 1050, 40], [760, 1120, 36], [1220, 900, 30], [1880, 980, 32], [40, 1080, 46], [2000, 1140, 30]].map(([x, y, r], i) => (
            i % 3 ? <Tree key={i} x={x} y={y} r={r} fill={i % 2 ? "#4f6f4a" : "#6e8b5a"} /> : <Pine key={i} x={x} y={y + 40} h={r * 2.6} fill="#34503f" />
          ))}
          <text x="1450" y="400" fontFamily="Caveat, cursive" fontSize="30" fill="#5e7a86" transform="rotate(-70 1450 400)">the River of Context</text>
        </g>
        {/* trail head */}
        <g aria-hidden="true">
          <text x={POS.start[0] - 10} y={POS.start[1] + 130} textAnchor="middle" fontFamily="Caveat, cursive" fontSize="28" fill={INK}>you are here</text>
          <text x={POS.start[0] - 10} y={POS.start[1] + 158} textAnchor="middle" fontFamily="Caveat, cursive" fontSize="22" fill="#7a6a58">(roughly)</text>
        </g>
        {/* places */}
        {[...LOCATIONS.map((l) => l.id), "clearing", "campfire"].map((id) => {
          const [cx, cy] = POS[id];
          const visited = state.visited.includes(id);
          const count = ENCOUNTERS.filter((e) => e.location === id).length;
          const engaged = ENCOUNTERS.filter((e) => e.location === id && state.reactions[e.id]).length;
          const suggested = suggestion?.location.id === id;
          const name = placeLabel(id);
          return (
            <g
              key={id}
              className={`place ${visited ? "place--visited" : ""}`}
              role="button"
              tabIndex={0}
              aria-label={`${name}${visited ? ", visited" : ""}${suggested ? ", T37 suggests a look" : ""}`}
              onClick={() => open(id)}
              onKeyDown={onKey(id)}
            >
              <rect x={cx - 160} y={cy - 120} width="320" height="300" fill="transparent" />
              <g className="place__art" style={{ transformOrigin: `${cx}px ${cy + 80}px` }}>
                <g transform={`translate(${cx - 150} ${cy - 110})`}>
                  <PlaceArt id={id} />
                </g>
              </g>
              <g transform={`translate(${cx} ${cy + 128}) rotate(${(cx % 5) - 2})`}>
                <rect x={-name.length * 7.4 - 16} y="-26" width={name.length * 14.8 + 32} height="40" fill="#fbf4e4" stroke={INK} strokeWidth="2" className="place__label" />
                <text textAnchor="middle" y="2" fontFamily="Fraunces Variable, serif" fontWeight="600" fontSize="24" fill={INK}>{name}</text>
              </g>
              {SPECIAL[id] && (
                <text x={cx} y={cy + 172} textAnchor="middle" fontFamily="Caveat, cursive" fontSize="24" fill="#7a5638">{SPECIAL[id].note}</text>
              )}
              {!SPECIAL[id] && visited && (
                <text x={cx} y={cy + 172} textAnchor="middle" fontFamily="Caveat, cursive" fontSize="24" fill="#8c3b2b">
                  {engaged ? `${engaged} of ${count} explored` : "been here"}
                </text>
              )}
              {suggested && (
                <g className="pulse-soft" aria-hidden="true">
                  <ellipse cx={cx} cy={cy} rx="178" ry="150" fill="none" stroke="#b9583a" strokeWidth="3" strokeDasharray="10 10" />
                  <text x={cx + 120} y={cy - 130} fontFamily="Caveat, cursive" fontSize="26" fill="#b9583a" transform={`rotate(-6 ${cx + 120} ${cy - 130})`}>T37 suggests a look</text>
                </g>
              )}
            </g>
          );
        })}
        {/* T37 walking the map */}
        <g className="map-tiger" style={{ transform: `translate(${tx - 120}px, ${ty - 150}px)` }} aria-hidden="true">
          <foreignObject width="90" height="150">
            <T37 pose="walk" className="map-tiger__svg" />
          </foreignObject>
        </g>
      </svg>
    </div>
  );
}

const MOBILE_ROUTE = [
  { main: "woods", branches: ["maze", "expedition"] },
  { main: "circus", branches: ["swamp", "wonderland"] },
  { main: "valley", branches: ["mountain", "frontier"] },
  { main: "clearing", branches: ["watchtower", "uncharted"] },
  { main: "campfire", branches: [] },
];

function MobileStop({ id, small }) {
  const { state } = useStore();
  const loc = LOCATION_BY_ID[id];
  const visited = state.visited.includes(id);
  const target = SPECIAL[id] ? SPECIAL[id].route : `place/${id}`;
  return (
    <button className={`stop ${small ? "stop--small" : ""}`} onClick={() => go(target)}>
      <Vignette id={id} className="stop__art" />
      <span className="stop__name">{placeLabel(id)}</span>
      <span className="stop__note handwritten">{SPECIAL[id]?.note || (visited ? "been here" : loc?.blurb.split(".")[0])}</span>
    </button>
  );
}

function Journey() {
  return (
    <div className="journey">
      <div className="journey__start">
        <T37 pose="walk" className="journey__tiger" />
        <p className="handwritten">The trail starts here. Branch off wherever you like.</p>
      </div>
      {MOBILE_ROUTE.map(({ main, branches }) => (
        <div className="journey__leg" key={main}>
          <svg className="journey__path" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M50 0 C 30 20 70 40 50 60" fill="none" stroke="#b49a6a" strokeWidth="3" strokeDasharray="3 6" vectorEffect="non-scaling-stroke" />
          </svg>
          <MobileStop id={main} />
          {branches.length > 0 && (
            <>
              <svg className="journey__fork" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
                <path d="M50 0 C 50 20 20 20 22 40 M50 0 C 50 20 80 20 78 40" fill="none" stroke="#b49a6a" strokeWidth="3" strokeDasharray="3 6" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="journey__branches">
                {branches.map((b) => <MobileStop key={b} id={b} small />)}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default function WorldMap() {
  const wide = useMedia("(min-width: 900px)");
  const { state } = useStore();
  const aside = useMapAside();
  return (
    <main className="map-page" id="main">
      <h1 className="sr-only">The world of product management</h1>
      <div className="map-page__aside">
        <T37Says expression="curious">{aside}</T37Says>
      </div>
      {wide ? <Panorama /> : <Journey />}
      {wide && !state.visited.length && <p className="map-page__hint small">Drag or scroll sideways to look around. Choose any place to walk there.</p>}
    </main>
  );
}
