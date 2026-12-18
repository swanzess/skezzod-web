"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, LearningJourneyResponse } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

export default function LearningJourneyPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [journey, setJourney] = useState<LearningJourneyResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const j = await api.getLearningJourney();
        if (!cancelled) setJourney(j);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load your learning journey right now.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (loading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="Learn"
        title="My learning journey"
        description="Your real progress inside NeriNest — not an accredited certification, just a record of what you've actually completed."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!journey && !error && <p className="mt-6 text-sm text-muted">Loading…</p>}

      {journey && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-line/70 bg-surface p-4 text-center">
              <p className="font-display text-2xl font-bold text-accent">{journey.guard_score}</p>
              <p className="mt-1 text-xs text-muted">Guard Score</p>
            </div>
            <div className="rounded-2xl border border-line/70 bg-surface p-4 text-center">
              <p className="font-display text-2xl font-bold text-accent">{journey.streak_days}</p>
              <p className="mt-1 text-xs text-muted">Day streak</p>
            </div>
            <div className="rounded-2xl border border-line/70 bg-surface p-4 text-center">
              <p className="font-display text-2xl font-bold text-accent">{journey.days_active_this_month}</p>
              <p className="mt-1 text-xs text-muted">Active days this month</p>
            </div>
            <div className="rounded-2xl border border-line/70 bg-surface p-4 text-center">
              <p className="font-display text-2xl font-bold text-accent">{journey.completions_this_month}</p>
              <p className="mt-1 text-xs text-muted">Lessons this month</p>
            </div>
          </div>

          <h2 className="mt-8 font-display text-lg font-bold text-ink">Recent activity</h2>
          {journey.recent_events.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              Nothing completed yet — finish a daily lesson, quiz, or video to start your history.
            </p>
          ) : (
            <div className="mt-3 space-y-2">
              {journey.recent_events.map((e, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl border border-line/70 bg-surface px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold capitalize text-ink">{e.lesson_type}</p>
                    <p className="text-xs text-muted">{e.date}</p>
                  </div>
                  <p className="text-sm font-bold text-accent">+{e.guard_score_delta}</p>
                </div>
              ))}
            </div>
          )}

          <p className="mt-8 text-xs text-muted">{journey.disclaimer}</p>
        </>
      )}
    </div>
  );
}
