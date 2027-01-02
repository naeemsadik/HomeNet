import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { useLanguageStore } from "@/i18n";
import { ImageUploader } from "../ImageUploader";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("expo-image-picker", () => ({ launchImageLibraryAsync: jest.fn() }));
jest.mock("@/components/icons", () => {
  const Icon = () => null;
  return new Proxy({ __esModule: true }, { get: (target, key) => (key in target ? target[key as "__esModule"] : Icon) });
});

const removeButtons = (container: HTMLElement) => container.querySelectorAll('[aria-label^="Remove"], [aria-label*="emove"]');

function render(props: Partial<React.ComponentProps<typeof ImageUploader>> & { count: number }) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  const images = Array.from({ length: props.count }, (_, i) => ({ uri: `https://img/${i}.jpg` }));
  act(() => {
    root.render(<ImageUploader images={images} onAdd={jest.fn()} onRemove={jest.fn()} keepMinimum={props.keepMinimum} />);
  });
  return { container, unmount: () => act(() => root.unmount()) };
}

describe("ImageUploader on a phone", () => {
  afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));

  it("gives the remove button a finger-sized target", () => {
    const { container, unmount } = render({ count: 1 });
    const style = getComputedStyle(removeButtons(container)[0]);
    expect([style.width, style.height]).toEqual(["44px", "44px"]);
    unmount();
  });

  it("counts in Bangla digits when the page is in Bangla", () => {
    act(() => useLanguageStore.getState().setLanguage("bn"));
    const { container, unmount } = render({ count: 4 });
    expect(container.textContent).toContain("(৪/১০)");
    expect(container.querySelector('[aria-label^="১ নম্বর"]')).not.toBeNull();
    unmount();
  });
});

describe("ImageUploader keepMinimum", () => {
  it("hides the remove buttons at four photos and says why", () => {
    const { container, unmount } = render({ count: 4, keepMinimum: true });

    expect(removeButtons(container)).toHaveLength(0);
    expect(container.textContent).toContain("at least 4 photos");
    unmount();
  });

  it("lets the owner remove a photo once a fifth is there", () => {
    const { container, unmount } = render({ count: 5, keepMinimum: true });

    expect(removeButtons(container)).toHaveLength(5);
    expect(container.textContent).not.toContain("at least 4 photos");
    unmount();
  });

  it("does not lock anything by default, as in a draft", () => {
    const { container, unmount } = render({ count: 1 });

    expect(removeButtons(container)).toHaveLength(1);
    unmount();
  });
});
