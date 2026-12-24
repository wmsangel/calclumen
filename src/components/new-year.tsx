"use client";

import { useEffect, useState } from "react";

/**
 * Light New Year accent: a thin garland along the top edge of the header, shown
 * automatically from 10 Dec to 10 Jan (visitor's local date) — no manual
 * removal in January. Pure CSS, absolutely positioned (no layout shift, no
 * network), animation off under prefers-reduced-motion. See .ny-garland in
 * globals.css.
 */
export function NewYearGarland() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const d = new Date();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    setOn((m === 12 && day >= 10) || (m === 1 && day <= 10));
  }, []);
  return on ? <div className="ny-garland no-print" aria-hidden="true" /> : null;
}

/**
 * Greeting card: a small dismissible note shown 24 Dec to 10 Jan (visitor's
 * local date). Fixed-position, so it causes no layout shift; hidden in print;
 * remembers the close in localStorage. Colours are explicit in globals.css
 * (.ny-card) for both themes.
 */
export function NewYearCard() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const d = new Date();
    const m = d.getMonth() + 1;
    const day = d.getDate();
    const inWindow = (m === 12 && day >= 24) || (m === 1 && day <= 10);
    let closed = false;
    try {
      closed = localStorage.getItem("ny2027-closed") === "1";
    } catch {}
    setOn(inWindow && !closed);
  }, []);
  if (!on) return null;
  return (
    <div className="ny-card no-print" role="note">
      <span aria-hidden="true" className="ny-card-star">
        ✦
      </span>
      <p>Happy New Year from CalcLumen. May your numbers add up in 2027.</p>
      <button
        type="button"
        aria-label="Close greeting"
        onClick={() => {
          setOn(false);
          try {
            localStorage.setItem("ny2027-closed", "1");
          } catch {}
        }}
      >
        ×
      </button>
    </div>
  );
}
