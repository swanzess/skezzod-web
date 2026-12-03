"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function ShareToNerinestPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Share to NeriNest</h1>
      <p className="mt-2 text-sm text-muted">
        Bring a suspicious message or link straight into Check it, from wherever you found it.
      </p>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <p className="font-display text-lg font-bold text-accent">On the web, right now</p>
        <p className="mt-2 text-sm text-ink/80">
          Copy the suspicious text or link — without opening it — and paste it into Check it.
        </p>
        <Link
          href="/check"
          className="mt-4 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90"
        >
          Open Check it →
        </Link>
      </div>

      <div className="mt-6 rounded-2xl border border-dashed border-line p-6">
        <span className="rounded-full bg-soft/40 px-3 py-1 text-xs font-bold uppercase tracking-wide text-muted">
          Not yet available
        </span>
        <p className="mt-3 text-sm text-ink/80">
          On a phone, this would let you pick <strong>Share → NeriNest</strong> straight from another app (Messages,
          Mail, your browser) without copy-pasting. That requires registering NeriNest as a share target in a
          native mobile build — it can&apos;t be added to a web page, and it isn&apos;t active in the current app
          build yet.
        </p>
      </div>
    </div>
  );
}
