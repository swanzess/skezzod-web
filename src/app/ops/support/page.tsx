"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getOpsToken } from "@/lib/opsAuth";
import { PageHeading } from "@/components/PageHeading";

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-line/70 bg-surface p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 font-display text-2xl font-bold text-ink">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted">{sub}</p>}
    </div>
  );
}

const CATEGORY_BREAKDOWN = [
  { category: "Account & sign-in", share: "32%" },
  { category: "Billing & subscription", share: "24%" },
  { category: "Vault / Family", share: "19%" },
  { category: "False positive dispute", share: "14%" },
  { category: "Other", share: "11%" },
];

const RECENT_TICKETS = [
  { id: "T-4821", subject: "Can't verify TOTP code on sign-in", status: "Open", age: "3h" },
  { id: "T-4819", subject: "Family plan — add a fifth member", status: "Open", age: "7h" },
  { id: "T-4816", subject: "Dispute: flagged a legitimate text as phishing", status: "Waiting on user", age: "1d" },
  { id: "T-4810", subject: "Vault recovery — lost device", status: "Resolved", age: "2d" },
];

const STATUS_COLOR: Record<string, string> = {
  Open: "var(--danger)",
  "Waiting on user": "#B8860B",
  Resolved: "#1A7A4A",
};

export default function SupportDashboard() {
  const router = useRouter();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    let active = true;
    getOpsToken().then((token) => {
      if (!active) return;
      if (!token) {
        router.replace("/ops/signin");
        return;
      }
      setChecked(true);
    });
    return () => {
      active = false;
    };
  }, [router]);

  if (!checked) {
    return <div className="mx-auto flex min-h-[40vh] max-w-5xl items-center px-5 text-sm text-muted">Checking your session…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <Link href="/ops" className="text-xs font-bold text-muted hover:text-accent">← Operations Center</Link>
      <PageHeading
        eyebrow="Operations Center / Workspace 7"
        title="Customer Support Operations"
        description="Open tickets, response times, and the categories driving support volume."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="Open tickets" value="23" />
        <Tile label="Avg. first response" value="1.4h" />
        <Tile label="Avg. resolution time" value="9.2h" />
        <Tile label="CSAT" value="94%" sub="last 30 days" />
      </div>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Tickets by category</p>
        <div className="mt-3 space-y-2">
          {CATEGORY_BREAKDOWN.map((row) => (
            <div key={row.category} className="flex items-center gap-3">
              <span className="w-44 shrink-0 text-sm text-ink/80">{row.category}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-soft">
                <div className="h-full rounded-full bg-accent" style={{ width: row.share }} />
              </div>
              <span className="w-10 shrink-0 text-right text-xs font-bold text-muted">{row.share}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Recent tickets</p>
        <div className="mt-3 space-y-2">
          {RECENT_TICKETS.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-soft px-4 py-2.5 text-xs">
              <span className="font-bold text-muted">{t.id}</span>
              <span className="text-ink/80">{t.subject}</span>
              <span className="ml-auto font-bold" style={{ color: STATUS_COLOR[t.status] }}>{t.status}</span>
              <span className="text-muted">{t.age}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
