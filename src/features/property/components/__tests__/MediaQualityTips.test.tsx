import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { MediaQualityTips } from "../MediaQualityTips";
import { useLanguageStore } from "@/i18n";
import { en } from "@/i18n/locales/en";
import { bn } from "@/i18n/locales/bn";

jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

let mockIsPhone = false;
jest.mock("@/hooks/useResponsive", () => ({ useResponsive: () => ({ isPhone: mockIsPhone }) }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let container: HTMLDivElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };

async function render(node: React.ReactNode) {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root.render(node));
}
const text = () => container.textContent ?? "";
const tipCount = () => container.querySelectorAll('[data-testid="media-tip"]').length;
const toggle = () => container.querySelector('[role="button"]') as HTMLElement | null;

beforeEach(() => {
  mockIsPhone = false;
  useLanguageStore.setState({ language: "en" });
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe("MediaQualityTips", () => {
  it("shows every photo and video tip on a wide screen, with no toggle", async () => {
    await render(<MediaQualityTips />);
    expect(tipCount()).toBe(6);
    expect(text()).toContain(en.mediaTips.photoLight);
    expect(text()).toContain(en.mediaTips.videoSlow);
    expect(toggle()).toBeNull();
  });

  it("leaves the video tips out where there is no video upload", async () => {
    await render(<MediaQualityTips showVideo={false} />);
    expect(tipCount()).toBe(4);
    expect(text()).not.toContain(en.mediaTips.videoSlow);
  });

  it("keeps a phone to two tips until the visitor asks for all of them", async () => {
    mockIsPhone = true;
    await render(<MediaQualityTips />);
    expect(tipCount()).toBe(2);
    expect(toggle()?.textContent).toBe(en.mediaTips.showAll);
    expect(toggle()?.getAttribute("aria-expanded")).toBe("false");

    await act(async () => toggle()!.click());
    expect(tipCount()).toBe(6);
    expect(toggle()?.textContent).toBe(en.mediaTips.showLess);
    expect(toggle()?.getAttribute("aria-expanded")).toBe("true");

    await act(async () => toggle()!.click());
    expect(tipCount()).toBe(2);
  });

  it("lets stacked columns take their own height on a phone, so opened tips never overlap", async () => {
    // A shared flex would split the height evenly and push the video tips over the photo tips.
    const flexes = () =>
      ["media-tips-photos", "media-tips-videos"].map((id) => getComputedStyle(container.querySelector(`[data-testid="${id}"]`)!).flexGrow || "0");
    mockIsPhone = true;
    await render(<MediaQualityTips />);
    await act(async () => toggle()!.click());
    expect(flexes()).toEqual(["0", "0"]);
    await act(async () => root.unmount());

    mockIsPhone = false;
    await render(<MediaQualityTips />);
    expect(flexes()).toEqual(["1", "1"]);
  });

  it("speaks Bangla", async () => {
    useLanguageStore.setState({ language: "bn" });
    await render(<MediaQualityTips />);
    expect(text()).toContain(bn.mediaTips.title);
    expect(text()).toContain(bn.mediaTips.photoOriginal);
    expect(text()).toContain(bn.mediaTips.videoShort);
    expect(text()).not.toContain(en.mediaTips.title);
  });
});
