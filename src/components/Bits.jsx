import { useEffect, useRef, useState } from "react";
import { T37Head } from "../art/T37.jsx";
import { usePrefersReducedMotion } from "../store.jsx";

/** A speech bubble from T37 (or anyone). */
export function Bubble({ children, from = "left", className = "", tone = "t37", live = false }) {
  return (
    <div className={`bubble bubble--${from} bubble--${tone} ${className}`} aria-live={live ? "polite" : undefined}>
      {children}
    </div>
  );
}

/** T37's small portrait with something to say. */
export function T37Says({ children, expression = "smile", className = "", live = true }) {
  return (
    <div className={`t37-says ${className}`}>
      <T37Head expression={expression} className="t37-says__head" />
      <Bubble live={live}>
        <span className="sr-only">T37: </span>
        {children}
      </Bubble>
    </div>
  );
}

/** Reveal lines one after another, without ever blocking interaction. */
export function Lines({ lines, delay = 1400, onDone }) {
  const reduced = usePrefersReducedMotion();
  const [n, setN] = useState(reduced ? lines.length : 1);
  useEffect(() => {
    if (n >= lines.length) {
      onDone?.();
      return;
    }
    const t = setTimeout(() => setN((x) => x + 1), delay);
    return () => clearTimeout(t);
  }, [n, lines.length, delay, onDone]);
  return (
    <>
      {lines.slice(0, n).map((l, i) => (
        <p key={i} className="fade-in">{l}</p>
      ))}
    </>
  );
}

/** Accessible overlay sheet. Traps focus loosely, closes on Escape. */
export function Sheet({ label, onClose, children, className = "", wide = false }) {
  const ref = useRef(null);
  const prev = useRef(document.activeElement);
  useEffect(() => {
    const el = ref.current;
    const first = el?.querySelector("[data-autofocus]") || el?.querySelector("button, [href], textarea, input");
    first?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "Tab" && el) {
        const f = [...el.querySelectorAll("button:not([disabled]), [href], textarea, input, select, [tabindex='0']")];
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.classList.add("no-scroll");
    const restore = prev.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.classList.remove("no-scroll");
      restore?.focus?.({ preventScroll: true });
    };
  }, [onClose]);
  return (
    <div className="sheet-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div ref={ref} className={`sheet ${wide ? "sheet--wide" : ""} ${className}`} role="dialog" aria-modal="true" aria-label={label}>
        {onClose && (
          <button className="sheet__close link" onClick={onClose}>
            Close
          </button>
        )}
        {children}
      </div>
    </div>
  );
}

export function useTimedFlag(ms) {
  const [on, setOn] = useState(false);
  const t = useRef();
  const trigger = () => {
    setOn(true);
    clearTimeout(t.current);
    t.current = setTimeout(() => setOn(false), ms);
  };
  useEffect(() => () => clearTimeout(t.current), []);
  return [on, trigger];
}
