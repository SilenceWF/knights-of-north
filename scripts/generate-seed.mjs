/* ─────────────────────────────────────────────────────────────────
   Generates the seed migration FROM the static data modules.

   Hand-transcribing nineteen players and eight saga entries into SQL is
   a guaranteed source of silent typos, so the SQL is emitted from the
   same TypeScript the site already renders. Run it whenever the seed
   data changes; commit the output.

     node --experimental-strip-types scripts/generate-seed.mjs

   Idempotent by design: every insert is an upsert keyed on a natural
   unique column, so re-running `supabase db push` on a live database
   refreshes the seed rather than duplicating it.
   ───────────────────────────────────────────────────────────────── */

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const { org, stats, saga, partners, values, swornTiers, leadership, keepFacts, keepFeatures } =
  await import(join(root, "lib/data/org.ts"));
const { divisions, creators } = await import(join(root, "lib/data/teams.ts"));
const { matches, streams } = await import(join(root, "lib/data/schedule.ts"));
const { news, drops, contactTopics, faqs } = await import(join(root, "lib/data/content.ts"));

/* ── SQL literal helpers ────────────────────────────────────────── */
const s = (v) => (v === null || v === undefined ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const n = (v) => (v === null || v === undefined ? "null" : String(v));
const b = (v) => (v ? "true" : "false");
const j = (v) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
const slug = (v) =>
  String(v)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const out = [];
const w = (line = "") => out.push(line);

w("-- ════════════════════════════════════════════════════════════════════");
w("-- KNIGHTS OF NORTH — seed data");
w("--");
w("-- GENERATED FILE — do not edit by hand.");
w("-- Source: lib/data/*.ts");
w("-- Regenerate: node --experimental-strip-types scripts/generate-seed.mjs");
w("--");
w("-- Every statement is an upsert on a natural key, so this is safe to");
w("-- re-apply against a database that already has content.");
w("-- ════════════════════════════════════════════════════════════════════");
w();

/* ── Org settings ───────────────────────────────────────────────── */
w("-- ── Org settings (single row) ──────────────────────────────────────");
w(`insert into public.org_settings (
  id, name, short_name, motto, latin, latin_translation, founded, hq, facility,
  email, press_email, partner_email, tryout_email, socials, stats, keep_facts, keep_features
) values (
  1, ${s(org.name)}, ${s(org.short)}, ${s(org.motto)}, ${s(org.latin)},
  ${s(org.latinTranslation)}, ${n(org.founded)}, ${s(org.hq)}, ${s(org.facility)},
  ${s(org.email)}, ${s(org.pressEmail)}, ${s(org.partnerEmail)}, ${s(org.tryoutEmail)},
  ${j(org.socials.map((x) => ({ label: x.label, handle: x.handle, href: x.href })))},
  ${j(stats.map((x) => ({ value: x.value, suffix: x.suffix, label: x.label, decimals: x.decimals ?? 0 })))},
  ${j(keepFacts.map((x) => ({ value: x.value, unit: x.unit, label: x.label })))},
  ${j(keepFeatures)}
)
on conflict (id) do update set
  name = excluded.name, short_name = excluded.short_name, motto = excluded.motto,
  latin = excluded.latin, latin_translation = excluded.latin_translation,
  founded = excluded.founded, hq = excluded.hq, facility = excluded.facility,
  email = excluded.email, press_email = excluded.press_email,
  partner_email = excluded.partner_email, tryout_email = excluded.tryout_email,
  socials = excluded.socials, stats = excluded.stats,
  keep_facts = excluded.keep_facts, keep_features = excluded.keep_features;`);
w();

/* ── Divisions ──────────────────────────────────────────────────── */
w("-- ── Divisions ──────────────────────────────────────────────────────");
divisions.forEach((d, i) => {
  w(`insert into public.divisions (id, game, game_short, league, accent, established, standing, sort_order)
values (${s(d.id)}, ${s(d.game)}, ${s(d.gameShort)}, ${s(d.league)}, ${s(d.accent)}, ${s(d.established)}, ${s(d.standing)}, ${i})
on conflict (id) do update set
  game = excluded.game, game_short = excluded.game_short, league = excluded.league,
  accent = excluded.accent, established = excluded.established,
  standing = excluded.standing, sort_order = excluded.sort_order;`);
});
w();

/* ── Players ────────────────────────────────────────────────────── */
w("-- ── Players ────────────────────────────────────────────────────────");
divisions.forEach((d) => {
  d.roster.forEach((p, i) => {
    w(`insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  ${s(p.id)}, ${s(d.id)}, ${s(p.handle)}, ${s(p.realName)}, ${s(p.role)}, ${s(p.country)}, ${s(p.joined)},
  ${s(p.signature.label)}, ${s(p.signature.value)},
  ${j(p.stats)}, ${j(p.socials)}, ${i}
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;`);
  });
});
w();

/* ── Staff ──────────────────────────────────────────────────────── */
w("-- ── Coaching staff ─────────────────────────────────────────────────");
w("-- Staff have no natural key, so the set is replaced wholesale.");
w("delete from public.staff;");
divisions.forEach((d) => {
  d.staff.forEach((st, i) => {
    w(`insert into public.staff (division_id, handle, real_name, role, country, sort_order)
values (${s(d.id)}, ${s(st.handle)}, ${s(st.realName)}, ${s(st.role)}, ${s(st.country)}, ${i});`);
  });
});
w();

/* ── Creators ───────────────────────────────────────────────────── */
w("-- ── Creator collective ─────────────────────────────────────────────");
creators.forEach((c, i) => {
  w(`insert into public.creators (slug, handle, real_name, niche, country, followers, platform, sort_order)
values (${s(c.id)}, ${s(c.handle)}, ${s(c.realName)}, ${s(c.niche)}, ${s(c.country)}, ${s(c.followers)}, ${s(c.platform)}, ${i})
on conflict (slug) do update set
  handle = excluded.handle, real_name = excluded.real_name, niche = excluded.niche,
  country = excluded.country, followers = excluded.followers,
  platform = excluded.platform, sort_order = excluded.sort_order;`);
});
w();

/* ── Matches ────────────────────────────────────────────────────── */
w("-- ── Fixtures and results ───────────────────────────────────────────");
w("-- Opponents are invented orgs; no real team is given a fabricated result.");
w("delete from public.matches;");
matches.forEach((m) => {
  w(`insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  ${s(m.divisionId)}, ${s(m.opponent)}, ${s(m.opponentShort)}, ${s(m.tournament)}, ${s(m.stage)},
  ${s(m.startsAt)}, ${s(m.status)}, ${n(m.bestOf)},
  ${n(m.score?.kon)}, ${n(m.score?.opp)}, ${s(m.streamUrl)}
);`);
});
w();

/* ── Streams ────────────────────────────────────────────────────── */
w("-- ── Livestream channels ────────────────────────────────────────────");
w("delete from public.streams;");
streams.forEach((st, i) => {
  w(`insert into public.streams (
  channel, streamer, title, game, platform, is_live, viewers,
  started_ago, schedule_label, url, accent, sort_order
) values (
  ${s(st.channel)}, ${s(st.streamer)}, ${s(st.title)}, ${s(st.game)}, ${s(st.platform)},
  ${b(st.live)}, ${n(st.viewers)}, ${s(st.startedAgo)}, ${s(st.schedule)},
  ${s(st.url)}, ${s(st.accent)}, ${i}
);`);
});
w();

/* ── Articles ───────────────────────────────────────────────────── */
w("-- ── News ───────────────────────────────────────────────────────────");
news.forEach((a) => {
  w(`insert into public.articles (slug, category, title, excerpt, published_at, read_minutes, is_featured, is_published)
values (${s(a.slug)}, ${s(a.category)}, ${s(a.title)}, ${s(a.excerpt)}, ${s(a.date)}, ${n(a.readMinutes)}, ${b(a.featured)}, true)
on conflict (slug) do update set
  category = excluded.category, title = excluded.title, excerpt = excluded.excerpt,
  published_at = excluded.published_at, read_minutes = excluded.read_minutes,
  is_featured = excluded.is_featured;`);
});
w();

/* ── Drops ──────────────────────────────────────────────────────── */
w("-- ── Merch drops ────────────────────────────────────────────────────");
drops.forEach((d, i) => {
  w(`insert into public.drops (slug, name, collection, price, status, drops_at, units, note, swatch_from, swatch_to, sort_order)
values (${s(slug(d.name))}, ${s(d.name)}, ${s(d.collection)}, ${s(d.price)}, ${s(d.status)},
  ${s(d.dropsAt)}, ${s(d.units)}, ${s(d.note)}, ${s(d.swatch[0])}, ${s(d.swatch[1])}, ${i})
on conflict (slug) do update set
  name = excluded.name, collection = excluded.collection, price = excluded.price,
  status = excluded.status, drops_at = excluded.drops_at, units = excluded.units,
  note = excluded.note, swatch_from = excluded.swatch_from,
  swatch_to = excluded.swatch_to, sort_order = excluded.sort_order;`);
});
w();

/* ── Simple replace-wholesale tables ────────────────────────────── */
w("-- ── Partners ───────────────────────────────────────────────────────");
w("delete from public.partners;");
partners.forEach((p, i) => {
  w(`insert into public.partners (name, sort_order) values (${s(p)}, ${i});`);
});
w();

w("-- ── The saga ───────────────────────────────────────────────────────");
w("delete from public.saga_entries;");
saga.forEach((e, i) => {
  w(`insert into public.saga_entries (year, title, body, kind, sort_order)
values (${s(e.year)}, ${s(e.title)}, ${s(e.body)}, ${s(e.kind)}, ${i});`);
});
w();

w("-- ── Values ─────────────────────────────────────────────────────────");
w("delete from public.org_values;");
values.forEach((v, i) => {
  w(`insert into public.org_values (numeral, title, body, sort_order)
values (${s(v.n)}, ${s(v.title)}, ${s(v.body)}, ${i});`);
});
w();

w("-- ── Leadership ─────────────────────────────────────────────────────");
w("delete from public.leadership;");
leadership.forEach((l, i) => {
  w(`insert into public.leadership (name, role, bio, initial, sort_order)
values (${s(l.name)}, ${s(l.role)}, ${s(l.bio)}, ${s(l.initial)}, ${i});`);
});
w();

w("-- ── The Sworn tiers ────────────────────────────────────────────────");
w("delete from public.sworn_tiers;");
swornTiers.forEach((t, i) => {
  w(`insert into public.sworn_tiers (name, price, cadence, perks, is_featured, sort_order)
values (${s(t.name)}, ${s(t.price)}, ${s(t.cadence)}, ${j(t.perks)}, ${b(t.featured)}, ${i});`);
});
w();

w("-- ── FAQs ───────────────────────────────────────────────────────────");
w("delete from public.faqs;");
faqs.forEach((f, i) => {
  w(`insert into public.faqs (question, answer, sort_order)
values (${s(f.q)}, ${s(f.a)}, ${i});`);
});
w();

w("-- ── Contact topics ─────────────────────────────────────────────────");
contactTopics.forEach((t, i) => {
  w(`insert into public.contact_topics (id, label, blurb, to_email, response_time, sort_order)
values (${s(t.id)}, ${s(t.label)}, ${s(t.blurb)}, ${s(t.to)}, ${s(t.responseTime)}, ${i})
on conflict (id) do update set
  label = excluded.label, blurb = excluded.blurb, to_email = excluded.to_email,
  response_time = excluded.response_time, sort_order = excluded.sort_order;`);
});
w();

const target = join(root, "supabase/migrations/20260730120100_seed_content.sql");
writeFileSync(target, out.join("\n") + "\n", "utf8");

const counts = {
  divisions: divisions.length,
  players: divisions.reduce((a, d) => a + d.roster.length, 0),
  staff: divisions.reduce((a, d) => a + d.staff.length, 0),
  creators: creators.length,
  matches: matches.length,
  streams: streams.length,
  articles: news.length,
  drops: drops.length,
  partners: partners.length,
  saga: saga.length,
  values: values.length,
  leadership: leadership.length,
  swornTiers: swornTiers.length,
  faqs: faqs.length,
  contactTopics: contactTopics.length,
};

console.log(`Wrote ${target}`);
console.log(`${out.length} lines\n`);
console.table(counts);
