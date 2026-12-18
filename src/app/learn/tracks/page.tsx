"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, LearningTrackSummary } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";

export default function LearningTracksPage() {
  const [tracks, setTracks] = useState<LearningTrackSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await api.listLearningTracks();
        if (!cancelled) setTracks(list);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "Couldn't load Learning Tracks right now.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="Learn"
        title="Learning Tracks"
        description="Five short courses: AI literacy, digital safety foundations, a senior-focused academy, real-pattern stories, and scam psychology."
      />

      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      {!tracks && !error && <p className="text-sm text-muted">Loading…</p>}

      {tracks && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {tracks.map((t) => (
            <Link
              key={t.track_id}
              href={`/learn/tracks/${t.track_id}`}
              className="rounded-2xl border border-line/70 bg-surface p-5 transition hover:border-accent"
            >
              <div className="text-2xl">{t.icon}</div>
              <p className="mt-2 font-display text-lg font-bold text-ink">{t.title}</p>
              <p className="mt-1 text-sm text-muted">{t.tagline}</p>
              <p className="mt-2 text-xs font-semibold text-accent">{t.lesson_count} lessons</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
