export type PageSource = { label: string; url: string };

/** Visible, dated source list for template pages that do not use CalcShell. */
export function PageSources({
  sources,
  note,
  reviewed = { iso: "2026-12-10", label: "10 December 2026" },
}: {
  sources: PageSource[];
  note: string;
  reviewed?: { iso: string; label: string };
}) {
  return (
    <section className="mt-10" aria-labelledby="page-sources">
      <h2 id="page-sources" className="text-xl font-semibold">
        Sources
      </h2>
      <p className="mt-2 text-sm text-[var(--ink-soft)] leading-relaxed">{note}</p>
      <ul className="mt-3 space-y-1.5 text-sm">
        {sources.map((s) => (
          <li key={s.url}>
            <a href={s.url} rel="noopener" target="_blank" className="prose-link">
              {s.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-[var(--ink-soft)]">
        Figures last reviewed <time dateTime={reviewed.iso}>{reviewed.label}</time>.
      </p>
    </section>
  );
}
