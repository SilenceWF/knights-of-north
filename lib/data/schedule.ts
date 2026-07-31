/* ─────────────────────────────────────────────────────────────────
   FIXTURES + LIVESTREAMS

   PLACEHOLDER CONTENT. Opponents are invented organisations, not real
   ones — no fabricated results are attributed to anybody real.

   ⚠ MAINTENANCE: fixture dates are absolute ISO-8601 (UTC). The
   war-room bar picks the earliest `upcoming` fixture and counts down
   to it, so these need refreshing as they pass. Countdowns render
   client-side only, which is why there is no hydration mismatch.
   ───────────────────────────────────────────────────────────────── */

export type MatchStatus = "upcoming" | "live" | "result";

export type Match = {
  id: string;
  divisionId: string;
  opponent: string;
  opponentShort: string;
  tournament: string;
  stage: string;
  startsAt: string; // ISO-8601, UTC
  status: MatchStatus;
  bestOf: number;
  score?: { kon: number; opp: number };
  streamUrl?: string;
};

export const matches: Match[] = [
  /* ── Upcoming ─────────────────────────────────────────────────── */
  {
    id: "m-101",
    divisionId: "valorant",
    opponent: "Vantage EU",
    opponentShort: "VAN",
    tournament: "VCT EMEA Challengers",
    stage: "Playoffs · Upper Semifinal",
    startsAt: "2026-08-01T18:00:00Z",
    status: "upcoming",
    bestOf: 3,
    streamUrl: "https://twitch.tv",
  },
  {
    id: "m-102",
    divisionId: "cs2",
    opponent: "Iron Sable",
    opponentShort: "ISB",
    tournament: "Nordic Masters Summer",
    stage: "Group B · Round 4",
    startsAt: "2026-08-03T16:30:00Z",
    status: "upcoming",
    bestOf: 3,
    streamUrl: "https://twitch.tv",
  },
  {
    id: "m-103",
    divisionId: "lol",
    opponent: "Nova Rift",
    opponentShort: "NVR",
    tournament: "Nordic Championship",
    stage: "Week 6",
    startsAt: "2026-08-05T17:00:00Z",
    status: "upcoming",
    bestOf: 1,
    streamUrl: "https://twitch.tv",
  },
  {
    id: "m-104",
    divisionId: "rl",
    opponent: "Hallow Nine",
    opponentShort: "HL9",
    tournament: "RLCS EU Open Qualifier 3",
    stage: "Round of 16",
    startsAt: "2026-08-08T14:00:00Z",
    status: "upcoming",
    bestOf: 5,
    streamUrl: "https://twitch.tv",
  },
  {
    id: "m-105",
    divisionId: "valorant",
    opponent: "Team Kestrel",
    opponentShort: "KST",
    tournament: "VCT EMEA Challengers",
    stage: "Playoffs · Final",
    startsAt: "2026-08-11T19:00:00Z",
    status: "upcoming",
    bestOf: 5,
    streamUrl: "https://twitch.tv",
  },

  /* ── Results ──────────────────────────────────────────────────── */
  {
    id: "m-091",
    divisionId: "cs2",
    opponent: "Meridian",
    opponentShort: "MRD",
    tournament: "Nordic Masters Summer",
    stage: "Group B · Round 3",
    startsAt: "2026-07-27T16:00:00Z",
    status: "result",
    bestOf: 3,
    score: { kon: 2, opp: 0 },
  },
  {
    id: "m-090",
    divisionId: "valorant",
    opponent: "Cobalt Union",
    opponentShort: "CBU",
    tournament: "VCT EMEA Challengers",
    stage: "Playoffs · Quarterfinal",
    startsAt: "2026-07-25T18:30:00Z",
    status: "result",
    bestOf: 3,
    score: { kon: 2, opp: 1 },
  },
  {
    id: "m-089",
    divisionId: "lol",
    opponent: "Ashen Court",
    opponentShort: "ASH",
    tournament: "Nordic Championship",
    stage: "Week 5",
    startsAt: "2026-07-22T17:00:00Z",
    status: "result",
    bestOf: 1,
    score: { kon: 0, opp: 1 },
  },
  {
    id: "m-088",
    divisionId: "rl",
    opponent: "Static Halo",
    opponentShort: "STH",
    tournament: "RLCS EU Open Qualifier 2",
    stage: "Quarterfinal",
    startsAt: "2026-07-19T13:00:00Z",
    status: "result",
    bestOf: 5,
    score: { kon: 3, opp: 2 },
  },
];

export const upcomingMatches = matches.filter((m) => m.status === "upcoming");
export const resultMatches = matches.filter((m) => m.status === "result");

/** Earliest upcoming fixture — drives the war-room bar. */
export const nextMatch: Match | undefined = [...upcomingMatches].sort(
  (a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt),
)[0];

/* ── Livestreams ────────────────────────────────────────────────── */

export type Stream = {
  id: string;
  channel: string;
  streamer: string;
  title: string;
  game: string;
  platform: "Twitch" | "YouTube";
  live: boolean;
  viewers: number | null;
  startedAgo?: string;
  schedule?: string;
  url: string;
  accent: string;
};

export const streams: Stream[] = [
  {
    id: "st-1",
    channel: "knightsofnorth",
    streamer: "KON Main",
    title: "VCT EMEA Challengers — Upper Semifinal watch-along w/ myrkr",
    game: "Valorant",
    platform: "Twitch",
    live: true,
    viewers: 18432,
    startedAgo: "1h 12m",
    url: "https://twitch.tv",
    accent: "#9059ff",
  },
  {
    id: "st-2",
    channel: "kon_skadi",
    streamer: "SKADI",
    title: "Radiant grind before playoffs — Jett only",
    game: "Valorant",
    platform: "Twitch",
    live: true,
    viewers: 6104,
    startedAgo: "3h 40m",
    url: "https://twitch.tv",
    accent: "#ff5f0f",
  },
  {
    id: "st-3",
    channel: "kon_isbjorn",
    streamer: "ISBJORN",
    title: "Subathon day 4 — the fridge is empty",
    game: "Variety",
    platform: "Twitch",
    live: true,
    viewers: 11290,
    startedAgo: "9h 04m",
    url: "https://twitch.tv",
    accent: "#ffc04a",
  },
  {
    id: "st-4",
    channel: "kon_aurora",
    streamer: "AURORA",
    title: "Mid lane VOD review — every Azir death explained",
    game: "League of Legends",
    platform: "Twitch",
    live: false,
    viewers: null,
    schedule: "Tomorrow · 19:00 CET",
    url: "https://twitch.tv",
    accent: "#c4abff",
  },
  {
    id: "st-5",
    channel: "kon_kvasir",
    streamer: "kvasir",
    title: "AWP fundamentals — open coaching session",
    game: "Counter-Strike 2",
    platform: "Twitch",
    live: false,
    viewers: null,
    schedule: "Saturday · 15:00 CET",
    url: "https://twitch.tv",
    accent: "#ff8534",
  },
  {
    id: "st-6",
    channel: "@knightsofnorth",
    streamer: "The Keep",
    title: "Behind the roster move — full documentary, ep. 3",
    game: "Original series",
    platform: "YouTube",
    live: false,
    viewers: null,
    schedule: "Premieres Sunday · 18:00 CET",
    url: "https://youtube.com",
    accent: "#6d34d4",
  },
];

export const liveStreams = streams.filter((s) => s.live);
export const upcomingStreams = streams.filter((s) => !s.live);
export const liveViewerTotal = liveStreams.reduce((n, s) => n + (s.viewers ?? 0), 0);
