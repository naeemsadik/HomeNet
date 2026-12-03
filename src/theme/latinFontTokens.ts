/**
 * The Latin font families the app registers (appFonts.ts, appFonts.web.ts). Each weight is its own
 * family name, so a Text's weight comes from the family and not from font-weight.
 * fonts.ts uses these names as they are; fonts.web.ts adds a Bengali family behind each one.
 */
export const latinFontTokens = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semiBold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
  extraBold: "Inter_800ExtraBold",
  headingSemiBold: "PlusJakartaSans_600SemiBold",
  headingBold: "PlusJakartaSans_700Bold",
  headingExtraBold: "PlusJakartaSans_800ExtraBold",
} as const;

/** The weight each token stands for: what its Bengali family has to match. */
export const fontTokenWeights = {
  regular: 400,
  medium: 500,
  semiBold: 600,
  bold: 700,
  extraBold: 800,
  headingSemiBold: 600,
  headingBold: 700,
  headingExtraBold: 800,
} as const satisfies Record<keyof typeof latinFontTokens, number>;
