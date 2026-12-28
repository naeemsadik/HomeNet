import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { LAW_GUIDE_SUMMARIES } from "@/content/lawGuides";
import { EARLIER_GUIDES } from "@/content/lawGuides/earlierGuides";
import { LAW_GUIDE_SLUGS, loadGuideBody } from "@/content/lawGuides/load";
import type { GuideBody } from "@/content/lawGuides/types";
import { SOURCES } from "@/content/lawGuides/sources";
import { isSafeLinkUrl } from "@/lib/safeUrl";

const slugs = new Set(CURATED_PROPERTY_GUIDES.map((guide) => guide.slug));
const linkedGuides = (text: string) => [...text.matchAll(/\]\(\/guides\/([^)#?]+)/g)].map((m) => m[1]);
const headings = (text: string) => text.split("\n").filter((line) => line.startsWith("## ")).length;

describe("the guides in content/lawGuides", () => {
  it("have one summary, one loader and one file each", () => {
    const files = readdirSync(join(__dirname, "../bodies")).map((name) => name.replace(/\.ts$/, "")).sort();
    const summaries = LAW_GUIDE_SUMMARIES.map((guide) => guide.slug).sort();
    expect(summaries).toEqual(files);
    expect([...LAW_GUIDE_SLUGS].sort()).toEqual(files);
  });

  it("keep slug and date as plain text, which the sitemap script reads", () => {
    const text = readFileSync(join(__dirname, "../index.ts"), "utf8");
    expect(text.match(/slug:\s*"[^"]+"/g)).toHaveLength(LAW_GUIDE_SUMMARIES.length);
    expect(text.match(/updatedAt:\s*"[^"]+"/g)).toHaveLength(LAW_GUIDE_SUMMARIES.length);
  });

  it("share no slug, title or search title with another guide", () => {
    expect(slugs.size).toBe(CURATED_PROPERTY_GUIDES.length);
    for (const field of ["title", "titleBn", "excerpt", "seoTitle"] as const) {
      const values = CURATED_PROPERTY_GUIDES.flatMap((guide) => guide[field] ?? []);
      expect(new Set(values).size).toBe(values.length);
    }
  });

  it.each(LAW_GUIDE_SUMMARIES.map((guide) => [guide.slug, guide] as const))("%s is complete in both languages", async (slug, guide) => {
    const body = (await loadGuideBody(slug)) as GuideBody;

    expect(guide.excerpt.length).toBeGreaterThanOrEqual(120);
    expect(guide.excerpt.length).toBeLessThanOrEqual(160);
    expect(guide.title.length).toBeLessThanOrEqual(110);
    expect(guide.titleBn).toMatch(/[\u0980-\u09ff]/);
    expect(guide.excerptBn).toMatch(/[\u0980-\u09ff]/);

    expect(headings(body.contentMarkdown!)).toBeGreaterThanOrEqual(3);
    expect(headings(body.contentMarkdownBn!)).toBe(headings(body.contentMarkdown!));
    expect(body.contentMarkdownBn).not.toMatch(/—|নিশ্চিত করতে হবে|পরিশেষে|সর্বোপরি/);

    expect(body.faq.length).toBeGreaterThanOrEqual(2);
    for (const entry of body.faq) {
      expect(entry.question && entry.answer && entry.questionBn && entry.answerBn).toBeTruthy();
    }

    expect(body.sources.length).toBeGreaterThan(0);
    expect(body.confirmWith.name && body.confirmWith.nameBn).toBeTruthy();
    expect(isSafeLinkUrl(body.confirmWith.url)).toBe(true);

    const linked = [...linkedGuides(body.contentMarkdown! + body.contentMarkdownBn!), ...body.related];
    expect(linked.filter((next) => !slugs.has(next))).toEqual([]);
    expect(body.related).not.toContain(slug);
  });
});

describe("the credits of the earlier guides", () => {
  it("belong to guides that exist and point to guides that exist", async () => {
    for (const [slug, credits] of Object.entries(EARLIER_GUIDES)) {
      expect(slugs.has(slug)).toBe(true);
      expect((credits.related ?? []).filter((next) => !slugs.has(next) || next === slug)).toEqual([]);
      await expect(loadGuideBody(slug)).resolves.toBe(credits);
    }
  });

  it("say a baina must be registered wherever a guide tells the buyer to sign one", () => {
    const guide = CURATED_PROPERTY_GUIDES.find(({ slug }) => slug === "buy-plot-land-bangladesh-checklist")!;
    expect(guide.contentMarkdown).toMatch(/requires this agreement to be registered, within 60 days/);
    expect(guide.contentMarkdownBn).toMatch(/৬০ দিনের মধ্যে রেজিস্ট্রির/);
  });

  it("answers null for a guide with nothing more to load, or no such guide", async () => {
    await expect(loadGuideBody("understanding-katha-bigha-decimal-sqft")).resolves.toBeNull();
    await expect(loadGuideBody("toString")).resolves.toBeNull();
  });
});

it("credits every source with a name, a publisher and a link of its own", () => {
  const sources = Object.values(SOURCES);
  for (const source of sources) {
    expect(source.title && source.publisher).toBeTruthy();
    expect(isSafeLinkUrl(source.url)).toBe(true);
  }
  expect(new Set(sources.map((source) => source.url)).size).toBe(sources.length);
});
