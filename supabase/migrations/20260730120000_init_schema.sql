-- ════════════════════════════════════════════════════════════════════
-- KNIGHTS OF NORTH — initial schema
--
-- Design notes:
-- · Presentational lists that are always read as a whole (a player's
--   stat lines, a tier's perks) are jsonb, not child tables. They are
--   never queried across rows, so a join table would buy nothing and
--   cost an editing screen.
-- · Country is free-text ISO-3166 alpha-2, NOT an enum. The roster is
--   Nordic today; signing a German shouldn't need a migration. The flag
--   is derived from the code in the UI.
-- · Every table gets RLS. Anonymous visitors read published rows only;
--   all writes require an admin. There is no "trusted client" here.
-- ════════════════════════════════════════════════════════════════════

-- ── Enums ───────────────────────────────────────────────────────────
create type public.admin_role as enum ('owner', 'editor');
create type public.match_status as enum ('upcoming', 'live', 'result');
create type public.news_category as enum ('Roster', 'Results', 'Org', 'Merch', 'Awards');
create type public.drop_status as enum ('live', 'queued', 'soldout', 'vault');
create type public.saga_kind as enum ('founding', 'trophy', 'expansion', 'milestone');
create type public.stream_platform as enum ('Twitch', 'YouTube');
create type public.submission_status as enum ('new', 'read', 'archived');

-- ── updated_at trigger ──────────────────────────────────────────────
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ════════════════════════════════════════════════════════════════════
-- ADMINS
-- Mirrors auth.users. A row here IS the grant — deleting it revokes
-- access without touching the auth user.
-- ════════════════════════════════════════════════════════════════════
create table public.admins (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  role public.admin_role not null default 'editor',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger admins_touch before update on public.admins
  for each row execute function public.touch_updated_at();

/* SECURITY DEFINER is load-bearing, not incidental. An RLS policy on
   `admins` that itself selects from `admins` recurses infinitely; a
   definer function runs as the owner and bypasses RLS, breaking the
   cycle. `search_path` is pinned so the function can't be hijacked by
   a caller-controlled schema. */
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where id = auth.uid());
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where id = auth.uid() and role = 'owner'
  );
$$;

alter table public.admins enable row level security;

create policy "admins readable by admins"
  on public.admins for select
  using (public.is_admin());

-- Only owners manage the admin list; editors can't promote themselves.
create policy "admins managed by owners"
  on public.admins for all
  using (public.is_owner())
  with check (public.is_owner());

