import { latinFontTokens } from "./latinFontTokens";

/**
 * Font-family tokens – aligned with Inter and Plus Jakarta Sans variants loaded in _layout.tsx and +html.tsx.
 * On the web, fonts.web.ts adds a Bengali font behind each one (Inter has no Bengali letters).
 */
export const fontTokens: { readonly [K in keyof typeof latinFontTokens]: string } = latinFontTokens;

export type FontTokens = typeof fontTokens;
