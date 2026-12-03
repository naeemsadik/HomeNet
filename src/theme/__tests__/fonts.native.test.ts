import { fontTokens } from "../fonts";
import { latinFontTokens } from "../latinFontTokens";

describe("font tokens on a phone", () => {
  it("stay single family names, because React Native takes one family only", () => {
    expect(fontTokens).toEqual(latinFontTokens);
    for (const value of Object.values(fontTokens)) expect(value).not.toContain(",");
    expect(fontTokens.bold).toBe("Inter_700Bold");
  });
});
