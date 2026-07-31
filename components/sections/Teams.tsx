"use client";

/* ─────────────────────────────────────────────────────────────────
   DIVISIONS + ROSTER
   Tabbed by division. Cards tilt toward the pointer, rake a scanline
   on hover, and flip to a stat face on click.

   No player photos exist yet, so each card generates a monogram
   plate — hollow initial, accent gradient, ridge silhouette. It has
   to look like a decision, not a missing image.
   ───────────────────────────────────────────────────────────────── */

import { useState } from "react";
import Image from "next/image";
import { Magnetic } from "@/components/fx/Magnetic";
import { Reveal } from "@/components/fx/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { ButtonLink, Arrow } from "@/components/ui/Button";
import { flagEmoji, countryName } from "@/lib/country";
import type { Division, Player } from "@/lib/data/teams";

/* ── Ridge silhouette used on the monogram plate ────────────────── */
function Ridge({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 300 90"
      preserveAspectRatio="none"
      className={className}
      fill="currentColor"
      aria-hidden
    >
      <path d="M0 90V58l38-30 26 22 34-40 30 34 26-18 40 34 32-22 44 36v16z" opacity="0.55" />
      <path d="M0 90V72l46-24 30 18 38-26 34 28 28-14 46 26 36-16 42 28v8z" opacity="0.85" />
    </svg>
  );
}

