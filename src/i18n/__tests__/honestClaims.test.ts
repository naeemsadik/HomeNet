import { en } from "../locales/en";
import { bn } from "../locales/bn";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";

/**
 * The site once said every listing had its title documents inspected, called
 * listings "100% verified" and quoted visitor and speed figures nobody had
 * measured. Approval is a review by the team; ownership papers are not checked.
 */
const flatten = (node: unknown, path = ""): [string, string][] =>
  typeof node === "string"
    ? [[path, node]]
    : node && typeof node === "object"
    ? Object.entries(node).flatMap(([key, value]) => flatten(value, path ? `${path}.${key}` : key))
    : [];

const FALSE_CLAIMS = [
  /100% verified|100% NID|physically inspected|document-verified|title-checked/i,
  /200,000|250K|\b\d+(\.\d+)?x (more|faster|reach)/i,
  /physical verification|verified land records|ownership vetting|mismatched ownership/i,
  /সরেজমিনে যাচাইকরণ|ভেরিফায়েড জমির দলিল|ভুয়া মালিকানা শনাক্ত/,
  /১০০% (যাচাইকৃত|এনআইডি|সরেজমিনে|আসল)|২ লক্ষাধিক|\S+ গুণ (পর্যন্ত )?(বেশি|দ্রুত)/,
];

// Advice about the reader's own papers, not a claim about HomeNet.
const ADVICE = /mutation|নামজারি/i;

describe.each([
  ["en", en],
  ["bn", bn],
])("claims in %s", (_language, messages) => {
  it.each(FALSE_CLAIMS.map((pattern) => [String(pattern), pattern] as const))("has no text matching %s", (_name, pattern) => {
    expect(flatten(messages).filter(([, text]) => pattern.test(text) && !ADVICE.test(text))).toEqual([]);
  });

  it("says on the Safety page that ownership papers are not checked", () => {
    expect(messages.safety.pillar1Desc).toMatch(/do not check ownership papers|মালিকানার কাগজপত্র যাচাই বা/);
  });
});

it("no guide says that HomeNet checked ownership papers, or explains a Verified badge", () => {
  const claim = /documents have (already )?been reviewed|Verified badge|\[verified listings\]|\[ভেরিফায়েড লিস্টিং\]|ভেরিফায়েড ব্যাজ/i;
  expect(flatten(CURATED_PROPERTY_GUIDES).filter(([, text]) => claim.test(text)).map(([path]) => path)).toEqual([]);
});
