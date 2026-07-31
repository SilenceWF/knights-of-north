import { Reveal } from "@/components/fx/Reveal";
import { CountdownInline } from "@/components/fx/Countdown";
import { Section, SectionHeader } from "@/components/ui/Section";
import { getFixtures, getDivisions } from "@/lib/content";
import type { Division } from "@/lib/data/teams";
import { matchDay, matchTime } from "@/lib/format";

/* ─────────────────────────────────────────────────────────────────
   FIXTURES
   Two columns: what's coming, what happened. Results carry a W/L
   verdict rail down the left edge so the record scans in one pass.
   ───────────────────────────────────────────────────────────────── */

// Built per render from live data rather than a module-level lookup.
const makeDivisionLookup = (divisions: Division[]) => (id: string) =>
  divisions.find((d) => d.id === id);

export async function Fixtures() {
  const [{ upcoming: upcomingMatches, results: resultMatches }, divisions] = await Promise.all([
    getFixtures(),
    getDivisions(),
  ]);
  const divisionOf = makeDivisionLookup(divisions);

  return (
    <Section id="fixtures" className="border-y border-orchid/10 bg-abyss/40">
      <div className="rail">
        <SectionHeader
          index="02"
          eyebrow="Fixtures & form"
          title={
            <>
              The <span className="text-ember-grad">schedule</span>
            </>
          }
          lead="Every match across all four divisions. Times are quoted in UTC — the countdown runs on your own clock."
        />

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          {/* ── Upcoming ─────────────────────────────────────────── */}
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="label-micro text-ember">Upcoming</span>
              <span className="h-px flex-1 bg-gradient-to-r from-ember/40 to-transparent" />
              <span className="font-mono text-[0.625rem] text-lilac/70">
                {upcomingMatches.length} scheduled
              </span>
            </div>

            <ul className="space-y-2.5">
              {upcomingMatches.map((m, i) => {
                const d = divisionOf(m.divisionId);
                return (
                  <Reveal as="li" key={m.id} delay={i * 60}>
                    <a
                      href={m.streamUrl ?? "#live"}
                      target={m.streamUrl ? "_blank" : undefined}
                      rel={m.streamUrl ? "noopener noreferrer" : undefined}
                      className="glass glass-edge sweep group relative flex items-center gap-4 overflow-hidden rounded-xl p-4 transition-all duration-400 [transition-timing-function:var(--ease-out-expo)] hover:translate-x-1"
                    >
                      {/* Accent rail */}
                      <span
                        aria-hidden
                        className="absolute inset-y-0 left-0 w-[3px]"
                        style={{ background: d?.accent }}
                      />

                      <div className="w-20 shrink-0 pl-2">
                        <p className="font-mono text-[0.6875rem] font-bold uppercase tracking-[0.1em] text-frost">
                          {matchDay(m.startsAt)}
                        </p>
                        <p className="font-mono text-[0.625rem] text-lilac/75">
                          {matchTime(m.startsAt)}
                        </p>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="display truncate text-[0.9375rem] text-frost">
                          KON <span className="text-orchid/45">vs</span> {m.opponent}
                        </p>
                        <p className="truncate font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/75">
                          {d?.gameShort} · {m.stage}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-lilac/70">
                          Bo{m.bestOf}
                        </p>
                        <CountdownInline
                          iso={m.startsAt}
                          className="text-[0.6875rem] font-bold text-lilac group-hover:text-ember"
                        />
                      </div>
                    </a>
                  </Reveal>
                );
              })}
            </ul>
          </div>

          {/* ── Results ──────────────────────────────────────────── */}
          <div>
            <div className="mb-5 flex items-center gap-3">
              <span className="label-micro text-lilac/75">Recent results</span>
              <span className="h-px flex-1 bg-gradient-to-r from-orchid/30 to-transparent" />
              <span className="font-mono text-[0.625rem] text-lilac/70">
                {resultMatches.filter((m) => (m.score?.kon ?? 0) > (m.score?.opp ?? 0)).length}W ·{" "}
                {resultMatches.filter((m) => (m.score?.kon ?? 0) < (m.score?.opp ?? 0)).length}L
              </span>
            </div>

            <ul className="space-y-2.5">
              {resultMatches.map((m, i) => {
                const d = divisionOf(m.divisionId);
                const won = (m.score?.kon ?? 0) > (m.score?.opp ?? 0);
                return (
                  <Reveal as="li" key={m.id} delay={i * 60}>
                    <div className="glass glass-edge relative flex items-center gap-4 overflow-hidden rounded-xl p-4">
                      <span
                        aria-hidden
                        className={`absolute inset-y-0 left-0 w-[3px] ${
                          won ? "bg-win" : "bg-live/70"
                        }`}
                      />

                      <div className="w-20 shrink-0 pl-2">
                        <p className="font-mono text-[0.6875rem] font-bold uppercase tracking-[0.1em] text-lilac/70">
                          {matchDay(m.startsAt)}
                        </p>
                        <p
                          className={`font-mono text-[0.625rem] font-bold ${
                            won ? "text-win" : "text-live/80"
                          }`}
                        >
                          {won ? "WIN" : "LOSS"}
                        </p>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="display truncate text-[0.9375rem] text-frost/85">
                          KON <span className="text-orchid/45">vs</span> {m.opponent}
                        </p>
                        <p className="truncate font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                          {d?.gameShort} · {m.stage}
                        </p>
                      </div>

                      <div className="shrink-0 font-mono text-lg font-bold tabular-nums">
                        <span className={won ? "text-win" : "text-frost/60"}>{m.score?.kon}</span>
                        <span className="mx-1 text-orchid/35">–</span>
                        <span className={won ? "text-frost/60" : "text-live/80"}>
                          {m.score?.opp}
                        </span>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </Section>
  );
}
