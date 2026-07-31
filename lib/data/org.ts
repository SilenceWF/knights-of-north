/* ─────────────────────────────────────────────────────────────────
   ORG IDENTITY, SAGA, PARTNERS, HEADLINE NUMBERS

   PLACEHOLDER CONTENT. Every value below is invented for design
   review. Swap for real copy before launch.
   ───────────────────────────────────────────────────────────────── */

export const org = {
  name: "Knights of North",
  short: "KON",
  motto: "Hold the line. Hold the north.",
  latin: "Ex Septentrione Lux",
  latinTranslation: "From the north, light",
  founded: 2019,
  hq: "Oslo, Norway",
  facility: "The Keep — Nydalen, Oslo",
  email: "hello@knightsofnorth.gg",
  pressEmail: "press@knightsofnorth.gg",
  partnerEmail: "partners@knightsofnorth.gg",
  tryoutEmail: "tryouts@knightsofnorth.gg",
  socials: [
    { label: "X", handle: "@knightsofnorth", href: "https://x.com" },
    { label: "Instagram", handle: "@knightsofnorth", href: "https://instagram.com" },
    { label: "Twitch", handle: "knightsofnorth", href: "https://twitch.tv" },
    { label: "YouTube", handle: "@knightsofnorth", href: "https://youtube.com" },
    { label: "TikTok", handle: "@knightsofnorth", href: "https://tiktok.com" },
    { label: "Discord", handle: "The Sworn", href: "https://discord.com" },
  ],
} as const;

/* Headline numbers — the "by the numbers" strip */
export const stats = [
  { value: 11, suffix: "", label: "Trophies lifted" },
  { value: 4, suffix: "", label: "Active divisions" },
  { value: 2.4, suffix: "M", label: "Community strong", decimals: 1 },
  { value: 19, suffix: "", label: "Athletes on roster" },
] as const;

/* The saga — scroll-driven vertical timeline */
export type SagaEntry = {
  year: string;
  title: string;
  body: string;
  kind: "founding" | "trophy" | "expansion" | "milestone";
};

export const saga: SagaEntry[] = [
  {
    year: "2019",
    title: "Six players, one basement",
    body: "Knights of North is founded in a rented Nydalen office with a single CS division, a borrowed logo and no sponsor. The first team sheet is written on a whiteboard that still hangs in The Keep.",
    kind: "founding",
  },
  {
    year: "2020",
    title: "First silver",
    body: "The CS roster takes the Nordic Circuit Winter title in a 2–1 reverse sweep, delivering the org its first trophy fourteen months after founding.",
    kind: "trophy",
  },
  {
    year: "2021",
    title: "The Valorant gamble",
    body: "Rather than buying an established roster, KON builds one from Nordic amateur talent. Analysts call it naive. It reaches a regional final within two splits.",
    kind: "expansion",
  },
  {
    year: "2022",
    title: "Back-to-back north",
    body: "Northern Cup champions in spring, defended in autumn — the first org to hold both in a single calendar year.",
    kind: "trophy",
  },
  {
    year: "2023",
    title: "League division founded",
    body: "KON enters the League of Legends ecosystem and reaches an EU Masters semifinal in its debut season, with four of five starters Nordic-born.",
    kind: "expansion",
  },
  {
    year: "2024",
    title: "Nordic Masters, twice",
    body: "Two divisions lift Nordic Masters trophies eleven days apart. The org ends the year ranked top-twenty in Europe across three titles.",
    kind: "trophy",
  },
  {
    year: "2025",
    title: "The Keep opens",
    body: "A 1,400 m² performance facility in Nydalen: four scrim rooms, an in-house sports psychologist, a full kitchen and a broadcast studio. Built for a decade, not a season.",
    kind: "milestone",
  },
  {
    year: "2026",
    title: "Four divisions, one standard",
    body: "Nineteen athletes, an academy pipeline feeding two rosters, and a creator collective reaching 2.4 million. The north is no longer a feeder region.",
    kind: "milestone",
  },
];

