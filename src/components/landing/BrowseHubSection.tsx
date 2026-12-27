import { StyleSheet, Text, View } from "react-native";
import type { ComponentType } from "react";
import { Car, Home, KeyRound, LandPlot, MapPin, SignpostBig, Store } from "@/components/icons";
import { AppLink } from "@/components/ui";
import { SEO_AREAS } from "@/content/areas";
import { useTranslation } from "@/i18n";
import { formatLocalizedNumber } from "@/i18n/dataTranslators";
import type { HubArea } from "@/lib/browseHub";
import { colors, fonts } from "@/theme";

type Icon = ComponentType<{ color?: string; size?: number; strokeWidth?: number }>;

/**
 * "Browse by type and area": plain links near the bottom of the homepage, at
 * every width, so Google's mobile crawler reaches the browse pages, the area
 * pages that have listings and the guides for each kind of space. The hero's
 * four tabs stay as they are.
 *
 * `areas` comes from the build (browseHub.ts): only area pages that had
 * listings, so the homepage never links an empty, noindexed page. Without it
 * (the app, or a visit that did not start on the homepage) the areas collapse
 * to one link to the full area index.
 */
const TYPE_LINKS: { key: "sale" | "rent" | "commercial" | "parking" | "land" | "billboard"; href: string; icon: Icon }[] = [
  { key: "sale", href: "/buy", icon: Home },
  { key: "rent", href: "/rent", icon: KeyRound },
  { key: "commercial", href: "/guides/shop-office-space-rent-dhaka", icon: Store },
  { key: "parking", href: "/guides/garage-car-parking-rent-dhaka", icon: Car },
  { key: "land", href: "/guides/buy-plot-land-bangladesh-checklist", icon: LandPlot },
  { key: "billboard", href: "/guides/billboard-advertising-space-rent-dhaka", icon: SignpostBig },
];

const AREA_NAMES = new Map(SEO_AREAS.map((area) => [area.slug, area]));

export function BrowseHubSection({ areas }: { areas?: HubArea[] }) {
  const { t, language } = useTranslation();
  const named = (areas ?? []).filter((area) => AREA_NAMES.has(area.slug));
  const groups = (["buy", "rent"] as const)
    .map((intent) => ({ intent, items: named.filter((area) => area.intent === intent) }))
    .filter((group) => group.items.length > 0);

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" aria-level={2} style={styles.title}>
        {t("home.browseHub.title")}
      </Text>
      <View style={styles.columns}>
        <View style={styles.column}>
          <Text style={styles.groupTitle}>{t("home.browseHub.byType")}</Text>
          {TYPE_LINKS.map(({ key, href, icon: LinkIcon }) => (
            <AppLink key={key} href={href} style={styles.row}>
              <LinkIcon color={colors.muted} size={18} strokeWidth={1.75} />
              <Text style={styles.rowText}>{t(`home.browseHub.types.${key}`)}</Text>
            </AppLink>
          ))}
        </View>
        <View style={styles.column}>
          <Text style={styles.groupTitle}>{t("home.browseHub.byArea")}</Text>
          {groups.map(({ intent, items }) => (
            <View key={intent} style={styles.areaGroup}>
              <Text style={styles.areaIntent}>{t(`home.browseHub.${intent}`)}</Text>
              {items.map((area) => {
                const info = AREA_NAMES.get(area.slug)!;
                const name = language === "bn" ? info.nameBn : info.name;
                return (
                  <AppLink
                    key={area.href}
                    accessibilityLabel={t(`home.browseHub.${intent}Label`, { area: name })}
                    href={area.href}
                    style={styles.row}
                  >
                    <Text style={styles.rowText}>{name}</Text>
                    <Text style={styles.count}>{formatLocalizedNumber(area.count, language)}</Text>
                  </AppLink>
                );
              })}
            </View>
          ))}
          <AppLink href="/areas" style={styles.row}>
            <MapPin color={colors.muted} size={18} strokeWidth={1.75} />
            <Text style={styles.rowText}>{t("home.browseHub.allAreas")}</Text>
          </AppLink>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { width: "100%", marginTop: 56, marginBottom: 24, gap: 16 },
  title: { color: colors.ink, fontFamily: fonts.headingExtraBold, fontSize: 24, letterSpacing: -0.4 },
  // Two columns side by side where there is room, stacked on a phone: the
  // wrap does it, so the server and the browser render the same tree.
  columns: { flexDirection: "row", flexWrap: "wrap", columnGap: 48, rowGap: 24 },
  column: { flexGrow: 1, flexBasis: 280, maxWidth: 520 },
  groupTitle: { color: colors.ink, fontFamily: fonts.bold, fontSize: 15, marginBottom: 4 },
  areaGroup: { marginBottom: 8 },
  areaIntent: { color: colors.muted, fontFamily: fonts.semiBold, fontSize: 13, marginTop: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  rowText: { flex: 1, color: colors.ink, fontFamily: fonts.medium, fontSize: 15, lineHeight: 22 },
  count: { color: colors.muted, fontFamily: fonts.regular, fontSize: 13, fontVariant: ["tabular-nums"] },
});
