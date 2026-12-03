"use client";

import { useEffect, useState } from "react";
import { api, ApiError, GlossaryResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

export default function GlossaryPage() {
  const [data, setData] = useState<GlossaryResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getGlossary();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Couldn't load the glossary right now.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="Trust Center"
        title="Safety glossary"
        description="Plain-English definitions for common scam and security terms."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="text-sm text-muted">Loading…</p>}

      {data && (
        <div className="space-y-3">
          {data.terms.map((entry) => (
            <div key={entry.term} className="rounded-2xl border border-line bg-surface p-4">
              <h2 className="font-display text-base font-bold text-ink">{entry.term}</h2>
              <p className="mt-1 text-sm leading-relaxed text-ink">{entry.definition}</p>
            </div>
          ))}
          <p className="text-xs text-muted">{data.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
