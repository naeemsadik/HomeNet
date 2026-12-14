import { readFileSync } from "fs";
import { join } from "path";
import { parseGuide } from "@/features/news/api/newsApi";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { buyerVideoGuides, parseGuideVideo, playerUrl } from "../guideVideo";

const REEL = "https://www.facebook.com/reel/1820826665855432/";
const video = {
  platform: "facebook",
  originalUrl: REEL,
  embedUrl: `https://www.facebook.com/plugins/video.php?height=476&href=${encodeURIComponent(REEL)}&show_text=false&width=267&t=0`,
  aspectRatio: "9:16",
  creatorName: "UkilBari",
  creatorNameBn: "উকিলবাড়ি",
  creatorUrl: "https://ukilbari.com",
  durationLabel: "0:21",
} as const;

const rawGuide = { id: 1, slug: "land", category: "legal", title: "Land", excerpt: "x", source_type: "internal" };

describe("a guide's video", () => {
  it("survives the normalizer and the schema check on an API guide", () => {
    expect(parseGuide({ ...rawGuide, video })?.video).toEqual(video);
  });

  it("reads the API's snake_case fields too", () => {
    const snake = {
      platform: "facebook",
      original_url: video.originalUrl,
      embed_url: video.embedUrl,
      aspect_ratio: "9:16",
      creator_name: "UkilBari",
    };
    expect(parseGuide({ ...rawGuide, video: snake })?.video).toMatchObject({ creatorName: "UkilBari", embedUrl: video.embedUrl });
  });

  it("keeps every other optional field the normalizer reads", () => {
    const guide = parseGuide({
      ...rawGuide,
      seo_title: "Short",
      seo_description: "Short description",
      faq: [{ question: "Q?", answer: "A." }],
      author: { name: "HomeNet Team", role: null },
    });
    expect(guide).toMatchObject({ seoTitle: "Short", seoDescription: "Short description", faq: [{ question: "Q?", answer: "A." }] });
  });

  it.each([null, "x", 7, [], {}, { platform: "vimeo" }, { platform: "facebook" }])("survives a malformed video: %j", (bad) => {
    const guide = parseGuide({ ...rawGuide, video: bad });
    expect(guide?.title).toBe("Land");
    expect(guide?.video).toBeUndefined();
  });

  it("drops an unsafe video but keeps the guide", () => {
    const guide = parseGuide({ ...rawGuide, video: { ...video, embedUrl: "https://evil.example/plugins/video.php" } });
    expect(guide?.title).toBe("Land");
    expect(guide?.video).toBeUndefined();
  });

  it.each([
    ["another host", "https://evil.example/plugins/video.php?href=x"],
    ["a look-alike host", "https://www.facebook.com.evil.example/plugins/video.php"],
    ["a user-info trick", "https://www.facebook.com@evil.example/plugins/video.php"],
    ["plain http", video.embedUrl.replace("https:", "http:")],
    ["a script", "javascript:alert(1)"],
    ["another Facebook page", "https://www.facebook.com/login.php"],
    ["a player pointed at another site", "https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fevil.example%2Fv"],
    ["nothing", ""],
  ])("rejects %s as a player address", (_name, embedUrl) => {
    expect(parseGuideVideo({ ...video, embedUrl })).toBeUndefined();
    expect(playerUrl({ ...video, embedUrl }, 320)).toBeNull();
  });

  it("rejects an original link that is not on the same platform", () => {
    expect(parseGuideVideo({ ...video, originalUrl: "https://evil.example/reel/1" })).toBeUndefined();
  });

  it("sizes Facebook's player to the box it is shown in, keeping 9:16", () => {
    const url = new URL(playerUrl(video, 320)!);
    expect(url.searchParams.get("width")).toBe("320");
    expect(url.searchParams.get("height")).toBe("569");
    expect(url.searchParams.get("href")).toBe(REEL);
    expect(url.searchParams.get("show_text")).toBe("false");
  });

  it("accepts a YouTube embed", () => {
    const yt = {
      ...video,
      platform: "youtube" as const,
      originalUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
      aspectRatio: "16:9" as const,
    };
    expect(parseGuideVideo(yt)).toMatchObject({ platform: "youtube" });
    expect(playerUrl(yt, 640)).toBe(yt.embedUrl);
  });
});

