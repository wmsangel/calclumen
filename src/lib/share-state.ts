// Calculator state <-> URL ("?calc=…"). The calculators keep their state in
// React, so the state is read from and written back to the form controls in
// the DOM: every input, select, checkbox and segmented control becomes
// `label-slug:value`, joined with "|". Only controls present on the page are
// applied, so unknown or stale keys do nothing.

export const PARAM = "calc";
const MAX_KEY = 28;

export function slugKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_KEY)
    .replace(/-+$/g, "");
}

/** Make keys unique in order: a, a-2, a-3. */
export function uniqueKeys(bases: string[]): string[] {
  const seen = new Map<string, number>();
  return bases.map((b) => {
    const base = b || "field";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  });
}

export function encodeState(pairs: [string, string][]): string {
  return pairs.map(([k, v]) => `${k}:${encodeURIComponent(v)}`).join("|");
}

export function decodeState(raw: string | null): Map<string, string> {
  const out = new Map<string, string>();
  if (!raw) return out;
  for (const part of raw.split("|").slice(0, 80)) {
    const i = part.indexOf(":");
    if (i < 1) continue;
    try {
      out.set(part.slice(0, i), decodeURIComponent(part.slice(i + 1)).slice(0, 200));
    } catch {
      /* skip a malformed value */
    }
  }
  return out;
}

type Control =
  | { kind: "field"; key: string; el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement }
  | { kind: "seg"; key: string; el: HTMLElement };

const FIELD_SEL =
  'input:not([type=hidden]):not([type=file]):not([type=password]):not([type=radio]):not([type=submit]):not([type=button]), select, textarea';

function labelOf(el: Element): string {
  const label = el.closest("label");
  const span = label?.querySelector(".label");
  const text = span?.textContent || label?.textContent || el.getAttribute("aria-label") || el.id || "";
  return slugKey(text.trim());
}

export function controls(root: HTMLElement): Control[] {
  const fields = [...root.querySelectorAll<HTMLInputElement>(FIELD_SEL)].filter((e) => !e.closest("[data-no-share]") && !e.readOnly && !e.disabled);
  const segs = [...root.querySelectorAll<HTMLElement>(".seg")];
  const fieldKeys = uniqueKeys(fields.map(labelOf));
  const segKeys = uniqueKeys(segs.map(() => "mode"));
  return [
    ...fields.map((el, i): Control => ({ kind: "field", key: fieldKeys[i], el })),
    ...segs.map((el, i): Control => ({ kind: "seg", key: segKeys[i], el })),
  ];
}

function fieldValue(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement): string {
  if (el instanceof HTMLInputElement && el.type === "checkbox") return el.checked ? "1" : "0";
  const v = el.value;
  // NumberInput shows thousands separators: store the raw number.
  return /^-?[\d,]*\.?\d*$/.test(v) ? v.replace(/,/g, "") : v;
}

export function readState(root: HTMLElement): [string, string][] {
  const out: [string, string][] = [];
  for (const c of controls(root)) {
    if (c.kind === "field") {
      if (c.el instanceof HTMLInputElement && c.el.type === "number" && c.el.value === "") continue;
      out.push([c.key, fieldValue(c.el)]);
    } else {
      const idx = [...c.el.querySelectorAll("button")].findIndex((b) => b.getAttribute("aria-pressed") === "true");
      if (idx >= 0) out.push([c.key, String(idx)]);
    }
  }
  return out;
}

function setNative(el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, value: string) {
  const proto =
    el instanceof HTMLSelectElement
      ? HTMLSelectElement.prototype
      : el instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value);
  el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? "change" : "input", { bubbles: true }));
}

/** Apply stored values; returns how many controls changed. */
export function applyState(root: HTMLElement, state: Map<string, string>): number {
  let changed = 0;
  for (const c of controls(root)) {
    const want = state.get(c.key);
    if (want === undefined) continue;
    if (c.kind === "seg") {
      const btn = c.el.querySelectorAll("button")[Number(want)];
      if (btn && btn.getAttribute("aria-pressed") !== "true") {
        btn.click();
        changed++;
      }
    } else if (c.el instanceof HTMLInputElement && c.el.type === "checkbox") {
      if (c.el.checked !== (want === "1")) {
        c.el.click();
        changed++;
      }
    } else if (fieldValue(c.el) !== want) {
      if (c.el instanceof HTMLSelectElement && ![...c.el.options].some((o) => o.value === want)) continue;
      setNative(c.el, want);
      changed++;
    }
  }
  return changed;
}

/** Current page URL carrying the calculator state; other params and the hash stay. */
export function shareUrl(root: HTMLElement | null): string {
  const url = new URL(window.location.href);
  if (root) {
    const enc = encodeState(readState(root));
    if (enc) url.searchParams.set(PARAM, enc);
    else url.searchParams.delete(PARAM);
  }
  return url.toString();
}
