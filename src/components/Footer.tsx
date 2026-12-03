"use client";

import Link from "next/link";
import { Logo } from "./Logo";
import { useAuth } from "@/context/AuthContext";

export function Footer() {
  const { user, loading } = useAuth();

  // The marketing footer (sign-up/sign-in links, the "Free plan" pitch) is
  // for visitors deciding whether to join. Once someone is signed in it has
  // nothing left to offer them — the app pages get a clean shell instead,
  // with no leftover landing-page chrome. Skipped during the auth-loading
  // flash too, so it doesn't pop in and immediately disappear.
  if (loading || user) return null;

  return (
    <footer className="border-t border-line/60 bg-soft">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Logo height={26} href={null} />
            <p className="mt-3 max-w-xs text-sm text-ink/60">
              Faith · Family · Learning · Technology — protecting people from scams, one check at a time.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
            <div>
              <h4 className="font-bold text-ink">Product</h4>
              <ul className="mt-3 space-y-2 text-ink/70">
                <li><Link href="/#features" className="hover:text-accent">Features</Link></li>
                <li><Link href="/check" className="hover:text-accent">Check a message</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-ink">Account</h4>
              <ul className="mt-3 space-y-2 text-ink/70">
                <li><Link href="/signup" className="hover:text-accent">Sign up</Link></li>
                <li><Link href="/signin" className="hover:text-accent">Sign in</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-ink">Trust</h4>
              <ul className="mt-3 space-y-2 text-ink/70">
                <li><Link href="/privacy-receipt" className="hover:text-accent">Privacy Receipt</Link></li>
                <li><Link href="/reporting-directory" className="hover:text-accent">Reporting & Contacts</Link></li>
                <li><Link href="/trust-center" className="hover:text-accent">Trust Center</Link></li>
                <li><Link href="/trust-center/service-status" className="hover:text-accent">Service status</Link></li>
                <li><Link href="/trust-center/roadmap" className="hover:text-accent">Roadmap</Link></li>
                <li><Link href="/trust-center/glossary" className="hover:text-accent">Safety glossary</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-ink/10 pt-6 text-xs text-ink/50 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} NeriNest. All rights reserved.</span>
          <span>Free plan includes 5 checks per day. No credit card required.</span>
        </div>
      </div>
    </footer>
  );
}
