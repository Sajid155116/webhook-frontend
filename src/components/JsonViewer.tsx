"use client";

import { useMemo, useState, type ReactNode } from "react";

function highlightJson(json: string): ReactNode[] {
  const tokenPattern =
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenPattern.exec(json)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(json.slice(lastIndex, match.index));
    }
    const token = match[0];
    let color = "#0f766e";
    if (token.startsWith('"')) {
      color = token.endsWith(":") ? "#1d4ed8" : "#b45309";
    } else if (token === "true" || token === "false") {
      color = "#7c3aed";
    } else if (token === "null") {
      color = "#64748b";
    }
    nodes.push(
      <span key={key} style={{ color }}>
        {token}
      </span>,
    );
    key += 1;
    lastIndex = match.index + token.length;
  }

  if (lastIndex < json.length) {
    nodes.push(json.slice(lastIndex));
  }
  return nodes;
}

export function JsonViewer({ value }: { value: unknown }) {
  const formatted = useMemo(() => JSON.stringify(value, null, 2), [value]);
  const highlighted = useMemo(() => highlightJson(formatted), [formatted]);
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <p className="text-xs uppercase tracking-wide text-slate-400">JSON payload</p>
        <button type="button" onClick={() => void copy()} className="text-xs text-teal-300">
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-6 text-slate-100">{highlighted}</pre>
    </div>
  );
}
