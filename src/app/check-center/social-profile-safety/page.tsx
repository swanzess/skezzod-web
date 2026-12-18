"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CheckerResult } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { CheckerResultCard } from "@/components/CheckerResultCard";

export default function SocialProfileSafetyPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [platform, setPlatform] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileLink, setProfileLink] = useState("");
  const [messageText, setMessageText] = useState("");
  const [claims, setClaims] = useState("");
  const [result, setResult] = useState<CheckerResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!profileName.trim() || busy) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.checkSocialProfileSafety({
        platform: platform.trim() || undefined,
        profile_name: profileName.trim(),
        profile_link: profileLink.trim() || undefined,
        message_text: messageText.trim() || undefined,
        claims_made: claims
          .split("\n")
          .map((c) => c.trim())
          .filter(Boolean),
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="Check Center"
        title="Social Media Safety Checker"
        description="Something feel off about a profile, match, or DM? Add what you have and we'll check it for scam language, link reputation, and classic catfishing storylines."
      />

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line/70 bg-surface p-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Their name or handle</label>
          <input
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            placeholder="e.g. Michael R."
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Platform (optional)</label>
          <input
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            placeholder="e.g. Instagram, Facebook, a dating app"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Profile or bio link (optional)</label>
          <input
            value={profileLink}
            onChange={(e) => setProfileLink(e.target.value)}
            placeholder="their profile URL, or a website from their bio"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">A message they sent you (optional)</label>
          <textarea
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            rows={3}
            placeholder="Paste a message or DM"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">
            What they&apos;ve told you about themselves (optional, one per line)
          </label>
          <textarea
            value={claims}
            onChange={(e) => setClaims(e.target.value)}
            rows={3}
            placeholder={"e.g.\nsays he's deployed overseas in the Army\nrecently widowed"}
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <button
          type="submit"
          disabled={busy || !profileName.trim()}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? "Checking…" : "Check this profile"}
        </button>
      </form>

      {result && (
        <div className="mt-6">
          <CheckerResultCard result={result} />
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-line/70 bg-surface p-5 text-xs leading-relaxed text-muted">
        This checks language and links, plus common catfishing storylines — it can&apos;t confirm
        whether their photos are stolen from someone else. For that, a reverse-image check through
        a dedicated service like Social Catfish is the more reliable option; we never send any
        photos anywhere ourselves.
      </div>
    </div>
  );
}
