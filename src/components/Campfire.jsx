import { useEffect, useRef, useState } from "react";
import T37 from "../art/T37.jsx";
import Critter from "../art/Critter.jsx";
import { PlaceArt } from "../art/Places.jsx";
import { Bubble } from "./Bits.jsx";
import { DiscoveryCard } from "./Card.jsx";
import { go, useStore } from "../store.jsx";
import { health, submitCard } from "../api.js";

// A static preview build (VITE_PREVIEW=1) has no server, so contributing is switched off.
const PREVIEW = import.meta.env.VITE_PREVIEW === "1";

export function CampfireScene({ className = "", night = true }) {
  return (
    <div className={`campfire-scene ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" className="campfire-scene__svg">
        <rect width="1200" height="460" fill={night ? "#3b3346" : "#e9dcc0"} />
        {[[90, 50], [240, 110], [420, 36], [700, 70], [880, 40], [1060, 100], [1150, 30], [560, 120]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.2" fill="#f4ead5" className="twinkle" style={{ animationDelay: `${i * 0.5}s` }} />
        ))}
        <circle cx="1020" cy="80" r="30" fill="#f4ead5" opacity="0.9" />
        <g filter="url(#wobble-soft)">
          <path d="M0 270 Q300 210 600 250 Q900 200 1200 260 V460 H0 Z" fill="#4b4a5e" />
          <path d="M0 340 Q300 300 600 330 Q900 300 1200 340 V460 H0 Z" fill="#4c5a43" />
        </g>
        <circle cx="600" cy="400" r="320" fill="url(#fireglow)" className="flicker" />
      </svg>
      <div className="campfire-scene__cast">
        <Critter who="owl" mood="laughing" sitting className="cf cf--1" />
        <Critter who="fox" mood="proud" sitting className="cf cf--2" />
        <div className="cf cf--t37"><T37 pose="campfire" /></div>
        <svg viewBox="40 90 220 110" className="cf-fire"><PlaceArt id="campfire" /></svg>
        <Critter who="bear" mood="neutral" sitting flip className="cf cf--3" />
        <Critter who="rabbit" mood="laughing" sitting flip className="cf cf--4" />
        <Critter who="elephant" mood="proud" sitting flip className="cf cf--5" />
      </div>
    </div>
  );
}

function SubmitForm({ card, onDone }) {
  const { state, dispatch } = useStore();
  const [introduce, setIntroduce] = useState("");
  const [attribution, setAttribution] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const inFlight = useRef(false);

  const ready = introduce && attribution && (attribution === "anonymous" || name.trim());

  const send = async (e) => {
    e.preventDefault();
    if (!ready || inFlight.current) return;
    inFlight.current = true;
    setStatus("sending");
    setError("");
    try {
      const result = await submitCard({
        clientId: card.id,
        card: { title: card.title, question: card.question, context: card.context, explore: card.explore },
        themes: card.themes || [],
        introduce,
        attribution,
        name: attribution === "named" ? name.trim() : "",
        email: email.trim(),
        journey: { locationsVisited: state.visited.length, thoughtsSaved: state.notebook.length },
      });
      dispatch({ type: "submitted", id: card.id, result: { id: result.id, at: result.createdAt, name: attribution === "named" ? name.trim() : "" } });
      setStatus("done");
      onDone?.();
    } catch (err) {
      setStatus("error");
      setError(err.status === 429 ? "That’s a lot of submissions in a short time. Please wait a few minutes and try again." : err.name === "AbortError" ? "The server took too long to answer. Your card wasn’t submitted; please try again." : err.message && err.status ? err.message : "We couldn’t reach the server. Your card is safe in your notebook; nothing was submitted. Please try again in a moment.");
    } finally {
      inFlight.current = false;
    }
  };

  return (
    <form className="submit-form" onSubmit={send}>
      <fieldset className="choice">
        <legend>Would you be comfortable introducing this topic at the meetup?</legend>
        {[["yes", "Yes, happily"], ["maybe", "Perhaps, with a little support"], ["no", "I’d rather someone else did"]].map(([v, l]) => (
          <label key={v} className="choice__opt">
            <input type="radio" name={`intro-${card.id}`} value={v} checked={introduce === v} onChange={() => setIntroduce(v)} />
            <span>{l}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="choice">
        <legend>Can your name be associated with this topic?</legend>
        {[["anonymous", "Keep it anonymous"], ["named", "Yes, show my name"]].map(([v, l]) => (
          <label key={v} className="choice__opt">
            <input type="radio" name={`attr-${card.id}`} value={v} checked={attribution === v} onChange={() => setAttribution(v)} />
            <span>{l}</span>
          </label>
        ))}
      </fieldset>
      {attribution === "named" && (
        <label className="field fade-in">
          <span className="field__label">The name you’d like shown</span>
          <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
        </label>
      )}
      {(introduce === "yes" || introduce === "maybe") && (
        <label className="field fade-in">
          <span className="field__label">An email, so the organisers can talk to you about introducing it <span className="muted">(optional)</span></span>
          <input type="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
      )}
      <p className="small muted">Topics help shape the meetup’s discussions. Contributing is entirely optional and not a condition of registration. Organisers see what you share here; other attendees won’t see your name or email.</p>
      {status === "error" && <p className="notice notice--error" role="alert">{error}</p>}
      <button className="btn btn--primary" disabled={PREVIEW || !ready || status === "sending"}>
        {status === "sending" ? "Placing it by the fire…" : status === "error" ? "Try again" : "Contribute this topic"}
      </button>
    </form>
  );
}

export default function Campfire() {
  const { state } = useStore();
  const [server, setServer] = useState(null);
  const [justSent, setJustSent] = useState(false);
  useEffect(() => { health().then(setServer); }, []);

  const approved = state.cards.filter((c) => c.approved && !c.submitted);
  const drafts = state.cards.filter((c) => !c.approved && !c.submitted);
  const submitted = state.cards.filter((c) => c.submitted);
  const storageDown = server && !server.storage;

  if (justSent && !approved.length) return <Farewell submitted />;

  return (
    <main className="campfire" id="main">
      <header className="campfire__hero">
        <CampfireScene />
        <div className="campfire__title">
          <p className="kicker kicker--light">The final stop on the trail</p>
          <h1>The Community Campfire</h1>
        </div>
        <Bubble className="campfire__bubble" live>
          <p>Interesting things happen when curious minds gather around a good question.</p>
        </Bubble>
      </header>
      <div className="campfire__body">
        {PREVIEW && <p className="notice" role="note">This is a preview of Product Safari. Contributing topics is switched off here, so nothing you write leaves this device. On the meetup’s own site, this is where your card would go to the organisers.</p>}
        {storageDown && !PREVIEW && <p className="notice notice--error" role="alert">The campfire’s logbook can’t be reached right now, so topics can’t be contributed at the moment. Your cards are safe in your notebook on this device; please try again a little later.</p>}
        {!state.cards.length && (
          <section className="clearing__section">
            <p>You haven’t made a discovery card yet. You’re very welcome by the fire anyway.</p>
            <div className="row">
              <button className="btn btn--primary" onClick={() => go("clearing")}>Sit in the clearing and find a topic</button>
              <button className="link" onClick={() => go("map")}>Return to the world</button>
              <button className="link" onClick={() => go("farewell")}>Just warming my paws</button>
            </div>
          </section>
        )}
        {approved.map((c) => (
          <section key={c.id} className="contribute">
            <DiscoveryCard card={c} placed />
            <div className="contribute__form paper">
              <h2 className="h-section">Contribute this card to the meetup</h2>
              <SubmitForm card={c} onDone={() => setJustSent(true)} />
              <button className="link small" onClick={() => go(`card/${c.id}`)}>Edit the card first</button>
            </div>
          </section>
        ))}
        {drafts.length > 0 && (
          <section className="clearing__section">
            <h2 className="h-small">Unfinished cards</h2>
            <ul className="card-list">
              {drafts.map((c) => (
                <li key={c.id}><button className="link-arrow" onClick={() => go(`card/${c.id}`)}>{c.title || "Untitled"}</button> <span className="small muted">· needs your approval before it can be contributed</span></li>
              ))}
            </ul>
          </section>
        )}
        {submitted.length > 0 && (
          <section className="clearing__section">
            <h2 className="h-small">Already by the fire</h2>
            <ul className="card-list">
              {submitted.map((c) => (
                <li key={c.id}><strong>{c.title}</strong> <span className="small muted">· contributed {c.submitted.at ? new Date(c.submitted.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : ""}</span></li>
              ))}
            </ul>
          </section>
        )}
        {state.cards.length > 0 && (
          <div className="row">
            <button className="btn" onClick={() => go("clearing")}>Add another topic</button>
            <button className="link" onClick={() => go("map")}>Return to the world</button>
          </div>
        )}
      </div>
    </main>
  );
}

export function Farewell({ submitted = false }) {
  const { state } = useStore();
  const sent = submitted || state.cards.some((c) => c.submitted);
  return (
    <main className="farewell" id="main">
      <CampfireScene className="farewell__scene" />
      <div className="farewell__text">
        {sent ? (
          <>
            <h1 className="farewell__line">Good questions deserve good company.</h1>
            <p className="farewell__sub">See you at the meetup.</p>
            <p className="muted">Your topic is with the organisers. Thank you for helping shape the conversation on 9 January.</p>
          </>
        ) : (
          <>
            <h1 className="farewell__line">Not every walk needs to end with an answer.</h1>
            <p className="farewell__sub">See you at the meetup.</p>
            <p className="muted">Your notebook stays on this device if anything comes to mind later. The trail will still be here.</p>
          </>
        )}
        <div className="row row--center">
          <button className="btn btn--light" onClick={() => go("clearing")}>Add another topic</button>
          <button className="link link--light" onClick={() => go("map")}>Return to the world</button>
        </div>
      </div>
    </main>
  );
}
