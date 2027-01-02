import { useEffect, useState } from "react";
import { Image, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { AppLink } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { trackEvent } from "@/lib/analytics";
import { colorTokens, fonts, layout, radius, webPointer } from "@/theme";
import { SPONSORS, sponsorLink, sponsorsFor, type Sponsor, type SponsorPlacement } from "./sponsors";

interface Pick {
  sponsor: Sponsor | null;
}

/**
 * A space for one sponsor, always marked as sponsored. Website only: the Play
 * listing and the privacy policy both say the app shows no ads.
 *
 * Which sponsor it is depends on today's date and on chance, so it is chosen in
 * the browser. The exported page holds an empty box of the same height, and
 * nothing below it jumps. Between listings there is no offer of an empty space:
 * people came for homes, so without a sponsor nothing is shown there.
 */
export function SponsorSlot({
  placement,
  index = 0,
  wide = false,
  sponsors = SPONSORS,
  style,
}: {
  placement: SponsorPlacement;
  /** Which of the page's slots for this placement it is, so two of them differ. */
  index?: number;
  /** Picture beside the text instead of above it. */
  wide?: boolean;
  sponsors?: Sponsor[];
  style?: StyleProp<ViewStyle>;
}) {
  const { t, language } = useTranslation();
  const [pick, setPick] = useState<Pick | null>(null);
  useEffect(() => {
    const now = Date.now();
    const choices = sponsorsFor(placement, now, sponsors);
    // Each visit starts at another sponsor, and every slot on one page agrees on where it started.
    const start = Math.floor(now / 60_000);
    setPick({ sponsor: choices.length ? choices[(start + index) % choices.length] : null });
  }, [placement, index, sponsors]);

  if (Platform.OS !== "web") return null;
  const bn = language === "bn";
  const sponsor = pick?.sponsor;

  if (placement === "resultsInline" && !sponsor) return null;
  if (!pick) return <View style={[styles.card, wide ? styles.cardWide : styles.cardTall, styles.empty, style]} />;

  if (!sponsor) {
    return (
      <AppLink
        accessibilityLabel={`${t("sponsors.offerTitle")}. ${t("sponsors.offerText")}`}
        href="/professionals/advertise"
        style={[styles.card, wide ? styles.cardWide : styles.cardTall, styles.offer, wide && styles.offerWide, style]}
      >
        <View style={[styles.offerCopy, !wide && styles.centered]}>
          <Text style={[styles.title, bn && styles.titleBn, !wide && styles.centeredText]}>{t("sponsors.offerTitle")}</Text>
          <Text style={[styles.text, bn && styles.textBn, !wide && styles.centeredText]}>{t("sponsors.offerText")}</Text>
        </View>
        <Text style={[styles.more, bn && styles.textBn]}>{t("sponsors.offerLink")}</Text>
      </AppLink>
    );
  }

  return <SponsorCard placement={placement} sponsor={sponsor} style={style} wide={wide} />;
}

/** One sponsor. The whole card is the link, so the button in it is only its words. */
function SponsorCard({
  sponsor,
  placement,
  wide = false,
  style,
}: {
  sponsor: Sponsor;
  placement: SponsorPlacement;
  wide?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  const lang = bn ? "bn" : "en";
  const banner = !wide && placement !== "partners" ? sponsor.banner : undefined;
  const note = sponsor.note?.[lang];
  // "sponsored" tells Google the link is paid for; without it a paid link can count against the site.
  const link = { href: sponsorLink(sponsor), hrefAttrs: { target: "_blank", rel: "sponsored noopener noreferrer" } } as Record<string, unknown>;
  return (
    <Pressable
      accessibilityLabel={[`${t("sponsors.label")}: ${sponsor.name}`, sponsor.headline[lang], sponsor.text[lang], note, sponsor.button[lang]].filter(Boolean).join(". ")}
      accessibilityRole="link"
      onPress={() => trackEvent("sponsor_click", { sponsor: sponsor.id, placement })}
      {...link}
      style={({ pressed }) => [styles.card, wide && styles.cardWide, style, webPointer, pressed && styles.pressed]}
      testID={`sponsor-${placement}`}
    >
      <View style={[styles.picture, wide ? styles.pictureWide : banner ? styles.pictureBanner : styles.pictureLogo]}>
        <Image accessibilityElementsHidden resizeMode="contain" source={{ uri: banner ?? sponsor.logo }} style={styles.image} />
      </View>
      <View style={[styles.copy, !wide && styles.copyTop]}>
        <Text style={[styles.label, bn && styles.labelBn]}>{`${t("sponsors.label")} · ${sponsor.name}`}</Text>
        <Text style={[styles.title, bn && styles.titleBn]}>{sponsor.headline[lang]}</Text>
        <Text style={[styles.text, bn && styles.textBn]}>{sponsor.text[lang]}</Text>
        {note ? <Text style={[styles.label, bn && styles.labelBn]}>{note}</Text> : null}
        <Text style={[styles.button, bn && styles.textBn]}>{sponsor.button[lang]}</Text>
      </View>
    </Pressable>
  );
}

/** The smaller row low on the home page, for services that are not in Bangladesh. Shows all of them, or nothing. */
export function SponsorPartners({ sponsors = SPONSORS, style }: { sponsors?: Sponsor[]; style?: StyleProp<ViewStyle> }) {
  const { t, language } = useTranslation();
  const [shown, setShown] = useState<Sponsor[]>([]);
  useEffect(() => setShown(sponsorsFor("partners", Date.now(), sponsors)), [sponsors]);
  if (Platform.OS !== "web" || !shown.length) return null;
  return (
    <View style={[styles.partners, style]}>
      <Text accessibilityRole="header" aria-level={2} style={[styles.partnersTitle, language === "bn" && styles.partnersTitleBn]}>
        {t("sponsors.partnersTitle")}
      </Text>
      <View style={styles.partnersRow}>
        {shown.map((sponsor) => (
          <SponsorCard key={sponsor.id} placement="partners" sponsor={sponsor} style={styles.partner} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    overflow: "hidden",
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
    backgroundColor: colorTokens.surface,
  },
  cardWide: { minHeight: 122, flexDirection: "row", alignItems: "stretch" },
  cardTall: { minHeight: 340 },
  empty: { borderColor: "transparent", backgroundColor: "transparent" },
  offer: { justifyContent: "center", alignItems: "center", gap: 12, padding: 20, backgroundColor: colorTokens.backgroundAlt },
  offerWide: { flexWrap: "wrap", alignContent: "center", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 24 },
  offerCopy: { gap: 4, flexShrink: 1 },
  centered: { alignItems: "center" },
  centeredText: { textAlign: "center" },
  more: {
    minHeight: layout.touchTarget,
    lineHeight: layout.touchTarget,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colorTokens.brandText,
  },
  picture: { alignItems: "center", justifyContent: "center", backgroundColor: colorTokens.surface },
  pictureWide: { width: "30%", maxWidth: 240, minHeight: 96, padding: 12 },
  pictureBanner: { width: "100%", aspectRatio: 1200 / 630 },
  pictureLogo: { width: "100%", height: 84, padding: 16, paddingBottom: 4 },
  image: { width: "100%", height: "100%" },
  copy: { flex: 1, minWidth: 0, justifyContent: "center", gap: 2, paddingHorizontal: 16, paddingVertical: 12 },
  copyTop: { justifyContent: "flex-start" },
  label: { fontFamily: fonts.semiBold, fontSize: 12, lineHeight: 17, color: colorTokens.muted },
  labelBn: { lineHeight: 20 },
  title: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: colorTokens.ink },
  titleBn: { lineHeight: 27 },
  text: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colorTokens.muted },
  textBn: { lineHeight: 24 },
  button: { fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 20, marginTop: 6, color: colorTokens.brandText },
  partners: { width: "100%", gap: 12 },
  partnersTitle: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 25, color: colorTokens.ink },
  partnersTitleBn: { lineHeight: 30 },
  partnersRow: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  partner: { flexGrow: 1, flexShrink: 1, flexBasis: 260, width: "auto" },
  pressed: { opacity: 0.8 },
});
