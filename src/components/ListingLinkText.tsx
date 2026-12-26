import type { MouseEvent, ReactNode } from "react";
import { Platform, Text, type StyleProp, type TextStyle } from "react-native";

/**
 * A card's heading as a real <a href> on the web. The card around it opens the
 * listing with router.push, which search engines cannot follow: they follow
 * only anchors. The whole card cannot be the anchor, because its Save button
 * would then open the listing too.
 *
 * A plain click is left to the card, so the app navigates in place. A ctrl,
 * cmd or shift click is left to the browser, which opens a new tab. The card is
 * the keyboard stop and has the full label, so the anchor is not a second one.
 */
export function ListingLinkText({
  href,
  children,
  style,
  numberOfLines,
}: {
  href: string;
  children: ReactNode;
  style?: StyleProp<TextStyle>;
  numberOfLines?: number;
}) {
  const anchor =
    Platform.OS === "web"
      ? {
          href,
          tabIndex: -1 as const,
          onClick: (event: MouseEvent) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) event.stopPropagation();
            else event.preventDefault();
          },
        }
      : null;
  return (
    <Text numberOfLines={numberOfLines} style={style} {...anchor}>
      {children}
    </Text>
  );
}
