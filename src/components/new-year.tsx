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
