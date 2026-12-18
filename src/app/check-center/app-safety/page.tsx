"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, CheckerResult } from "@/lib/api";
import { PageHeading } from "@/components/PageHeading";
import { CheckerResultCard } from "@/components/CheckerResultCard";

const MAX_APK_BYTES = 200 * 1024 * 1024; // mirrors the backend's cap

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export default function AppSafetyPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [appName, setAppName] = useState("");
  const [developerName, setDeveloperName] = useState("");
  const [developerWebsite, setDeveloperWebsite] = useState("");
  const [category, setCategory] = useState("");
  const [permissions, setPermissions] = useState("");
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [result, setResult] = useState<CheckerResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const apkInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  function onApkChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    setError(null);
    if (f && f.size > MAX_APK_BYTES) {
      setApkFile(null);
      setError("The install file can be up to about 200 MB. Please choose a smaller file.");
      return;
    }
    setApkFile(f);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!appName.trim()) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      let apkFields: { apk_filename?: string; apk_content_base64?: string } = {};
      if (apkFile) {
        const buffer = await apkFile.arrayBuffer();
        apkFields = { apk_filename: apkFile.name, apk_content_base64: arrayBufferToBase64(buffer) };
      }
      const res = await api.checkAppSafety({
        app_name: appName.trim(),
        developer_name: developerName.trim() || undefined,
        developer_website: developerWebsite.trim() || undefined,
        app_category: category.trim() || undefined,
        permissions_requested: permissions
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean),
        ...apkFields,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
      setApkFile(null);
      if (apkInputRef.current) apkInputRef.current.value = "";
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
        <div>
          <label className="text-xs font-bold uppercase tracking-wide text-muted">
            App&apos;s install file (optional — .apk or .ipa, if you already have it)
          </label>
          <input
            ref={apkInputRef}
            type="file"
            accept=".apk,.ipa"
            onChange={onApkChange}
            className="mt-1.5 w-full rounded-xl border border-line/70 bg-bg p-3 text-sm text-ink file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-bg"
          />
          {apkFile && (
            <p className="mt-1.5 text-xs text-muted">
              {apkFile.name} — {(apkFile.size / (1024 * 1024)).toFixed(1)} MB
            </p>
          )}
          <p className="mt-1.5 text-xs text-muted">
            Most people won&apos;t have this — it&apos;s most useful if you already downloaded an
            install file from outside an official app store and want it looked at before you run it.
          </p>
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
        This isn&apos;t a live app-store lookup. It checks the developer&apos;s website reputation
        when you give one, and gives guidance on what to verify yourself in the store listing. If you
        attach the app&apos;s own install file, it also gets a real automated static-analysis scan —
        but that scan is a signal from automated tooling, not a full security audit, and it can miss
        novel threats or occasionally flag safe code.
      </div>
    </div>
  );
}
