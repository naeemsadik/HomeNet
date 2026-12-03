import React from "react";
import renderer, { act } from "react-test-renderer";
import { StyleSheet, Text, View } from "react-native";
import { PropertyCard } from "@/components/PropertyCard";

jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/hooks/useResponsive", () => ({ useResponsive: () => ({ isPhone: true, width: 390, height: 844 }) }));

const listing = {
  id: "p1",
  title: "Flat",
  price: 100,
  price_currency: "BDT",
  listing_type: "sale",
  is_verified: false,
  media: [{ id: "m1", url: "https://example.com/a.jpg", is_primary: true }],
};

/** The top offset of the "1/1" photo counter on the phone card. */
function counterTop(isVerified: boolean) {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(<PropertyCard property={{ ...listing, is_verified: isVerified } as never} />);
  });
  const text = tree.root.findAllByType(Text).find((node) => [node.props.children].flat().join("") === "1/1")!;
  let node = text.parent!;
  while (node.type !== View) node = node.parent!;
  const { top } = StyleSheet.flatten(node.props.style) as { top: number };
  act(() => tree.unmount());
  return top;
}

const luminance = (hex: string) =>
  [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return sum + weight * (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);

describe("small grey text on a phone result card", () => {
  // The old grey was about 2.9:1 on white, under the 4.5:1 minimum for small text.
  it("is readable for the listing's age and for a card with no photo", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(
        <PropertyCard property={{ ...listing, media: [], created_at: new Date().toISOString() } as never} />,
      );
    });
    const small = tree.root.findAllByType(Text).filter((node) => /no photo|today|ago|added/i.test([node.props.children].flat().join("")));
    expect(small.length).toBeGreaterThanOrEqual(2);
    for (const node of small) {
      const { color } = StyleSheet.flatten(node.props.style) as { color: string };
      expect(1.05 / (luminance(color) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
    act(() => tree.unmount());
  });
});

describe("the photo counter on a phone result card", () => {
  it("sits in the corner when there is no badge", () => {
    expect(counterTop(false)).toBe(10);
  });

  it("sits below the Verified badge instead of under it", () => {
    expect(counterTop(true)).toBeGreaterThanOrEqual(44);
  });
});
