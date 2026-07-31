import "server-only";
import { cache } from "react";

import { createSupabasePublicClient } from "@/lib/supabase/server";
import { storageUrl } from "@/lib/supabase/env";
import type {
  ArticleRow,
  CreatorRow,
  DivisionRow,
  DropRow,
  MatchRow,
  PlayerRow,
  StaffRow,
  StreamRow,
} from "@/lib/supabase/types";

/* Static seed data — the fallback, and the source the seed migration
   was generated from. */
import * as staticOrg from "@/lib/data/org";
import * as staticTeams from "@/lib/data/teams";
import * as staticSchedule from "@/lib/data/schedule";
import * as staticContent from "@/lib/data/content";

import type { Division, Player, Creator } from "@/lib/data/teams";
import type { Match, Stream } from "@/lib/data/schedule";
import type { Article, Drop, DropStatus, NewsCategory } from "@/lib/data/content";
import type { SagaEntry } from "@/lib/data/org";

/* ═══════════════════════════════════════════════════════════════════
   CONTENT LAYER

   Every accessor answers the same question: "what should the site
   render?" — and answers it from Supabase when Supabase is reachable,
   from the bundled static data when it isn't.

   That fallback is not a nicety. It means:
   · `git clone && npm run dev` works with no secrets
   · CI and preview builds don't need a database
   · a Supabase outage degrades the marketing site to last-known-good
     content instead of a 500

   Each accessor is wrapped in React `cache()`, so several sections on
   one page asking for divisions share a single query per request.
   ═══════════════════════════════════════════════════════════════════ */

/** Run a query, falling back to static data on any failure. */
async function withFallback<T>(
  label: string,
  query: () => Promise<T | null>,
  fallback: () => T,
): Promise<T> {
  const client = createSupabasePublicClient();
  if (!client) return fallback();

  try {
    const result = await query();
    if (result === null || (Array.isArray(result) && result.length === 0)) {
      // Configured but empty — migrations probably haven't been seeded.
      return fallback();
    }
    return result;
  } catch (error) {
    console.error(`[content] ${label} failed, serving static fallback:`, error);
    return fallback();
  }
}

/* ═══════════════════════════════════════════════════════════════════
   ORG
   ═══════════════════════════════════════════════════════════════════ */

export type OrgInfo = typeof staticOrg.org & {
  socials: { label: string; handle: string; href: string }[];
};

export const getOrg = cache(async (): Promise<OrgInfo> => {
  return withFallback(
    "getOrg",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client.from("org_settings").select("*").eq("id", 1).maybeSingle();
      if (error) throw error;
      if (!data) return null;

      return {
        name: data.name,
        short: data.short_name,
        motto: data.motto,
        latin: data.latin,
        latinTranslation: data.latin_translation,
        founded: data.founded,
        hq: data.hq,
        facility: data.facility,
        email: data.email,
        pressEmail: data.press_email,
        partnerEmail: data.partner_email,
        tryoutEmail: data.tryout_email,
        socials: data.socials ?? [],
      } as OrgInfo;
    },
    () => ({ ...staticOrg.org, socials: [...staticOrg.org.socials] }) as OrgInfo,
  );
});

export type StatItem = { value: number; suffix: string; label: string; decimals: number };

export const getStats = cache(async (): Promise<StatItem[]> => {
  return withFallback(
    "getStats",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client.from("org_settings").select("stats").eq("id", 1).maybeSingle();
      if (error) throw error;
      return data?.stats?.length ? data.stats : null;
    },
    () =>
      staticOrg.stats.map((s) => ({
        value: s.value,
        suffix: s.suffix,
        label: s.label,
        decimals: "decimals" in s ? (s.decimals as number) : 0,
      })),
  );
});

export const getKeep = cache(
  async (): Promise<{
    facts: { value: string; unit: string; label: string }[];
    features: string[];
  }> => {
    return withFallback(
      "getKeep",
      async () => {
        const client = createSupabasePublicClient()!;
        const { data, error } = await client
          .from("org_settings")
          .select("keep_facts, keep_features")
          .eq("id", 1)
          .maybeSingle();
        if (error) throw error;
        if (!data?.keep_facts?.length) return null;
        return { facts: data.keep_facts, features: data.keep_features ?? [] };
      },
      () => ({
        facts: staticOrg.keepFacts.map((f) => ({ ...f })),
        features: [...staticOrg.keepFeatures],
      }),
    );
  },
);

export const getValues = cache(async () => {
  return withFallback(
    "getValues",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client
        .from("org_values")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return data?.map((v) => ({ n: v.numeral, title: v.title, body: v.body })) ?? null;
    },
    () => staticOrg.values.map((v) => ({ ...v })),
  );
});

