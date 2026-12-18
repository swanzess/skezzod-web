"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { PageHeading } from "@/components/PageHeading";
import { EnhancementTile } from "@/components/EnhancementTile";

const FEATURES: { href: string; title: string; blurb: string; status?: string }[] = [
  { href: "/scam-sos", title: "🆘 Scam SOS", blurb: "Not sure where to start? Tell us what's going on and we'll point you to the right place." },
  { href: "/safety-assist", title: "NeriNest Safety Assist", blurb: "Something doesn't feel right right now? Immediate, step-by-step guidance for 10 urgent situations." },
  { href: "/check-center", title: "Advanced Check Center", blurb: "QR codes, stores, brands, payments, attachments, and apps — checked before you act." },
  { href: "/verify", title: "NeriNest Verify", blurb: "A guided checklist for verifying a business, charity, caller, or job offer yourself, pointing to the real official source." },
  { href: "/guide", title: "NeriNest Guide", blurb: "Ask questions about a verdict you already have, or what to do next — a conversational companion, not a new verdict." },
  { href: "/privacy-receipt", title: "Privacy Receipt", blurb: "What actually happens to your data, feature by feature — written from the code, not a legal template." },
  { href: "/reporting-directory", title: "Reporting & Contacts", blurb: "Real, fact-checked official resources — where to report a scam, get free help, or protect your credit afterward." },
  { href: "/incidents", title: "Incident timeline & evidence", blurb: "Keep what happened, in order, and any notes, screenshots, or links you want to hold onto — all in one private place." },
  { href: "/trust-center", title: "Trust Center", blurb: "How detection actually works, what we don't claim, and real service status." },
  { href: "/checkups", title: "Security checkups", blurb: "Device safety, privacy, remote access, travel, subscriptions, and passkey readiness — advisory checklists you check off yourself." },
  { href: "/redaction-preview", title: "Redaction preview", blurb: "Paste in text you're about to share and see what it might be exposing, before you send it." },
  { href: "/breach-watch", title: "Breach Watch", blurb: "Check whether your sign-in email has turned up in a known data breach." },
  { href: "/password-checker", title: "Password checker", blurb: "See whether a password has appeared in a known exposure list, before you reuse it." },
  { href: "/toolkit/share", title: "Share to NeriNest", blurb: "Bring suspicious content into one review space." },
  { href: "/check/recovery-guide", title: "Scam recovery assistant", blurb: "Get a clear plan after a suspected scam." },
  { href: "/family", title: "Trusted family circle", blurb: "Ask someone you trust before acting." },
  { href: "/toolkit/easy-read", title: "Easy-read mode", blurb: "A calmer, larger and simpler interface." },
  { href: "/toolkit/checklist", title: "Personal safety checklist", blurb: "Build safer habits one step at a time." },
  { href: "/toolkit/family-phrase", title: "Family safety phrase", blurb: "Agree on a private verification routine." },
  { href: "/toolkit/browser-protection", title: "Browser protection", blurb: "Review suspicious links while browsing.", status: "Not yet available" },
  { href: "/toolkit/alerts", title: "Personalized threat alerts", blurb: "Choose the warnings relevant to you." },
  { href: "/toolkit/simulation", title: "Scam simulation challenges", blurb: "Practice decisions in a safe environment." },
  { href: "/toolkit/digest", title: "Weekly safety digest", blurb: "A concise view of activity and learning." },
  { href: "/toolkit/emergency", title: "Emergency vault access", blurb: "Plan controlled access for a trusted person." },
  { href: "/toolkit/language", title: "Language preferences", blurb: "Make safety guidance easier to understand." },
  { href: "/checkers/job-offer", title: "Job Offer Checker", blurb: "Got a job offer that feels off? Check it for common job-scam patterns." },
  { href: "/checkers/investment", title: "Investment Checker", blurb: "Considering an investment opportunity? Check it for common investment-scam patterns." },
  { href: "/checkers/romance", title: "Romance Checker", blurb: "Something feel off about someone you're talking to online? Check for common romance-scam patterns." },
  { href: "/checkers/marketplace", title: "Marketplace Checker", blurb: "Buying or selling online? Check a listing or buyer/seller for common marketplace-scam patterns." },
];

export default function ToolkitHubPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-5xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest / proposed enhancement"
        title="Your safety toolkit"
        description="Twelve capabilities, organized around your everyday needs."
      />

      <div className="relative overflow-hidden rounded-[24px] bg-[#092e35] p-7 text-white sm:min-h-[180px] sm:p-9">
        <div className="relative max-w-md">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#a7e9d7]">Safety for every generation</p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">Stronger together.</h2>
          <p className="mt-2 text-sm text-white/80">Practical tools for a more confident digital life.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {FEATURES.map((f) => (
          <EnhancementTile key={f.href} href={f.href} title={f.title} description={f.blurb} status={f.status} />
        ))}
      </div>
    </div>
  );
}
