import { existsSync, readFileSync } from "fs";
import { join } from "path";
import {
  BENGALI_FONT_FACE_CSS,
  BENGALI_UNICODE_RANGE,
  BENGALI_WEIGHTS,
  bengaliFamily,
} from "../bengaliFonts";
import { fontTokens as webTokens } from "../fonts.web";
import { fontTokenWeights, latinFontTokens } from "../latinFontTokens";

const root = join(__dirname, "..", "..", "..");

describe("Bengali web fonts", () => {
  it("puts a Bengali family of the same weight behind every Latin family on the web", () => {
    for (const key of Object.keys(latinFontTokens) as (keyof typeof latinFontTokens)[]) {
      expect(webTokens[key]).toBe(`${latinFontTokens[key]}, ${bengaliFamily(fontTokenWeights[key])}`);
    }
    // Heading and body tokens of one weight share a Bengali face: Bangla is not set in Plus Jakarta.
    expect(webTokens.bold).toContain("NotoSansBengali_700");
    expect(webTokens.headingBold).toContain("NotoSansBengali_700");
    expect(webTokens.regular).toContain("NotoSansBengali_400");
  });

  it("only names Bengali families that have a declared @font-face", () => {
    for (const value of Object.values(webTokens)) {
      const bengali = value.split(", ")[1];
      expect(BENGALI_FONT_FACE_CSS).toContain(`font-family:${bengali};`);
    }
  });

  it("declares one rule per weight, limited to Bengali so Latin pages never download it", () => {
    expect(BENGALI_FONT_FACE_CSS.split("\n")).toHaveLength(BENGALI_WEIGHTS.length);
    expect(BENGALI_FONT_FACE_CSS.match(/unicode-range:/g)).toHaveLength(BENGALI_WEIGHTS.length);
    expect(BENGALI_UNICODE_RANGE).toContain("U+0980-09FE");
    expect(BENGALI_FONT_FACE_CSS).toContain("font-display:swap");
  });

  it("points every rule at a font file that is shipped, and the cache rule covers them", () => {
    for (const weight of BENGALI_WEIGHTS) {
      expect(BENGALI_FONT_FACE_CSS).toContain(`url(/fonts/NotoSansBengali-${weight}.woff2)`);
      expect(existsSync(join(root, "public", "fonts", `NotoSansBengali-${weight}.woff2`))).toBe(true);
    }
    expect(existsSync(join(root, "public", "fonts", "NotoSansBengali-LICENSE.txt"))).toBe(true);
    const vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
    expect(vercel.headers.some((h: { source: string }) => h.source === "/fonts/(.*)")).toBe(true);
  });

  it("allows the font files in the content security policy (font-src 'self')", () => {
    const vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
    const csp = JSON.stringify(vercel.headers);
    expect(csp).toMatch(/font-src 'self'/);
  });
});
