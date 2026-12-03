"use client";

import { useEffect, useState } from "react";
import { api, ApiError, ServiceStatusResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

const STATUS_COLOR: Record<string, string> = {
  live: "bg-green-100 text-green-800",
};

function statusClasses(status: string) {
  return STATUS_COLOR[status] ?? "bg-ink/5 text-muted";
}

export default function ServiceStatusPage() {
  const [data, setData] = useState<ServiceStatusResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getServiceStatus();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(err instanceof ApiError ? err.message : "Couldn't load service status right now.");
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
        title="Service status"
        description="What's actually live today — computed from our own configuration, not a marketing claim."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="text-sm text-muted">Loading…</p>}

      {data && (
        <div className="space-y-3">
          {data.items.map((item) => (
            <div key={item.name} className="rounded-2xl border border-line bg-surface p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-base font-bold text-ink">{item.name}</h2>
                <span className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusClasses(item.status)}`}>
                  {item.status}
                </span>
              </div>
              <p className="mt-1 text-sm leading-relaxed text-ink">{item.note}</p>
            </div>
          ))}
          <p className="text-xs text-muted">
            Last reviewed {data.last_reviewed}. {data.disclaimer}
          </p>
        </div>
      )}
    </div>
  );
}
