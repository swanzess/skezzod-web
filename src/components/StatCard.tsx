"use client";

import Link from "next/link";

/** A small stat tile — uppercase eyebrow, a large bold value, a muted
 *  caption underneath. Matches the mockup's `.metric` card pattern.
 *
 *  `caption` doubles as a link label (e.g. "Manage plan →") in the mockup,
 *  but was rendered as plain text with nothing behind it. Pass `href` to
 *  make the whole card a real link to wherever that caption promises to go;
 *  omit it for a card that's genuinely just a number (nothing to click). */
export function StatCard({
  eyebrow,
  value,
  caption,
  href,
}: {
  eyebrow: string;
  value: string;
  caption: string;
  href?: string;
}) {
  const content = (
    <>
      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">{eyebrow}</p>
      <p className="mt-1.5 font-display text-3xl font-bold tracking-tight text-ink">{value}</p>
      <p className={`mt-1 text-sm ${href ? "font-semibold text-accent" : "text-muted"}`}>{caption}</p>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block rounded-[18px] border border-line/70 bg-surface p-5 transition hover:border-accent"
      >
        {content}
      </Link>
    );
  }

  return <div className="rounded-[18px] border border-line/70 bg-surface p-5">{content}</div>;
}
