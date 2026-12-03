import React from "react";
import renderer, { act } from "react-test-renderer";
import { Image, StyleSheet, Text } from "react-native";
import { WebView } from "react-native-webview";
import { PropertyLocationSection } from "../PropertyLocationSection";
import { allowEmbedNavigation, mapPage } from "../GoogleMapEmbed.native";
import { mapSearchQuery } from "../../utils/mapQuery";
import { SITE_URL } from "@/lib/seo";

jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
const mockOpen = jest.fn();
jest.mock("@/lib/safeUrl", () => ({ openExternalUrl: (...args: unknown[]) => mockOpen(...args) }));

const EMBED = "https://maps.google.com/maps?q=26%2F1%20Jafrabad&output=embed";

/**
 * In the app the location card showed a stock photo of a wooden world map with a pin drawn on
 * it, whatever the listing. It now shows Google's map, the same one the website shows.
 */
describe("the listing's location in the app", () => {
  beforeEach(() => mockOpen.mockClear());

  it("shows Google's embedded map from the listing's embed address, and no stock picture", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(
        <PropertyLocationSection
          title="Flat in Mohammadpur"
          address="26/1 Jafrabad, Rayerbazar"
          location="Mohammadpur"
          nearbyPlaces={[]}
          mapEmbedUrl={EMBED}
          mapExternalUrl="https://www.google.com/maps/search/?api=1&query=x"
        />,
      );
    });
    const source = tree.root.findByType(WebView).props.source;
    expect(source.baseUrl).toBe(`${SITE_URL}/`);
    expect(source.html).toContain("<iframe");
    expect(source.html).toContain("maps?q=26%2F1%20Jafrabad&amp;output=embed");
    expect(tree.root.findAllByType(Image)).toHaveLength(0);
    expect(JSON.stringify(tree.toJSON())).toContain("26/1 Jafrabad");
    act(() => tree.unmount());
  });

  it("escapes the address and title so a listing cannot break out of the page", () => {
    const html = mapPage('https://maps.google.com/maps?q="><script>x</script>&output=embed', 'a"b<c');
    expect(html).not.toContain("<script>");
    expect(html).toContain("a&quot;b&lt;c");
  });

  it("keeps the map on the card and sends any other link to the phone's browser", () => {
    expect(allowEmbedNavigation(EMBED, { url: EMBED })).toBe(true);
    expect(mockOpen).not.toHaveBeenCalled();
    expect(allowEmbedNavigation(EMBED, { url: "https://www.google.com/maps/place/x" })).toBe(false);
    expect(mockOpen).toHaveBeenCalledWith("https://www.google.com/maps/place/x");
    expect(allowEmbedNavigation(EMBED, { url: "intent://maps#Intent;scheme=geo;end" })).toBe(false);
    expect(mockOpen).toHaveBeenCalledTimes(1);
    // A load inside the map's own frame is Google's redirect, not a tapped link.
    expect(allowEmbedNavigation(EMBED, { url: "https://www.google.com/maps/embed?x", isTopFrame: false })).toBe(true);
    expect(mockOpen).toHaveBeenCalledTimes(1);
  });

  it("lets a swipe that starts on the map scroll the page", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(
        <PropertyLocationSection title="Flat" address="a" location="b" nearbyPlaces={[]} mapEmbedUrl={EMBED} mapExternalUrl={EMBED} />,
      );
    });
    expect(tree.root.findByType(WebView).props.nestedScrollEnabled).toBeFalsy();
    act(() => tree.unmount());
  });

  // The address used to be laid over the map's corner, on top of Google's map-type button.
  it("writes the address under the map, not on top of it", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(
        <PropertyLocationSection title="Flat" address="26/1 Jafrabad" location="b" nearbyPlaces={[]} mapEmbedUrl={EMBED} mapExternalUrl={EMBED} />,
      );
    });
    const address = tree.root.findAllByType(Text).find((node) => node.props.children === "26/1 Jafrabad")!;
    expect(address).toBeDefined();
    for (let node: renderer.ReactTestInstance | null = address; node; node = node.parent) {
      expect((StyleSheet.flatten(node.props.style) as { position?: string } | undefined)?.position).not.toBe("absolute");
    }
    act(() => tree.unmount());
  });

  it("says the pin is approximate only when the listing has no coordinates", () => {
    const shown = (approximate: boolean) => {
      let tree!: renderer.ReactTestRenderer;
      act(() => {
        tree = renderer.create(
          <PropertyLocationSection title="Flat" address="a" location="b" nearbyPlaces={[]} mapEmbedUrl={EMBED} mapExternalUrl={EMBED} approximate={approximate} />,
        );
      });
      const text = JSON.stringify(tree.toJSON());
      act(() => tree.unmount());
      return text.includes("Approximate location");
    };
    expect(shown(true)).toBe(true);
    expect(shown(false)).toBe(false);
  });
});

/** "Thana: Mohammadpur" sent Google to Mohammadpur Police Station: thana also means police station. */
describe("the address searched on the map", () => {
  it("drops land-record labels and repeats, and keeps the place names", () => {
    expect(
      mapSearchQuery("26/1 Jafrabad, Rayerbazar Area, Mouza: Sarai Jafrabad, Thana: Mohammadpur, Dhaka", "Mohammadpur"),
    ).toBe("26/1 Jafrabad, Rayerbazar Area, Sarai Jafrabad, Mohammadpur, Dhaka, Bangladesh");
    expect(mapSearchQuery("Mouza: Nandipara (JL 1122), RS Plot 1122, Thana: Sobujbag, Dhaka", "")).toBe(
      "Nandipara, Sobujbag, Dhaka, Bangladesh",
    );
  });

  it("copes with a missing address or area", () => {
    expect(mapSearchQuery(undefined, "Gulshan, Dhaka")).toBe("Gulshan, Dhaka, Bangladesh");
    expect(mapSearchQuery("", "")).toBe("Bangladesh");
  });
});
