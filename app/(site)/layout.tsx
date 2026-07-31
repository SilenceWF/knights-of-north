import type { Metadata, Viewport } from "next";
import { Archivo_Black, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "../globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { WarRoomBar } from "@/components/layout/WarRoomBar";
import { EasterEgg } from "@/components/fx/EasterEgg";
import { getStreams, getFixtures, getDivisions, getOrg } from "@/lib/content";

/* Type system: a black grotesque for display, a geometric sans for
   body, a mono for anything technical. Three weights of personality,
   one voice. */
const archivoBlack = Archivo_Black({
  weight: "400", // Archivo Black ships a single weight that renders as 900
  subsets: ["latin"],
  variable: "--font-archivo-black",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

/* Async so the org name/description track whatever is in the database.
   A static `metadata` export can't await, hence generateMetadata. */
export async function generateMetadata(): Promise<Metadata> {
  const org = await getOrg();

  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://knightsofnorth.gg"),
    title: {
      default: `${org.name} — Nordic esports organisation`,
      template: `%s · ${org.name}`,
    },
    description:
      "Knights of North is a Nordic esports organisation competing in Counter-Strike 2, Valorant, League of Legends and Rocket League. Hold the line. Hold the north.",
    keywords: [
      "esports",
      org.name,
      "Nordic esports",
      "Counter-Strike 2",
      "Valorant",
      "League of Legends",
      "Rocket League",
    ],
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: org.name,
      title: `${org.name} — Nordic esports organisation`,
      description: `${org.motto} ${org.latin}.`,
    },
    twitter: {
      card: "summary_large_image",
      title: org.name,
      description: `Nordic esports. ${org.motto}`,
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#06040c",
  colorScheme: "dark",
};

/* The chrome needs live data (the header's live count, the war-room
   bar's next fixture), so the layout fetches once and passes it down.
   Both consumers are client components; fetching here keeps the queries
   on the server and out of the bundle. */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [streams, fixtures, divisions] = await Promise.all([
    getStreams(),
    getFixtures(),
    getDivisions(),
  ]);

  const nextMatch = fixtures.next;
  const divisionShort = divisions.find((d) => d.id === nextMatch?.divisionId)?.gameShort;

  return (
    <html
      lang="en"
      className={`${archivoBlack.variable} ${spaceGrotesk.variable} ${jetbrains.variable}`}
    >
      <body className="antialiased">
        {/* Reveal-on-scroll starts hidden and is un-hidden by an
            IntersectionObserver. With scripting off nothing would ever
            un-hide it, so this override pre-reveals everything.

            Done with <noscript> rather than a class the script strips,
            because mutating a server-rendered class before hydration is
            exactly what React flags as a mismatch. */}
        <noscript>
          <style>{`[data-reveal]{opacity:1 !important;translate:0 0 !important}`}</style>
        </noscript>
        <SiteHeader liveCount={streams.live.length} />
        <main id="main">{children}</main>
        <SiteFooter />
        <WarRoomBar
          nextMatch={nextMatch}
          divisionShort={divisionShort}
          liveCount={streams.live.length}
          liveViewerTotal={streams.liveViewerTotal}
        />
        <EasterEgg />
      </body>
    </html>
  );
}
