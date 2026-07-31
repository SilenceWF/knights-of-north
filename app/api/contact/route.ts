import { NextResponse } from "next/server";
import { getContactTopics } from "@/lib/content";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

/* ─────────────────────────────────────────────────────────────────
   POST /api/contact

   Submissions are persisted to Supabase and surfaced in the admin
   inbox. Email is still NOT sent — no provider is configured — but
   nothing is lost any more: the message is stored and an admin sees it.
   To add delivery, drop your provider call where marked below.

   Validation runs here rather than only in the browser, because
   client-side checks are a UX affordance and not a security boundary.
   ───────────────────────────────────────────────────────────────── */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const LIMITS = {
  name: { min: 2, max: 80 },
  org: { max: 120 },
  email: { max: 160 },
  message: { min: 10, max: 2000 },
};

/* In-memory, per-instance rate limit. Fine for a single node; swap for
   Redis or Vercel KV before you rely on it across instances. */
const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);

  // Opportunistic cleanup so the map can't grow without bound.
  if (hits.size > 5000) {
    for (const [k, v] of hits) {
      if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
    }
  }
  return recent.length > MAX_PER_WINDOW;
}

type Errors = Record<string, string>;

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "unknown";

  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many messages. Give it a minute and try again." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Malformed request." }, { status: 400 });
  }

  const data = (body ?? {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const name = str(data.name);
  const email = str(data.email);
  const organisation = str(data.organisation);
  const topic = str(data.topic);
  const message = str(data.message);
  const honeypot = str(data.website); // real users never fill this

  const errors: Errors = {};

  if (name.length < LIMITS.name.min || name.length > LIMITS.name.max) {
    errors.name = `Give us a name between ${LIMITS.name.min} and ${LIMITS.name.max} characters.`;
  }
  if (!EMAIL_RE.test(email) || email.length > LIMITS.email.max) {
    errors.email = "That email address does not look right.";
  }
  if (organisation.length > LIMITS.org.max) {
    errors.organisation = "Organisation name is too long.";
  }
  const topics = await getContactTopics();
  if (!topics.some((t) => t.id === topic)) {
    errors.topic = "Pick a topic so this reaches the right desk.";
  }
  if (message.length < LIMITS.message.min || message.length > LIMITS.message.max) {
    errors.message = `Messages run between ${LIMITS.message.min} and ${LIMITS.message.max} characters.`;
  }

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  // Silently accept-and-drop bot submissions so they don't retry.
  if (honeypot) {
    return NextResponse.json({ ok: true, routedTo: "discarded" });
  }

  const destination = topics.find((t) => t.id === topic);

  /* Written with the service role. `contact_submissions` has no
     anonymous policy at all, so an unauthenticated browser cannot insert
     into it directly — this route is the only way in, and it has already
     validated and rate-limited the payload. */
  const supabase = createSupabaseAdminClient();

  if (supabase) {
    const { error } = await supabase.from("contact_submissions").insert({
      name,
      email,
      organisation: organisation || null,
      topic,
      message,
      routed_to: destination?.to ?? null,
      ip: ip === "unknown" ? null : ip,
      user_agent: request.headers.get("user-agent")?.slice(0, 400) ?? null,
    });

    if (error) {
      // Don't lose the message just because the insert failed.
      console.error("[contact] could not store submission:", error);
      return NextResponse.json(
        { ok: false, error: "We couldn't file that message. Please email us directly." },
        { status: 502 },
      );
    }
  } else {
    console.log("[contact] Supabase not configured — submission not stored", {
      topic,
      to: destination?.to,
      from: email,
    });
  }

  /* ── Where a real provider call goes ──────────────────────────────
     await resend.emails.send({
       from: "site@knightsofnorth.gg",
       to: destination.to,
       replyTo: email,
       subject: `[${topic}] ${name}`,
       text: message,
     });
     ──────────────────────────────────────────────────────────────── */

  return NextResponse.json({
    ok: true,
    routedTo: destination?.to,
    responseTime: destination?.responseTime,
  });
}
