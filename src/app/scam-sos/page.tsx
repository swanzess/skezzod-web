"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeading } from "@/components/PageHeading";
import { api, ApiError, ScamSosResponse } from "@/lib/api";

const URGENCY_STYLE: Record<string, { label: string; color: string }> = {
  immediate: { label: "Right now", color: "var(--danger)" },
  today: { label: "Today", color: "#B45309" },
  normal: { label: "No rush", color: "var(--muted)" },
};

/**
 * NeriNest Scam SOS — Phase 2, Milestone 2.4.
 *
 * A single, public triage entry point for "something feels wrong — where
 * do I actually go?" It never re-implements Safety Assist, Verify,
 * Recovery Guide, the Reporting Directory, or Incident tracking — it's
 * pure wayfinding into those already-built features. Deliberately public,
 * same reasoning as Safety Assist/Reporting Directory: someone mid-scam
 * needs this before signing up for anything, not after.
 */
export default function ScamSosPage() {
  const [data, setData] = useState<ScamSosResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getScamSos();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load this page right now. Please try again.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest Ultimate / proposed"
        title="🆘 Scam SOS"
        description="Not sure where to start? Tell us what's going on and we'll point you to the right place."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !data && <p className="text-sm text-muted">Loading…</p>}

      {data && (
        <div className="space-y-3">
          {data.options.map((opt) => {
            const urgency = URGENCY_STYLE[opt.urgency] ?? URGENCY_STYLE.normal;
            const content = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-display text-base font-bold text-ink">{opt.title}</p>
                  <span
                    className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold"
                    style={{
                      color: urgency.color,
                      backgroundColor: `color-mix(in srgb, ${urgency.color} 12%, transparent)`,
                    }}
                  >
                    {urgency.label}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-muted">{opt.situation}</p>
                <p className="mt-3 text-sm font-semibold text-accent">{opt.target_label} →</p>
              </>
            );
            const cardClass =
              "block rounded-2xl border border-line bg-surface p-5 transition hover:border-accent hover:bg-soft/40";
            return opt.kind === "internal_route" ? (
              <Link key={opt.option_id} href={opt.target} className={cardClass}>
                {content}
              </Link>
            ) : (
              <a
                key={opt.option_id}
                href={opt.kind === "phone" ? `tel:${opt.target}` : opt.target}
                target={opt.kind === "external_url" ? "_blank" : undefined}
                rel={opt.kind === "external_url" ? "noopener noreferrer" : undefined}
                className={cardClass}
              >
                {content}
              </a>
            );
          })}

          <p className="mt-2 text-xs text-muted">{data.disclaimer}</p>
        </div>
      )}
    </div>
  );
}
