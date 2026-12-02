import fs from "fs";
import path from "path";
import { detectRegionalLanguage, getInitialLanguage } from "@/i18n";

/**
 * public/lang-boot.js decides, before the first paint, whether to hide the English
 * pre-rendered page for a visitor who will be shown Bangla. It cannot import the app's
 * code, so it repeats the rules; this keeps the two from drifting apart.
 */
const source = fs.readFileSync(path.join(__dirname, "../../../public/lang-boot.js"), "utf8");

function bootMarksPending(): boolean {
  document.documentElement.className = "";
  // eslint-disable-next-line no-new-func
  new Function(source)();
  return document.documentElement.classList.contains("lang-pending");
}

const device = (timeZone: string, locale = "en-US") =>
  jest
    .spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions")
    .mockReturnValue({ timeZone, locale } as Intl.ResolvedDateTimeFormatOptions);

beforeEach(() => localStorage.clear());

describe("public/lang-boot.js", () => {
  it.each([
    ["Asia/Dhaka", "en-US", null],
    ["Europe/London", "en-BD", null],
    ["Asia/Kolkata", "bn-IN", null],
    ["America/New_York", "en-US", null],
    ["Asia/Dhaka", "en-US", "en"],
    ["America/New_York", "en-US", "bn"],
  ])("agrees with the app for %s, %s, saved %s", (zone, locale, saved) => {
    const spy = device(zone, locale);
    if (saved) localStorage.setItem("homenet_lang", saved);
    const appShowsBangla = (saved ? getInitialLanguage() : detectRegionalLanguage()) === "bn";
    expect(bootMarksPending()).toBe(appShowsBangla);
    spy.mockRestore();
  });

  it("does nothing when the device cannot say where it is", () => {
    const spy = jest.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockImplementation(() => {
      throw new Error("no Intl");
    });
    expect(bootMarksPending()).toBe(false);
    spy.mockRestore();
  });
});
