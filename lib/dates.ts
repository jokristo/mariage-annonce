// Conversion entre un instant ISO et la valeur d'un <input type="datetime-local"> dans un fuseau donné.

function tzOffsetMs(date: Date, tz: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(date);
  const g = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return asUtc - date.getTime();
}

export function isoToLocalInput(iso: string | null, tz: string) {
  if (!iso) return "";
  const d = new Date(iso);
  const local = new Date(d.getTime() + tzOffsetMs(d, tz));
  return local.toISOString().slice(0, 16);
}

export function localInputToIso(value: string, tz: string) {
  if (!value) return null;
  const [date, time] = value.split("T");
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = (time || "00:00").split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const off = tzOffsetMs(new Date(guess), tz);
  return new Date(guess - off).toISOString();
}

export const TIMEZONES = [
  "Europe/Paris", "Europe/Brussels", "Europe/Geneva", "Europe/London", "Europe/Madrid", "Europe/Lisbon",
  "Europe/Rome", "Indian/Reunion", "America/Martinique", "America/Guadeloupe", "America/Montreal", "America/New_York",
];
