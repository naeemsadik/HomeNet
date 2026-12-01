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

describe("the photo counter on a phone result card", () => {
  it("sits in the corner when there is no badge", () => {
    expect(counterTop(false)).toBe(10);
  });

  it("sits below the Verified badge instead of under it", () => {
    expect(counterTop(true)).toBeGreaterThanOrEqual(44);
  });
});
