import { Aurora, Starfield } from "@/components/fx/Aurora";
import { Reveal } from "@/components/fx/Reveal";
import { StatCounter } from "@/components/fx/StatCounter";
import { ButtonLink, Arrow } from "@/components/ui/Button";
import { getOrg, getStats, getStreams } from "@/lib/content";

/* ─────────────────────────────────────────────────────────────────
   HERO
   Layers, back to front:
   1 aurora canvas + starfield
   2 hollow oversized wordmark (depth, not decoration)
   3 the claim
   4 glass stat rail across the bottom
   5 vertical social rail on the left gutter
   ───────────────────────────────────────────────────────────────── */

export async function Hero() {
  const [org, stats, streams] = await Promise.all([getOrg(), getStats(), getStreams()]);
  const { live: liveStreams, liveViewerTotal } = streams;
  const isLive = liveStreams.length > 0;

  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden pb-8 pt-28 sm:pb-12">
      <Aurora />
      <Starfield />

      {/* Hollow backdrop word. One word, not the full lockup — the
          lockup at this scale overflows to an unreadable smear, whereas
          NORTH stays legible and echoes the accent line of the claim. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[8%] select-none overflow-hidden"
      >
        <p className="display whitespace-nowrap text-center text-[clamp(5rem,25vw,22rem)] leading-none text-hollow opacity-[0.22]">
          North
        </p>
      </div>

      {/* Vertical social rail — desktop gutter */}
      <div className="pointer-events-none absolute bottom-0 left-0 top-0 hidden items-center xl:flex">
        <div className="pointer-events-auto flex flex-col items-center gap-6 pl-5">
          <span className="h-16 w-px bg-gradient-to-b from-transparent to-orchid/40" />
          {org.socials.slice(0, 4).map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[0.625rem] uppercase tracking-[0.22em] text-lilac/75 transition-colors duration-300 hover:text-ember [writing-mode:vertical-rl]"
            >
              {s.label}
            </a>
          ))}
          <span className="h-16 w-px bg-gradient-to-t from-transparent to-orchid/40" />
        </div>
      </div>

      {/* ── Claim ─────────────────────────────────────────────────── */}
      <div className="rail relative z-10 flex flex-1 flex-col justify-center">
        <div className="max-w-6xl">
          <Reveal>
            <div className="mb-7 flex flex-wrap items-center gap-3">
              <span className="glass glass-edge rounded-full px-3 py-1.5">
                <span className="label-micro text-lilac">
                  Est. {org.founded} — {org.hq}
                </span>
              </span>
              {isLive && (
                <a
                  href="#live"
                  className="group flex items-center gap-2 rounded-full bg-live/12 px-3 py-1.5 transition-colors hover:bg-live/20"
                >
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-live" />
                  <span className="font-mono text-[0.625rem] font-bold uppercase tracking-[0.18em] text-live">
                    {liveStreams.length} channels live ·{" "}
                    {liveViewerTotal.toLocaleString("en-GB")} watching
                  </span>
                </a>
              )}
            </div>
          </Reveal>

          <Reveal delay={90}>
            {/* Sized so both lines survive on one line each at desktop —
                "Hold the north." is the widest string on the page. */}
            <h1 className="display text-[clamp(2.5rem,6.5vw,5.75rem)]">
              <span className="block text-frost-grad">Hold the line.</span>
              <span className="block">
                <span className="text-frost-grad">Hold the </span>
                <span className="text-ember-grad">north.</span>
              </span>
            </h1>
          </Reveal>

          <Reveal delay={180}>
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-lilac/80 sm:text-xl">
              Four divisions. Nineteen athletes. One standard. Nordic talent spent a decade leaving
              the moment it got good — <span className="text-frost">we are the reason to stay.</span>
            </p>
          </Reveal>

          <Reveal delay={260}>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <ButtonLink href="#teams" size="lg">
                Meet the roster <Arrow />
              </ButtonLink>
              <ButtonLink href="#live" variant="glass" size="lg">
                {isLive ? "Watch live now" : "Streams & schedule"}
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>

      {/* ── Stat rail ─────────────────────────────────────────────── */}
      <div className="rail relative z-10 mt-12">
        <Reveal delay={340}>
          <dl className="glass glass-edge grain relative grid grid-cols-2 gap-px overflow-hidden rounded-2xl md:grid-cols-4">
            {stats.map((s) => (
              <div
                key={s.label}
                className="relative px-5 py-6 sm:px-7 sm:py-7 [&:not(:last-child)]:after:absolute [&:not(:last-child)]:after:inset-y-4 [&:not(:last-child)]:after:right-0 [&:not(:last-child)]:after:w-px [&:not(:last-child)]:after:bg-orchid/12"
              >
                <dd className="display text-[clamp(1.9rem,4.4vw,3rem)] text-frost">
                  <StatCounter
                    value={s.value}
                    suffix={s.suffix}
                    decimals={s.decimals}
                  />
                </dd>
                <dt className="label-micro mt-2 text-lilac/75">{s.label}</dt>
              </div>
            ))}
          </dl>
        </Reveal>

        {/* Scroll cue */}
        <div className="mt-8 flex items-center gap-3" aria-hidden>
          <span className="label-micro text-lilac/70">Scroll</span>
          <span className="relative h-px w-16 overflow-hidden bg-orchid/20">
            <span className="absolute inset-y-0 left-0 w-6 animate-[marquee_2.4s_linear_infinite] bg-ember" />
          </span>
        </div>
      </div>
    </section>
  );
}
