import { Reveal } from "@/components/fx/Reveal";
import { Section, SectionHeader } from "@/components/ui/Section";
import { ButtonLink, Arrow } from "@/components/ui/Button";
import { getNews } from "@/lib/content";
import type { NewsCategory } from "@/lib/data/content";
import { articleDate } from "@/lib/format";

/* ─────────────────────────────────────────────────────────────────
   NEWS
   Editorial layout: one lead story at full bleed, then a rundown.
   Category colour-coding does the work an image grid usually does,
   which keeps the section fast and avoids stock-photo filler.
   ───────────────────────────────────────────────────────────────── */

const categoryStyle: Record<NewsCategory, string> = {
  Roster: "bg-ember/18 text-ember",
  Results: "bg-win/15 text-win",
  Org: "bg-orchid/18 text-orchid-lt",
  Merch: "bg-gold/18 text-gold",
  Awards: "bg-lilac/18 text-lilac",
};

function CategoryTag({ category }: { category: NewsCategory }) {
  return (
    <span
      className={`rounded-md px-2 py-1 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.16em] ${categoryStyle[category]}`}
    >
      {category}
    </span>
  );
}

export async function News() {
  const { featured: featuredArticle, secondary: secondaryNews } = await getNews();
  if (!featuredArticle) return null;
  return (
    <Section id="news" className="border-y border-orchid/10 bg-abyss/40">
      <div className="rail">
        <SectionHeader
          index="04"
          eyebrow="Dispatches"
          title={
            <>
              From the <span className="text-ember-grad">keep</span>
            </>
          }
          lead="Roster moves explained rather than spun, results reviewed honestly, and everything else worth telling you about."
          action={
            <ButtonLink href="#news" variant="glass">
              All dispatches <Arrow />
            </ButtonLink>
          }
        />

        <div className="grid gap-5 lg:grid-cols-[1.15fr_1fr]">
          {/* ── Lead story ───────────────────────────────────────── */}
          <Reveal>
            <a
              href="#news"
              className="glass glass-edge grain sweep group relative flex h-full flex-col overflow-hidden rounded-2xl"
            >
              {/* Generated editorial plate */}
              <div className="relative aspect-[16/9] overflow-hidden" aria-hidden>
                <div className="absolute inset-0 bg-[radial-gradient(110%_120%_at_18%_8%,rgba(255,95,15,0.32)_0%,transparent_58%),linear-gradient(155deg,#241640_0%,#06040c_100%)]" />
                <svg
                  viewBox="0 0 400 120"
                  preserveAspectRatio="none"
                  className="absolute inset-x-0 bottom-0 h-2/5 w-full text-violet/60"
                  fill="currentColor"
                >
                  <path d="M0 120V70l52-40 34 28 46-52 40 44 34-24 56 46 42-30 56 48v30z" opacity=".6" />
                  <path d="M0 120V92l60-32 40 24 50-34 44 36 36-18 60 34 48-22 62 38v2z" />
                </svg>
                <span className="display absolute bottom-2 left-4 select-none text-[5rem] leading-none text-hollow opacity-20">
                  01
                </span>
              </div>

              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <div className="mb-4 flex flex-wrap items-center gap-2.5">
                  <CategoryTag category={featuredArticle.category} />
                  <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                    {articleDate(featuredArticle.date)} · {featuredArticle.readMinutes} min read
                  </span>
                </div>

                <h3 className="display text-[clamp(1.5rem,3.2vw,2.35rem)] text-frost transition-colors group-hover:text-lilac">
                  {featuredArticle.title}
                </h3>

                <p className="mt-4 text-[0.9375rem] leading-relaxed text-lilac/70">
                  {featuredArticle.excerpt}
                </p>

                <span className="mt-auto inline-flex items-center gap-2 pt-6 font-mono text-[0.6875rem] font-bold uppercase tracking-[0.16em] text-ember">
                  Read the dispatch <Arrow />
                </span>
              </div>
            </a>
          </Reveal>

          {/* ── Rundown ──────────────────────────────────────────── */}
          <ul className="flex flex-col gap-3">
            {secondaryNews.map((a, i) => (
              <Reveal as="li" key={a.id} delay={i * 60} className="flex-1">
                <a
                  href="#news"
                  className="glass glass-edge group relative flex h-full flex-col justify-center gap-2 overflow-hidden rounded-xl p-5 transition-all duration-400 [transition-timing-function:var(--ease-out-expo)] hover:translate-x-1"
                >
                  <span
                    aria-hidden
                    className="absolute inset-y-0 left-0 w-[3px] scale-y-0 bg-ember transition-transform duration-400 [transition-timing-function:var(--ease-out-expo)] group-hover:scale-y-100"
                  />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <CategoryTag category={a.category} />
                    <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                      {articleDate(a.date)}
                    </span>
                  </div>
                  <h3 className="text-[0.9375rem] font-semibold leading-snug text-frost transition-colors group-hover:text-ember">
                    {a.title}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-lilac/75">{a.excerpt}</p>
                </a>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
