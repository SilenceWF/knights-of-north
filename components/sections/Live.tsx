import { Reveal } from "@/components/fx/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { ButtonLink, Arrow } from "@/components/ui/Button";
import { getStreams, getCreators } from "@/lib/content";
import { flagEmoji } from "@/lib/country";
import { compactNumber } from "@/lib/format";
import type { Stream } from "@/lib/data/schedule";

/* ─────────────────────────────────────────────────────────────────
   LIVESTREAMS
   The featured live channel gets a wide cinematic tile; the rest sit
   in a grid. Thumbnails are generated gradient plates with a play
   glyph — no placeholder image greys anywhere.
   ───────────────────────────────────────────────────────────────── */

function PlayGlyph({ className = "" }: { className?: string }) {
  return (
    <span
      /* No backdrop-blur: this sits on a flat generated plate, so there is
         nothing behind it to frost — it was six extra compositing layers
         for no visible difference. */
      className={`flex items-center justify-center rounded-full bg-void/55 transition-[transform,background-color] duration-400 [transition-timing-function:var(--ease-out-expo)] group-hover:scale-110 group-hover:bg-ember ${className}`}
    >
      <svg viewBox="0 0 16 16" className="h-1/3 w-1/3 translate-x-[6%] text-frost transition-colors group-hover:text-void" fill="currentColor" aria-hidden>
        <path d="M4 2l10 6-10 6z" />
      </svg>
    </span>
  );
}

function StreamPlate({ stream, tall = false }: { stream: Stream; tall?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden ${tall ? "aspect-[16/9]" : "aspect-[16/10]"}`}
      aria-hidden
    >
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(120% 120% at 22% 12%, ${stream.accent}55 0%, transparent 58%), linear-gradient(150deg, #180f2d 0%, #06040c 100%)`,
        }}
      />
      {/* Scanline texture — reads as a broadcast feed */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.06) 0 1px, transparent 1px 3px)",
        }}
      />
      <PlayGlyph className={tall ? "absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2" : "absolute left-1/2 top-1/2 h-11 w-11 -translate-x-1/2 -translate-y-1/2"} />
    </div>
  );
}

function LiveBadge({ viewers }: { viewers: number | null }) {
  return (
    <span className="flex items-center gap-1.5 rounded-md bg-live px-2 py-1">
      <span className="live-dot h-1.5 w-1.5 rounded-full bg-white-warm" />
      <span className="font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-white-warm">
        Live{viewers ? ` · ${compactNumber(viewers)}` : ""}
      </span>
    </span>
  );
}

export async function Live() {
  const [{ live: liveStreams, upcoming: upcomingStreams, liveViewerTotal }, creators] =
    await Promise.all([getStreams(), getCreators()]);

  const [featured, ...restLive] = liveStreams;
  const grid = [...restLive, ...upcomingStreams];

  return (
    <Section id="live">
      <div className="rail">
        <SectionHeader
          index="03"
          eyebrow="Livestreams"
          title={
            <>
              Always <span className="text-ember-grad">on air</span>
            </>
          }
          lead={
            liveStreams.length
              ? `${liveStreams.length} channels live right now with ${liveViewerTotal.toLocaleString(
                  "en-GB",
                )} people watching. Match broadcasts, ranked grinds, coaching sessions and the odd subathon.`
              : "Match broadcasts, ranked grinds, coaching sessions and original series — the full schedule below."
          }
          action={
            <ButtonLink href="https://twitch.tv" external variant="glass">
              Follow on Twitch <Arrow />
            </ButtonLink>
          }
        />

        {/* Featured live channel */}
        {featured && (
          <Reveal className="mb-5">
            <a
              href={featured.url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass glass-edge grain group relative grid overflow-hidden rounded-2xl lg:grid-cols-[1.5fr_1fr]"
            >
              <StreamPlate stream={featured} tall />

              <div className="relative flex flex-col justify-center gap-4 p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2">
                  <LiveBadge viewers={featured.viewers} />
                  <span className="rounded-md bg-orchid/12 px-2 py-1 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-lilac">
                    {featured.game}
                  </span>
                  <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                    {featured.startedAgo} elapsed
                  </span>
                </div>

                <h3 className="display text-[clamp(1.35rem,2.6vw,2rem)] text-frost">
                  {featured.title}
                </h3>

                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-amethyst to-violet font-mono text-xs font-bold text-frost">
                    {featured.streamer.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-frost">{featured.streamer}</p>
                    <p className="font-mono text-[0.625rem] text-lilac/75">
                      {featured.platform} · {featured.channel}
                    </p>
                  </div>
                </div>

                <span className="mt-1 inline-flex items-center gap-2 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-ember">
                  Watch stream <Arrow />
                </span>
              </div>
            </a>
          </Reveal>
        )}

        {/* Remaining channels */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {grid.map((s, i) => (
            <Reveal key={s.id} delay={i * 70}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="glass glass-edge sweep group relative block overflow-hidden rounded-2xl transition-transform duration-400 [transition-timing-function:var(--ease-out-expo)] hover:-translate-y-1"
              >
                <StreamPlate stream={s} />

                <div className="p-4">
                  <div className="mb-2.5 flex items-center gap-2">
                    {s.live ? (
                      <LiveBadge viewers={s.viewers} />
                    ) : (
                      <span className="rounded-md bg-orchid/12 px-2 py-1 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-lilac/70">
                        {s.schedule}
                      </span>
                    )}
                  </div>

                  <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-frost transition-colors group-hover:text-ember">
                    {s.title}
                  </h3>

                  <p className="mt-2 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/75">
                    {s.streamer} · {s.game} · {s.platform}
                  </p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>

        {/* ── Creator collective ─────────────────────────────────── */}
        <div id="creators" className="mt-20 scroll-mt-28">
          <Reveal className="mb-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="label-micro text-ember">The collective</span>
                <h3 className="display mt-3 text-[clamp(1.6rem,3.4vw,2.4rem)]">
                  Creators, not just competitors
                </h3>
              </div>
              <p className="max-w-sm text-sm text-lilac/75">
                Four Nordic creators under the crest, reaching 2.4 million between them. They are
                signed talent, not an afterthought marketing channel.
              </p>
            </div>
          </Reveal>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {creators.map((c, i) => (
              <Reveal key={c.id} delay={i * 70}>
                <div className="glass glass-edge sweep group relative overflow-hidden rounded-2xl p-5 transition-transform duration-400 [transition-timing-function:var(--ease-out-expo)] hover:-translate-y-1">
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet to-amethyst font-mono text-sm font-bold text-frost">
                      {/* Handles are deliberately mixed-case; the avatar
                          monogram is not, or the row looks ragged. */}
                      {c.handle.charAt(0).toUpperCase()}
                    </span>
                    <span className="text-sm">{flagEmoji(c.country) ?? c.country}</span>
                  </div>

                  <p className="display mt-4 text-lg text-frost">{c.handle}</p>
                  <p className="mt-1 text-xs text-lilac/75">{c.realName}</p>

                  <div className="mt-4 flex items-end justify-between border-t border-orchid/10 pt-3">
                    <div>
                      <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                        {c.platform}
                      </p>
                      <p className="mt-0.5 font-mono text-[0.625rem] text-lilac/75">{c.niche}</p>
                    </div>
                    <p className="display text-lg text-ember-grad">{c.followers}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
