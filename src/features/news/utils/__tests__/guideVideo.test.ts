import { readFileSync } from "fs";
import { join } from "path";
import { parseGuide } from "@/features/news/api/newsApi";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { buyerVideoGuides, parseGuideVideo, playerUrl, sellerVideoGuides } from "../guideVideo";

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

describe("video guides for sellers and landowners", () => {
  it("finds guides filed under Selling or tagged Selling, with a playable video", () => {
    const base = CURATED_PROPERTY_GUIDES[0];
    const selling = { ...base, slug: "a", category: "Selling" as const, tags: [], video };
    const tagged = { ...base, slug: "b", category: "Legal" as const, tags: ["Selling"], video };
    const buying = { ...base, slug: "c", category: "Buying" as const, tags: [], video };
    const noVideo = { ...base, slug: "d", category: "Selling" as const, video: undefined };
    expect(sellerVideoGuides([selling, tagged, buying, noVideo]).map((g) => g.slug)).toEqual(["a", "b"]);
  });

  it("lists the BDS survey guide, second in the guide list", () => {
    expect(CURATED_PROPERTY_GUIDES[1].slug).toBe("bds-survey-bangladesh-land-record-checklist");
    expect(sellerVideoGuides(CURATED_PROPERTY_GUIDES).map((g) => g.slug)).toContain("bds-survey-bangladesh-land-record-checklist");
    expect(buyerVideoGuides(CURATED_PROPERTY_GUIDES).map((g) => g.slug)).not.toContain("bds-survey-bangladesh-land-record-checklist");
  });
});

