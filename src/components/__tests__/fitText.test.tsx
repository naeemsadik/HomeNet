import React from "react";
import { StyleSheet, Text, View } from "react-native";
import renderer, { act, type ReactTestRenderer } from "react-test-renderer";
import { FitText } from "@/components/FitText";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const layout = (width: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height: 40 } } });

function setup(props: Partial<React.ComponentProps<typeof FitText>> = {}) {
  let tree!: ReactTestRenderer;
  act(() => {
    tree = renderer.create(
      <FitText style={{ fontSize: 28, lineHeight: 33 }} {...props}>
        আস্থা নিয়ে স্বপ্ন খুঁজুন
      </FitText>,
    );
  });
  const texts = () => tree.root.findAllByType(Text);
  const visible = () =>
    StyleSheet.flatten(texts().find((t) => t.props.numberOfLines !== undefined)!.props.style) as Record<string, number>;
  const measure = (width: number) =>
    act(() => texts().find((t) => typeof t.props.onLayout === "function")!.props.onLayout(layout(width)));
  const box = (width: number) =>
    act(() => tree.root.findAllByType(View).find((n) => typeof n.props.onLayout === "function")!.props.onLayout(layout(width)));
  return { visible, measure, box };
}

describe("FitText in a browser", () => {
  // A one-line Text clips at its box. Bangla vowel signs and joined letters hang below a line box
  // sized for Latin letters, so the bottom of খুঁজুন was sliced off the home headline.
  it("leaves room above and below the line without moving anything around it", () => {
    for (const boxWidth of [288, 358, 408]) {
      const { visible, measure, box } = setup();
      measure(1160);
      box(boxWidth);
      const style = visible();
      expect(style.paddingVertical).toBeGreaterThanOrEqual(style.fontSize * 0.2);
      expect(style.marginVertical).toBe(-style.paddingVertical);
    }
  });

  // The browser reports whole pixels: a box 146.66 wide arrives as 147, and a line sized to 147
  // ran past it, so the header tagline ended in "…".
  it("stays inside a box whose width the browser rounded up", () => {
    const { visible, measure, box } = setup({ minFontSize: 8.9, maxFontSize: 10.5, style: { fontSize: 10.5, lineHeight: 13 } });
    measure(1474);
    box(147);
    expect((1474 * visible().fontSize) / 100).toBeLessThanOrEqual(146.5);
  });

  // A two-line clamp does not hide what falls in the padding, so a third line would peek through.
  it("adds no room to text that wraps onto two lines", () => {
    const { visible, measure, box } = setup({ minFontSize: 15, maxFontSize: 19, wrapWhenTooLong: true });
    measure(3000);
    box(200);
    expect(visible().paddingVertical).toBeUndefined();
    expect(visible().marginVertical).toBeUndefined();
  });

  it("takes no room when the line is hidden", () => {
    const { visible, measure, box } = setup({ minFontSize: 9, maxFontSize: 10.5, hideWhenTooLong: true });
    measure(3000);
    box(240);
    expect(visible().height).toBe(0);
    expect(visible().paddingVertical).toBeUndefined();
  });
});
