/** KathaRift brand mark — swap this component when the final logo lands. */

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="kr-mark-grad" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#a78bfa" />
          <stop offset="0.55" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#4ff0ff" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="42" height="42" rx="12" fill="url(#kr-mark-grad)" />
      {/* Rift slash */}
      <path d="M30 6 L18 42" stroke="rgba(11,14,20,0.85)" strokeWidth="4.5" strokeLinecap="round" />
      {/* K strokes */}
      <path
        d="M15 15 v18 M15 24 l9 -9 M15 24 l9 9"
        stroke="#0b0e14"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Film perforations */}
      <g fill="rgba(11,14,20,0.7)">
        <rect x="34" y="12" width="4" height="4" rx="1" />
        <rect x="34" y="22" width="4" height="4" rx="1" />
        <rect x="34" y="32" width="4" height="4" rx="1" />
      </g>
    </svg>
  );
}

export function Logo({ size = 28, wordmark = true }: { size?: number; wordmark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <LogoMark size={size} />
      {wordmark && (
        <span
          className="font-display font-bold tracking-tight text-[1.05rem] leading-none"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Katha<span className="text-[var(--kr-violet-soft)]">Rift</span>
        </span>
      )}
    </span>
  );
}
