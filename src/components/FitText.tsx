import { useEffect, useRef, useState } from "react";
import { Platform, StyleSheet, Text, View, type LayoutChangeEvent, type TextProps, type TextStyle } from "react-native";

/** The size the hidden copy is set at. Large, so rounding barely moves the result. */
const MEASURE_SIZE = 100;
/** Kept back from the edge so a rounding difference never pushes the line to an ellipsis. */
const SAFETY = 0.998;
/** A browser reports layout widths in whole pixels, so the box can be this much narrower than said. */
const WEB_ROUNDING = Platform.OS === "web" ? 0.5 : 0;
/** Room above and below a web line, as a share of its size, for glyphs that leave the line box. */
const WEB_GLYPH_ROOM = 0.2;

/**
 * A one-line Text clips at its box, and line heights here are sized for Latin letters: Bangla vowel
 * signs and joined letters hang below them and were sliced off. The padding moves the clip edge
 * out; the equal negative margin keeps the line and everything around it where they were. The app
 * does not clip this way, so it is left alone.
 */
const glyphRoom = (size: number): TextStyle | null => {
  if (Platform.OS !== "web") return null;
  const room = Math.ceil(size * WEB_GLYPH_ROOM);
  return { paddingVertical: room, marginVertical: -room };
};

/**
 * One line of text, sized so it runs exactly from its box's left edge to its
 * right edge on any screen. A fixed font size left a different gap on the right
 * on every phone (and in each font the app or a browser happened to use), so a
 * left-aligned headline never lined up with the card under it.
 *
 * It lays out a hidden copy at a known size, reads its width, and scales the
 * visible text by the box width over that width. Letter spacing and line height
 * scale with it, so the proportions stay those of the given style. Until both
 * widths are known (the first frame, a server render) the style's own size shows.
 */
export function FitText({
  children,
  style,
  minFontSize = 16,
  maxFontSize = 96,
  noTranslate = false,
  wrapWhenTooLong = false,
  hideWhenTooLong = false,
  ...textProps
}: Omit<TextProps, "numberOfLines"> & {
  minFontSize?: number;
  maxFontSize?: number;
  /**
   * When even `minFontSize` is too big for one line, show the text at that size over two lines
   * instead of cutting it with "…". For short lines where both are better than tiny type.
   */
  wrapWhenTooLong?: boolean;
  /**
   * When even `minFontSize` is too big for one line, show nothing. For a secondary line (a
   * tagline) that must not grow the bar it sits in: two lines there squeezed the logo above it.
   */
  hideWhenTooLong?: boolean;
  /** Keep browser translation off this text (and its measuring copy), as NoTranslateText does. */
  noTranslate?: boolean;
}) {
  const boxRef = useRef<View>(null);
  useEffect(() => {
    if (!noTranslate || Platform.OS !== "web" || !boxRef.current) return;
    const el = boxRef.current as unknown as HTMLElement;
    el.setAttribute("translate", "no");
    el.classList.add("notranslate");
  }, [noTranslate]);

  const [boxWidth, setBoxWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);

  const flat = (StyleSheet.flatten(style) ?? {}) as TextStyle;
  const baseSize = flat.fontSize ?? 16;
  const lineRatio = flat.lineHeight ? flat.lineHeight / baseSize : undefined;
  const spacingRatio = (flat.letterSpacing ?? 0) / baseSize;

  const scaled = (size: number): TextStyle => ({
    fontSize: size,
    lineHeight: lineRatio ? Math.round(size * lineRatio) : undefined,
    letterSpacing: spacingRatio * size,
  });

  // The size that would make the line exactly as wide as the box, once both widths are known.
  const needed =
    boxWidth > 0 && textWidth > 0 ? ((MEASURE_SIZE * (boxWidth - WEB_ROUNDING)) / textWidth) * SAFETY : null;
  const tooLong = needed !== null && needed < minFontSize;
  const wraps = wrapWhenTooLong && tooLong;
  const hidden = hideWhenTooLong && tooLong;
  const fitted = needed === null ? baseSize : Math.min(maxFontSize, Math.max(minFontSize, needed));

  const onBox = (e: LayoutChangeEvent) => setBoxWidth(e.nativeEvent.layout.width);
  const onMeasure = (e: LayoutChangeEvent) => setTextWidth(e.nativeEvent.layout.width);

  return (
    <View onLayout={onBox} ref={boxRef} style={styles.box}>
      <Text
        {...textProps}
        // Glyph widths do not scale exactly with the font size on Android (the copy is measured at
        // 100, shown at about 30), so the worked-out size can still run a pixel or two past the edge,
        // and Android then cuts the line to "Find Your Dream With Tru…". The app lets the system take
        // the last pixel off instead. It only ever shrinks, from the size worked out here.
        adjustsFontSizeToFit={Platform.OS !== "web" && !wraps}
        numberOfLines={wraps ? 2 : 1}
        {...(hidden
          ? { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" as const, "aria-hidden": true }
          : null)}
        // No room for wrapped text: a two-line clamp would show the top of a third line in it.
        style={[style, scaled(fitted), styles.visible, hidden ? styles.hidden : !wraps && glyphRoom(fitted)]}
      >
        {children}
      </Text>
      {/* The measuring copy: clipped to nothing so it never shows or scrolls,
          and hidden from screen readers so the line is read once. */}
      <View
        accessibilityElementsHidden
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={styles.measureClip}
      >
        <View style={styles.measureRoom}>
          <Text onLayout={onMeasure} style={[style, scaled(MEASURE_SIZE), styles.measured]}>
            {children}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignSelf: "stretch" },
  visible: { textAlign: "left" },
  // Zero height, so it takes no room; the measuring copy keeps working, so it comes back when it fits.
  hidden: { height: 0, opacity: 0, overflow: "hidden" },
  measureClip: { position: "absolute", top: 0, left: 0, width: 0, height: 0, overflow: "hidden", opacity: 0 },
  // Room for the copy to run to its natural width without wrapping.
  measureRoom: { width: 10000, alignItems: "flex-start" },
  measured: { textAlign: "left" },
});
