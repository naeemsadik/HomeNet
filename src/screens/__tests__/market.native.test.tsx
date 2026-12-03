import React from "react";
import renderer, { act } from "react-test-renderer";
import { StyleSheet, View } from "react-native";
import { MarketScreen } from "@/screens/MarketScreen";
import { radius } from "@/theme";

jest.mock("@/hooks/useResponsive", () => ({ useResponsive: () => ({ isPhone: true, width: 360, height: 800 }) }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("@/components/AppChrome", () => ({ AppChrome: ({ children }: { children: React.ReactNode }) => children }));
jest.mock("@/components/ui", () => {
  const { View: Box } = jest.requireActual("react-native");
  return {
    AppLink: ({ href, style, children }: { href: string; style: unknown; children: React.ReactNode }) => (
      <Box testID={href} style={style}>
        {children}
      </Box>
    ),
  };
});

describe("the Insights page", () => {
  // Buttons are rounded rectangles; pills are for tags and filter chips (docs/AGENT_RULES.md 2.1).
  it("draws its button and cards with the site's corners, not as a pill", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<MarketScreen />);
    });
    const corners = tree.root
      .findAllByType(View)
      .map((node) => (StyleSheet.flatten(node.props.style) as { borderRadius?: number } | undefined)?.borderRadius);
    const button = tree.root.findAllByType(View).find((node) => node.props.testID === "/buy")!;
    expect((StyleSheet.flatten(button.props.style) as { borderRadius: number }).borderRadius).toBe(radius.lg);
    expect(corners).not.toContain(radius.pill);
    expect(corners).not.toContain(radius.xl);
    act(() => tree.unmount());
  });

  it("does not spend a phone's width on the card's own padding", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<MarketScreen />);
    });
    const paddings = tree.root
      .findAllByType(View)
      .map((node) => (StyleSheet.flatten(node.props.style) as { padding?: number } | undefined)?.padding ?? 0);
    expect(Math.max(...paddings)).toBeLessThanOrEqual(20);
    act(() => tree.unmount());
  });
});
