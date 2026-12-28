import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from "react-native";
import { PRICE_ON_REQUEST, isPriceOnRequest, priceOnRequestLabel, useTranslation } from "@/i18n";
import { areaDisplayName } from "@/lib/allAreas";
import { Send, ArrowRight, ArrowLeft, Check, MapPin } from "@/components/icons";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { colorTokens, fonts, radius } from "@/theme";
import { FormFloatingInput } from "@/components/FormFloatingInput";
import { FormSelectField } from "@/components/FormSelectField";
import { ErrorBanner, AuthButton } from "@/components/AuthFormFields";
import { AreaPicker } from "@/components/AreaPicker";
import { ToggleRow } from "@/components/ToggleRow";
import type { MapPoint } from "../constants/areaCenters";
import { coordinateProblem } from "../utils/coordinates";
import { EditLocationFields } from "./EditLocationFields";
import { ImageUploader } from "./ImageUploader";
import { MediaQualityTips } from "./MediaQualityTips";
import { PhotoRequiredNote, revealInScroll } from "./PhotoRequirement";
import { hasEnoughPhotos } from "../utils/photoRule";
import { VideoUploader, type FormVideo } from "./VideoUploader";
import { MAX_PHOTOS } from "../utils/removedPhotos";
import { HOLIDAY_STAY_LABEL } from "../constants/holidayStay";
import {
  propertyFormSchema,
  PROPERTY_STEP_FIELDS,
  resolveListingAreaIdPayload,
  type PropertyFormData,
} from "@/lib/schemas/property";
import type { Area, UpsertPropertyDto } from "@/types/api";
import { goLivePatch } from "../utils/goLivePatch";
import { BILLBOARDS_ENABLED } from "@/lib/features";
import {
  billboardDraftFrom,
  billboardListingFields,
  billboardProblem,
  isBillboardListing,
  type BillboardProblem,
} from "@/features/billboard/billboard";
import { BillboardFields } from "@/features/billboard/components/BillboardFields";

interface PropertyFormProps {
  mode: "create" | "edit";
  initialData?: Partial<UpsertPropertyDto>;
  initialArea?: Area | null;
  initialImages?: { uri: string; file?: Blob | File }[];
  /** Edit only: the listing's saved videos. */
  initialVideos?: FormVideo[];
  onSubmit: (data: UpsertPropertyDto, images: { uri: string; file?: Blob | File }[], videos: FormVideo[]) => void;
  onCancel?: () => void;
  loading?: boolean;
  error?: string | null;
  /** Edit only: saving takes this listing offline for review (it is live, or approved and held). */
  reviewNotice?: "offline" | "held" | null;
  /** Edit only: a draft, which may be saved before it has a photo (photoRule.ts). */
  photoOptional?: boolean;
}

const STEPS = ["Details", "Location", "Features", "Images"] as const;