describe("the BDS survey video guide", () => {
  const guide = CURATED_PROPERTY_GUIDES.find((g) => g.slug === "bds-survey-bangladesh-land-record-checklist")!;

  it("plays the reel and credits the creator Facebook names", () => {
    expect(guide.href).toBe("/guides/bds-survey-bangladesh-land-record-checklist");
    expect(guide.video).toMatchObject({
      originalUrl: "https://www.facebook.com/reel/2676877299401146/",
      aspectRatio: "9:16",
      creatorNameBn: "আমিনুল ইসলাম জুয়েল",
      creatorUrl: "https://www.facebook.com/aminul.jewel.9",
      durationLabel: "0:56",
    });
    expect(parseGuideVideo(guide.video)).toEqual(guide.video);
    expect(playerUrl(guide.video!, 360)).toContain("https://www.facebook.com/plugins/video.php");
  });

  it("keeps the search title and description inside what a result shows", () => {
    expect(guide.seoTitle!.length + " | HomeNet BD".length).toBeLessThanOrEqual(60);
    expect(guide.seoDescription!.length).toBeGreaterThanOrEqual(135);
    expect(guide.seoDescription!.length).toBeLessThanOrEqual(155);
  });

  it("covers all eight steps in both languages", () => {
    const count = (text?: string | null) => (text?.match(/^## [1-8১-৮]\. /gm) ?? []).length;
    expect(count(guide.contentMarkdown)).toBe(8);
    expect(count(guide.contentMarkdownBn)).toBe(8);
  });

  it("cites the objection and appeal rules and sends readers to the settlement office", () => {
    expect(guide.contentMarkdown).toMatch(/rule 30/i);
    expect(guide.contentMarkdown).toMatch(/rule 31/i);
    expect(guide.contentMarkdownBn).toContain("৩০ বিধি");
    expect(guide.contentMarkdownBn).toContain("৩১ বিধি");
    expect(guide.contentMarkdown).toMatch(/not legal advice/i);
    expect(guide.contentMarkdownBn).toContain("আইনি পরামর্শ নয়");
    expect(guide.contentMarkdownBn).toContain("সেটেলমেন্ট");
  });

  it("does not tell an heir that section 53C leaves them out: the predecessor's name must be there", () => {
    expect(guide.contentMarkdown).toContain("the name of the person it was inherited from is also accepted");
    expect(guide.contentMarkdown).not.toMatch(/unless the land came by inheritance/i);
    expect(guide.contentMarkdownBn).toContain("যাঁর কাছ থেকে পেয়েছেন তাঁর নাম থাকলেও চলবে");
  });

  it("links to the buyer land checklist, the seller guides and the guide list", () => {
    for (const body of [guide.contentMarkdown, guide.contentMarkdownBn]) {
      expect(body).toContain("/guides/7-things-to-verify-before-buying-land-bangladesh");
      expect(body).toContain("/resources/seller-guides");
      expect(body).toContain("](/guides)");
    }
  });

  it("reads like a person wrote it: no em dashes, stock phrases or emoji", () => {
    const copy = [guide.title, guide.titleBn, guide.excerpt, guide.excerptBn, guide.contentMarkdown, guide.contentMarkdownBn].join("\n");
    expect(copy).not.toMatch(/—|furthermore|crucial|navigat|ensure|seamless|imperative|today's era|পরিশেষে|অত্যন্ত গুরুত্বপূর্ণ|নিশ্চিত করতে হবে|সর্বোপরি|\p{Extended_Pictographic}/iu);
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

describe("the double sale fraud video guide", () => {
  const SLUG = "double-sale-property-fraud-dhaka-mutation-guide";
  const guide = CURATED_PROPERTY_GUIDES.find((g) => g.slug === SLUG)!;
  const copy = () =>
    [guide.title, guide.titleBn, guide.excerpt, guide.excerptBn, guide.seoDescription, guide.contentMarkdown, guide.contentMarkdownBn, ...(guide.faq ?? []).flatMap((f) => [f.question, f.answer, f.questionBn, f.answerBn])].join("\n");

  it("sits with the other video guides and lists under Buyer Guides", () => {
    expect(CURATED_PROPERTY_GUIDES.slice(0, 3).map((g) => g.slug)).toContain(SLUG);
    expect(buyerVideoGuides(CURATED_PROPERTY_GUIDES).map((g) => g.slug)).toEqual(["7-things-to-verify-before-buying-land-bangladesh", SLUG]);
    expect(sellerVideoGuides(CURATED_PROPERTY_GUIDES).map((g) => g.slug)).not.toContain(SLUG);
  });

  it("credits the Facebook page the player names", () => {
    expect(guide.href).toBe(`/guides/${SLUG}`);
    expect(guide.video).toMatchObject({
      originalUrl: "https://www.facebook.com/reel/1837861797366143/",
      aspectRatio: "9:16",
      creatorName: "Alamin Islam Deed Services",
      creatorNameBn: "আলামিন ইসলাম ডিড সার্ভিসেস",
      creatorUrl: "https://www.facebook.com/AlaminIslamDeedServices",
      durationLabel: "2:24",
    });
    expect(parseGuideVideo(guide.video)).toEqual(guide.video);
  });

  it("keeps the search title and description inside what a result shows", () => {
    expect(guide.seoTitle!.length + " | HomeNet BD".length).toBeLessThanOrEqual(60);
    expect(guide.seoDescription!.length).toBeGreaterThanOrEqual(135);
    expect(guide.seoDescription!.length).toBeLessThanOrEqual(155);
  });

  it("carries no promotion, phone or WhatsApp number from the video", () => {
    expect(copy()).not.toMatch(/whatsapp|হোয়াটসঅ্যাপ|(\+?88)?0?1[3-9]\d{8}|[০১][১৩-৯][০-৯]{8}|call us|যোগাযোগ করুন|deed service/i);
  });

  it("tells the buyer to take possession and mutate quickly, in both languages", () => {
    expect(guide.contentMarkdown).toMatch(/possession/i);
    expect(guide.contentMarkdown).toMatch(/mutation/i);
    expect(guide.contentMarkdownBn).toContain("দখল");
    expect(guide.contentMarkdownBn).toContain("নামজারি");
    expect(guide.contentMarkdown).toContain("https://mutation.land.gov.bd");
    expect(guide.contentMarkdown).toMatch(/not legal advice/i);
    expect(guide.contentMarkdownBn).toContain("আইনি পরামর্শ নয়");
  });

  it("links the land safety guides and Buyer Guides into one cluster", () => {
    for (const body of [guide.contentMarkdown, guide.contentMarkdownBn]) {
      expect(body).toContain("/guides/7-things-to-verify-before-buying-land-bangladesh");
      expect(body).toContain("/guides/bds-survey-bangladesh-land-record-checklist");
      expect(body).toContain("/resources/buyer-guides");
    }
  });

  it("has a Bangla FAQ and reads like a person wrote it", () => {
    expect((guide.faq ?? []).length).toBeGreaterThanOrEqual(4);
    expect(copy()).not.toMatch(/—|furthermore|crucial|navigat|ensure|landscape|vital to note|পরিশেষে|অত্যন্ত গুরুত্বপূর্ণ|সচেতন থাকা জরুরি|নিশ্চিত করতে হবে|\p{Extended_Pictographic}/iu);
  });
});

describe("the three how-to guides people search for", () => {
  const SLUGS = ["namjari-application-status-check-online", "land-tax-khajna-online-payment-ldtax", "porcha-vs-khatian-difference"];
  const OFFICIAL: Record<string, string> = {
    "namjari-application-status-check-online": "https://mutation.land.gov.bd",
    "land-tax-khajna-online-payment-ldtax": "https://ldtax.gov.bd",
    "porcha-vs-khatian-difference": "https://dlrs.gov.bd",
  };

  it.each(SLUGS)("%s is a complete bilingual guide", (slug) => {
    const g = CURATED_PROPERTY_GUIDES.find((x) => x.slug === slug)!;
    expect(g).toBeDefined();
    expect(g.href).toBe(`/guides/${slug}`);
    expect(g.titleBn && g.excerptBn && g.contentMarkdownBn).toBeTruthy();
    expect(g.seoTitle!.length + " | HomeNet BD".length).toBeLessThanOrEqual(60);
    expect(g.seoDescription!.length).toBeGreaterThanOrEqual(135);
    expect(g.seoDescription!.length).toBeLessThanOrEqual(155);
    expect((g.faq ?? []).length).toBeGreaterThanOrEqual(4);
    expect((g.faq ?? []).every((f) => f.questionBn && f.answerBn)).toBe(true);
    expect(g.contentMarkdown).toContain(OFFICIAL[slug]);
    expect(g.contentMarkdown).toMatch(/not legal advice/i);
    expect(g.contentMarkdownBn).toContain("আইনি পরামর্শ নয়");
    expect(g.contentMarkdownBn).toContain("](/guides/");
    expect(g.video).toBeUndefined();
    const copy = [g.title, g.titleBn, g.excerpt, g.excerptBn, g.contentMarkdown, g.contentMarkdownBn].join("\n");
    expect(copy).not.toMatch(/—|furthermore|crucial|navigat|ensure|landscape|seamless|পরিশেষে|অত্যন্ত গুরুত্বপূর্ণ|সচেতন থাকা জরুরি|নিশ্চিত করতে হবে|সর্বোপরি|\p{Extended_Pictographic}/iu);
  });

  it("says everything the namjari status form asks for", () => {
    const g = CURATED_PROPERTY_GUIDES.find((x) => x.slug === "namjari-application-status-check-online")!;
    for (const copy of [g.contentMarkdown, g.faq![0].answer]) expect(copy).toMatch(/division[\s\S]*NID number/);
    for (const copy of [g.contentMarkdownBn, g.faq![0].answerBn]) expect(copy).toMatch(/বিভাগ[\s\S]*এনআইডি নম্বর/);
  });

  it("leaves no stray English inside the Bangla namjari guide", () => {
    const g = CURATED_PROPERTY_GUIDES.find((x) => x.slug === "namzari-mutation-bangladesh-guide")!;
    expect(g.contentMarkdownBn).not.toContain("trap");
  });
});

describe("the four space guides behind the empty search results", () => {
  const SLUGS = [
    "shop-office-space-rent-dhaka",
    "garage-car-parking-rent-dhaka",
    "buy-plot-land-bangladesh-checklist",
    "billboard-advertising-space-rent-dhaka",
  ];
  const SLOP =
    /—|furthermore|crucial|navigat|ensure|landscape|seamless|vibrant|pivotal|delve|পরিশেষে|অত্যন্ত গুরুত্বপূর্ণ|সচেতন থাকা জরুরি|নিশ্চিত করতে হবে|সর্বোপরি|\p{Extended_Pictographic}/iu;

  it.each(SLUGS)("%s is a complete bilingual guide with a way to list a space", (slug) => {
    const g = CURATED_PROPERTY_GUIDES.find((x) => x.slug === slug)!;
    expect(g).toBeDefined();
    expect(g.href).toBe(`/guides/${slug}`);
    expect(g.titleBn && g.excerptBn && g.contentMarkdownBn).toBeTruthy();
    expect(g.seoTitle!.length + " | HomeNet BD".length).toBeLessThanOrEqual(60);
    expect(g.seoTitle!.length).toBeGreaterThanOrEqual(35);
    expect(g.seoDescription!.length).toBeGreaterThanOrEqual(135);
    expect(g.seoDescription!.length).toBeLessThanOrEqual(155);
    expect((g.faq ?? []).length).toBeGreaterThanOrEqual(4);
    expect((g.faq ?? []).every((f) => f.questionBn && f.answerBn)).toBe(true);
    for (const body of [g.contentMarkdown, g.contentMarkdownBn]) {
      expect(body).toContain("](/property/create)");
      expect(body).toMatch(/\]\(\/(buy|rent)[)?/]/);
      expect(body).toContain("](/guides/");
    }
    expect(g.contentMarkdown).toMatch(/not legal advice/i);
    expect(g.contentMarkdownBn).toContain("আইনি পরামর্শ নয়");
    const faq = (g.faq ?? []).flatMap((f) => [f.question, f.answer, f.questionBn, f.answerBn]);
    const copy = [g.title, g.titleBn, g.excerpt, g.excerptBn, g.contentMarkdown, g.contentMarkdownBn, ...faq].join("\n");
    expect(copy).not.toMatch(SLOP);
    expect(copy).not.toMatch(/\+?880|01[3-9]\d{8}|whatsapp/i);
  });

  it("sends plot buyers to the land checks and the survey record guide instead of repeating them", () => {
    const g = CURATED_PROPERTY_GUIDES.find((x) => x.slug === "buy-plot-land-bangladesh-checklist")!;
    for (const body of [g.contentMarkdown, g.contentMarkdownBn]) {
      expect(body).toContain("/guides/7-things-to-verify-before-buying-land-bangladesh");
      expect(body).toContain("/guides/bds-survey-bangladesh-land-record-checklist");
    }
  });

  it("names no billboard fee, size or rule it cannot source, and sends readers to the city corporation", () => {
    const g = CURATED_PROPERTY_GUIDES.find((x) => x.slug === "billboard-advertising-space-rent-dhaka")!;
    const copy = [g.contentMarkdown, g.contentMarkdownBn, ...(g.faq ?? []).flatMap((f) => [f.answer, f.answerBn])].join("\n");
    expect(copy).not.toMatch(/\d\s*(tk|taka|৳|টাকা|sq ?ft|square f|বর্গফুট)|৳\s*\d/i);
    expect(g.contentMarkdown).toMatch(/Dhaka North City Corporation[\s\S]*Dhaka South City Corporation/);
    expect(g.contentMarkdownBn).toMatch(/উত্তর সিটি কর্পোরেশন[\s\S]*দক্ষিণ সিটি কর্পোরেশন/);
  });
});
