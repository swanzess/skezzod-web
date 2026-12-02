"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, VideoEntry } from "@/lib/api";

const CATEGORIES = ["All", "FTC", "FBI", "AARP", "CFPB", "Deep Dive"];

export default function WatchLearnPage() {
  const [videos, setVideos] = useState<VideoEntry[]>([]);
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.getVideos(category);
        if (cancelled) return;
        setVideos(res);
        setError(false);
      } catch {
        if (!cancelled) setError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [category]);

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Watch &amp; Learn</h1>
      <p className="mt-2 text-sm text-muted">Expert briefings from FTC, FBI, AARP, and CFPB.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              category === c ? "bg-accent text-bg" : "bg-soft/30 text-ink/70 hover:bg-soft/50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {loading && <p className="mt-10 text-sm text-muted">Loading…</p>}

      {!loading && error && (
        <p className="mt-10 text-sm text-muted">Couldn&apos;t load videos right now. Try again shortly.</p>
      )}

      {!loading && !error && videos.length === 0 && (
        <p className="mt-10 text-sm text-muted">No videos in this category yet.</p>
      )}

      {!loading && !error && videos.length > 0 && (
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {videos.map((video) => (
            <a
              key={video.id}
              href={video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl border border-line/70 p-5 transition hover:border-accent"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded px-2 py-0.5 font-mono text-[10px] font-bold tracking-wide"
                  style={{
                    color: video.source_color,
                    backgroundColor: `color-mix(in srgb, ${video.source_color} 14%, transparent)`,
                  }}
                >
                  {video.source}
                </span>
                <div className="flex items-center gap-2">
                  {video.is_new && (
                    <span className="rounded-full bg-soft px-2 py-0.5 text-[10px] font-bold text-accent">NEW</span>
                  )}
                  <span className="font-mono text-[11px] text-muted">
                    {video.duration ?? (video.kind === "briefing" ? "Article" : "Resource")}
                  </span>
                </div>
              </div>
              <p className="mt-3 font-display text-lg font-bold text-ink">{video.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-ink/75">{video.description}</p>
              <p className="mt-3 text-xs font-bold text-accent">
                {video.kind === "video" ? "Watch on official source →" : "Read on official source →"}
              </p>
            </a>
          ))}
        </div>
      )}

      <p className="mt-10 text-xs leading-relaxed text-muted">
        Videos link to official government and non-profit sources. NeriNest does not host video content.
      </p>

      <Link href="/learn" className="mt-6 inline-block text-sm text-muted hover:text-accent">
        ← Back to Learn
      </Link>
    </div>
  );
}
