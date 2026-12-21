import { useState } from "react";
import { REACTIONS, CAST, LOCATION_BY_ID } from "../../shared/content.js";
import { replyForReaction } from "../../shared/discovery.js";
import Critter from "../art/Critter.jsx";
import { PanelProp } from "../art/Props.jsx";
import { Sheet, T37Says, Bubble } from "./Bits.jsx";
import { useStore } from "../store.jsx";
import { askT37 } from "../api.js";

const WALLS = ["#efe4cb", "#e4ead3", "#ece4f2", "#f3e2cf"];

function ScenePanel({ panel, index }) {
  const n = panel.cast.length;
  const width = n > 2 ? 62 : 84;
  return (
    <figure className="panel">
      <svg viewBox="0 0 300 210" className="panel__art" role="img" aria-label={panel.caption}>
        <rect width="300" height="210" fill={WALLS[index % WALLS.length]} />
        <path d="M0 176 H300 V210 H0 Z" fill="#c9b48a" />
        <path d="M0 176 H300" stroke="#2b2320" strokeWidth="2" />
        <g filter="url(#wobble)"><PanelProp kind={panel.prop} /></g>
        {panel.cast.map((c, i) => (
          <Critter key={i} who={c.who} mood={c.mood} x={8 + i * (n > 2 ? 46 : 70)} y={n > 2 ? 64 : 44} width={width} height={width * 1.83} flip={i % 2 === 1 && n === 2} />
        ))}
        <rect x="1" y="1" width="298" height="208" fill="none" stroke="#2b2320" strokeWidth="3" />
      </svg>
      <figcaption className="panel__caption">{panel.caption}</figcaption>
    </figure>
  );
}

function SceneBody({ enc }) {
  return (
    <div className="scene-strip">
      {enc.panels.map((p, i) => <ScenePanel key={i} panel={p} index={i} />)}
    </div>
  );
}

function StatementBody({ enc }) {
  return (
    <div className="poster">
      <p className="poster__text">{enc.text}</p>
    </div>
  );
}

function DilemmaBody({ enc }) {
  const a = CAST[enc.a.who];
  const b = CAST[enc.b.who];
  return (
    <div className="dilemma">
      <p className="kicker dilemma__tension">{enc.tension}</p>
      <div className="dilemma__stage">
        <div className="dilemma__side">
          <Bubble from="bottom" tone="cast"><p>“{enc.a.line}”</p></Bubble>
          <Critter who={enc.a.who} mood="proud" className="dilemma__critter" label={a.name} gesture="raise" />
          <p className="small muted">{a.name}, {a.role.toLowerCase()}</p>
        </div>
        <div className="dilemma__side">
          <Bubble from="bottom" tone="cast"><p>“{enc.b.line}”</p></Bubble>
          <Critter who={enc.b.who} mood="puzzled" className="dilemma__critter" label={b.name} flip />
          <p className="small muted">{b.name}, {b.role.toLowerCase()}</p>
        </div>
      </div>
    </div>
  );
}

function ThoughtBody({ enc }) {
  return (
    <div className="thought">
      <p className="kicker">A small thought experiment</p>
      <p className="thought__text">{enc.text}</p>
      <p className="small muted">No need to answer. Just try it on for a moment.</p>
    </div>
  );
}

function NoticedBody({ enc }) {
  return (
    <div className="notepage">
      <p className="notepage__from">From T37’s field notebook</p>
      <p className="notepage__text handwritten">{enc.text}</p>
      <svg viewBox="0 0 120 60" className="notepage__doodle" aria-hidden="true">
        <path d="M10 50 q20 -40 40 -10 t40 -20 t20 10" fill="none" stroke="#2b2320" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="96" cy="22" r="6" fill="none" stroke="#b9583a" strokeWidth="1.6" />
      </svg>
    </div>
  );
}

function OpenBody({ enc, onDone }) {
  const { state, dispatch } = useStore();
  const [text, setText] = useState("");
  const [reply, setReply] = useState(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    if (!text.trim()) return;
    dispatch({ type: "note", text, kind: "personal", location: enc.location });
    setBusy(true);
    const r = await askT37(text, state.notebook);
    setReply(r.reply);
    setBusy(false);
  };
  return (
    <div className="open-enc">
      <p className="poster__text poster__text--small">{enc.text}</p>
      {!reply ? (
        <>
          <label className="field">
            <span className="field__label">What’s missing from the map? Anything at all.</span>
            <textarea rows={4} maxLength={1200} value={text} onChange={(e) => setText(e.target.value)} placeholder="Something about product management I keep thinking about…" />
          </label>
          <div className="row">
            <button className="btn btn--primary" disabled={!text.trim() || busy} onClick={save}>{busy ? "T37 is reading…" : "Add it to the map"}</button>
            <button className="link" onClick={onDone}>Perhaps later</button>
          </div>
        </>
      ) : (
        <>
          <blockquote className="handwritten quote">{text}</blockquote>
          <T37Says>{reply} It’s in your notebook.</T37Says>
        </>
      )}
    </div>
  );
}

