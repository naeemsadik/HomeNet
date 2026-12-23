import React, { act } from "react";
import renderer from "react-test-renderer";
import { WebView } from "react-native-webview";
import { PropertyVideos } from "../PropertyVideos";
import { videoDocument } from "../PropertyVideoPlayer.native";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

const media = [{ id: "v1", media_type: "video", url: "https://res.cloudinary.com/demo/video/upload/v1/tour.mp4", display_order: 0 }];

describe("a listing's videos in the app", () => {
  it("plays the video inline, and removes the player when the screen is left", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => void (tree = renderer.create(<PropertyVideos active media={media} title="Flat" />)));
    const player = tree.root.findByType(WebView);
    expect(player.props.source.html).toContain(`<source src="${media[0].url}">`);
    expect(player.props.source.html).toContain("controls playsinline");
    expect(player.props.allowsInlineMediaPlayback).toBe(true);
    act(() => tree.update(<PropertyVideos active={false} media={media} title="Flat" />));
    expect(tree.root.findAllByType(WebView)).toHaveLength(0);
    act(() => tree.unmount());
  });

  it("shows a message when the video cannot be played", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => void (tree = renderer.create(<PropertyVideos active media={media} title="Flat" />)));
    act(() => tree.root.findByType(WebView).props.onMessage({ nativeEvent: { data: "video-error" } }));
    expect(tree.root.findAllByType(WebView)).toHaveLength(0);
    expect(JSON.stringify(tree.toJSON())).toContain("This video could not be played.");
  });

  it("escapes the addresses it writes into the page", () => {
    expect(videoDocument(['https://x/"><script>a</script>.mp4'], undefined, "t")).not.toContain("<script>a");
  });
});
