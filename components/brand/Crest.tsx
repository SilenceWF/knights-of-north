/* ─────────────────────────────────────────────────────────────────
   THE CREST
   Heraldic shield · north star · mountain range.
   Knights (shield) of the North (star + peaks). Reads at 16px.

   Pure SVG, no raster asset. `uid` namespaces the gradient ids so
   multiple crests on one page don't collide.
   ───────────────────────────────────────────────────────────────── */

type CrestProps = {
  className?: string;
  /** Flat single-colour render for tight/monochrome contexts. */
  mono?: boolean;
  /** Adds an animated sheen sweep across the shield face. */
  animated?: boolean;
  uid?: string;
};

export function Crest({ className, mono = false, animated = false, uid = "c" }: CrestProps) {
  const g = (n: string) => `kon-${uid}-${n}`;

  return (
    <svg
      viewBox="0 0 64 72"
      className={className}
      role="img"
      aria-label="Knights of North crest"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={g("shield")} x1="8" y1="4" x2="56" y2="68" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#241640" />
          <stop offset="0.55" stopColor="#180f2d" />
          <stop offset="1" stopColor="#0a0715" />
        </linearGradient>

        <linearGradient id={g("edge")} x1="10" y1="2" x2="54" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c4abff" />
          <stop offset="0.45" stopColor="#9059ff" />
          <stop offset="0.78" stopColor="#6d34d4" />
          <stop offset="1" stopColor="#ff5f0f" />
        </linearGradient>

        <linearGradient id={g("star")} x1="24" y1="8" x2="42" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffc04a" />
          <stop offset="0.5" stopColor="#ff8534" />
          <stop offset="1" stopColor="#ff5f0f" />
        </linearGradient>

        <linearGradient id={g("peaks")} x1="12" y1="34" x2="52" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#c4abff" />
          <stop offset="1" stopColor="#6d34d4" />
        </linearGradient>

        <clipPath id={g("clip")}>
          <path d="M32 2.5 L59.5 13 V38.5 L32 69.5 L4.5 38.5 V13 Z" />
        </clipPath>
      </defs>

      {/* Shield face */}
      <path
        d="M32 2.5 L59.5 13 V38.5 L32 69.5 L4.5 38.5 V13 Z"
        fill={mono ? "currentColor" : `url(#${g("shield")})`}
        fillOpacity={mono ? 0.12 : 1}
      />

      {/* Mountain range — sits behind the star, clipped to the shield */}
      <g clipPath={`url(#${g("clip")})`}>
        <path
          d="M2 60 L20 36.5 L27.5 47 L38 30 L54 52.5 L62 60 V72 H2 Z"
          fill={mono ? "currentColor" : `url(#${g("peaks")})`}
          fillOpacity={mono ? 0.5 : 0.92}
        />
        {/* Snowline highlight on the taller peak */}
        <path
          d="M38 30 L44.5 39 L41 40.5 L38 36.5 L34.5 42 L31.5 37.5 Z"
          fill={mono ? "currentColor" : "#ece5ff"}
          fillOpacity={mono ? 0.7 : 0.85}
        />

        {animated && (
          <path d="M-10 44 L14 -6 L26 -6 L2 44 Z" fill="#ffffff" fillOpacity="0.07">
            <animateTransform
              attributeName="transform"
              type="translate"
              from="-14 0"
              to="86 0"
              dur="4.5s"
              begin="1s"
              repeatCount="indefinite"
            />
          </path>
        )}
      </g>

      {/* North star — four sharp points, vertical axis dominant */}
      <path
        d="M32 7 L34.7 17.3 L45 20 L34.7 22.7 L32 33 L29.3 22.7 L19 20 L29.3 17.3 Z"
        fill={mono ? "currentColor" : `url(#${g("star")})`}
      />
      {/* Diagonal sparkle rays */}
      <path
        d="M32 7 L34.7 17.3 L45 20 L34.7 22.7 L32 33 L29.3 22.7 L19 20 L29.3 17.3 Z"
        fill={mono ? "currentColor" : `url(#${g("star")})`}
        fillOpacity="0.45"
        transform="rotate(45 32 20)"
        style={{ transformOrigin: "32px 20px" }}
      />

      {/* Shield edge, drawn last so it sits over the peaks */}
      <path
        d="M32 2.5 L59.5 13 V38.5 L32 69.5 L4.5 38.5 V13 Z"
        stroke={mono ? "currentColor" : `url(#${g("edge")})`}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────────
   WORDMARK LOCKUP — crest + stacked type
   ───────────────────────────────────────────────────────────────── */

export function Wordmark({
  className = "",
  compact = false,
  animated = false,
  uid = "wm",
}: {
  className?: string;
  compact?: boolean;
  animated?: boolean;
  uid?: string;
}) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <Crest className={compact ? "h-7 w-auto" : "h-9 w-auto"} animated={animated} uid={uid} />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="display text-[0.95rem] tracking-[-0.02em] text-white-warm">
            Knights of
          </span>
          <span className="display text-[0.95rem] tracking-[0.02em] text-ember-grad">North</span>
        </span>
      )}
    </span>
  );
}
