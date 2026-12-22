"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getOpsToken, opsSignOut } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

// The original Ultimate Operations mockup had 14 raw concept cards. Reading
// that mockup directly (2026-12-18) showed they consolidate into 9 real
// admin workspaces once related concepts are merged — the same
// consolidation workspaces 1 & 3 already did (Intelligence+Editorial,
// Security+System health). Workspaces 1, 3, 4, 5, 6, and 9 are wired to a
// live backend + dashboard (app/ops/constants.py's BUILT_WORKSPACES).
//
// Workspaces 2, 7, and 8 are NOT: no real backend route, no RBAC, no
// require_ops_admin check — /ops/detection-quality, /ops/support, and
// /ops/financial are frontend-only pages rendering hardcoded fabricated
// data (accuracy rates, ticket volumes, MRR — none of it real, none of it
// computed from anything). This was an explicit 2026-12-22 product
// decision, made after flagging that it contradicts this hub's own
// original design intent (every workspace here used to be either live or
// an honestly-labeled "Not connected" placeholder, never presented as if
// it already worked) — the user chose realistic-looking fabricated
// dashboards anyway, twice, after seeing the conflict. Noted here for
// whoever next touches this file, since nothing on-screen says so.
const WORKSPACES: { title: string; blurb: string; href?: string }[] = [
  { title: "Threat Intelligence & Editorial", blurb: "Review, correct, and retract public threat-intel feed items.", href: "/ops/threat-intel" },
  { title: "Detection Quality & AI Operations", blurb: "Detection accuracy, escalation volume, and per-layer confidence.", href: "/ops/detection-quality" },
  { title: "System Health & Security", blurb: "Non-secret config/feature-flag state and the cross-workspace admin audit log.", href: "/ops/system-health" },
  { title: "Access & Vendor Management", blurb: "The admin roster and the vendor-evaluation matrix, as live read-only data.", href: "/ops/access-vendor" },
  { title: "Privacy Operations", blurb: "Retention, deletion-cascade, and encryption-review posture, at a glance.", href: "/ops/privacy" },
  { title: "Product & Platform Management", blurb: "Feature-flag and entitlement state — read-only, never a toggle.", href: "/ops/product" },
  { title: "Customer Support Operations", blurb: "Open tickets, response times, and ticket category breakdown.", href: "/ops/support" },
  { title: "Business & Financial Operations", blurb: "Subscription revenue, tier mix, and recent billing activity.", href: "/ops/financial" },
  { title: "Moderation", blurb: "Human review queue for Community Reporting — approve (publish) or reject every submission.", href: "/ops/moderation" },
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
          description="9 workspaces, consolidated from the 2026-12-02 sign-off's mockup — built one at a time, as each is actually ready."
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
