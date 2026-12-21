import { useState } from "react";
import { LOCATION_BY_ID } from "../../shared/content.js";
import { Sheet } from "./Bits.jsx";
import { go, useStore } from "../store.jsx";

export function EntryText({ entry }) {
  const where = entry.location ? LOCATION_BY_ID[entry.location]?.short : null;
  const kindLabel = entry.kind === "encounter" ? where : entry.kind === "conversation" ? "Said to T37" : entry.kind === "question" ? "A question to revisit" : entry.origin === "arrived" ? "What I arrived with" : "My own thought";
  return (
    <>
      <span className="entry__where">{kindLabel}</span>
      <span className="entry__text">{entry.text}</span>
      {entry.reaction && <span className="entry__reaction">— {entry.reaction}</span>}
      {entry.note && <span className="entry__note handwritten">{entry.note}</span>}
    </>
  );
}

function Entry({ entry, index }) {
  const { dispatch } = useStore();
  const [editing, setEditing] = useState(false);
  const [note, setNote] = useState(entry.note || "");
  return (
    <li className="entry" style={{ "--tilt": `${((index * 37) % 5) - 2}deg` }}>
      <EntryText entry={entry} />
      {editing ? (
        <div className="entry__edit">
          <label className="sr-only" htmlFor={`note-${entry.id}`}>Your note</label>
          <textarea id={`note-${entry.id}`} rows={2} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} autoFocus />
          <div className="row">
            <button className="btn btn--small" onClick={() => { dispatch({ type: "annotate", id: entry.id, note: note.trim() }); setEditing(false); }}>Keep note</button>
            <button className="link small" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="entry__actions">
          <button className="link small" onClick={() => setEditing(true)}>{entry.note ? "Edit my note" : "Annotate"}</button>
          <button className="link small" onClick={() => dispatch({ type: "remove", id: entry.id })}>Remove</button>
        </div>
      )}
    </li>
  );
}

export default function Notebook({ onClose }) {
  const { state, dispatch } = useStore();
  const [thought, setThought] = useState("");
  const entries = [...state.notebook].reverse();
  const add = () => {
    if (!thought.trim()) return;
    dispatch({ type: "note", text: thought, kind: "personal" });
    setThought("");
  };
  return (
    <Sheet label="Your field notebook" onClose={onClose} wide className="notebook-sheet">
      <div className="notebook">
        <div className="notebook__page notebook__page--left">
          <h2 className="notebook__title">Field notebook</h2>
          <p className="handwritten notebook__sub">Things that caught my attention on the safari.</p>
          <label className="field">
            <span className="field__label">Jot down a thought of your own</span>
            <textarea rows={3} maxLength={1200} value={thought} onChange={(e) => setThought(e.target.value)} placeholder="A question, a disagreement, something from last week…" />
          </label>
          <button className="btn btn--small" disabled={!thought.trim()} onClick={add}>Write it in</button>
          <div className="notebook__footer">
            <p className="small muted">{state.notebook.length ? `${state.notebook.length} ${state.notebook.length === 1 ? "page" : "pages"} so far. Nothing here leaves this device unless you choose to contribute a topic.` : "Nothing yet. Save anything that resonates as you wander."}</p>
            {state.notebook.length > 0 && (
              <button className="btn btn--primary" onClick={() => { onClose(); go("clearing"); }}>Take it to the clearing</button>
            )}
            {state.cards.length > 0 && (
              <button className="link" onClick={() => { onClose(); go("campfire"); }}>My discovery cards ({state.cards.length})</button>
            )}
          </div>
        </div>
        <div className="notebook__page notebook__page--right">
          {entries.length ? (
            <ul className="entries">
              {entries.map((e, i) => <Entry key={e.id} entry={e} index={i} />)}
            </ul>
          ) : (
            <div className="notebook__empty">
              <svg viewBox="0 0 200 120" aria-hidden="true" className="notebook__doodle">
                <path d="M20 100 q40 -70 80 -30 t80 -40" fill="none" stroke="#9a8a74" strokeWidth="1.8" strokeDasharray="4 6" />
                <path d="M170 24 l8 8 M178 24 l-8 8" stroke="#b9583a" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              <p className="handwritten">Blank pages. The best kind, at the start of a trip.</p>
            </div>
          )}
        </div>
      </div>
    </Sheet>
  );
}
