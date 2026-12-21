import { useEffect, useMemo } from "react";
import { ENCOUNTERS, LOCATION_BY_ID, LOCATIONS } from "../../shared/content.js";
import { suggestNextPlace } from "../../shared/discovery.js";
import { PlaceBackdrop } from "../art/Landscape.jsx";
import { EncounterMarker, Signpost } from "../art/Props.jsx";
import T37 from "../art/T37.jsx";
import { Bubble } from "./Bits.jsx";
import Encounter from "./Encounter.jsx";
import { go, useStore } from "../store.jsx";

const ARRIVAL_POSE = {
  maze: "read", swamp: "examine", mountain: "binoculars", woods: "listen", watchtower: "binoculars", circus: "laugh",
  valley: "examine", wonderland: "discover", expedition: "sketch", frontier: "walk", uncharted: "sit",
};

const NEIGHBOURS = {
  maze: ["swamp", "woods", "expedition"], woods: ["maze", "expedition", "circus"], expedition: ["woods", "wonderland", "maze"],
  swamp: ["maze", "mountain", "circus"], circus: ["swamp", "wonderland", "valley"], wonderland: ["expedition", "circus", "frontier"],
  mountain: ["swamp", "valley", "watchtower"], valley: ["mountain", "frontier", "circus"], frontier: ["valley", "wonderland", "uncharted"],
  watchtower: ["mountain", "uncharted", "valley"], uncharted: ["watchtower", "frontier", "woods"],
};

export function teaserFor(enc) {
  if (enc.teaser) return enc.teaser;
  const words = (enc.text || "").split(" ");
  const start = words.slice(0, 6).join(" ") + (words.length > 6 ? "…" : "");
  if (enc.type === "thought") return start;
  if (enc.type === "noticed") return `Scribbled in T37’s notebook: “${start}”`;
  if (enc.type === "open") return "A blank signpost, waiting for something";
  return `A poster: “${start}”`;
}

export default function Location({ id, encounterId }) {
  const { state, dispatch } = useStore();
  const loc = LOCATION_BY_ID[id];
  const encounters = useMemo(() => ENCOUNTERS.filter((e) => e.location === id), [id]);
  const suggestion = useMemo(() => (state.notebook.length >= 2 ? suggestNextPlace(state.notebook, state.visited, id) : null), [state.notebook, state.visited, id]);

  useEffect(() => {
    if (loc) dispatch({ type: "visit", id });
  }, [id, loc, dispatch]);
  useEffect(() => {
    if (!encounterId) window.scrollTo({ top: 0 });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!loc) {
    return (
      <main className="page" id="main">
        <p>This part of the map doesn’t exist. Yet.</p>
        <button className="btn" onClick={() => go("map")}>Back to the map</button>
      </main>
    );
  }

  const current = encounterId && encounters.find((e) => e.id === encounterId);
  const idx = current ? encounters.indexOf(current) : -1;
  const next = idx >= 0 ? encounters.slice(idx + 1).find((e) => !state.reactions[e.id]) || encounters.find((e, i) => i !== idx && !state.reactions[e.id]) : null;
  const neighbours = (NEIGHBOURS[id] || []).map((n) => LOCATION_BY_ID[n]);
  const suggested = suggestion && !neighbours.some((n) => n.id === suggestion.location.id) ? suggestion.location : null;

  return (
    <main className="location" id="main">
      <header className="location__hero">
        <PlaceBackdrop id={id} className="backdrop" />
        <div className="location__tiger enter-left">
          <T37 pose={ARRIVAL_POSE[id] || "welcome"} className="tiger-lg" />
        </div>
        <div className="location__title">
          <p className="kicker">You have wandered into</p>
          <h1>{loc.name}</h1>
          <p className="location__blurb">{loc.blurb}</p>
        </div>
        <Bubble className="location__bubble" live>
          <p>{loc.arrival}</p>
        </Bubble>
      </header>

      <section className="trail" aria-label={`Things to find in ${loc.name}`}>
        <svg className="trail__line" viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d="M50 0 C 10 120, 90 230, 50 340 S 10 560, 50 680 S 90 880, 50 1000" fill="none" stroke="#b49a6a" strokeWidth="2.5" strokeDasharray="3 7" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol className="trail__stops">
          {encounters.map((enc, i) => {
            const reacted = state.reactions[enc.id];
            const saved = state.notebook.some((e) => e.encounterId === enc.id);
            return (
              <li key={enc.id} className={`trail__stop trail__stop--${i % 2 ? "right" : "left"}`}>
                <button className="stop-btn" onClick={() => go(`place/${id}/${enc.id}`)} aria-label={`${teaserFor(enc)}${saved ? " (in your notebook)" : ""}`}>
                  <EncounterMarker type={enc.type} className="stop-btn__art" />
                  <span className="stop-btn__text">
                    <span className="handwritten stop-btn__teaser">{teaserFor(enc)}</span>
                    {saved ? <span className="stop-btn__state">in your notebook</span> : reacted ? <span className="stop-btn__state muted">seen</span> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="onwards">
        <Signpost className="onwards__sign" lines={2} />
        <div>
          <h2 className="h-small">Paths from here</h2>
          <ul className="onwards__list">
            {neighbours.map((n) => (
              <li key={n.id}>
                <button className="link-arrow" onClick={() => go(`place/${n.id}`)}>
                  {n.name}
                  {state.visited.includes(n.id) && <span className="muted small"> · been there</span>}
                </button>
              </li>
            ))}
            {suggested && (
              <li>
                <button className="link-arrow" onClick={() => go(`place/${suggested.id}`)}>
                  {suggested.name}
                </button>
                <span className="handwritten small-hand"> T37 has a hunch about this one</span>
              </li>
            )}
            <li><button className="link-arrow" onClick={() => go("map")}>Back to the map</button></li>
            {state.notebook.length > 0 && <li><button className="link-arrow" onClick={() => go("clearing")}>Sit down in the clearing with your notebook</button></li>}
          </ul>
        </div>
      </section>

      {current && (
        <Encounter
          key={current.id}
          encounter={current}
          onClose={() => go(`place/${id}`)}
          onNext={next ? () => go(`place/${id}/${next.id}`, { replace: true }) : null}
        />
      )}
    </main>
  );
}

export { LOCATIONS };
