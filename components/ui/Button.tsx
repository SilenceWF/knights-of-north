import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

/* ─────────────────────────────────────────────────────────────────
   BUTTON
   Three intents. `primary` is ember and used sparingly — one per
   viewport, ideally. Everything else is glass or ghost so the accent
   keeps its force.
   ───────────────────────────────────────────────────────────────── */

type Variant = "primary" | "glass" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-full font-mono font-semibold uppercase tracking-[0.14em] transition-all duration-300 [transition-timing-function:var(--ease-out-expo)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

const sizes: Record<Size, string> = {
  sm: "px-4 py-2 text-[0.6875rem]",
  md: "px-6 py-3 text-xs",
  lg: "px-8 py-4 text-sm",
};

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-ember to-flare text-void shadow-[0_0_0_1px_rgba(255,95,15,0.5),0_10px_34px_-10px_rgba(255,95,15,0.7)] hover:shadow-[0_0_0_1px_rgba(255,95,15,0.7),0_14px_50px_-8px_rgba(255,95,15,0.85)] hover:brightness-110",
  glass:
    "glass glass-edge text-frost hover:bg-white/[0.08] hover:text-white-warm hover:shadow-[0_0_0_1px_rgba(196,171,255,0.3),0_12px_40px_-14px_rgba(144,89,255,0.5)]",
  ghost:
    "text-lilac hover:text-ember before:absolute before:inset-x-4 before:bottom-1.5 before:h-px before:origin-left before:scale-x-0 before:bg-ember before:transition-transform before:duration-400 hover:before:scale-x-100",
};

function Inner({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Shine sweep on hover */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 [transition-timing-function:var(--ease-out-expo)] group-hover:translate-x-full"
      />
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return (
    <button className={`${base} ${sizes[size]} ${variants[variant]} ${className}`} {...rest}>
      <Inner>{children}</Inner>
    </button>
  );
}

export function ButtonLink({
  children,
  href,
  variant = "primary",
  size = "md",
  className = "",
  external = false,
  ...rest
}: Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  variant?: Variant;
  size?: Size;
  external?: boolean;
}) {
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        <Inner>{children}</Inner>
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      <Inner>{children}</Inner>
    </Link>
  );
}

/** Arrow glyph that nudges on parent hover. */
export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      className={`h-3 w-3 transition-transform duration-300 group-hover:translate-x-1 ${className}`}
      fill="none"
      aria-hidden
    >
      <path
        d="M2 8h11M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
      />
    </svg>
  );
}
