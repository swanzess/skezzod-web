"use client";

import { useState } from "react";
import QRCode from "qrcode";
import { useAuth } from "@/context/AuthContext";
import { getValidToken } from "@/lib/auth";
import { finalizeTotpEnrollment, otpauthUri, startTotpEnrollment } from "@/lib/opsAuth";

/** One-time Operations Center MFA enrollment, on whatever NeriNest account
 *  is currently signed in. This enrolls Firebase's native TOTP second
 *  factor — distinct from the account's regular 2FA toggle in Account
 *  settings (see twofa.ts) — which is the specific thing /ops/signin's
 *  backend checks for. Enrolling here doesn't grant Operations Center
 *  access by itself; that's a separate Firestore grant. */
export default function OpsEnrollMfaPage() {
  const { user } = useAuth();
  const [secret, setSecret] = useState<{ sharedSecretKey: string; sessionInfo: string } | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onStart() {
    setError(null);
    setBusy(true);
    try {
      const token = await getValidToken();
      if (!token) throw new Error("Please sign in to your NeriNest account first.");
      const started = await startTotpEnrollment(token);
      setSecret(started);
      const uri = otpauthUri(user?.email ?? "admin", started.sharedSecretKey);
      setQr(await QRCode.toDataURL(uri, { width: 240, margin: 1 }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!secret) return;
    setError(null);
    setBusy(true);
    try {
      const token = await getValidToken();
      if (!token) throw new Error("Please sign in to your NeriNest account first.");
      await finalizeTotpEnrollment(token, secret.sessionInfo, code, "Authenticator app");
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-5 py-16">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">NeriNest / Internal</p>
        <h1 className="font-display text-2xl font-bold text-accent">Enroll Operations Center MFA</h1>
        <p className="mt-2 text-sm text-muted">Sign in to your NeriNest account first, then come back here.</p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-5 py-16">
        <h1 className="font-display text-2xl font-bold text-accent">MFA enrolled</h1>
        <p className="mt-2 text-sm text-muted">
          If this account has Operations Center access, you can now sign in at{" "}
          <span className="font-semibold text-ink">/ops/signin</span>.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-5 py-16">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">NeriNest / Internal</p>
      <h1 className="font-display text-2xl font-bold text-accent">Enroll Operations Center MFA</h1>
      <p className="mt-2 text-sm text-muted">
        Adds an authenticator-app second factor to <span className="font-semibold text-ink">{user.email}</span>,
        required for Operations Center access. Separate from this account&apos;s regular 2FA setting.
      </p>

      {!secret ? (
        <button
          onClick={onStart}
          disabled={busy}
          className="mt-8 rounded-full bg-accent px-5 py-3 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-60"
        >
          {busy ? "Starting…" : "Start enrollment"}
        </button>
      ) : (
        <form onSubmit={onConfirm} className="mt-8 flex flex-col gap-4">
          {qr && (
            // eslint-disable-next-line @next/next/no-img-element -- a locally generated data: URI, not a remote image
            <img src={qr} alt="Scan with your authenticator app" className="mx-auto rounded-xl border border-line" />
          )}
          <p className="text-center text-xs text-muted">
            Can&apos;t scan? Enter this key manually:{" "}
            <span className="font-mono font-semibold text-ink">{secret.sharedSecretKey}</span>
          </p>
          <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
            6-digit code
            <input
              required
              autoFocus
              inputMode="numeric"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="rounded-xl border border-line px-4 py-3 text-center text-lg tracking-[0.3em] focus:border-accent focus:outline-none"
              placeholder="000000"
              maxLength={6}
            />
          </label>

          {error && <p className="text-sm font-semibold text-danger">{error}</p>}

          <button
            type="submit"
            disabled={busy || code.trim().length === 0}
            className="mt-1 rounded-full bg-accent px-5 py-3 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-60"
          >
            {busy ? "Confirming…" : "Confirm"}
          </button>
        </form>
      )}

      {error && !secret && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}
