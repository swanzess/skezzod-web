"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

const FEATURES: { href: string; title: string; blurb: string; status?: string }[] = [
  { href: "/family", title: "Trusted family circle →", blurb: "Connect with people you trust for emergency vault access." },
  { href: "/toolkit/easy-read", title: "Easy-read mode →", blurb: "Bigger text and simpler layout across the whole app." },
  { href: "/toolkit/checklist", title: "Personal safety checklist →", blurb: "A short list of the basics worth having in place." },
  { href: "/toolkit/family-phrase", title: "Family safety phrase →", blurb: "A shared phrase to confirm it's really family on the phone." },
  { href: "/toolkit/browser-protection", title: "Browser protection →", blurb: "Flags risky sites as you browse.", status: "Not yet available" },
  { href: "/toolkit/alerts", title: "Personalized threat alerts →", blurb: "The live scam alert feed, filtered to what you care about." },
  { href: "/toolkit/simulation", title: "Scam simulation challenges →", blurb: "Practice spotting red flags with realistic scenarios." },
  { href: "/toolkit/digest", title: "Weekly safety digest →", blurb: "A weekly summary of your checks and alerts." },
  { href: "/toolkit/emergency", title: "Emergency vault access →", blurb: "Ask a circle member for access, or see requests waiting on you." },
  { href: "/toolkit/language", title: "Language preferences →", blurb: "Switch the app's language." },
  { href: "/toolkit/share", title: "Share to NeriNest →", blurb: "Send a suspicious message or link straight into Check it." },
  { href: "/check/recovery-guide", title: "Scam recovery assistant →", blurb: "Step-by-step guidance on what to do after a scam, by category." },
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
    <div className="mx-auto max-w-5xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Your safety toolkit</h1>
      <p className="mt-2 text-sm text-muted">
        Everything beyond the core check — set up what matters to you, skip the rest.
      </p>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <Link
            key={f.href}
            href={f.href}
            className="rounded-2xl border border-line/70 p-6 transition hover:border-accent"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-display text-lg font-bold text-accent">{f.title}</p>
              {f.status && (
                <span className="shrink-0 rounded-full bg-soft/40 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted">
                  {f.status}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm text-muted">{f.blurb}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
