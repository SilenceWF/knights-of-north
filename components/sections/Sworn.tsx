import { Reveal } from "@/components/fx/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { ButtonLink, Arrow } from "@/components/ui/Button";
import { getSwornTiers } from "@/lib/content";

/* ─────────────────────────────────────────────────────────────────
   THE SWORN — fan membership
   Most org sites stop at a Discord link. Naming the fanbase and
   giving it tiers turns an audience into a roster of its own, and
   gives the drops section a reason to have early access.
   ───────────────────────────────────────────────────────────────── */

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="mt-[3px] h-3 w-3 shrink-0 text-ember" fill="none" aria-hidden>
      <path d="M2.5 8.5l3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}

export async function Sworn() {
  const swornTiers = await getSwornTiers();
  return (
    <Section id="sworn">
      <div className="rail">
        <SectionHeader
          index="07"
          eyebrow="The Sworn"
          title={
            <>
              Take the <span className="text-ember-grad">oath</span>
            </>
          }
          lead="Our fanbase has a name and a structure. Members hear roster news before the press does, get first claim on every drop, and are named on the crest wall at The Keep."
          align="center"
        />

        <div className="grid gap-5 md:grid-cols-3">
          {swornTiers.map((tier, i) => (
            <Reveal key={tier.name} delay={i * 90}>
              <div
                className={`glass glass-edge grain relative flex h-full flex-col overflow-hidden rounded-2xl p-6 sm:p-7 ${
                  tier.featured ? "glow-orchid md:-translate-y-3" : ""
                }`}
              >
                {tier.featured && (
                  <>
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_0%,rgba(255,95,15,0.16)_0%,transparent_62%)]"
                    />
                    <span className="absolute right-5 top-5 rounded-md bg-ember px-2 py-1 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.16em] text-void">
                      Most sworn
                    </span>
                  </>
                )}

                <div className="relative">
                  <p className="label-micro text-lilac/75">Tier {String(i + 1).padStart(2, "0")}</p>
                  <h3 className="display mt-2.5 text-2xl text-frost">{tier.name}</h3>

                  <p className="mt-5 flex items-baseline gap-1">
                    <span
                      className={`display text-[2.75rem] leading-none ${
                        tier.featured ? "text-ember-grad" : "text-frost"
                      }`}
                    >
                      {tier.price}
                    </span>
                    {tier.cadence && (
                      <span className="font-mono text-xs text-lilac/75">{tier.cadence}</span>
                    )}
                  </p>

                  <ul className="mt-7 space-y-3">
                    {tier.perks.map((perk) => (
                      <li key={perk} className="flex gap-2.5 text-sm leading-snug text-lilac/75">
                        <Check />
                        {perk}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="relative mt-auto pt-8">
                  <ButtonLink
                    href="/contact?topic=support"
                    variant={tier.featured ? "primary" : "glass"}
                    className="w-full"
                  >
                    {tier.price === "Free" ? "Join free" : "Take the oath"} <Arrow />
                  </ButtonLink>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal delay={140}>
          <p className="mt-6 text-center font-mono text-[0.625rem] uppercase tracking-[0.14em] text-lilac/70">
            Demo tiers — no payment processing is wired up
          </p>
        </Reveal>
      </div>
    </Section>
  );
}
