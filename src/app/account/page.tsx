"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useThemeMode, ThemeMode } from "@/context/ThemeContext";
import { billingService } from "@/lib/billing";
import { PLANS, isPaid } from "@/lib/plans";
import { TwoFactorSettings } from "@/components/TwoFactorSettings";
import { authService, getValidToken } from "@/lib/auth";

const DISPLAY_MODES: { value: ThemeMode; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Follow device" },
];

function AutoProtectToggle({
  label,
  description,
  checked,
  disabled,
  onToggle,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="mt-0.5 text-xs text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-50 ${
          checked ? "bg-accent" : "bg-line"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-surface shadow transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, signOut, refreshProfile } = useAuth();
  const { mode, setMode } = useThemeMode();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [autoProtectError, setAutoProtectError] = useState<string | null>(null);
  const [autoProtectBusy, setAutoProtectBusy] = useState<"messages" | "media" | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  const plan = PLANS[user.plan];

  async function handlePortal() {
    setBusy("portal");
    setError(null);
    try {
      await billingService.openBillingPortal();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not open billing portal.");
      setBusy(null);
    }
  }

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  async function toggleAutoProtect(field: "messages" | "media") {
    if (!user) return;
    setAutoProtectBusy(field);
    setAutoProtectError(null);
    try {
      const token = await getValidToken();
      if (!token) throw new Error("Session expired. Please sign in again.");
      const patch =
        field === "messages"
          ? { auto_protect_messages: !user.autoProtectMessages }
          : { auto_protect_media: !user.autoProtectMedia };
      await authService.updateProfile(token, patch);
      await refreshProfile();
    } catch (err) {
      setAutoProtectError(err instanceof Error ? err.message : "Could not save that setting.");
    } finally {
      setAutoProtectBusy(null);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Account</h1>

      <div className="mt-8 rounded-2xl border border-line/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Signed in as</p>
        <p className="mt-1 font-semibold text-ink">{user.name}</p>
        <p className="text-sm text-muted">{user.email}</p>
      </div>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Display</p>
        <p className="mt-1 text-sm text-muted">Choose how NeriNest looks on this device.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {DISPLAY_MODES.map((m) => (
            <button
              key={m.value}
              onClick={() => setMode(m.value)}
              aria-pressed={mode === m.value}
              className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
                mode === m.value ? "bg-accent text-bg" : "bg-soft/30 text-ink/70 hover:bg-soft/50"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Plan</p>
        <p className="mt-1 font-display text-xl font-bold text-accent">{plan.name}</p>
        <p className="text-sm text-muted">{plan.tagline}</p>

        {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

        {/* Upgrade CTA pulled until core functionality is fully validated and
            Stripe is wired back in. "Manage billing" stays for the (currently
            unreachable, since nobody can become paid yet) paid-plan case. */}
        {isPaid(user.plan) && (
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={handlePortal}
              disabled={busy === "portal"}
              className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-60"
            >
              {busy === "portal" ? "Opening…" : "Manage billing"}
            </button>
          </div>
        )}
      </div>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Auto-protect</p>
        <p className="mt-1 text-sm text-muted">
          Let NeriNest automatically scan what comes in, without you having to check it yourself.
        </p>

        {autoProtectError && (
          <p className="mt-3 text-sm font-semibold text-danger">{autoProtectError}</p>
        )}

        <div className="mt-3 divide-y divide-line/50">
          <AutoProtectToggle
            label="Scan messages automatically"
            description="Texts and emails are checked for scams as they arrive."
            checked={user.autoProtectMessages}
            disabled={autoProtectBusy !== null}
            onToggle={() => toggleAutoProtect("messages")}
          />
          <AutoProtectToggle
            label="Scan photos & videos automatically"
            description="Media you receive is checked for signs of alteration."
            checked={user.autoProtectMedia}
            disabled={autoProtectBusy !== null}
            onToggle={() => toggleAutoProtect("media")}
          />
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-line/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Two-factor authentication</p>
        <div className="mt-3">
          <TwoFactorSettings enabled={user.totpEnabled} onChanged={() => void refreshProfile()} />
        </div>
      </div>

      <Link
        href="/protection"
        className="mt-6 block rounded-2xl border border-line/70 p-6 transition hover:border-accent"
      >
        <p className="font-display text-lg font-bold text-accent">Protection overview →</p>
        <p className="mt-1 text-sm text-muted">Dark web monitoring and what&apos;s coming next.</p>
      </Link>

      <button
        onClick={handleSignOut}
        className="mt-8 text-sm font-semibold text-muted hover:text-accent"
      >
        Sign out
      </button>
    </div>
  );
}
