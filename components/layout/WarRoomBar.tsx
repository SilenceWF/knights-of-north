"use client";

/* ─────────────────────────────────────────────────────────────────
   WAR ROOM BAR
   A broadcast-style lower third pinned to the bottom of the viewport:
   next fixture, live countdown, live-channel state, watch action.

   Deliberately not in the header — the header is for navigation, this
   is for pulse. It slides in after the hero so it never competes with
   the first impression, and it is dismissible for the session.
   ───────────────────────────────────────────────────────────────── */

import { useEffect, useState } from "react";
import { CountdownInline } from "@/components/fx/Countdown";
import { Crest } from "@/components/brand/Crest";
import type { Match } from "@/lib/data/schedule";

const DISMISS_KEY = "kon:warroom-dismissed";

export type WarRoomData = {
  nextMatch?: Match;
  divisionShort?: string;
  liveCount: number;
  liveViewerTotal: number;
};

export function WarRoomBar({ nextMatch, divisionShort, liveCount, liveViewerTotal }: WarRoomData) {
  const [shown, setShown] = useState(false);
  const [dismissed, setDismissed] = useState(true); // assume hidden until we check

  useEffect(() => {
    setDismissed(sessionStorage.getItem(DISMISS_KEY) === "1");
  }, []);

  // rAF-coalesced, and only sets state when the boolean flips. See the
  // matching note in SiteHeader.
  useEffect(() => {
    if (dismissed) return;
    let queued = false;
    let current = window.scrollY > window.innerHeight * 0.55;
    setShown(current);

    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const next = window.scrollY > window.innerHeight * 0.55;
        if (next !== current) {
          current = next;
          setShown(next);
        }
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [dismissed]);

  if (!nextMatch || dismissed) return null;

  const match = nextMatch;
  const isLive = liveCount > 0;

  const dismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, "1");
    setDismissed(true);
  };

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 transition-[transform,opacity] duration-700 [transition-timing-function:var(--ease-out-expo)] ${
        shown ? "translate-y-0 opacity-100" : "translate-y-full opacity-0"
      }`}
    >
      <div className="rail pb-3">
        {/* One of only two `glass-blur` elements on the site. It earns the
            cost because it only appears past 55% of the viewport, by which
            point the aurora has scrolled out of view and paused itself —
            so nothing behind it is repainting. */}
        <div className="glass glass-blur glass-edge grain relative overflow-hidden rounded-2xl">
          {/* Ember hairline along the top edge */}
          <span
            aria-hidden
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ember to-transparent opacity-70"
          />

          {/* Single non-wrapping row. Everything except the fixture is
              shrink-0; the fixture takes the slack and truncates. Letting
              this wrap crushed the fixture to one character per line at
              phone widths. */}
          <div className="relative flex items-center gap-3 px-3 py-2.5 sm:gap-5 sm:px-5 sm:py-3">
            {/* Label — collapses to just the crest on small screens */}
            <div className="flex shrink-0 items-center gap-2.5">
              <Crest className="h-6 w-auto" uid="wr" />
              <div className="hidden h-6 w-px bg-orchid/25 lg:block" />
              <span className="label-micro hidden text-ember lg:inline">Next battle</span>
            </div>

            {/* Fixture */}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="display truncate text-sm text-frost sm:text-lg">
                  KON <span className="text-orchid/50">vs</span> {match.opponent}
                </span>
                <span className="hidden shrink-0 rounded bg-orchid/12 px-1.5 py-0.5 font-mono text-[0.5625rem] font-bold uppercase tracking-wider text-lilac sm:inline">
                  Bo{match.bestOf}
                </span>
              </div>
              <p className="truncate font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/75 sm:text-[0.625rem]">
                {divisionShort} · {match.tournament} · {match.stage}
              </p>
            </div>

            {/* Countdown */}
            <div className="flex shrink-0 items-center gap-3">
              <div className="hidden h-8 w-px bg-orchid/20 lg:block" />
              <div className="text-right">
                <p className="hidden font-mono text-[0.5625rem] uppercase tracking-[0.2em] text-lilac/75 sm:block">
                  Starts in
                </p>
                <CountdownInline
                  iso={match.startsAt}
                  className="text-xs font-bold text-frost sm:text-base"
                />
              </div>
            </div>

            {/* Live + actions */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {isLive && (
                <a
                  href="#live"
                  className="hidden items-center gap-2 rounded-full bg-live/12 px-3 py-2 transition-colors hover:bg-live/20 md:flex"
                >
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" />
                  <span className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.16em] text-live">
                    Live
                  </span>
                  <span className="font-mono text-[0.625rem] text-live/70">
                    {liveViewerTotal.toLocaleString("en-GB")}
                  </span>
                </a>
              )}

              {match.streamUrl && (
                <a
                  href={match.streamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Watch KON versus ${match.opponent}`}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-ember to-flare px-3 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.16em] text-void transition-all duration-300 hover:brightness-110 sm:px-4"
                >
                  <span className="hidden sm:inline">Watch</span>
                  <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="currentColor" aria-hidden>
                    <path d="M4 2l10 6-10 6z" />
                  </svg>
                </a>
              )}

              <button
                onClick={dismiss}
                aria-label="Dismiss match bar"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lilac/70 transition-colors hover:bg-orchid/10 hover:text-frost"
              >
                <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden>
                  <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