/* ── Player card ────────────────────────────────────────────────── */
function PlayerCard({ player, accent, index }: { player: Player; accent: string; index: number }) {
  const [flipped, setFlipped] = useState(false);
  const initial = player.handle.replace(/[^a-z]/gi, "").charAt(0).toUpperCase();

  return (
    <Reveal delay={index * 70}>
      <Magnetic className="relative aspect-[3/4.15] w-full rounded-2xl" strength={7}>
        <div
          className="relative h-full w-full transition-transform duration-700 [transform-style:preserve-3d] [transition-timing-function:var(--ease-in-out-quart)]"
          style={{ transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)" }}
        >
          {/* ── FRONT ──────────────────────────────────────────── */}
          <div
            className={`glass glass-edge sweep grain absolute inset-0 overflow-hidden rounded-2xl [backface-visibility:hidden] ${
              flipped ? "pointer-events-none" : ""
            }`}
          >
            {/* Accent wash, from below like stage light */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-40"
              style={{
                background: `radial-gradient(125% 78% at 50% 108%, ${accent} 0%, transparent 60%)`,
              }}
            />
            {/* Cool top-down fill so the upper card isn't flat black */}
            <div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(180deg,rgba(109,52,212,0.28)_0%,transparent_55%)]"
            />
            {/* Broadcast scanlines — gives the empty plate a texture and
                makes it read as a designed frame, not a missing photo */}
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.13]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, rgba(255,255,255,0.16) 0 1px, transparent 1px 4px)",
              }}
            />

            {/* A real portrait when one has been uploaded; the hollow
                monogram is the designed stand-in until then. */}
            {player.photo ? (
              <Image
                src={player.photo}
                alt=""
                fill
                sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 18vw"
                className="object-cover object-top opacity-90 transition-transform duration-700 [transition-timing-function:var(--ease-out-expo)] group-hover:scale-105"
              />
            ) : (
              <span
                aria-hidden
                className="display pointer-events-none absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 select-none text-[7.5rem] leading-none text-hollow opacity-50 transition-transform duration-700 [transition-timing-function:var(--ease-out-expo)] group-hover:scale-110"
              >
                {initial}
              </span>
            )}

            {!player.photo && (
              <Ridge className="absolute inset-x-0 bottom-0 h-32 w-full text-royal" />
            )}

            {/* Scrim so the name block always clears the art behind it */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-void via-void/75 to-transparent"
            />

            {/* Top meta */}
            <div className="relative z-[5] flex items-start justify-between p-4">
              <span
                className="rounded-md px-2 py-1 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.16em]"
                style={{ background: `${accent}22`, color: accent }}
              >
                {player.role}
              </span>
              <span
                className="text-base leading-none"
                title={countryName(player.country)}
                aria-label={countryName(player.country)}
              >
                {flagEmoji(player.country) ?? player.country}
              </span>
            </div>

            {/* Name block */}
            <div className="absolute inset-x-0 bottom-0 z-[5] p-4">
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-lilac/75">
                Since {player.joined}
              </p>
              <p className="display mt-1.5 text-[1.35rem] leading-none text-frost">
                {player.handle}
              </p>
              <p className="mt-1.5 text-xs text-lilac/75">{player.realName}</p>

              <button
                onClick={() => setFlipped(true)}
                className="mt-3.5 inline-flex items-center gap-1.5 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.16em] text-ember transition-colors hover:text-flare"
              >
                Stats
                <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" aria-hidden>
                  <path d="M2 8h11M9 4l4 4-4 4" stroke="currentColor" strokeWidth="2" />
                </svg>
                <span className="sr-only">for {player.handle}</span>
              </button>
            </div>
          </div>

          {/* ── BACK ───────────────────────────────────────────── */}
          <div
            className={`glass glass-edge grain absolute inset-0 overflow-hidden rounded-2xl [backface-visibility:hidden] [transform:rotateY(180deg)] ${
              flipped ? "" : "pointer-events-none"
            }`}
          >
            <div
              aria-hidden
              className="absolute inset-0 opacity-[0.3]"
              style={{
                background: `linear-gradient(160deg, ${accent}26 0%, transparent 55%)`,
              }}
            />

            <div className="relative z-[5] flex h-full flex-col p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="display text-base leading-none text-frost">{player.handle}</p>
                  <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-lilac/75">
                    {countryName(player.country)}
                  </p>
                </div>
                <button
                  onClick={() => setFlipped(false)}
                  aria-label={`Close stats for ${player.handle}`}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lilac/75 transition-colors hover:bg-orchid/12 hover:text-frost"
                >
                  <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden>
                    <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.6" />
                  </svg>
                </button>
              </div>

              <dl className="mt-4 space-y-2.5">
                {player.stats.map((st) => (
                  <div
                    key={st.label}
                    className="flex items-baseline justify-between gap-2 border-b border-orchid/10 pb-2"
                  >
                    <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/75">
                      {st.label}
                    </dt>
                    <dd className="font-mono text-sm font-bold tabular-nums text-frost">
                      {st.value}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-3">
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                  {player.signature.label}
                </p>
                <p className="mt-0.5 font-mono text-xs font-bold" style={{ color: accent }}>
                  {player.signature.value}
                </p>
              </div>

              <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                {player.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md bg-orchid/12 px-2 py-1 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-lilac transition-colors hover:bg-ember/25 hover:text-ember"
                  >
                    {s.label}
                    <span className="sr-only"> — {player.handle}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Magnetic>
    </Reveal>
  );
}

/* ── Division meta panel ────────────────────────────────────────── */
function DivisionMeta({ division }: { division: Division }) {
  return (
    <Reveal className="mb-9">
      <div className="glass glass-edge brackets grain relative overflow-hidden rounded-2xl">
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.14]"
          style={{
            background: `radial-gradient(90% 140% at 8% 0%, ${division.accent} 0%, transparent 58%)`,
          }}
        />
        <div className="relative grid gap-6 p-6 sm:p-8 md:grid-cols-[1.9fr_1fr_1.1fr] md:items-center">
          <div>
            <p className="label-micro" style={{ color: division.accent }}>
              {division.gameShort} division
            </p>
            {/* text-wrap:nowrap beats the `display` utility's balance,
                which otherwise splits "Counter-Strike 2" at the hyphen */}
            <h3 className="display mt-2 text-[clamp(1.5rem,2.9vw,2.15rem)] text-frost [text-wrap:nowrap]">
              {division.game}
            </h3>
            <p className="mt-2 text-sm text-lilac/75">{division.league}</p>
          </div>

          <div className="flex gap-8 md:justify-center">
            <div>
              <p className="label-micro text-lilac/70">Standing</p>
              <p className="mt-1.5 font-mono text-lg font-bold text-frost">{division.standing}</p>
            </div>
            <div>
              <p className="label-micro text-lilac/70">Founded</p>
              <p className="mt-1.5 font-mono text-lg font-bold text-frost">
                {division.established}
              </p>
            </div>
          </div>

          <div className="md:text-right">
            <p className="label-micro text-lilac/70">Coaching</p>
            {division.staff.map((st) => (
              <p key={st.handle} className="mt-1.5 text-sm text-frost">
                <span className="font-mono font-bold">{st.handle}</span>
                <span className="text-lilac/75">
                  {" "}
                  · {st.realName} · {st.role}
                </span>
              </p>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/* ── Section ────────────────────────────────────────────────────── */
export function Teams({ divisions }: { divisions: Division[] }) {
  // Hooks must run unconditionally, so the empty-roster guard comes after.
  const [activeId, setActiveId] = useState(divisions[0]?.id ?? "");
  const active = divisions.find((d) => d.id === activeId) ?? divisions[0];

  if (!active) return null;

  return (
    <Section id="teams">
      <div className="rail">
        <SectionHeader
          index="01"
          eyebrow="The divisions"
          title={
            <>
              Nineteen athletes.
              <br />
              <span className="text-ember-grad">One standard.</span>
            </>
          }
          lead="Four competitive rosters, each built from Nordic talent rather than bought off the transfer market. Seven of the nineteen came through our own academy."
          action={
            <ButtonLink href="/about#academy" variant="glass">
              Academy programme <Arrow />
            </ButtonLink>
          }
        />

        {/* Division tabs */}
        <Reveal className="mb-9">
          <div
            role="tablist"
            aria-label="Divisions"
            className="no-bar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
          >
            {divisions.map((d) => {
              const isActive = d.id === activeId;
              return (
                <button
                  key={d.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveId(d.id)}
                  className={`group relative shrink-0 overflow-hidden rounded-full px-5 py-3 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.16em] transition-all duration-400 [transition-timing-function:var(--ease-out-expo)] ${
                    isActive
                      ? "text-void"
                      : "glass glass-edge text-lilac/70 hover:text-white-warm"
                  }`}
                  style={
                    isActive
                      ? {
                          background: `linear-gradient(100deg, ${d.accent}, ${d.accent}bb)`,
                          boxShadow: `0 0 0 1px ${d.accent}80, 0 10px 32px -12px ${d.accent}`,
                        }
                      : undefined
                  }
                >
                  <span className="relative flex items-center gap-2">
                    {d.gameShort}
                    <span className={isActive ? "opacity-60" : "opacity-40"}>
                      {d.roster.length}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Active division. `key` remounts the subtree so reveal
            animations replay on every tab change. */}
        <div key={active.id}>
          <DivisionMeta division={active} />
          <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-5">
            {active.roster.map((p, i) => (
              <PlayerCard key={p.id} player={p} accent={active.accent} index={i} />
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
