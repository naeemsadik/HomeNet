import { fontTokenWeights, latinFontTokens } from "./latinFontTokens";

/**
 * Bengali for the web build. Inter and Plus Jakarta Sans have no Bengali letters, and their weight
 * lives in the family name (Inter_700Bold is a weight-400 @font-face), so a Bangla heading used to
 * fall back to the browser's regular-weight Bengali font: headings, buttons and tabs all looked the
 * same weight as body text. Each token now names a Bengali family of the same weight behind the
 * Latin one (fonts.web.ts); the browser takes Latin from Inter and Bengali from Noto Sans Bengali.
 *
 * Files: public/fonts/NotoSansBengali-<weight>.woff2, made by scripts/subset-bengali-web-fonts.py.
 * They download only when a page shows Bengali, because of the unicode-range.
 */

export const BENGALI_WEIGHTS = [400, 500, 600, 700, 800] as const;
export type BengaliWeight = (typeof BENGALI_WEIGHTS)[number];

/** Keep identical to UNICODES in scripts/subset-bengali-web-fonts.py. */
export const BENGALI_UNICODE_RANGE = "U+0951-0952,U+0964-0965,U+0980-09FE,U+200C-200D,U+25CC";

export const bengaliFamily = (weight: BengaliWeight): string => `NotoSansBengali_${weight}`;

/** "Inter_700Bold" becomes "Inter_700Bold, NotoSansBengali_700". */
export const withBengaliFallback = (token: keyof typeof latinFontTokens): string =>
  `${latinFontTokens[token]}, ${bengaliFamily(fontTokenWeights[token])}`;

/** @font-face rules for app/+html.tsx. Family names are unique, so no rule can shadow another font. */
export const BENGALI_FONT_FACE_CSS = BENGALI_WEIGHTS.map(
  (weight) =>
    `@font-face{font-family:${bengaliFamily(weight)};src:url(/fonts/NotoSansBengali-${weight}.woff2) format("woff2");` +
    `unicode-range:${BENGALI_UNICODE_RANGE};font-display:swap}`,
).join("\n");
