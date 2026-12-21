import { useEffect, useRef, useState } from "react";
import T37 from "../art/T37.jsx";
import { Sheet, Bubble } from "./Bits.jsx";
import { uid, useStore } from "../store.jsx";
import { askT37 } from "../api.js";

export default function Talk({ onClose }) {
  const { state, dispatch } = useStore();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [kept, setKept] = useState({});
  const end = useRef(null);
  const lines = state.talk;

  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [lines.length, busy]);

  const say = async (e) => {
    e?.preventDefault();
    const message = text.trim();
    if (!message || busy) return;
    const mine = { id: uid("m"), who: "me", text: message, at: Date.now() };
    dispatch({ type: "talk", lines: [mine] });
    setText("");
    setBusy(true);
    const r = await askT37(message, state.notebook);
    dispatch({ type: "talk", lines: [{ id: uid("t"), who: "t37", text: r.reply, at: Date.now(), replyTo: mine.id }] });
    setBusy(false);
  };

  const keep = (line) => {
    dispatch({ type: "note", text: line.text, kind: "conversation" });
    setKept((k) => ({ ...k, [line.id]: true }));
  };

  return (
    <Sheet label="A word with T37" onClose={onClose} wide className="talk-sheet">
      <div className="talk">
        <div className="talk__tiger">
          <T37 pose={busy ? "sketch" : "listen"} className="tiger-md" />
          <p className="handwritten small-hand">T37 is {busy ? "thinking it over" : "listening"}</p>
        </div>
        <div className="talk__words">
          <h2 className="h-small">A word with T37</h2>
          {!lines.length && (
            <Bubble live>
              <p>Say whatever’s on your mind. A thought, something that happened last week, something you think I’ve got wrong.</p>
              <p className="muted">I’ll mostly listen.</p>
            </Bubble>
          )}
          <div className="talk__log" aria-live="polite">
            {lines.map((l) =>
              l.who === "me" ? (
                <div key={l.id} className="slip">
                  <p className="handwritten">{l.text}</p>
                  {kept[l.id] || state.notebook.some((e) => e.kind === "conversation" && e.text === l.text) ? (
                    <span className="small muted">in your notebook</span>
                  ) : (
                    <button className="link small" onClick={() => keep(l)}>Keep this in my notebook</button>
                  )}
                </div>
              ) : (
                <Bubble key={l.id}><p><span className="sr-only">T37: </span>{l.text}</p></Bubble>
              ),
            )}
            {busy && <p className="muted small fade-in">T37 scratches something in the margin…</p>}
            <div ref={end} />
          </div>
          <form className="talk__form" onSubmit={say}>
            <label className="sr-only" htmlFor="talk-input">Say something to T37</label>
            <textarea
              id="talk-input"
              rows={2}
              maxLength={1200}
              value={text}
              data-autofocus
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) say(e); }}
              placeholder="Our OKRs don’t really influence what we work on…"
            />
            <button className="btn btn--primary" disabled={!text.trim() || busy}>Say it</button>
          </form>
        </div>
      </div>
    </Sheet>
  );
}
