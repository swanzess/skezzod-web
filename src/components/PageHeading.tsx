/** The small-eyebrow + serif-h1 + muted-description header used at the top
 *  of every page inside the app, matching the mockup's `.heading` pattern
 *  (small uppercase label, large Playfair h1, one muted line underneath). */
export function PageHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-6">
      {eyebrow && (
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted">{eyebrow}</p>
      )}
      <h1 className="mt-1.5 font-display text-3xl font-bold leading-tight text-ink sm:text-4xl">{title}</h1>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
    </div>
  );
}
