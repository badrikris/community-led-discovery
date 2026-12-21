import { useEffect, useMemo, useState } from "react";
import { findConnections, entryThemes } from "../../shared/discovery.js";
import { PlaceBackdrop } from "../art/Landscape.jsx";
import T37 from "../art/T37.jsx";
import { Bubble, T37Says } from "./Bits.jsx";
import { EntryText } from "./Notebook.jsx";
import { go, uid, useStore } from "../store.jsx";
import { fetchTopics, shapeTopic } from "../api.js";

function TopicDraft({ topic, onChange, onDrop, onCard, own }) {
  const [refining, setRefining] = useState(false);
  const [instruction, setInstruction] = useState("");
  const [variants, setVariants] = useState(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const refine = async () => {
    setBusy(true);
    const r = await shapeTopic({ mode: "refine", topic, instruction });
    setVariants(r.variants || []);
    setNote(r.note || "Here are a few other ways of putting it. Yours might still be best.");
    setBusy(false);
  };

  return (
    <article className="topic">
      {topic.why && <p className="topic__why handwritten">{topic.why}</p>}
      <label className="field">
        <span className="field__label">Topic</span>
        <input className="topic__title" value={topic.title} maxLength={120} onChange={(e) => onChange({ ...topic, title: e.target.value })} placeholder={own ? "A short title" : undefined} />
      </label>
      <label className="field">
        <span className="field__label">The question worth exploring</span>
        <textarea className="topic__question" rows={3} maxLength={500} value={topic.question} onChange={(e) => onChange({ ...topic, question: e.target.value })} placeholder={own ? "What would you like to explore with other product managers?" : undefined} />
      </label>
      <div className="row">
        <button className="btn btn--primary" disabled={topic.title.trim().length < 3 || topic.question.trim().length < 8} onClick={onCard}>Make a discovery card</button>
        <button className="link" onClick={() => setRefining((r) => !r)} aria-expanded={refining}>Refine with T37</button>
        <button className="link" onClick={onDrop}>{own ? "Never mind" : "Not this one"}</button>
      </div>
      {refining && (
        <div className="refine fade-in">
          <label className="field">
            <span className="field__label">What would make it better? (optional)</span>
            <input value={instruction} maxLength={300} onChange={(e) => setInstruction(e.target.value)} placeholder="Sharper, broader, less about metrics, closer to my words…" />
          </label>
          <button className="btn btn--small" onClick={refine} disabled={busy || (!topic.title.trim() && !topic.question.trim())}>{busy ? "T37 is pondering…" : "See other ways of putting it"}</button>
          {variants && (
            <div className="variants">
              <T37Says expression="thoughtful">{note}</T37Says>
              <ul>
                {variants.map((v, i) => (
                  <li key={i} className="variant">
                    <strong>{v.title}</strong>
                    <span>{v.question}</span>
                    <button className="link small" onClick={() => { onChange({ ...topic, title: v.title || topic.title, question: v.question || topic.question }); setVariants(null); setRefining(false); }}>Use this</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

export default function Clearing() {
  const { state, dispatch } = useStore();
  const [topics, setTopics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState([]);
  const [combining, setCombining] = useState(false);
  const connections = useMemo(() => findConnections(state.notebook, { minEntries: 2 }).filter((c) => !state.connections.dismissed.includes(c.connection.id)).slice(0, 3), [state.notebook, state.connections.dismissed]);
  const notebookKey = state.notebook.map((e) => `${e.id}:${e.note?.length || 0}`).join("|");
  const hasMaterial = state.notebook.length > 0 || !!state.intro;

  useEffect(() => {
    if (!hasMaterial) return;
    let live = true;
    setLoading(true);
    fetchTopics(state.notebook, state.intro).then((r) => {
      if (!live) return;
      setTopics((r.topics || []).map((t) => ({ ...t, key: uid("k") })));
      setLoading(false);
    });
    return () => { live = false; };
  }, [notebookKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const makeCard = (topic) => {
    const card = {
      id: uid("card"),
      title: topic.title.trim(),
      question: topic.question.trim(),
      context: topic.context || "",
      explore: topic.explore || "",
      themes: [...new Set((topic.basedOn || []).flatMap((id) => { const e = state.notebook.find((x) => x.id === id); return e ? entryThemes(e) : []; }))].slice(0, 5),
      approved: false,
      submitted: null,
      createdAt: Date.now(),
    };
    dispatch({ type: "saveCard", card });
    go(`card/${card.id}`);
  };

  const combine = async () => {
    const items = state.notebook.filter((e) => selected.includes(e.id)).map((e) => ({ text: e.text, note: e.note, themes: entryThemes(e) }));
    setCombining(true);
    const r = await shapeTopic({ mode: "combine", items });
    setCombining(false);
    const v = r.variants?.[0];
    if (v) setTopics((t) => [{ ...v, key: uid("k"), basedOn: selected, why: r.note || "Stitched together from the thoughts you chose." }, ...(t || [])]);
    setSelected([]);
  };

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <main className="clearing" id="main">
      <header className="clearing__hero">
        <PlaceBackdrop id="clearing" className="backdrop" />
        <div className="clearing__tiger enter-left"><T37 pose="listen" className="tiger-lg" /></div>
        <div className="location__title">
          <p className="kicker">A quiet place to sit</p>
          <h1>The Clearing</h1>
        </div>
        <Bubble className="location__bubble" live>
          {hasMaterial ? <p>Let’s see what caught your attention along the way.</p> : <p>Your notebook’s still mostly blank. That’s fine. Wander a little, or write down a topic of your own.</p>}
        </Bubble>
      </header>

      <div className="clearing__body">
        {state.notebook.length > 0 && (
          <section className="clearing__section">
            <h2 className="h-section">What caught your attention</h2>
            <p className="muted">Tick two or more if you suspect they belong together.</p>
            <ul className="slips">
              {state.notebook.map((e, i) => (
                <li key={e.id} className={`slip-check ${selected.includes(e.id) ? "is-selected" : ""}`} style={{ "--tilt": `${((i * 29) % 5) - 2}deg` }}>
                  <label>
                    <input type="checkbox" checked={selected.includes(e.id)} onChange={() => toggle(e.id)} />
                    <span className="entry"><EntryText entry={e} /></span>
                  </label>
                </li>
              ))}
            </ul>
            {selected.length >= 2 && (
              <button className="btn" onClick={combine} disabled={combining}>{combining ? "T37 is stitching them together…" : `Combine these ${selected.length} thoughts into a topic`}</button>
            )}
          </section>
        )}

        {connections.length > 0 && (
          <section className="clearing__section">
            <h2 className="h-section">Possible connections</h2>
            <ul className="connections">
              {connections.map(({ connection, entryIds }) => (
                <li key={connection.id}>
                  <p>{connection.observe}</p>
                  <p className="small muted">Drawn from {entryIds.length} of your pages. Only a guess.</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="clearing__section">
          <h2 className="h-section">Topics worth discussing</h2>
          {loading && <p className="muted fade-in">T37 is leafing through your notebook…</p>}
          {!loading && hasMaterial && topics && topics.length === 0 && <p className="muted">Nothing obvious jumps out yet. That’s often a sign the interesting question is still out there. Write your own, or wander a while longer.</p>}
          {!loading && topics && topics.length > 0 && (
            <T37Says expression="thoughtful">
              {topics.length === 1 ? "Here’s one possibility. Change anything you like; it’s your topic, not mine." : `Here are ${topics.length} possibilities. Change anything you like; they’re your topics, not mine.`}
            </T37Says>
          )}
          <div className="topics">
            {(topics || []).map((t) => (
              <TopicDraft
                key={t.key}
                topic={t}
                own={t.own}
                onChange={(nt) => setTopics((all) => all.map((x) => (x.key === t.key ? nt : x)))}
                onDrop={() => setTopics((all) => all.filter((x) => x.key !== t.key))}
                onCard={() => makeCard(t)}
              />
            ))}
          </div>
          <div className="clearing__actions">
            <button className="btn" onClick={() => setTopics((t) => [{ key: uid("k"), title: "", question: "", context: "", explore: "", own: true, why: "" }, ...(t || [])])}>Write my own topic</button>
            <button className="link" onClick={() => go("map")}>Keep exploring</button>
            <button className="link" onClick={() => { dispatch({ type: "decline" }); go("farewell"); }}>I don’t think I have a topic today</button>
          </div>
        </section>

        {state.cards.length > 0 && (
          <section className="clearing__section">
            <h2 className="h-section">Your discovery cards</h2>
            <ul className="card-list">
              {state.cards.map((c) => (
                <li key={c.id}>
                  <button className="link-arrow" onClick={() => go(`card/${c.id}`)}>{c.title}</button>
                  <span className="small muted"> · {c.submitted ? "contributed" : c.approved ? "ready for the campfire" : "draft"}</span>
                </li>
              ))}
            </ul>
            <button className="btn btn--primary" onClick={() => go("campfire")}>Walk to the campfire</button>
          </section>
        )}
      </div>
    </main>
  );
}