export const getLeadership = cache(async () => {
  return withFallback(
    "getLeadership",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client.from("leadership").select("*").order("sort_order");
      if (error) throw error;
      return (
        data?.map((l) => ({
          name: l.name,
          role: l.role,
          bio: l.bio,
          initial: l.initial,
          photo: storageUrl(l.photo_path),
        })) ?? null
      );
    },
    () => staticOrg.leadership.map((l) => ({ ...l, photo: null as string | null })),
  );
});

export const getSaga = cache(async (): Promise<SagaEntry[]> => {
  return withFallback(
    "getSaga",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client.from("saga_entries").select("*").order("sort_order");
      if (error) throw error;
      return (
        data?.map((e) => ({
          year: e.year,
          title: e.title,
          body: e.body,
          kind: e.kind,
        })) ?? null
      );
    },
    () => staticOrg.saga.map((e) => ({ ...e })),
  );
});

export const getPartners = cache(async (): Promise<string[]> => {
  return withFallback(
    "getPartners",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client
        .from("partners")
        .select("name, sort_order, is_active")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return data?.map((p) => p.name) ?? null;
    },
    () => [...staticOrg.partners],
  );
});

export const getSwornTiers = cache(async () => {
  return withFallback(
    "getSwornTiers",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client.from("sworn_tiers").select("*").order("sort_order");
      if (error) throw error;
      return (
        data?.map((t) => ({
          name: t.name,
          price: t.price,
          cadence: t.cadence,
          perks: t.perks ?? [],
          featured: t.is_featured,
        })) ?? null
      );
    },
    () => staticOrg.swornTiers.map((t) => ({ ...t, perks: [...t.perks] })),
  );
});

/* ═══════════════════════════════════════════════════════════════════
   TEAMS
   ═══════════════════════════════════════════════════════════════════ */

function toPlayer(row: PlayerRow): Player {
  return {
    id: row.slug,
    handle: row.handle,
    realName: row.real_name,
    role: row.role,
    country: row.country as Player["country"],
    joined: row.joined,
    signature: { label: row.signature_label, value: row.signature_value },
    stats: row.stats ?? [],
    socials: row.socials ?? [],
    photo: storageUrl(row.photo_path),
  };
}

export const getDivisions = cache(async (): Promise<Division[]> => {
  return withFallback(
    "getDivisions",
    async () => {
      const client = createSupabasePublicClient()!;

      /* Three flat queries instead of a nested select. PostgREST can
         embed related rows, but ordering embedded collections is
         fiddly and this is three round trips at build time, not per
         request. Clarity wins. */
      const [divisionsRes, playersRes, staffRes] = await Promise.all([
        client.from("divisions").select("*").eq("is_active", true).order("sort_order"),
        client.from("players").select("*").eq("is_active", true).order("sort_order"),
        client.from("staff").select("*").order("sort_order"),
      ]);

      if (divisionsRes.error) throw divisionsRes.error;
      if (playersRes.error) throw playersRes.error;
      if (staffRes.error) throw staffRes.error;
      if (!divisionsRes.data?.length) return null;

      const players = (playersRes.data ?? []) as PlayerRow[];
      const staff = (staffRes.data ?? []) as StaffRow[];

      return (divisionsRes.data as DivisionRow[]).map((d) => ({
        id: d.id,
        game: d.game,
        gameShort: d.game_short,
        league: d.league,
        accent: d.accent,
        established: d.established,
        standing: d.standing,
        roster: players.filter((p) => p.division_id === d.id).map(toPlayer),
        staff: staff
          .filter((s) => s.division_id === d.id)
          .map((s) => ({
            handle: s.handle,
            realName: s.real_name,
            role: s.role,
            country: s.country as Player["country"],
          })),
      }));
    },
    () => staticTeams.divisions,
  );
});

export const getCreators = cache(async (): Promise<Creator[]> => {
  return withFallback(
    "getCreators",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client
        .from("creators")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return (
        (data as CreatorRow[] | null)?.map((c) => ({
          id: c.slug,
          handle: c.handle,
          realName: c.real_name,
          niche: c.niche,
          country: c.country as Creator["country"],
          followers: c.followers,
          platform: c.platform as Creator["platform"],
        })) ?? null
      );
    },
    () => staticTeams.creators,
  );
});

export const getTotalAthletes = cache(async (): Promise<number> => {
  const divisions = await getDivisions();
  return divisions.reduce((n, d) => n + d.roster.length, 0);
});

/* ═══════════════════════════════════════════════════════════════════
   SCHEDULE
   ═══════════════════════════════════════════════════════════════════ */

