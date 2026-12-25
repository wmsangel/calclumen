"use client";

import { useState } from "react";
import { Download, Image as ImageIcon, Printer } from "lucide-react";
import { track } from "@/lib/track";
import { toCsv } from "@/lib/csv";
import type { ChartSheet } from "@/lib/charts";

/** Printable conversion sheets: pick a sheet, then print / save as PDF, download PNG or CSV. Built in the browser; nothing is uploaded. */
export function ChartSheets({ sheets, slug }: { sheets: ChartSheet[]; slug: string }) {
  const [i, setI] = useState(0);
  const sheet = sheets[i];

  const btn =
    "no-print inline-flex items-center gap-1.5 rounded-lg border border-[var(--rule-strong)] bg-[var(--paper-2)] px-3 py-1.5 text-sm font-medium hover:border-[var(--accent)] transition-colors";

  function pick(n: number) {
    setI(n);
    track("tool_used", { tool: "charts", item: `${slug}:${sheets[n].id}` });
  }

  function printSheet() {
    track("print", { tool: "charts", item: `${slug}:${sheet.id}` });
    window.print();
  }

  function save(blob: Blob, name: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadCsv() {
    track("download", { tool: "charts", item: `${slug}:${sheet.id}`, format: "csv" });
    save(
      new Blob(["﻿" + toCsv([sheet.headers[0], sheet.headers[1]], sheet.rows)], { type: "text/csv;charset=utf-8" }),
      `${slug}-${sheet.id}.csv`,
    );
  }

  function downloadPng() {
    track("download", { tool: "charts", item: `${slug}:${sheet.id}`, format: "png" });
    const cols = Math.ceil(sheet.rows.length / 50);
    const perCol = Math.ceil(sheet.rows.length / cols);
    const colW = 300;
    const rowH = 28;
    const pad = 40;
    const headH = 90;
    const w = pad * 2 + colW * cols;
    const h = headH + perCol * rowH + 70;
    const scale = 2;
    const c = document.createElement("canvas");
    c.width = w * scale;
    c.height = h * scale;
    const g = c.getContext("2d");
    if (!g) return;
    g.scale(scale, scale);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#20201e";
    g.font = "bold 26px system-ui, sans-serif";
    g.fillText(sheet.title, pad, 52);
    for (let k = 0; k < cols; k++) {
      const x = pad + k * colW;
      g.fillStyle = "#5b63e6";
      g.font = "bold 16px system-ui, sans-serif";
      g.fillText(sheet.headers[0], x, headH - 8);
      g.fillText(sheet.headers[1], x + 130, headH - 8);
      g.fillRect(x, headH, colW - 40, 2);
      sheet.rows.slice(k * perCol, (k + 1) * perCol).forEach((r, n) => {
        const y = headH + 20 + n * rowH;
        if (n % 2 === 1) {
          g.fillStyle = "#f3f2ef";
          g.fillRect(x - 6, y - 19, colW - 28, rowH);
        }
        g.fillStyle = "#20201e";
        g.font = "16px system-ui, sans-serif";
        g.fillText(r[0], x, y);
        g.fillText(r[1], x + 130, y);
      });
    }
    g.fillStyle = "#6b6b66";
    g.font = "13px system-ui, sans-serif";
    g.fillText("calclumen.com · factors: NIST Guide to the SI, Appendix B", pad, h - 26);
    c.toBlob((b) => b && save(b, `${slug}-${sheet.id}.png`), "image/png");
  }

  const cols = Math.ceil(sheet.rows.length / 50);
  const perCol = Math.ceil(sheet.rows.length / cols);

  return (
    <div>
      <div className="no-print flex flex-wrap gap-2" role="tablist" aria-label="Chart sheets">
        {sheets.map((s, n) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={n === i}
            onClick={() => pick(n)}
            className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              n === i
                ? "border-[var(--accent)] bg-[var(--paper-2)] text-[var(--ink)]"
                : "border-[var(--rule-strong)] text-[var(--ink-soft)] hover:border-[var(--accent)]"
            }`}
          >
            Sheet {n + 1}
          </button>
        ))}
      </div>

      <div className="no-print mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={printSheet} className={btn}>
          <Printer size={15} className="text-[var(--ink-soft)]" />
          Print or save as PDF
        </button>
        <button type="button" onClick={downloadPng} className={btn}>
          <ImageIcon size={15} className="text-[var(--ink-soft)]" />
          Download PNG
        </button>
        <button type="button" onClick={downloadCsv} className={btn}>
          <Download size={15} className="text-[var(--ink-soft)]" />
          Download CSV
        </button>
      </div>

      <section className="chart-print mt-6" aria-label={sheet.title}>
        <h2 className="text-xl font-semibold">{sheet.title}</h2>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">{sheet.caption}</p>
        <div className="mt-4 grid gap-x-8 gap-y-6" style={{ gridTemplateColumns: `repeat(${Math.min(cols, 3)}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }, (_, k) => (
            <table key={k} className="w-full text-sm tabular-nums">
              <thead>
                <tr className="text-left text-[var(--ink-soft)]">
                  <th className="py-1 font-medium">{sheet.headers[0]}</th>
                  <th className="py-1 font-medium">{sheet.headers[1]}</th>
                </tr>
              </thead>
              <tbody>
                {sheet.rows.slice(k * perCol, (k + 1) * perCol).map((r) => (
                  <tr key={r[0]} className="border-t border-[var(--rule)]">
                    <td className="py-0.5">{r[0]}</td>
                    <td className="py-0.5">{r[1]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ))}
        </div>
      </section>
    </div>
  );
}
