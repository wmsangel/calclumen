"use client";

import { useEffect, useRef } from "react";
import { track } from "@/lib/track";
import { PARAM, applyState, decodeState, readState, encodeState } from "@/lib/share-state";

const DEBOUNCE_MS = 1500;

/**
 * Wraps a calculator and fires the network-standard tool events:
 *  - `tool_opened` {tool} once on mount (the calculator rendered for a visitor);
 *  - `tool_used` {tool} when the visitor calculates — any input/change inside
 *    the calculator, or a press of one of its buttons (toggles and presets fire
 *    no input event), debounced so a burst of typing counts as one use.
 * `item` duplicates `tool` for the older breakdown convention. Safe no-op when
 * analytics isn't loaded (server, dev, /embed).
 */
export function CalcUseTracker({ slug, children }: { slug: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const urlTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const applying = useRef(false);

  // "?calc=…" link: fill the form with the shared values (a few passes, so
  // fields that only appear after a toggle are filled too).
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const raw = new URLSearchParams(window.location.search).get(PARAM);
    const state = decodeState(raw);
    if (state.size === 0) return;
    applying.current = true;
    let total = 0;
    const pass = () => {
      total += applyState(el, state);
    };
    const t0 = requestAnimationFrame(pass);
    const t1 = setTimeout(pass, 150);
    const t2 = setTimeout(() => {
      pass();
      applying.current = false;
      if (total > 0) track("share", { method: "link_open", tool: slug, item: slug });
    }, 500);
    return () => {
      cancelAnimationFrame(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      applying.current = false;
    };
  }, [slug]);

  useEffect(() => {
    track("tool_opened", { tool: slug, item: slug });
  }, [slug]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onUse = () => {
      if (applying.current) return;
      if (urlTimer.current) clearTimeout(urlTimer.current);
      urlTimer.current = setTimeout(() => {
        urlTimer.current = null;
        try {
          const url = new URL(window.location.href);
          const enc = encodeState(readState(el));
          if (enc) url.searchParams.set(PARAM, enc);
          window.history.replaceState(null, "", url.toString());
        } catch {
          /* the URL is a convenience, never break the calculator */
        }
      }, 400);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        track("tool_used", { tool: slug, item: slug, action: "calculate" });
      }, DEBOUNCE_MS);
    };
    const onClick = (e: Event) => {
      if ((e.target as Element).closest("button")) onUse();
    };
    el.addEventListener("click", onClick);
    el.addEventListener("input", onUse);
    el.addEventListener("change", onUse);
    return () => {
      el.removeEventListener("click", onClick);
      el.removeEventListener("input", onUse);
      el.removeEventListener("change", onUse);
      if (timer.current) clearTimeout(timer.current);
      if (urlTimer.current) clearTimeout(urlTimer.current);
    };
  }, [slug]);

  return (
    <div ref={ref} data-calc-root>
      {children}
    </div>
  );
}
