/* ─────────────────────────────────────────────────────────────────
   Promote an existing auth user to admin.

     node --env-file=.env.local scripts/grant-admin.mjs <email> [role]
     npm run admin:grant -- you@knightsofnorth.gg owner

   Create the login first in Supabase → Authentication → Users (that is
   where the password gets set, which is not something a script should
   be doing for you). This then finds that user by email and writes the
   `admins` row, so nobody has to copy a UUID by hand and discover the
   typo three screens later.

   Idempotent: run it again to change someone's role.
   ───────────────────────────────────────────────────────────────── */

import { createClient } from "@supabase/supabase-js";

const [, , emailArg, roleArg = "owner"] = process.argv;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function die(message) {
  console.error(`\n  ✗ ${message}\n`);
  process.exit(1);
}

if (!emailArg) {
  die(
    "Usage: npm run admin:grant -- <email> [owner|editor]\n" +
      "         e.g. npm run admin:grant -- you@knightsofnorth.gg owner",
  );
}
if (!url || !serviceKey) {
  die(
    "Missing Supabase credentials.\n" +
      "    Expected NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
  );
}
if (!["owner", "editor"].includes(roleArg)) {
  die(`Role must be "owner" or "editor" — got "${roleArg}".`);
}

const email = emailArg.trim().toLowerCase();
const supabase = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

/* The admin API has no get-user-by-email, so page through the list.
   A staff roster will never be big enough for this to matter. */
async function findUserByEmail(target) {
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) die(`Could not list auth users: ${error.message}`);
    if (!data.users.length) return null;

    const match = data.users.find((u) => u.email?.toLowerCase() === target);
    if (match) return match;
    if (data.users.length < 200) return null;
  }
  return null;
}

const user = await findUserByEmail(email);

if (!user) {
  die(
    `No auth user with the email ${email}.\n\n` +
      "    Create the login first:\n" +
      "      Supabase → Authentication → Users → Add user\n" +
      "      Set a password and tick 'Auto Confirm User', then run this again.",
  );
}

const { error } = await supabase
  .from("admins")
  .upsert(
    {
      id: user.id,
      email: user.email,
      full_name: user.user_metadata?.full_name ?? null,
      role: roleArg,
    },
    { onConflict: "id" },
  );

if (error) die(`Could not write the admins row: ${error.message}`);

const { count } = await supabase.from("admins").select("*", { count: "exact", head: true });

console.log(`\n  ✓ ${email} is now an admin (${roleArg})`);
console.log(`    ${count} admin${count === 1 ? "" : "s"} total\n`);
console.log("    Sign in at http://localhost:3000/admin\n");
