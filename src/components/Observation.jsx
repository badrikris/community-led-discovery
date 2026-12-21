import { useEffect, useMemo, useState } from "react";
import { findConnections } from "../../shared/discovery.js";
import { T37Head } from "../art/T37.jsx";
import { go, useStore } from "../store.jsx";

/**
 * T37 occasionally notices a pattern in what the participant has saved.
 * Only when there is enough signal, never more than once per pattern, and
 * never straight after the previous observation.
 */
export default function Observation({ suppressed }) {
  const { state, dispatch } = useStore();
  const [showing, setShowing] = useState(null);

  const candidate = useMemo(() => {
    if (state.notebook.length < 3 || state.sinceOffer < 3) return null;
    const { offered, dismissed } = state.connections;
    return findConnections(state.notebook).find((c) => !offered.includes(c.connection.id) && !dismissed.includes(c.connection.id)) || null;
  }, [state.notebook, state.sinceOffer, state.connections]);

  useEffect(() => {
    if (!candidate || showing || suppressed) return;
    const t = setTimeout(() => {
      setShowing(candidate.connection);
      dispatch({ type: "offer", id: candidate.connection.id });
    }, 1200);
    return () => clearTimeout(t);
  }, [candidate, showing, suppressed, dispatch]);

  if (!showing || suppressed) return null;
  const close = () => setShowing(null);

  return (
    <aside className="observation enter-up" aria-label="An observation from T37" role="status">
      <T37Head expression="curious" className="observation__head" />
      <div className="observation__body">
        <p>{showing.observe}</p>
        <p className="muted">Perhaps there’s something interesting to explore there. Or perhaps I’m seeing patterns in the clouds.</p>
        <div className="row">
          <button className="btn btn--small" onClick={() => { dispatch({ type: "keepConnection", id: showing.id }); dispatch({ type: "note", text: `Is there something here about ${showing.phrase}?`, kind: "question" }); close(); }}>
            Note it as a question
          </button>
          <button className="link small" onClick={() => { dispatch({ type: "keepConnection", id: showing.id }); close(); go("clearing"); }}>Take me to the clearing</button>
          <button className="link small" onClick={() => { dispatch({ type: "dismissConnection", id: showing.id }); close(); }}>Not really. Keep wandering</button>
        </div>
      </div>
    </aside>
  );
}
