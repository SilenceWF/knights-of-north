"use client";

/* ─────────────────────────────────────────────────────────────────
   CONTACT FORM
   Topic-routed: choosing a topic tells you which desk it lands on and
   how long they take, before you type anything. Removes the "did this
   go anywhere?" feeling most org contact forms leave you with.

   Errors render inline and are announced. Server errors are trusted
   over client ones, since the server is the real validator.
   ───────────────────────────────────────────────────────────────── */

import { useEffect, useId, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Button, Arrow } from "@/components/ui/Button";
import type { ContactTopic } from "@/lib/content";

type Status = "idle" | "sending" | "sent" | "error";
type Errors = Partial<Record<"name" | "email" | "organisation" | "topic" | "message", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX_MESSAGE = 2000;

export function ContactForm({ topics }: { topics: ContactTopic[] }) {
  const searchParams = useSearchParams();
  const uid = useId();

  const [topic, setTopic] = useState<string>(topics[0]?.id ?? "");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot

  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [routedTo, setRoutedTo] = useState<string | null>(null);

  // Deep links from the CTAs: /contact?topic=partnership
  useEffect(() => {
    const t = searchParams.get("topic");
    if (t && topics.some((x) => x.id === t)) setTopic(t);
  }, [searchParams, topics]);

  const active = topics.find((t) => t.id === topic) ?? topics[0];

  const validate = (): Errors => {
    const e: Errors = {};
    if (name.trim().length < 2) e.name = "We need a name to reply to.";
    if (!EMAIL_RE.test(email.trim())) e.email = "That email address does not look right.";
    if (message.trim().length < 10) e.message = "A little more detail, please — ten characters minimum.";
    if (message.length > MAX_MESSAGE) e.message = `Keep it under ${MAX_MESSAGE} characters.`;
    return e;
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setServerError(null);

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, organisation, topic, message, website }),
      });
      const payload = await res.json();

      if (!res.ok) {
        if (payload?.errors) setErrors(payload.errors as Errors);
        setServerError(payload?.error ?? "Something went wrong at our end. Try again shortly.");
        setStatus("error");
        return;
      }

      setRoutedTo(payload?.routedTo ?? active.to);
      setStatus("sent");
    } catch {
      setServerError("Could not reach the server. Check your connection and try again.");
      setStatus("error");
    }
  };

  /* ── Success state ────────────────────────────────────────────── */
  if (status === "sent") {
    return (
      <div
        className="glass glass-edge brackets grain relative overflow-hidden rounded-2xl p-8 sm:p-10"
        role="status"
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(70%_100%_at_50%_0%,rgba(53,224,138,0.14)_0%,transparent_62%)]"
        />
        <div className="relative">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-win/18">
            <svg viewBox="0 0 16 16" className="h-5 w-5 text-win" fill="none" aria-hidden>
              <path
                d="M2.5 8.5l3.5 3.5 7.5-8"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="square"
              />
            </svg>
          </span>

          <h3 className="display mt-6 text-2xl text-frost">Message received</h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-lilac/75">
            Routed to <span className="font-mono text-frost">{routedTo}</span>. That desk replies
            within {active.responseTime}. If it is urgent and you have not heard back, chase us on
            the socials — we would rather be chased than miss it.
          </p>

          <p className="mt-6 rounded-lg bg-orchid/10 px-4 py-3 font-mono text-[0.625rem] uppercase leading-relaxed tracking-[0.12em] text-lilac/75">
            Demo build — the submission was validated and logged server-side, not emailed. No mail
            provider is configured yet.
          </p>

          <Button
            variant="glass"
            className="mt-7"
            onClick={() => {
              setStatus("idle");
              setName("");
              setEmail("");
              setOrganisation("");
              setMessage("");
              setErrors({});
            }}
          >
            Send another
          </Button>
        </div>
      </div>
    );
  }

  /* ── Form ─────────────────────────────────────────────────────── */
  const fieldClass = (hasError?: string) =>
    `glass glass-edge w-full rounded-xl px-4 py-3.5 text-sm text-frost placeholder:text-lilac/70 transition-shadow duration-300 focus:outline-none focus-visible:ring-1 ${
      hasError ? "ring-1 ring-live focus-visible:ring-live" : "focus-visible:ring-ember"
    }`;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6">
      {/* ── Topic router ───────────────────────────────────────── */}
      <fieldset>
        <legend className="label-micro mb-3.5 text-ember">What is this about?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {topics.map((t) => {
            const selected = t.id === topic;
            return (
              <label
                key={t.id}
                className={`group relative cursor-pointer overflow-hidden rounded-xl p-4 transition-all duration-300 [transition-timing-function:var(--ease-out-expo)] ${
                  selected
                    ? "glass glass-edge glow-ember"
                    : "glass glass-edge opacity-70 hover:opacity-100"
                }`}
              >
                <input
                  type="radio"
                  name="topic"
                  value={t.id}
                  checked={selected}
                  onChange={() => setTopic(t.id)}
                  className="peer sr-only"
                />
                <span className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      selected ? "border-ember bg-ember" : "border-orchid/40"
                    }`}
                  >
                    {selected && <span className="h-1.5 w-1.5 rounded-full bg-void" />}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`block text-sm font-semibold ${
                        selected ? "text-frost" : "text-lilac/80"
                      }`}
                    >
                      {t.label}
                    </span>
                    <span className="mt-1 block text-xs leading-snug text-lilac/75">{t.blurb}</span>
                  </span>
                </span>
              </label>
            );
          })}
        </div>

        {/* Routing feedback */}
        <p
          aria-live="polite"
          className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[0.625rem] uppercase tracking-[0.12em] text-lilac/75"
        >
          <span>Goes to</span>
          <span className="text-ember">{active.to}</span>
          <span className="text-orchid/40">·</span>
          <span>Replies within {active.responseTime}</span>
        </p>
      </fieldset>

      {/* ── Identity ───────────────────────────────────────────── */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className="label-micro mb-2 block text-lilac/75">
            Name *
          </label>
          <input
            id={`${uid}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            placeholder="Freya Nordmark"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? `${uid}-name-err` : undefined}
            className={fieldClass(errors.name)}
          />
          {errors.name && (
            <p id={`${uid}-name-err`} className="mt-1.5 font-mono text-[0.625rem] text-live">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label htmlFor={`${uid}-email`} className="label-micro mb-2 block text-lilac/75">
            Email *
          </label>
          <input
            id={`${uid}-email`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            placeholder="you@domain.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? `${uid}-email-err` : undefined}
            className={fieldClass(errors.email)}
          />
          {errors.email && (
            <p id={`${uid}-email-err`} className="mt-1.5 font-mono text-[0.625rem] text-live">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-org`} className="label-micro mb-2 block text-lilac/75">
          Organisation <span className="text-lilac/70">(optional)</span>
        </label>
        <input
          id={`${uid}-org`}
          value={organisation}
          onChange={(e) => setOrganisation(e.target.value)}
          autoComplete="organization"
          placeholder="Brand, team or agency"
          className={fieldClass(errors.organisation)}
        />
      </div>

      {/* ── Message ────────────────────────────────────────────── */}
      <div>
        <div className="mb-2 flex items-baseline justify-between">
          <label htmlFor={`${uid}-message`} className="label-micro text-lilac/75">
            Message *
          </label>
          <span
            className={`font-mono text-[0.625rem] tabular-nums ${
              message.length > MAX_MESSAGE ? "text-live" : "text-lilac/70"
            }`}
          >
            {message.length}/{MAX_MESSAGE}
          </span>
        </div>
        <textarea
          id={`${uid}-message`}
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            topic === "partnership"
              ? "Lead with your audience overlap thesis — that is the part that decides whether we book a call."
              : "Tell us what you need."
          }
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? `${uid}-message-err` : undefined}
          className={`${fieldClass(errors.message)} resize-y leading-relaxed`}
        />
        {errors.message && (
          <p id={`${uid}-message-err`} className="mt-1.5 font-mono text-[0.625rem] text-live">
            {errors.message}
          </p>
        )}
      </div>

      {/* Honeypot — hidden from people, irresistible to bots */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={`${uid}-website`}>Website</label>
        <input
          id={`${uid}-website`}
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {serverError && (
        <p role="alert" className="rounded-lg bg-live/12 px-4 py-3 text-sm text-live">
          {serverError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send message"}
          {status !== "sending" && <Arrow />}
        </Button>
        <p className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-lilac/70">
          Demo form — validated and logged, not emailed
        </p>
      </div>
    </form>
  );
}
