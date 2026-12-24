import { StyleSheet, Text, View } from "react-native";
import { useTranslation, type TranslationKey } from "@/i18n";
import { colorTokens, fonts } from "@/theme";
import type { PlaceKind } from "../data/areaPlaces";
import { getAreaInsight } from "../utils/areaInsight";

export const PLACE_KIND_KEY: Record<PlaceKind, TranslationKey> = {
  metro: "valuation.area.kind.metro",
  rail: "valuation.area.kind.rail",
  hospital: "valuation.area.kind.hospital",
  university: "valuation.area.kind.university",
  shopping: "valuation.area.kind.shopping",
  park: "valuation.area.kind.park",
};

const perSqft = (amount: number) => `BDT ${amount.toLocaleString("en-IN")}`;

/** Within this many percent of the typical area, an area is called typical rather than dearer or cheaper. */
const ABOUT_TYPICAL_PCT = 5;

/** Why the area costs what it does: where its flats stand against other areas, and what is near it. */
export function AreaPriceReasons({ areaName }: { areaName: string }) {
  const { t, language } = useTranslation();
  const { price, vsTypicalPct, typical, rank, places } = getAreaInsight(areaName);
  if (!price && places.length === 0) return null;

  const standing =
    vsTypicalPct === null || typical === null
      ? null
      : Math.abs(vsTypicalPct) <= ABOUT_TYPICAL_PCT
        ? t("valuation.area.aboutTypical", { typical: perSqft(typical) })
        : t(vsTypicalPct > 0 ? "valuation.area.aboveTypical" : "valuation.area.belowTypical", {
            pct: Math.abs(vsTypicalPct),
            typical: perSqft(typical),
          });

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.title}>
        {t("valuation.area.title", { area: areaName })}
      </Text>

      {price ? (
        <>
          <Text style={styles.body}>
            {t("valuation.area.price", {
              median: perSqft(price.median),
              low: perSqft(price.p25),
              high: perSqft(price.p75),
              count: price.listings,
            })}
          </Text>
          {standing ? <Text style={styles.body}>{standing}</Text> : null}
          {rank ? (
            <Text style={styles.body}>{t("valuation.area.rank", { position: rank.position, of: rank.of })}</Text>
          ) : null}
        </>
      ) : null}

      {places.length > 0 ? (
        <>
          <Text style={styles.subtitle}>{t("valuation.area.nearbyTitle")}</Text>
          {places.map((place) => (
            <View key={place.kind} style={styles.row}>
              <View style={styles.place}>
                <Text style={styles.kind}>{t(PLACE_KIND_KEY[place.kind])}</Text>
                <Text style={styles.name}>{language === "bn" ? place.bn : place.en}</Text>
              </View>
              <Text style={styles.km}>{t("valuation.area.km", { km: String(place.km) })}</Text>
            </View>
          ))}
          <Text style={styles.note}>{t("valuation.area.nearbyNote")}</Text>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 32 },
  title: { marginBottom: 8, fontSize: 18, fontFamily: fonts.bold, color: colorTokens.ink },
  body: { marginTop: 4, fontSize: 14, lineHeight: 21, fontFamily: fonts.regular, color: colorTokens.body },
  subtitle: { marginTop: 20, marginBottom: 8, fontSize: 15, fontFamily: fonts.semiBold, color: colorTokens.ink },
  row: { minHeight: 44, paddingVertical: 8, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, borderTopWidth: 1, borderTopColor: colorTokens.divider },
  place: { flex: 1, minWidth: 0 },
  kind: { fontSize: 13, fontFamily: fonts.regular, color: colorTokens.muted },
  name: { fontSize: 14, fontFamily: fonts.medium, color: colorTokens.ink },
  km: { fontSize: 14, fontFamily: fonts.semiBold, color: colorTokens.ink },
  note: { marginTop: 8, fontSize: 13, lineHeight: 19, fontFamily: fonts.regular, color: colorTokens.muted },
});
