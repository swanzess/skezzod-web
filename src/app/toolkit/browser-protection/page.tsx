"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function BrowserProtectionPage() {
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
      <h1 className="font-display text-3xl font-bold text-accent">Browser protection</h1>
      <p className="mt-2 text-sm text-muted">
        A browser extension that flags risky sites and phishing pages as you browse — before you type anything
        into them.
      </p>

      <div className="mt-6 rounded-2xl border border-dashed border-line p-6">
        <span className="rounded-full bg-soft/40 px-3 py-1 text-xs font-bold uppercase tracking-wide text-muted">
          Not yet available
        </span>
        <p className="mt-3 text-sm text-ink/80">
          This needs a NeriNest browser extension published to the Chrome Web Store (and equivalents for other
          browsers) — that&apos;s a separate piece of software with its own release process, so it isn&apos;t
          something that can be turned on from inside the app itself. We&apos;ll link it here the moment it
          ships.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-line/70 p-6">
        <p className="font-display text-lg font-bold text-accent">In the meantime</p>
        <p className="mt-2 text-sm text-muted">
          You can paste any suspicious link straight into Check it and get the same risk analysis — domain age,
          SSL, blacklist status, and typosquat detection — without waiting on a browser install.
        </p>
        <Link
          href="/check"
          className="mt-4 inline-block rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90"
        >
          Check a link now →
        </Link>
      </div>
    </div>
  );
}
