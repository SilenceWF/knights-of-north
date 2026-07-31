# Knights of North

Landing page, about page and contact page for the Knights of North esports organisation.

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage)

```bash
npm install
npm run dev
```

Then open http://localhost:3000

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:link` | Link the repo to your Supabase project (once) |
| `npm run db:push` | Apply migrations to the linked project |
| `npm run db:types` | Regenerate DB types from the live schema |
| `npm run seed:generate` | Rebuild the seed migration from `lib/data/*` |
| `npm run admin:grant -- <email> [role]` | Promote an auth user to admin |

**It runs with no configuration.** With no Supabase env vars the site serves bundled static content, so a fresh clone works immediately — see the runbook below to connect the database and admin.

---

## Supabase setup runbook

The site runs **without** Supabase — it falls back to the bundled static content, which is why `npm run dev` works on a fresh clone with no secrets. You need these steps for the database and the admin panel.

### 1. Create the project

[database.new](https://database.new) → new project. Pick a **specific** region close to your audience (Stockholm or Frankfurt for a Nordic org) — it's the one thing you can't change later. Save the database password; you need it once, in step 2.

### 2. Link and push the schema

```bash
npx supabase login
npm run db:link      # pick your project, then the database password
npm run db:push      # applies all three migrations
```

That creates 18 tables with RLS and explicit API grants, the storage bucket, and seeds every row currently on the site — so the database comes up looking exactly like what you already have, not empty.

### 3. Environment

⚠ **This is the step that catches people.** `db:link` and `db:push` authenticate with your CLI token, **not** with `.env.local`. The database can be fully migrated while the app still has no idea the project exists — the site keeps serving its static fallback and `/admin` bounces you to the login screen.

```bash
cp .env.example .env.local
npx supabase projects api-keys --project-ref $(cat supabase/.temp/project-ref) --reveal
```

Paste the `anon` and `service_role` values in, set the URL to `https://<project-ref>.supabase.co`, then **restart the dev server** — Next only reads env at boot.

`SUPABASE_SERVICE_ROLE_KEY` bypasses row level security. Server-side only, never `NEXT_PUBLIC_`, never committed.

### 4. Make yourself an admin

A login and an admin grant are separate things on purpose: removing the grant revokes access without destroying the account.

1. **Supabase → Authentication → Users → Add user.** Your email, a password, tick *Auto Confirm User*. (Passwords are yours to set — no script here does that for you.)
2. Then:

```bash
npm run admin:grant -- you@knightsofnorth.gg owner
```

It finds the user by email and writes the `admins` row, so there's no UUID to copy. Re-run any time to change a role. `owner` manages content plus the admin list; `editor` manages content only.

### 5. Sign in

→ [localhost:3000/admin](http://localhost:3000/admin)

### Deploying to Vercel

Import the repo, then add the same four variables under **Settings → Environment Variables**. `SUPABASE_SERVICE_ROLE_KEY` must **not** be marked public. Set `NEXT_PUBLIC_SITE_URL` to your real domain so OG tags resolve.

### Changing the schema later

Never edit an applied migration — write a new one:

```bash
npx supabase migration new add_something
# edit the generated file, then
npm run db:push
```

`npm run db:types` regenerates TypeScript types from the live schema into `lib/supabase/types.generated.ts` (a separate file, so it can't clobber the hand-written one).

---

## The admin panel

`/admin`, gated three ways: middleware redirects anonymous visitors, every page and server action re-checks against the `admins` table, and RLS enforces it again in the database. A bug in any one layer is not enough to leak write access.

Nineteen tables would have meant nineteen near-identical list pages and forms, with the nineteenth drifting from the first within a month. Instead every table declares its shape once in [lib/admin/resources.ts](lib/admin/resources.ts) — fields, types, validation, list columns — and generic routes render from it. **Adding a field is one line in that file. Adding a table is one block.**

Field types include text, textarea, number, boolean, date, datetime, colour picker, select, relation-backed select, string lists, key/value repeaters (for a player's stat lines) and drag-free image upload.

**Roles.** `owner` manages content plus the admin list. `editor` manages content only — the Admins resource is hidden from them in the UI *and* refused by `assertOwner()` in the action *and* blocked by RLS. You cannot delete your own admin row; locking yourself out needs a trip to the SQL editor.

**Images** upload straight from the browser to Supabase Storage, so they never hit the serverless body-size limit. The form stores the storage *path*, not a URL — paths survive a project migration or a domain change. Upload a player portrait and the monogram plate is replaced automatically; upload a product shot and the generated plate steps aside.

**Inbox.** Contact submissions are stored and shown at `/admin/inbox` with read/archive/delete. Email still isn't sent — no provider is wired — but nothing is lost any more, and there is a marked three-line spot in the route handler where Resend or Postmark goes.

**Editing anything on the site revalidates the public pages** immediately; the hourly ISR window is only the backstop.

---

## ⚠ Content is placeholder until you replace it

Players, staff, fixtures, results, articles, products, prices, partners and follower counts are **invented for design review**. Nothing here is a real record.

Opponent organisations are deliberately fictional (Vantage EU, Iron Sable, Nova Rift, Hallow Nine, Team Kestrel, Meridian, Cobalt Union, Ashen Court, Static Halo) so that no made-up result is ever attributed to a real team. Keep it that way until you have real fixtures.

**Once Supabase is connected, edit all of it at `/admin`** — the four files below stop being the source of truth and become the offline fallback.

| File | Contains |
| --- | --- |
| `lib/data/org.ts` | Org identity, motto, saga timeline, values, leadership, The Keep, partners, Sworn tiers, headline stats |
| `lib/data/teams.ts` | Four divisions, 19 players, coaching staff, creator collective |
| `lib/data/schedule.ts` | Fixtures, results, livestream channels |
| `lib/data/content.ts` | News articles, merch drops, contact routing, FAQs |

These are also what [scripts/generate-seed.mjs](scripts/generate-seed.mjs) reads to produce the seed migration. If you change them before your first `db:push`, re-run `npm run seed:generate`. After that, edit in the admin instead — the seed migration is a starting point, not a sync.

**Fixture dates are absolute ISO-8601 UTC**, currently seeded for early August 2026. The war-room bar counts down to the earliest fixture still marked `upcoming`, so refresh them in the admin as they pass.

Nothing sends email or takes payment. The contact form, newsletter and membership CTAs all say so in the UI.

---

## Design system

Defined once in `app/globals.css` as Tailwind v4 `@theme` tokens and custom `@utility` classes.

**Purple spectrum, ember accent.** Nine violets from `--color-void` (`#06040c`) up to `--color-frost` (`#ece5ff`), with `--color-ember` (`#ff5f0f`) as the strike colour. Ember is rationed — roughly one primary action per viewport — so it keeps its force. Everything else is glass or ghost.

**Type.** Archivo Black for display, Space Grotesk for body, JetBrains Mono for anything technical. Loaded via `next/font` so there is no layout shift and no external font request at runtime.

**Utilities worth knowing:**

- `glass` / `glass-edge` / `glass-panel` — the glass look: translucent layered tint, a *gradient* hairline border via a padding-box/border-box mask, and an inner top highlight. A flat 1px border is the thing that makes most glass UI look cheap. **Contains no `backdrop-filter`** — see the performance budget below.
- `glass-blur` — adds the real frosting. Costs a compositing layer and a re-blur whenever anything behind it moves. Currently on exactly three elements. Read the budget before adding a fourth.
- `display` — the display face. Deliberately does **not** set `text-wrap`; see the comment in the file for why (it would break every `truncate` on the site).
- `label-micro` — the wide-tracked mono microlabel used for every section eyebrow and stat caption.
- `brackets` — heraldic corner brackets, used on feature panels instead of ordinary borders.
- `grain` — SVG film grain. Kills the flat-gradient tell that makes synthetic-looking glassmorphism.
- `sweep` — a light bar that rakes across a card on hover, like a visor reflection.
- `text-ember-grad` / `text-frost-grad` / `text-hollow` — headline fills.
- `rail` — the page gutter. One source of truth for horizontal rhythm.

---

## ⚠ Performance budget

The first version of this page ran at **4fps on a Mac mini** — 240ms frames, and the whole machine felt it. It now holds a locked 60fps through the hero with zero frames over 33ms during continuous scroll. Five rules keep it there. Breaking any one brings the lag straight back.

**1. `backdrop-filter` is rationed.** It was in the base `glass` utility, which put **77 live blur layers** on the landing page. Each one is a compositing layer that re-samples and re-blurs its backdrop — and when anything behind it animates, that happens *every frame*. It is now a separate `glass-blur` utility on **three** elements: the header bar, the war-room bar and the mobile sheet. Over a near-black page the blur is barely perceptible on a card anyway, because there is little detail behind it to blur — so cards do not get it.

**2. The header's blur is affordable only because of rule 3 and the canvas cap.** It is the one blurred element that genuinely sits over continuously repainting content, and it re-blurs on every aurora frame. Measured at a locked 60fps with zero frames over 33ms — but that is downstream of the canvas being capped to 720px at 30fps and of there being three blur layers rather than seventy-seven. **Re-measure it if you change the aurora's resolution or frame rate, or add more blur layers.** It is also only applied in the scrolled state, so it is inert over the top of the hero.

**3. One blur pass per frame in the canvas.** `ctx.filter` applies *per drawing operation*. Setting it around ~600 per-column `fillRect`s meant ~600 blur passes per frame. Curtains are now drawn unfiltered to an offscreen canvas and composited once, blurred.

**4. No allocation in the draw loop.** One gradient per curtain, built at resize time in local space, then translated into position per column with the shimmer riding on `globalAlpha`. Was ~600 `createLinearGradient` calls per frame.

**5. `transition-[specific-props]`, never `transition-all`** on anything that gains a filter, shadow or background — `all` will happily animate the blur itself.

Also: the canvas backing store is capped at 720px wide regardless of viewport (it is a soft blurred background; it gains nothing from 2400px), the loop runs at 30fps with time-based motion, only every eighth star animates (a transform animation promotes its element to a layer for as long as it runs — ninety of them meant ninety permanent layers), `will-change` is set on pointer-enter and released on leave rather than left on permanently, and the pointer-glow listener caches its rect instead of calling `getBoundingClientRect()` on every mouse move.

If you add something and the page feels heavy, measure these first:

```js
// backdrop-filter layer count — should be ~3 (header, war-room bar, mobile sheet)
[...document.querySelectorAll('*')].filter(e => {
  const v = getComputedStyle(e).backdropFilter; return v && v !== 'none';
}).length

// permanently animating elements — should be ~25
[...document.querySelectorAll('*')].filter(e =>
  getComputedStyle(e).animationName !== 'none').length
```

Measure in a production build (`npm run build && npm start`). Dev mode double-renders under StrictMode and adds HMR overhead, so the numbers are not representative.

---

## The four signature systems

### Aurora — `components/fx/Aurora.tsx`

A live northern-lights field, not a background image: three sinusoidal "curtains" drawn as vertical gradient strips with additive blending, over slow-drifting violet blobs, with a pointer-tracked glow.

It stands down aggressively — it should never be burning frames you can't see:

- pauses when scrolled out of view (`IntersectionObserver`)
- pauses when the tab is backgrounded
- pauses when a full-screen overlay covers it (the mobile sheet fires `kon:overlay`)
- draws one static frame under `prefers-reduced-motion`
- falls back to a CSS gradient if canvas 2D is unavailable

See the performance budget above before changing the draw loop.

### War-room bar — `components/layout/WarRoomBar.tsx`

A broadcast-style lower third pinned to the bottom: next fixture, live countdown, live-channel state, watch action. Slides in after the hero so it never competes with the first impression, and is dismissible for the session (`sessionStorage`).

### Roster cards — `components/sections/Teams.tsx`

Tabbed by division. Cards tilt toward the pointer, rake a scanline on hover, and flip to a stat face on click. Front and back are real 3D faces with `backface-visibility: hidden`; the hidden face gets `pointer-events-none` so you can never tab into it.

### Drops — `components/sections/Drops.tsx`

Merch as a hype release: a countdown banner for the next window, then cards with real status semantics — `live` / `queued` / `soldout` / `vault`. Sold-out items stay visible and get stamped, because visible scarcity sells the next drop.

Plus the saga timeline (`Saga.tsx`), The Sworn membership tiers (`Sworn.tsx`), and a partners marquee (`Partners.tsx`).

### Easter egg

Type `north` anywhere on the site. The aurora surges, a rune banner drops, and there is a recruiting pitch in the console. Ignores keystrokes while a form field is focused.

---

## Accessibility

Not an afterthought pass — checked and fixed:

- **Contrast.** Every label opacity was measured against both the page background and the glass tint. `text-lilac/70` is the floor because it is the lowest step clearing 4.5:1 on both; anything below that failed AA at 11px and was raised.
- **Reduced motion.** `prefers-reduced-motion` freezes the aurora to one frame, stops the marquee, disables tilt, pre-reveals all scroll animations and skips the stat count-up.
- **No-JS.** Scroll reveals start hidden, so a `<noscript>` block in `app/layout.tsx` pre-reveals everything. It is done that way rather than with a class stripped by inline script, because mutating a server-rendered class before hydration is exactly what React flags as a mismatch.
- Single `h1` per page, no heading-level jumps, all decorative SVG `aria-hidden`, every form field labelled, `fieldset`/`legend` on the topic router, FAQ on native `<details>` so it works with no JS at all.
- Skip-to-content link, visible on-brand focus rings, keyboard-operable card flips, `aria-live` on the routing feedback and the form result.

---

## Contact form

`components/sections/ContactForm.tsx` → `POST /api/contact` (`app/api/contact/route.ts`).

Topic-routed: choosing a topic tells you which desk it lands on and how long that desk takes, *before* you type anything. Deep-linkable — `/contact?topic=partnership` preselects it, which is what the CTAs across the site use.

The route validates server-side (client validation is a UX affordance, not a security boundary), rate-limits per IP, and has a honeypot field that is silently accepted so bots don't retry.

**It does not send email.** There is a marked spot in the route handler where a provider call goes — Resend, Postmark, SES and SendGrid all fit in those three lines. Until then a valid submission is validated, logged server-side and acknowledged.

The in-memory rate limiter is per-instance. Swap it for Redis or Vercel KV before relying on it across instances.

---

## Structure

```
app/
  globals.css           the entire design system
  icon.svg              favicon (the crest)
  (site)/               public root layout + pages
    layout.tsx          fonts, metadata, chrome
    page.tsx            landing — section order is a narrative, not a menu
    about/  contact/
  (admin)/              SEPARATE root layout — document shell only
    layout.tsx          fonts + <html>/<body>. Knows nothing about auth.
    admin/
      login/            sign-in — deliberately OUTSIDE the panel shell
      actions.ts        server actions (create, update, delete, sign out)
      (panel)/
        layout.tsx      auth-aware shell: requireAdmin + sidebar nav
        page.tsx        dashboard
        inbox/          contact submissions
        [resource]/     generic list / new / edit, driven by the registry
  api/contact/route.ts
components/
  admin/                AdminNav, ResourceForm, ImageUpload, KeyValueField
  brand/Crest.tsx       crest + wordmark lockup, pure SVG
  fx/                   Aurora, Reveal, Magnetic, Countdown, StatCounter, EasterEgg
  layout/               SiteHeader, SiteFooter, WarRoomBar
  sections/             Hero, Teams, Fixtures, Live, News, Drops, Saga, Sworn,
                        Partners, FinalCTA, ContactForm
  ui/                   Button, Section
lib/
  admin/                resource registry, relation loader, typed-client escape hatch
  auth/guards.ts        requireAdmin / requireOwner / assertAdmin / assertOwner
  content/index.ts      async accessors — Supabase, falling back to static
  data/                 static seed content (fallback + seed source)
  supabase/             clients (browser / server / admin / middleware), types, env
  country.ts            ISO code → flag emoji + display name
  format.ts             UTC-pinned date formatting
supabase/migrations/    schema, seed, storage — version-controlled SQL
scripts/generate-seed.mjs
middleware.ts           session refresh + /admin gate
```

**Two root layouts, via route groups.** `(site)` and `(admin)` each render their own `<html>`/`<body>`. The admin shares the design tokens and nothing else — no header, no war-room bar, no aurora canvas — because an editing surface has different priorities to a marketing page. There is deliberately no `app/layout.tsx`; adding one back would break both.

**The login screen sits outside `(panel)` on purpose.** Next does not re-render a layout shared by two routes when you navigate between them. When the admin profile was fetched in the layout that wrapped *both* login and the panel, it resolved to `null` on the login screen — correctly — and then kept that `null` after sign-in, so the panel rendered with no navigation. Auth-aware chrome therefore lives in `(panel)/layout.tsx`, which login is not inside, so entering the panel always mounts it fresh. Don't move login back in.

### Two implementation notes for whoever picks this up

**Dates are formatted in a fixed zone.** `lib/format.ts` pins `Intl` to `en-GB`/UTC. A floating timezone renders differently on the server than in the browser, which is a hydration mismatch waiting to happen. Live countdowns are mount-gated for the same reason — the server cannot know what time it is on the visitor's machine.

**The crest is pure SVG** with namespaced gradient IDs (the `uid` prop), so multiple crests on one page don't collide. It scales from favicon to hero with no raster asset. Pass `mono` for single-colour contexts and `animated` for the sheen sweep.

---

## Deploy

Everything except `/api/contact` prerenders as static. First-load JS is ~116 kB for the landing page.

Vercel: import the repo, no configuration needed. Anywhere else: `npm run build && npm start`, or `output: "export"` in `next.config.ts` for a fully static host — but you lose the contact API route, so point the form at a form service instead.

Before launch: replace the placeholder content, add real player photos, set a real `metadataBase`, add an OG image (`app/opengraph-image.tsx`), and wire the mail provider.
