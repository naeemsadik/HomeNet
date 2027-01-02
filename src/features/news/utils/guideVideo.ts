import { isSafeLinkUrl } from "@/lib/safeUrl";
import type { GuideVideoEmbed, PropertyGuide } from "../types/news";

/**
 * Which addresses a guide's video may use. A guide can come from the API, and
 * its video goes into an iframe (or a web view in the app), so only the
 * platforms' own player pages are accepted. Each player host here must also be
 * in vercel.json's `frame-src` (scripts/check-csp.mjs checks it).
 */
const PLAYER_HOSTS = {
  facebook: ["www.facebook.com"],
  youtube: ["www.youtube.com", "www.youtube-nocookie.com"],
} as const;

const ORIGINAL_HOSTS = {
  facebook: ["www.facebook.com", "facebook.com", "m.facebook.com", "fb.watch"],
  youtube: ["www.youtube.com", "youtube.com", "m.youtube.com", "youtu.be"],
} as const;

type Platform = GuideVideoEmbed["platform"];

/** The URL when it is https, on one of `hosts`, and hides nothing in front of the host. */
function httpsUrl(value: unknown, hosts: readonly string[]): URL | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    const trusted = url.protocol === "https:" && !url.username && !url.password && !url.port && hosts.includes(url.hostname);
    return trusted ? url : null;
  } catch {
    return null;
  }
}

function trustedPlayer(platform: Platform, embedUrl: unknown): URL | null {
  const url = httpsUrl(embedUrl, PLAYER_HOSTS[platform] ?? []);
  if (!url) return null;
  if (platform === "facebook") {
    // The player shows whatever `href` names, so that has to be Facebook too.
    const shows = httpsUrl(url.searchParams.get("href"), ORIGINAL_HOSTS.facebook);
    return url.pathname === "/plugins/video.php" && shows ? url : null;
  }
  return /^\/embed\/[\w-]{6,20}$/.test(url.pathname) ? url : null;
}

/** Height over width, e.g. 16/9 for a vertical reel. */
export function heightRatio(aspectRatio: GuideVideoEmbed["aspectRatio"]): number {
  return aspectRatio === "9:16" ? 16 / 9 : 9 / 16;
}

/**
 * The player address for a box `width` pixels wide, or null when the address is
 * not a trusted player. Facebook draws its player at the size in the query, so
 * that has to match the box or the video is cropped or gets side margins.
 */
export function playerUrl(video: Pick<GuideVideoEmbed, "platform" | "embedUrl" | "aspectRatio">, width: number): string | null {
  const url = trustedPlayer(video.platform, video.embedUrl);
  if (!url) return null;
  if (video.platform === "facebook") {
    const w = Math.round(width);
    url.searchParams.set("width", String(w));
    url.searchParams.set("height", String(Math.round(w * heightRatio(video.aspectRatio))));
  }
  return url.toString();
}

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : undefined);

/**
 * A video from a raw guide (camelCase or the API's snake_case), or undefined
 * when any required part is missing or untrusted. The creator is optional: a
 * Content Portal "video guide" may credit nobody, and then the credit line
 * names the platform only.
 */
export function parseGuideVideo(raw: unknown): GuideVideoEmbed | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const r = raw as Record<string, unknown>;
  const platform = r.platform;
  if (platform !== "facebook" && platform !== "youtube") return undefined;

  const originalUrl = r.originalUrl ?? r.original_url;
  const embedUrl = r.embedUrl ?? r.embed_url;
  const aspectRatio = r.aspectRatio ?? r.aspect_ratio;
  const creatorName = text(r.creatorName ?? r.creator_name);
  if (!httpsUrl(originalUrl, ORIGINAL_HOSTS[platform]) || !trustedPlayer(platform, embedUrl)) return undefined;
  if (aspectRatio !== "9:16" && aspectRatio !== "16:9") return undefined;

  const creatorUrl = text(r.creatorUrl ?? r.creator_url);
  return {
    platform,
    originalUrl: originalUrl as string,
    embedUrl: embedUrl as string,
    aspectRatio,
    creatorName,
    creatorNameBn: text(r.creatorNameBn ?? r.creator_name_bn),
    creatorUrl: creatorUrl?.startsWith("https://") && isSafeLinkUrl(creatorUrl) ? creatorUrl : undefined,
    durationLabel: text(r.durationLabel ?? r.duration_label)?.slice(0, 20),
    disclaimer: text(r.disclaimer ?? r.disclaimer_en),
    disclaimerBn: text(r.disclaimerBn ?? r.disclaimer_bn),
  };
}

type PlayableGuide = PropertyGuide & { video: GuideVideoEmbed };

/**
 * Guides with a playable video for one reader: filed under that category, or
 * tagged with it when their own category is another one (a legal guide, say).
 */
export function videoGuidesFor(guides: PropertyGuide[], audience: "Buying" | "Selling"): PlayableGuide[] {
  const tag = audience.toLowerCase();
  return guides.filter((guide): guide is PlayableGuide => {
    const forThem = guide.category === audience || guide.tags?.some((t) => t.toLowerCase() === tag);
    return Boolean(forThem && guide.video && playerUrl(guide.video, 360));
  });
}

/** Video guides for /resources/buyer-guides. */
export const buyerVideoGuides = (guides: PropertyGuide[]) => videoGuidesFor(guides, "Buying");

/** Video guides for landowners and sellers, on /resources/seller-guides. */
export const sellerVideoGuides = (guides: PropertyGuide[]) => videoGuidesFor(guides, "Selling");
