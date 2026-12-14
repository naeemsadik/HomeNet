import React, { act } from "react";
import renderer from "react-test-renderer";
import { WebView } from "react-native-webview";
import { SITE_URL } from "@/lib/seo";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { GuideVideoEmbed } from "../GuideVideoEmbed";
import { allowVideoNavigation, videoPage } from "../GuideVideoPlayer.native";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
const mockOpen = jest.fn();
jest.mock("@/lib/safeUrl", () => ({ ...jest.requireActual("@/lib/safeUrl"), openExternalUrl: (url: string) => mockOpen(url) }));

const SRC = "https://www.facebook.com/plugins/video.php?href=x&show_text=false";
const video = CURATED_PROPERTY_GUIDES.find((g) => g.video)!.video!;

describe("a guide's video in the app", () => {
  beforeEach(() => mockOpen.mockClear());

  it("opens no web view until play is pressed, then shows the player in a frame", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<GuideVideoEmbed title="7 checks" video={video} />);
    });
    expect(tree.root.findAllByType(WebView)).toHaveLength(0);
    act(() => tree.root.findAll((n) => n.props.testID === "guide-video-play" && n.props.onPress)[0].props.onPress());
    const { source } = tree.root.findByType(WebView).props;
    expect(source.baseUrl).toBe(`${SITE_URL}/`);
    expect(source.html).toContain("https://www.facebook.com/plugins/video.php");
  });

  it("falls back to a message when the web view fails", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<GuideVideoEmbed title="7 checks" video={video} />);
    });
    act(() => tree.root.findAll((n) => n.props.testID === "guide-video-play" && n.props.onPress)[0].props.onPress());
    act(() => tree.root.findByType(WebView).props.onError());
    expect(tree.root.findAllByType(WebView)).toHaveLength(0);
    expect(JSON.stringify(tree.toJSON())).toContain("could not load");
  });

  it("keeps the player in place and sends tapped links to the browser", () => {
    expect(allowVideoNavigation(SRC, { url: `${SITE_URL}/` })).toBe(true);
    expect(allowVideoNavigation(SRC, { url: SRC })).toBe(true);
    expect(allowVideoNavigation(SRC, { url: "https://m.facebook.com/x", isTopFrame: false })).toBe(true);
    expect(allowVideoNavigation(SRC, { url: "https://evil.example/", isTopFrame: false })).toBe(false);
    expect(allowVideoNavigation(SRC, { url: "https://notfacebook.com/", isTopFrame: false })).toBe(false);
    expect(mockOpen).not.toHaveBeenCalled();
    expect(allowVideoNavigation(SRC, { url: "https://www.facebook.com/ukilbari", isTopFrame: true })).toBe(false);
    expect(mockOpen).toHaveBeenCalledWith("https://www.facebook.com/ukilbari");
    expect(allowVideoNavigation(SRC, { url: "fb://video/1" })).toBe(false);
  });

  it("escapes the title and address in the page it builds", () => {
    expect(videoPage(SRC, '"><script>x</script>')).not.toContain("<script>");
  });
});
