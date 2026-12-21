import { useCallback, useEffect, useMemo, useState } from "react";
import { THEMES } from "../../shared/themes.js";
import "./organiser.css";

async function api(path, opts = {}) {
  const res = await fetch(`/api/organiser${path}`, {
    credentials: "same-origin",
    ...opts,
    headers: { "Content-Type": "application/json", "X-Requested-With": "safari", ...(opts.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

function Login({ onIn, message }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(message || "");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/login", { method: "POST", body: JSON.stringify({ password }) });
      onIn();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="org-login">
      <form onSubmit={submit} className="org-card">
        <h1>Product Safari · Organisers</h1>
        <p className="org-muted">Submissions for the TNQTech Product Meetup, 9 January 2027.</p>
        <label>
          Organiser password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus autoComplete="current-password" />
        </label>
        {error && <p className="org-error" role="alert">{error}</p>}
        <button className="org-btn org-btn--primary" disabled={!password || busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </main>
  );
}

const INTRO_LABEL = { yes: "Will introduce", maybe: "Maybe, with support", no: "Prefers not to" };

function Row({ s, onUpdate, byId, expanded, onToggle }) {
  const [table, setTable] = useState(s.tableAssignment);
  const [note, setNote] = useState(s.organiserNote);
  useEffect(() => { setTable(s.tableAssignment); setNote(s.organiserNote); }, [s.tableAssignment, s.organiserNote]);
  return (
    <article className={`org-sub ${s.shortlisted ? "is-short" : ""}`}>
      <div className="org-sub__main">
        <button className="org-sub__title" onClick={onToggle} aria-expanded={expanded}>{s.title}</button>
        <p className="org-sub__q">{s.question}</p>
        <div className="org-tags">
          {s.themes.map((t) => <span key={t}>{THEMES[t]?.label || t}</span>)}
        </div>
      </div>
      <div className="org-sub__meta">
        <span className={`org-pill org-pill--${s.introduce}`}>{INTRO_LABEL[s.introduce]}</span>
        <span>{s.attribution === "named" ? s.name : "Anonymous"}</span>
        <span className="org-muted">{new Date(s.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
        <label className="org-check">
          <input type="checkbox" checked={s.shortlisted} onChange={(e) => onUpdate(s.id, { shortlisted: e.target.checked })} /> Shortlist
        </label>
        <label className="org-table">
          Table
          <input value={table} maxLength={60} onChange={(e) => setTable(e.target.value)} onBlur={() => table !== s.tableAssignment && onUpdate(s.id, { tableAssignment: table })} placeholder="—" />
        </label>
      </div>
      {expanded && (
        <div className="org-sub__more">
          {s.context && (<><h4>Context (participant’s words)</h4><p>{s.context}</p></>)}
          {s.explore && (<><h4>Hopes to explore</h4><p>{s.explore}</p></>)}
          <h4>Participant</h4>
          <p>
            {s.attribution === "named" ? `Name shown: ${s.name}` : "Asked to remain anonymous"}
            {s.email ? ` · Contact: ${s.email}` : " · No contact details given"}
            {s.journey?.locationsVisited ? ` · Visited ${s.journey.locationsVisited} places, saved ${s.journey.thoughtsSaved} thoughts` : ""}
          </p>
          {s.similar?.length > 0 && (
            <>
              <h4>Similar submissions</h4>
              <ul>{s.similar.map((x) => <li key={x.id}>{byId[x.id]?.title || x.title} <span className="org-muted">({Math.round(x.score * 100)}% similar)</span></li>)}</ul>
            </>
          )}
          <label className="org-note">
            Organiser note (private)
            <textarea rows={2} value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} onBlur={() => note !== s.organiserNote && onUpdate(s.id, { organiserNote: note })} />
          </label>
        </div>
      )}
    </article>
  );
}

export default function Organiser() {
  const [auth, setAuth] = useState("checking");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [theme, setTheme] = useState("");
  const [intro, setIntro] = useState("");
  const [onlyShort, setOnlyShort] = useState(false);
  const [view, setView] = useState("list");
  const [expanded, setExpanded] = useState({});

  const load = useCallback(async () => {
    try {
      setData(await api("/submissions"));
      setAuth("in");
      setError("");
    } catch (err) {
      if (err.status === 401) setAuth("out");
      else if (err.status === 503) { setAuth("out"); setError(err.message); }
      else setError(err.message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const update = async (id, patch) => {
    try {
      const updated = await api(`/submissions/${id}`, { method: "PATCH", body: JSON.stringify(patch) });
      setData((d) => ({ ...d, submissions: d.submissions.map((s) => (s.id === id ? { ...s, ...updated } : s)) }));
    } catch (err) {
      setError(`Couldn’t save that change: ${err.message}`);
    }
  };

  const subs = data?.submissions || [];
  const byId = useMemo(() => Object.fromEntries(subs.map((s) => [s.id, s])), [subs]);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return subs.filter((s) => {
      if (theme && !s.themes.includes(theme)) return false;
      if (intro && s.introduce !== intro) return false;
      if (onlyShort && !s.shortlisted) return false;
      if (needle && !`${s.title} ${s.question} ${s.context} ${s.explore} ${s.name}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [subs, q, theme, intro, onlyShort]);

  if (auth === "checking") return <p className="org-pad">Loading…</p>;
  if (auth === "out") return <Login onIn={load} message={error} />;

  const tables = {};
  for (const s of subs) if (s.tableAssignment) (tables[s.tableAssignment] ||= []).push(s);

  return (
    <div className="org">
      <header className="org-head">
        <div>
          <h1>Product Safari · Organisers</h1>
          <p className="org-muted">{subs.length} submissions · {subs.filter((s) => s.shortlisted).length} shortlisted · {subs.filter((s) => s.introduce === "yes").length} willing to introduce</p>
        </div>
        <div className="org-head__actions">
          <button className="org-btn" onClick={load}>Refresh</button>
          <a className="org-btn" href="/api/organiser/export.csv">Export CSV</a>
          <button className="org-btn org-btn--quiet" onClick={async () => { await api("/logout", { method: "POST" }); setAuth("out"); }}>Sign out</button>
        </div>
      </header>
      {error && <p className="org-error" role="alert">{error}</p>}
      <div className="org-layout">
        <aside className="org-side">
          <h2>Emerging themes</h2>
          <ul className="org-themes">
            <li><button className={!theme ? "is-on" : ""} onClick={() => setTheme("")}>All themes <span>{subs.length}</span></button></li>
            {(data?.themes || []).map((t) => (
              <li key={t.id}><button className={theme === t.id ? "is-on" : ""} onClick={() => setTheme(t.id)}>{t.label} <span>{t.count}</span></button></li>
            ))}
          </ul>
          <p className="org-muted org-small">Themes are inferred from the participant’s journey and words. Original submissions are never altered.</p>
        </aside>
        <main className="org-main">
          <div className="org-filters">
            <input type="search" placeholder="Search titles, questions, context, names…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search submissions" />
            <select value={intro} onChange={(e) => setIntro(e.target.value)} aria-label="Willingness to introduce">
              <option value="">Any willingness to introduce</option>
              <option value="yes">Will introduce</option>
              <option value="maybe">Maybe, with support</option>
              <option value="no">Prefers not to</option>
            </select>
            <label className="org-check"><input type="checkbox" checked={onlyShort} onChange={(e) => setOnlyShort(e.target.checked)} /> Shortlisted only</label>
            <div className="org-tabs" role="tablist">
              <button role="tab" aria-selected={view === "list"} onClick={() => setView("list")}>Submissions</button>
              <button role="tab" aria-selected={view === "tables"} onClick={() => setView("tables")}>Table plan</button>
            </div>
          </div>
          {view === "list" ? (
            filtered.length ? (
              filtered.map((s) => <Row key={s.id} s={s} byId={byId} onUpdate={update} expanded={!!expanded[s.id]} onToggle={() => setExpanded((e) => ({ ...e, [s.id]: !e[s.id] }))} />)
            ) : (
              <p className="org-muted org-pad">{subs.length ? "Nothing matches those filters." : "No submissions yet."}</p>
            )
          ) : (
            <div className="org-tables">
              {Object.keys(tables).length === 0 && <p className="org-muted">No table assignments yet. Add a table name or number to any submission.</p>}
              {Object.entries(tables).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([t, list]) => (
                <section key={t} className="org-card">
                  <h3>Table {t}</h3>
                  <ul>{list.map((s) => <li key={s.id}><strong>{s.title}</strong> <span className="org-muted">· {s.attribution === "named" ? s.name : "anonymous"} · {INTRO_LABEL[s.introduce]}</span></li>)}</ul>
                </section>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
