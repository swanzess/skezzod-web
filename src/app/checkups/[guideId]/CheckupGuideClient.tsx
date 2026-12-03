"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToolkit } from "@/context/ToolkitContext";
import { api, ApiError, CheckupGuide } from "@/lib/api";

export function CheckupGuideClient({ guideId }: { guideId: string }) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { prefs, update } = useToolkit();
  const [guide, setGuide] = useState<CheckupGuide | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyItem, setBusyItem] = useState<string | null>(null);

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
        const g = await api.getCheckupGuide(guideId);
        if (!cancelled) setGuide(g);
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof ApiError && err.status === 404
              ? "We couldn't find that checkup."
              : err instanceof ApiError
                ? err.message
                : "Couldn't load this checkup right now. Please try again."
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

  async function toggle(itemId: string) {
    setBusyItem(itemId);
    try {
      await update({ safety_checklist: { [itemId]: !prefs.safety_checklist[itemId] } });
    } catch {
      // ToolkitContext.update() already rolls the optimistic change back on
      // failure; nothing further to show here beyond the checkbox snapping back.
    } finally {
      setBusyItem(null);
    }
  }

  if (authLoading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const doneCount = guide ? guide.checklist.filter((i) => prefs.safety_checklist[i.item_id]).length : 0;

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <Link href="/checkups" className="text-sm font-semibold text-accent">
        ← Back to Security checkups
      </Link>

      {loading && <p className="mt-8 text-sm text-muted">Loading…</p>}

      {!loading && (error || !guide) && (
        <p className="mt-8 text-sm text-danger">{error ?? "Something went wrong."}</p>
      )}

      {!loading && guide && (
        <>
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Checkup</p>
          <h1 className="mt-1.5 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">
            {guide.title}
          </h1>
          <p className="mt-2 text-sm text-muted">{guide.summary}</p>
          <p className="mt-2 text-xs font-semibold text-muted">
            {doneCount} of {guide.checklist.length} checked off — saved to your account.
          </p>

          <div className="mt-6 flex flex-col divide-y divide-line/50 rounded-2xl border border-line/70">
            {guide.checklist.map((item) => {
              const checked = !!prefs.safety_checklist[item.item_id];
              return (
                <label key={item.item_id} className="flex cursor-pointer items-start gap-4 p-5">
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={busyItem === item.item_id}
                    onChange={() => toggle(item.item_id)}
                    className="mt-1 h-5 w-5 shrink-0 accent-[var(--accent)]"
                  />
                  <div>
                    <p className={`text-sm font-bold ${checked ? "text-muted line-through" : "text-ink"}`}>
                      {item.instruction}
                    </p>
                    {item.why && <p className="mt-1 text-sm leading-relaxed text-ink/70">{item.why}</p>}
                  </div>
                </label>
              );
            })}
          </div>

          {guide.resources.length > 0 && (
            <>
              <p className="mt-8 text-xs font-bold uppercase tracking-wide text-muted">Resources</p>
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
        </>
      )}
    </div>
  );
}
