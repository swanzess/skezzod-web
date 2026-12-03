"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, SafetyAssistScenario } from "@/lib/api";

export function SafetyAssistScenarioClient({ scenarioId }: { scenarioId: string }) {
  const [scenario, setScenario] = useState<SafetyAssistScenario | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const s = await api.getSafetyAssistScenario(scenarioId);
        if (!cancelled) setScenario(s);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError && err.status === 404
              ? "We couldn't find that scenario."
              : err instanceof ApiError
                ? err.message
                : "Couldn't load this guidance right now. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [scenarioId]);

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <Link href="/safety-assist" className="text-sm font-semibold text-accent">
        ← Back to Safety Assist
      </Link>

      {loading && <p className="mt-8 text-sm text-muted">Loading…</p>}

      {!loading && (error || !scenario) && (
        <p className="mt-8 text-sm text-danger">{error ?? "Something went wrong."}</p>
      )}

      {!loading && scenario && (
        <>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Safety Assist</p>
          <h1 className="mt-1.5 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {scenario.title}
          </h1>
          <p className="mt-2 text-sm text-muted">{scenario.situation}</p>

          <div className="mt-6 flex flex-col gap-3">
            {scenario.steps.map((step) => (
              <div key={step.step_number} className="rounded-2xl border border-line/70 p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft text-xs font-bold text-accent">
                    {step.step_number}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{step.instruction}</p>
                    {step.why && <p className="mt-1 text-sm leading-relaxed text-ink/70">{step.why}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {scenario.related.length > 0 && (
            <>
              <p className="mt-8 text-xs font-bold uppercase tracking-wide text-muted">Also useful right now</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {scenario.related.map((link) =>
                  link.kind === "internal_route" ? (
                    <Link
                      key={link.label}
                      href={link.target}
                      className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-accent"
                    >
                      {link.label} →
                    </Link>
                  ) : (
                    <a
                      key={link.label}
                      href={link.kind === "phone" ? `tel:${link.target}` : link.target}
                      target={link.kind === "external_url" ? "_blank" : undefined}
                      rel={link.kind === "external_url" ? "noopener noreferrer" : undefined}
                      className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-accent"
                    >
                      {link.label} ↗
                    </a>
                  )
                )}
              </div>
            </>
          )}

          <div className="mt-8 rounded-2xl bg-danger-soft p-4 text-sm leading-relaxed text-ink">
            {scenario.disclaimer}
          </div>
        </>
      )}
    </div>
  );
}
