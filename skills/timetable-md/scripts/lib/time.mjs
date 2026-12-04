// Clock times. The file always holds 24-hour "HH:MM" text; the clock option
// decides how the page shows it. Hours 24 to 29 mean "after midnight, same service day".

const HM = /^(\d{1,2}):([0-5]\d)$/;
const pad = (n) => String(n).padStart(2, '0');

/** Minutes since the start of the service day, or null when the text is not a time. */
export function parseTime(text) {
  const m = HM.exec(String(text ?? '').trim());
  if (!m || Number(m[1]) > 29) return null;
  return Number(m[1]) * 60 + Number(m[2]);
}

/** "HH:MM-HH:MM" or "HH:MM" to { start, end } in minutes. end is null for a bare start. */
export function parseSpan(text) {
  const parts = String(text ?? '').split(/\s*[-–—]\s*/);
  if (parts.length > 2) return null;
  const start = parseTime(parts[0]);
  const end = parts.length === 2 ? parseTime(parts[1]) : null;
  if (start === null || (parts.length === 2 && end === null)) return null;
  return { start, end };
}

/** Text for a time. 24h gives "07:05". 12h gives "7:05" and marks PM so the page can set it bold. */
export function formatTime(minutes, clock = '24h') {
  const day = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(day / 60);
  const m = day % 60;
  if (clock === '24h') return { text: `${pad(h)}:${pad(m)}`, pm: false };
  return { text: `${h % 12 || 12}:${pad(m)}`, pm: h >= 12 };
}
