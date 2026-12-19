"use client";

import { useState } from "react";

export function CfoSearch() {
  const [query, setQuery] = useState("Which of my 5 companies has the highest cost-to-revenue rate?");
  const [result, setResult] = useState<string | null>(null);

  async function run() {
    const response = await fetch("/api/cfo/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    const json = await response.json();
    setResult(JSON.stringify(json.answer ?? json, null, 2));
  }

  return (
    <section className="card p-6">
      <h2 className="text-2xl">Natural-language AI CFO</h2>
      <textarea
        className="mt-4 min-h-24 w-full rounded-xl border border-white/10 bg-black/30 px-3 py-2"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <button className="btn-primary mt-4" type="button" onClick={run}>
        Ask Veri Clearance
      </button>
      {result ? <pre className="mt-4 overflow-x-auto text-xs text-ivory-muted">{result}</pre> : null}
    </section>
  );
}
