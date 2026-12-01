"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { billingService } from "@/lib/billing";
import { PLANS, isPaid } from "@/lib/plans";
import { TwoFactorSettings } from "@/components/TwoFactorSettings";
import { authService, getValidToken } from "@/lib/auth";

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
        <p className="text-sm font-semibold text-nh-charcoal">{label}</p>
        <p className="mt-0.5 text-xs text-nh-charcoal/60">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={onToggle}
        className={`relative h-7 w-12 shrink-0 rounded-full transition disabled:opacity-50 ${
          checked ? "bg-nh-navy" : "bg-nh-lavender"
        }`}
      >
        <span
          className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${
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
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [autoProtectError, setAutoProtectError] = useState<string | null>(null);
  const [autoProtectBusy, setAutoProtectBusy] = useState<"messages" | "media" | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/signin");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="mx-auto max-w-xl px-5 py-16 text-sm text-nh-charcoal/50">Loading…</div>;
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
      <h1 className="font-display text-3xl font-bold text-nh-navy">Account</h1>

      <div className="mt-8 rounded-2xl border border-nh-lavender/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-nh-charcoal/50">Signed in as</p>
        <p className="mt-1 font-semibold text-nh-charcoal">{user.name}</p>
        <p className="text-sm text-nh-charcoal/60">{user.email}</p>
      </div>

      <div className="mt-6 rounded-2xl border border-nh-lavender/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-nh-charcoal/50">Plan</p>
        <p className="mt-1 font-display text-xl font-bold text-nh-navy">{plan.name}</p>
        <p className="text-sm text-nh-charcoal/60">{plan.tagline}</p>

        {error && <p className="mt-4 text-sm font-semibold text-red-600">{error}</p>}

        <div className="mt-5 flex flex-wrap gap-3">
          {isPaid(user.plan) ? (
            <button
              onClick={handlePortal}
              disabled={busy === "portal"}
              className="rounded-full bg-nh-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-nh-navy/90 disabled:opacity-60"
            >
              {busy === "portal" ? "Opening…" : "Manage billing"}
            </button>
          ) : (
            <a
              href="/pricing"
              className="rounded-full bg-nh-navy px-5 py-2.5 text-sm font-bold text-white transition hover:bg-nh-navy/90"
            >
              Upgrade plan
            </a>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-nh-lavender/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-nh-charcoal/50">Auto-protect</p>
        <p className="mt-1 text-sm text-nh-charcoal/60">
          Let Nerinest automatically scan what comes in, without you having to check it yourself.
        </p>

        {autoProtectError && (
          <p className="mt-3 text-sm font-semibold text-red-600">{autoProtectError}</p>
        )}

        <div className="mt-3 divide-y divide-nh-lavender/50">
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

      <div className="mt-6 rounded-2xl border border-nh-lavender/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-nh-charcoal/50">Two-factor authentication</p>
        <div className="mt-3">
          <TwoFactorSettings enabled={user.totpEnabled} onChanged={() => void refreshProfile()} />
        </div>
      </div>

      <Link
        href="/protection"
        className="mt-6 block rounded-2xl border border-nh-lavender/70 p-6 transition hover:border-nh-navy"
      >
        <p className="font-display text-lg font-bold text-nh-navy">Protection overview →</p>
        <p className="mt-1 text-sm text-nh-charcoal/60">Dark web monitoring and what&apos;s coming next.</p>
      </Link>

      <button
        onClick={handleSignOut}
        className="mt-8 text-sm font-semibold text-nh-charcoal/60 hover:text-nh-navy"
      >
        Sign out
      </button>
    </div>
  );
}