/* Partners — invented brands */
export const partners = [
  "HYPERNORD",
  "GLACIAL ENERGY",
  "VOLTSMITH",
  "NORDBANK",
  "AXIOM PERIPHERALS",
  "FJORD TELECOM",
  "MERIDIAN APPAREL",
  "SUBZERO COOLING",
] as const;

/* Values shown on the about page */
export const values = [
  {
    n: "01",
    title: "Talent over transfers",
    body: "We would rather develop a nineteen-year-old from Tromsø for two seasons than rent a finished player for one. Every division runs an academy feed. Seven of our nineteen current athletes came through it.",
  },
  {
    n: "02",
    title: "Health is performance",
    body: "Mandatory rest days, a full-time sports psychologist, cooked meals, and hard caps on scrim hours. Burnt-out players do not win playoffs, and the ones who do burn out do not stay.",
  },
  {
    n: "03",
    title: "The north is not a feeder",
    body: "Nordic talent has spent a decade being exported to central Europe the moment it matured. We are building the reason to stay — infrastructure, salaries and stages worth staying for.",
  },
  {
    n: "04",
    title: "Open books with the fans",
    body: "Roster moves explained, not spun. Losses reviewed on camera. The Sworn hear it from us before they read it anywhere else.",
  },
];

/* Leadership — about page */
export const leadership = [
  {
    name: "Sigrid Halvorsen",
    role: "Co-founder & CEO",
    bio: "Ran esports partnerships at a Nordic telco for six years before deciding the region deserved an org of its own rather than another sponsorship line item.",
    initial: "S",
  },
  {
    name: "Mattias Ek",
    role: "Co-founder & Head of Performance",
    bio: "Former CS coach turned performance lead. Wrote the scrim-hour caps that half the region now quietly copies.",
    initial: "M",
  },
  {
    name: "Nora Lindberg",
    role: "General Manager",
    bio: "Handles roster strategy across all four divisions. Joined from the academy side, which is why the academy still has teeth.",
    initial: "N",
  },
  {
    name: "Dr. Anders Fjeld",
    role: "Sports Psychologist",
    bio: "Full-time, in-house, not a consultant on retainer. Sees every athlete fortnightly whether they are winning or not.",
    initial: "A",
  },
];

/* The Keep — facility spec, about page */
export const keepFacts = [
  { value: "1,400", unit: "m²", label: "Floor area" },
  { value: "4", unit: "", label: "Scrim rooms" },
  { value: "19", unit: "", label: "Resident athletes" },
  { value: "1", unit: "", label: "Broadcast studio" },
];

export const keepFeatures = [
  "Four soundproofed scrim rooms, one per division, configured to each title's tournament spec",
  "A broadcast studio for VOD reviews, documentary work and watch-alongs",
  "Full kitchen with a cook on staff — it closes at 21:00, deliberately",
  "Gym, physio room and a quiet room with no screens in it at all",
  "Sixteen academy desks on the second floor, in the same building as the main rosters",
];

/* Fan membership tiers — "The Sworn" */
export const swornTiers = [
  {
    name: "Retainer",
    price: "Free",
    cadence: "",
    perks: ["Discord access", "Drop early-access window", "Monthly roster newsletter"],
    featured: false,
  },
  {
    name: "Shieldbearer",
    price: "€6",
    cadence: "/month",
    perks: [
      "Everything in Retainer",
      "48h drop pre-access",
      "Watch-along VOD reviews with coaches",
      "Name in the annual crest wall",
    ],
    featured: true,
  },
  {
    name: "Housecarl",
    price: "€18",
    cadence: "/month",
    perks: [
      "Everything in Shieldbearer",
      "Signed drop item every season",
      "Two Keep open-day invites per year",
      "Quarterly AMA with the GM",
    ],
    featured: false,
  },
];
