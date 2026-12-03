"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useToolkit } from "@/context/ToolkitContext";
import { api, CodewordStatusResponse } from "@/lib/api";
import { SettingRow } from "@/components/SettingRow";

export default function FamilyPhrasePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { prefs, update } = useToolkit();
  const [status, setStatus] = useState<CodewordStatusResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api.getFamilyCodewordStatus().then(setStatus).catch(() => {});
  }, [user]);

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  async function toggleAck() {
    setBusy(true);
    setError(null);
    try {
      await update({ family_phrase_ack: !prefs.family_phrase_ack });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save that.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-ink">Family safety phrase</h1>
      <p className="mt-2 text-sm text-muted">
        A phrase only your family knows, so you can confirm it&apos;s really them on an urgent call — before you
        act on anything they ask.
      </p>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Status</p>
        <p className="mt-1 font-semibold text-ink">
          {status === null ? "Checking…" : status.is_set ? "A phrase is set" : "No phrase set yet"}
        </p>
        <Link
          href="/code-word-check"
          className="mt-4 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90"
        >
          {status?.is_set ? "Manage your phrase" : "Set up your phrase"} →
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <SettingRow
          label="I've talked this through with my family"
          description="A quick acknowledgment for your own tracking — not required to use the phrase itself."
          checked={prefs.family_phrase_ack}
          disabled={busy}
          onToggle={toggleAck}
        />
      </div>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}
