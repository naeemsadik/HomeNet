import { bn } from "../locales/bn";
import { en } from "../locales/en";

/** The name on the certificate of incorporation, RJSC no. C-215942, 20 December 2026. */
const LEGAL_NAME = "HOMENET BD (PVT.) LTD.";

describe.each([
  ["English", en],
  ["Bangla", bn],
])("the company's legal name in %s", (_language, locale) => {
  it("is the registered one wherever the site states it", () => {
    expect(locale.footer.copyright).toContain(LEGAL_NAME);
    expect(locale.contact.officeName).toBe(LEGAL_NAME);
    expect(locale.press.editorialRule1Val).toContain(LEGAL_NAME);
    expect(locale.investors.gov1Desc).toContain(LEGAL_NAME);
  });

  it("never names a company that is not registered", () => {
    expect(JSON.stringify(locale)).not.toMatch(/HomeNet Group/i);
  });
});
