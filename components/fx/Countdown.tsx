"use client";

/* ─────────────────────────────────────────────────────────────────
   COUNTDOWN
   Mount-gated on purpose: the server has no idea what time it is on
   the visitor's machine, so rendering digits during SSR guarantees a
   hydration mismatch. We render a stable skeleton, then take over.
   ───────────────────────────────────────────────────────────────── */

import { useEffect, useState } from "react";

type Parts = { d: number; h: number; m: number; s: number; done: boolean };

function diff(targetMs: number): Parts {
  const delta = targetMs - Date.now();
  if (delta <= 0) return { d: 0, h: 0, m: 0, s: 0, done: true };
  const s = Math.floor(delta / 1000);
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
    done: false,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

export function useCountdown(iso: string) {
  const target = Date.parse(iso);
  const [parts, setParts] = useState<Parts | null>(null);

  useEffect(() => {
    if (Number.isNaN(target)) return;
    setParts(diff(target));
    const id = setInterval(() => setParts(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  return parts;
}

/** Compact inline form: 02d 14h 09m 51s */
export function CountdownInline({
  iso,
  className = "",
  doneLabel = "LIVE NOW",
}: {
  iso: string;
  className?: string;
  doneLabel?: string;
}) {
  const p = useCountdown(iso);

  if (!p) {
    return (
      <span className={`font-mono tabular-nums opacity-40 ${className}`} aria-hidden>
        --d --h --m --s
      </span>
    );
  }
  if (p.done) {
    return <span className={`font-mono font-bold text-ember ${className}`}>{doneLabel}</span>;
  }
  /* Seconds are dropped below `sm`. The full string is too wide for a
     phone-width war-room bar, and the second-by-second tick is not the
     part that matters when the match is days out. */
  return (
    <span className={`font-mono tabular-nums ${className}`}>
      {p.d > 0 && <>{pad(p.d)}d </>}
      {pad(p.h)}h {pad(p.m)}m<span className="hidden sm:inline"> {pad(p.s)}s</span>
    </span>
  );
}

/** Blocked-out form: four glass tiles. Used in the drops section. */
export function CountdownBlocks({ iso, doneLabel = "LIVE" }: { iso: string; doneLabel?: string }) {
  const p = useCountdown(iso);
  const cells: [string, string][] = p
    ? [
        [pad(p.d), "days"],
        [pad(p.h), "hrs"],
        [pad(p.m), "min"],
        [pad(p.s), "sec"],
      ]
    : [
        ["--", "days"],
        ["--", "hrs"],
        ["--", "min"],
        ["--", "sec"],
      ];

  if (p?.done) {
    return (
      <div className="glow-ember inline-flex items-center gap-2 rounded-lg bg-ember/15 px-3 py-2">
        <span className="live-dot h-2 w-2 rounded-full bg-ember" />
        <span className="label-micro text-ember">{doneLabel}</span>
      </div>
    );
  }

  return (
    <div className="flex gap-1.5" role="timer" aria-label="Time until drop">
      {cells.map(([v, l]) => (
        <div
          key={l}
          className="glass-panel flex min-w-[3.1rem] flex-col items-center px-2 py-1.5 !rounded-lg"
        >
          <span className="font-mono text-base font-bold tabular-nums leading-none text-frost">
            {v}
          </span>
          <span className="mt-1 font-mono text-[0.5rem] uppercase tracking-[0.18em] text-lilac/75">
            {l}
          </span>
        </div>
      ))}
    </div>
  );
}
