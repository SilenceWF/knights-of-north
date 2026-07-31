/* Date formatting pinned to UTC and en-GB.

   This matters: `Intl` with a floating timezone produces different
   output on the server than in the browser, which is a hydration
   mismatch waiting to happen. Fixing the zone makes SSR and client
   agree, and broadcast times are quoted in a fixed zone anyway. */

const dayFmt = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

const timeFmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

const longFmt = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function matchDay(iso: string) {
  return dayFmt.format(new Date(iso));
}

export function matchTime(iso: string) {
  return `${timeFmt.format(new Date(iso))} UTC`;
}

export function articleDate(iso: string) {
  return longFmt.format(new Date(iso));
}

export function compactNumber(n: number) {
  return new Intl.NumberFormat("en-GB", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}
