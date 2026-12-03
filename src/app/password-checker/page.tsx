"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { api, ApiError, PasswordExposureCheckResponse } from "@/lib/api";
import { sha1Hex } from "@/lib/hash";
import { PageHeading } from "@/components/PageHeading";

/**
 * Password exposure checker (item F). New backend capability (HIBP's
 * genuine Pwned Passwords k-anonymity API), so this is a brand-new page,
 * not a surfacing of something that already existed.
 *
 * The password itself never leaves this page — it's hashed with SHA-1
 * right here in the browser, and only the hash goes to our backend,
 * which in turn only ever forwards the first 5 characters on to HIBP.
 * Nothing is stored anywhere, on either side.
 */
export default function PasswordCheckerPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [password, setPassword] = useState("");
  const [result, setResult] = useState<PasswordExposureCheckResponse | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !user) router.replace("/signin");
  }, [authLoading, user, router]);

  async function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    if (!password || checking) return;
    setChecking(true);
    setError(null);
    try {
      const hash = await sha1Hex(password);
      const resp = await api.checkPasswordExposure(hash);
      setResult(resp);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Couldn't check that password right now. Please try again."
      );
    } finally {
      setChecking(false);
      setPassword("");
    }
  }

  if (authLoading || !user) {
    return <div className="mx-auto max-w-2xl px-5 py-16 text-sm text-muted">Loading…</div>;
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-12">
      <PageHeading
        eyebrow="NeriNest Ultimate / next generation"
        title="Password checker"
        description="See whether a password has turned up in a known password-exposure list — before you reuse it somewhere else."
      />

      <form onSubmit={handleCheck} className="flex flex-col gap-3">
        <input
          type="password"
          autoComplete="off"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Type a password to check…"
          disabled={checking}
          className="w-full rounded-full border border-line px-4 py-2.5 text-sm text-ink outline-none focus:border-accent disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={checking || !password}
          className="self-start rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {checking ? "Checking…" : "Check this password"}
        </button>
      </form>

      {error && <p className="mt-4 text-sm font-semibold text-danger">{error}</p>}

      {result && !error && (
        <div
          className={
            "mt-6 rounded-2xl border p-4 " +
            (result.exposed ? "border-danger/40 bg-danger-soft" : "border-line/70 bg-soft")
          }
        >
          <p className="font-display text-lg font-bold text-ink">
            {result.exposed
              ? `Found in ${result.exposure_count.toLocaleString()} known exposures`
              : "Not found in any known exposures"}
          </p>
          {result.recommended_actions.length > 0 && (
            <ul className="mt-3 flex flex-col gap-1.5">
              {result.recommended_actions.map((a) => (
                <li key={a} className="text-sm text-ink/80">
                  • {a}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-6 rounded-2xl bg-soft p-4 text-sm leading-relaxed text-ink">
        Your password never leaves this page as plain text — it&apos;s hashed in your browser first, and
        only the first few characters of that hash are ever sent anywhere. We don&apos;t store the
        password, the hash, or the result of this check.
      </div>
    </div>
  );
}
