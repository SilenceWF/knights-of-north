-- ════════════════════════════════════════════════════════════════════
-- KNIGHTS OF NORTH — seed data
--
-- GENERATED FILE — do not edit by hand.
-- Source: lib/data/*.ts
-- Regenerate: node --experimental-strip-types scripts/generate-seed.mjs
--
-- Every statement is an upsert on a natural key, so this is safe to
-- re-apply against a database that already has content.
-- ════════════════════════════════════════════════════════════════════

-- ── Org settings (single row) ──────────────────────────────────────
insert into public.org_settings (
  id, name, short_name, motto, latin, latin_translation, founded, hq, facility,
  email, press_email, partner_email, tryout_email, socials, stats, keep_facts, keep_features
) values (
  1, 'Knights of North', 'KON', 'Hold the line. Hold the north.', 'Ex Septentrione Lux',
  'From the north, light', 2019, 'Oslo, Norway', 'The Keep — Nydalen, Oslo',
  'hello@knightsofnorth.gg', 'press@knightsofnorth.gg', 'partners@knightsofnorth.gg', 'tryouts@knightsofnorth.gg',
  '[{"label":"X","handle":"@knightsofnorth","href":"https://x.com"},{"label":"Instagram","handle":"@knightsofnorth","href":"https://instagram.com"},{"label":"Twitch","handle":"knightsofnorth","href":"https://twitch.tv"},{"label":"YouTube","handle":"@knightsofnorth","href":"https://youtube.com"},{"label":"TikTok","handle":"@knightsofnorth","href":"https://tiktok.com"},{"label":"Discord","handle":"The Sworn","href":"https://discord.com"}]'::jsonb,
  '[{"value":11,"suffix":"","label":"Trophies lifted","decimals":0},{"value":4,"suffix":"","label":"Active divisions","decimals":0},{"value":2.4,"suffix":"M","label":"Community strong","decimals":1},{"value":19,"suffix":"","label":"Athletes on roster","decimals":0}]'::jsonb,
  '[{"value":"1,400","unit":"m²","label":"Floor area"},{"value":"4","unit":"","label":"Scrim rooms"},{"value":"19","unit":"","label":"Resident athletes"},{"value":"1","unit":"","label":"Broadcast studio"}]'::jsonb,
  '["Four soundproofed scrim rooms, one per division, configured to each title''s tournament spec","A broadcast studio for VOD reviews, documentary work and watch-alongs","Full kitchen with a cook on staff — it closes at 21:00, deliberately","Gym, physio room and a quiet room with no screens in it at all","Sixteen academy desks on the second floor, in the same building as the main rosters"]'::jsonb
)
on conflict (id) do update set
  name = excluded.name, short_name = excluded.short_name, motto = excluded.motto,
  latin = excluded.latin, latin_translation = excluded.latin_translation,
  founded = excluded.founded, hq = excluded.hq, facility = excluded.facility,
  email = excluded.email, press_email = excluded.press_email,
  partner_email = excluded.partner_email, tryout_email = excluded.tryout_email,
  socials = excluded.socials, stats = excluded.stats,
  keep_facts = excluded.keep_facts, keep_features = excluded.keep_features;

-- ── Divisions ──────────────────────────────────────────────────────
insert into public.divisions (id, game, game_short, league, accent, established, standing, sort_order)
values ('cs2', 'Counter-Strike 2', 'CS2', 'Nordic Masters · ESL Challenger', '#ff5f0f', '2019', '#14 Europe', 0)
on conflict (id) do update set
  game = excluded.game, game_short = excluded.game_short, league = excluded.league,
  accent = excluded.accent, established = excluded.established,
  standing = excluded.standing, sort_order = excluded.sort_order;
insert into public.divisions (id, game, game_short, league, accent, established, standing, sort_order)
values ('valorant', 'Valorant', 'VAL', 'VCT EMEA Challengers · Nordics', '#9059ff', '2021', '#8 EMEA Challengers', 1)
on conflict (id) do update set
  game = excluded.game, game_short = excluded.game_short, league = excluded.league,
  accent = excluded.accent, established = excluded.established,
  standing = excluded.standing, sort_order = excluded.sort_order;
insert into public.divisions (id, game, game_short, league, accent, established, standing, sort_order)
values ('lol', 'League of Legends', 'LOL', 'Nordic Championship · EU Masters', '#c4abff', '2023', '#3 Nordic Championship', 2)
on conflict (id) do update set
  game = excluded.game, game_short = excluded.game_short, league = excluded.league,
  accent = excluded.accent, established = excluded.established,
  standing = excluded.standing, sort_order = excluded.sort_order;
insert into public.divisions (id, game, game_short, league, accent, established, standing, sort_order)
values ('rl', 'Rocket League', 'RL', 'RLCS EU · Open Qualifiers', '#ffc04a', '2024', '#11 RLCS EU', 3)
on conflict (id) do update set
  game = excluded.game, game_short = excluded.game_short, league = excluded.league,
  accent = excluded.accent, established = excluded.established,
  standing = excluded.standing, sort_order = excluded.sort_order;

-- ── Players ────────────────────────────────────────────────────────
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'frostbite', 'cs2', 'FROSTBITE', 'Aksel Ryland', 'In-game leader', 'NO', '2019',
  'Signature map', 'Nuke',
  '[{"label":"Rating 2.1","value":"1.09"},{"label":"KAST","value":"74.2%"},{"label":"Maps","value":"412"}]'::jsonb, '[{"label":"X","href":"https://x.com"},{"label":"Twitch","href":"https://twitch.tv"}]'::jsonb, 0
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'kvasir', 'cs2', 'kvasir', 'Emil Sørensen', 'AWP', 'DK', '2021',
  'Signature map', 'Mirage',
  '[{"label":"Rating 2.1","value":"1.24"},{"label":"Opening kills","value":"0.16/rd"},{"label":"Maps","value":"288"}]'::jsonb, '[{"label":"X","href":"https://x.com"},{"label":"Twitch","href":"https://twitch.tv"}]'::jsonb, 1
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'hrimm', 'cs2', 'hrimm', 'Väinö Laakso', 'Rifler', 'FI', '2022',
  'Signature map', 'Ancient',
  '[{"label":"Rating 2.1","value":"1.16"},{"label":"ADR","value":"84.1"},{"label":"Maps","value":"196"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 2
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'salthavn', 'cs2', 'SALTHAVN', 'Jonas Berg', 'Entry fragger', 'SE', '2023',
  'Signature map', 'Inferno',
  '[{"label":"Rating 2.1","value":"1.11"},{"label":"Entry success","value":"58%"},{"label":"Maps","value":"141"}]'::jsonb, '[{"label":"X","href":"https://x.com"},{"label":"Instagram","href":"https://instagram.com"}]'::jsonb, 3
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'vetr', 'cs2', 'vetr', 'Mikkel Damgaard', 'Support', 'DK', '2024',
  'Signature map', 'Anubis',
  '[{"label":"Rating 2.1","value":"1.02"},{"label":"Assists","value":"0.19/rd"},{"label":"Maps","value":"88"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 4
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'skadi', 'valorant', 'SKADI', 'Freya Nordmark', 'Duelist · IGL', 'NO', '2021',
  'Signature agent', 'Jett',
  '[{"label":"ACS","value":"241"},{"label":"First bloods","value":"312"},{"label":"HS%","value":"27.4%"}]'::jsonb, '[{"label":"X","href":"https://x.com"},{"label":"Twitch","href":"https://twitch.tv"}]'::jsonb, 0
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'runeblade', 'valorant', 'runeblade', 'Oliver Haugen', 'Initiator', 'NO', '2022',
  'Signature agent', 'Sova',
  '[{"label":"ACS","value":"198"},{"label":"Assists","value":"4.6/map"},{"label":"HS%","value":"23.1%"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 1
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'mjolnir', 'valorant', 'MJOLNIR', 'Kasper Vinter', 'Controller', 'DK', '2023',
  'Signature agent', 'Omen',
  '[{"label":"ACS","value":"186"},{"label":"Clutch%","value":"31%"},{"label":"HS%","value":"24.8%"}]'::jsonb, '[{"label":"X","href":"https://x.com"},{"label":"YouTube","href":"https://youtube.com"}]'::jsonb, 2
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'nott', 'valorant', 'nott', 'Sanni Virtanen', 'Sentinel', 'FI', '2023',
  'Signature agent', 'Killjoy',
  '[{"label":"ACS","value":"174"},{"label":"Defuses","value":"41"},{"label":"HS%","value":"22.0%"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 3
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'glacier', 'valorant', 'GLACIER', 'Elias Brandt', 'Flex', 'SE', '2025',
  'Signature agent', 'Raze',
  '[{"label":"ACS","value":"213"},{"label":"Multikills","value":"77"},{"label":"HS%","value":"25.6%"}]'::jsonb, '[{"label":"X","href":"https://x.com"},{"label":"Twitch","href":"https://twitch.tv"}]'::jsonb, 4
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'bjornson', 'lol', 'BJORNSON', 'Alvar Björnsson', 'Top', 'IS', '2023',
  'Signature champion', 'K''Sante',
  '[{"label":"KDA","value":"3.4"},{"label":"CS/min","value":"8.6"},{"label":"Games","value":"204"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 0
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'grimnir', 'lol', 'grimnir', 'Noah Sandvik', 'Jungle', 'NO', '2023',
  'Signature champion', 'Sejuani',
  '[{"label":"KDA","value":"3.9"},{"label":"Objectives","value":"62%"},{"label":"Games","value":"204"}]'::jsonb, '[{"label":"X","href":"https://x.com"},{"label":"Twitch","href":"https://twitch.tv"}]'::jsonb, 1
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'aurora', 'lol', 'AURORA', 'Linnea Holm', 'Mid', 'SE', '2024',
  'Signature champion', 'Azir',
  '[{"label":"KDA","value":"5.1"},{"label":"DPM","value":"684"},{"label":"Games","value":"148"}]'::jsonb, '[{"label":"X","href":"https://x.com"},{"label":"Twitch","href":"https://twitch.tv"},{"label":"Instagram","href":"https://instagram.com"}]'::jsonb, 2
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'fenrisk', 'lol', 'fenrisk', 'Rasmus Toft', 'Bot', 'DK', '2024',
  'Signature champion', 'Kai''Sa',
  '[{"label":"KDA","value":"4.6"},{"label":"DPM","value":"712"},{"label":"Games","value":"148"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 3
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'stave', 'lol', 'STAVE', 'Joonas Mäkelä', 'Support', 'FI', '2025',
  'Signature champion', 'Rakan',
  '[{"label":"KDA","value":"4.1"},{"label":"Vision/min","value":"2.6"},{"label":"Games","value":"72"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 4
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'nordlys', 'rl', 'NORDLYS', 'Theo Kvist', 'Striker', 'NO', '2024',
  'Signature mechanic', 'Flip reset',
  '[{"label":"Goals/game","value":"1.42"},{"label":"Shooting%","value":"31%"},{"label":"Series","value":"96"}]'::jsonb, '[{"label":"X","href":"https://x.com"},{"label":"Twitch","href":"https://twitch.tv"}]'::jsonb, 0
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'hvitr', 'rl', 'hvitr', 'Signe Aalto', 'Midfield', 'FI', '2024',
  'Signature mechanic', 'Air dribble',
  '[{"label":"Assists/game","value":"0.94"},{"label":"Boost eff.","value":"88%"},{"label":"Series","value":"96"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 1
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'tundra', 'rl', 'TUNDRA', 'Marcus Rehn', 'Defender', 'SE', '2025',
  'Signature mechanic', 'Backboard read',
  '[{"label":"Saves/game","value":"1.81"},{"label":"Clears/game","value":"3.2"},{"label":"Series","value":"44"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 2
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;
insert into public.players (
  slug, division_id, handle, real_name, role, country, joined,
  signature_label, signature_value, stats, socials, sort_order
) values (
  'skarv', 'rl', 'skarv', 'Eirik Moen', 'Substitute', 'NO', '2026',
  'Signature mechanic', 'Ceiling shot',
  '[{"label":"Goals/game","value":"1.08"},{"label":"Shooting%","value":"27%"},{"label":"Series","value":"12"}]'::jsonb, '[{"label":"X","href":"https://x.com"}]'::jsonb, 3
)
on conflict (slug) do update set
  division_id = excluded.division_id, handle = excluded.handle,
  real_name = excluded.real_name, role = excluded.role, country = excluded.country,
  joined = excluded.joined, signature_label = excluded.signature_label,
  signature_value = excluded.signature_value, stats = excluded.stats,
  socials = excluded.socials, sort_order = excluded.sort_order;

-- ── Coaching staff ─────────────────────────────────────────────────
-- Staff have no natural key, so the set is replaced wholesale.
delete from public.staff;
insert into public.staff (division_id, handle, real_name, role, country, sort_order)
values ('cs2', 'arkitekt', 'Tobias Lund', 'Head coach', 'SE', 0);
insert into public.staff (division_id, handle, real_name, role, country, sort_order)
values ('valorant', 'myrkr', 'Hanna Ekström', 'Head coach', 'SE', 0);
insert into public.staff (division_id, handle, real_name, role, country, sort_order)
values ('lol', 'loremaster', 'Petter Aas', 'Head coach', 'NO', 0);
insert into public.staff (division_id, handle, real_name, role, country, sort_order)
values ('rl', 'styrmann', 'Ida Fossum', 'Head coach', 'NO', 0);

-- ── Creator collective ─────────────────────────────────────────────
insert into public.creators (slug, handle, real_name, niche, country, followers, platform, sort_order)
values ('isbjorn', 'ISBJORN', 'Henrik Dahl', 'Variety · FPS', 'NO', '412K', 'Twitch', 0)
on conflict (slug) do update set
  handle = excluded.handle, real_name = excluded.real_name, niche = excluded.niche,
  country = excluded.country, followers = excluded.followers,
  platform = excluded.platform, sort_order = excluded.sort_order;
insert into public.creators (slug, handle, real_name, niche, country, followers, platform, sort_order)
values ('sagaplays', 'saga_plays', 'Maja Lindqvist', 'Ranked climbs · Coaching', 'SE', '286K', 'Twitch', 1)
on conflict (slug) do update set
  handle = excluded.handle, real_name = excluded.real_name, niche = excluded.niche,
  country = excluded.country, followers = excluded.followers,
  platform = excluded.platform, sort_order = excluded.sort_order;
insert into public.creators (slug, handle, real_name, niche, country, followers, platform, sort_order)
values ('valkyra', 'VALKYRA', 'Thea Nilsen', 'IRL · Watch parties', 'NO', '531K', 'YouTube', 2)
on conflict (slug) do update set
  handle = excluded.handle, real_name = excluded.real_name, niche = excluded.niche,
  country = excluded.country, followers = excluded.followers,
  platform = excluded.platform, sort_order = excluded.sort_order;
insert into public.creators (slug, handle, real_name, niche, country, followers, platform, sort_order)
values ('kaldr', 'kaldr', 'Aleksi Korhonen', 'Movement · Highlights', 'FI', '1.2M', 'TikTok', 3)
on conflict (slug) do update set
  handle = excluded.handle, real_name = excluded.real_name, niche = excluded.niche,
  country = excluded.country, followers = excluded.followers,
  platform = excluded.platform, sort_order = excluded.sort_order;

-- ── Fixtures and results ───────────────────────────────────────────
-- Opponents are invented orgs; no real team is given a fabricated result.
delete from public.matches;
insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  'valorant', 'Vantage EU', 'VAN', 'VCT EMEA Challengers', 'Playoffs · Upper Semifinal',
  '2026-08-01T18:00:00Z', 'upcoming', 3,
  null, null, 'https://twitch.tv'
);
insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  'cs2', 'Iron Sable', 'ISB', 'Nordic Masters Summer', 'Group B · Round 4',
  '2026-08-03T16:30:00Z', 'upcoming', 3,
  null, null, 'https://twitch.tv'
);
insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  'lol', 'Nova Rift', 'NVR', 'Nordic Championship', 'Week 6',
  '2026-08-05T17:00:00Z', 'upcoming', 1,
  null, null, 'https://twitch.tv'
);
insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  'rl', 'Hallow Nine', 'HL9', 'RLCS EU Open Qualifier 3', 'Round of 16',
  '2026-08-08T14:00:00Z', 'upcoming', 5,
  null, null, 'https://twitch.tv'
);
insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  'valorant', 'Team Kestrel', 'KST', 'VCT EMEA Challengers', 'Playoffs · Final',
  '2026-08-11T19:00:00Z', 'upcoming', 5,
  null, null, 'https://twitch.tv'
);
insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  'cs2', 'Meridian', 'MRD', 'Nordic Masters Summer', 'Group B · Round 3',
  '2026-07-27T16:00:00Z', 'result', 3,
  2, 0, null
);
insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  'valorant', 'Cobalt Union', 'CBU', 'VCT EMEA Challengers', 'Playoffs · Quarterfinal',
  '2026-07-25T18:30:00Z', 'result', 3,
  2, 1, null
);
insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  'lol', 'Ashen Court', 'ASH', 'Nordic Championship', 'Week 5',
  '2026-07-22T17:00:00Z', 'result', 1,
  0, 1, null
);
insert into public.matches (
  division_id, opponent, opponent_short, tournament, stage, starts_at,
  status, best_of, score_kon, score_opp, stream_url
) values (
  'rl', 'Static Halo', 'STH', 'RLCS EU Open Qualifier 2', 'Quarterfinal',
  '2026-07-19T13:00:00Z', 'result', 5,
  3, 2, null
);

-- ── Livestream channels ────────────────────────────────────────────
delete from public.streams;
insert into public.streams (
  channel, streamer, title, game, platform, is_live, viewers,
  started_ago, schedule_label, url, accent, sort_order
) values (
  'knightsofnorth', 'KON Main', 'VCT EMEA Challengers — Upper Semifinal watch-along w/ myrkr', 'Valorant', 'Twitch',
  true, 18432, '1h 12m', null,
  'https://twitch.tv', '#9059ff', 0
);
insert into public.streams (
  channel, streamer, title, game, platform, is_live, viewers,
  started_ago, schedule_label, url, accent, sort_order
) values (
  'kon_skadi', 'SKADI', 'Radiant grind before playoffs — Jett only', 'Valorant', 'Twitch',
  true, 6104, '3h 40m', null,
  'https://twitch.tv', '#ff5f0f', 1
);
insert into public.streams (
  channel, streamer, title, game, platform, is_live, viewers,
  started_ago, schedule_label, url, accent, sort_order
) values (
  'kon_isbjorn', 'ISBJORN', 'Subathon day 4 — the fridge is empty', 'Variety', 'Twitch',
  true, 11290, '9h 04m', null,
  'https://twitch.tv', '#ffc04a', 2
);
insert into public.streams (
  channel, streamer, title, game, platform, is_live, viewers,
  started_ago, schedule_label, url, accent, sort_order
) values (
  'kon_aurora', 'AURORA', 'Mid lane VOD review — every Azir death explained', 'League of Legends', 'Twitch',
  false, null, null, 'Tomorrow · 19:00 CET',
  'https://twitch.tv', '#c4abff', 3
);
insert into public.streams (
  channel, streamer, title, game, platform, is_live, viewers,
  started_ago, schedule_label, url, accent, sort_order
) values (
  'kon_kvasir', 'kvasir', 'AWP fundamentals — open coaching session', 'Counter-Strike 2', 'Twitch',
  false, null, null, 'Saturday · 15:00 CET',
  'https://twitch.tv', '#ff8534', 4
);
insert into public.streams (
  channel, streamer, title, game, platform, is_live, viewers,
  started_ago, schedule_label, url, accent, sort_order
) values (
  '@knightsofnorth', 'The Keep', 'Behind the roster move — full documentary, ep. 3', 'Original series', 'YouTube',
  false, null, null, 'Premieres Sunday · 18:00 CET',
  'https://youtube.com', '#6d34d4', 5
);

-- ── News ───────────────────────────────────────────────────────────
insert into public.articles (slug, category, title, excerpt, published_at, read_minutes, is_featured, is_published)
values ('skadi-signs-through-2028', 'Roster', 'SKADI signs through 2028 — and takes the captaincy', 'Freya Nordmark has extended for three more seasons and will lead the Valorant division as in-game leader from the playoff run onward. She joined in 2021 as an unsigned amateur out of Bergen.', '2026-07-28', 4, true, true)
on conflict (slug) do update set
  category = excluded.category, title = excluded.title, excerpt = excluded.excerpt,
  published_at = excluded.published_at, read_minutes = excluded.read_minutes,
  is_featured = excluded.is_featured;
insert into public.articles (slug, category, title, excerpt, published_at, read_minutes, is_featured, is_published)
values ('inside-the-keep', 'Org', 'Inside The Keep: what 1,400 m² of Nydalen actually buys you', 'Four scrim rooms, a broadcast studio, a resident sports psychologist and a kitchen that closes at 21:00 on purpose. A tour of the facility, and the reasoning behind every room.', '2026-07-24', 9, false, true)
on conflict (slug) do update set
  category = excluded.category, title = excluded.title, excerpt = excluded.excerpt,
  published_at = excluded.published_at, read_minutes = excluded.read_minutes,
  is_featured = excluded.is_featured;
insert into public.articles (slug, category, title, excerpt, published_at, read_minutes, is_featured, is_published)
values ('cs2-qualifies-nordic-masters-playoffs', 'Results', 'CS2 division books Nordic Masters playoffs with a round to spare', 'A 2–0 over Meridian on Nuke and Anubis seals top-two in Group B. kvasir closed the series with a 1.41 rating and the highest opening-kill share of the group stage.', '2026-07-27', 3, false, true)
on conflict (slug) do update set
  category = excluded.category, title = excluded.title, excerpt = excluded.excerpt,
  published_at = excluded.published_at, read_minutes = excluded.read_minutes,
  is_featured = excluded.is_featured;
insert into public.articles (slug, category, title, excerpt, published_at, read_minutes, is_featured, is_published)
values ('frostfall-drop-02', 'Merch', 'FROSTFALL 02 lands Friday — and the jersey changed', 'Second drop of the Frostfall collection: a reworked match jersey in aurora-shift fabric, the Northlight hoodie, and a 200-piece Keep jacket that will not be restocked.', '2026-07-21', 2, false, true)
on conflict (slug) do update set
  category = excluded.category, title = excluded.title, excerpt = excluded.excerpt,
  published_at = excluded.published_at, read_minutes = excluded.read_minutes,
  is_featured = excluded.is_featured;
insert into public.articles (slug, category, title, excerpt, published_at, read_minutes, is_featured, is_published)
values ('academy-2027-applications', 'Org', 'Academy applications open for the 2027 season', 'Nordic residents aged 16–21 across all four titles. Salaried from day one, housing included, and a guaranteed exit clause if a tier-one org comes calling. Seven of nineteen current athletes came through this pipeline.', '2026-07-18', 5, false, true)
on conflict (slug) do update set
  category = excluded.category, title = excluded.title, excerpt = excluded.excerpt,
  published_at = excluded.published_at, read_minutes = excluded.read_minutes,
  is_featured = excluded.is_featured;
insert into public.articles (slug, category, title, excerpt, published_at, read_minutes, is_featured, is_published)
values ('aurora-mvp-of-the-split', 'Awards', 'AURORA named MVP of the split', 'Linnea Holm takes the Nordic Championship MVP award in her second season, posting the highest damage-per-minute of any mid laner in the league and a 5.1 KDA across 148 games.', '2026-07-14', 3, false, true)
on conflict (slug) do update set
  category = excluded.category, title = excluded.title, excerpt = excluded.excerpt,
  published_at = excluded.published_at, read_minutes = excluded.read_minutes,
  is_featured = excluded.is_featured;

-- ── Merch drops ────────────────────────────────────────────────────
insert into public.drops (slug, name, collection, price, status, drops_at, units, note, swatch_from, swatch_to, sort_order)
values ('aurora-match-jersey', 'Aurora Match Jersey', 'Frostfall 02', '€89', 'live',
  null, null, 'Aurora-shift fabric that shifts violet to ember under stage light. Player-issue cut.', '#1a1030', '#9059ff', 0)
on conflict (slug) do update set
  name = excluded.name, collection = excluded.collection, price = excluded.price,
  status = excluded.status, drops_at = excluded.drops_at, units = excluded.units,
  note = excluded.note, swatch_from = excluded.swatch_from,
  swatch_to = excluded.swatch_to, sort_order = excluded.sort_order;
insert into public.drops (slug, name, collection, price, status, drops_at, units, note, swatch_from, swatch_to, sort_order)
values ('northlight-hoodie', 'Northlight Hoodie', 'Frostfall 02', '€120', 'queued',
  '2026-08-02T10:00:00Z', null, 'Heavyweight 480gsm loopback. Embroidered crest, ember stitch on the cuff.', '#120b20', '#6d34d4', 1)
on conflict (slug) do update set
  name = excluded.name, collection = excluded.collection, price = excluded.price,
  status = excluded.status, drops_at = excluded.drops_at, units = excluded.units,
  note = excluded.note, swatch_from = excluded.swatch_from,
  swatch_to = excluded.swatch_to, sort_order = excluded.sort_order;
insert into public.drops (slug, name, collection, price, status, drops_at, units, note, swatch_from, swatch_to, sort_order)
values ('crest-cap-ember', 'Crest Cap — Ember', 'Core', '€45', 'soldout',
  null, null, 'Six-panel, structured front, raised crest embroidery in full ember.', '#2a1206', '#ff7a24', 2)
on conflict (slug) do update set
  name = excluded.name, collection = excluded.collection, price = excluded.price,
  status = excluded.status, drops_at = excluded.drops_at, units = excluded.units,
  note = excluded.note, swatch_from = excluded.swatch_from,
  swatch_to = excluded.swatch_to, sort_order = excluded.sort_order;
insert into public.drops (slug, name, collection, price, status, drops_at, units, note, swatch_from, swatch_to, sort_order)
values ('runemark-tee', 'Runemark Tee', 'Core', '€39', 'live',
  null, null, 'Boxy heavyweight cotton. Runemark graphic across the back, wordmark at the chest.', '#0d0818', '#c4abff', 3)
on conflict (slug) do update set
  name = excluded.name, collection = excluded.collection, price = excluded.price,
  status = excluded.status, drops_at = excluded.drops_at, units = excluded.units,
  note = excluded.note, swatch_from = excluded.swatch_from,
  swatch_to = excluded.swatch_to, sort_order = excluded.sort_order;
insert into public.drops (slug, name, collection, price, status, drops_at, units, note, swatch_from, swatch_to, sort_order)
values ('the-keep-jacket', 'The Keep Jacket', 'Frostfall 01', '€260', 'vault',
  null, '200 made', 'Insulated shell built for Oslo in February. Numbered 001–200. Never restocked.', '#06040c', '#3d2370', 4)
on conflict (slug) do update set
  name = excluded.name, collection = excluded.collection, price = excluded.price,
  status = excluded.status, drops_at = excluded.drops_at, units = excluded.units,
  note = excluded.note, swatch_from = excluded.swatch_from,
  swatch_to = excluded.swatch_to, sort_order = excluded.sort_order;
insert into public.drops (slug, name, collection, price, status, drops_at, units, note, swatch_from, swatch_to, sort_order)
values ('aurora-scarf', 'Aurora Scarf', 'Frostfall 02', '€35', 'queued',
  '2026-08-02T10:00:00Z', null, 'Terrace-style knit scarf. ''HOLD THE NORTH'' woven end to end.', '#1d1038', '#ff8534', 5)
on conflict (slug) do update set
  name = excluded.name, collection = excluded.collection, price = excluded.price,
  status = excluded.status, drops_at = excluded.drops_at, units = excluded.units,
  note = excluded.note, swatch_from = excluded.swatch_from,
  swatch_to = excluded.swatch_to, sort_order = excluded.sort_order;

-- ── Partners ───────────────────────────────────────────────────────
delete from public.partners;
insert into public.partners (name, sort_order) values ('HYPERNORD', 0);
insert into public.partners (name, sort_order) values ('GLACIAL ENERGY', 1);
insert into public.partners (name, sort_order) values ('VOLTSMITH', 2);
insert into public.partners (name, sort_order) values ('NORDBANK', 3);
insert into public.partners (name, sort_order) values ('AXIOM PERIPHERALS', 4);
insert into public.partners (name, sort_order) values ('FJORD TELECOM', 5);
insert into public.partners (name, sort_order) values ('MERIDIAN APPAREL', 6);
insert into public.partners (name, sort_order) values ('SUBZERO COOLING', 7);

-- ── The saga ───────────────────────────────────────────────────────
delete from public.saga_entries;
insert into public.saga_entries (year, title, body, kind, sort_order)
values ('2019', 'Six players, one basement', 'Knights of North is founded in a rented Nydalen office with a single CS division, a borrowed logo and no sponsor. The first team sheet is written on a whiteboard that still hangs in The Keep.', 'founding', 0);
insert into public.saga_entries (year, title, body, kind, sort_order)
values ('2020', 'First silver', 'The CS roster takes the Nordic Circuit Winter title in a 2–1 reverse sweep, delivering the org its first trophy fourteen months after founding.', 'trophy', 1);
insert into public.saga_entries (year, title, body, kind, sort_order)
values ('2021', 'The Valorant gamble', 'Rather than buying an established roster, KON builds one from Nordic amateur talent. Analysts call it naive. It reaches a regional final within two splits.', 'expansion', 2);
insert into public.saga_entries (year, title, body, kind, sort_order)
values ('2022', 'Back-to-back north', 'Northern Cup champions in spring, defended in autumn — the first org to hold both in a single calendar year.', 'trophy', 3);
insert into public.saga_entries (year, title, body, kind, sort_order)
values ('2023', 'League division founded', 'KON enters the League of Legends ecosystem and reaches an EU Masters semifinal in its debut season, with four of five starters Nordic-born.', 'expansion', 4);
insert into public.saga_entries (year, title, body, kind, sort_order)
values ('2024', 'Nordic Masters, twice', 'Two divisions lift Nordic Masters trophies eleven days apart. The org ends the year ranked top-twenty in Europe across three titles.', 'trophy', 5);
insert into public.saga_entries (year, title, body, kind, sort_order)
values ('2025', 'The Keep opens', 'A 1,400 m² performance facility in Nydalen: four scrim rooms, an in-house sports psychologist, a full kitchen and a broadcast studio. Built for a decade, not a season.', 'milestone', 6);
insert into public.saga_entries (year, title, body, kind, sort_order)
values ('2026', 'Four divisions, one standard', 'Nineteen athletes, an academy pipeline feeding two rosters, and a creator collective reaching 2.4 million. The north is no longer a feeder region.', 'milestone', 7);

-- ── Values ─────────────────────────────────────────────────────────
delete from public.org_values;
insert into public.org_values (numeral, title, body, sort_order)
values ('01', 'Talent over transfers', 'We would rather develop a nineteen-year-old from Tromsø for two seasons than rent a finished player for one. Every division runs an academy feed. Seven of our nineteen current athletes came through it.', 0);
insert into public.org_values (numeral, title, body, sort_order)
values ('02', 'Health is performance', 'Mandatory rest days, a full-time sports psychologist, cooked meals, and hard caps on scrim hours. Burnt-out players do not win playoffs, and the ones who do burn out do not stay.', 1);
insert into public.org_values (numeral, title, body, sort_order)
values ('03', 'The north is not a feeder', 'Nordic talent has spent a decade being exported to central Europe the moment it matured. We are building the reason to stay — infrastructure, salaries and stages worth staying for.', 2);
insert into public.org_values (numeral, title, body, sort_order)
values ('04', 'Open books with the fans', 'Roster moves explained, not spun. Losses reviewed on camera. The Sworn hear it from us before they read it anywhere else.', 3);

-- ── Leadership ─────────────────────────────────────────────────────
delete from public.leadership;
insert into public.leadership (name, role, bio, initial, sort_order)
values ('Sigrid Halvorsen', 'Co-founder & CEO', 'Ran esports partnerships at a Nordic telco for six years before deciding the region deserved an org of its own rather than another sponsorship line item.', 'S', 0);
insert into public.leadership (name, role, bio, initial, sort_order)
values ('Mattias Ek', 'Co-founder & Head of Performance', 'Former CS coach turned performance lead. Wrote the scrim-hour caps that half the region now quietly copies.', 'M', 1);
insert into public.leadership (name, role, bio, initial, sort_order)
values ('Nora Lindberg', 'General Manager', 'Handles roster strategy across all four divisions. Joined from the academy side, which is why the academy still has teeth.', 'N', 2);
insert into public.leadership (name, role, bio, initial, sort_order)
values ('Dr. Anders Fjeld', 'Sports Psychologist', 'Full-time, in-house, not a consultant on retainer. Sees every athlete fortnightly whether they are winning or not.', 'A', 3);

-- ── The Sworn tiers ────────────────────────────────────────────────
delete from public.sworn_tiers;
insert into public.sworn_tiers (name, price, cadence, perks, is_featured, sort_order)
values ('Retainer', 'Free', '', '["Discord access","Drop early-access window","Monthly roster newsletter"]'::jsonb, false, 0);
insert into public.sworn_tiers (name, price, cadence, perks, is_featured, sort_order)
values ('Shieldbearer', '€6', '/month', '["Everything in Retainer","48h drop pre-access","Watch-along VOD reviews with coaches","Name in the annual crest wall"]'::jsonb, true, 1);
insert into public.sworn_tiers (name, price, cadence, perks, is_featured, sort_order)
values ('Housecarl', '€18', '/month', '["Everything in Shieldbearer","Signed drop item every season","Two Keep open-day invites per year","Quarterly AMA with the GM"]'::jsonb, false, 2);

-- ── FAQs ───────────────────────────────────────────────────────────
delete from public.faqs;
insert into public.faqs (question, answer, sort_order)
values ('Are you signing players right now?', 'Academy intake for the 2027 season is open across all four titles for Nordic residents aged 16–21. Main-roster signings are handled directly by division coaches and are not open applications — but every academy application is reviewed by the coach of that title, not a recruiter.', 0);
insert into public.faqs (question, answer, sort_order)
values ('How do I get a KON jersey signed?', 'Housecarl members receive one signed item per season automatically. Otherwise we sign at Keep open days, which are announced to The Sworn Discord roughly three weeks ahead.', 1);
insert into public.faqs (question, answer, sort_order)
values ('Do you accept unsolicited sponsorship decks?', 'Yes, and we read all of them. Send to partners@knightsofnorth.gg with your audience overlap thesis in the first paragraph — that is the part that decides whether we book a call.', 2);
insert into public.faqs (question, answer, sort_order)
values ('Where do the drops ship?', 'Nordics and EU as standard, UK and Switzerland with duties calculated at checkout, and rest-of-world on the Frostfall collection only. Vault items do not ship outside the EU.', 3);

-- ── Contact topics ─────────────────────────────────────────────────
insert into public.contact_topics (id, label, blurb, to_email, response_time, sort_order)
values ('partnership', 'Partnership & sponsorship', 'Brand collaborations, jersey placement, activations and media deals.', 'partners@knightsofnorth.gg', '2 business days', 0)
on conflict (id) do update set
  label = excluded.label, blurb = excluded.blurb, to_email = excluded.to_email,
  response_time = excluded.response_time, sort_order = excluded.sort_order;
insert into public.contact_topics (id, label, blurb, to_email, response_time, sort_order)
values ('tryout', 'Tryouts & academy', 'Player applications, academy intake and coaching positions.', 'tryouts@knightsofnorth.gg', '1 week', 1)
on conflict (id) do update set
  label = excluded.label, blurb = excluded.blurb, to_email = excluded.to_email,
  response_time = excluded.response_time, sort_order = excluded.sort_order;
insert into public.contact_topics (id, label, blurb, to_email, response_time, sort_order)
values ('press', 'Press & media', 'Interviews, asset requests, statements and broadcast enquiries.', 'press@knightsofnorth.gg', '24 hours', 2)
on conflict (id) do update set
  label = excluded.label, blurb = excluded.blurb, to_email = excluded.to_email,
  response_time = excluded.response_time, sort_order = excluded.sort_order;
insert into public.contact_topics (id, label, blurb, to_email, response_time, sort_order)
values ('support', 'Merch & orders', 'Order status, sizing, returns and drop questions.', 'hello@knightsofnorth.gg', '3 business days', 3)
on conflict (id) do update set
  label = excluded.label, blurb = excluded.blurb, to_email = excluded.to_email,
  response_time = excluded.response_time, sort_order = excluded.sort_order;
insert into public.contact_topics (id, label, blurb, to_email, response_time, sort_order)
values ('other', 'Something else', 'Anything that does not fit the boxes above.', 'hello@knightsofnorth.gg', '3 business days', 4)
on conflict (id) do update set
  label = excluded.label, blurb = excluded.blurb, to_email = excluded.to_email,
  response_time = excluded.response_time, sort_order = excluded.sort_order;

