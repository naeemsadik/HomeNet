import { pressedState } from "@/lib/a11yState";
import { Check } from "@/components/icons";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { priceOnRequestLabel, useTranslation } from "@/i18n";
import { useResponsive } from "@/hooks/useResponsive";
import { colorTokens, webPointer } from "@/theme";
import type { PropertyTypeConfig } from "../../constants/propertyCategories";
import { usePropertyWizardStore } from "../../stores/propertyWizardStore";
import { toWhatsAppFormat } from "../../utils/lister";
import { isBillboardForm, numericText, type BillboardProblem } from "@/features/billboard/billboard";
import { BillboardFields } from "@/features/billboard/components/BillboardFields";
import { styles } from "../../screens/PropertyCreateWizard.styles";

/** Step 2: price, area and the fields this property type needs. */
export function WizardDetailsStep({
  activeTypeConfig,
  boardProblem = null,
}: {
  activeTypeConfig: PropertyTypeConfig;
  /** What Next refused about a billboard, shown under its field. */
  boardProblem?: BillboardProblem | null;
}) {
  const { t, language } = useTranslation();
  const { isPhone } = useResponsive();
  const store = usePropertyWizardStore();
  const onRequest = store.priceOnRequest;
  // Ticked on a fresh form, since most owners use one number for both. On a
  // form that already has numbers, ticked only when WhatsApp really holds the
  // phone number: a listing with a phone and no WhatsApp opens unticked, so
  // the box never shows a WhatsApp number that will not be saved.
  const [sameAsPhone, setSameAsPhone] = useState<boolean>(() =>
    !store.phone.trim() && !store.whatsappNumber.trim()
      ? true
      : store.whatsappNumber !== "" && store.whatsappNumber === toWhatsAppFormat(store.phone),
  );

  const handleToggleSameAsPhone = () => {
    const next = !sameAsPhone;
    setSameAsPhone(next);
    // Ticking copies the phone over, even an empty one, so a WhatsApp number
    // typed earlier cannot hide behind the locked box and still be saved.
    if (next) store.setContact({ whatsappNumber: toWhatsAppFormat(store.phone) });
  };

  const priceSuffix = store.subtype === "short-let"
    ? t("wizard.details.perNightOrMo")
    : store.listingType === "rent"
    ? t("wizard.details.perMonth")
    : "";

  const priceOnRequestChoice = (
    <>
      <Pressable
        accessibilityLabel={priceOnRequestLabel(language)}
        accessibilityHint={t("wizard.details.contactForPriceHint")}
        accessibilityRole="checkbox"
        aria-checked={onRequest}
        onPress={() => store.setDetails({ priceOnRequest: !onRequest })}
        style={({ pressed }) => [styles.priceOnRequestRow, webPointer, pressed && styles.pressed]}
      >
        <View style={[styles.priceOnRequestBox, onRequest && styles.priceOnRequestBoxOn]}>
          {onRequest ? <Check color="#0B1A17" size={14} strokeWidth={3} /> : null}
        </View>
        <Text style={styles.priceOnRequestText}>{priceOnRequestLabel(language)}</Text>
      </Pressable>
      <Text style={styles.formHint}>{t("wizard.details.contactForPriceHint")}</Text>
    </>
  );

  return (
    <View style={styles.stepFormBody}>
      {isBillboardForm(store) ? (
        <>
          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>{t("billboard.form.rent")}</Text>
            <TextInput
              accessibilityLabel={t("billboard.form.rent")}
              aria-disabled={onRequest}
              editable={!onRequest}
              inputMode="decimal"
              onChangeText={(v) => store.setDetails({ price: numericText(v) })}
              placeholder={onRequest ? priceOnRequestLabel(language) : undefined}
              placeholderTextColor={colorTokens.muted}
              style={[styles.formInput, onRequest && styles.formInputLocked]}
              value={onRequest ? "" : store.price}
            />
            {priceOnRequestChoice}
          </View>
          <BillboardFields draft={store.billboard} onChange={store.setBillboard} problem={boardProblem} />
        </>
      ) : (
        <>
          {/* Price & Area Size Row */}
          <View style={[styles.formRow, isPhone && styles.formRowPhone]}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <View style={styles.formLabelRow}>
                <Text style={styles.formLabel}>
                  {t("wizard.details.priceLabel", { suffix: priceSuffix })}
                </Text>
              </View>
              {/* Ticked, the box is locked and shows the words buyers will see; the typed
                  price is kept underneath and comes back when the tick is removed. */}
              <TextInput
                accessibilityLabel={t("wizard.details.priceLabel", { suffix: priceSuffix })}
                aria-disabled={onRequest}
                editable={!onRequest}
                keyboardType="numeric"
                onChangeText={(v) => store.setDetails({ price: v })}
                placeholder={
                  onRequest
                    ? priceOnRequestLabel(language)
                    : store.subtype === "short-let"
                      ? t("wizard.details.pricePlaceholderShortLet")
                      : t("wizard.details.pricePlaceholderSale")
                }
                placeholderTextColor={onRequest ? "#5C6B66" : "#899790"}
                style={[styles.formInput, onRequest && styles.formInputLocked]}
                value={onRequest ? "" : store.price}
              />
              {priceOnRequestChoice}
            </View>

            <View style={[styles.formGroup, { flex: 1 }]}>
              <View style={styles.formLabelRow}>
                <Text style={styles.formLabel}>{t("wizard.details.areaSizeLabel")}</Text>
                {/* Area unit selector */}
                <View style={styles.unitSelectorRow}>
                  {activeTypeConfig.allowedUnits.map((u) => {
                    const isUnitSelected = (store.areaUnit || activeTypeConfig.defaultUnit) === u;
                    return (
                      <Pressable
                        key={u}
                        onPress={() => store.setDetails({ areaUnit: u })}
                        style={[
                          styles.unitPill,
                          isUnitSelected && styles.unitPillActive,
                          webPointer,
                        ]}
                      >
                        <Text
                          style={[
                            styles.unitPillText,
                            isUnitSelected && styles.unitPillTextActive,
                          ]}
                        >
                          {u}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
              <TextInput
                keyboardType="numeric"
                onChangeText={(v) => store.setDetails({ areaSize: v })}
                placeholder={
                  (store.areaUnit || activeTypeConfig.defaultUnit) === "katha"
                    ? t("wizard.details.areaPlaceholderKatha")
                    : t("wizard.details.areaPlaceholderSqft")
                }
                placeholderTextColor="#899790"
                style={styles.formInput}
                value={store.areaSize}
              />
            </View>
          </View>

          {/* Conditional fields based on PROPERTY_TYPES_SPECIFICATION */}
          {(activeTypeConfig.hasBedrooms ||
            activeTypeConfig.hasBathrooms ||
            activeTypeConfig.hasFloor ||
            activeTypeConfig.hasFacing) && (
            <View style={[styles.formRow, isPhone && styles.formRowPhone]}>
              {activeTypeConfig.hasBedrooms && (
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>{t("wizard.details.bedrooms")}</Text>
                  <TextInput
                    keyboardType="numeric"
                    onChangeText={(v) => store.setDetails({ bedrooms: v })}
                    placeholder="3"
                    placeholderTextColor="#899790"
                    style={styles.formInput}
                    value={store.bedrooms}
                  />
                </View>
              )}

              {activeTypeConfig.hasBathrooms && (
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>{t("wizard.details.bathrooms")}</Text>
                  <TextInput
                    keyboardType="numeric"
                    onChangeText={(v) => store.setDetails({ bathrooms: v })}
                    placeholder="3"
                    placeholderTextColor="#899790"
                    style={styles.formInput}
                    value={store.bathrooms}
                  />
                </View>
              )}

              {activeTypeConfig.hasFloor && (
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>{t("wizard.details.floorLevel")}</Text>
                  <TextInput
                    keyboardType="numeric"
                    onChangeText={(v) => store.setDetails({ floor: v })}
                    placeholder="7"
                    placeholderTextColor="#899790"
                    style={styles.formInput}
                    value={store.floor}
                  />
                </View>
              )}

              {activeTypeConfig.hasFacing && (
                <View style={[styles.formGroup, { flex: 1 }]}>
                  <Text style={styles.formLabel}>{t("wizard.details.facingDirection")}</Text>
                  <TextInput
                    onChangeText={(v) => store.setDetails({ facing: v })}
                    placeholder={t("wizard.details.facingPlaceholder")}
                    placeholderTextColor="#899790"
                    style={styles.formInput}
                    value={store.facing}
                  />
                </View>
              )}
            </View>
          )}

          {/* Type-Specific Amenities Checklist */}
          <View style={styles.formGroup}>
            <View style={styles.formLabelRow}>
              <Text style={styles.formLabel}>
                {t("wizard.details.amenitiesLabel", { category: activeTypeConfig.label })}
              </Text>
              <Text style={styles.formHint}>{t("wizard.details.amenitiesHint")}</Text>
            </View>
            <View style={styles.amenitiesWrap}>
              {activeTypeConfig.amenities.map((item) => {
                const isSelected = !!store.amenities[item.key];
                return (
                  <Pressable
                    key={item.key}
                    accessibilityLabel={item.label}
                    accessibilityRole="button"
                    {...pressedState(isSelected)}
                    onPress={() => store.toggleAmenity(item.key)}
                    style={[
                      styles.amenityPill,
                      isSelected && styles.amenityPillSelected,
                      webPointer,
                    ]}
                  >
                    {isSelected ? <Check color="#04cf92" size={14} /> : null}
                    <Text
                      style={[
                        styles.amenityPillText,
                        isSelected && styles.amenityPillTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </>
      )}

      <View style={styles.formGroup}>
        <View style={styles.formLabelRow}>
          <Text style={styles.formLabel}>
            {t("wizard.details.contactLabel")} <Text style={{ color: "#D4183D" }}>*</Text>
          </Text>
          <Text style={styles.formHint}>{t("wizard.details.contactHint")}</Text>
        </View>
        <TextInput
          accessibilityLabel={t("wizard.details.phoneLabel")}
          keyboardType="phone-pad"
          onChangeText={(phone) => {
            store.setContact({
              phone,
              ...(sameAsPhone ? { whatsappNumber: toWhatsAppFormat(phone) } : {}),
            });
          }}
          placeholder={t("wizard.details.phonePlaceholder")}
          placeholderTextColor="#899790"
          style={styles.formInput}
          value={store.phone}
        />

        {/* Clickbox / Checkbox: WhatsApp same as contact phone */}
        <Pressable
          accessibilityLabel={t("wizard.details.sameAsPhone")}
          accessibilityRole="checkbox"
          aria-checked={sameAsPhone}
          onPress={handleToggleSameAsPhone}
          style={({ pressed }) => [styles.sameAsPhoneRow, webPointer, pressed && styles.pressed]}
        >
          <View style={[styles.sameAsPhoneBox, sameAsPhone && styles.sameAsPhoneBoxOn]}>
            {sameAsPhone ? <Check color="#0B1A17" size={13} strokeWidth={3} /> : null}
          </View>
          <Text style={styles.sameAsPhoneText}>{t("wizard.details.sameAsPhone")}</Text>
        </Pressable>

        <TextInput
          accessibilityLabel={t("wizard.details.whatsappLabel")}
          aria-disabled={sameAsPhone}
          editable={!sameAsPhone}
          keyboardType="phone-pad"
          onChangeText={(whatsappNumber) => store.setContact({ whatsappNumber })}
          placeholder={t("wizard.details.whatsappPlaceholder")}
          placeholderTextColor="#899790"
          style={[styles.formInput, sameAsPhone && styles.formInputLocked]}
          // Always the stored number: what the box shows is what gets saved.
          value={store.whatsappNumber}
        />
      </View>
    </View>
  );
}
