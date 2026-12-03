import Link from "next/link";

/** The NeriNest shield mark — used standalone (ShieldBadge) and inside the wordmark (Logo). */
export function ShieldIcon({
  size = 24,
  color = "currentColor",
  strokeWidth = 1.7,
}: {
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6z" />
      <path d="m8 12 3 3 5-6" />
    </svg>
  );
}

/** The shield outline alone, no checkmark — used for the Protection nav icon,
 *  which needs the bare-shield silhouette distinct from Check's shield+tick. */
export function BareShieldIcon({
  size = 24,
  color = "currentColor",
  strokeWidth = 1.7,
}: {
  size?: number;
  color?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 2 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6z" />
    </svg>
  );
}

/** A larger decorative ring-and-shield badge for hero sections (dark/accent backgrounds). */
export function ShieldBadge({ size = 140 }: { size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        border: "1px solid rgba(255,255,255,0.35)",
        boxShadow: "0 0 0 14px rgba(255,255,255,0.06), 0 0 0 28px rgba(255,255,255,0.03)",
      }}
    >
      <ShieldIcon size={Math.round(size * 0.52)} color="var(--bg)" strokeWidth={1.3} />
    </div>
  );
}

export function Logo({
  variant = "dark",
  height = 28,
  href = "/",
}: {
  /** "dark" = ink text on a light/surface background. "light" = bg-colored text on an accent background. */
  variant?: "dark" | "light";
  height?: number;
  href?: string | null;
}) {
  const textClass = variant === "light" ? "text-bg" : "text-ink";
  const badgeClass = variant === "light" ? "bg-bg text-accent" : "bg-accent text-white";
  const badgeSize = Math.round(height * 1.35);

  const content = (
    <span
      className="inline-flex items-center gap-2.5 font-bold tracking-tight"
      style={{ fontSize: Math.round(height * 0.72) }}
    >
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-[28%] ${badgeClass}`}
        style={{ width: badgeSize, height: badgeSize }}
      >
        <ShieldIcon size={Math.round(badgeSize * 0.6)} />
      </span>
      <span className={textClass}>NeriNest</span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="NeriNest home" className="inline-block">
      {content}
    </Link>
  );
}
