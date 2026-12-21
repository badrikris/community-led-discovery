import { useState } from "react";
import T37 from "../art/T37.jsx";
import { OpeningLandscape } from "../art/Landscape.jsx";
import { Bubble, Lines } from "./Bits.jsx";
import { go, useStore } from "../store.jsx";
import { askT37 } from "../api.js";
import { PlaceBackdrop } from "../art/Landscape.jsx";

export function Opening() {
  const { state, dispatch } = useStore();
  const returning = state.started && (state.notebook.length > 0 || state.visited.length > 0);
  const begin = () => {
    dispatch({ type: "start" });
    go("map");
  };
  return (
    <main className="opening" id="main">
      <OpeningLandscape className="opening__land" />
      <div className="opening__t37 enter-left">
        <T37 pose="welcome" className="opening__tiger" />
      </div>
      <section className="opening__text">
        <p className="kicker">TNQTech Product Meetup · 9 January 2027</p>
        <h1 className="wordmark">
          Product <em>Safari</em>
        </h1>
        <p className="tagline">Serious thinking. Playful exploration.</p>
        <Bubble from="left" className="opening__bubble">
          {returning ? (
            <p>Back again. The trail’s where we left it, and so is your notebook.</p>
          ) : (
            <Lines
              lines={[
                "I’ve been wandering through the world of product management. It’s a fascinating place. Occasionally ridiculous, but fascinating.",
                "Come along. Let’s see if we find something worth talking about.",
              ]}
              delay={2200}
            />
          )}
        </Bubble>
        <div className="opening__actions">
          <button className="btn btn--primary" onClick={begin}>
            {returning ? "Carry on exploring" : "Let’s explore"}
          </button>
          <button className="btn btn--quiet" onClick={() => { dispatch({ type: "start" }); go("arrive"); }}>
            I already have something in mind
          </button>
        </div>
        {returning && (
          <button className="link small" onClick={() => { if (window.confirm("Start afresh? Your notebook and any unsent cards on this device will be cleared.")) dispatch({ type: "reset" }); }}>
            Start afresh with an empty notebook
          </button>
        )}
      </section>
      <p className="opening__note small">Your notebook stays on this device. Nothing is shared unless you choose to contribute a topic at the end.</p>
    </main>
  );
}

export function Arrive() {
  const { state, dispatch } = useStore();
  const [text, setText] = useState(state.intro || "");
  const [reply, setReply] = useState(null);
  const [busy, setBusy] = useState(false);

  const keep = async () => {
    if (!text.trim()) return;
    dispatch({ type: "intro", text });
    setBusy(true);
    const r = await askT37(text, state.notebook);
    setReply(r.reply);
    setBusy(false);
  };

  return (
    <main className="scene-page" id="main">
      <div className="scene-page__backdrop">
        <PlaceBackdrop id="clearing" className="backdrop" />
      </div>
      <div className="arrive">
        <div className="arrive__tiger">
          <T37 pose={reply ? "listen" : "sit"} className="tiger-md" />
        </div>
        <div className="arrive__talk paper">
          <Bubble>
            <p>Ah, you’ve brought something with you. Good. Tell me about it, in whatever shape it arrives.</p>
            <p className="muted">A question, a frustration, a half-formed hunch. A sentence is plenty.</p>
          </Bubble>
          {!reply ? (
            <>
              <label className="field">
                <span className="field__label">What’s on your mind?</span>
                <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={1200} placeholder="For example: our roadmap keeps getting rewritten by whoever shouted last…" data-autofocus />
              </label>
              <div className="row">
                <button className="btn btn--primary" disabled={!text.trim() || busy} onClick={keep}>
                  {busy ? "T37 is reading…" : "Tell T37"}
                </button>
                <button className="link" onClick={() => go("map")}>Actually, let me wander first</button>
              </div>
            </>
          ) : (
            <>
              <blockquote className="handwritten quote">{text}</blockquote>
              <Bubble live>
                <p>{reply}</p>
                <p>It’s in your notebook now. We can take it straight to the clearing, or wander a little first. Sometimes a thought finds company along the way.</p>
              </Bubble>
              <div className="row">
                <button className="btn btn--primary" onClick={() => go("map")}>Wander first</button>
                <button className="btn btn--quiet" onClick={() => go("clearing")}>Go straight to the clearing</button>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
