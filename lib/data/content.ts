/* ─────────────────────────────────────────────────────────────────
   NEWS + MERCH DROPS

   PLACEHOLDER CONTENT. All articles, products and prices invented.
   ───────────────────────────────────────────────────────────────── */

export type NewsCategory = "Roster" | "Results" | "Org" | "Merch" | "Awards";

export type Article = {
  id: string;
  slug: string;
  category: NewsCategory;
  title: string;
  excerpt: string;
  date: string; // ISO-8601 date
  readMinutes: number;
  featured?: boolean;
};

export const news: Article[] = [
  {
    id: "n-1",
    slug: "skadi-signs-through-2028",
    category: "Roster",
    title: "SKADI signs through 2028 — and takes the captaincy",
    excerpt:
      "Freya Nordmark has extended for three more seasons and will lead the Valorant division as in-game leader from the playoff run onward. She joined in 2021 as an unsigned amateur out of Bergen.",
    date: "2026-07-28",
    readMinutes: 4,
    featured: true,
  },
  {
    id: "n-2",
    slug: "inside-the-keep",
    category: "Org",
    title: "Inside The Keep: what 1,400 m² of Nydalen actually buys you",
    excerpt:
      "Four scrim rooms, a broadcast studio, a resident sports psychologist and a kitchen that closes at 21:00 on purpose. A tour of the facility, and the reasoning behind every room.",
    date: "2026-07-24",
    readMinutes: 9,
  },
  {
    id: "n-3",
    slug: "cs2-qualifies-nordic-masters-playoffs",
    category: "Results",
    title: "CS2 division books Nordic Masters playoffs with a round to spare",
    excerpt:
      "A 2–0 over Meridian on Nuke and Anubis seals top-two in Group B. kvasir closed the series with a 1.41 rating and the highest opening-kill share of the group stage.",
    date: "2026-07-27",
    readMinutes: 3,
  },
  {
    id: "n-4",
    slug: "frostfall-drop-02",
    category: "Merch",
    title: "FROSTFALL 02 lands Friday — and the jersey changed",
    excerpt:
      "Second drop of the Frostfall collection: a reworked match jersey in aurora-shift fabric, the Northlight hoodie, and a 200-piece Keep jacket that will not be restocked.",
    date: "2026-07-21",
    readMinutes: 2,
  },
  {
    id: "n-5",
    slug: "academy-2027-applications",
    category: "Org",
    title: "Academy applications open for the 2027 season",
    excerpt:
      "Nordic residents aged 16–21 across all four titles. Salaried from day one, housing included, and a guaranteed exit clause if a tier-one org comes calling. Seven of nineteen current athletes came through this pipeline.",
    date: "2026-07-18",
    readMinutes: 5,
  },
  {
    id: "n-6",
    slug: "aurora-mvp-of-the-split",
    category: "Awards",
    title: "AURORA named MVP of the split",
    excerpt:
      "Linnea Holm takes the Nordic Championship MVP award in her second season, posting the highest damage-per-minute of any mid laner in the league and a 5.1 KDA across 148 games.",
    date: "2026-07-14",
    readMinutes: 3,
  },
];

export const featuredArticle = news.find((a) => a.featured) ?? news[0];
export const secondaryNews = news.filter((a) => a.id !== featuredArticle.id);

/* ── Merch drops ────────────────────────────────────────────────── */

export type DropStatus = "live" | "queued" | "soldout" | "vault";

export type Drop = {
  id: string;
  name: string;
  collection: string;
  price: string;
  status: DropStatus;
  /** ISO-8601 UTC — only used by `queued` items, for the countdown. */
  dropsAt?: string;
  units?: string;
  note: string;
  /** Two hexes; used for the generated product plate. */
  swatch: [string, string];
  /** Uploaded product shot. Null falls back to the generated plate. */
  image?: string | null;
};

