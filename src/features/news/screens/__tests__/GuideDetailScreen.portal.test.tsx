import React, { act } from "react";
import renderer, { type ReactTestInstance } from "react-test-renderer";
import { ActivityIndicator } from "react-native";
import { useLanguageStore } from "@/i18n";
import { guideFromContent } from "../../utils/contentGuide";
import { usePropertyGuide } from "../../hooks/usePropertyGuides";
import { GuideDetailScreen } from "../GuideDetailScreen";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The page around the guide is not what this tests.
jest.mock("@/components/AppChrome", () => ({ AppChrome: ({ children }: { children: React.ReactNode }) => children }));
jest.mock("@/components/PageMeta", () => ({ PageMeta: () => null }));
jest.mock("@/components/JsonLd", () => ({ JsonLd: () => null }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({ ...jest.requireActual("expo-router"), router: { back: jest.fn(), push: jest.fn() }, usePathname: () => "/guides/x" }));
jest.mock("../../hooks/usePropertyGuides", () => ({
  usePropertyGuide: jest.fn(),
  usePropertyGuides: () => ({ data: { items: [] } }),
}));

const REEL = "https://www.facebook.com/reel/1820826665855432/";
const videoOnly = guideFromContent({
  id: "c2",
  slug: "reel-land-tips",
  category: "news",
  template_type: "video_only",
  title_en: "Land tips in a minute",
  title_bn: "এক মিনিটে জমির পরামর্শ",
  content_md_en: null,
  content_md_bn: null,
  cover_image: null,
  video: { platform: "facebook", original_url: REEL, embed_url: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(REEL)}`, aspect_ratio: "9:16" },
  attribution: { creator_name: "UkilBari" },
  published_at: "2026-12-01T08:00:00.000Z",
})!;
const photoStory = guideFromContent({
  id: "c3",
  slug: "photo-story",
  category: "seller",
  template_type: "photo_story",
  title_en: "A flat, room by room",
  cover_image: { url: "https://res.cloudinary.com/homenet/image/upload/v1/c/flat.jpg", alt_en: "Living room" },
  risk_note: { type: "warning", text_en: "Check the deed first.", text_bn: "আগে দলিল দেখুন।" },
  published_at: "2026-12-01T08:00:00.000Z",
})!;

/** The outermost element with this testID (react-native-web passes it down to the DOM node too). */
const all = (tree: renderer.ReactTestRenderer, id: string) =>
  tree.root.findAll((n) => n.props.testID === id && n.parent?.props.testID !== id);
const textOf = (node: ReactTestInstance | string): string =>
  typeof node === "string" ? node : node.children.map((c) => textOf(c as ReactTestInstance)).join(" ");

it("offers another try when the API did not answer, and says not found only when it did", () => {
  const refetch = jest.fn();
  const render = (isError: boolean) => {
    (usePropertyGuide as jest.Mock).mockReturnValue({ data: isError ? undefined : null, isLoading: false, isError, refetch });
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<GuideDetailScreen slug="some-guide" />);
    });
    return tree;
  };
  expect(all(render(false), "guide-load-error")).toHaveLength(0);
  const failed = render(true);
  expect(all(failed, "guide-load-error")).toHaveLength(1);
  act(() => all(failed, "guide-retry")[0].props.onPress());
  expect(refetch).toHaveBeenCalled();
});

function mount(guide: ReturnType<typeof guideFromContent>) {
  (usePropertyGuide as jest.Mock).mockReturnValue({ data: guide, isLoading: false, isError: false, refetch: jest.fn() });
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(<GuideDetailScreen slug={guide!.slug} />);
  });
  return tree;
}

afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));

describe("a Content Portal guide's optional blocks", () => {
  it("renders a video-only post with no cover, no loading spinner and no retry", () => {
    const tree = mount(videoOnly);
    const json = JSON.stringify(tree.toJSON());
    expect(tree.root.findAllByType(ActivityIndicator)).toHaveLength(0);
    expect(json).not.toMatch(/Try again|retry/i);
    expect(tree.root.findAll((n) => n.props.testID === "guide-video-play").length).toBeGreaterThan(0);
    // No cover banner and no stock photo in its place: no image at all.
    expect(tree.root.findAll((n) => typeof n.props.source?.uri === "string")).toHaveLength(0);
    expect(all(tree, "guide-risk-note-warning")).toHaveLength(0);
  });

  it("still waits for a bundled guide's text (the check above can see a spinner)", () => {
    const tree = mount({ ...videoOnly, origin: undefined });
    expect(tree.root.findAllByType(ActivityIndicator).length).toBeGreaterThan(0);
  });

  it("shows a photo story's cover and its risk note", () => {
    const tree = mount(photoStory);
    expect(tree.root.findAll((n) => n.props.source?.uri === photoStory.coverImage!.url).length).toBeGreaterThan(0);
    const note = all(tree, "guide-risk-note-warning");
    expect(note).toHaveLength(1);
    expect(textOf(note[0])).toContain("Check the deed first.");
  });

  it("shows the risk note in Bangla", () => {
    act(() => useLanguageStore.getState().setLanguage("bn"));
    const tree = mount(photoStory);
    expect(textOf(all(tree, "guide-risk-note-warning")[0])).toContain("আগে দলিল দেখুন।");
  });
});
