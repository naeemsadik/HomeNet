import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { AppLink } from "@/components/ui";
import { isSafeLinkUrl } from "@/lib/safeUrl";
import type { PropertyGuide } from "../types/news";

/**
 * A guide card as a real link, so a crawler can follow it: our own guides to
 * their page, a news item to its source in a new tab. A news address comes from
 * a feed, so one we would not open is shown as a plain card instead.
 */
export function GuideLink({
  guide,
  accessibilityLabel,
  children,
  hoverStyle,
  style,
}: {
  guide: Pick<PropertyGuide, "sourceType" | "sourceUrl" | "href">;
  accessibilityLabel: string;
  children: ReactNode;
  hoverStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}) {
  const news = guide.sourceType === "rss";
  const href = news ? guide.sourceUrl || guide.href : guide.href;
  if (news && !isSafeLinkUrl(href)) return <View style={style}>{children}</View>;

  return (
    <AppLink accessibilityLabel={accessibilityLabel} hoverStyle={hoverStyle} href={href} style={style}>
      {children}
    </AppLink>
  );
}
