"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getOpsToken, opsSignOut } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

// The 14-workspace registry from the original Ultimate Operations mockup.
// Only the first two are actually wired to a live backend + dashboard
// (app/ops/constants.py's BUILT_WORKSPACES) — the rest are named here only
// so the hub is honest about what the full Operations Center will
// eventually cover, exactly like the mockup's own "Not connected" tiles,
// never presented as if they already work.
const WORKSPACES: { title: string; blurb: string; href?: string }[] = [
  { title: "Threat Intelligence & Editorial", blurb: "Review, correct, and retract public threat-intel feed items.", href: "/ops/threat-intel" },
  { title: "AI Management", blurb: "Not built yet." },
  { title: "Detection Quality & AI", blurb: "Not built yet — deferred pending real-world detection telemetry." },
  { title: "Customer Support", blurb: "Not built yet." },
  { title: "System Health & Security", blurb: "Non-secret config/feature-flag state and the cross-workspace admin audit log.", href: "/ops/system-health" },
  { title: "Privacy", blurb: "Not built yet." },
  { title: "Moderation", blurb: "Not built yet." },
  { title: "Business Analytics", blurb: "Not built yet." },
  { title: "Financial Operations", blurb: "Not built yet." },
  { title: "Product Management", blurb: "Not built yet." },
  { title: "Access Management", blurb: "Not built yet." },
  { title: "Vendor Management", blurb: "Not built yet." },
];

export default function OpsHubPage() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let active = true;
    getOpsToken().then((token) => {
      if (!active) return;
      if (!token) {
        router.replace("/ops/signin");
        return;
      }
      setSignedIn(true);
      setChecked(true);
    });
    return () => {
      active = false;
    };
  }, [router]);

  if (!checked || !signedIn) {
    return <div className="mx-auto flex min-h-[40vh] max-w-5xl items-center px-5 text-sm text-muted">Checking your session…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeading
          eyebrow="NeriNest / Internal"
          title="Operations Center"
          description="14 workspaces total, per the 2026-12-02 sign-off — built one at a time, as each is actually ready."
        />
        <button
          onClick={() => {
            opsSignOut();
            router.replace("/ops/signin");
          }}
          className="rounded-full border border-line px-4 py-2 text-xs font-bold text-muted hover:text-ink"
        >
          Sign out
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {WORKSPACES.map((w) =>
          w.href ? (
            <Link
              key={w.title}
              href={w.href}
              className="rounded-2xl border border-line/70 bg-surface p-5 transition hover:border-accent"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-accent">Live</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{w.title}</p>
              <p className="mt-1 text-sm text-muted">{w.blurb}</p>
            </Link>
          ) : (
            <div key={w.title} className="rounded-2xl border border-dashed border-line/60 bg-surface/50 p-5 opacity-60">
              <p className="text-xs font-bold uppercase tracking-wide text-muted">Not connected</p>
              <p className="mt-1 font-display text-lg font-bold text-ink">{w.title}</p>
              <p className="mt-1 text-sm text-muted">{w.blurb}</p>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
