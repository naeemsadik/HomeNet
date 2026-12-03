import React from "react";
import renderer, { act } from "react-test-renderer";
import { StyleSheet, Text, View } from "react-native";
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
 * Wrapping the four items put "Shared living" alone on a second row on a 360 to 400 px phone, or on
 * any phone with a larger system font: the row looked broken and left a gap above the search box.
 * The four now always share ONE row in equal columns, and a long label wraps inside its own column.
 */
describe("the home tab row", () => {
  const render = () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<MobileHeroSearchCard />);
    });
    return tree;
  };

  it("never wraps: the three tabs and Shared living are four equal columns on one row", () => {
    const tree = render();
    const tabs = tree.root.findAll((n) => n.props.accessibilityRole === "tab" && !!n.props.onPress);
    const link = tree.root.find((n) => n.props.accessibilityRole === "link" && n.props.accessibilityLabel === "Shared living");
    const tabList = tree.root.find((n) => n.type === View && n.props.accessibilityRole === "tablist");
    const row = tabList.parent as renderer.ReactTestInstance;

    expect(tabs).toHaveLength(3);
    expect(style(row).flexDirection).toBe("row");
    expect(style(row).flexWrap).not.toBe("wrap");
    expect(style(tabList).flexWrap).not.toBe("wrap");
    for (const tab of tabs) {
      expect(style(tab).flex).toBe(1);
      expect(style(tab).minWidth).toBe(0);
    }
    expect(style(link).flex).toBe(1);
    expect(style(link).minWidth).toBe(0);
    // The three tabs' box takes three of the four shares.
    expect(style(tabList).flex).toBe(3);
    act(() => tree.unmount());
  });

  it("lets a long label wrap to two lines, and caps how far a large system font can grow it", () => {
    const tree = render();
    const labels = ["Buy", "Rent", "Holiday stay", "Shared living"].map((label) =>
      tree.root.find((n) => n.type === Text && n.props.children === label),
    );
    for (const text of labels) {
      expect(text.props.numberOfLines).toBe(2);
      expect(text.props.maxFontSizeMultiplier).toBeLessThanOrEqual(1.3);
    }
    act(() => tree.unmount());
  });
});
