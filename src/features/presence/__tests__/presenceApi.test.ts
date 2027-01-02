/** @jest-environment node */
import { COUNT_SCRIPT, POST } from "../../../../api/presence";

const ID = "0123456789abcdef0123456789abcdef";
const BROWSER = "Mozilla/5.0 (Linux; Android 14) Chrome/140";
const ping = (body: unknown = { id: ID }, headers: Record<string, string> = {}) =>
  POST(
    new Request("https://www.homenetbd.com/api/presence", {
      method: "POST",
      headers: { host: "www.homenetbd.com", origin: "https://www.homenetbd.com", "user-agent": BROWSER, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
const redis = jest.fn();
const env = { ...process.env };

beforeEach(() => {
  redis.mockReset().mockResolvedValue(new Response(JSON.stringify({ result: [7, 40, 900, "2027-01-02"] })));
  global.fetch = redis;
  process.env.KV_REST_API_URL = "https://redis.test";
  process.env.KV_REST_API_TOKEN = "secret";
  process.env.VERCEL_ENV = "production";
});
afterAll(() => {
  process.env = env;
});

it("counts the visitor and answers with how many are here", async () => {
  const response = await ping();
  expect(await response.json()).toEqual({ active: 7, today: 40, total: 900, since: "2027-01-02" });
  expect(response.headers.get("cache-control")).toBe("no-store");
  const [url, init] = redis.mock.calls[0];
  expect(url).toBe("https://redis.test");
  expect(init.headers.Authorization).toBe("Bearer secret");
  const day = new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 10);
  expect(JSON.parse(init.body)).toEqual([
    "EVAL", COUNT_SCRIPT, "4", "presence:web:production", `visits:web:production:${day}`, "visits:web:production:total", "visits:web:production:since",
    ID, "90", "50000", day, "172800",
  ]);
});

it("starts a new day at midnight in Bangladesh, not in London", async () => {
  jest.spyOn(Date, "now").mockReturnValue(Date.parse("2027-01-02T18:30:00Z"));
  await ping();
  expect(JSON.parse(redis.mock.calls[0][1].body)[4]).toBe("visits:web:production:2027-01-03");
  jest.restoreAllMocks();
});

it("keeps visitors of a preview out of the live site's count", async () => {
  process.env.VERCEL_ENV = "preview";
  await ping();
  expect(JSON.parse(redis.mock.calls[0][1].body).slice(3, 7).every((key: string) => key.includes(":preview"))).toBe(true);
});

it("says it does not know, rather than a number, when there is no database or it fails", async () => {
  redis.mockResolvedValueOnce(new Response(JSON.stringify({ error: "max requests limit exceeded" }), { status: 400 }));
  expect(await (await ping()).json()).toEqual({ active: null, today: null, total: null, since: null });
  redis.mockRejectedValueOnce(new Error("timeout"));
  expect(await (await ping()).json()).toEqual({ active: null, today: null, total: null, since: null });
  delete process.env.KV_REST_API_URL;
  const response = await ping();
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ active: null, today: null, total: null, since: null });
  expect(redis).toHaveBeenCalledTimes(2);
});

it("takes Upstash's own variable names too", async () => {
  delete process.env.KV_REST_API_URL;
  delete process.env.KV_REST_API_TOKEN;
  process.env.UPSTASH_REDIS_REST_URL = "https://upstash.test";
  process.env.UPSTASH_REDIS_REST_TOKEN = "other";
  expect(await (await ping()).json()).toEqual({ active: 7, today: 40, total: 900, since: "2027-01-02" });
  delete process.env.UPSTASH_REDIS_REST_URL;
  delete process.env.UPSTASH_REDIS_REST_TOKEN;
});

it("does not count other sites, bots or malformed ids", async () => {
  expect((await ping(undefined, { origin: "https://evil.test" })).status).toBe(403);
  expect((await ping({ id: "x" })).status).toBe(400);
  expect((await ping("not json")).status).toBe(400);
  expect((await ping({ id: ID, pad: "x".repeat(300) })).status).toBe(400);
  expect(await (await ping(undefined, { "user-agent": "Googlebot/2.1" })).json()).toEqual({ active: null, today: null, total: null, since: null });
  expect(redis).not.toHaveBeenCalled();
});