export function PropertyForm({
  mode,
  initialData,
  initialArea = null,
  initialImages = [],
  initialVideos = [],
  onSubmit,
  onCancel,
  loading = false,
  error = null,
  reviewNotice = null,
  photoOptional = false,
}: PropertyFormProps) {
  const { t, language } = useTranslation();
  // "Contact for price" is stored as price 1; the box is then locked.
  const [onRequest, setOnRequest] = useState(isPriceOnRequest(initialData?.price));
  const initialGoLive = initialData?.go_live_on_approval ?? true;
  const [goLiveOnApproval, setGoLiveOnApproval] = useState(initialGoLive);
  const [step, setStep] = useState(0);
  const [areaPickerVisible, setAreaPickerVisible] = useState(false);
  const [area, setArea] = useState<Area | null>(initialArea);
  const [areaCleared, setAreaCleared] = useState(false);
  const [savedPin] = useState<MapPoint | null>(() => {
    const [lat, lng] = [initialData?.location_lat, initialData?.location_lng];
    return typeof lat === "number" && typeof lng === "number" && coordinateProblem(lat, lng) === null ? { lat, lng } : null;
  });
  const [pin, setPin] = useState(savedPin);
  const [images, setImages] = useState<{ uri: string; file?: Blob | File }[]>(initialImages);
  const [videos, setVideos] = useState<FormVideo[]>(initialVideos);
  /** Save was pressed with no photo left (all removed, or an old listing that never had one). */
  const [photoMissing, setPhotoMissing] = useState(0);
  // A photo answers the note; forget the presses, so removing it later does not raise
  // the note again before Save is pressed.
  const [photosSeen, setPhotosSeen] = useState(images.length);
  if (images.length !== photosSeen) {
    setPhotosSeen(images.length);
    if (hasEnoughPhotos(images.length)) setPhotoMissing(0);
  }
  const scrollRef = useRef<ScrollView>(null);
  const photoNoteRef = useRef<View>(null);
  // The web scrolls to the note itself (PhotoRequiredNote).
  useEffect(() => {
    if (photoMissing > 0 && Platform.OS !== "web") revealInScroll(scrollRef.current, photoNoteRef.current);
  }, [photoMissing]);

  // A billboard for rent; one already listed with board facts keeps its own form even if the feature is switched off.
  const isBillboard =
    isBillboardListing(initialData) && (BILLBOARDS_ENABLED || Boolean(initialData?.amenities?.billboard));
  const [board, setBoard] = useState(() => billboardDraftFrom({ amenities: initialData?.amenities }));
  const [boardProblem, setBoardProblem] = useState<BillboardProblem | null>(null);

  const { control, handleSubmit, trigger, setValue, getValues, watch, formState: { errors } } = useForm<PropertyFormData>({
    resolver: zodResolver(propertyFormSchema) as Resolver<PropertyFormData>,
    defaultValues: {
      title: initialData?.title ?? "",
      description: initialData?.description ?? "",
      type: (initialData?.type as PropertyFormData["type"]) ?? "residential",
      listing_type: (initialData?.listing_type as PropertyFormData["listing_type"]) ?? "sale",
      price: isPriceOnRequest(initialData?.price)
        ? String(PRICE_ON_REQUEST)
        : initialData?.price
          ? String(initialData.price)
          : "",
      area_id: area?.id ?? initialData?.area_id ?? "",
      address: initialData?.address ?? "",
      bedrooms: initialData?.amenities?.bedrooms ? String(initialData.amenities.bedrooms) : "",
      bathrooms: initialData?.amenities?.bathrooms ? String(initialData.amenities.bathrooms) : "",
      area_size: initialData?.area_size ? String(initialData.area_size) : "",
    },
    mode: "onChange",
  });

  const handleNext = async () => {
    const stepFields = PROPERTY_STEP_FIELDS[step];
    if (stepFields) {
      const valid = await trigger(stepFields);
      if (!valid) return;
    }
    if (isBillboard && step === 2) {
      const problem = billboardProblem(board);
      setBoardProblem(problem);
      if (problem) return;
    }
    setStep((s) => s + 1);
  };

  /** The board's fields over whatever else the listing carries. */
  const boardPatch = () => {
    const { amenities, ...size } = billboardListingFields(board);
    return { ...size, amenities: { ...initialData?.amenities, facing: undefined, ...amenities } };
  };

  const onFormSubmit = (data: PropertyFormData) => {
    // `images` is what stays: the photos it opened with, less those removed, plus those added.
    // A video does not count.
    if (!photoOptional && !hasEnoughPhotos(images.length)) {
      setStep(3);
      setPhotoMissing((presses) => presses + 1);
      return;
    }
    const locationLat = pin?.lat ?? initialData?.location_lat;
    const locationLng = pin?.lng ?? initialData?.location_lng;
    const resolvedAreaId = resolveListingAreaIdPayload({
      areaId: data.area_id,
      locationLat,
      locationLng,
      areaCleared,
    });
    const dto: UpsertPropertyDto = {
      title: data.title.trim(),
      description: data.description?.trim() || undefined,
      type: data.type as UpsertPropertyDto["type"],
      subtype: initialData?.subtype,
      listing_type: data.listing_type as UpsertPropertyDto["listing_type"],
      price: Number(data.price),
      price_currency: initialData?.price_currency || "BDT",
      ...(resolvedAreaId !== undefined ? { area_id: resolvedAreaId } : {}),
      address: data.address?.trim() || undefined,
      area_size: data.area_size ? Number(data.area_size) : undefined,
      area_unit: initialData?.area_unit || "sqft",
      location_lat: locationLat,
      location_lng: locationLng,
      amenities: {
        ...initialData?.amenities,
        bedrooms: data.bedrooms ? Number(data.bedrooms) : undefined,
        bathrooms: data.bathrooms ? Number(data.bathrooms) : undefined,
      },
      ...(isBillboard ? boardPatch() : {}),
      virtual_tour_url: initialData?.virtual_tour_url,
      ...goLivePatch(mode, goLiveOnApproval, initialGoLive),
    };

    onSubmit(dto, images, videos);
  };

  // Said on the first step, so it is read before the work is done, and again before saving.
  const offlineNotice =
    mode === "edit" && reviewNotice ? (
      <View accessibilityRole="alert" style={styles.reviewNotice}>
        <Text style={styles.reviewNoticeTitle}>{t("property.editOfflineTitle")}</Text>
        <Text style={styles.reviewNoticeBody}>
          {t(reviewNotice === "held" ? "property.editHeldBody" : "property.editOfflineBody")}
        </Text>
      </View>
    ) : null;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "web" ? undefined : "padding"} style={styles.flex}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {/* Step Indicator */}
        <View style={styles.stepIndicator}>
          {STEPS.map((s, i) => {
            const stepTitle =
              s === "Details"
                ? t("wizard.form.steps.details")
                : s === "Location"
                ? t("wizard.form.steps.location")
                : s === "Features"
                ? t("wizard.form.steps.features")
                : t("wizard.form.steps.images");

            return (
              <View key={s} style={styles.stepItem}>
                <View style={[styles.stepDot, i <= step && styles.stepDotActive, i < step && styles.stepDotDone]}>
                  {i < step ? (
                    <Check color={colorTokens.onBrand} size={13} />
                  ) : (
                    <Text style={[styles.stepDotText, i <= step && styles.stepDotTextActive]}>{i + 1}</Text>
                  )}
                </View>
                <Text style={[styles.stepLabel, i === step && styles.stepLabelActive]}>{stepTitle}</Text>
                {i < STEPS.length - 1 && <View style={[styles.stepLine, i < step && styles.stepLineActive]} />}
              </View>
            );
          })}
        </View>

        <ErrorBanner message={error} />

        {/* Step Content */}
        {step === 0 && (
          <View style={styles.stepContent}>
            {offlineNotice}
            <Text style={styles.sectionTitle}>{t("wizard.form.detailsTitle")}</Text>
            <FormFloatingInput
              control={control}
              name="title"
              label={t("wizard.form.titleLabel")}
              autoCapitalize="words"
            />
            <FormFloatingInput
              control={control}
              name="description"
              label={t("wizard.form.descLabel")}
              multiline
            />
            {isBillboard ? null : (
              <View style={styles.row}>
                <View style={styles.halfField}>
                  <Text style={styles.fieldLabel}>{t("wizard.form.typeLabel")}</Text>
                  <FormSelectField
                    control={control}
                    name="type"
                    options={["residential", "commercial", "land", "parking"]}
                  />
                </View>
                <View style={styles.halfField}>
                  <Text style={styles.fieldLabel}>{t("wizard.form.listingLabel")}</Text>
                  <FormSelectField
                    control={control}
                    name="listing_type"
                    options={["sale", "rent", "short_let"]}
                    formatOption={(option) => (option === "short_let" ? HOLIDAY_STAY_LABEL : option)}
                  />
                </View>
              </View>
            )}
            {onRequest ? (
              <View aria-disabled={true} style={styles.priceLocked}>
                <Text style={styles.priceLockedLabel}>{t("wizard.form.priceLabel")}</Text>
                <Text style={styles.priceLockedValue}>{priceOnRequestLabel(language)}</Text>
              </View>
            ) : (
              <FormFloatingInput
                control={control}
                name="price"
                label={t(isBillboard ? "billboard.form.rent" : "wizard.form.priceLabel")}
                keyboardType="numeric"
              />
            )}
            <Pressable
              accessibilityLabel={priceOnRequestLabel(language)}
              accessibilityHint={t("wizard.details.contactForPriceHint")}
              accessibilityRole="checkbox"
              aria-checked={onRequest}
              onPress={() => {
                const next = !onRequest;
                setOnRequest(next);
                setValue("price", next ? String(PRICE_ON_REQUEST) : "", { shouldValidate: next });
              }}
              style={styles.priceOnRequestRow}
            >
              <View style={[styles.priceOnRequestBox, onRequest && styles.priceOnRequestBoxOn]}>
                {onRequest ? <Check color={colorTokens.ink} size={14} strokeWidth={3} /> : null}
              </View>
              <Text style={styles.priceOnRequestText}>{priceOnRequestLabel(language)}</Text>
            </Pressable>
          </View>
        )}

        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.sectionTitle}>{t("wizard.form.locationTitle")}</Text>
            <EditLocationFields
              area={area}
              areaId={watch("area_id")}
              address={watch("address") ?? ""}
              pin={pin}
              canClearPin={savedPin === null}
              onPinChange={setPin}
              read={() => ({ areaId: getValues("area_id"), address: getValues("address") ?? "" })}
              onFill={(patch, filledArea) => {
                if (patch.areaId !== undefined) {
                  setAreaCleared(false);
                  setArea(filledArea ?? null);
                  // Empty only until the moved pin is looked up: no error for that.
                  setValue("area_id", patch.areaId, { shouldValidate: patch.areaId !== "" });
                }
                if (patch.address !== undefined) setValue("address", patch.address, { shouldValidate: true });
              }}
              areaField={
                <>
                  <Text style={styles.fieldLabel}>{t("wizard.form.areaLabel")}</Text>
                  <Pressable onPress={() => setAreaPickerVisible(true)} style={styles.areaButton}>
                    <MapPin color={colorTokens.primary} size={18} />
                    <Text style={styles.areaButtonText}>{area ? areaDisplayName(area, language) : t("wizard.form.selectArea")}</Text>
                  </Pressable>
                  {errors.area_id && (
                    <Text style={styles.fieldError}>{errors.area_id.message}</Text>
                  )}
                </>
              }
              addressField={
                <FormFloatingInput
                  control={control}
                  name="address"
                  label={t("wizard.form.addressLabel")}
                  autoCapitalize="words"
                />
              }
            />
          </View>
        )}

        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.sectionTitle}>{t(isBillboard ? "billboard.facts.heading" : "wizard.form.featuresTitle")}</Text>
            {isBillboard ? (
              <BillboardFields
                draft={board}
                onChange={(patch) => {
                  setBoard((prev) => ({ ...prev, ...patch }));
                  setBoardProblem(null);
                }}
                problem={boardProblem}
              />
            ) : (
              <>
                <View style={styles.row}>
                  <View style={styles.halfField}>
                    <FormFloatingInput
                      control={control}
                      name="bedrooms"
                      label={t("wizard.form.bedrooms")}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.halfField}>
                    <FormFloatingInput
                      control={control}
                      name="bathrooms"
                      label={t("wizard.form.bathrooms")}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
                <FormFloatingInput
                  control={control}
                  name="area_size"
                  label={t("wizard.form.areaSizeSqft")}
                  keyboardType="numeric"
                />
              </>
            )}
          </View>
        )}

        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.sectionTitle}>{t("wizard.form.imagesTitle")}</Text>
            <MediaQualityTips showVideo={mode === "edit"} />
            <ImageUploader
              images={images}
              onAdd={(newImgs) => setImages((prev) => [...prev, ...newImgs])}
              onRemove={(idx) => setImages((prev) => prev.filter((_, i) => i !== idx))}
              maxImages={MAX_PHOTOS}
              // The API counts videos as media too, so a listing with one may lose its only photo.
              keepLast={mode === "edit" && reviewNotice !== null && videos.length === 0}
            />
            {/* Adding a photo answers the note. */}
            <PhotoRequiredNote attempt={photoMissing} noteRef={photoNoteRef} show={photoMissing > 0 && !hasEnoughPhotos(images.length)} />
            {mode === "edit" ? (
              <VideoUploader
                videos={videos}
                onAdd={(video) => setVideos((prev) => [...prev, video])}
                onRemove={(idx) => setVideos((prev) => prev.filter((_, i) => i !== idx))}
                keepLast={reviewNotice !== null && images.length === 0}
              />
            ) : null}
            {mode === "edit" ? (
              <View style={styles.reviewBox}>
                {offlineNotice}
                <Text style={styles.sectionTitle}>{t("property.approvalTitle")}</Text>
                <ToggleRow
                  label={t("property.goLiveLabel")}
                  hint={t(goLiveOnApproval ? "property.goLiveOnHint" : "property.goLiveOffHint")}
                  value={goLiveOnApproval}
                  onChange={setGoLiveOnApproval}
                />
              </View>
            ) : null}
          </View>
        )}

        {/* Navigation Buttons */}
        <View style={styles.navRow}>
          {step > 0 ? (
            <AuthButton
              label={t("wizard.form.back")}
              onPress={() => setStep((s) => s - 1)}
              variant="secondary"
              icon={ArrowLeft}
              style={styles.navBtn}
            />
          ) : onCancel ? (
            <AuthButton
              label={t("wizard.form.cancel")}
              onPress={onCancel}
              variant="secondary"
              style={styles.navBtn}
            />
          ) : (
            <View style={styles.navBtn} />
          )}

          {step < STEPS.length - 1 ? (
            <AuthButton
              label={t("wizard.form.next")}
              onPress={handleNext}
              icon={ArrowRight}
              style={styles.navBtn}
            />
          ) : (
            <AuthButton
              label={mode === "create" ? t("wizard.form.createProperty") : t("wizard.form.saveChanges")}
              onPress={handleSubmit(onFormSubmit as any)}
              loading={loading}
              disabled={loading}
              icon={Send}
              style={styles.navBtn}
            />
          )}
        </View>
      </ScrollView>
      <AreaPicker
        visible={areaPickerVisible}
        onClose={() => setAreaPickerVisible(false)}
        onSelect={(selected) => {
          if (!selected) {
            setAreaCleared(true);
            setArea(null);
            setValue("area_id", "", { shouldValidate: !pin });
            setAreaPickerVisible(false);
            return;
          }
          setAreaCleared(false);
          setArea(selected);
          setValue("area_id", selected.id, { shouldValidate: true });
          setAreaPickerVisible(false);
        }}
        selectedArea={area ?? initialArea}
        initialCity={area?.city ?? initialArea?.city ?? undefined}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  reviewBox: { gap: 16, marginTop: 8 },
  reviewNotice: {
    gap: 4,
    padding: 16,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.warningText,
    backgroundColor: colorTokens.warningSurface,
  },
  reviewNoticeTitle: { fontFamily: fonts.semiBold, fontSize: 15, color: colorTokens.warningText },
  reviewNoticeBody: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20, color: colorTokens.ink },
  priceLocked: {
    minHeight: 56,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colorTokens.divider,
    backgroundColor: "#ECEFEE",
    opacity: 0.75,
  },
  priceLockedLabel: { fontFamily: fonts.medium, fontSize: 12, color: colorTokens.muted },
  priceLockedValue: { fontFamily: fonts.semiBold, fontSize: 15, color: colorTokens.ink },
  priceOnRequestRow: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    alignSelf: "flex-start",
  },
  priceOnRequestBox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: "rgba(11,26,23,0.35)",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  priceOnRequestBoxOn: { backgroundColor: colorTokens.brand, borderColor: colorTokens.brand },
  priceOnRequestText: { fontFamily: fonts.semiBold, fontSize: 14, color: colorTokens.ink },
  scrollContent: { paddingBottom: 40 },
  stepIndicator: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    gap: 0,
  },
  stepItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colorTokens.backgroundAlt,
    borderWidth: 1.5,
    borderColor: colorTokens.divider,
  },
  stepDotActive: {
    backgroundColor: colorTokens.primary,
    borderColor: colorTokens.primary,
  },
  stepDotDone: {
    backgroundColor: colorTokens.brand,
    borderColor: colorTokens.brand,
  },
  stepDotText: {
    fontSize: 11,
    fontFamily: fonts.bold,
    color: colorTokens.textMuted,
  },
  stepDotTextActive: {
    color: colorTokens.onBrand,
  },
  stepLabel: {
    fontSize: 11,
    fontFamily: fonts.semiBold,
    color: colorTokens.textMuted,
  },
  stepLabelActive: {
    color: colorTokens.primary,
    fontFamily: fonts.bold,
  },
  stepLine: {
    width: 24,
    height: 2,
    backgroundColor: colorTokens.divider,
    marginHorizontal: 6,
  },
  stepLineActive: {
    backgroundColor: colorTokens.primary,
  },
  stepContent: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: fonts.extraBold,
    color: colorTokens.textPrimary,
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: fonts.bold,
    color: colorTokens.textPrimary,
    marginBottom: 6,
  },
  fieldError: {
    fontSize: 11,
    fontFamily: fonts.medium,
    color: colorTokens.error,
    marginTop: 4,
  },
  areaButton: {
    alignItems: "center",
    backgroundColor: colorTokens.backgroundAlt,
    borderRadius: 12,
    flexDirection: "row",
    gap: 10,
    minHeight: 48,
    paddingHorizontal: 16,
  },
  areaButtonText: {
    color: colorTokens.textPrimary,
    flex: 1,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  navRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 20,
  },
  navBtn: {
    flex: 1,
  },
});
