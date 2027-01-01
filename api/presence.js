/**
 * POST /api/presence, a Vercel Function: "I am here", answered with how many
 * people are on the website now.
 *
 * Every open page sends the random number its browser made up (see
 * src/features/presence/useLiveVisitors.ts) about once a minute. The numbers
 * sit in one Redis sorted set, scored by when they were last heard from. A
 * number not heard from for WINDOW_SECONDS is dropped, and the size of the set
 * is the count. No name, account, IP address or page is stored.
 *
 * It needs a Redis database with a REST address, such as Upstash Redis from the
 * Vercel Marketplace, which sets the variables read below. Without one, or when
 * it does not answer, `active` is null and the website shows no counter. It
 * never makes a number up.
 */
const WINDOW_SECONDS = 90;
/** Each environment counts its own visitors: a preview can share the live site's database. */
const key = () => `presence:web:${process.env.VERCEL_ENV || "development"}`;
const TIMEOUT_MS = 2500;
/** A flood of made-up ids stops growing the set here. */
const MAX_IDS = 50000;

/** One round trip, so two visitors arriving together cannot miscount. The clock is Redis's own. */
export const COUNT_SCRIPT = `
local now = tonumber(redis.call('TIME')[1])
redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - tonumber(ARGV[2]))
if redis.call('ZSCORE', KEYS[1], ARGV[1]) or redis.call('ZCARD', KEYS[1]) < tonumber(ARGV[3]) then
  redis.call('ZADD', KEYS[1], now, ARGV[1])
end
redis.call('EXPIRE', KEYS[1], tonumber(ARGV[2]) * 2)
return redis.call('ZCARD', KEYS[1])
`;

const ID = /^[0-9a-f]{32}$/;
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|facebookexternalhit|curl|wget|python/i;

function answer(active, status = 200) {
  return new Response(JSON.stringify({ active }), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

/** Browsers send Origin on every POST, so a request from another site, or from no browser, is not counted. */
function fromThisSite(request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  try {
    return Boolean(host) && new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function visitorId(request) {
  try {
    const text = await request.text();
    const id = text.length <= 200 ? JSON.parse(text)?.id : null;
    return typeof id === "string" && ID.test(id) ? id : null;
  } catch {
    return null;
  }
}

export async function POST(request) {
  if (!fromThisSite(request)) return answer(null, 403);
  const id = await visitorId(request);
  if (!id) return answer(null, 400);

  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || BOT.test(request.headers.get("user-agent") || "bot")) return answer(null);

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["EVAL", COUNT_SCRIPT, "1", key(), id, String(WINDOW_SECONDS), String(MAX_IDS)]),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const { result } = await response.json();
    return answer(response.ok && Number.isInteger(result) && result > 0 ? result : null);
  } catch {
    return answer(null);
  }
}
