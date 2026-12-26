// Entrance QR codes. The code changes every 30 seconds, so a screenshot shared
// with a friend stops working quickly.
// NOTE: this checksum is used in DEMO MODE only. In backend mode the server signs
// codes with a secret key (see entry_code() in supabase/migrations). This checksum
// is NOT secure; it only shows how the flow works.

const WINDOW_MS = 30_000;

function checksum(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function makeEntryCode(memberId: string, now = Date.now()) {
  const bucket = Math.floor(now / WINDOW_MS);
  const body = `GYM:${memberId}:${bucket}`;
  return `${body}:${checksum(body)}`;
}

export function secondsUntilRefresh(now = Date.now()) {
  return Math.ceil((WINDOW_MS - (now % WINDOW_MS)) / 1000);
}

/** Returns the memberId if the code is genuine and fresh, otherwise null. */
export function readEntryCode(code: string, now = Date.now()): string | null {
  const parts = code.split(':');
  if (parts.length !== 4 || parts[0] !== 'GYM') return null;
  const [, memberId, bucketStr, sum] = parts;
  if (checksum(`GYM:${memberId}:${bucketStr}`) !== sum) return null;
  const age = Math.floor(now / WINDOW_MS) - Number(bucketStr);
  if (age < 0 || age > 1) return null; // allow the previous window for slow scans
  return memberId;
}
