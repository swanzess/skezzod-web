"use client";

import { useEffect, useState } from "react";
import { api, ApiError, SafetyAssistScenarioSummary } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { EnhancementTile } from "@/components/EnhancementTile";

/**
 * NeriNest Safety Assist — picker hub.
 *
 * Deliberately public: no auth redirect, unlike /check-center. Item 4 of the
 * 2026-12-02 sign-off requires "free, no registration barrier" — someone in
 * the middle of an urgent situation shouldn't have to sign in first.
 */
export default function SafetyAssistHubPage() {
  const [scenarios, setScenarios] = useState<SafetyAssistScenarioSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api.listSafetyAssistScenarios();
        if (!cancelled) setScenarios(list);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load Safety Assist right now. Please try again.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest Ultimate / next generation"
        title="NeriNest Safety Assist"
        description="Something doesn't feel right, right now? Pick what's happening for immediate, step-by-step guidance."
      />

      <div className="mb-6 rounded-2xl bg-danger-soft p-4 text-sm leading-relaxed text-ink">
        This is automated, scripted guidance, not a human responder or an emergency service. If you&apos;re in
        immediate danger, call 911 (or your local emergency number).
      </div>

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!error && !scenarios && <p className="text-sm text-muted">Loading…</p>}

      {scenarios && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {scenarios.map((s) => (
            <EnhancementTile
              key={s.scenario_id}
              href={`/safety-assist/${s.scenario_id}`}
              eyebrow="Safety Assist"
              title={s.title}
              description={s.situation}
            />
          ))}
        </div>
      )}
    </div>
  );
}
