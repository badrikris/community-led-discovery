import { useState } from "react";
import T37 from "../art/T37.jsx";
import { T37Says } from "./Bits.jsx";
import { go, useStore } from "../store.jsx";

export function DiscoveryCard({ card, attribution, placed = false }) {
  return (
    <article className={`dcard ${placed ? "dcard--placed" : ""}`} aria-label={`Discovery card: ${card.title || "untitled"}`}>
      <header className="dcard__head">
        <span>Product Safari</span>
        <span>Discovery card</span>
      </header>
      <h3 className="dcard__title">{card.title || "Untitled topic"}</h3>
      <p className="dcard__question">{card.question || "The question you’d like to explore."}</p>
      {card.context && (
        <div className="dcard__block">
          <h4>Context</h4>
          <p>{card.context}</p>
        </div>
      )}
      {card.explore && (
        <div className="dcard__block">
          <h4>What I hope to explore with the community</h4>
          <p>{card.explore}</p>
        </div>
      )}
      <footer className="dcard__foot">
        <span className="handwritten">{attribution || "brought back from the safari"}</span>
        <svg viewBox="0 0 80 50" className="dcard__sketch" aria-hidden="true">
          <path d="M10 44 q14 -30 30 -10 t30 -20" fill="none" stroke="#b9583a" strokeWidth="1.8" strokeDasharray="3 4" />
          <path d="M66 10 l6 6 M72 10 l-6 6" stroke="#2b2320" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </footer>
    </article>
  );
}

export default function CardEditor({ id }) {
  const { state, dispatch } = useStore();
  const card = state.cards.find((c) => c.id === id);
  const [draft, setDraft] = useState(card);

  if (!card) {
    return (
      <main className="page" id="main">
        <p>That card seems to have blown away.</p>
        <button className="btn" onClick={() => go("clearing")}>Back to the clearing</button>
      </main>
    );
  }
  const locked = !!card.submitted;
  const set = (k) => (e) => setDraft((d) => ({ ...d, [k]: e.target.value }));
  const dirty = ["title", "question", "context", "explore"].some((k) => (draft[k] || "") !== (card[k] || ""));
  const valid = draft.title.trim().length >= 3 && draft.question.trim().length >= 8;

  const approve = () => {
    dispatch({ type: "saveCard", card: { ...draft, title: draft.title.trim(), question: draft.question.trim(), context: draft.context.trim(), explore: draft.explore.trim(), approved: true } });
  };
  const saveDraft = () => dispatch({ type: "saveCard", card: { ...draft, approved: false } });

  return (
    <main className="card-page" id="main">
      <div className="card-page__intro">
        <T37 pose={card.approved && !dirty ? "laugh" : "sketch"} className="tiger-md" />
        {card.approved && !dirty ? (
          <T37Says expression="smile">Now that’s something I’d enjoy discussing.</T37Says>
        ) : (
          <T37Says expression="thoughtful">Make it say what you mean. Use your own words; I’ve only sketched the outline. Context is optional, and so is everything you don’t want to share.</T37Says>
        )}
      </div>

      <div className="card-page__grid">
        <form className="card-form paper" onSubmit={(e) => { e.preventDefault(); if (valid) approve(); }}>
          <h1 className="h-section">Your discovery card</h1>
          {locked && <p className="notice">This card has been contributed, so it can no longer be changed here. The organisers have the original.</p>}
          <fieldset disabled={locked}>
            <label className="field">
              <span className="field__label">A short title</span>
              <input value={draft.title} maxLength={120} onChange={set("title")} required />
            </label>
            <label className="field">
              <span className="field__label">The problem or question you’d like to explore</span>
              <textarea rows={3} maxLength={500} value={draft.question} onChange={set("question")} required />
            </label>
            <label className="field">
              <span className="field__label">A little context <span className="muted">(optional, only what you’re happy to share)</span></span>
              <textarea rows={3} maxLength={1500} value={draft.context} onChange={set("context")} placeholder="Where you’ve seen this, why it matters to you…" />
            </label>
            <label className="field">
              <span className="field__label">What you hope to explore with the community <span className="muted">(optional)</span></span>
              <textarea rows={2} maxLength={1000} value={draft.explore} onChange={set("explore")} placeholder="How others handle it, whether it’s even a problem elsewhere…" />
            </label>
          </fieldset>
          {!locked && (
            <div className="row">
              <button type="submit" className="btn btn--primary" disabled={!valid || (card.approved && !dirty)}>
                {card.approved && !dirty ? "Approved" : "This says what I mean"}
              </button>
              {dirty && <button type="button" className="link" onClick={saveDraft}>Keep as a draft</button>}
              <button type="button" className="link" onClick={() => { if (window.confirm("Throw this card away?")) { dispatch({ type: "removeCard", id }); go("clearing"); } }}>Discard</button>
            </div>
          )}
          {!valid && !locked && <p className="small muted">A title and a question of a few words are all it needs.</p>}
        </form>

        <div className="card-page__preview">
          <DiscoveryCard card={draft} placed={card.approved && !dirty} />
          {card.approved && !dirty && (
            <div className="row fade-in">
              <button className="btn btn--primary" onClick={() => go("campfire")}>Take it to the campfire</button>
              <button className="link" onClick={() => go("clearing")}>Find another topic</button>
              <button className="link" onClick={() => go("map")}>Keep exploring</button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
