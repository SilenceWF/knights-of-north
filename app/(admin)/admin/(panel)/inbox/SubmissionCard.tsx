"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setSubmissionStatus, deleteSubmission } from "@/app/(admin)/admin/actions";
import type { ContactSubmissionRow } from "@/lib/supabase/types";

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

export function SubmissionCard({ submission }: { submission: ContactSubmissionRow }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(submission.status === "new");
  const [error, setError] = useState<string | null>(null);

  const act = (fn: () => Promise<{ ok: boolean; error?: string }>) => {
    setError(null);
    startTransition(async () => {
      const result = await fn();
      if (!result.ok) setError(result.error ?? "That didn't work.");
      else router.refresh();
    });
  };

  const isNew = submission.status === "new";

  return (
    <li
      className={`glass glass-edge relative overflow-hidden rounded-xl ${
        isNew ? "border-l-2 border-l-ember" : ""
      }`}
    >
      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {isNew && (
                <span className="rounded bg-ember px-2 py-0.5 font-mono text-[0.5rem] font-bold uppercase tracking-[0.14em] text-void">
                  New
                </span>
              )}
              <span className="rounded bg-orchid/15 px-2 py-0.5 font-mono text-[0.5rem] font-bold uppercase tracking-[0.14em] text-lilac">
                {submission.topic}
              </span>
              <span className="font-mono text-[0.625rem] text-lilac/70">
                {dateFmt.format(new Date(submission.created_at))} UTC
              </span>
            </div>

            <p className="display mt-2.5 text-base text-frost">
              {submission.name}
              {submission.organisation ? (
                <span className="text-lilac/70"> · {submission.organisation}</span>
              ) : null}
            </p>

            <a
              href={`mailto:${submission.email}?subject=Re: your message to Knights of North`}
              className="font-mono text-xs text-lilac/75 transition-colors hover:text-ember"
            >
              {submission.email}
            </a>
          </div>

          <button
            onClick={() => setOpen((v) => !v)}
            className="shrink-0 font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] text-lilac/75 hover:text-frost"
          >
            {open ? "Collapse" : "Read"}
          </button>
        </div>

        {open && (
          <div className="mt-4 border-t border-orchid/12 pt-4">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-lilac/80">
              {submission.message}
            </p>

            {submission.routed_to && (
              <p className="mt-3 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-lilac/70">
                Routed to {submission.routed_to}
              </p>
            )}

            {error && <p className="mt-3 text-xs text-live">{error}</p>}

            <div className="mt-4 flex flex-wrap gap-2">
              {submission.status !== "read" && (
                <button
                  disabled={pending}
                  onClick={() => act(() => setSubmissionStatus(submission.id, "read"))}
                  className="rounded-lg bg-orchid/15 px-3 py-2 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-frost hover:bg-orchid/25 disabled:opacity-50"
                >
                  Mark read
                </button>
              )}
              {submission.status !== "archived" && (
                <button
                  disabled={pending}
                  onClick={() => act(() => setSubmissionStatus(submission.id, "archived"))}
                  className="rounded-lg bg-orchid/15 px-3 py-2 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-frost hover:bg-orchid/25 disabled:opacity-50"
                >
                  Archive
                </button>
              )}
              <button
                disabled={pending}
                onClick={() => act(() => deleteSubmission(submission.id))}
                className="rounded-lg px-3 py-2 font-mono text-[0.5625rem] font-bold uppercase tracking-[0.14em] text-live/80 hover:text-live disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </div>
    </li>
  );
}
