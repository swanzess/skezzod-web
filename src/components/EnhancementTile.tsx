import Link from "next/link";

/** The Safety Toolkit hub's tile — deliberately icon-less, per the mockup:
 *  a small eyebrow, a bold title with a trailing "↗", and a description. */
export function EnhancementTile({
  href,
  eyebrow = "Toolkit",
  title,
  description,
  status,
}: {
  href: string;
  eyebrow?: string;
  title: string;
  description: string;
  status?: string;
}) {
  return (
    <Link
      href={href}
      className="block rounded-[18px] border border-line/70 bg-surface p-6 transition hover:border-accent"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">{eyebrow}</p>
        {status && (
          <span className="shrink-0 rounded-full bg-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-muted">
            {status}
          </span>
        )}
      </div>
      <p className="mt-1.5 font-display text-lg font-bold text-ink">
        {title} <span aria-hidden="true">↗</span>
      </p>
      <p className="mt-1.5 text-sm text-muted">{description}</p>
    </Link>
  );
}
