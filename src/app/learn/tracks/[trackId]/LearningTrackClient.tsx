"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, ApiError, LearningTrack } from "@/lib/api";
import { ListenAndSaveControls } from "@/components/ListenAndSaveControls";

export function LearningTrackClient({ trackId }: { trackId: string }) {
  const [track, setTrack] = useState<LearningTrack | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const t = await api.getLearningTrack(trackId);
        if (!cancelled) setTrack(t);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError && err.status === 404
              ? "We couldn't find that learning track."
              : err instanceof ApiError
                ? err.message
                : "Couldn't load this track right now. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [trackId]);

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <Link href="/learn/tracks" className="text-sm font-semibold text-accent">
        ← Back to Learning Tracks
      </Link>

      {loading && <p className="mt-8 text-sm text-muted">Loading…</p>}
      {error && <p className="mt-8 text-sm font-semibold text-danger">{error}</p>}

      {track && (
        <div className="mt-6">
          <div className="text-3xl">{track.icon}</div>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink">{track.title}</h1>
          <p className="mt-1 text-sm text-muted">{track.tagline}</p>

          <div className="mt-8 space-y-6">
            {track.lessons.map((lesson, i) => (
              <div key={lesson.id} className="rounded-2xl border border-line/70 bg-surface p-6">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">
                  Lesson {i + 1} · {lesson.estimated_minutes} min
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-ink">{lesson.title}</h2>
                <p className="mt-1 text-sm text-muted">{lesson.summary}</p>

                <div className="mt-4 space-y-3">
                  {lesson.body.map((paragraph, pi) => (
                    <p key={pi} className="text-sm leading-relaxed text-ink/90">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="mt-4 rounded-xl bg-bg p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-muted">Key takeaways</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/90">
                    {lesson.key_takeaways.map((k, ki) => (
                      <li key={ki}>{k}</li>
                    ))}
                  </ul>
                </div>

                <ListenAndSaveControls
                  text={[lesson.title, lesson.summary, ...lesson.body, "Key takeaways:", ...lesson.key_takeaways].join("\n\n")}
                  filename={`${lesson.id}.txt`}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
