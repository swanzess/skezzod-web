"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CheckerResult } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { CheckerResultCard } from "@/components/CheckerResultCard";

export default function AppSafetyPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [appName, setAppName] = useState("");
  const [developerName, setDeveloperName] = useState("");
  const [developerWebsite, setDeveloperWebsite] = useState("");
  const [category, setCategory] = useState("");
  const [permissions, setPermissions] = useState("");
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
    if (!appName.trim()) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.checkAppSafety({
        app_name: appName.trim(),
        developer_name: developerName.trim() || undefined,
        developer_website: developerWebsite.trim() || undefined,
        app_category: category.trim() || undefined,
        permissions_requested: permissions
          .split(",")
          .map((p) => p.trim())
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
        title="App Safety Checker"
        description="Before you install or trust an app, check its developer's site and see whether what it's asking for matches what it says it does."
      />

      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-line/70 bg-surface p-6">
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">App name</label>
          <input
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            placeholder="e.g. Super Flashlight"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">What it says it&apos;s for (optional)</label>
          <input
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="e.g. flashlight, game, banking"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Developer name (optional)</label>
          <input
            value={developerName}
            onChange={(e) => setDeveloperName(e.target.value)}
            placeholder="As shown in the store listing"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">Developer website (optional)</label>
          <input
            value={developerWebsite}
            onChange={(e) => setDeveloperWebsite(e.target.value)}
            placeholder="https://..."
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">
            Permissions it asks for (optional, comma-separated)
          </label>
          <input
            value={permissions}
            onChange={(e) => setPermissions(e.target.value)}
            placeholder="e.g. Contacts, Camera, SMS"
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink"
          />
        </div>
        {error && <p className="text-sm font-semibold text-danger">{error}</p>}
        <button
          type="submit"
          disabled={busy || !appName.trim()}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-50"
        >
          {busy ? "Checking…" : "Check this app"}
        </button>
      </form>

      {result && (
        <div className="mt-6">
          <CheckerResultCard result={result} />
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-line/70 bg-surface p-5 text-xs leading-relaxed text-muted">
        This isn&apos;t a live app-store lookup, and it never does deep binary or code analysis — it
        checks the developer&apos;s website reputation when you give one, and gives guidance on what
        to verify yourself in the store listing.
      </div>
    </div>
  );
}
