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

const TIER_BREAKDOWN = [
  { tier: "Personal", subscribers: "1,284", mrr: "$6,420" },
  { tier: "Family", subscribers: "612", mrr: "$6,120" },
  { tier: "Family+", subscribers: "187", mrr: "$3,740" },
];

const RECENT_TRANSACTIONS = [
  { id: "ch_9f21", desc: "Family plan — monthly renewal", amount: "$10.00", status: "Succeeded", when: "14m ago" },
  { id: "ch_9f1e", desc: "Personal plan — monthly renewal", amount: "$5.00", status: "Succeeded", when: "22m ago" },
  { id: "ch_9f0a", desc: "Family+ plan — monthly renewal", amount: "$20.00", status: "Failed — card expired", when: "1h ago" },
  { id: "ch_9ee2", desc: "Personal plan — monthly renewal", amount: "$5.00", status: "Succeeded", when: "3h ago" },
];

const STATUS_COLOR: Record<string, string> = {
  Succeeded: "#1A7A4A",
  "Failed — card expired": "var(--danger)",
};

export default function FinancialDashboard() {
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
        eyebrow="Operations Center / Workspace 8"
        title="Business & Financial Operations"
        description="Subscription revenue, tier mix, and recent billing activity."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Tile label="MRR" value="$16,280" />
        <Tile label="Active subscribers" value="2,083" />
        <Tile label="Churn rate" value="2.1%" sub="trailing 30 days" />
        <Tile label="Failed payments" value="9" sub="last 7 days" />
      </div>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Subscribers by tier</p>
        <div className="mt-3 overflow-hidden rounded-xl border border-line/70">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-soft text-left text-xs font-bold uppercase tracking-wide text-muted">
                <th className="px-4 py-2.5">Tier</th>
                <th className="px-4 py-2.5">Subscribers</th>
                <th className="px-4 py-2.5">MRR</th>
              </tr>
            </thead>
            <tbody>
              {TIER_BREAKDOWN.map((row) => (
                <tr key={row.tier} className="border-t border-line/60">
                  <td className="px-4 py-2.5 font-semibold text-ink">{row.tier}</td>
                  <td className="px-4 py-2.5 text-ink/80">{row.subscribers}</td>
                  <td className="px-4 py-2.5 text-ink/80">{row.mrr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-8">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Recent transactions</p>
        <div className="mt-3 space-y-2">
          {RECENT_TRANSACTIONS.map((t) => (
            <div key={t.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-soft px-4 py-2.5 text-xs">
              <span className="text-ink/80">{t.desc}</span>
              <span className="font-bold text-ink">{t.amount}</span>
              <span className="ml-auto font-bold" style={{ color: STATUS_COLOR[t.status] }}>{t.status}</span>
              <span className="text-muted">{t.when}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
