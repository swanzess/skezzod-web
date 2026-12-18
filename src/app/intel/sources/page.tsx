"use client";

import { useEffect, useState } from "react";
import { api, ApiError, SourcesResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

const COUNTRY_LABELS: Record<string, string> = {
  US: "United States",
  GB: "United Kingdom",
  AU: "Australia",
};

export default function IntelSourcesPage() {
  const [data, setData] = useState<SourcesResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getIntelSources();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Couldn't load the source library right now.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="Scam Intelligence"
        title="Our sources"
        description="The outside news sources we read to build the Intelligence feed and Learn tab content, including fraud-prevention agencies in the UK and Australia."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="text-sm text-muted">Loading…</p>}

      {data && (
        <div className="space-y-3">
          {data.sources.map((s) => (
            <a
              key={s.id}
              href={s.homepage_url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-2xl border border-line bg-surface p-4 transition hover:border-accent"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-base font-bold text-ink">{s.label}</h2>
                <div className="flex shrink-0 gap-1.5">
                  <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-semibold text-muted">
                    {COUNTRY_LABELS[s.country] ?? s.country}
                  </span>
                  <span className="rounded-full bg-soft px-2 py-0.5 text-xs font-semibold text-muted">
                    {s.update_method}
                  </span>
                </div>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-ink">{s.description}</p>
              <p className="mt-2 truncate text-xs text-muted">{s.homepage_url}</p>
            </a>
          ))}
          <p className="text-xs text-muted">{data.data_note}</p>
        </div>
      )}
    </div>
  );
}
