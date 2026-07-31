import type { Metadata } from "next";
import { Archivo_Black, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "../globals.css";

const archivoBlack = Archivo_Black({
  weight: "400",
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

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · KON Admin" },
  robots: { index: false, follow: false },
};

/* ─────────────────────────────────────────────────────────────────
   Admin ROOT layout — the document shell, and nothing else.

   It shares the design tokens with the public site and none of its
   chrome: no header, no war-room bar, no aurora. An editing surface
   has different priorities to a marketing page.

   It deliberately knows NOTHING about who is signed in.

   This layout wraps both the login screen and the panel, and Next does
   not re-render a layout when you navigate between two routes that
   share it. Resolving the admin profile here meant it ran once on
   /admin/login — resolving to null, correctly — and then kept that null
   after sign-in, so the panel rendered without its navigation.

   The auth-aware shell lives one level down in admin/(panel)/layout,
   which the login screen is not inside. Entering the panel therefore
   always mounts it fresh.
   ───────────────────────────────────────────────────────────────── */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${archivoBlack.variable} ${spaceGrotesk.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-screen bg-void antialiased">{children}</body>
    </html>
  );
}
