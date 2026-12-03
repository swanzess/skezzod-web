"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useThemeMode, ThemeMode } from "@/context/ThemeContext";
import { billingService } from "@/lib/billing";
import { PLANS, isPaid } from "@/lib/plans";
import { TwoFactorSettings } from "@/components/TwoFactorSettings";
import { authService, getValidToken, saveSession } from "@/lib/auth";
import { SettingRow } from "@/components/SettingRow";

const DISPLAY_MODES: { value: ThemeMode; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Follow device" },
];

function ChangePasswordForm({ email }: { email: string }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (next.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }
    if (next !== confirm) {
      setError("New passwords don't match.");
      return;
    }
    setBusy(true);
    try {
      const session = await authService.changePassword(email, current, next);
      await saveSession(session.token, session.refreshToken, session.expiresIn);
      setDone(true);
      setCurrent("");
      setNext("");
      setConfirm("");
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not change your password.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">Password</p>
          {done ? (
            <p className="text-sm text-accent">Password changed.</p>
          ) : (
            <p className="text-sm text-muted">••••••••</p>
          )}
        </div>
        <button
          onClick={() => {
            setOpen(true);
            setDone(false);
          }}
          className="text-sm font-semibold text-accent"
        >
          Change password
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <p className="font-semibold text-ink">Change password</p>
      <input
        type="password"
        required
        autoComplete="current-password"
        placeholder="Current password"
        value={current}
        onChange={(e) => setCurrent(e.target.value)}
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      />
      <input
        type="password"
        required
        autoComplete="new-password"
        placeholder="New password"
        value={next}
        onChange={(e) => setNext(e.target.value)}
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      />
      <input
        type="password"
        required
        autoComplete="new-password"
        placeholder="Confirm new password"
        value={confirm}
        onChange={(e) => setConfirm(e.target.value)}
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      />
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save new password"}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          className="text-sm font-semibold text-muted hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function ChangeEmailForm({ currentEmail }: { currentEmail: string }) {
  const [open, setOpen] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!newEmail.trim() || newEmail.trim() === currentEmail) {
      setError("Enter a different email address.");
      return;
    }
    setBusy(true);
    try {
      const token = await getValidToken();
      if (!token) throw new Error("Session expired. Please sign in again.");
      await authService.requestEmailChange(token, newEmail.trim());
      setSent(true);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the email change.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-ink">Email address</p>
          {sent ? (
            <p className="text-sm text-accent">Check {newEmail} for a link to confirm the change.</p>
          ) : (
            <p className="text-sm text-muted">{currentEmail}</p>
          )}
        </div>
        <button
          onClick={() => {
            setOpen(true);
            setSent(false);
          }}
          className="text-sm font-semibold text-accent"
        >
          Change email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <p className="font-semibold text-ink">Change email address</p>
      <p className="text-sm text-muted">
        We&apos;ll send a confirmation link to the new address. Your email won&apos;t change until you click it.
      </p>
      <input
        type="email"
        required
        autoComplete="email"
        placeholder="New email address"
        value={newEmail}
        onChange={(e) => setNewEmail(e.target.value)}
        className="rounded-xl border border-line px-4 py-2.5 text-sm focus:border-accent focus:outline-none"
      />
      {error && <p className="text-sm font-semibold text-danger">{error}</p>}
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-60"
        >
          {busy ? "Sending…" : "Send confirmation link"}
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setError(null);
          }}
          className="text-sm font-semibold text-muted hover:text-ink"
        >
          Cancel
        </button>
      </div>
    </form>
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
      <h1 className="font-display text-3xl font-bold text-ink">Account</h1>

      <div className="mt-8 rounded-2xl border border-line/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Signed in as</p>
        <p className="mt-1 font-semibold text-ink">{user.name}</p>
        <p className="text-sm text-muted">{user.email}</p>
      </div>

      <div className="mt-6 flex flex-col gap-5 rounded-2xl border border-line/70 p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">Security</p>
        <ChangeEmailForm currentEmail={user.email} />
        <div className="h-px bg-line/60" />
        <ChangePasswordForm email={user.email} />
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
          <SettingRow
            label="Scan messages automatically"
            description="Texts and emails are checked for scams as they arrive."
            checked={user.autoProtectMessages}
            disabled={autoProtectBusy !== null}
            onToggle={() => toggleAutoProtect("messages")}
          />
          <SettingRow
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
