/* ─────────────────────────────────────────────────────────────────
   DIVISIONS + ROSTERS

   PLACEHOLDER CONTENT. Players, handles and stats are invented.
   `photo` is intentionally null everywhere — the roster cards render
   a generated monogram plate when there is no image. Drop real
   portraits into /public/players and set the path to swap them in.
   ───────────────────────────────────────────────────────────────── */

export type Player = {
  id: string;
  handle: string;
  realName: string;
  role: string;
  country: Country;
  joined: string;
  signature: { label: string; value: string };
  stats: { label: string; value: string }[];
  socials: { label: string; href: string }[];
  photo: string | null;
};

/* ISO-3166 alpha-2. Deliberately a plain string rather than a union of
   the five Nordic codes: once the roster is editable from the admin,
   the type has to accept whatever a human types. Flag and display name
   are derived from the code — see lib/country.ts. */
export type Country = string;

export type Division = {
  id: string;
  game: string;
  gameShort: string;
  league: string;
  accent: string; // hex, tints the division's card art
  established: string;
  standing: string;
  roster: Player[];
  staff: { handle: string; realName: string; role: string; country: Country }[];
};

const s = (label: string, href = "https://x.com") => ({ label, href });

export const divisions: Division[] = [
  /* ── COUNTER-STRIKE 2 ─────────────────────────────────────────── */
  {
    id: "cs2",
    game: "Counter-Strike 2",
    gameShort: "CS2",
    league: "Nordic Masters · ESL Challenger",
    accent: "#ff5f0f",
    established: "2019",
    standing: "#14 Europe",
    roster: [
      {
        id: "frostbite",
        handle: "FROSTBITE",
        realName: "Aksel Ryland",
        role: "In-game leader",
        country: "NO",
        joined: "2019",
        signature: { label: "Signature map", value: "Nuke" },
        stats: [
          { label: "Rating 2.1", value: "1.09" },
          { label: "KAST", value: "74.2%" },
          { label: "Maps", value: "412" },
        ],
        socials: [s("X"), s("Twitch", "https://twitch.tv")],
        photo: null,
      },
      {
        id: "kvasir",
        handle: "kvasir",
        realName: "Emil Sørensen",
        role: "AWP",
        country: "DK",
        joined: "2021",
        signature: { label: "Signature map", value: "Mirage" },
        stats: [
          { label: "Rating 2.1", value: "1.24" },
          { label: "Opening kills", value: "0.16/rd" },
          { label: "Maps", value: "288" },
        ],
        socials: [s("X"), s("Twitch", "https://twitch.tv")],
        photo: null,
      },
      {
        id: "hrimm",
        handle: "hrimm",
        realName: "Väinö Laakso",
        role: "Rifler",
        country: "FI",
        joined: "2022",
        signature: { label: "Signature map", value: "Ancient" },
        stats: [
          { label: "Rating 2.1", value: "1.16" },
          { label: "ADR", value: "84.1" },
          { label: "Maps", value: "196" },
        ],
        socials: [s("X")],
        photo: null,
      },
      {
        id: "salthavn",
        handle: "SALTHAVN",
        realName: "Jonas Berg",
        role: "Entry fragger",
        country: "SE",
        joined: "2023",
        signature: { label: "Signature map", value: "Inferno" },
        stats: [
          { label: "Rating 2.1", value: "1.11" },
          { label: "Entry success", value: "58%" },
          { label: "Maps", value: "141" },
        ],
        socials: [s("X"), s("Instagram", "https://instagram.com")],
        photo: null,
      },
      {
        id: "vetr",
        handle: "vetr",
        realName: "Mikkel Damgaard",
        role: "Support",
        country: "DK",
        joined: "2024",
        signature: { label: "Signature map", value: "Anubis" },
        stats: [
          { label: "Rating 2.1", value: "1.02" },
          { label: "Assists", value: "0.19/rd" },
          { label: "Maps", value: "88" },
        ],
        socials: [s("X")],
        photo: null,
      },
    ],
    staff: [{ handle: "arkitekt", realName: "Tobias Lund", role: "Head coach", country: "SE" }],
  },

  /* ── VALORANT ─────────────────────────────────────────────────── */
  {
    id: "valorant",
    game: "Valorant",
    gameShort: "VAL",
    league: "VCT EMEA Challengers · Nordics",
    accent: "#9059ff",
    established: "2021",
    standing: "#8 EMEA Challengers",
    roster: [
      {
        id: "skadi",
        handle: "SKADI",
        realName: "Freya Nordmark",
        role: "Duelist · IGL",
        country: "NO",
        joined: "2021",
        signature: { label: "Signature agent", value: "Jett" },
        stats: [
          { label: "ACS", value: "241" },
          { label: "First bloods", value: "312" },
          { label: "HS%", value: "27.4%" },
        ],
        socials: [s("X"), s("Twitch", "https://twitch.tv")],
        photo: null,
      },
      {
        id: "runeblade",
        handle: "runeblade",
        realName: "Oliver Haugen",
        role: "Initiator",
        country: "NO",
        joined: "2022",
        signature: { label: "Signature agent", value: "Sova" },
        stats: [
          { label: "ACS", value: "198" },
          { label: "Assists", value: "4.6/map" },
          { label: "HS%", value: "23.1%" },
        ],
        socials: [s("X")],
        photo: null,
      },
      {
        id: "mjolnir",
        handle: "MJOLNIR",
        realName: "Kasper Vinter",
        role: "Controller",
        country: "DK",
        joined: "2023",
        signature: { label: "Signature agent", value: "Omen" },
        stats: [
          { label: "ACS", value: "186" },
          { label: "Clutch%", value: "31%" },
          { label: "HS%", value: "24.8%" },
        ],
        socials: [s("X"), s("YouTube", "https://youtube.com")],
        photo: null,
      },
      {
        id: "nott",
        handle: "nott",
        realName: "Sanni Virtanen",
        role: "Sentinel",
        country: "FI",
        joined: "2023",
        signature: { label: "Signature agent", value: "Killjoy" },
        stats: [
          { label: "ACS", value: "174" },
          { label: "Defuses", value: "41" },
          { label: "HS%", value: "22.0%" },
        ],
        socials: [s("X")],
        photo: null,
      },
      {
        id: "glacier",
        handle: "GLACIER",
        realName: "Elias Brandt",
        role: "Flex",
        country: "SE",
        joined: "2025",
        signature: { label: "Signature agent", value: "Raze" },
        stats: [
          { label: "ACS", value: "213" },
          { label: "Multikills", value: "77" },
          { label: "HS%", value: "25.6%" },
        ],
        socials: [s("X"), s("Twitch", "https://twitch.tv")],
        photo: null,
      },
    ],
    staff: [{ handle: "myrkr", realName: "Hanna Ekström", role: "Head coach", country: "SE" }],
  },

  /* ── LEAGUE OF LEGENDS ────────────────────────────────────────── */
  {
    id: "lol",
    game: "League of Legends",
    gameShort: "LOL",
    league: "Nordic Championship · EU Masters",
    accent: "#c4abff",
    established: "2023",
    standing: "#3 Nordic Championship",
    roster: [
      {
        id: "bjornson",
        handle: "BJORNSON",
        realName: "Alvar Björnsson",
        role: "Top",
        country: "IS",
        joined: "2023",
        signature: { label: "Signature champion", value: "K'Sante" },
        stats: [
          { label: "KDA", value: "3.4" },
          { label: "CS/min", value: "8.6" },
          { label: "Games", value: "204" },
        ],
        socials: [s("X")],
        photo: null,
      },
      {
        id: "grimnir",
        handle: "grimnir",
        realName: "Noah Sandvik",
        role: "Jungle",
        country: "NO",
        joined: "2023",
        signature: { label: "Signature champion", value: "Sejuani" },
        stats: [
          { label: "KDA", value: "3.9" },
          { label: "Objectives", value: "62%" },
          { label: "Games", value: "204" },
        ],
        socials: [s("X"), s("Twitch", "https://twitch.tv")],
        photo: null,
      },
      {
        id: "aurora",
        handle: "AURORA",
        realName: "Linnea Holm",
        role: "Mid",
        country: "SE",
        joined: "2024",
        signature: { label: "Signature champion", value: "Azir" },
        stats: [
          { label: "KDA", value: "5.1" },
          { label: "DPM", value: "684" },
          { label: "Games", value: "148" },
        ],
        socials: [s("X"), s("Twitch", "https://twitch.tv"), s("Instagram", "https://instagram.com")],
        photo: null,
      },
      {
        id: "fenrisk",
        handle: "fenrisk",
        realName: "Rasmus Toft",
        role: "Bot",
        country: "DK",
        joined: "2024",
        signature: { label: "Signature champion", value: "Kai'Sa" },
        stats: [
          { label: "KDA", value: "4.6" },
          { label: "DPM", value: "712" },
          { label: "Games", value: "148" },
        ],
        socials: [s("X")],
        photo: null,
      },
      {
        id: "stave",
        handle: "STAVE",
        realName: "Joonas Mäkelä",
        role: "Support",
        country: "FI",
        joined: "2025",
        signature: { label: "Signature champion", value: "Rakan" },
        stats: [
          { label: "KDA", value: "4.1" },
          { label: "Vision/min", value: "2.6" },
          { label: "Games", value: "72" },
        ],
        socials: [s("X")],
        photo: null,
      },
    ],
    staff: [{ handle: "loremaster", realName: "Petter Aas", role: "Head coach", country: "NO" }],
  },

  /* ── ROCKET LEAGUE ────────────────────────────────────────────── */
  {
    id: "rl",
    game: "Rocket League",
    gameShort: "RL",
    league: "RLCS EU · Open Qualifiers",
    accent: "#ffc04a",
    established: "2024",
    standing: "#11 RLCS EU",
    roster: [
      {
        id: "nordlys",
        handle: "NORDLYS",
        realName: "Theo Kvist",
        role: "Striker",
        country: "NO",
        joined: "2024",
        signature: { label: "Signature mechanic", value: "Flip reset" },
        stats: [
          { label: "Goals/game", value: "1.42" },
          { label: "Shooting%", value: "31%" },
          { label: "Series", value: "96" },
        ],
        socials: [s("X"), s("Twitch", "https://twitch.tv")],
        photo: null,
      },
      {
        id: "hvitr",
        handle: "hvitr",
        realName: "Signe Aalto",
        role: "Midfield",
        country: "FI",
        joined: "2024",
        signature: { label: "Signature mechanic", value: "Air dribble" },
        stats: [
          { label: "Assists/game", value: "0.94" },
          { label: "Boost eff.", value: "88%" },
          { label: "Series", value: "96" },
        ],
        socials: [s("X")],
        photo: null,
      },
      {
        id: "tundra",
        handle: "TUNDRA",
        realName: "Marcus Rehn",
        role: "Defender",
        country: "SE",
        joined: "2025",
        signature: { label: "Signature mechanic", value: "Backboard read" },
        stats: [
          { label: "Saves/game", value: "1.81" },
          { label: "Clears/game", value: "3.2" },
          { label: "Series", value: "44" },
        ],
        socials: [s("X")],
        photo: null,
      },
      {
        id: "skarv",
        handle: "skarv",
        realName: "Eirik Moen",
        role: "Substitute",
        country: "NO",
        joined: "2026",
        signature: { label: "Signature mechanic", value: "Ceiling shot" },
        stats: [
          { label: "Goals/game", value: "1.08" },
          { label: "Shooting%", value: "27%" },
          { label: "Series", value: "12" },
        ],
        socials: [s("X")],
        photo: null,
      },
    ],
    staff: [{ handle: "styrmann", realName: "Ida Fossum", role: "Head coach", country: "NO" }],
  },
];

/* Creator collective — separate from competitive rosters */
export type Creator = {
  id: string;
  handle: string;
  realName: string;
  niche: string;
  country: Country;
  followers: string;
  platform: "Twitch" | "YouTube" | "TikTok";
};

export const creators: Creator[] = [
  {
    id: "isbjorn",
    handle: "ISBJORN",
    realName: "Henrik Dahl",
    niche: "Variety · FPS",
    country: "NO",
    followers: "412K",
    platform: "Twitch",
  },
  {
    id: "sagaplays",
    handle: "saga_plays",
    realName: "Maja Lindqvist",
    niche: "Ranked climbs · Coaching",
    country: "SE",
    followers: "286K",
    platform: "Twitch",
  },
  {
    id: "valkyra",
    handle: "VALKYRA",
    realName: "Thea Nilsen",
    niche: "IRL · Watch parties",
    country: "NO",
    followers: "531K",
    platform: "YouTube",
  },
  {
    id: "kaldr",
    handle: "kaldr",
    realName: "Aleksi Korhonen",
    niche: "Movement · Highlights",
    country: "FI",
    followers: "1.2M",
    platform: "TikTok",
  },
];

export const totalAthletes = divisions.reduce((n, d) => n + d.roster.length, 0);
