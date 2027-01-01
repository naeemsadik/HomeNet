import { Linking, Platform } from "react-native";
import { FACEBOOK_PAGE_URL } from "@/constants/navigation";
import * as errorLogger from "@/lib/errorLogger";
import { isSafeLinkUrl, openExternalUrl } from "@/lib/safeUrl";

describe("isSafeLinkUrl", () => {
  it.each([
    "https://mutation.land.gov.bd",
    "http://bdlaws.minlaw.gov.bd/act-90/part-details-293.html",
    "mailto:support@homenetbd.com",
    "tel:+8801700000000",
  ])("allows %s", (url) => {
    expect(isSafeLinkUrl(url)).toBe(true);
  });

  it.each([
    "javascript:alert(1)",
    "JavaScript:alert(1)",
    " javascript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "vbscript:msgbox(1)",
    "/guides/some-guide",
    "not a url",
    "",
  ])("rejects %p", (url) => {
    expect(isSafeLinkUrl(url)).toBe(false);
  });

  it("rejects null and undefined", () => {
    expect(isSafeLinkUrl(null)).toBe(false);
    expect(isSafeLinkUrl(undefined)).toBe(false);
  });
});

describe("openExternalUrl (web)", () => {
  let open: jest.SpyInstance;

  beforeEach(() => {
    open = jest.spyOn(window, "open").mockImplementation(() => null);
  });

  afterEach(() => open.mockRestore());

  it("opens safe URLs in a new tab without an opener", () => {
    expect(openExternalUrl("https://www.eporcha.gov.bd")).toBe(true);
    expect(open).toHaveBeenCalledWith("https://www.eporcha.gov.bd", "_blank", "noopener,noreferrer");
  });

  it("preserves Facebook Page ?id= query parameters verbatim", () => {
    expect(openExternalUrl(FACEBOOK_PAGE_URL)).toBe(true);
    expect(open).toHaveBeenCalledWith("https://www.facebook.com/profile.php?id=61595520292301", "_blank", "noopener,noreferrer");
  });

  it("never opens an unsafe URL", () => {
    expect(openExternalUrl("javascript:alert(document.cookie)")).toBe(false);
    expect(open).not.toHaveBeenCalled();
  });
});

describe("sanitizeExternalUrl", () => {
  const { sanitizeExternalUrl } = require("@/lib/safeUrl");

  it("strips unexpected characters from tel: numbers", () => {
    expect(sanitizeExternalUrl("tel:+880 1700-000000")).toBe("tel:+8801700000000");
    expect(sanitizeExternalUrl("tel:017<script>")).toBe("tel:017");
    expect(sanitizeExternalUrl("tel:abc")).toBeNull();
  });

  it("accepts one plain address for mailto: and keeps the subject", () => {
    expect(sanitizeExternalUrl("mailto:jobs@homenetbd.com?subject=Hi%20there")).toBe(
      "mailto:jobs@homenetbd.com?subject=Hi%20there",
    );
    expect(sanitizeExternalUrl("mailto:not-an-address")).toBeNull();
    expect(sanitizeExternalUrl("mailto:a@b.com,c@d.com")).toBeNull();
    expect(sanitizeExternalUrl("mailto:a%@b.com")).toBeNull();
    expect(sanitizeExternalUrl("mailto:a@b.com?subject=Hi&bcc=x@y.com")).toBe("mailto:a@b.com?subject=Hi");
  });

  it("leaves https URLs alone and rejects unsafe ones", () => {
    expect(sanitizeExternalUrl("https://maps.google.com/?q=1,2")).toBe("https://maps.google.com/?q=1,2");
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBeNull();
  });
});

describe("openExternalUrl (native)", () => {
  const originalOS = Platform.OS;

  beforeEach(() => {
    Object.defineProperty(Platform, "OS", { value: "android", configurable: true });
  });

  afterEach(() => {
    Object.defineProperty(Platform, "OS", { value: originalOS, configurable: true });
    jest.restoreAllMocks();
  });

  it("passes the Facebook Page URL verbatim to Linking.openURL and reports rejections safely", async () => {
    const failure = new Error("Cannot open URL");
    const openUrlSpy = jest.spyOn(Linking, "openURL").mockRejectedValueOnce(failure);
    const reportSpy = jest.spyOn(errorLogger, "reportError").mockImplementation(() => ({}) as never);

    expect(openExternalUrl(FACEBOOK_PAGE_URL)).toBe(true);
    expect(openUrlSpy).toHaveBeenCalledWith("https://www.facebook.com/profile.php?id=61595520292301");

    await Promise.resolve();
    await Promise.resolve();
    expect(reportSpy).toHaveBeenCalledWith(expect.any(Error), {
      endpoint: "https://www.facebook.com",
      action: "openExternalUrl",
    });
  });

  it.each([
    ["https://wa.me/8801700000000?text=Hello%20Rahim", "https://wa.me"],
    ["tel:+8801700000000", "tel:"],
    ["mailto:someone@example.com?body=Private", "mailto:"],
  ])("keeps the number, address and message of %s out of the log", async (url, endpoint) => {
    // Android repeats the whole link in the error it rejects with.
    jest.spyOn(Linking, "openURL").mockRejectedValueOnce(new Error(`Could not open URL '${url}': No Activity found`));
    const logged = jest.spyOn(console, "error").mockImplementation(() => {});

    expect(openExternalUrl(url)).toBe(true);
    await Promise.resolve();
    await Promise.resolve();

    expect(logged).toHaveBeenCalledTimes(1);
    const [, report] = logged.mock.calls[0];
    expect(report.endpoint).toBe(endpoint);
    expect(JSON.stringify(report)).not.toMatch(/8801700000000|Rahim|someone|Private/);
  });

  it("runs onError and still logs when no app opens the link", async () => {
    jest.spyOn(Linking, "openURL").mockRejectedValueOnce(new Error("No Activity found"));
    const reportSpy = jest.spyOn(errorLogger, "reportError").mockImplementation(() => ({}) as never);
    const onError = jest.fn();

    expect(openExternalUrl("mailto:jobs@homenetbd.com", onError)).toBe(true);
    await Promise.resolve();
    await Promise.resolve();

    expect(onError).toHaveBeenCalledTimes(1);
    expect(reportSpy).toHaveBeenCalledTimes(1);
  });
});
