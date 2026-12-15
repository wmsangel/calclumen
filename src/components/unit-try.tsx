"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/format";
import { track } from "@/lib/track";

/** "Convert another value" box on the programmatic unit pages. */
export function UnitTry({
  slug,
  factor,
  offset,
  precision,
  fromLabel,
  toLabel,
  toolHref,
}: {
  slug: string;
  factor: number;
  offset: number;
  precision: number;
  fromLabel: string;
  toLabel: string;
  toolHref: string;
}) {
  const [raw, setRaw] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const n = raw.trim() === "" ? NaN : Number(raw);
  const out = Number.isFinite(n) ? formatNumber(n * factor + offset, precision) : "";

  function onChange(v: string) {
    setRaw(v);
    if (timer.current) clearTimeout(timer.current);
    if (v.trim() === "") return;
    timer.current = setTimeout(() => track("tool_used", { tool: "units", item: slug, action: "calculate" }), 1500);
  }

  return (
    <div className="mt-5 border-t border-[var(--rule)] pt-4">
      <label className="block text-sm font-medium" htmlFor="unit-try">
        Convert another value from {fromLabel}
      </label>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input
          id="unit-try"
          className="field max-w-40"
          type="number"
          inputMode="decimal"
          step="any"
          value={raw}
          onChange={(e) => onChange(e.target.value)}
        />
        <output htmlFor="unit-try" className="font-semibold tabular-nums">
          {out ? `${out} ${toLabel}` : ""}
        </output>
      </div>
      <Link
        href={toolHref}
        className="prose-link mt-3 inline-block text-sm"
        onClick={() => track("cta_click", { placement: "unit-page-full-converter" })}
      >
        Open the full converter
      </Link>
    </div>
  );
}
