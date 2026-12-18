"use client";

import { useEffect, useState } from "react";
import { api, ApiError, EngineStatusResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

export default function IntelEngineStatusPage() {
  const [data, setData] = useState<EngineStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getIntelEngineStatus();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Couldn't load engine status right now.");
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
        title="Engine status"
        description="What's actually happened in the last scheduled ingest run — computed from a real recorded run, not a marketing claim."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="text-sm text-muted">Loading…</p>}

      {data && !data.has_run && (
        <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-ink">{data.data_note}</p>
      )}

      {data && data.has_run && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">Last run</p>
            <p className="mt-1 text-sm text-ink">{data.last_run_at ?? "unknown time"}</p>
            <p className="mt-1 text-sm text-muted">{data.total_new_last_run} new item(s) stored</p>
          </div>

          {data.sources.map((s) => (
            <div key={s.id} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-base font-bold text-ink">{s.label}</h2>
                <span
                  className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                    s.errored ? "bg-danger/10 text-danger" : "bg-green-100 text-green-800"
                  }`}
                >
                  {s.errored ? "Errored last run" : "OK"}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">
                {s.fetched} fetched · {s.relevant} relevant · {s.new} new
              </p>
            </div>
          ))}
          <p className="text-xs text-muted">{data.data_note}</p>
        </div>
      )}
    </div>
  );
}
