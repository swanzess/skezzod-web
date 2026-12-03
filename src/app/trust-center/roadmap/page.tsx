"use client";

import { useEffect, useState } from "react";
import { api, ApiError, RoadmapResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

export default function RoadmapPage() {
  const [data, setData] = useState<RoadmapResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getRoadmap();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Couldn't load the roadmap right now.");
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
        title="Development roadmap"
        description="What we're building now, and what's planned next — in the order we expect to get to it, not a promise of exact dates."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="text-sm text-muted">Loading…</p>}

      {data && (
        <div className="space-y-5">
          {data.phases.map((phase) => (
            <div key={phase.phase_id} className="rounded-2xl border border-line bg-surface p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-ink">{phase.name}</h2>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    phase.status === "in_progress" ? "bg-brand-soft text-accent" : "bg-ink/5 text-muted"
                  }`}
                >
                  {phase.status === "in_progress" ? "In progress" : "Planned"}
                </span>
              </div>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
                {phase.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
