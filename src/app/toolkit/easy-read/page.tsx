"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useToolkit } from "@/context/ToolkitContext";

export default function EasyReadPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { prefs, update } = useToolkit();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  async function toggle() {
    setBusy(true);
    setError(null);
    try {
      await update({ easy_read: !prefs.easy_read });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that setting.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Easy-read mode</h1>
      <p className="mt-2 text-sm text-muted">
        Larger text, roomier spacing, and bigger buttons across all of NeriNest — not just this page.
      </p>

      <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl border border-line/70 p-6">
        <div>
          <p className="text-sm font-semibold text-ink">Easy-read mode</p>
          <p className="mt-0.5 text-xs text-muted">
            {prefs.easy_read ? "On — applied everywhere in the app." : "Off — the regular type size."}
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={prefs.easy_read}
          disabled={busy}
          onClick={toggle}
          className={`relative h-8 w-14 shrink-0 rounded-full transition disabled:opacity-50 ${
            prefs.easy_read ? "bg-accent" : "bg-line"
          }`}
        >
          <span
            className={`absolute top-1 h-6 w-6 rounded-full bg-surface shadow transition ${
              prefs.easy_read ? "left-7" : "left-1"
            }`}
          />
        </button>
      </div>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

      <div className="mt-8 rounded-2xl border border-dashed border-line p-6">
        <p className="text-sm font-semibold text-ink">What this looks like</p>
        <p className="mt-2 text-sm text-ink/80">
          This is sample text, shown at the app&apos;s current type size. Toggle easy-read mode above and this
          text — and every page in the app — gets larger right away.
        </p>
      </div>
    </div>
  );
}
