import { Hero } from "@/components/sections/Hero";
import { getDivisions } from "@/lib/content";
import { Partners } from "@/components/sections/Partners";
import { Teams } from "@/components/sections/Teams";
import { Fixtures } from "@/components/sections/Fixtures";
import { Live } from "@/components/sections/Live";
import { News } from "@/components/sections/News";
import { Drops } from "@/components/sections/Drops";
import { Saga } from "@/components/sections/Saga";
import { Sworn } from "@/components/sections/Sworn";
import { FinalCTA } from "@/components/sections/FinalCTA";

/* Section order is a narrative, not a menu:
   claim → credibility → the people → the calendar → the broadcast →
   the story we're telling → the merch → the history → the fanbase →
   the ask. */

/* Revalidate hourly. Admin mutations call revalidatePath("/") so edits
   appear immediately; this is just the backstop. */
export const revalidate = 3600;

export default async function HomePage() {
  const divisions = await getDivisions();

  return (
    <>
      <Hero />
      <Partners />
      <Teams divisions={divisions} />
      <Fixtures />
      <Live />
      <News />
      <Drops />
      <Saga />
      <Sworn />
      <FinalCTA />
    </>
  );
}
