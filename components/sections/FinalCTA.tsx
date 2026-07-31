import { Reveal } from "@/components/fx/Reveal";
import { Crest } from "@/components/brand/Crest";
import { ButtonLink, Arrow } from "@/components/ui/Button";
import { getOrg } from "@/lib/content";

/* ─────────────────────────────────────────────────────────────────
   CLOSING CALL
   Two doors, stated plainly: compete for us, or build with us. A
   landing page that ends on a newsletter box wastes its best slot.
   ───────────────────────────────────────────────────────────────── */

export async function FinalCTA() {
  const org = await getOrg();
  return (
    <section className="relative overflow-hidden py-24 sm:py-32">
      {/* Aurora bloom */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_80%_at_50%_100%,rgba(109,52,212,0.3)_0%,transparent_65%),radial-gradient(45%_55%_at_78%_88%,rgba(255,95,15,0.16)_0%,transparent_62%)]"
      />

      <div className="rail relative">
        <Reveal className="flex flex-col items-center text-center">
          <Crest className="h-16 w-auto animate-[float-slow_6s_ease-in-out_infinite]" animated uid="cta" />

          <h2 className="display mt-8 max-w-3xl text-[clamp(2.25rem,6.4vw,5rem)]">
            <span className="text-frost-grad">There are two ways </span>
            <span className="text-ember-grad">in.</span>
          </h2>

          <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-lilac/75">
            {org.latin} — {org.latinTranslation}. Whether you want to play under the crest or build
            alongside it, the door is the same one.
          </p>
        </Reveal>

        <div className="mx-auto mt-12 grid max-w-4xl gap-4 sm:grid-cols-2">
          {[
            {
              eyebrow: "For players",
              title: "Trial for a roster",
              body: "Academy intake is open across all four titles for Nordic residents aged 16–21. Salaried from day one, housing included.",
              href: "/contact?topic=tryout",
              cta: "Apply for tryouts",
              primary: true,
            },
            {
              eyebrow: "For brands",
              title: "Partner with the north",
              body: "Jersey placement, activations and co-built content with a 2.4-million-strong Nordic audience that actually converts.",
              href: "/contact?topic=partnership",
              cta: "Start a conversation",
              primary: false,
            },
          ].map((card, i) => (
            <Reveal key={card.title} delay={i * 110}>
              <div className="glass glass-edge brackets grain relative flex h-full flex-col overflow-hidden rounded-2xl p-7 text-left sm:p-8">
                <p className="label-micro text-ember">{card.eyebrow}</p>
                <h3 className="display mt-3 text-2xl text-frost">{card.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-lilac/70">{card.body}</p>
                <div className="mt-auto pt-7">
                  <ButtonLink href={card.href} variant={card.primary ? "primary" : "glass"}>
                    {card.cta} <Arrow />
                  </ButtonLink>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
