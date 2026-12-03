"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, VerifyGuide } from "@/lib/api";

export function VerifyGuideClient({ guideId }: { guideId: string }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [guide, setGuide] = useState<VerifyGuide | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/signin");
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const g = await api.getVerifyGuide(guideId);
        if (!cancelled) setGuide(g);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError && err.status === 404
              ? "We couldn't find that guide."
              : err instanceof ApiError
                ? err.message
                : "Couldn't load this guide right now. Please try again."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [guideId, user]);

  if (authLoading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <Link href="/verify" className="text-sm font-semibold text-accent">
        ← Back to Verify
      </Link>

      {loading && <p className="mt-8 text-sm text-muted">Loading…</p>}

      {!loading && (error || !guide) && (
        <p className="mt-8 text-sm text-danger">{error ?? "Something went wrong."}</p>
      )}

      {!loading && guide && (
        <>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Verify</p>
          <h1 className="mt-1.5 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {guide.title}
          </h1>
          <p className="mt-2 text-sm text-muted">{guide.situation}</p>

          <div className="mt-6 flex flex-col gap-3">
            {guide.checklist.map((item) => (
              <div key={item.step_number} className="rounded-2xl border border-line/70 p-5">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-soft text-xs font-bold text-accent">
                    {item.step_number}
                  </span>
                  <div>
                    <p className="text-sm font-bold text-ink">{item.instruction}</p>
                    {item.why && <p className="mt-1 text-sm leading-relaxed text-ink/70">{item.why}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {guide.resources.length > 0 && (
            <>
              <p className="mt-8 text-xs font-bold uppercase tracking-wide text-muted">Official resources</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {guide.resources.map((resource) =>
                  resource.kind === "internal_route" ? (
                    <Link
                      key={resource.label}
                      href={resource.target}
                      className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-accent"
                    >
                      {resource.label} →
                    </Link>
                  ) : (
                    <a
                      key={resource.label}
                      href={resource.target}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full border border-line px-3 py-1.5 text-sm font-semibold text-accent"
                    >
                      {resource.label} ↗
                    </a>
                  )
                )}
              </div>
            </>
          )}

          <div className="mt-8 rounded-2xl bg-soft p-4 text-sm leading-relaxed text-ink">
            {guide.disclaimer}
          </div>

          <Link
            href={`/guide?context_kind=verify_guide&context_id=${encodeURIComponent(guide.guide_id)}`}
            className="mt-4 inline-block text-sm font-semibold text-accent"
          >
            Still unsure? Ask NeriNest Guide about this →
          </Link>
        </>
      )}
    </div>
  );
}
