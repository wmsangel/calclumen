"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { track } from "@/lib/track";
import { shareUrl } from "@/lib/share-state";

/** Copies a link to this calculator with the current numbers filled in. */
export function CopyLinkButton() {
  const [done, setDone] = useState(false);
  async function copy() {
    const tool = window.location.pathname.split("/").pop() || "page";
    track("share", { method: "copy_link", tool, item: tool });
    const root = document.querySelector<HTMLElement>("[data-calc-root]");
    try {
      await navigator.clipboard.writeText(shareUrl(root));
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      /* clipboard blocked */
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label="Copy a link to this calculation"
      title={done ? "Link copied" : "Copy a link to this calculation"}
      className="grid place-items-center w-9 h-9 rounded-lg border border-[var(--rule-strong)] bg-[var(--paper-2)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-[var(--accent)] transition-colors"
    >
      {done ? <Check size={16} className="text-[var(--good)]" /> : <Link2 size={16} />}
    </button>
  );
}
