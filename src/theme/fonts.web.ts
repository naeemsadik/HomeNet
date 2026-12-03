import { withBengaliFallback } from "./bengaliFonts";
import type { latinFontTokens } from "./latinFontTokens";

/**
 * Web: every font token is a family list, Latin first and a Bengali family of the same weight
 * behind it (see bengaliFonts.ts). react-native-web passes the list to CSS font-family as it is.
 * Native keeps the single names in fonts.ts, because React Native takes one family only.
 */
export const fontTokens: { readonly [K in keyof typeof latinFontTokens]: string } = {
  regular: withBengaliFallback("regular"),
  medium: withBengaliFallback("medium"),
  semiBold: withBengaliFallback("semiBold"),
  bold: withBengaliFallback("bold"),
  extraBold: withBengaliFallback("extraBold"),
  headingSemiBold: withBengaliFallback("headingSemiBold"),
  headingBold: withBengaliFallback("headingBold"),
  headingExtraBold: withBengaliFallback("headingExtraBold"),
};

export type FontTokens = typeof fontTokens;
