import type { ReactNode } from "react";
import { Reveal } from "@/components/fx/Reveal";

/* ─────────────────────────────────────────────────────────────────
   SECTION SHELL + HEADER
   Every section shares one rhythm: numbered mono eyebrow, oversized
   display heading, one line of lead copy, optional action on the
   right. Repetition here is what makes the page feel designed rather
   than assembled.
   ───────────────────────────────────────────────────────────────── */

export function Section({
  id,
  children,
  className = "",
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`relative scroll-mt-28 py-24 sm:py-32 ${className}`}>
      {children}
    </section>
  );
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  lead,
  action,
  align = "left",
}: {
  index?: string;
  eyebrow: string;
  title: ReactNode;
  lead?: string;
  action?: ReactNode;
  align?: "left" | "center";
}) {
  const centred = align === "center";

  return (
    <div
      className={`mb-14 flex flex-col gap-6 sm:mb-16 ${
        centred ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <Reveal className={`max-w-3xl ${centred ? "flex flex-col items-center" : ""}`}>
        <div className="mb-5 flex items-center gap-3">
          {index && (
            <span className="label-micro text-ember" aria-hidden>
              {index}
            </span>
          )}
          <span className="h-px w-8 bg-gradient-to-r from-ember to-transparent" aria-hidden />
          <span className="label-micro text-lilac/70">{eyebrow}</span>
        </div>

        <h2 className="display text-balance text-[clamp(2.25rem,5.6vw,4.5rem)]">{title}</h2>

        {lead && (
          <p className="mt-6 max-w-2xl text-[1.0625rem] leading-relaxed text-lilac/75">{lead}</p>
        )}
      </Reveal>

      {action && (
        <Reveal delay={120} className="shrink-0">
          {action}
        </Reveal>
      )}
    </div>
  );
}

/** Thin heraldic rule — used between major page zones. */
export function Rule({ className = "" }: { className?: string }) {
  return (
    <div className={`relative flex items-center justify-center ${className}`} aria-hidden>
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-orchid/25 to-transparent" />
      <svg viewBox="0 0 24 24" className="mx-4 h-3 w-3 text-ember/60" fill="currentColor">
        <path d="M12 0l2 8 8 4-8 4-2 8-2-8-8-4 8-4z" />
      </svg>
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-orchid/25 to-transparent" />
    </div>
  );
}
