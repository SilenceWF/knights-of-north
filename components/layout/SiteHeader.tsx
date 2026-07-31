"use client";

/* ─────────────────────────────────────────────────────────────────
   HEADER
   Transparent over the hero, then condenses into a glass bar once
   scrolled. Mobile opens a full-bleed glass sheet with a numbered
   nav — treated as a designed screen, not an afterthought drawer.
   ───────────────────────────────────────────────────────────────── */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Wordmark } from "@/components/brand/Crest";
import { ButtonLink } from "@/components/ui/Button";

const nav = [
  { label: "Teams", href: "/#teams", n: "01" },
  { label: "Live", href: "/#live", n: "02" },
  { label: "News", href: "/#news", n: "03" },
  { label: "Drops", href: "/#drops", n: "04" },
  { label: "Saga", href: "/#saga", n: "05" },
  { label: "About", href: "/about", n: "06" },
];

export function SiteHeader({ liveCount = 0 }: { liveCount?: number }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isLive = liveCount > 0;

  /* rAF-coalesced, and only touches state when the boolean actually
     flips. The naive version called setScrolled on every scroll event —
     hundreds per second, each one scheduling React work to set the same
     value it already had. */
  useEffect(() => {
    let queued = false;
    let current = window.scrollY > 24;
    setScrolled(current);

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const next = window.scrollY > 24;
        if (next !== current) {
          current = next;
          setScrolled(next);
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the sheet on route change, and lock scroll while it's open.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";

    /* Tell the aurora to stand down. The sheet is a full-viewport
       backdrop-filter, and the hero canvas is still technically on screen
       behind it — so without this, every canvas frame forces a re-blur of
       the entire overlay while the menu is open. */
    window.dispatchEvent(new CustomEvent("kon:overlay", { detail: { open } }));

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ember focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-bold focus:uppercase focus:text-void"
      >
        Skip to content
      </a>

      {/* Sits ABOVE the mobile sheet (z-60) so the wordmark and the close
          button stay reachable while it's open — a z-index on the burger
          itself can't escape this header's stacking context.

          Two performance notes:
          · `transition-[padding,…]`, never `transition-all`. This element
            is fixed over the animating aurora, and `all` would animate
            every property it gains — including the backdrop-filter itself,
            which is the one thing you must never animate.
          · `glass-blur` only in the scrolled state, so the bar is inert
            over the top of the hero. It re-blurs each time the aurora
            paints, which measured free (60fps, no frames over 33ms) once
            the canvas was capped to 720px at 30fps — but it is only free
            because of that. If the aurora ever goes back to full
            resolution or 60fps, re-measure this before assuming it holds.
            See the performance budget in the README. */}
      <header
        className={`fixed inset-x-0 top-0 z-[65] transition-[padding] duration-500 [transition-timing-function:var(--ease-out-expo)] ${
          scrolled ? "py-2.5" : "py-4"
        }`}
      >
        <div className="rail">
          <div
            className={`flex items-center justify-between gap-4 rounded-2xl px-3 transition-[padding,background-color,box-shadow] duration-500 [transition-timing-function:var(--ease-out-expo)] sm:px-4 ${
              scrolled ? "glass glass-blur glass-edge py-2" : "py-2.5"
            }`}
          >
            <Link href="/" aria-label="Knights of North — home" className="shrink-0">
              <Wordmark animated uid="hdr" />
            </Link>

            {/* Desktop nav */}
            <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group relative rounded-full px-3.5 py-2 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-lilac/80 transition-colors duration-300 hover:text-white-warm"
                >
                  <span className="absolute inset-0 rounded-full bg-orchid/0 transition-colors duration-300 group-hover:bg-orchid/10" />
                  <span className="relative">{item.label}</span>
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-2">
              {isLive && (
                <a
                  href="/#live"
                  className="hidden items-center gap-2 rounded-full bg-live/12 px-3 py-2 transition-colors hover:bg-live/20 sm:flex"
                >
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" />
                  <span className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.18em] text-live">
                    {liveCount} live
                  </span>
                </a>
              )}

              {/* Wrapper carries the responsive display, not the button:
                  Button's own `inline-flex` outranks a `hidden` passed in
                  via className, since Tailwind orders display utilities by
                  definition rather than by class-attribute order. */}
              <span className="hidden sm:block">
                <ButtonLink href="/contact" size="sm" variant="primary">
                  Join the order
                </ButtonLink>
              </span>

              {/* Burger */}
              <button
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-label={open ? "Close menu" : "Open menu"}
                className="glass glass-edge relative z-[70] flex h-10 w-10 items-center justify-center rounded-xl lg:hidden"
              >
                <span className="relative block h-3 w-4">
                  <span
                    className={`absolute left-0 h-[1.5px] w-full bg-frost transition-all duration-300 ${
                      open ? "top-1.5 rotate-45" : "top-0"
                    }`}
                  />
                  <span
                    className={`absolute left-0 top-1.5 h-[1.5px] w-full bg-frost transition-all duration-300 ${
                      open ? "opacity-0" : "opacity-100"
                    }`}
                  />
                  <span
                    className={`absolute left-0 h-[1.5px] w-full bg-frost transition-all duration-300 ${
                      open ? "top-1.5 -rotate-45" : "top-3"
                    }`}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile sheet */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${open ? "" : "pointer-events-none"}`}
        aria-hidden={!open}
      >
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-void/85 backdrop-blur-xl transition-opacity duration-500 ${
            open ? "opacity-100" : "opacity-0"
          }`}
        />
        <nav
          aria-label="Mobile"
          className={`absolute inset-x-0 top-0 origin-top pb-10 pt-24 transition-all duration-600 [transition-timing-function:var(--ease-out-expo)] ${
            open ? "translate-y-0 opacity-100" : "-translate-y-6 opacity-0"
          }`}
        >
          <div className="rail flex flex-col">
            {nav.map((item, i) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                style={{ transitionDelay: open ? `${120 + i * 55}ms` : "0ms" }}
                className={`group flex items-baseline gap-4 border-b border-orchid/10 py-4 transition-all duration-500 [transition-timing-function:var(--ease-out-expo)] ${
                  open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
                }`}
              >
                <span className="label-micro w-6 text-ember/70">{item.n}</span>
                <span className="display text-[2rem] text-frost transition-colors group-hover:text-ember">
                  {item.label}
                </span>
              </Link>
            ))}

            <div className="mt-8 flex flex-col gap-3">
              <ButtonLink href="/contact" size="lg" onClick={() => setOpen(false)}>
                Join the order
              </ButtonLink>
              <ButtonLink href="/#drops" variant="glass" size="lg" onClick={() => setOpen(false)}>
                Shop the drop
              </ButtonLink>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
