import { Reveal } from "@/components/fx/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { getSaga } from "@/lib/content";
import type { SagaEntry } from "@/lib/data/org";

/* ─────────────────────────────────────────────────────────────────
   THE SAGA
   Vertical timeline down a lit spine. Entries alternate sides on
   desktop and stack left on mobile. Trophy years get an ember node;
   everything else stays violet, so silverware reads at a glance.
   ───────────────────────────────────────────────────────────────── */

const kindMeta: Record<SagaEntry["kind"], { label: string; ember: boolean }> = {
  founding: { label: "Founding", ember: false },
  trophy: { label: "Silverware", ember: true },
  expansion: { label: "Expansion", ember: false },
  milestone: { label: "Milestone", ember: false },
};

function Node({ ember }: { ember: boolean }) {
  return (
    <span className="relative flex h-3.5 w-3.5 shrink-0 items-center justify-center" aria-hidden>
      <span
        className={`absolute inset-0 rounded-full ${
          ember ? "bg-ember" : "bg-amethyst"
        } opacity-25 blur-[5px]`}
      />
      {ember ? (
        <svg viewBox="0 0 24 24" className="relative h-3.5 w-3.5 text-ember" fill="currentColor">
          <path d="M12 0l2 8 8 4-8 4-2 8-2-8-8-4 8-4z" />
        </svg>
      ) : (
        <span className="relative h-2 w-2 rounded-full border border-orchid bg-crypt" />
      )}
    </span>
  );
}

export async function Saga() {
  const saga = await getSaga();
  return (
    <Section id="saga" className="border-y border-orchid/10 bg-abyss/40">
      <div className="rail">
        <SectionHeader
          index="06"
          eyebrow="The saga"
          title={
            <>
              Seven years, <span className="text-ember-grad">eleven trophies</span>
            </>
          }
          lead="From a rented Nydalen office with a whiteboard team sheet to four divisions and a purpose-built facility. The whiteboard is still on the wall."
          align="center"
        />

        <div className="relative mx-auto max-w-4xl">
          {/* Lit spine */}
          <div
            aria-hidden
            className="absolute bottom-0 left-[7px] top-0 w-px bg-gradient-to-b from-transparent via-orchid/35 to-transparent md:left-1/2 md:-translate-x-1/2"
          />

          <ol className="space-y-9">
            {saga.map((entry, i) => {
              const meta = kindMeta[entry.kind];
              const rightSide = i % 2 === 1;

              return (
                <Reveal as="li" key={entry.year} delay={i * 55} className="relative">
                  <div
                    className={`flex gap-5 md:gap-0 ${
                      rightSide ? "md:flex-row" : "md:flex-row-reverse"
                    }`}
                  >
                    {/* Spacer half */}
                    <div className="hidden md:block md:w-1/2" />

                    {/* Node sits on the spine */}
                    <div className="relative flex shrink-0 justify-center pt-1.5 md:w-0">
                      <div className="md:absolute md:left-0 md:-translate-x-1/2">
                        <Node ember={meta.ember} />
                      </div>
                    </div>

                    {/* Content half */}
                    <div
                      className={`min-w-0 flex-1 md:w-1/2 md:flex-none ${
                        rightSide ? "md:pl-9" : "md:pr-9 md:text-right"
                      }`}
                    >
                      <div
                        className={`flex flex-wrap items-center gap-2.5 ${
                          rightSide ? "" : "md:justify-end"
                        }`}
                      >
                        <span className="display text-xl text-ember-grad">{entry.year}</span>
                        <span
                          className={`rounded-md px-2 py-0.5 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] ${
                            meta.ember ? "bg-ember/18 text-ember" : "bg-orchid/15 text-lilac/70"
                          }`}
                        >
                          {meta.label}
                        </span>
                      </div>

                      <h3 className="display mt-2 text-[1.15rem] text-frost">{entry.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-lilac/70">{entry.body}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </Section>
  );
}
