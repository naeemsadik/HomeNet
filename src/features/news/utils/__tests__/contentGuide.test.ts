import { readFileSync } from "fs";
import { join } from "path";
import { guideFromContent, mergeGuides } from "../contentGuide";
import { playerUrl } from "../guideVideo";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import type { PropertyGuide } from "../../types/news";

const YT = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const REEL = "https://www.facebook.com/reel/1820826665855432/";

const article = {
  id: "c1",
  slug: "check-rent-deed",
  status: "published",
  category: "renter",
  template_type: "article",
  title_en: "Check a rent deed",
  title_bn: "ভাড়ার চুক্তি যাচাই",
  excerpt_en: "What to read before you sign.",
  excerpt_bn: "সই করার আগে কী পড়বেন।",
  content_md_en: "# Read it\n\nKeep a copy.",
  content_md_bn: "# পড়ুন\n\nএকটি কপি রাখুন।",
  cover_image: { url: "https://res.cloudinary.com/homenet/image/upload/v1/c/rent.jpg", public_id: "c/rent", alt_en: "A signed deed", alt_bn: "সই করা চুক্তি" },
  video: null,
  attribution: null,
  risk_note: { type: "legal_notice", text_en: "This is not legal advice.", text_bn: "এটি আইনি পরামর্শ নয়।" },
  seo: { meta_title_en: "Rent deed checklist", meta_desc_en: "Seven things to check.", meta_title_bn: "চুক্তির তালিকা", meta_desc_bn: "সাতটি বিষয়।", keywords: ["rent deed", "tenant"] },
  published_at: "2026-11-02T08:00:00.000Z",
  updated_at: "2026-11-20T08:00:00.000Z",
};

