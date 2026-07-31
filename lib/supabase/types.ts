/* ─────────────────────────────────────────────────────────────────
   Database types.

   Hand-written to match supabase/migrations, so the app is fully typed
   without needing a database connection to build.

   Once the project is linked you can generate them from the live schema:

     npm run db:types

   That writes lib/supabase/types.generated.ts — a SEPARATE file, so it
   can never silently clobber this one. Diff the two, and if you switch
   to the generated version, re-export the named row aliases below,
   because the rest of the app imports them by name.
   ───────────────────────────────────────────────────────────────── */

export type AdminRole = "owner" | "editor";
export type MatchStatus = "upcoming" | "live" | "result";
export type NewsCategory = "Roster" | "Results" | "Org" | "Merch" | "Awards";
export type DropStatus = "live" | "queued" | "soldout" | "vault";
export type SagaKind = "founding" | "trophy" | "expansion" | "milestone";
export type StreamPlatform = "Twitch" | "YouTube";
export type SubmissionStatus = "new" | "read" | "archived";

export type Json = string | number | boolean | null | { [k: string]: Json } | Json[];

export type AdminRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: AdminRole;
  created_at: string;
  updated_at: string;
};

export type OrgSettingsRow = {
  id: number;
  name: string;
  short_name: string;
  motto: string;
  latin: string;
  latin_translation: string;
  founded: number;
  hq: string;
  facility: string;
  email: string;
  press_email: string;
  partner_email: string;
  tryout_email: string;
  socials: { label: string; handle: string; href: string }[];
  stats: { value: number; suffix: string; label: string; decimals: number }[];
  keep_facts: { value: string; unit: string; label: string }[];
  keep_features: string[];
  updated_at: string;
};

export type DivisionRow = {
  id: string;
  game: string;
  game_short: string;
  league: string;
  accent: string;
  established: string;
  standing: string;
  sort_order: number;
  is_active: boolean;
};

export type PlayerRow = {
  id: string;
  slug: string;
  division_id: string;
  handle: string;
  real_name: string;
  role: string;
  country: string;
  joined: string;
  signature_label: string;
  signature_value: string;
  stats: { label: string; value: string }[];
  socials: { label: string; href: string }[];
  photo_path: string | null;
  sort_order: number;
  is_active: boolean;
};

export type StaffRow = {
  id: string;
  division_id: string;
  handle: string;
  real_name: string;
  role: string;
  country: string;
  sort_order: number;
};

export type CreatorRow = {
  id: string;
  slug: string;
  handle: string;
  real_name: string;
  niche: string;
  country: string;
  followers: string;
  platform: string;
  url: string | null;
  photo_path: string | null;
  sort_order: number;
  is_active: boolean;
};

export type MatchRow = {
  id: string;
  division_id: string;
  opponent: string;
  opponent_short: string;
  tournament: string;
  stage: string;
  starts_at: string;
  status: MatchStatus;
  best_of: number;
  score_kon: number | null;
  score_opp: number | null;
  stream_url: string | null;
};

export type StreamRow = {
  id: string;
  channel: string;
  streamer: string;
  title: string;
  game: string;
  platform: StreamPlatform;
  is_live: boolean;
  viewers: number | null;
  started_ago: string | null;
  schedule_label: string | null;
  url: string;
  accent: string;
  sort_order: number;
  is_active: boolean;
};

export type ArticleRow = {
  id: string;
  slug: string;
  category: NewsCategory;
  title: string;
  excerpt: string;
  body: string | null;
  cover_path: string | null;
  published_at: string;
  read_minutes: number;
  is_featured: boolean;
  is_published: boolean;
};

export type DropRow = {
  id: string;
  slug: string;
  name: string;
  collection: string;
  price: string;
  status: DropStatus;
  drops_at: string | null;
  units: string | null;
  note: string;
  swatch_from: string;
  swatch_to: string;
  image_path: string | null;
  sort_order: number;
  is_active: boolean;
};

export type PartnerRow = {
  id: string;
  name: string;
  logo_path: string | null;
  url: string | null;
  sort_order: number;
  is_active: boolean;
};

export type SagaRow = {
  id: string;
  year: string;
  title: string;
  body: string;
  kind: SagaKind;
  sort_order: number;
};

export type OrgValueRow = {
  id: string;
  numeral: string;
  title: string;
  body: string;
  sort_order: number;
};

export type LeadershipRow = {
  id: string;
  name: string;
  role: string;
  bio: string;
  initial: string;
  photo_path: string | null;
  sort_order: number;
};

export type SwornTierRow = {
  id: string;
  name: string;
  price: string;
  cadence: string;
  perks: string[];
  is_featured: boolean;
  sort_order: number;
};

export type FaqRow = {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
};

export type ContactTopicRow = {
  id: string;
  label: string;
  blurb: string;
  to_email: string;
  response_time: string;
  sort_order: number;
  is_active: boolean;
};

export type ContactSubmissionRow = {
  id: string;
  name: string;
  email: string;
  organisation: string | null;
  topic: string;
  message: string;
  status: SubmissionStatus;
  routed_to: string | null;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
};

type T<Row, Insert = Partial<Row>, Update = Partial<Row>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      admins: T<AdminRow>;
      org_settings: T<OrgSettingsRow>;
      divisions: T<DivisionRow>;
      players: T<PlayerRow>;
      staff: T<StaffRow>;
      creators: T<CreatorRow>;
      matches: T<MatchRow>;
      streams: T<StreamRow>;
      articles: T<ArticleRow>;
      drops: T<DropRow>;
      partners: T<PartnerRow>;
      saga_entries: T<SagaRow>;
      org_values: T<OrgValueRow>;
      leadership: T<LeadershipRow>;
      sworn_tiers: T<SwornTierRow>;
      faqs: T<FaqRow>;
      contact_topics: T<ContactTopicRow>;
      contact_submissions: T<ContactSubmissionRow>;
    };
    Views: Record<never, never>;
    Functions: {
      is_admin: { Args: Record<never, never>; Returns: boolean };
      is_owner: { Args: Record<never, never>; Returns: boolean };
    };
    Enums: {
      admin_role: AdminRole;
      match_status: MatchStatus;
      news_category: NewsCategory;
      drop_status: DropStatus;
      saga_kind: SagaKind;
      stream_platform: StreamPlatform;
      submission_status: SubmissionStatus;
    };
    CompositeTypes: Record<never, never>;
  };
};

/** Table names, for typed generic helpers. */
export type TableName = keyof Database["public"]["Tables"];