export default function Encounter({ encounter: enc, onClose, onNext }) {
  const { state, dispatch } = useStore();
  const options = REACTIONS[enc.type] || [];
  const previous = state.reactions[enc.id];
  const savedEntry = state.notebook.find((e) => e.encounterId === enc.id);
  const [chosen, setChosen] = useState(null);
  const [note, setNote] = useState("");
  const [reply, setReply] = useState(null);

  const label = (r) => (enc.type === "dilemma" ? r.label.replace("{a}", CAST[enc.a.who].name.split(" ")[0]).replace("{b}", CAST[enc.b.who].name.split(" ")[0]) : r.label);

  const choose = (r) => {
    if (r.id === "skip") {
      dispatch({ type: "react", encounterId: enc.id, reactionId: "skip" });
      if (onNext) onNext();
      else onClose();
      return;
    }
    setChosen(r);
    setReply(null);
    if (!r.invite) {
      dispatch({ type: "react", encounterId: enc.id, reactionId: r.id });
      setReply(replyForReaction(r.id, enc.id));
    }
  };
  const keep = (withNote) => {
    dispatch({ type: "react", encounterId: enc.id, reactionId: chosen.id, note: withNote ? note.trim() : "" });
    setReply(replyForReaction(chosen.id, enc.id));
  };

  const Body = { scene: SceneBody, statement: StatementBody, dilemma: DilemmaBody, thought: ThoughtBody, noticed: NoticedBody }[enc.type];
  const place = LOCATION_BY_ID[enc.location];

  return (
    <Sheet label={`Encounter in ${place.name}`} onClose={onClose} wide={enc.type === "scene" || enc.type === "dilemma"} className={`encounter encounter--${enc.type}`}>
      <p className="kicker">{place.name}</p>
      {enc.type === "open" ? (
        <OpenBody enc={enc} onDone={onClose} />
      ) : (
        <>
          <Body enc={enc} />
          {enc.t37 && <T37Says expression={enc.type === "scene" ? "thoughtful" : "curious"} live={false}>{enc.t37}</T37Says>}

          <div className="reactions" role="group" aria-label="How does this land with you?">
            {!chosen && previous && previous !== "skip" && savedEntry && (
              <p className="small muted">
                Already in your notebook: <em>{savedEntry.reaction}</em>
                {savedEntry.note && <> · “{savedEntry.note}”</>}. You can react differently if it’s changed.
              </p>
            )}
            {!reply && (
              <div className="reactions__options">
                {options.map((r) => (
                  <button key={r.id} className={`react ${r.id === "skip" ? "react--quiet" : ""} ${chosen?.id === r.id ? "react--chosen" : ""}`} aria-pressed={chosen?.id === r.id} onClick={() => choose(r)}>
                    {label(r)}
                  </button>
                ))}
              </div>
            )}
            {chosen?.invite && !reply && (
              <div className="perspective fade-in">
                <label className="field">
                  <span className="field__label">{chosen.invite}</span>
                  <textarea rows={3} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} autoFocus />
                </label>
                <div className="row">
                  <button className="btn btn--primary" disabled={!note.trim()} onClick={() => keep(true)}>Add my perspective</button>
                  <button className="link" onClick={() => keep(false)}>Save it without a note</button>
                </div>
              </div>
            )}
            {reply && (
              <div className="after fade-in">
                <T37Says expression={chosen?.id === "disagree" || chosen?.id === "different" ? "curious" : "smile"}>{reply}</T37Says>
                <p className="small muted">Saved in your notebook{note.trim() && chosen?.invite ? ", with your words" : ""}.</p>
                <div className="row">
                  {onNext && <button className="btn btn--primary" onClick={onNext}>Next along the trail</button>}
                  <button className={onNext ? "link" : "btn btn--primary"} onClick={onClose}>Back to {place.short}</button>
                  <button className="link" onClick={() => { setChosen(null); setReply(null); setNote(""); }}>Change my reaction</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </Sheet>
  );
}
