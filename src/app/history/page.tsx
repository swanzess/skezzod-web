"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, HistoryItem } from "@/lib/api";

const VERDICT_STYLE: Record<string, { bg: string; fg: string }> = {
  SCAM: { bg: "var(--danger-soft)", fg: "var(--danger)" },
  SUSPICIOUS: { bg: "#FFF4E5", fg: "#B45309" },
  LEGIT: { bg: "#EAF6EE", fg: "#1A7A4A" },
  UNKNOWN: { bg: "#F1F1F4", fg: "#51525C" },
};

const KIND_LABEL: Record<string, string> = {
  message: "Message",
  media: "Photo/video",
  phone: "Phone number",
};

export default function HistoryPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  async function load() {
    try {
      const res = await api.listHistory(100);
      setItems(res.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not load your check history.");
    }
  }

  useEffect(() => {
    // A legitimate data-fetch effect (loads this page's data once a
    // signed-in user is known), not the derived-state anti-pattern this
    // repo's lint rule otherwise targets.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (user) load();
  }, [user]);

  async function removeOne(id: string) {
    setItems((cur) => cur?.filter((i) => i.id !== id) ?? cur);
    try {
      await api.deleteHistoryEntry(id);
    } catch {
      load();
    }
  }

  async function clearAll() {
    setClearing(true);
    try {
      await api.clearHistory();
      setItems([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not clear your history.");
    } finally {
      setClearing(false);
    }
  }

  if (loading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Personal security</p>
      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-ink">Check history</h1>
        {items && items.length > 0 && (
          <button
            onClick={clearAll}
            disabled={clearing}
            className="text-xs font-semibold text-muted hover:text-danger disabled:opacity-50"
          >
            {clearing ? "Clearing…" : "Clear all"}
          </button>
        )}
      </div>
      <p className="mt-2 text-sm text-muted">
        Every message, photo/video, and phone number you&apos;ve run through{" "}
        <Link href="/check" className="font-semibold text-accent">
          Check it
        </Link>
        , with the verdict you got — never the message itself.
      </p>

      {error && <p className="mt-6 text-sm font-semibold text-danger">{error}</p>}

      <div className="mt-8 flex flex-col gap-3">
        {items === null && <p className="text-sm text-muted">Loading…</p>}
        {items !== null && items.length === 0 && (
          <p className="text-sm text-muted">
            Nothing here yet — verdicts from{" "}
            <Link href="/check" className="font-semibold text-accent">
              Check it
            </Link>{" "}
            will show up here.
          </p>
        )}
        {items?.map((item) => {
          const style = VERDICT_STYLE[item.verdict] ?? VERDICT_STYLE.UNKNOWN;
          return (
            <div key={item.id} className="flex items-center justify-between gap-3 rounded-2xl border border-line/70 p-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="rounded-full px-3 py-1 text-xs font-bold"
                    style={{ backgroundColor: style.bg, color: style.fg }}
                  >
                    {item.verdict}
                  </span>
                  <span className="text-xs font-semibold text-muted">{KIND_LABEL[item.kind] ?? item.kind}</span>
                </div>
                {item.summary && <p className="mt-1 truncate text-sm text-ink/80">{item.summary}</p>}
                <p className="mt-0.5 text-xs text-muted">{new Date(item.created_at).toLocaleString()}</p>
              </div>
              <button
                onClick={() => removeOne(item.id)}
                className="shrink-0 text-xs font-semibold text-muted hover:text-danger"
              >
                Delete
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
