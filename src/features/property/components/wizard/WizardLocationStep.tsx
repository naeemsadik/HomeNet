import { MapPin } from "@/components/icons";
import { colorTokens } from "@/theme";
import { useRef, useState } from "react";
import { Platform, Pressable, Text, TextInput, View } from "react-native";
import { useTranslation } from "@/i18n";
import { useAllAreas } from "@/hooks/useAllAreas";
import { useResponsive } from "@/hooks/useResponsive";
import { resolveMapLink } from "@/services/mapApi";
import { areaCenterFor, type MapPoint } from "../../constants/areaCenters";
import { usePropertyWizardStore } from "../../stores/propertyWizardStore";
import { coordinateProblem } from "../../utils/coordinates";
import { parseMapLink } from "../../utils/mapLink";
import { usePlaceFromPin } from "../../hooks/usePlaceFromPin";
import { styles } from "../../screens/PropertyCreateWizard.styles";
import { AddressFromPinNotes, AreaFromPinNotes } from "../PinFillNotes";
import { LocationPicker } from "./LocationPicker";

const ON_WEB = Platform.OS === "web";

type LinkStatus = { kind: "idle" } | { kind: "reading" } | { kind: "ok" } | { kind: "error"; message: string };

/**
 * Step 3: the exact spot, then the address and area.
 *
 * Owners never see or type coordinates: they tap the map, use their device
 * location, or paste a Google Maps link. Whichever they use, the address and
 * area are then filled in from the pin so they have nothing else to enter;
 * both stay editable, and an owner's own entry is never overwritten.
 */
export function WizardLocationStep({ onOpenAreaPicker }: { onOpenAreaPicker: () => void }) {
  const { t } = useTranslation();
  const { isPhone } = useResponsive();
  const store = usePropertyWizardStore();
  const areas = useAllAreas();
  const areaItems = areas.data?.items;

  const shortLinkHelp = ON_WEB
    ? t("wizard.location.linkHelpWeb")
    : t("wizard.location.linkHelpMobile");

  // Where the map opens: the chosen neighbourhood, else Dhaka.
  const openAt = areaCenterFor(store.areaId, store.areaName, areaItems ?? []);

  // The pin follows the form, but only for a usable pair.
  const pin: MapPoint | null =
    store.locationLat !== null &&
    store.locationLng !== null &&
    coordinateProblem(store.locationLat, store.locationLng) === null
      ? { lat: store.locationLat, lng: store.locationLng }
      : null;

  const [linkText, setLinkText] = useState("");
  const [link, setLink] = useState<LinkStatus>({ kind: "idle" });
  const latestLink = useRef(0);

  /** The pin was placed, dragged or cleared on the map, or read from a link. */
  const handlePick = (next: MapPoint | null) => {
    if (next) place.pinMoved(next);
    store.setLocation({ locationLat: next?.lat ?? null, locationLng: next?.lng ?? null });
  };

  /** `final` is true when the owner has left the box, so an unreadable link is worth an error. */
  const readLink = async (text: string, final: boolean) => {
    const attempt = ++latestLink.current;
    if (!text.trim()) return setLink({ kind: "idle" });

    const result = parseMapLink(text);
    if (result.kind === "point") {
      handlePick(result.point);
      return setLink({ kind: "ok" });
    }
    if (result.kind === "short") {
      setLink({ kind: "reading" });
      try {
        const point = await resolveMapLink(result.url);
        if (attempt !== latestLink.current) return; // the owner has typed something else since
        handlePick(point);
        setLink({ kind: "ok" });
      } catch {
        if (attempt === latestLink.current) setLink({ kind: "error", message: shortLinkHelp });
      }
      return;
    }
    // Half-typed text isn't an error yet.
    setLink(final ? { kind: "error", message: result.message } : { kind: "idle" });
  };

  const place = usePlaceFromPin({
    pin,
    value: store,
    read: () => usePropertyWizardStore.getState(),
    write: (patch) => store.setLocation(patch),
  });

  const linkBox = (
    <View style={styles.formGroup}>
      <Text style={styles.formLabel}>{ON_WEB ? t("wizard.location.mapLinkWeb") : t("wizard.location.mapLinkMobile")}</Text>
      <TextInput
        accessibilityLabel={t("wizard.location.mapLinkAria")}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        onBlur={() => void readLink(linkText, true)}
        onChangeText={(text) => {
          setLinkText(text);
          void readLink(text, false);
        }}
        placeholder={t("wizard.location.mapLinkPlaceholder")}
        placeholderTextColor={colorTokens.subtle}
        style={styles.formInput}
        value={linkText}
      />
      {link.kind === "reading" ? <Text style={styles.formHelperText}>{t("wizard.location.readingLink")}</Text> : null}
      {link.kind === "ok" ? (
        <Text style={styles.locationLinkOk}>
          {ON_WEB ? t("wizard.location.linkOkWeb") : t("wizard.location.linkOkMobile")}
        </Text>
      ) : null}
      {link.kind === "error" ? <Text style={styles.locationLinkError}>{link.message}</Text> : null}
      {link.kind === "idle" ? (
        <Text style={styles.formHelperText}>
          {t("wizard.location.linkIdleHelp")}
        </Text>
      ) : null}
      {!ON_WEB && pin && link.kind !== "ok" ? <Text style={styles.locationLinkOk}>{t("wizard.location.locationSaved")}</Text> : null}
    </View>
  );

  return (
    <View style={styles.stepFormBody}>
      <LocationPicker onChange={handlePick} onPlaceSelected={place.placeSelected} openAt={openAt} value={pin} />

      {/* The map comes first on the website and the link is a second way in. The app has no map, so its link comes first. */}
      {ON_WEB ? null : linkBox}

      <View style={[styles.formRow, isPhone && styles.formRowPhone]}>
        <View style={[styles.formGroup, { flex: 1 }]}>
          <Text style={styles.formLabel}>{t("wizard.location.areaLabel")}</Text>
          <Pressable
            onPress={onOpenAreaPicker}
            style={({ pressed }) => [styles.formInput, styles.areaPickerButton, pressed && styles.pressed]}
          >
            <MapPin color={colorTokens.brandText} size={17} />
            <Text style={[styles.areaPickerText, !store.areaId && styles.areaPickerPlaceholder]}>
              {store.areaId
                ? [store.areaName, store.district].filter(Boolean).join(", ")
                : t("wizard.location.selectArea")}
            </Text>
          </Pressable>
          <AreaFromPinNotes place={place} hasArea={store.areaId !== ""} />
        </View>
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.formLabel}>{t("wizard.location.addressLabel")}</Text>
        <TextInput
          onChangeText={(v) => store.setLocation({ address: v })}
          placeholder={t("wizard.location.addressPlaceholder")}
          placeholderTextColor={colorTokens.subtle}
          style={styles.formInput}
          value={store.address}
        />
        <AddressFromPinNotes place={place} hasAddress={store.address.trim() !== ""} />
      </View>

      {ON_WEB ? linkBox : null}
    </View>
  );
}
