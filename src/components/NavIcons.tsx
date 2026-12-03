/** The app-shell sidebar's icon set — plain stroke icons (viewBox 24x24,
 *  stroke-width 1.7, round caps/joins, no fill), matching the icon style
 *  from the NeriNest-Enhanced mockups so the sidebar carries the same
 *  visual language the rest of the brand already uses (see Logo.tsx's
 *  ShieldIcon/BareShieldIcon, which this set complements). Path data is
 *  copied from the mockup's own rendered markup, not reinvented. */
export function HomeIcon({ size = 23 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 10l9-7 9 7v10H3z M9 20v-7h6v7" />
    </svg>
  );
}

export function LearnIcon({ size = 23 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 5q5-2 9 2 4-4 9-2v14q-5-2-9 2-4-4-9-2z M12 7v14" />
    </svg>
  );
}

export function IntelIcon({ size = 23 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 19h18 M5 15l5-5 4 3 6-8" />
    </svg>
  );
}

export function VaultIcon({ size = 23 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 10h14v11H5z M8 10V7a4 4 0 018 0v3" />
    </svg>
  );
}

export function AccountIcon({ size = 23 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 12a4 4 0 100-8 4 4 0 000 8 M4 21a8 8 0 0116 0" />
    </svg>
  );
}

export function FamilyIcon({ size = 23 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 11a3 3 0 100-6 3 3 0 000 6 M2 20v-2a6 6 0 0112 0v2 M16 5a3 3 0 010 6 M16 14q6 0 6 6" />
    </svg>
  );
}

export function HistoryIcon({ size = 23 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 12a9 9 0 109-9 M3 4v8h8 M12 7v5l4 2" />
    </svg>
  );
}

export function ArrowRightIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14 M13 6l6 6-6 6" />
    </svg>
  );
}
