"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { Logo, ShieldIcon, BareShieldIcon } from "./Logo";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import {
  HomeIcon,
  LearnIcon,
  IntelIcon,
  VaultIcon,
  AccountIcon,
  FamilyIcon,
  HistoryIcon,
} from "./NavIcons";

type NavItem = { href: string; label: string; icon?: ReactNode };

const NAV: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: <HomeIcon /> },
  { href: "/check", label: "Check", icon: <ShieldIcon size={23} /> },
  { href: "/protection", label: "Protection", icon: <BareShieldIcon size={23} /> },
  { href: "/learn", label: "Learn", icon: <LearnIcon /> },
  { href: "/intel", label: "Intel", icon: <IntelIcon /> },
  { href: "/vault", label: "Vault", icon: <VaultIcon /> },
  { href: "/account", label: "Account", icon: <AccountIcon /> },
  { href: "/family", label: "Family", icon: <FamilyIcon /> },
  { href: "/history", label: "History", icon: <HistoryIcon /> },
];

// Mobile's bottom tab bar only has room for a handful — the rest are one
// tap away from the sidebar-replacement "More" sheet.
const MOBILE_PRIMARY = ["/dashboard", "/check", "/protection", "/vault", "/account"];

// The pages reachable directly from the sidebar/tab bar — these are
// destinations you navigate *to*, not *through*, so they never show a back
// control. Everything else (every checker, every Check Center/Operations
// Center/Toolkit/Learn sub-page, every guide) is one or more clicks deep
// from one of these and gets a back button — see BackButton below.
const TOP_LEVEL_PATHS = new Set<string>([...NAV.map((n) => n.href), "/toolkit"]);

function isActive(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      href={item.href}
      className={`flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-semibold transition ${
        active ? "bg-soft text-accent" : "text-muted hover:bg-soft/60 hover:text-accent"
      }`}
    >
      {item.icon}
      <span>{item.label}</span>
    </Link>
  );
}

function Sidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[232px] flex-col border-r border-line/70 bg-surface px-4.5 py-6 md:flex">
      <Logo height={26} href="/dashboard" />
      <p className="ml-1 mt-8 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Workspace</p>
      <nav className="mt-2 flex flex-1 flex-col gap-0.5">
        {NAV.map((item) => (
          <SidebarLink key={item.href} item={item} active={isActive(pathname, item.href)} />
        ))}
        <Link
          href="/toolkit"
          className={`rounded-[10px] px-3 py-2.5 text-sm font-semibold transition ${
            isActive(pathname, "/toolkit") ? "bg-soft text-accent" : "text-muted hover:bg-soft/60 hover:text-accent"
          }`}
        >
          Safety toolkit
        </Link>
      </nav>
      <div className="mt-auto rounded-[15px] bg-soft p-4">
        <p className="font-display text-sm font-bold text-accent">Pause. Check. Protect.</p>
      </div>
    </aside>
  );
}

function SECTION_LABEL(pathname: string): string {
  const match = NAV.find((n) => isActive(pathname, n.href));
  if (pathname.startsWith("/toolkit")) return "Safety toolkit";
  return match ? match.label : "Workspace";
}

function BackArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" width={19} height={19} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M19 12H5 M11 18l-6-6 6-6" />
    </svg>
  );
}

/** Shown on every page that isn't one of the sidebar/tab-bar destinations
 *  themselves (see TOP_LEVEL_PATHS) — i.e. every checker, guide, workspace
 *  and other "function" a person clicks into from a hub page. Tries a real
 *  browser-history back first (so the hub page a person actually came from
 *  reopens exactly as they left it); if nothing happens within a beat —
 *  a fresh tab, a bookmark, a deep link with no history behind it — it
 *  falls back to Dashboard instead of leaving the button inert. This is
 *  checked by comparing the URL rather than any Next.js/browser internals,
 *  so it keeps working regardless of how either one changes history state
 *  under the hood. */
function BackButton({ pathname }: { pathname: string }) {
  const router = useRouter();

  if (TOP_LEVEL_PATHS.has(pathname)) return null;

  function handleBack() {
    const before = window.location.pathname;
    router.back();
    window.setTimeout(() => {
      if (window.location.pathname === before) {
        router.push("/dashboard");
      }
    }, 150);
  }

  return (
    <button
      onClick={handleBack}
      aria-label="Go back"
      className="-ml-1.5 flex items-center justify-center rounded-full p-1.5 text-muted transition hover:bg-soft/60 hover:text-accent"
    >
      <BackArrowIcon />
    </button>
  );
}

function AppHeader({ pathname }: { pathname: string }) {
  const { signOut } = useAuth();
  const router = useRouter();

  async function handleSignOut() {
    await signOut();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-10 flex h-[68px] items-center justify-between border-b border-line/70 bg-surface/90 px-5 backdrop-blur md:h-[78px] md:pl-[calc(232px+34px)] md:pr-8">
      <div className="flex items-center gap-2">
        <BackButton pathname={pathname} />
        <div className="flex items-center gap-3 md:hidden">
          <Logo height={24} href="/dashboard" />
        </div>
        <span className="hidden text-sm text-muted md:inline">Personal security / {SECTION_LABEL(pathname)}</span>
      </div>
      <div className="flex items-center gap-3">
        <Link href="/account" className="hidden rounded-full bg-accent px-4 py-2 text-xs font-bold text-bg transition hover:bg-accent/90 md:inline-block">
          Account
        </Link>
        <button onClick={handleSignOut} className="text-xs font-semibold text-muted transition hover:text-accent">
          Sign out
        </button>
      </div>
    </header>
  );
}

function MobileTabBar({ pathname }: { pathname: string }) {
  const items = NAV.filter((n) => MOBILE_PRIMARY.includes(n.href));
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex items-stretch justify-around border-t border-line/70 bg-surface py-1 pb-[max(6px,env(safe-area-inset-bottom))] md:hidden">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold ${
              active ? "text-accent" : "text-muted"
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </Link>
        );
      })}
      <Link href="/toolkit" className={`flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-semibold ${isActive(pathname, "/toolkit") ? "text-accent" : "text-muted"}`}>
        <MoreGlyph />
        <span>More</span>
      </Link>
    </nav>
  );
}

function MoreGlyph() {
  return (
    <svg viewBox="0 0 24 24" width={23} height={23} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="5" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="19" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** Wraps every page: signed-out visitors get the existing marketing
 *  Navbar + Footer (unchanged, isolated in an earlier session); signed-in
 *  users get the mockup's actual shell — a fixed left sidebar + slim header
 *  on desktop, a bottom tab bar on mobile — instead of the plain top navbar
 *  the whole app previously shared regardless of visual system. */
export function AppShell({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const signedIn = !loading && !!user;

  if (!signedIn) {
    return (
      <>
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Sidebar pathname={pathname} />
      <AppHeader pathname={pathname} />
      {/* Pages keep their own mx-auto/max-w/padding wrapper (unchanged from
          before this shell existed) — this just reserves the sidebar's
          width and bottom tab bar's height around whatever they render. */}
      <main className="flex-1 pb-20 md:pb-10 md:pl-[232px]">{children}</main>
      <MobileTabBar pathname={pathname} />
    </div>
  );
}
