"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { useAuth } from "@/context/AuthContext";

/** Public marketing nav — only ever shown to signed-out visitors. */
const MARKETING_LINKS = [
  { href: "/#features", label: "Features" },
  // Safety Assist is deliberately listed even for signed-out visitors —
  // item 4 of the 2026-12-02 sign-off requires "free, no registration
  // barrier": someone in the middle of an urgent situation shouldn't have
  // to create an account first.
  { href: "/safety-assist", label: "Safety Assist" },
  { href: "/learn", label: "Learn" },
  { href: "/intel", label: "Intel" },
  // Pricing link pulled until core functionality is fully validated —
  // the /pricing route still exists (redirects to /dashboard) but isn't
  // linked from anywhere in the nav while Stripe is dormant.
];

/** Signed-in nav — the actual product, not the pitch for it. "/#features"
 *  only exists on the marketing homepage, which signed-in users are
 *  redirected away from (see app/page.tsx), so it has no place here. */
const APP_LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/check", label: "Check" },
  { href: "/safety-assist", label: "Safety Assist" },
  { href: "/verify", label: "Verify" },
  { href: "/guide", label: "Guide" },
  { href: "/protection", label: "Protection" },
  { href: "/vault", label: "Vault" },
  { href: "/family", label: "Family" },
  { href: "/history", label: "History" },
  { href: "/toolkit", label: "Toolkit" },
  { href: "/learn", label: "Learn" },
  { href: "/intel", label: "Intel" },
  { href: "/community-reports", label: "Report a Scam" },
];

export function Navbar() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const signedIn = !loading && !!user;
  const links = signedIn ? APP_LINKS : MARKETING_LINKS;

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-surface/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Logo height={28} href={signedIn ? "/dashboard" : "/"} />

        <div className="hidden flex-wrap items-center gap-x-4 gap-y-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-semibold text-ink/80 transition hover:text-accent"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {signedIn ? (
            <NavAccountActions onNavigate={() => setOpen(false)} />
          ) : (
            <>
              <Link
                href="/signin"
                className="text-sm font-semibold text-ink/80 transition hover:text-accent"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-accent px-5 py-2 text-sm font-bold text-bg transition hover:bg-accent/90"
              >
                Get protected
              </Link>
            </>
          )}
        </div>

        <button
          className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 lg:hidden"
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span className="h-0.5 w-6 bg-accent" />
          <span className="h-0.5 w-6 bg-accent" />
          <span className="h-0.5 w-6 bg-accent" />
        </button>
      </nav>

      {open && (
        <div className="flex flex-col gap-1 border-t border-line/60 bg-surface px-5 py-4 lg:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="py-2 text-sm font-semibold" onClick={() => setOpen(false)}>
              {l.label}
            </Link>
          ))}
          <div className="mt-2 flex flex-col gap-2">
            {signedIn ? (
              <NavAccountActions onNavigate={() => setOpen(false)} stacked />
            ) : (
              <>
                <Link href="/signin" className="py-2 text-center text-sm font-semibold" onClick={() => setOpen(false)}>
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-full bg-accent px-5 py-2.5 text-center text-sm font-bold text-bg"
                  onClick={() => setOpen(false)}
                >
                  Get protected
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

/** Account pill + a quiet sign-out action, shared by the desktop and mobile
 *  nav. Replaces the old "Dashboard" button — Dashboard now lives in the
 *  link list itself, so this slot is for account/session actions instead. */
function NavAccountActions({ onNavigate, stacked }: { onNavigate: () => void; stacked?: boolean }) {
  const { signOut } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    onNavigate();
    await signOut();
    router.push("/");
  }

  return (
    <div className={stacked ? "flex flex-col gap-2" : "flex items-center gap-3"}>
      <Link
        href="/account"
        onClick={onNavigate}
        className={
          stacked
            ? "rounded-full bg-accent px-5 py-2.5 text-center text-sm font-bold text-bg"
            : "rounded-full bg-accent px-5 py-2 text-sm font-bold text-bg transition hover:bg-accent/90"
        }
      >
        Account
      </Link>
      <button
        onClick={handleSignOut}
        className={stacked ? "py-1 text-center text-sm font-semibold text-muted" : "text-sm font-semibold text-ink/60 transition hover:text-accent"}
      >
        Sign out
      </button>
    </div>
  );
}
