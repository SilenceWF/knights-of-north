/* ─────────────────────────────────────────────────────────────────
   Country codes.

   Country used to be a hardcoded union of five Nordic codes with a
   lookup table of flag emoji. That was fine while the data lived in a
   TypeScript file, and wrong the moment an admin can type a value:
   signing a German would have rendered `undefined` where the flag goes.

   Both functions derive their answer from the ISO-3166 alpha-2 code
   itself, so any valid code works and an invalid one degrades to
   showing the code rather than breaking the layout.
   ───────────────────────────────────────────────────────────────── */

const REGIONAL_INDICATOR_A = 0x1f1e6;
const LETTER_A = "A".charCodeAt(0);

/** "NO" → 🇳🇴. Returns null for anything that isn't two letters. */
export function flagEmoji(code: string | null | undefined): string | null {
  if (!code) return null;
  const upper = code.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(upper)) return null;

  return String.fromCodePoint(
    ...[...upper].map((ch) => REGIONAL_INDICATOR_A + (ch.charCodeAt(0) - LETTER_A)),
  );
}

let displayNames: Intl.DisplayNames | null | undefined;

/** "NO" → "Norway". Falls back to the raw code. */
export function countryName(code: string | null | undefined): string {
  if (!code) return "";
  const upper = code.trim().toUpperCase();

  if (displayNames === undefined) {
    try {
      displayNames = new Intl.DisplayNames(["en"], { type: "region" });
    } catch {
      displayNames = null; // very old runtime; the code itself will do
    }
  }

  if (!displayNames || !/^[A-Z]{2}$/.test(upper)) return upper;
  try {
    return displayNames.of(upper) ?? upper;
  } catch {
    return upper;
  }
}
