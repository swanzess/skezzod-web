/** A small stat tile — uppercase eyebrow, a large bold value, a muted
 *  caption underneath. Matches the mockup's `.metric` card pattern. */
export function StatCard({
  eyebrow,
  value,
  caption,
}: {
  eyebrow: string;
  value: string;
  caption: string;
}) {
  return (
    <div className="rounded-[18px] border border-line/70 bg-surface p-5">
      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted">{eyebrow}</p>
      <p className="mt-1.5 font-display text-3xl font-bold tracking-tight text-ink">{value}</p>
      <p className="mt-1 text-sm text-muted">{caption}</p>
    </div>
  );
}
