import React, { act } from "react";
import renderer, { type ReactTestInstance } from "react-test-renderer";
import { bn, en, useLanguageStore } from "@/i18n";
import type { GuideVideoEmbed as GuideVideo } from "../../types/news";
import { GuideVideoEmbed } from "../GuideVideoEmbed";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("expo-router", () => ({ ...jest.requireActual("expo-router"), usePathname: () => "/guides/a" }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

const WATCH = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
const uncredited: GuideVideo = {
  platform: "youtube",
  originalUrl: WATCH,
  embedUrl: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
  aspectRatio: "16:9",
  disclaimer: "Filmed by our team in Dhanmondi.",
  disclaimerBn: "ধানমন্ডিতে আমাদের দলের তোলা।",
};

const textOf = (node: ReactTestInstance | string): string =>
  typeof node === "string" ? node : node.children.map((c) => textOf(c as ReactTestInstance)).join(" ");

function mount(v: GuideVideo) {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(<GuideVideoEmbed title="Walkthrough" video={v} />);
  });
  return tree;
}

afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));

describe("a Portal video with no creator named", () => {
  it("credits the platform only, with no empty name", () => {
    const text = textOf(mount(uncredited).root);
    expect(text).toContain(en.guides.video.sourcePlatform.replace("{{platform}}", "YouTube"));
    expect(text).not.toMatch(/undefined|Source:\s*·/);
  });

  it("links to the original and shows the editor's note as plain text", () => {
    const tree = mount(uncredited);
    expect(tree.root.findAll((n) => n.props.href === WATCH).length).toBeGreaterThan(0);
    expect(textOf(tree.root)).toContain("Filmed by our team in Dhanmondi.");
  });

  it("does the same in Bangla", () => {
    act(() => useLanguageStore.getState().setLanguage("bn"));
    const text = textOf(mount(uncredited).root);
    expect(text).toContain(bn.guides.video.sourcePlatform.replace("{{platform}}", "ইউটিউব"));
    expect(text).toContain("ধানমন্ডিতে আমাদের দলের তোলা।");
  });
});