const videoOnly = {
  id: "c2",
  slug: "facebook-reel-land-tips",
  category: "news",
  template_type: "video_only",
  title_en: "Land tips in a minute",
  title_bn: "এক মিনিটে জমির পরামর্শ",
  content_md_en: null,
  content_md_bn: null,
  cover_image: null,
  video: {
    platform: "facebook",
    original_url: REEL,
    embed_url: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(REEL)}&show_text=false`,
    aspect_ratio: "9:16",
  },
  attribution: { creator_name: "UkilBari", creator_name_bn: "উকিলবাড়ি", creator_url: "https://ukilbari.com", disclaimer_en: "Shared with permission.", disclaimer_bn: "অনুমতি নিয়ে শেয়ার করা।" },
  risk_note: null,
  seo: null,
  published_at: "2026-12-01T08:00:00.000Z",
  updated_at: "2026-12-01T08:00:00.000Z",
};

describe("guideFromContent", () => {
  it("maps an article, with its cover, risk note and search overrides", () => {
    expect(guideFromContent(article)).toMatchObject({
      slug: "check-rent-deed",
      category: "Renting",
      topics: ["rent"],
      title: "Check a rent deed",
      titleBn: "ভাড়ার চুক্তি যাচাই",
      imageUrl: article.cover_image.url,
      coverImage: { url: article.cover_image.url, alt: "A signed deed", altBn: "সই করা চুক্তি" },
      riskNote: { type: "legal_notice", text: "This is not legal advice.", textBn: "এটি আইনি পরামর্শ নয়।" },
      seoTitle: "Rent deed checklist",
      seoDescription: "Seven things to check.",
      seoTitleBn: "চুক্তির তালিকা",
      seoDescriptionBn: "সাতটি বিষয়।",
      tags: ["rent deed", "tenant"],
      publishedAt: "2026-11-02T08:00:00.000Z",
      updatedAt: "2026-11-20T08:00:00.000Z",
      href: "/guides/check-rent-deed",
      origin: "api",
    });
  });

  it("maps a video-only post with no text and no cover: nothing to load, no stock photo", () => {
    const guide = guideFromContent(videoOnly)!;
    expect(guide.contentMarkdown).toBeNull();
    expect(guide.contentMarkdownBn).toBeNull();
    expect(guide.coverImage).toBeNull();
    expect(guide.imageUrl).toBeNull();
    expect(guide.readTime).toBe("1 min read");
    expect(guide.video).toMatchObject({
      platform: "facebook",
      aspectRatio: "9:16",
      creatorName: "UkilBari",
      disclaimer: "Shared with permission.",
      disclaimerBn: "অনুমতি নিয়ে শেয়ার করা।",
    });
  });

  it.each([
    ["buyer", "Buying"],
    ["seller", "Selling"],
    ["renter", "Renting"],
    ["legal", "Legal"],
    ["market_trends", "Market"],
    ["news", "Market"],
  ])("files %s under %s", (category, expected) => {
    expect(guideFromContent({ ...article, category })?.category).toBe(expected);
  });

  it("cleans raw HTML and unsafe links out of both bodies", () => {
    const guide = guideFromContent({
      ...article,
      content_md_en: '<script>alert(1)</script>Safe [x](javascript:alert(1)) <img src=x onerror="alert(1)">',
      content_md_bn: "<iframe src=//evil></iframe>[y](data:text/html,hi)",
    })!;
    expect(guide.contentMarkdown).toBe("Safe x");
    expect(guide.contentMarkdownBn).toBe("y");
  });

  it("keeps editor text as plain strings, never markup", () => {
    const guide = guideFromContent({ ...article, title_en: "<b>Bold</b> title" })!;
    // React renders the string as text; the point is it is not parsed or trusted.
    expect(guide.title).toBe("<b>Bold</b> title");
  });

  it("refuses a cover that is not https on Cloudinary", () => {
    expect(guideFromContent({ ...article, cover_image: { url: "http://res.cloudinary.com/a.jpg" } })?.coverImage).toBeNull();
    expect(guideFromContent({ ...article, cover_image: { url: "https://evil.example/a.jpg" } })?.coverImage).toBeNull();
    expect(guideFromContent({ ...article, cover_image: { url: "javascript:alert(1)" } })?.imageUrl).toBeNull();
  });

  it("drops a risk note with an unknown type or a missing language", () => {
    expect(guideFromContent({ ...article, risk_note: { type: "danger", text_en: "a", text_bn: "b" } })?.riskNote).toBeUndefined();
    expect(guideFromContent({ ...article, risk_note: { type: "tip", text_en: "a" } })?.riskNote).toBeUndefined();
  });

  it.each([
    ["no slug", { ...article, slug: "" }],
    ["a slug that leaves the path", { ...article, slug: "../admin" }],
    ["no English title", { ...article, title_en: " " }],
    ["an unknown category", { ...article, category: "gossip" }],
    ["null", null],
  ])("drops a record with %s", (_label, raw) => {
    expect(guideFromContent(raw)).toBeNull();
  });
});

describe("guide videos from the Portal", () => {
  it("plays a 16:9 YouTube video from the server's embed address", () => {
    const guide = guideFromContent({
      ...article,
      template_type: "video_guide",
      video: { platform: "youtube", original_url: YT, embed_url: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ", aspect_ratio: "16:9" },
    })!;
    expect(guide.video).toMatchObject({ platform: "youtube", aspectRatio: "16:9" });
    expect(guide.video?.creatorName).toBeUndefined();
    expect(playerUrl(guide.video!, 640)).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);
  });

  it("plays a 9:16 YouTube Short", () => {
    const guide = guideFromContent({
      ...article,
      video: { platform: "youtube", original_url: "https://www.youtube.com/shorts/dQw4w9WgXcQ", embed_url: "https://www.youtube.com/embed/dQw4w9WgXcQ", aspect_ratio: "9:16" },
    })!;
    expect(guide.video?.aspectRatio).toBe("9:16");
  });

  it("plays a 16:9 Facebook video", () => {
    const watch = "https://www.facebook.com/watch/?v=1234567890";
    const guide = guideFromContent({
      ...article,
      video: { platform: "facebook", original_url: watch, embed_url: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(watch)}`, aspect_ratio: "16:9" },
    })!;
    expect(guide.video).toMatchObject({ platform: "facebook", aspectRatio: "16:9" });
  });

  it.each([
    ["a player on another host", "https://evil.example/embed/dQw4w9WgXcQ"],
    ["YouTube's watch page instead of its player", YT],
    ["a javascript: address", "javascript:alert(1)"],
  ])("refuses %s but keeps the guide", (_label, embed_url) => {
    const guide = guideFromContent({ ...article, video: { platform: "youtube", original_url: YT, embed_url, aspect_ratio: "16:9" } })!;
    expect(guide).not.toBeNull();
    expect(guide.video).toBeUndefined();
  });

  it("refuses an aspect ratio it cannot size", () => {
    const guide = guideFromContent({ ...videoOnly, video: { ...videoOnly.video, aspect_ratio: "4:3" } })!;
    expect(guide.video).toBeUndefined();
  });
});

describe("mergeGuides", () => {
  const bundled = CURATED_PROPERTY_GUIDES.slice(0, 3) as PropertyGuide[];

  it("lists the Portal's guides and the bundled ones, the Portal's copy winning on a shared slug", () => {
    const fromApi = guideFromContent({ ...article, slug: bundled[0].slug, title_en: "Newer copy" })!;
    const merged = mergeGuides([fromApi], bundled);
    expect(merged).toHaveLength(bundled.length);
    expect(merged.filter((g) => g.slug === bundled[0].slug)).toEqual([fromApi]);
  });

  it("is the bundled list when the Portal has nothing", () => {
    expect(mergeGuides([], bundled)).toEqual(bundled);
  });
});

describe("the content security policy", () => {
  const config = JSON.parse(readFileSync(join(__dirname, "../../../../../vercel.json"), "utf8"));
  const csp: string = config.headers
    .flatMap((h: { headers: { key: string; value: string }[] }) => h.headers)
    .find((h: { key: string }) => h.key === "Content-Security-Policy").value;
  const frameSrc = csp.split(";").map((d) => d.trim()).find((d) => d.startsWith("frame-src ")) ?? "";
  const scriptSrc = csp.split(";").map((d) => d.trim()).find((d) => d.startsWith("script-src ")) ?? "";

  it("lets YouTube's two player hosts in a frame, and not in scripts", () => {
    expect(frameSrc.split(/\s+/)).toEqual(expect.arrayContaining(["https://www.youtube.com", "https://www.youtube-nocookie.com"]));
    expect(scriptSrc).not.toContain("youtube");
  });
});
