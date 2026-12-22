"use client";

import { useState } from "react";
import { opsCompleteMfaSignIn, opsSignIn, opsSignInWithGoogle } from "@/lib/opsAuth";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";

/** Operations Center admin sign-in. Deliberately separate from the
 *  customer /signin page and from the customer AuthContext — this talks
 *  to Firebase's native MFA endpoints directly (see lib/opsAuth.ts for
 *  why). Every real ops admin is expected to have TOTP enrolled already
 *  (see /ops/enroll-mfa); an account that isn't gets told to go enroll
 *  rather than being waved through to a session the backend will just
 *  reject anyway. */
export default function OpsSignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState<{ mfaPendingCredential: string; mfaEnrollmentId: string } | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmitPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await opsSignIn(email.trim(), password);
      if (result.mfaRequired) {
        setPending({ mfaPendingCredential: result.mfaPendingCredential, mfaEnrollmentId: result.mfaEnrollmentId });
      } else {
        setError(
          "This account doesn't have Operations Center MFA enrolled yet. Enroll at /ops/enroll-mfa first, then come back here.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onGoogleIdToken(googleIdToken: string) {
    setError(null);
    setBusy(true);
    try {
      const result = await opsSignInWithGoogle(googleIdToken);
      if (result.mfaRequired) {
        setPending({ mfaPendingCredential: result.mfaPendingCredential, mfaEnrollmentId: result.mfaEnrollmentId });
      } else {
        setError(
          "This account doesn't have Operations Center MFA enrolled yet. Enroll at /ops/enroll-mfa first, then come back here.",
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onSubmitCode(e: React.FormEvent) {
    e.preventDefault();
    if (!pending) return;
    setError(null);
    setBusy(true);
    try {
      await opsCompleteMfaSignIn(pending.mfaPendingCredential, pending.mfaEnrollmentId, code);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-5 py-16">
        <h1 className="font-display text-2xl font-bold text-accent">Signed in</h1>
        <p className="mt-2 text-sm text-muted">Your Operations Center session is active.</p>
        <a
          href="/ops"
          className="mt-6 inline-block rounded-full bg-accent px-5 py-3 text-center text-sm font-bold text-bg transition hover:bg-accent/90"
        >
          Go to Operations Center
        </a>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-5 py-16">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">NeriNest / Internal</p>
      <h1 className="font-display text-2xl font-bold text-accent">Operations Center</h1>
      <p className="mt-2 text-sm text-muted">Admin sign-in. Requires an enrolled authenticator app.</p>

      {!pending ? (
        <>
          <form onSubmit={onSubmitPassword} className="mt-8 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
              Email
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border border-line px-4 py-2.5 font-normal focus:border-accent focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
              Password
              <input
                required
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-xl border border-line px-4 py-2.5 font-normal focus:border-accent focus:outline-none"
              />
            </label>

            {error && <p className="text-sm font-semibold text-danger">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="mt-1 rounded-full bg-accent px-5 py-3 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-60"
            >
              {busy ? "Signing in…" : "Continue"}
            </button>
          </form>

          {/* Covers admin accounts created via Google sign-in on the main
              site that never set an Ops Center password — see opsAuth.ts's
              opsSignInWithGoogle for why this doesn't bypass anything:
              access is still gated by the ops_admins list at request time,
              same as the password path above. Hidden automatically by
              GoogleSignInButton itself if Google sign-in isn't configured
              in this environment. */}
          <div className="mt-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-muted">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>
          <div className="mt-6">
            <GoogleSignInButton
              text="signin_with"
              onIdToken={onGoogleIdToken}
              onError={(message) => setError(message)}
            />
          </div>
        </>
      ) : (
        <form onSubmit={onSubmitCode} className="mt-8 flex flex-col gap-4">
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
            {busy ? "Verifying…" : "Verify"}
          </button>
        </form>
      )}
    </div>
  );
}
