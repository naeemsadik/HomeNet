import { Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "@/i18n";
import { areaDisplayLabel } from "@/lib/allAreas";
import { colorTokens, fonts, radius, webPointer } from "@/theme";
import type { PlaceFromPin } from "../hooks/usePlaceFromPin";

/** Under the area box: where the area came from, and one-tap corrections. */
export function AreaFromPinNotes({ place, hasArea }: { place: PlaceFromPin; hasArea: boolean }) {
  const { t, language } = useTranslation();

  const fallbackMessage =
    place.resolveStatus === "outside_bangladesh"
      ? t("wizard.location.areaOutsideBangladesh")
      : place.resolveStatus === "unavailable"
        ? t("wizard.location.areaUnavailable")
        : place.resolveStatus === "rate_limited"
          ? t("wizard.location.areaRateLimited")
          : place.resolveStatus === "invalid_coords"
            ? t("wizard.location.areaInvalidCoords")
            : t("wizard.location.areaUndetermined");

  return (
    <>
      {place.areaFilled ? (
        <Text style={styles.filled}>
          {place.areaFrom === "nearest" ? t("wizard.location.areaNearest") : t("wizard.location.areaFromPin")}
        </Text>
      ) : place.lookedUp && !hasArea ? (
        <Text style={styles.note}>{fallbackMessage}</Text>
      ) : null}
      {place.suggestions.length > 0 ? (
        <View style={styles.choices}>
          <Text style={styles.note}>{t("wizard.location.areaNearby")}</Text>
          {place.suggestions.map((area) => {
            const label = areaDisplayLabel(area, place.areasById, language);
            return (
              <Pressable
                accessibilityLabel={t("areaPicker.selectArea", { name: label })}
                accessibilityRole="button"
                key={area.id}
                onPress={() => place.chooseArea(area)}
                style={[styles.choice, webPointer]}
              >
                <Text style={styles.choiceText}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </>
  );
}

/** Under the address box: what the pin filled in, or the map's address to use instead. */
export function AddressFromPinNotes({ place, hasAddress }: { place: PlaceFromPin; hasAddress: boolean }) {
  const { t } = useTranslation();
  return (
    <>
      {place.status === "looking" ? (
        <Text style={styles.note}>{t("wizard.location.lookingUpAddress")}</Text>
      ) : place.addressFilled ? (
        <Text style={styles.filled}>{t("wizard.location.addressFilled")}</Text>
      ) : place.lookedUp && !hasAddress ? (
        <Text style={styles.note}>
          {place.status === "failed" ? t("wizard.location.addressFailed") : t("wizard.location.addressNotFound")}
        </Text>
      ) : null}
      {place.mapAddress ? (
        <Pressable accessibilityRole="button" onPress={place.applyMapAddress} style={[styles.choice, webPointer]}>
          <Text style={styles.choiceText}>{t("wizard.location.useMapAddress", { address: place.mapAddress })}</Text>
        </Pressable>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  note: { marginTop: 2, fontFamily: fonts.regular, fontSize: 12, lineHeight: 18, color: colorTokens.muted },
  filled: { marginTop: 2, fontFamily: fonts.medium, fontSize: 12, lineHeight: 18, color: colorTokens.brandText },
  choices: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 6 },
  choice: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surface,
  },
  choiceText: { fontFamily: fonts.medium, fontSize: 13, color: colorTokens.body },
});
