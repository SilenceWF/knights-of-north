"use client";

/* ─────────────────────────────────────────────────────────────────
   AURORA
   A live northern-lights field: three sinusoidal "curtains" drawn as
   vertical gradient strips with additive blending, over slow-drifting
   violet blobs and one ember flare.

   Performance discipline — this runs behind the hero, so it must be
   nearly free:
   · renders at 0.5× device pixels, upscaled by CSS (blur hides it)
   · pauses when scrolled out of view (IntersectionObserver)
   · pauses when the tab is hidden
   · draws a single static frame under prefers-reduced-motion
   · bails to a CSS gradient if canvas 2D is unavailable

   Easter egg: `window.dispatchEvent(new Event("kon:surge"))` spikes
   the intensity and lets it decay. Wired to typing "north".
   ───────────────────────────────────────────────────────────────── */

import { useEffect, useRef } from "react";

type Curtain = {
  baseY: number;
  amp: number;
  amp2: number;
  freq: number;
  freq2: number;
  speed: number;
  speed2: number;
  height: number;
  hue: [number, number, number];
  alpha: number;
};

const CURTAINS: Curtain[] = [
  {
    baseY: 0.3,
    amp: 0.075,
    amp2: 0.03,
    freq: 1.7,
    freq2: 4.3,
    speed: 0.045,
    speed2: 0.085,
    height: 0.52,
    hue: [144, 89, 255], // orchid
    alpha: 0.3,
  },
  {
    baseY: 0.44,
    amp: 0.055,
    amp2: 0.042,
    freq: 2.6,
    freq2: 6.1,
    speed: -0.062,
    speed2: 0.11,
    height: 0.42,
    hue: [196, 171, 255], // lilac
    alpha: 0.2,
  },
  {
    baseY: 0.58,
    amp: 0.048,
    amp2: 0.022,
    freq: 3.4,
    freq2: 7.8,
    speed: 0.078,
    speed2: -0.13,
    height: 0.3,
    hue: [255, 95, 15], // ember — the accent, used sparingly
    alpha: 0.14,
  },
];

