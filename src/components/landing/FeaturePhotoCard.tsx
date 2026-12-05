import React, { memo, useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts, radius, webPointer } from "@/theme";
import type { PhotoFeatureItem } from "@/content/homeFeatureSections";
import { CardTitleLinkRow } from "./CardTitleLinkRow";

export interface FeaturePhotoCardProps {
  item: PhotoFeatureItem;
  /** Runs instead of following the link, for a card that has to do something first. */
  onOpen?: () => void;
  /** One column, where each card is as tall as its own text (the grid stretches them instead). */
  stacked?: boolean;
}

export const FeaturePhotoCard = memo(function FeaturePhotoCard({ item, onOpen, stacked }: FeaturePhotoCardProps) {
  const { t } = useTranslation();
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const isPointerDownRef = useRef(false);
  const pointerTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (pointerTimeoutRef.current) {
        clearTimeout(pointerTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === "web" && typeof window !== "undefined" && window.matchMedia) {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      setReduceMotion(mediaQuery.matches);
      const listener = (event: MediaQueryListEvent) => {
        setReduceMotion(event.matches);
      };
      if (typeof mediaQuery.addEventListener === "function") {
        mediaQuery.addEventListener("change", listener);
        return () => mediaQuery.removeEventListener("change", listener);
      } else if (typeof (mediaQuery as any).addListener === "function") {
        (mediaQuery as any).addListener(listener);
        return () => (mediaQuery as any).removeListener(listener);
      }
    } else if (Platform.OS !== "web") {
      AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
      const sub = AccessibilityInfo.addEventListener("reduceMotionChanged", setReduceMotion);
      return () => sub?.remove();
    }
  }, []);

  const isHoverSupported = () => {
    if (Platform.OS === "web" && typeof window !== "undefined" && window.matchMedia) {
      return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    }
    return false;
  };

  const handleHoverIn = () => {
    if (isHoverSupported()) {
      setIsHovered(true);
    }
  };

  const handleHoverOut = () => {
    setIsHovered(false);
  };

  const handlePressIn = () => {
    isPointerDownRef.current = true;
    setIsPressed(true);
  };

  const handlePressOut = () => {
    setIsPressed(false);
    if (pointerTimeoutRef.current) {
      clearTimeout(pointerTimeoutRef.current);
    }
    pointerTimeoutRef.current = setTimeout(() => {
      isPointerDownRef.current = false;
    }, 0);
  };

  const handleFocus = (e?: any) => {
    if (Platform.OS === "web") {
      const target = (e?.nativeEvent?.target ?? e?.currentTarget ?? e?.target) as
        | { matches?: (selector: string) => boolean }
        | undefined;
      const isKeyboardFocus =
        !isPointerDownRef.current &&
        (typeof target?.matches === "function"
          ? target.matches(":focus-visible")
          : typeof document !== "undefined" &&
            document.activeElement?.matches?.(":focus-visible")) === true;
      setIsFocused(isKeyboardFocus);
    } else {
      setIsFocused(true);
    }
  };

  const handleBlur = () => {
    if (pointerTimeoutRef.current) {
      clearTimeout(pointerTimeoutRef.current);
    }
    isPointerDownRef.current = false;
    setIsFocused(false);
  };

  const isRevealed = (isHovered || isFocused) && !reduceMotion;

  const title = t(item.titleKey);
  const description = t(item.descriptionKey);
  const badge = t(item.badgeKey);
  const ownHeight = stacked && styles.ownHeight;

  return (
    <Link
      asChild
      href={item.href}
      onPress={
        onOpen
          ? (event) => {
              event.preventDefault();
              onOpen();
            }
          : undefined
      }
    >
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={title}
        onBlur={handleBlur}
        onFocus={handleFocus}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={StyleSheet.flatten([styles.pressable, ownHeight, webPointer])}
      >
        <View
          style={[
            styles.card,
            ownHeight,
            (isHovered || isFocused) && styles.cardHovered,
            isFocused && styles.cardFocused,
            isPressed && styles.cardPressed,
          ]}
        >
          <View style={styles.imageContainer}>
            <Image
              accessibilityLabel={t(item.imageAltKey)}
              accessibilityIgnoresInvertColors
              cachePolicy="memory-disk"
              contentFit="cover"
              source={{ uri: item.imageSource }}
              style={[styles.image, isRevealed && styles.imageHovered]}
            />
            {/* Category badge pill in top-left */}
            <View aria-hidden={true} style={styles.badge}>
              <Text style={styles.badgeText}>{badge}</Text>
            </View>
          </View>

          <View style={[styles.body, ownHeight]}>
            <View style={styles.content}>
              <CardTitleLinkRow
                isInteractiveActive={isHovered || isFocused}
                standalone={false}
                title={title}
                titleStyle={styles.title}
              />
              <Text style={styles.description}>
                {description}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Link>
  );
});

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
    width: "100%",
    ...Platform.select({
      web: {
        outlineWidth: 0,
        outlineStyle: "none" as any,
        textDecorationLine: "none" as any,
        cursor: "pointer",
      },
    }),
  },
  ownHeight: {
    flexGrow: 0,
    flexShrink: 0,
    flexBasis: "auto",
  },
  card: {
    backgroundColor: colorTokens.surface,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    overflow: "hidden",
    flex: 1,
    width: "100%",
    minWidth: 280,
    position: "relative",
    ...Platform.select({
      web: {
        transitionProperty: "border-color, box-shadow",
        transitionDuration: "200ms",
        transitionTimingFunction: "ease-out",
      },
    }),
  },
  cardPressed: {
    opacity: 0.92,
  },
  cardHovered: {
    borderColor: colorTokens.brandBorder,
    ...Platform.select({
      web: {
        boxShadow: "0 6px 20px rgba(11, 26, 23, 0.08)",
      },
      default: {
        elevation: 3,
      },
    }),
  },
  cardFocused: {
    ...Platform.select({
      web: {
        outlineStyle: "solid",
        outlineWidth: 2,
        outlineColor: colorTokens.brand,
        outlineOffset: 2,
      },
    }),
  },
  imageContainer: {
    width: "100%",
    aspectRatio: 16 / 9,
    backgroundColor: colorTokens.surfaceSunken,
    position: "relative",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
    ...Platform.select({
      web: {
        transitionProperty: "transform",
        transitionDuration: "240ms",
        transitionTimingFunction: "ease-out",
      },
    }),
  },
  imageHovered: {
    transform: [{ scale: 1.03 }],
  },
  badge: {
    position: "absolute",
    top: 12,
    left: 12,
    zIndex: 2,
    backgroundColor: colorTokens.ink,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
    pointerEvents: "none",
    opacity: 1,
  },
  badgeText: {
    color: colorTokens.surface,
    fontSize: 11,
    fontFamily: fonts.headingBold,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  body: {
    padding: 20,
    flex: 1,
  },
  content: {
    gap: 8,
  },
  title: {
    fontSize: 18,
    lineHeight: 24,
    fontFamily: fonts.headingBold,
    fontWeight: "700",
    color: colorTokens.ink,
    letterSpacing: -0.3,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fonts.regular,
    color: colorTokens.muted,
  },
});
