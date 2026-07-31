import type { TableName } from "@/lib/supabase/types";

/* ─────────────────────────────────────────────────────────────────
   RESOURCE REGISTRY

   Nineteen tables would mean nineteen list pages, nineteen forms and
   nineteen sets of server actions written by copy-paste — and the
   nineteenth would drift from the first within a month.

   Instead each table declares its shape here once, and generic
   list/create/edit routes render from it. Adding a field is a line in
   this file; adding a table is a block.
   ───────────────────────────────────────────────────────────────── */

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "boolean"
  | "date"
  | "datetime"
  | "select"
  | "color"
  | "image"
  | "string-list" // ["a", "b"]
  | "kv-list"; // [{ label, value }] or [{ label, href }]

export type Field = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  /** Populate options from another table at render time. */
  optionsFrom?: { table: TableName; value: string; label: string };
  /** Second key name for kv-list rows. Defaults to "value". */
  kvValueKey?: string;
  /** Full width in the two-column form grid. */
  wide?: boolean;
  defaultValue?: string | number | boolean;
};

export type Resource = {
  /** URL segment. */
  key: string;
  table: TableName;
  label: string;
  plural: string;
  /** Grouping in the sidebar. */
  group: "Roster" | "Schedule" | "Content" | "Site" | "System";
  /** Columns shown in the list view. */
  listColumns: { name: string; label: string }[];
  /** Column used as the row title. */
  titleField: string;
  /** Default ordering. */
  orderBy: { column: string; ascending?: boolean };
  fields: Field[];
  /** Owner-only resource. */
  ownerOnly?: boolean;
  /** Singleton (one row, id = 1) — edit only, no list or delete. */
  singleton?: boolean;
  /** Text-PK tables need the id typed by hand rather than generated. */
  manualId?: boolean;
  description?: string;
};

const sortOrder: Field = {
  name: "sort_order",
  label: "Sort order",
  type: "number",
  help: "Lower numbers appear first.",
  defaultValue: 0,
};

const isActive: Field = {
  name: "is_active",
  label: "Visible on the site",
  type: "boolean",
  defaultValue: true,
};

const divisionField: Field = {
  name: "division_id",
  label: "Division",
  type: "select",
  required: true,
  optionsFrom: { table: "divisions", value: "id", label: "game" },
};

const countryField: Field = {
  name: "country",
  label: "Country",
  type: "text",
  required: true,
  placeholder: "NO",
  help: "Two-letter ISO code. The flag and country name are derived from it.",
};