describe("video guides for buyers", () => {
  it("finds guides by tag and video, whatever their slug", () => {
    const base = CURATED_PROPERTY_GUIDES[0];
    const buying = { ...base, slug: "a", category: "Buying" as const, tags: [], video };
    const tagged = { ...base, slug: "b", category: "Legal" as const, tags: ["Buying"], video };
    const renting = { ...base, slug: "c", category: "Renting" as const, tags: [], video };
    const noVideo = { ...base, slug: "d", category: "Buying" as const, video: undefined };
    const unsafe = { ...buying, slug: "e", video: { ...video, embedUrl: "https://evil.example/" } };
    expect(buyerVideoGuides([buying, tagged, renting, noVideo, unsafe]).map((g) => g.slug)).toEqual(["a", "b"]);
    expect(buyerVideoGuides([])).toEqual([]);
  });

  it("includes the land guide, which is also first in the guide list", () => {
    expect(CURATED_PROPERTY_GUIDES[0].slug).toBe("7-things-to-verify-before-buying-land-bangladesh");
    expect(buyerVideoGuides(CURATED_PROPERTY_GUIDES).map((g) => g.slug)).toContain(CURATED_PROPERTY_GUIDES[0].slug);
  });
});

describe("the land verification video guide", () => {
  const guide = CURATED_PROPERTY_GUIDES.find((g) => g.slug === "7-things-to-verify-before-buying-land-bangladesh");

  it("has a playable video that credits UkilBari", () => {
    expect(guide?.video).toMatchObject({ creatorName: "UkilBari", creatorNameBn: "উকিলবাড়ি", aspectRatio: "9:16" });
    expect(playerUrl(guide!.video!, 360)).toContain("https://www.facebook.com/plugins/video.php");
  });

  it("explains all seven checks in both languages and ends with a legal notice", () => {
    const count = (text?: string | null) => (text?.match(/^## [1-7১-৭]\. /gm) ?? []).length;
    expect(count(guide?.contentMarkdown)).toBe(7);
    expect(count(guide?.contentMarkdownBn)).toBe(7);
    expect(guide?.contentMarkdown).toMatch(/not legal advice/i);
    expect(guide?.contentMarkdownBn).toContain("আইনি পরামর্শ নয়");
  });

  it("does not say a non-encumbrance certificate rules out court cases", () => {
    expect(guide?.contentMarkdown).toMatch(/does not show court cases/i);
    expect(guide?.contentMarkdownBn).toContain("মামলা");
  });

  it("reads like a person wrote it: no em dashes, stock phrases or emoji", () => {
    const copy = [guide?.title, guide?.titleBn, guide?.excerpt, guide?.excerptBn, guide?.contentMarkdown, guide?.contentMarkdownBn].join("\n");
    expect(copy).not.toMatch(/—|furthermore|crucial|navigat|ensure|পরিশেষে|অত্যন্ত গুরুত্বপূর্ণ|নিশ্চিত করতে|\p{Extended_Pictographic}/iu);
  });
});

describe("the content security policy", () => {
  const config = JSON.parse(readFileSync(join(__dirname, "../../../../../vercel.json"), "utf8"));
  const csp: string = config.headers
    .flatMap((h: { headers: { key: string; value: string }[] }) => h.headers)
    .find((h: { key: string }) => h.key === "Content-Security-Policy").value;
  const directive = (name: string) => csp.split(";").map((d) => d.trim()).find((d) => d.startsWith(`${name} `)) ?? "";

  it("lets Facebook's player in a frame and nowhere else", () => {
    expect(directive("frame-src")).toContain("https://www.facebook.com");
    expect(directive("script-src")).not.toContain("facebook");
    expect(directive("connect-src")).not.toContain("facebook");
  });
});
