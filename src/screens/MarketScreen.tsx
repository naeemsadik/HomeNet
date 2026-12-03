import { ArrowRight, ChartNoAxesCombined, MapPin, ShieldCheck } from "@/components/icons";
import { StyleSheet, Text, View } from "react-native";
import { AppChrome } from "@/components/AppChrome";
import { AppLink } from "@/components/ui";
import { useResponsive } from "@/hooks/useResponsive";
import { colorTokens, colors, fonts, radius } from "@/theme";
import { useTranslation } from "@/i18n";


export function MarketScreen() {
  const { t } = useTranslation();
  const { isPhone } = useResponsive();

  const planned = [
    {
      icon: MapPin,
      title: t("market.planned1Title"),
      copy: t("market.planned1Copy"),
    },
    {
      icon: ChartNoAxesCombined,
      title: t("market.planned2Title"),
      copy: t("market.planned2Copy"),
    },
    {
      icon: ShieldCheck,
      title: t("market.planned3Title"),
      copy: t("market.planned3Copy"),
    },
  ];

  return (
    <AppChrome active="market">
      <View style={[styles.container, isPhone && styles.containerPhone]}>
        <View style={[styles.card, isPhone && styles.cardPhone]}>
          <View style={styles.iconWell}>
            <ChartNoAxesCombined color={colors.greenOnLight} size={26} />
          </View>

          <Text style={[styles.title, isPhone && styles.titlePhone]}>
            {t("market.comingSoonTitle")}
          </Text>
          <Text style={styles.copy}>
            {t("market.comingSoonCopy")}
          </Text>

          <View style={[styles.plannedGrid, isPhone && styles.plannedGridPhone]}>
            {planned.map(({ icon: Icon, title, copy }) => (
              <View key={title} style={styles.plannedCard}>
                <Icon color={colors.greenOnLight} size={18} />
                <Text style={styles.plannedTitle}>{title}</Text>
                <Text style={styles.plannedCopy}>{copy}</Text>
              </View>
            ))}
          </View>

          <AppLink href="/buy" style={styles.cta}>
            <Text style={styles.ctaText}>{t("market.browseVerified")}</Text>
            <ArrowRight color={colorTokens.onBrand} size={16} />
          </AppLink>
        </View>
      </View>
    </AppChrome>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    paddingVertical: 48,
    alignItems: "center",
  },
  containerPhone: {
    paddingVertical: 24,
  },
  card: {
    width: "100%",
    maxWidth: 760,
    alignItems: "center",
    gap: 12,
    padding: 40,
    borderRadius: radius.card,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  // 40 on each side left the inner cards little over half of a phone's width.
  cardPhone: {
    padding: 20,
  },
  iconWell: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    backgroundColor: colors.greenLight,
    marginBottom: 4,
  },
  title: {
    color: colors.ink,
    fontFamily: fonts.headingExtraBold,
    fontSize: 28,
    letterSpacing: -0.5,
    textAlign: "center",
  },
  titlePhone: {
    fontSize: 22,
  },
  copy: {
    maxWidth: 520,
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
  },
  plannedGrid: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    marginTop: 20,
  },
  plannedGridPhone: {
    flexDirection: "column",
  },
  plannedCard: {
    flex: 1,
    gap: 6,
    padding: 18,
    borderRadius: radius.card,
    backgroundColor: colors.soft,
    borderWidth: 1,
    borderColor: colors.line,
  },
  plannedTitle: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
  plannedCopy: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    marginTop: 24,
    paddingHorizontal: 22,
    borderRadius: radius.lg,
    backgroundColor: colors.green,
  },
  ctaText: {
    color: colorTokens.onBrand,
    fontFamily: fonts.bold,
    fontSize: 14,
  },
});
