"use client";

import { Download } from "lucide-react";
import { track } from "@/lib/track";
import { toCsv, type CsvCell } from "@/lib/csv";

/** Downloads the table shown on the page as a CSV file. Built in the browser; nothing is uploaded. */
export function DownloadCsv({
  filename,
  headers,
  rows,
}: {
  filename: string;
  headers: string[];
  rows: CsvCell[][];
}) {
  function download() {
    const tool = window.location.pathname.split("/").pop();
    track("download", { tool, item: tool, format: "csv" });
    const blob = new Blob(["﻿" + toCsv(headers, rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return (
    <button
      type="button"
      onClick={download}
      className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[var(--rule-strong)] bg-[var(--paper-2)] px-3 py-1.5 text-sm font-medium hover:border-[var(--accent)] transition-colors"
    >
      <Download size={15} className="text-[var(--ink-soft)]" />
      Download CSV
    </button>
  );
}
