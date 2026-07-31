"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button, Arrow } from "@/components/ui/Button";

/* ─────────────────────────────────────────────────────────────────
   Sign-in.

   Deliberately vague on failure: "those details didn't work" rather
   than "no such user" or "wrong password". Distinguishing the two
   turns the form into an account-enumeration oracle.
   ───────────────────────────────────────────────────────────────── */

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "forbidden"
      ? "That account isn't an admin on this site."
      : null,
  );

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError("Those details didn't work. Check them and try again.");
        setPending(false);
        return;
      }

      /* refresh() before push() so the server re-renders with the new
         session cookie; without it the admin layout can still see the
         signed-out state and bounce you straight back here. */
      const next = searchParams.get("next");
      router.refresh();
      router.push(next && next.startsWith("/admin") ? next : "/admin");
    } catch {
      setError("Could not reach the authentication server.");
      setPending(false);
    }
  };

  const field =
    "glass glass-edge w-full rounded-xl px-4 py-3.5 text-sm text-frost placeholder:text-lilac/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-ember";

  return (
    <form
      onSubmit={onSubmit}
      className="glass glass-edge grain relative overflow-hidden rounded-2xl p-7"
    >
      <div className="flex flex-col gap-4">
        <div>
          <label htmlFor="email" className="label-micro mb-2 block text-lilac/75">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@knightsofnorth.gg"
            className={field}
          />
        </div>

        <div>
          <label htmlFor="password" className="label-micro mb-2 block text-lilac/75">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
            className={field}
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-live/12 px-4 py-3 text-sm text-live">
            {error}
          </p>
        )}

        <Button type="submit" size="lg" disabled={pending} className="mt-2 w-full">
          {pending ? "Signing in…" : "Sign in"}
          {!pending && <Arrow />}
        </Button>
      </div>
    </form>
  );
}
