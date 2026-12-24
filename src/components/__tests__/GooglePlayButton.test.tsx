import { act } from "react";
// @ts-expect-error react-dom ships no types in this project
import { createRoot } from "react-dom/client";
import { ANDROID_PACKAGE } from "@/lib/seo";
import { GooglePlayButton } from "../GooglePlayButton";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it("is a real link to the app's Play Store page, opened in a new tab", async () => {
  const host = document.createElement("div");
  const root = createRoot(host);
  await act(async () => root.render(<GooglePlayButton />));

  const link = host.querySelector("a")!;
  const url = new URL(link.href);
  expect(url.origin + url.pathname).toBe("https://play.google.com/store/apps/details");
  expect(url.searchParams.get("id")).toBe(ANDROID_PACKAGE);
  expect(url.searchParams.get("referrer")).toBe("utm_source=website&utm_medium=footer");
  expect(link.target).toBe("_blank");
  expect(link.rel).toContain("noopener");
  expect(link.getAttribute("aria-label")).toBe("Get it on Google Play");
  await act(async () => root.unmount());
});