function toMatch(row: MatchRow): Match {
  return {
    id: row.id,
    divisionId: row.division_id,
    opponent: row.opponent,
    opponentShort: row.opponent_short,
    tournament: row.tournament,
    stage: row.stage,
    startsAt: row.starts_at,
    status: row.status,
    bestOf: row.best_of,
    score:
      row.score_kon !== null && row.score_opp !== null
        ? { kon: row.score_kon, opp: row.score_opp }
        : undefined,
    streamUrl: row.stream_url ?? undefined,
  };
}

export const getMatches = cache(async (): Promise<Match[]> => {
  return withFallback(
    "getMatches",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client.from("matches").select("*").order("starts_at");
      if (error) throw error;
      return (data as MatchRow[] | null)?.map(toMatch) ?? null;
    },
    () => staticSchedule.matches,
  );
});

export const getFixtures = cache(async () => {
  const all = await getMatches();
  const upcoming = all
    .filter((m) => m.status === "upcoming")
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
  const results = all
    .filter((m) => m.status === "result")
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));

  return { all, upcoming, results, next: upcoming[0] };
});

function toStream(row: StreamRow): Stream {
  return {
    id: row.id,
    channel: row.channel,
    streamer: row.streamer,
    title: row.title,
    game: row.game,
    platform: row.platform,
    live: row.is_live,
    viewers: row.viewers,
    startedAgo: row.started_ago ?? undefined,
    schedule: row.schedule_label ?? undefined,
    url: row.url,
    accent: row.accent,
  };
}

export const getStreams = cache(async () => {
  const all = await withFallback(
    "getStreams",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client
        .from("streams")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return (data as StreamRow[] | null)?.map(toStream) ?? null;
    },
    () => staticSchedule.streams,
  );

  const live = all.filter((s) => s.live);
  return {
    all,
    live,
    upcoming: all.filter((s) => !s.live),
    liveViewerTotal: live.reduce((n, s) => n + (s.viewers ?? 0), 0),
  };
});

/* ═══════════════════════════════════════════════════════════════════
   NEWS + DROPS
   ═══════════════════════════════════════════════════════════════════ */

function toArticle(row: ArticleRow): Article {
  return {
    id: row.id,
    slug: row.slug,
    category: row.category as NewsCategory,
    title: row.title,
    excerpt: row.excerpt,
    date: row.published_at,
    readMinutes: row.read_minutes,
    featured: row.is_featured,
  };
}

export const getNews = cache(async () => {
  const all = await withFallback(
    "getNews",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client
        .from("articles")
        .select("*")
        .eq("is_published", true)
        .order("published_at", { ascending: false });
      if (error) throw error;
      return (data as ArticleRow[] | null)?.map(toArticle) ?? null;
    },
    () => staticContent.news,
  );

  const featured = all.find((a) => a.featured) ?? all[0];
  return { all, featured, secondary: all.filter((a) => a.id !== featured?.id) };
});

function toDrop(row: DropRow): Drop {
  return {
    id: row.id,
    name: row.name,
    collection: row.collection,
    price: row.price,
    status: row.status as DropStatus,
    dropsAt: row.drops_at ?? undefined,
    units: row.units ?? undefined,
    note: row.note,
    swatch: [row.swatch_from, row.swatch_to],
    image: storageUrl(row.image_path),
  };
}

export const getDrops = cache(async () => {
  const all = await withFallback(
    "getDrops",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client
        .from("drops")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return (data as DropRow[] | null)?.map(toDrop) ?? null;
    },
    () => staticContent.drops.map((d) => ({ ...d, image: null })),
  );

  const next = all
    .filter((d) => d.status === "queued" && d.dropsAt)
    .sort((a, b) => Date.parse(a.dropsAt!) - Date.parse(b.dropsAt!))[0];

  return { all, next };
});

/* ═══════════════════════════════════════════════════════════════════
   CONTACT
   ═══════════════════════════════════════════════════════════════════ */

export type ContactTopic = {
  id: string;
  label: string;
  blurb: string;
  to: string;
  responseTime: string;
};

export const getContactTopics = cache(async (): Promise<ContactTopic[]> => {
  return withFallback(
    "getContactTopics",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client
        .from("contact_topics")
        .select("*")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return (
        data?.map((t) => ({
          id: t.id,
          label: t.label,
          blurb: t.blurb,
          to: t.to_email,
          responseTime: t.response_time,
        })) ?? null
      );
    },
    () => staticContent.contactTopics.map((t) => ({ ...t })),
  );
});

export const getFaqs = cache(async () => {
  return withFallback(
    "getFaqs",
    async () => {
      const client = createSupabasePublicClient()!;
      const { data, error } = await client.from("faqs").select("*").order("sort_order");
      if (error) throw error;
      return data?.map((f) => ({ q: f.question, a: f.answer })) ?? null;
    },
    () => staticContent.faqs.map((f) => ({ ...f })),
  );
});
