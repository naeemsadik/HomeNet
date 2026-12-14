import React, { act } from "react";
import renderer, { type ReactTestInstance } from "react-test-renderer";
import { bn, en, useLanguageStore } from "@/i18n";
import type { GuideVideoEmbed as GuideVideo } from "../../types/news";
import { GuideVideoEmbed } from "../GuideVideoEmbed";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let mockPath = "/guides/a";
jest.mock("expo-router", () => ({ ...jest.requireActual("expo-router"), usePathname: () => mockPath }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

const REEL = "https://www.facebook.com/reel/1820826665855432/";
const video: GuideVideo = {
  platform: "facebook",
  originalUrl: REEL,
  embedUrl: `https://www.facebook.com/plugins/video.php?height=476&href=${encodeURIComponent(REEL)}&show_text=false&width=267&t=0`,
  aspectRatio: "9:16",
  creatorName: "UkilBari",
  creatorNameBn: "উকিলবাড়ি",
};

const textOf = (node: ReactTestInstance | string): string =>
  typeof node === "string" ? node : node.children.map((c) => textOf(c as ReactTestInstance)).join(" ");
const iframes = (tree: renderer.ReactTestRenderer) => tree.root.findAll((n) => (n.type as unknown) === "iframe");

function mount(v: GuideVideo = video) {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(<GuideVideoEmbed title="7 checks" video={v} />);
  });
  return tree;
}
function play(tree: renderer.ReactTestRenderer) {
  const button = tree.root.findAll((n) => n.props.testID === "guide-video-play" && typeof n.props.onPress === "function")[0];
  act(() => button.props.onPress());
}

describe("GuideVideoEmbed", () => {
  afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));

  it("loads nothing from Facebook until the reader presses play", () => {
    const tree = mount();
    expect(iframes(tree)).toHaveLength(0);
    expect(textOf(tree.root)).toContain(en.guides.video.playFacebook);
  });

  it("mounts Facebook's player with its own attributes once pressed", () => {
    const tree = mount();
    play(tree);
    const [frame] = iframes(tree);
    const src = new URL(frame.props.src);
    expect(`${src.origin}${src.pathname}`).toBe("https://www.facebook.com/plugins/video.php");
    expect(src.searchParams.get("href")).toBe(REEL);
    expect(frame.props).toMatchObject({
      scrolling: "no",
      allow: "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share",
      allowFullScreen: true,
    });
    expect(frame.props.style).toMatchObject({ border: "none", overflow: "hidden" });
  });

  it("always credits the creator and links to the original, before and after play", () => {
    const tree = mount();
    const check = () => {
      expect(textOf(tree.root)).toContain("UkilBari");
      expect(tree.root.findAll((n) => n.props.href === REEL).length).toBeGreaterThan(0);
      expect(textOf(tree.root)).toContain(en.guides.video.watchOnFacebook);
    };
    check();
    play(tree);
    check();
  });

  it("shows a spinner until the player has loaded", () => {
    const tree = mount();
    play(tree);
    const spinner = () => tree.root.findAll((n) => n.props.accessibilityLabel === en.guides.video.loading);
    expect(spinner().length).toBeGreaterThan(0);
    act(() => iframes(tree)[0].props.onLoad());
    expect(spinner()).toHaveLength(0);
  });

  it("asks for a player as wide as the box is when play is pressed, not the default", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<GuideVideoEmbed title="7 checks" video={video} />, {
        createNodeMock: () => Object.assign(document.createElement("div"), { getBoundingClientRect: () => ({ width: 290, height: 516 }) as DOMRect }),
      });
    });
    play(tree);
    const src = new URL(iframes(tree)[0].props.src);
    expect(src.searchParams.get("width")).toBe("290");
    expect(src.searchParams.get("height")).toBe("516");
  });

  it("stops one guide's video when the reader moves to another guide", () => {
    const tree = mount();
    play(tree);
    expect(iframes(tree)).toHaveLength(1);
    const other = "https://www.facebook.com/reel/42/";
    act(() =>
      tree.update(
        <GuideVideoEmbed
          title="Another guide"
          video={{ ...video, originalUrl: other, embedUrl: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(other)}` }}
        />,
      ),
    );
    expect(iframes(tree)).toHaveLength(0);
  });

  it("stops when the reader leaves the page, though the router keeps the screen mounted", () => {
    mockPath = "/resources/buyer-guides";
    const tree = mount();
    play(tree);
    mockPath = "/guides/a";
    act(() => tree.update(<GuideVideoEmbed title="7 checks" video={video} />));
    expect(iframes(tree)).toHaveLength(0);
  });

  it("keeps playing the same video when the reader switches language", () => {
    const tree = mount();
    play(tree);
    const before = iframes(tree)[0].props.src;
    act(() => useLanguageStore.getState().setLanguage("bn"));
    expect(iframes(tree)[0].props.src).toBe(before);
    expect(textOf(tree.root)).toContain(bn.guides.video.watchOnFacebook);
  });

  it("writes the length in the reader's digits, and shows no badge without one", () => {
    expect(textOf(mount({ ...video, durationLabel: "0:21" }).root)).toContain("0:21");
    act(() => useLanguageStore.getState().setLanguage("bn"));
    expect(textOf(mount({ ...video, durationLabel: "0:21" }).root)).toContain("০:২১");
    expect(textOf(mount().root)).not.toMatch(/[০-৯]:/);
  });

  it("links the creator when a site is known, and names them when not", () => {
    const site = "https://ukilbari.com";
    expect(mount({ ...video, creatorUrl: site }).root.findAll((n) => n.props.href === site).length).toBeGreaterThan(0);
    expect(textOf(mount({ ...video, creatorNameBn: undefined }).root)).toContain("UkilBari");
    expect(mount({ ...video, creatorUrl: "javascript:alert(1)" }).root.findAll((n) => String(n.props.href).startsWith("javascript:"))).toHaveLength(0);
  });

  it("speaks Bangla to a Bangla reader", () => {
    act(() => useLanguageStore.getState().setLanguage("bn"));
    const text = textOf(mount().root);
    expect(text).toContain("উকিলবাড়ি");
    expect(text).toContain(bn.guides.video.watchOnFacebook);
  });

  it("renders nothing for an untrusted address", () => {
    const tree = mount({ ...video, embedUrl: "https://evil.example/player" });
    expect(tree.toJSON()).toBeNull();
  });
});
