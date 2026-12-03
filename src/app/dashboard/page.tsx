"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { api, HistoryItem, ProtectionSummaryResponse, StatsResponse } from "@/lib/api";
import { PLANS } from "@/lib/plans";
import { StatCard } from "@/components/StatCard";
import { IconTile, IconTileGrid } from "@/components/IconTile";
import { ShieldIcon, BareShieldIcon } from "@/components/Logo";
import { VaultIcon, FamilyIcon, LearnIcon } from "@/components/NavIcons";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [history, setHistory] = useState<HistoryItem[] | null>(null);
  const [protection, setProtection] = useState<ProtectionSummaryResponse | null>(null);
  const [stats, setStats] = useState<StatsResponse | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    api.listHistory(200).then((r) => setHistory(r.items)).catch(() => setHistory([]));
    api.getProtectionSummary().then(setProtection).catch(() => setProtection(null));
    api.getStats().then(setStats).catch(() => setStats(null));
  }, [user]);

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const plan = PLANS[user.plan];
  const monitoring = protection && (protection.dark_web.monitored_emails > 0 || protection.dark_web.monitored_phones > 0);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Your digital safety space</p>
      <h1 className="mt-1.5 font-display text-3xl font-bold text-ink sm:text-4xl">
        Good to see you, {user.name.split(" ")[0]}.
      </h1>
      <p className="mt-2 text-sm text-muted">Your personal and family safety, in one place.</p>

      <div className="relative mt-6 overflow-hidden rounded-[24px] bg-[#092e35] p-7 text-white sm:min-h-[220px] sm:p-9">
        <Image
          src="/brand/family-hero.jpg"
          alt=""
          fill
          sizes="(min-width: 1024px) 896px, 100vw"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#092e35] via-[#092e35]/85 to-transparent" />
        <div className="relative max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a7e9d7]">NeriNest / digital wellbeing</p>
          <h2 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Pause. Check. Protect.</h2>
          <p className="mt-2 text-sm text-white/80">
            Not sure about a message, link or call? Take a moment to check before you act.
          </p>
          <a
            href="/check"
            className="mt-5 inline-flex items-center gap-2 rounded-[11px] bg-[#b9efdb] px-5 py-3 text-sm font-bold text-[#123d43] transition hover:bg-[#a6e6cc]"
          >
            Check something →
          </a>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard eyebrow="Your plan" value={plan.name} caption="Manage plan →" href="/account" />
        <StatCard
          eyebrow="Checks logged"
          value={history ? history.length.toLocaleString() : "—"}
          caption="View history →"
          href="/history"
        />
        <StatCard
          eyebrow="Protection setup"
          value={monitoring === null ? "—" : monitoring ? "Active" : "Review"}
          caption="View available controls →"
          href="/protection"
        />
      </div>

      {stats && (
        <p className="mt-4 text-xs text-muted">
          <strong className="text-ink">{stats.scams_caught_this_week.toLocaleString()}</strong> scams caught across
          the NeriNest community this week · {stats.accuracy_pct}% detection accuracy
        </p>
      )}

      <h2 className="mt-10 font-display text-2xl font-bold text-ink">Quick actions</h2>
      <div className="mt-4">
        <IconTileGrid>
          <IconTile href="/check" icon={<ShieldIcon size={22} />} title="Check a message" description="Text, email or link" />
          <IconTile href="/check" icon={<ShieldIcon size={22} />} title="Photo or video" description="Review suspicious media" />
          <IconTile href="/check" icon={<BareShieldIcon size={22} />} title="Phone lookup" description="Investigate an unknown number" />
          <IconTile href="/safety-assist" icon={<BareShieldIcon size={22} />} title="Safety Assist" description="Something feels wrong right now? Get guidance" />
          <IconTile href="/check-center" icon={<BareShieldIcon size={22} />} title="Advanced Check Center" description="QR codes, stores, brands, payments" />
          <IconTile href="/verify" icon={<BareShieldIcon size={22} />} title="Verify" description="Checklist to verify something yourself" />
          <IconTile href="/guide" icon={<BareShieldIcon size={22} />} title="Guide" description="Ask about a verdict or what to do next" />
          <IconTile href="/family" icon={<FamilyIcon size={22} />} title="Family circle" description="Connect trusted people" />
          <IconTile href="/vault" icon={<VaultIcon size={22} />} title="Vault" description="Your encrypted safe" />
          <IconTile href="/learn" icon={<LearnIcon size={22} />} title="Learn" description="Daily lessons & the playbook" />
        </IconTileGrid>
      </div>

      <div className="mt-10 flex flex-wrap gap-6">
        <a href="/account" className="text-sm font-semibold text-accent">
          Manage account & billing →
        </a>
        <a href="/code-word-check" className="text-sm font-semibold text-accent">
          Family code word check →
        </a>
        <a href="/intel" className="text-sm font-semibold text-accent">
          Scam intelligence →
        </a>
        <a href="/toolkit" className="text-sm font-semibold text-accent">
          Safety toolkit →
        </a>
      </div>
    </div>
  );
}
