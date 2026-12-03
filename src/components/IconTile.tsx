"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/** A "Quick actions"-style tile: icon badge, title, one-line description,
 *  and an arrow that nudges on hover — matches the mockup's `.tile` style. */
export function IconTile({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="group relative block rounded-[18px] border border-line/70 bg-surface p-5 transition hover:border-accent"
    >
      <span className="absolute right-5 top-5 text-accent opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100">
        <ArrowGlyph />
      </span>
      <span className="inline-flex items-center justify-center rounded-[13px] bg-soft p-2.5 text-accent">
        {icon}
      </span>
      <p className="mt-3.5 font-display text-base font-bold text-ink">{title}</p>
      <p className="mt-1 text-sm text-muted">{description}</p>
    </Link>
  );
}

function ArrowGlyph() {
  return (
    <svg viewBox="0 0 24 24" width={16} height={16} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14 M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconTileGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