export const drops: Drop[] = [
  {
    id: "d-1",
    name: "Aurora Match Jersey",
    collection: "Frostfall 02",
    price: "€89",
    status: "live",
    note: "Aurora-shift fabric that shifts violet to ember under stage light. Player-issue cut.",
    swatch: ["#1a1030", "#9059ff"],
  },
  {
    id: "d-2",
    name: "Northlight Hoodie",
    collection: "Frostfall 02",
    price: "€120",
    status: "queued",
    dropsAt: "2026-08-02T10:00:00Z",
    note: "Heavyweight 480gsm loopback. Embroidered crest, ember stitch on the cuff.",
    swatch: ["#120b20", "#6d34d4"],
  },
  {
    id: "d-3",
    name: "Crest Cap — Ember",
    collection: "Core",
    price: "€45",
    status: "soldout",
    note: "Six-panel, structured front, raised crest embroidery in full ember.",
    swatch: ["#2a1206", "#ff7a24"],
  },
  {
    id: "d-4",
    name: "Runemark Tee",
    collection: "Core",
    price: "€39",
    status: "live",
    note: "Boxy heavyweight cotton. Runemark graphic across the back, wordmark at the chest.",
    swatch: ["#0d0818", "#c4abff"],
  },
  {
    id: "d-5",
    name: "The Keep Jacket",
    collection: "Frostfall 01",
    price: "€260",
    status: "vault",
    units: "200 made",
    note: "Insulated shell built for Oslo in February. Numbered 001–200. Never restocked.",
    swatch: ["#06040c", "#3d2370"],
  },
  {
    id: "d-6",
    name: "Aurora Scarf",
    collection: "Frostfall 02",
    price: "€35",
    status: "queued",
    dropsAt: "2026-08-02T10:00:00Z",
    note: "Terrace-style knit scarf. 'HOLD THE NORTH' woven end to end.",
    swatch: ["#1d1038", "#ff8534"],
  },
];

export const nextDrop = drops
  .filter((d) => d.status === "queued" && d.dropsAt)
  .sort((a, b) => Date.parse(a.dropsAt!) - Date.parse(b.dropsAt!))[0];

/* ── Contact page routing ───────────────────────────────────────── */

export const contactTopics = [
  {
    id: "partnership",
    label: "Partnership & sponsorship",
    blurb: "Brand collaborations, jersey placement, activations and media deals.",
    to: "partners@knightsofnorth.gg",
    responseTime: "2 business days",
  },
  {
    id: "tryout",
    label: "Tryouts & academy",
    blurb: "Player applications, academy intake and coaching positions.",
    to: "tryouts@knightsofnorth.gg",
    responseTime: "1 week",
  },
  {
    id: "press",
    label: "Press & media",
    blurb: "Interviews, asset requests, statements and broadcast enquiries.",
    to: "press@knightsofnorth.gg",
    responseTime: "24 hours",
  },
  {
    id: "support",
    label: "Merch & orders",
    blurb: "Order status, sizing, returns and drop questions.",
    to: "hello@knightsofnorth.gg",
    responseTime: "3 business days",
  },
  {
    id: "other",
    label: "Something else",
    blurb: "Anything that does not fit the boxes above.",
    to: "hello@knightsofnorth.gg",
    responseTime: "3 business days",
  },
] as const;

export const faqs = [
  {
    q: "Are you signing players right now?",
    a: "Academy intake for the 2027 season is open across all four titles for Nordic residents aged 16–21. Main-roster signings are handled directly by division coaches and are not open applications — but every academy application is reviewed by the coach of that title, not a recruiter.",
  },
  {
    q: "How do I get a KON jersey signed?",
    a: "Housecarl members receive one signed item per season automatically. Otherwise we sign at Keep open days, which are announced to The Sworn Discord roughly three weeks ahead.",
  },
  {
    q: "Do you accept unsolicited sponsorship decks?",
    a: "Yes, and we read all of them. Send to partners@knightsofnorth.gg with your audience overlap thesis in the first paragraph — that is the part that decides whether we book a call.",
  },
  {
    q: "Where do the drops ship?",
    a: "Nordics and EU as standard, UK and Switzerland with duties calculated at checkout, and rest-of-world on the Frostfall collection only. Vault items do not ship outside the EU.",
  },
];
