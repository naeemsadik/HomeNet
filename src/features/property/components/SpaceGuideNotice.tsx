import { StyleSheet, Text, View } from "react-native";
import { ArrowRight } from "@/components/icons";
import { AppLink } from "@/components/ui";
import { spaceGuideFor } from "@/features/property/utils/spaceGuide";
import type { SearchFilters } from "@/features/property/utils/searchFilters";
import { useTranslation } from "@/i18n";
import { colorTokens, fonts } from "@/theme";

/**
 * Under "No matching properties", for a kind of space owners rarely list yet
 * (billboards, garages, shops, land): the guide for that space, and a way to
 * list one. Nothing for other searches.
 */
export function SpaceGuideNotice({ filters }: { filters: Pick<SearchFilters, "query" | "propertyType" | "purpose"> }) {
  const { t } = useTranslation();
  const guide = spaceGuideFor(filters);
  if (!guide) return null;
  return (
    <View style={styles.wrap}>
      <Text style={styles.body}>{t(`browse.spaceGuide.${guide.kind}.body`)}</Text>
      <View style={styles.links}>
        <AppLink href={guide.href} style={styles.link}>
          <Text style={styles.linkText}>{t(`browse.spaceGuide.${guide.kind}.link`)}</Text>
          <ArrowRight color={colorTokens.brandText} size={15} strokeWidth={2.2} />
        </AppLink>
        <AppLink href="/property/create" style={styles.link}>
          <Text style={styles.linkText}>{t("browse.spaceGuide.listYours")}</Text>
        </AppLink>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", gap: 4, marginTop: 8, maxWidth: 420 },
  body: { color: colorTokens.muted, fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, textAlign: "center" },
  links: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", columnGap: 20 },
  link: { flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44, paddingHorizontal: 4 },
  linkText: { color: colorTokens.brandText, fontFamily: fonts.semiBold, fontSize: 14.5, lineHeight: 22 },
});
