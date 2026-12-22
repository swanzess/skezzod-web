"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";
import { TwoFactorPrompt } from "@/components/TwoFactorPrompt";
import { NativeMfaPrompt } from "@/components/NativeMfaPrompt";
import { AuthHero } from "@/components/AuthHero";

export default function SignInPage() {
  const router = useRouter();
  const { signIn, signInWithGoogle, twoFactorPending, nativeMfaPending } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await signIn(email.trim(), password);
      if (!result.twoFactorRequired && !result.nativeMfaRequired) router.push("/dashboard");
      setBusy(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  async function onGoogleToken(idToken: string) {
    setError(null);
    setBusy(true);
    try {
      const result = await signInWithGoogle(idToken);
      if (!result.twoFactorRequired && !result.nativeMfaRequired) router.push("/dashboard");
      setBusy(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  if (nativeMfaPending) {
    return <NativeMfaPrompt onDone={() => router.push("/dashboard")} />;
  }

  if (twoFactorPending) {
    return <TwoFactorPrompt onDone={() => router.push("/dashboard")} />;
  }

  return (
    <div className="grid min-h-[70vh] md:min-h-[640px] md:grid-cols-2">
      <AuthHero quote="Welcome back — your family's safety check is one tap away." />
      <div className="mx-auto flex h-full w-full max-w-md flex-col justify-center px-5 py-16">
      <h1 className="font-display text-3xl font-bold text-accent">Welcome back</h1>
      <p className="mt-2 text-sm text-muted">Sign in to check a message or manage your family.</p>

      <div className="mt-8">
        <GoogleSignInButton text="signin_with" onIdToken={onGoogleToken} />
      </div>

      <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wide text-muted">
        <span className="h-px flex-1 bg-line/70" />
        or
        <span className="h-px flex-1 bg-line/70" />
      </div>

      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold text-ink">
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-line px-4 py-2.5 font-normal focus:border-accent focus:outline-none"
            placeholder="you@example.com"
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
            placeholder="••••••••"
          />
        </label>

        {error && <p className="text-sm font-semibold text-danger">{error}</p>}

        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-xs font-semibold text-accent">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="mt-1 rounded-full bg-accent px-5 py-3 text-sm font-bold text-bg transition hover:bg-accent/90 disabled:opacity-60"
        >
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New here?{" "}
        <Link href="/signup" className="font-semibold text-accent">
          Create a free account
        </Link>
      </p>
      </div>
    </div>
  );
}