-- ════════════════════════════════════════════════════════════════════
-- ORG SETTINGS — single row, id pinned to 1
-- ════════════════════════════════════════════════════════════════════
create table public.org_settings (
  id smallint primary key default 1 check (id = 1),
  name text not null,
  short_name text not null,
  motto text not null,
  latin text not null,
  latin_translation text not null,
  founded integer not null,
  hq text not null,
  facility text not null,
  email text not null,
  press_email text not null,
  partner_email text not null,
  tryout_email text not null,
  -- [{ label, handle, href }]
  socials jsonb not null default '[]'::jsonb,
  -- [{ value, suffix, label, decimals }]
  stats jsonb not null default '[]'::jsonb,
  -- [{ value, unit, label }]
  keep_facts jsonb not null default '[]'::jsonb,
  -- ["string", …]
  keep_features jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create trigger org_settings_touch before update on public.org_settings
  for each row execute function public.touch_updated_at();

-- ════════════════════════════════════════════════════════════════════
-- DIVISIONS + ROSTER
-- ════════════════════════════════════════════════════════════════════
create table public.divisions (
  id text primary key,
  game text not null,
  game_short text not null,
  league text not null,
  accent text not null default '#9059ff',
  established text not null,
  standing text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger divisions_touch before update on public.divisions
  for each row execute function public.touch_updated_at();

create table public.players (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  division_id text not null references public.divisions (id) on delete cascade,
  handle text not null,
  real_name text not null,
  role text not null,
  country text not null,
  joined text not null,
  signature_label text not null default 'Signature',
  signature_value text not null default '',
  -- [{ label, value }]
  stats jsonb not null default '[]'::jsonb,
  -- [{ label, href }]
  socials jsonb not null default '[]'::jsonb,
  photo_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index players_division_idx on public.players (division_id, sort_order);
create trigger players_touch before update on public.players
  for each row execute function public.touch_updated_at();

create table public.staff (
  id uuid primary key default gen_random_uuid(),
  division_id text not null references public.divisions (id) on delete cascade,
  handle text not null,
  real_name text not null,
  role text not null,
  country text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index staff_division_idx on public.staff (division_id, sort_order);
create trigger staff_touch before update on public.staff
  for each row execute function public.touch_updated_at();

create table public.creators (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  handle text not null,
  real_name text not null,
  niche text not null,
  country text not null,
  followers text not null,
  platform text not null default 'Twitch',
  url text,
  photo_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger creators_touch before update on public.creators
  for each row execute function public.touch_updated_at();

-- ════════════════════════════════════════════════════════════════════
-- FIXTURES + STREAMS
-- ════════════════════════════════════════════════════════════════════
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  division_id text not null references public.divisions (id) on delete cascade,
  opponent text not null,
  opponent_short text not null default '',
  tournament text not null,
  stage text not null,
  starts_at timestamptz not null,
  status public.match_status not null default 'upcoming',
  best_of smallint not null default 3,
  score_kon smallint,
  score_opp smallint,
  stream_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A finished match without a scoreline is a data-entry mistake, and
  -- the fixtures UI renders "undefined – undefined" if it slips through.
  constraint result_needs_score check (
    status <> 'result' or (score_kon is not null and score_opp is not null)
  )
);

create index matches_starts_at_idx on public.matches (starts_at);
create index matches_status_idx on public.matches (status, starts_at);
create trigger matches_touch before update on public.matches
  for each row execute function public.touch_updated_at();

create table public.streams (
  id uuid primary key default gen_random_uuid(),
  channel text not null,
  streamer text not null,
  title text not null,
  game text not null,
  platform public.stream_platform not null default 'Twitch',
  is_live boolean not null default false,
  viewers integer,
  started_ago text,
  schedule_label text,
  url text not null,
  accent text not null default '#9059ff',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger streams_touch before update on public.streams
  for each row execute function public.touch_updated_at();

-- ════════════════════════════════════════════════════════════════════
-- NEWS + DROPS
-- ════════════════════════════════════════════════════════════════════
create table public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category public.news_category not null default 'Org',
  title text not null,
  excerpt text not null,
  body text,
  cover_path text,
  published_at date not null default current_date,
  read_minutes smallint not null default 3,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index articles_published_idx on public.articles (is_published, published_at desc);
create trigger articles_touch before update on public.articles
  for each row execute function public.touch_updated_at();

/* At most one featured article. A partial unique index enforces it in
   the database rather than hoping the admin UI always remembers. */
create unique index articles_single_featured_idx
  on public.articles ((is_featured))
  where is_featured;

create table public.drops (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  collection text not null,
  price text not null,
  status public.drop_status not null default 'queued',
  drops_at timestamptz,
  units text,
  note text not null default '',
  swatch_from text not null default '#1a1030',
  swatch_to text not null default '#9059ff',
  image_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger drops_touch before update on public.drops
  for each row execute function public.touch_updated_at();

-- ════════════════════════════════════════════════════════════════════
-- MARKETING CONTENT
-- ════════════════════════════════════════════════════════════════════
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_path text,
  url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger partners_touch before update on public.partners
  for each row execute function public.touch_updated_at();

create table public.saga_entries (
  id uuid primary key default gen_random_uuid(),
  year text not null,
  title text not null,
  body text not null,
  kind public.saga_kind not null default 'milestone',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger saga_touch before update on public.saga_entries
  for each row execute function public.touch_updated_at();

create table public.org_values (
  id uuid primary key default gen_random_uuid(),
  numeral text not null,
  title text not null,
  body text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger org_values_touch before update on public.org_values
  for each row execute function public.touch_updated_at();

create table public.leadership (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null,
  bio text not null,
  initial text not null,
  photo_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger leadership_touch before update on public.leadership
  for each row execute function public.touch_updated_at();

create table public.sworn_tiers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price text not null,
  cadence text not null default '',
  perks jsonb not null default '[]'::jsonb,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger sworn_tiers_touch before update on public.sworn_tiers
  for each row execute function public.touch_updated_at();

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger faqs_touch before update on public.faqs
  for each row execute function public.touch_updated_at();

create table public.contact_topics (
  id text primary key,
  label text not null,
  blurb text not null,
  to_email text not null,
  response_time text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger contact_topics_touch before update on public.contact_topics
  for each row execute function public.touch_updated_at();

-- ════════════════════════════════════════════════════════════════════
-- CONTACT INBOX
-- Written only by the server (service role) and read only by admins.
-- Anonymous callers get no policy at all, so RLS denies them outright.
-- ════════════════════════════════════════════════════════════════════
create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  organisation text,
  topic text not null,
  message text not null,
  status public.submission_status not null default 'new',
  routed_to text,
  ip text,
  user_agent text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index contact_submissions_status_idx
  on public.contact_submissions (status, created_at desc);
create trigger contact_submissions_touch before update on public.contact_submissions
  for each row execute function public.touch_updated_at();

-- ════════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ════════════════════════════════════════════════════════════════════
alter table public.org_settings enable row level security;
alter table public.divisions enable row level security;
alter table public.players enable row level security;
alter table public.staff enable row level security;
alter table public.creators enable row level security;
alter table public.matches enable row level security;
alter table public.streams enable row level security;
alter table public.articles enable row level security;
alter table public.drops enable row level security;
alter table public.partners enable row level security;
alter table public.saga_entries enable row level security;
alter table public.org_values enable row level security;
alter table public.leadership enable row level security;
alter table public.sworn_tiers enable row level security;
alter table public.faqs enable row level security;
alter table public.contact_topics enable row level security;
alter table public.contact_submissions enable row level security;

/* Public read + admin write, applied uniformly. Written as a DO block
   because seventeen copies of the same four policies is exactly the
   kind of thing that drifts when someone adds table eighteen. */
do $$
declare
  t text;
  public_tables text[] := array[
    'org_settings', 'divisions', 'staff', 'creators', 'matches', 'streams',
    'drops', 'partners', 'saga_entries', 'org_values', 'leadership',
    'sworn_tiers', 'faqs', 'contact_topics', 'players'
  ];
begin
  foreach t in array public_tables loop
    execute format(
      'create policy "%1$s public read" on public.%1$I for select using (true)', t
    );
    execute format(
      'create policy "%1$s admin write" on public.%1$I for all
         to authenticated
         using (public.is_admin()) with check (public.is_admin())', t
    );
  end loop;
end;
$$;

/* Articles are the exception: drafts must not leak. Anonymous readers
   see published rows only; admins see everything. */
create policy "articles public read published"
  on public.articles for select
  using (is_published or public.is_admin());

create policy "articles admin write"
  on public.articles for all
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Inbox: admins read and update status; nobody else touches it.
create policy "submissions admin read"
  on public.contact_submissions for select
  to authenticated
  using (public.is_admin());

create policy "submissions admin update"
  on public.contact_submissions for update
  to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "submissions admin delete"
  on public.contact_submissions for delete
  to authenticated
  using (public.is_admin());

-- ════════════════════════════════════════════════════════════════════
-- API GRANTS
--
-- RLS decides WHICH ROWS a role may touch. It does not grant the role
-- permission to touch the table at all — that is a separate GRANT, and
-- without it PostgREST returns "permission denied for table" no matter
-- how the policies read.
--
-- Supabase can hand these out automatically for new tables ("Data API →
-- Automatically expose new tables"), but relying on that makes this
-- migration silently dependent on a dashboard checkbox. Granting
-- explicitly means the schema is self-sufficient, and the project-level
-- setting can be turned OFF — which is what Supabase recommends, and
-- which stops a future table from being exposed just by existing.
-- ════════════════════════════════════════════════════════════════════

grant usage on schema public to anon, authenticated;

-- Anonymous visitors read. Policies above decide what they actually see.
grant select on all tables in schema public to anon;

-- Signed-in users may attempt writes; RLS decides whether they land.
grant select, insert, update, delete on all tables in schema public to authenticated;

/* Belt and braces on the two tables that must never be publicly
   readable. RLS already denies anon on both (neither has an anon
   policy), so this is a second, coarser lock on the same door. */
revoke all on public.contact_submissions from anon;
revoke all on public.admins from anon;

grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_owner() to anon, authenticated;

-- Storage lives in its own migration: it touches the `storage` schema,
-- which has a different owner, so an isolated permissions failure there
-- must not roll back the entire application schema.
