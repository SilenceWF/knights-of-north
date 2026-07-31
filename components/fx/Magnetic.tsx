"use client";

/* ─────────────────────────────────────────────────────────────────
   MAGNETIC TILT
   Pointer-tracked 3D tilt plus a light source that follows the
   cursor across the surface. Applied to roster and drop cards.

   Guards: fine pointers only, reduced-motion opt-out, and all writes
   batched into one rAF so a fast mouse can't thrash layout.
   ───────────────────────────────────────────────────────────────── */

import { useEffect, useRef, type ReactNode } from "react";

export function Magnetic({
  children,
  className = "",
  strength = 9,
  glare = true,
}: {
  children: ReactNode;
  className?: string;
  /** Max rotation in degrees. */
  strength?: number;
  glare?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let raf = 0;
    let nx = 0;
    let ny = 0;
    let active = false;

    const apply = () => {
      raf = 0;
      if (!active) {
        el.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)";
        el.style.setProperty("--glare-opacity", "0");
        // Release the layer. A permanent `will-change: transform` on every
        // roster and drop card keeps ~a dozen compositing layers alive for
        // the whole session, which is memory spent on nothing most of the
        // time. Promote on hover, drop it again after.
        el.style.willChange = "auto";
        return;
      }
      el.style.willChange = "transform";
      el.style.transform = `perspective(900px) rotateX(${(-ny * strength).toFixed(
        2,
      )}deg) rotateY(${(nx * strength).toFixed(2)}deg) translateZ(0)`;
      if (glare) {
        el.style.setProperty("--glare-x", `${((nx + 1) / 2) * 100}%`);
        el.style.setProperty("--glare-y", `${((ny + 1) / 2) * 100}%`);
        el.style.setProperty("--glare-opacity", "1");
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      active = true;
      schedule();
    };

    const onLeave = () => {
      active = false;
      schedule();
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [strength, glare]);

  return (
    <div
      ref={ref}
      className={`transition-transform duration-500 [transition-timing-function:var(--ease-out-expo)] ${className}`}
    >
      {children}
      {glare && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] opacity-[var(--glare-opacity,0)] transition-opacity duration-300"
          style={{
            background:
              "radial-gradient(42% 42% at var(--glare-x,50%) var(--glare-y,50%), rgba(255,255,255,0.13), rgba(255,133,52,0.07) 42%, transparent 70%)",
          }}
        />
      )}
    </div>
  );
}
