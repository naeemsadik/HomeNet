import React from "react";
import renderer, { act } from "react-test-renderer";
import { StyleSheet, View } from "react-native";
import { MobileHeroSearchCard } from "@/components/MobileHeroSearchCard";

jest.mock("@/lib/features", () => ({ ...jest.requireActual("@/lib/features"), MESS_ENABLED: true }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/components/AreaPicker", () => ({ AreaPicker: () => null }));
jest.mock("@/components/AdvancedFiltersModal", () => ({ AdvancedFiltersModal: () => null }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

const style = (node: renderer.ReactTestInstance) => {
  const raw = node.props.style;
  return StyleSheet.flatten(typeof raw === "function" ? raw({ pressed: false }) : raw) ?? {};
};

/**
 * Four items share one row on a wide phone and wrap on a narrow one. Sized by their words alone,
 * the three tabs spread out while Shared living stayed 4 px from Holiday stay: gaps of 37, 37 and 4.
 * Each item takes an equal share of the spare room instead, so the gaps match at any width.
 */
describe("the home tab row", () => {
  it("shares the spare room between the four items equally", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<MobileHeroSearchCard />);
    });
    const tabs = tree.root.findAll((n) => n.props.accessibilityRole === "tab" && !!n.props.onPress);
    const link = tree.root.find((n) => n.props.accessibilityRole === "link" && n.props.accessibilityLabel === "Shared living");
    const tabList = tree.root.find((n) => n.type === View && n.props.accessibilityRole === "tablist");

    expect(tabs).toHaveLength(3);
    for (const tab of tabs) expect(style(tab).flexGrow).toBe(1);
    expect(style(link).flexGrow).toBe(1);
    // The three tabs' box takes three of the four shares.
    expect(style(tabList).flexGrow).toBe(3);
    act(() => tree.unmount());
  });
});
