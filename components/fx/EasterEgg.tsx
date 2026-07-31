"use client";

/* ─────────────────────────────────────────────────────────────────
   EASTER EGG — type "north" anywhere on the site.
   The aurora surges, a rune banner drops, and the console gets a
   recruiting pitch. Ignores keystrokes while a field is focused, so
   it never fires mid-form.
   ───────────────────────────────────────────────────────────────── */

import { useEffect, useState } from "react";
import { org } from "@/lib/data/org";

const SEQUENCE = "north";

export function EasterEgg() {
  const [fired, setFired] = useState(false);

  useEffect(() => {
    // Hiring pitch for anyone who opens devtools.
    console.log(
      `%c ⬢ KNIGHTS OF NORTH %c ${org.latin} — ${org.latinTranslation}\n` +
        `%cYou opened the console. That is exactly the instinct we hire for.\n` +
        `Front-end roles at The Keep: ${org.email}\n\n` +
        `psst — type "north"`,
      "background:#ff5f0f;color:#06040c;font-weight:bold;padding:4px 6px;border-radius:3px",
      "color:#c4abff;font-weight:bold",
      "color:#9059ff",
    );
  }, []);

  useEffect(() => {
    let buffer = "";

    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const tag = el?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        (el as HTMLElement | null)?.isContentEditable
      ) {
        return;
      }
      if (e.key.length !== 1) return;

      buffer = (buffer + e.key.toLowerCase()).slice(-SEQUENCE.length);
      if (buffer !== SEQUENCE) return;

      buffer = "";
      window.dispatchEvent(new Event("kon:surge"));
      setFired(true);
      window.setTimeout(() => setFired(false), 4200);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[90] flex justify-center transition-all duration-700 [transition-timing-function:var(--ease-out-expo)] ${
        fired ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
      }`}
    >
      <div className="glass-panel glow-ember mt-24 flex items-center gap-3 px-5 py-3">
        <span className="live-dot h-2 w-2 rounded-full bg-ember" />
        <span className="label-micro text-ember">Aurora surge</span>
        <span className="h-3 w-px bg-orchid/30" />
        <span className="font-mono text-xs text-lilac">{org.latin}</span>
      </div>
    </div>
  );
}
