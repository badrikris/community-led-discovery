import { useEffect, useState } from "react";
import Defs from "./art/Defs.jsx";
import { NotebookObject } from "./art/Props.jsx";
import { Opening, Arrive } from "./components/Opening.jsx";
import WorldMap from "./components/WorldMap.jsx";
import Location from "./components/Location.jsx";
import Notebook from "./components/Notebook.jsx";
import Talk from "./components/Talk.jsx";
import Observation from "./components/Observation.jsx";
import Clearing from "./components/Clearing.jsx";
import CardEditor from "./components/Card.jsx";
import Campfire, { Farewell } from "./components/Campfire.jsx";
import { go, useRoute, useStore } from "./store.jsx";

function TopBar({ onNotebook, onTalk }) {
  return (
    <header className="topbar">
      <button className="topbar__mark" onClick={() => go("")} aria-label="Product Safari, back to the start">
        Product <em>Safari</em>
      </button>
      <nav className="topbar__nav" aria-label="Wander">
        <button className="link" onClick={() => go("map")}>Map</button>
        <button className="link" onClick={onTalk}>Speak to T37</button>
        <button className="link" onClick={() => go("clearing")}>The clearing</button>
        <button className="link" onClick={() => go("campfire")}>Campfire</button>
      </nav>
    </header>
  );
}

export default function App() {
  const route = useRoute();
  const { state } = useStore();
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [talkOpen, setTalkOpen] = useState(false);
  const [bump, setBump] = useState(false);
  const count = state.notebook.length;

  useEffect(() => {
    if (!count) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 700);
    return () => clearTimeout(t);
  }, [count]);

  useEffect(() => {
    const titles = { "": "Product Safari", map: "The map · Product Safari", clearing: "The clearing · Product Safari", campfire: "The campfire · Product Safari", farewell: "See you at the meetup · Product Safari", arrive: "Something in mind · Product Safari", card: "Discovery card · Product Safari", place: "Product Safari" };
    document.title = titles[route.name] || "Product Safari";
    if (route.name !== "place") window.scrollTo({ top: 0 });
  }, [route.name]);

  let page;
  switch (route.name) {
    case "":
      page = <Opening />;
      break;
    case "arrive":
      page = <Arrive />;
      break;
    case "map":
      page = <WorldMap />;
      break;
    case "place":
      page = <Location id={route.params[0]} encounterId={route.params[1]} />;
      break;
    case "clearing":
      page = <Clearing />;
      break;
    case "card":
      page = <CardEditor key={route.params[0]} id={route.params[0]} />;
      break;
    case "campfire":
      page = <Campfire />;
      break;
    case "farewell":
      page = <Farewell />;
      break;
    default:
      page = <WorldMap />;
  }

  const inWorld = route.name !== "";
  const overlayOpen = notebookOpen || talkOpen || (route.name === "place" && route.params[1]);

  return (
    <div className={`app app--${route.name || "opening"}`}>
      <Defs />
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById("main")?.focus(); }}>Skip to content</a>
      {inWorld && <TopBar onNotebook={() => setNotebookOpen(true)} onTalk={() => setTalkOpen(true)} />}
      <div key={`${route.name}/${route.params[0] || ""}`} className="page-turn">{page}</div>
      {inWorld && !overlayOpen && (
        <button className={`notebook-btn ${bump ? "notebook-btn--bump" : ""}`} onClick={() => setNotebookOpen(true)} aria-label={`Open your field notebook (${count} ${count === 1 ? "page" : "pages"})`}>
          <NotebookObject count={count} className="notebook-btn__art" />
          <span className="notebook-btn__label handwritten">{count ? `${count} ${count === 1 ? "page" : "pages"}` : "my notebook"}</span>
        </button>
      )}
      {inWorld && <Observation suppressed={overlayOpen || ["clearing", "card", "campfire", "farewell"].includes(route.name)} />}
      {notebookOpen && <Notebook onClose={() => setNotebookOpen(false)} />}
      {talkOpen && <Talk onClose={() => setTalkOpen(false)} />}
    </div>
  );
}