export function Aurora({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0.5, y: 0.35, active: false });
  const surge = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ── Performance budget ───────────────────────────────────────────
       An earlier version of this ran at 4fps on a Mac mini. Three rules
       came out of fixing it, and breaking any one of them brings the lag
       straight back:

       1. ONE blur pass per frame. `ctx.filter` applies per drawing
          operation, so setting it around ~600 per-column fillRects meant
          ~600 blur passes every frame. Curtains are now drawn unfiltered
          to an offscreen canvas and composited once, blurred.
       2. NO per-column gradient allocation. One gradient per curtain is
          built in local space at resize time, then translated into place
          per column, with the shimmer applied via globalAlpha.
       3. CAP the backing store. This is a heavily blurred background; it
          gains nothing from a 2400px-wide buffer, and on a large display
          the uncapped version was pushing >1M pixels per frame.
       ──────────────────────────────────────────────────────────────── */
    const SCALE = 0.5;
    const MAX_W = 720; // backing-store cap, independent of viewport
    const FPS = 30; // a soft background does not need 60
    const FRAME_MS = 1000 / FPS;

    ctx.filter = "blur(1px)";
    const canFilter = ctx.filter === "blur(1px)";
    ctx.filter = "none";
    const CURTAIN_BLUR = 5;

    // Offscreen buffer: curtains are composited here, then blurred once.
    const off = document.createElement("canvas");
    const offCtx = off.getContext("2d", { alpha: true });
    if (!offCtx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let running = true; // tab is foregrounded
    let visible = true; // canvas is on screen
    let overlayed = false; // a full-screen overlay is covering us
    let t = reduced ? 12 : 0;
    let lastFrame = 0;

    const shouldRun = () => running && visible && !overlayed;

    /* One gradient per curtain, defined at y = 0..height so it can be
       translated into position rather than rebuilt per column. */
    let grads: { grad: CanvasGradient; height: number }[] = [];

    const buildGradients = () => {
      grads = CURTAINS.map((c) => {
        const height = Math.max(1, c.height * h);
        const grad = offCtx.createLinearGradient(0, 0, 0, height);
        const [r, gg, b] = c.hue;
        grad.addColorStop(0, `rgba(${r},${gg},${b},0)`);
        grad.addColorStop(0.16, `rgba(${r},${gg},${b},1)`);
        grad.addColorStop(0.45, `rgba(${r},${gg},${b},0.42)`);
        grad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
        return { grad, height };
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const scale = Math.min(SCALE, MAX_W / Math.max(rect.width, 1));
      w = Math.max(1, Math.round(rect.width * scale));
      h = Math.max(1, Math.round(rect.height * scale));
      canvas.width = w;
      canvas.height = h;
      off.width = w;
      off.height = h;
      buildGradients();
      if (reduced) draw();
    };

    /* ── Painters ───────────────────────────────────────────────── */

    const paintBlobs = () => {
      const blobs = [
        { x: 0.22, y: 0.24, r: 0.68, c: [61, 35, 112], a: 0.62, sx: 0.021, sy: 0.013 },
        { x: 0.78, y: 0.34, r: 0.58, c: [109, 52, 212], a: 0.4, sx: -0.017, sy: 0.019 },
        { x: 0.52, y: 0.76, r: 0.72, c: [36, 22, 64], a: 0.7, sx: 0.011, sy: -0.009 },
      ];
      for (const b of blobs) {
        const cx = (b.x + Math.sin(t * b.sx * 6) * 0.07) * w;
        const cy = (b.y + Math.cos(t * b.sy * 6) * 0.05) * h;
        const r = b.r * Math.max(w, h) * 0.62;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, `rgba(${b.c[0]},${b.c[1]},${b.c[2]},${b.a})`);
        grad.addColorStop(0.55, `rgba(${b.c[0]},${b.c[1]},${b.c[2]},${b.a * 0.35})`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
    };

    /* Draws onto the OFFSCREEN buffer, unfiltered. The prebuilt gradient
       is translated into place and the shimmer rides on globalAlpha, so
       the inner loop allocates nothing. */
    const paintCurtain = (c: Curtain, index: number, boost: number) => {
      const { grad, height } = grads[index];
      const step = Math.max(4, Math.floor(w / 90));

      offCtx.fillStyle = grad;

      for (let x = 0; x <= w; x += step) {
        const nx = x / w;
        const wave =
          Math.sin(nx * Math.PI * c.freq + t * c.speed * 6) * c.amp +
          Math.sin(nx * Math.PI * c.freq2 + t * c.speed2 * 6) * c.amp2;
        const y = (c.baseY + wave) * h;

        /* Vertical shimmer: each column's brightness breathes on its
           own phase, which is what makes it read as aurora rather
           than as a wavy band. Kept low-frequency so the bands stay
           wide — narrow ones survive the blur and read as stripes. */
        const shimmer = 0.66 + 0.34 * Math.sin(nx * 11 + t * 1.15);
        offCtx.globalAlpha = Math.min(1, c.alpha * shimmer * (1 + boost * 1.5));

        offCtx.setTransform(1, 0, 0, 1, 0, y);
        offCtx.fillRect(x, 0, step + 1, height);
      }

      offCtx.setTransform(1, 0, 0, 1, 0, 0);
      offCtx.globalAlpha = 1;
    };

    const paintPointerGlow = () => {
      if (!pointer.current.active) return;
      const cx = pointer.current.x * w;
      const cy = pointer.current.y * h;
      const r = Math.min(w, h) * 0.42;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, "rgba(255,133,52,0.1)");
      grad.addColorStop(0.4, "rgba(144,89,255,0.055)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    };

    const draw = () => {
      // Blobs go straight to the visible canvas — radial gradients are
      // already smooth and need no blur.
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      paintBlobs();

      // Curtains: assemble unfiltered offscreen, then ONE blurred blit.
      offCtx.globalCompositeOperation = "lighter";
      offCtx.clearRect(0, 0, w, h);
      const boost = surge.current;
      for (let i = 0; i < CURTAINS.length; i++) paintCurtain(CURTAINS[i], i, boost);

      ctx.globalCompositeOperation = "lighter";
      if (canFilter) ctx.filter = `blur(${CURTAIN_BLUR}px)`;
      ctx.drawImage(off, 0, 0);
      if (canFilter) ctx.filter = "none";

      paintPointerGlow();
      ctx.globalCompositeOperation = "source-over";
    };

    const frame = (now: number) => {
      if (!shouldRun()) return;
      raf = requestAnimationFrame(frame);

      // Throttle to FPS, and advance time by real elapsed seconds so the
      // motion runs at the same speed whatever rate we settle at.
      const dt = now - lastFrame;
      if (dt < FRAME_MS) return;
      lastFrame = now;

      const seconds = Math.min(0.1, dt / 1000);
      t += seconds;
      if (surge.current > 0) surge.current = Math.max(0, surge.current - seconds * 0.36);
      draw();
    };

    const start = () => {
      if (reduced || raf) return;
      // Reset the clock so resuming after a pause doesn't jump the motion.
      lastFrame = performance.now() - FRAME_MS;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    // Single source of truth for "should we be burning frames right now".
    const sync = () => (shouldRun() ? start() : stop());

    /* ── Wiring ─────────────────────────────────────────────────── */

    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    const onVisibility = () => {
      running = !document.hidden;
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);

    // A full-screen overlay (the mobile nav sheet) is in front of us —
    // keep animating and every one of its frames pays for a re-blur.
    const onOverlay = (e: Event) => {
      overlayed = !!(e as CustomEvent<{ open: boolean }>).detail?.open;
      sync();
    };
    window.addEventListener("kon:overlay", onOverlay);

    /* The rect is cached rather than measured per move. This is a global
       pointermove listener, and getBoundingClientRect() forces a layout
       flush — doing that on every mouse move is a classic thrash. The
       cache is refreshed on resize and scroll instead. */
    let rect = canvas.getBoundingClientRect();
    const refreshRect = () => {
      rect = canvas.getBoundingClientRect();
    };

    const onPointer = (e: PointerEvent) => {
      if (!rect.width || !rect.height) return;
      pointer.current = {
        x: (e.clientX - rect.left) / rect.width,
        y: (e.clientY - rect.top) / rect.height,
        active: true,
      };
    };
    // Fine pointers only — no glow chasing a finger on mobile.
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (finePointer) {
      window.addEventListener("pointermove", onPointer, { passive: true });
      window.addEventListener("scroll", refreshRect, { passive: true });
      window.addEventListener("resize", refreshRect);
    }

    const onSurge = () => {
      surge.current = 1;
      if (reduced) draw();
    };
    window.addEventListener("kon:surge", onSurge);

    if (!reduced) start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("kon:overlay", onOverlay);
      if (finePointer) {
        window.removeEventListener("pointermove", onPointer);
        window.removeEventListener("scroll", refreshRect);
        window.removeEventListener("resize", refreshRect);
      }
      window.removeEventListener("kon:surge", onSurge);
    };
  }, []);

  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden>
      {/* Fallback tint — visible before paint and if canvas fails */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_20%_10%,#241640_0%,transparent_58%),radial-gradient(100%_80%_at_82%_28%,#3d2370_0%,transparent_62%),linear-gradient(#06040c,#0a0715)]" />
      {/* No CSS filter or will-change here on purpose — the softening
          happens inside the draw loop. See the note in the effect. */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
      {/* Vignette: pulls focus to centre, hides canvas edges */}
      <div className="absolute inset-0 bg-[radial-gradient(115%_85%_at_50%_38%,transparent_28%,rgba(6,4,12,0.55)_72%,#06040c_100%)]" />
      {/* Bottom fade into page background */}
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-b from-transparent to-void" />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────
   STARFIELD — deterministic, so server and client agree
   ───────────────────────────────────────────────────────────────── */

export function Starfield({ count = 90 }: { count?: number }) {
  // Cheap LCG keeps positions identical between SSR and hydration.
  let seed = 1337;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };

  const stars = Array.from({ length: count }, () => ({
    left: rand() * 100,
    top: rand() * 100,
    size: 0.5 + rand() * 1.6,
    opacity: 0.16 + rand() * 0.6,
    delay: rand() * 6,
    dur: 3 + rand() * 5,
  }));

  /* Only every eighth star drifts. A transform animation promotes its
     element to a compositing layer for as long as it runs, so animating
     all ninety meant ninety permanent layers per page — real memory, for
     motion nobody can point to. A dozen moving among static ones reads
     the same, and the aurora behind them supplies the actual life. */
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-frost"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: `${s.size}px`,
            height: `${s.size}px`,
            opacity: s.opacity,
            animation:
              i % 8 === 0 ? `float-slow ${s.dur}s ease-in-out ${s.delay}s infinite` : undefined,
          }}
        />
      ))}
    </div>
  );
}
