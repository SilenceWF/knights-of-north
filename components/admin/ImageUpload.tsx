"use client";

import { useRef, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { storageUrl, STORAGE_BUCKET } from "@/lib/supabase/env";

/* ─────────────────────────────────────────────────────────────────
   Storage uploader.

   Uploads straight from the browser to Supabase Storage — the file
   never passes through a server action, which keeps it clear of the
   body-size limit on serverless functions.

   The write is authorised by the same `is_admin()` check the content
   tables use (see the storage migration), so a signed-out visitor
   calling this API directly is refused by the bucket policy.

   The form field stores the storage PATH, not a URL. Paths survive a
   project migration or a custom domain; absolute URLs don't.
   ───────────────────────────────────────────────────────────────── */

const MAX_BYTES = 8 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/svg+xml";

export function ImageUpload({
  name,
  label,
  defaultValue,
  help,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  help?: string;
}) {
  const [path, setPath] = useState(defaultValue ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const preview = storageUrl(path);

  const upload = async (file: File) => {
    setError(null);

    if (file.size > MAX_BYTES) {
      setError(`That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is 8 MB.`);
      return;
    }

    setBusy(true);
    try {
      const supabase = createSupabaseBrowserClient();

      const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
      // Random prefix: two editors uploading "jersey.png" must not collide,
      // and a guessable path would let anyone enumerate unreleased assets.
      const key = `${name}/${crypto.randomUUID()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(key, file, { cacheControl: "31536000", upsert: false });

      if (uploadError) {
        setError(
          uploadError.message.includes("row-level security")
            ? "Upload refused — your account doesn't have write access to storage."
            : uploadError.message,
        );
        return;
      }

      setPath(key);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <label className="label-micro mb-2 block text-lilac/75">{label}</label>

      {/* The value the form actually submits. */}
      <input type="hidden" name={name} value={path} />

      <div className="glass glass-edge flex flex-wrap items-center gap-4 rounded-xl p-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-crypt">
          {preview ? (
            // Storage host isn't in next.config images.remotePatterns by
            // default, and this is an admin-only thumbnail — a plain img
            // avoids the optimiser round trip entirely.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-mono text-[0.5rem] uppercase tracking-widest text-lilac/70">
              None
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="rounded-lg bg-orchid/15 px-3 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] text-frost transition-colors hover:bg-orchid/25 disabled:opacity-50"
            >
              {busy ? "Uploading…" : preview ? "Replace" : "Upload"}
            </button>

            {path && (
              <button
                type="button"
                onClick={() => setPath("")}
                className="rounded-lg px-3 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] text-lilac/75 transition-colors hover:text-live"
              >
                Remove
              </button>
            )}
          </div>

          {path && (
            <p className="mt-2 truncate font-mono text-[0.625rem] text-lilac/70">{path}</p>
          )}
          {help && !path && <p className="mt-2 text-xs text-lilac/70">{help}</p>}
          {error && <p className="mt-2 text-xs text-live">{error}</p>}
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void upload(file);
          e.target.value = "";
        }}
      />
    </div>
  );
}
