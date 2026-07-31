"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Crest } from "@/components/brand/Crest";
import { resources, resourceGroups } from "@/lib/admin/resources";
import { signOut } from "@/app/(admin)/admin/actions";
import type { AdminRow } from "@/lib/supabase/types";

export function AdminNav({ admin }: { admin: AdminRow }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const visible = resources.filter((r) => !r.ownerOnly || admin.role === "owner");

  const link = (href: string, label: string, extra?: React.ReactNode) => {
    const active = pathname === href || pathname.startsWith(href + "/");
    return (
      <Link
        key={href}
        href={href}
        onClick={() => setOpen(false)}
        className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
          active ? "bg-ember/15 text-ember" : "text-lilac/75 hover:bg-orchid/10 hover:text-frost"
        }`}
      >
        <span className="truncate">{label}</span>
        {extra}
      </Link>
    );
  };

  return (
    <>
      {/* Mobile bar */}
      <div className="flex items-center justify-between border-b border-orchid/12 px-5 py-3 lg:hidden">
        <Link href="/admin" className="flex items-center gap-2.5">
          <Crest className="h-7 w-auto" uid="adm-m" />
          <span className="display text-sm text-frost">KON Admin</span>
        </Link>
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          className="glass glass-edge rounded-lg px-3 py-2 font-mono text-[0.625rem] uppercase tracking-[0.16em] text-frost"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      <nav
        className={`w-full shrink-0 border-orchid/12 bg-abyss/60 lg:sticky lg:top-0 lg:block lg:h-screen lg:w-64 lg:overflow-y-auto lg:border-r ${
          open ? "block border-b" : "hidden"
        }`}
        aria-label="Admin"
      >
        <div className="hidden items-center gap-2.5 px-5 py-6 lg:flex">
          <Crest className="h-8 w-auto" uid="adm" />
          <div>
            <p className="display text-sm leading-none text-frost">KON Admin</p>
            <p className="mt-1 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-ember">
              {admin.role}
            </p>
          </div>
        </div>

        <div className="space-y-6 px-3 pb-6 pt-3 lg:pt-0">
          <div className="space-y-0.5">
            {link("/admin", "Dashboard")}
            {link("/admin/inbox", "Inbox")}
          </div>

          {resourceGroups.map((group) => {
            const items = visible.filter((r) => r.group === group);
            if (!items.length) return null;
            return (
              <div key={group}>
                <p className="label-micro px-3 pb-2 text-lilac/70">{group}</p>
                <div className="space-y-0.5">
                  {items.map((r) => link(`/admin/${r.key}`, r.plural))}
                </div>
              </div>
            );
          })}

          <div className="border-t border-orchid/12 pt-4">
            <p className="truncate px-3 pb-2 font-mono text-[0.625rem] text-lilac/70">
              {admin.email}
            </p>
            <Link
              href="/"
              className="block rounded-lg px-3 py-2 text-sm text-lilac/75 transition-colors hover:bg-orchid/10 hover:text-frost"
            >
              View site ↗
            </Link>
            <form action={signOut}>
              <button
                type="submit"
                className="w-full rounded-lg px-3 py-2 text-left text-sm text-lilac/75 transition-colors hover:bg-live/12 hover:text-live"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>
    </>
  );
}