export const resources: Resource[] = [
  /* ── Roster ─────────────────────────────────────────────────── */
  {
    key: "divisions",
    table: "divisions",
    label: "Division",
    plural: "Divisions",
    group: "Roster",
    manualId: true,
    titleField: "game",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "game", label: "Game" },
      { name: "game_short", label: "Short" },
      { name: "standing", label: "Standing" },
      { name: "is_active", label: "Live" },
    ],
    fields: [
      {
        name: "id",
        label: "Slug",
        type: "text",
        required: true,
        help: "Lowercase identifier, e.g. cs2. Used in URLs and by players — changing it later breaks links.",
      },
      { name: "game", label: "Game", type: "text", required: true },
      { name: "game_short", label: "Short name", type: "text", required: true, placeholder: "CS2" },
      { name: "league", label: "League", type: "text", required: true, wide: true },
      { name: "standing", label: "Standing", type: "text", required: true, placeholder: "#14 Europe" },
      { name: "established", label: "Founded", type: "text", required: true, placeholder: "2019" },
      {
        name: "accent",
        label: "Accent colour",
        type: "color",
        required: true,
        help: "Tints this division's cards and tab.",
      },
      sortOrder,
      isActive,
    ],
  },
  {
    key: "players",
    table: "players",
    label: "Player",
    plural: "Players",
    group: "Roster",
    titleField: "handle",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "handle", label: "Handle" },
      { name: "real_name", label: "Name" },
      { name: "division_id", label: "Division" },
      { name: "role", label: "Role" },
      { name: "is_active", label: "Live" },
    ],
    fields: [
      { name: "handle", label: "Handle", type: "text", required: true },
      { name: "real_name", label: "Real name", type: "text", required: true },
      {
        name: "slug",
        label: "Slug",
        type: "text",
        required: true,
        help: "Unique, lowercase. Used as the React key.",
      },
      divisionField,
      { name: "role", label: "Role", type: "text", required: true, placeholder: "AWP" },
      countryField,
      { name: "joined", label: "Joined", type: "text", required: true, placeholder: "2021" },
      { name: "photo_path", label: "Portrait", type: "image", wide: true },
      {
        name: "signature_label",
        label: "Signature label",
        type: "text",
        placeholder: "Signature agent",
      },
      { name: "signature_value", label: "Signature value", type: "text", placeholder: "Jett" },
      {
        name: "stats",
        label: "Stat lines",
        type: "kv-list",
        wide: true,
        help: "Shown on the back of the card when it flips.",
      },
      {
        name: "socials",
        label: "Socials",
        type: "kv-list",
        kvValueKey: "href",
        wide: true,
        help: "Label plus link.",
      },
      sortOrder,
      isActive,
    ],
  },
  {
    key: "staff",
    table: "staff",
    label: "Staff member",
    plural: "Coaching staff",
    group: "Roster",
    titleField: "handle",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "handle", label: "Handle" },
      { name: "real_name", label: "Name" },
      { name: "division_id", label: "Division" },
      { name: "role", label: "Role" },
    ],
    fields: [
      { name: "handle", label: "Handle", type: "text", required: true },
      { name: "real_name", label: "Real name", type: "text", required: true },
      divisionField,
      { name: "role", label: "Role", type: "text", required: true, placeholder: "Head coach" },
      countryField,
      sortOrder,
    ],
  },
  {
    key: "creators",
    table: "creators",
    label: "Creator",
    plural: "Creator collective",
    group: "Roster",
    titleField: "handle",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "handle", label: "Handle" },
      { name: "real_name", label: "Name" },
      { name: "platform", label: "Platform" },
      { name: "followers", label: "Following" },
      { name: "is_active", label: "Live" },
    ],
    fields: [
      { name: "handle", label: "Handle", type: "text", required: true },
      { name: "real_name", label: "Real name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      { name: "niche", label: "Niche", type: "text", required: true, placeholder: "Variety · FPS" },
      countryField,
      { name: "followers", label: "Following", type: "text", required: true, placeholder: "412K" },
      {
        name: "platform",
        label: "Platform",
        type: "select",
        required: true,
        options: [
          { value: "Twitch", label: "Twitch" },
          { value: "YouTube", label: "YouTube" },
          { value: "TikTok", label: "TikTok" },
        ],
      },
      { name: "url", label: "Channel URL", type: "text", wide: true },
      { name: "photo_path", label: "Portrait", type: "image", wide: true },
      sortOrder,
      isActive,
    ],
  },

  /* ── Schedule ───────────────────────────────────────────────── */
  {
    key: "matches",
    table: "matches",
    label: "Fixture",
    plural: "Fixtures & results",
    group: "Schedule",
    titleField: "opponent",
    orderBy: { column: "starts_at", ascending: false },
    listColumns: [
      { name: "opponent", label: "Opponent" },
      { name: "division_id", label: "Division" },
      { name: "starts_at", label: "Starts" },
      { name: "status", label: "Status" },
    ],
    description:
      "The war-room bar counts down to the earliest fixture still marked upcoming. A fixture marked as a result must have both scores filled in.",
    fields: [
      { name: "opponent", label: "Opponent", type: "text", required: true },
      { name: "opponent_short", label: "Short code", type: "text", placeholder: "VAN" },
      divisionField,
      { name: "tournament", label: "Tournament", type: "text", required: true },
      { name: "stage", label: "Stage", type: "text", required: true, placeholder: "Upper Semifinal" },
      { name: "starts_at", label: "Starts at (UTC)", type: "datetime", required: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "upcoming", label: "Upcoming" },
          { value: "live", label: "Live now" },
          { value: "result", label: "Finished (result)" },
        ],
      },
      { name: "best_of", label: "Best of", type: "number", defaultValue: 3 },
      { name: "score_kon", label: "KON score", type: "number", help: "Required once finished." },
      { name: "score_opp", label: "Opponent score", type: "number" },
      { name: "stream_url", label: "Stream URL", type: "text", wide: true },
    ],
  },
  {
    key: "streams",
    table: "streams",
    label: "Stream",
    plural: "Livestreams",
    group: "Schedule",
    titleField: "title",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "streamer", label: "Streamer" },
      { name: "title", label: "Title" },
      { name: "platform", label: "Platform" },
      { name: "is_live", label: "Live" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "streamer", label: "Streamer", type: "text", required: true },
      { name: "channel", label: "Channel", type: "text", required: true },
      { name: "game", label: "Game", type: "text", required: true },
      {
        name: "platform",
        label: "Platform",
        type: "select",
        required: true,
        options: [
          { value: "Twitch", label: "Twitch" },
          { value: "YouTube", label: "YouTube" },
        ],
      },
      { name: "url", label: "URL", type: "text", required: true, wide: true },
      { name: "is_live", label: "Live right now", type: "boolean" },
      { name: "viewers", label: "Viewers", type: "number", help: "Only used while live." },
      { name: "started_ago", label: "Elapsed", type: "text", placeholder: "1h 12m" },
      {
        name: "schedule_label",
        label: "Scheduled for",
        type: "text",
        placeholder: "Tomorrow · 19:00 CET",
        help: "Shown instead of viewer count when not live.",
      },
      { name: "accent", label: "Accent colour", type: "color" },
      sortOrder,
      isActive,
    ],
  },

  /* ── Content ────────────────────────────────────────────────── */
  {
    key: "articles",
    table: "articles",
    label: "Article",
    plural: "News",
    group: "Content",
    titleField: "title",
    orderBy: { column: "published_at", ascending: false },
    listColumns: [
      { name: "title", label: "Title" },
      { name: "category", label: "Category" },
      { name: "published_at", label: "Published" },
      { name: "is_published", label: "Live" },
    ],
    description:
      "Exactly one article can be featured — the database enforces it, so promoting a new one means un-featuring the old one first.",
    fields: [
      { name: "title", label: "Title", type: "text", required: true, wide: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      {
        name: "category",
        label: "Category",
        type: "select",
        required: true,
        options: [
          { value: "Roster", label: "Roster" },
          { value: "Results", label: "Results" },
          { value: "Org", label: "Org" },
          { value: "Merch", label: "Merch" },
          { value: "Awards", label: "Awards" },
        ],
      },
      { name: "excerpt", label: "Excerpt", type: "textarea", required: true, wide: true },
      { name: "body", label: "Body", type: "textarea", wide: true, help: "Markdown." },
      { name: "cover_path", label: "Cover image", type: "image", wide: true },
      { name: "published_at", label: "Published on", type: "date", required: true },
      { name: "read_minutes", label: "Read time (min)", type: "number", defaultValue: 3 },
      { name: "is_featured", label: "Featured (only one)", type: "boolean" },
      { name: "is_published", label: "Published", type: "boolean", defaultValue: true },
    ],
  },
  {
    key: "drops",
    table: "drops",
    label: "Drop",
    plural: "Merch drops",
    group: "Content",
    titleField: "name",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "name", label: "Product" },
      { name: "collection", label: "Collection" },
      { name: "price", label: "Price" },
      { name: "status", label: "Status" },
    ],
    fields: [
      { name: "name", label: "Product name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      { name: "collection", label: "Collection", type: "text", required: true },
      { name: "price", label: "Price", type: "text", required: true, placeholder: "€89" },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "live", label: "Available now" },
          { value: "queued", label: "Dropping soon" },
          { value: "soldout", label: "Sold out" },
          { value: "vault", label: "Vaulted" },
        ],
      },
      {
        name: "drops_at",
        label: "Drop opens (UTC)",
        type: "datetime",
        help: "Drives the countdown. Only used while status is Dropping soon.",
      },
      { name: "units", label: "Units", type: "text", placeholder: "200 made" },
      { name: "note", label: "Description", type: "textarea", wide: true },
      { name: "image_path", label: "Product shot", type: "image", wide: true },
      { name: "swatch_from", label: "Plate colour (base)", type: "color" },
      { name: "swatch_to", label: "Plate colour (highlight)", type: "color" },
      sortOrder,
      isActive,
    ],
  },
  {
    key: "saga",
    table: "saga_entries",
    label: "Saga entry",
    plural: "The saga",
    group: "Content",
    titleField: "title",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "year", label: "Year" },
      { name: "title", label: "Title" },
      { name: "kind", label: "Kind" },
    ],
    fields: [
      { name: "year", label: "Year", type: "text", required: true },
      { name: "title", label: "Title", type: "text", required: true },
      {
        name: "kind",
        label: "Kind",
        type: "select",
        required: true,
        options: [
          { value: "founding", label: "Founding" },
          { value: "trophy", label: "Silverware" },
          { value: "expansion", label: "Expansion" },
          { value: "milestone", label: "Milestone" },
        ],
        help: "Silverware entries get the ember star on the timeline.",
      },
      { name: "body", label: "Body", type: "textarea", required: true, wide: true },
      sortOrder,
    ],
  },
  {
    key: "partners",
    table: "partners",
    label: "Partner",
    plural: "Partners",
    group: "Content",
    titleField: "name",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "name", label: "Name" },
      { name: "is_active", label: "Live" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "url", label: "Website", type: "text", wide: true },
      { name: "logo_path", label: "Logo", type: "image", wide: true },
      sortOrder,
      isActive,
    ],
  },

  /* ── Site copy ──────────────────────────────────────────────── */
  {
    key: "settings",
    table: "org_settings",
    label: "Org settings",
    plural: "Org settings",
    group: "Site",
    singleton: true,
    titleField: "name",
    orderBy: { column: "id" },
    listColumns: [],
    fields: [
      { name: "name", label: "Org name", type: "text", required: true },
      { name: "short_name", label: "Short name", type: "text", required: true },
      { name: "motto", label: "Motto", type: "text", required: true, wide: true },
      { name: "latin", label: "Latin motto", type: "text", required: true },
      { name: "latin_translation", label: "Translation", type: "text", required: true },
      { name: "founded", label: "Founded", type: "number", required: true },
      { name: "hq", label: "Headquarters", type: "text", required: true },
      { name: "facility", label: "Facility", type: "text", required: true },
      { name: "email", label: "General email", type: "text", required: true },
      { name: "press_email", label: "Press email", type: "text", required: true },
      { name: "partner_email", label: "Partnerships email", type: "text", required: true },
      { name: "tryout_email", label: "Tryouts email", type: "text", required: true },
      {
        name: "socials",
        label: "Social links",
        type: "kv-list",
        kvValueKey: "href",
        wide: true,
      },
      { name: "keep_features", label: "The Keep — features", type: "string-list", wide: true },
    ],
  },
  {
    key: "values",
    table: "org_values",
    label: "Value",
    plural: "Values",
    group: "Site",
    titleField: "title",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "numeral", label: "No." },
      { name: "title", label: "Title" },
    ],
    fields: [
      { name: "numeral", label: "Numeral", type: "text", required: true, placeholder: "01" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "body", label: "Body", type: "textarea", required: true, wide: true },
      sortOrder,
    ],
  },
  {
    key: "leadership",
    table: "leadership",
    label: "Leader",
    plural: "Leadership",
    group: "Site",
    titleField: "name",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "name", label: "Name" },
      { name: "role", label: "Role" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role", type: "text", required: true },
      { name: "initial", label: "Monogram", type: "text", required: true, placeholder: "S" },
      { name: "bio", label: "Bio", type: "textarea", required: true, wide: true },
      { name: "photo_path", label: "Portrait", type: "image", wide: true },
      sortOrder,
    ],
  },
  {
    key: "tiers",
    table: "sworn_tiers",
    label: "Membership tier",
    plural: "The Sworn tiers",
    group: "Site",
    titleField: "name",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "name", label: "Tier" },
      { name: "price", label: "Price" },
      { name: "is_featured", label: "Featured" },
    ],
    fields: [
      { name: "name", label: "Tier name", type: "text", required: true },
      { name: "price", label: "Price", type: "text", required: true, placeholder: "€6" },
      { name: "cadence", label: "Cadence", type: "text", placeholder: "/month" },
      { name: "perks", label: "Perks", type: "string-list", wide: true },
      { name: "is_featured", label: "Highlight this tier", type: "boolean" },
      sortOrder,
    ],
  },
  {
    key: "faqs",
    table: "faqs",
    label: "FAQ",
    plural: "FAQs",
    group: "Site",
    titleField: "question",
    orderBy: { column: "sort_order" },
    listColumns: [{ name: "question", label: "Question" }],
    fields: [
      { name: "question", label: "Question", type: "text", required: true, wide: true },
      { name: "answer", label: "Answer", type: "textarea", required: true, wide: true },
      sortOrder,
    ],
  },
  {
    key: "topics",
    table: "contact_topics",
    label: "Contact topic",
    plural: "Contact topics",
    group: "Site",
    manualId: true,
    titleField: "label",
    orderBy: { column: "sort_order" },
    listColumns: [
      { name: "label", label: "Topic" },
      { name: "to_email", label: "Routes to" },
      { name: "response_time", label: "Turnaround" },
    ],
    fields: [
      {
        name: "id",
        label: "Slug",
        type: "text",
        required: true,
        help: "Used in deep links, e.g. /contact?topic=partnership.",
      },
      { name: "label", label: "Label", type: "text", required: true },
      { name: "blurb", label: "Blurb", type: "textarea", required: true, wide: true },
      { name: "to_email", label: "Routes to", type: "text", required: true },
      {
        name: "response_time",
        label: "Stated turnaround",
        type: "text",
        required: true,
        placeholder: "2 business days",
      },
      sortOrder,
      isActive,
    ],
  },

  /* ── System ─────────────────────────────────────────────────── */
  {
    key: "admins",
    table: "admins",
    label: "Admin",
    plural: "Admins",
    group: "System",
    ownerOnly: true,
    manualId: true,
    titleField: "email",
    orderBy: { column: "created_at" },
    listColumns: [
      { name: "email", label: "Email" },
      { name: "full_name", label: "Name" },
      { name: "role", label: "Role" },
    ],
    description:
      "A row here IS the access grant. Create the auth user in Supabase → Authentication → Users first, then paste their UID below. Deleting a row revokes admin access without deleting the login.",
    fields: [
      {
        name: "id",
        label: "Auth user UID",
        type: "text",
        required: true,
        wide: true,
        help: "From Supabase → Authentication → Users.",
      },
      { name: "email", label: "Email", type: "text", required: true },
      { name: "full_name", label: "Full name", type: "text" },
      {
        name: "role",
        label: "Role",
        type: "select",
        required: true,
        options: [
          { value: "editor", label: "Editor — content only" },
          { value: "owner", label: "Owner — content plus admin management" },
        ],
      },
    ],
  },
];

export const resourceByKey = (key: string) => resources.find((r) => r.key === key);

export const resourceGroups = ["Roster", "Schedule", "Content", "Site", "System"] as const;
