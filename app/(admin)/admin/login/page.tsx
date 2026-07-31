import type { Metadata } from "next";
import { Suspense } from "react";
import { Aurora } from "@/components/fx/Aurora";
import { Crest } from "@/components/brand/Crest";
import { LoginForm } from "./LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden px-5 py-20">
      <Aurora />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <Crest className="h-14 w-auto" animated uid="login" />
          <h1 className="display mt-6 text-3xl">
            <span className="text-frost-grad">The </span>
            <span className="text-ember-grad">Keep</span>
          </h1>
          <p className="mt-2 font-mono text-[0.625rem] uppercase tracking-[0.2em] text-lilac/70">
            Staff access only
          </p>
        </div>

        {isSupabaseConfigured ? (
          <Suspense
            fallback={<div className="glass glass-edge h-80 animate-pulse rounded-2xl" />}
          >
            <LoginForm />
          </Suspense>
        ) : (
          <div className="glass glass-edge brackets grain relative overflow-hidden rounded-2xl p-7">
            <p className="label-micro text-ember">Not configured</p>
            <h2 className="display mt-3 text-xl text-frost">Supabase isn&apos;t connected</h2>
            <p className="mt-3 text-sm leading-relaxed text-lilac/75">
              The public site is running on its bundled fallback content, which is why it looks
              fine. The admin needs a real database.
            </p>
            <p className="mt-4 rounded-lg bg-orchid/10 px-4 py-3 font-mono text-[0.625rem] uppercase leading-relaxed tracking-[0.12em] text-lilac/75">
              Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY and
              SUPABASE_SERVICE_ROLE_KEY in .env.local — see the setup runbook in the README.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
