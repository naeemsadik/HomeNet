import { currentState } from "@/lib/a11yState";
import { router, useIsFocused, useLocalSearchParams } from "expo-router";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Save,
  Send,
} from "@/components/icons";
import { useCallback, useEffect, useRef, useState } from "react";
import { formatLocalizedNumber, PRICE_ON_REQUEST, useTranslation } from "@/i18n";
import {
  ActivityIndicator,
  BackHandler,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { AreaPicker } from "@/components/AreaPicker";
import {
  useMarkAllRead,
  useNotifications,
  useUnreadCount,
} from "@/features/notification/hooks/useNotifications";
import { SellerShell } from "@/features/seller/components/SellerShell";
import { FormFooter } from "@/components/FormFooter";
import { useResponsive } from "@/hooks/useResponsive";
import { useAuthStore } from "@/stores/authStore";
import { isOfflineError, toApiError } from "@/services/apiClient";
import { getMyProperties } from "@/services/propertyApi";
import { inferAreaCity } from "@/lib/areaMatcher";
import { isTimeoutError } from "@/lib/queryClient";
import { checkPickedMedia, isTooLargeAfterPrep, prepareImageForUpload } from "@/lib/imagePrep";
import { isLowResolution } from "@/lib/photoResolution";
import { hasEnoughPhotos, photoCount } from "../utils/photoRule";
import { revealInScroll } from "../components/PhotoRequirement";
import { confirmAction, notify } from "@/lib/alert";
import type { UploadInput } from "@/services/upload";
import { colorTokens, webPointer } from "@/theme";
import { trackListPropertySubmit } from "@/lib/analytics";
import type { Area, PropertyType, UpsertPropertyDto } from "@/types/api";
import {
  PROPERTY_TYPE_CONFIGS,
  cleanCustomSubtype,
  initialSubtype,
  validateSubtype,
} from "../constants/propertyCategories";
import { contactProblem } from "../utils/contact";
import { coordinateProblem } from "../utils/coordinates";
import {
  useCreateProperty,
  useDeleteMedia,
  useSubmitForVerification,
  useUpdateProperty,
  useUploadMedia,
} from "../hooks/usePropertyMutations";
import { hasUnsavedEdits, hasWizardContent, usePropertyWizardStore } from "../stores/propertyWizardStore";
import { findTimedOutCreate } from "../utils/duplicateGuard";
import { DraftRestoredNotice, UploadIssuePanel } from "../components/wizard/WizardNotices";
import { BILLBOARD_SUBTYPE, billboardListingFields, billboardProblem, isBillboardForm } from "@/features/billboard/billboard";
import { styles } from "./PropertyCreateWizard.styles";
import { WizardBasicsStep } from "../components/wizard/WizardBasicsStep";
import { WizardDetailsStep } from "../components/wizard/WizardDetailsStep";
import { WizardLocationStep } from "../components/wizard/WizardLocationStep";
import { WizardMediaStep } from "../components/wizard/WizardMediaStep";
import { WizardReviewStep } from "../components/wizard/WizardReviewStep";
import { storedListingTypeFor } from "../utils/listingType";
import { uploadLocalMedia } from "../utils/localMedia";
import { toWhatsAppFormat } from "../utils/lister";

const MEDIA_PROBLEM_KEYS = {
  imageType: "wizard.validation.imagesAllowed",
  videoType: "wizard.validation.videosAllowed",
  imageSize: "wizard.validation.imageSizeLimit",
  videoSize: "wizard.validation.videoSizeLimit",
} as const;

/** Some photos did not upload; the panel lists them, so the save stops here. */
class PartialUploadError extends Error {
  constructor(public readonly cause: unknown) {
    super("Some media failed to upload");
    this.name = "PartialUploadError";
  }
}

export function PropertyCreateWizard() {
  const { t, language } = useTranslation();
  const { isPhone, isTablet, width } = useResponsive();
  const isNarrowPhone = isPhone && width <= 360;
  const store = usePropertyWizardStore();
  const params = useLocalSearchParams<{
    listing_type?: string;
    type?: string;
    subtype?: string;
  }>();

  const createPropertyMutation = useCreateProperty();
  const updatePropertyMutation = useUpdateProperty();
  const uploadMediaMutation = useUploadMedia();
  const deleteMediaMutation = useDeleteMedia();
  const submitMutation = useSubmitForVerification();
  const [searchQuery, setSearchQuery] = useState("");
  const [areaPickerVisible, setAreaPickerVisible] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  /** How many times Next or Submit was pressed with too few photos; the media step says so under the photos. */
  const [photoMissing, setPhotoMissing] = useState(0);
  const photos = photoCount(store.media);
  // Enough photos answer the note; forget the presses, so deleting it later does not raise
  // the note (and scroll to it) before Next or Submit is pressed again.
  const [photosSeen, setPhotosSeen] = useState(photos);
  if (photos !== photosSeen) {
    setPhotosSeen(photos);
    if (hasEnoughPhotos(photos)) setPhotoMissing(0);
  }
  const scrollRef = useRef<ScrollView>(null);
  const photoNoteRef = useRef<View>(null);
  /** Photos that failed in the last save: how many went, how many did not. */
  const [uploadIssue, setUploadIssue] = useState<{ uploaded: number; failed: number; total: number } | null>(null);
  /** When a create timed out without an answer; the server may still have made the listing. */
  const createAttemptRef = useRef<number | null>(null);
  const lastActionRef = useRef<"submit" | "draft">("submit");
  /** A picked photo is being scaled down; the add buttons wait. */
  const [preparingMedia, setPreparingMedia] = useState(false);

  // What the link asks for (e.g. from the homepage OwnerListPropertySection, or "List your billboard").
  const applyLink = useCallback(() => {
    if (!params.type || !(params.type in PROPERTY_TYPE_CONFIGS)) return;
    const typeKey = params.type as PropertyType;
    const cfg = PROPERTY_TYPE_CONFIGS[typeKey];
    const subtype = params.listing_type === "short_let" ? "short-let" : initialSubtype(cfg, params.subtype);
    const wizard = usePropertyWizardStore.getState();
    const isAnotherKind =
      (isBillboardForm({ type: typeKey, subtype }) && !isBillboardForm(wizard)) ||
      (typeKey === "parking" && wizard.type !== "parking");
    if (isAnotherKind) {
      if (wizard.propertyId) {
        // Another kind of listing, already on the server. With edits not sent yet it stays in the
        // form, and stays what it is: made a billboard or a garage here, the next save would overwrite it.
        // "Start fresh" on the notice applies the link.
        if (hasUnsavedEdits(wizard)) {
          usePropertyWizardStore.setState({ restoredDraft: true });
          return;
        }
        // All of it is in My Listings already.
        wizard.reset();
      }
      // Typed but never saved: kept, with the offer to start fresh.
      else if (hasWizardContent(wizard)) usePropertyWizardStore.setState({ restoredDraft: true });
    }
    wizard.setBasics({
      type: typeKey,
      ...(params.listing_type === "sale" || params.listing_type === "rent"
        ? { listingType: params.listing_type }
        : {}),
      // A holiday stay is "rent" in the form; it is saved as short_let (see storedListingTypeFor).
      ...(params.listing_type === "short_let" ? { listingType: "rent" as const } : {}),
      subtype,
      areaUnit: cfg.defaultUnit,
    });
  }, [params.type, params.listing_type, params.subtype]);

  // A draft saved on this device belongs to whoever wrote it.
  const userId = useAuthStore((s) => s.user?.id ?? null);
  useEffect(() => {
    if (!userId) return;
    const current = usePropertyWizardStore.getState();
    if (current.ownerId && current.ownerId !== userId) {
      current.reset();
      current.dismissRestoredDraft();
      applyLink();
    }
    usePropertyWizardStore.getState().setOwner(userId);
  }, [userId, applyLink]);

  // Photos still on the device are the one thing a reload loses (the typed
  // fields are saved as a draft), so only they make leaving worth a warning.
  const hasUnsentMedia = store.media.some((media) => media.file);
  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined" || !hasUnsentMedia) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [hasUnsentMedia]);

  // Android back: a step back inside the form, then a check before leaving
  // photos behind. Never while a save is running.
  // Only while the wizard is the screen in front: a hidden wizard under a
  // pushed screen must not catch that screen's back presses.
  const isFocused = useIsFocused();
  useEffect(() => {
    if (Platform.OS !== "android" || !isFocused) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      const state = usePropertyWizardStore.getState();
      if (state.isSubmitting) return true;
      if (state.currentStep > 1) {
        state.setCurrentStep((state.currentStep - 1) as 1 | 2 | 3 | 4);
        return true;
      }
      if (!state.media.some((media) => media.file)) return false;
      void confirmAction(t("wizard.leave.title"), t("wizard.leave.message"), {
        confirmLabel: t("wizard.leave.confirm"),
        cancelLabel: t("wizard.leave.stay"),
        destructive: true,
      }).then((leave) => {
        if (leave) router.canGoBack() ? router.back() : router.replace("/seller" as never);
      });
      return true;
    });
    return () => sub.remove();
  }, [t, isFocused]);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Live Notifications functionalities
  const { data: unreadCountData } = useUnreadCount();
  const unreadCount = unreadCountData?.data?.count ?? 0;
  const { data: notificationsData, isLoading: notificationsLoading } = useNotifications();
  const markAllReadMutation = useMarkAllRead();
  const notificationsList =
    notificationsData?.pages.flatMap((page) => page.data?.items ?? []) ?? [];

  // Applied at once, and again if this device's saved draft loads afterwards and covers it.
  useEffect(() => {
    applyLink();
    const { persist } = usePropertyWizardStore;
    if (!persist.hasHydrated()) return persist.onFinishHydration(applyLink);
  }, [applyLink]);

  // The billboard answer the banner is about, until it is put right.
  const boardProblem = isBillboardForm(store) ? billboardProblem(store.billboard) : null;
  const refusedBoardProblem =
    boardProblem && localError === t(`billboard.problem.${boardProblem}`) ? boardProblem : null;

  // The error banner sits at the top of the step card, so a user who has
  // scrolled down a long step would never see it otherwise.
  useEffect(() => {
    if (localError) scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, [localError]);
  // The web scrolls to the note itself (PhotoRequiredNote).
  useEffect(() => {
    if (photoMissing > 0 && Platform.OS !== "web") revealInScroll(scrollRef.current, photoNoteRef.current);
  }, [photoMissing]);

  const activeTypeConfig = PROPERTY_TYPE_CONFIGS[store.type] || PROPERTY_TYPE_CONFIGS.residential;

  const selectedArea: Area | null = store.areaId
    ? {
      id: store.areaId,
      name: store.areaName,
      city: store.district || null,
      parent_area_id: null,
    }
    : null;

  // Location comes before Details, so an owner can save a draft with just the place
  // and add the price and size once they know them.
  const steps = [
    { num: 1, title: t("wizard.steps.basics") },
    { num: 2, title: t("wizard.steps.location") },
    { num: 3, title: t("wizard.steps.details") },
    { num: 4, title: t("wizard.steps.media") },
    { num: 5, title: t("wizard.steps.review") },
  ];

  const buildDto = (): UpsertPropertyDto => {
    const trimmedAreaId = store.areaId?.trim() || "";
    return {
      ...(trimmedAreaId ? { area_id: trimmedAreaId } : {}),
      title: store.title.trim() || undefined,
    description: store.description.trim() || undefined,
    type: store.type,
    subtype: cleanCustomSubtype(store.subtype) || undefined,
    listing_type: storedListingTypeFor(store.listingType, cleanCustomSubtype(store.subtype) || undefined),
    price: store.priceOnRequest ? PRICE_ON_REQUEST : store.price ? Number(store.price) : undefined,
    price_currency: "BDT",
    area_size: store.areaSize ? Number(store.areaSize) : undefined,
    area_unit: store.areaUnit || activeTypeConfig.defaultUnit,
    location_lat: store.locationLat ?? undefined,
    location_lng: store.locationLng ?? undefined,
    address: store.address.trim() || undefined,
    amenities: {
      ...(activeTypeConfig.hasBedrooms && store.bedrooms ? { bedrooms: Number(store.bedrooms) } : {}),
      ...(activeTypeConfig.hasBathrooms && store.bathrooms ? { bathrooms: Number(store.bathrooms) } : {}),
      ...(activeTypeConfig.hasFloor && store.floor ? { floor: Number(store.floor) } : {}),
      ...(activeTypeConfig.hasFacing && store.facing ? { facing: store.facing.trim() } : {}),
      ...Object.fromEntries(
        Object.entries(store.amenities).map(([key, value]) => [key.toLowerCase().replaceAll(" ", "_"), value]),
      ),
    },
    virtual_tour_url: store.virtualTourUrl.trim() || undefined,
    phone: store.phone.trim() ? [store.phone.trim()] : undefined,
    whatsapp_number: toWhatsAppFormat(store.whatsappNumber) || undefined,
    status: "draft",
    // Its own size and facts replace the area, floor and amenities above.
    ...(isBillboardForm(store) ? { subtype: BILLBOARD_SUBTYPE, ...billboardListingFields(store.billboard) } : {}),
    };
  };

  /** Writes the listing to the API: the first time it creates it, after that it updates it. */
  const saveListing = async () => {
    let existingId = store.propertyId;
    // The last create timed out: it may have worked on the server. Adopt that
    // listing rather than make a second one.
    if (!existingId && createAttemptRef.current) {
      const recent = await getMyProperties({ limit: 10 }).catch(() => null);
      existingId = findTimedOutCreate(recent?.data?.items ?? [], store.title, createAttemptRef.current);
      if (existingId) store.setPropertyId(existingId);
    }
    let result;
    if (existingId) {
      try {
        result = await updatePropertyMutation.mutateAsync({ id: existingId, dto: buildDto() });
      } catch (error) {
        // The listing this draft remembers is gone (deleted from My Listings).
        // Forget it and create a new one instead of failing every save.
        if ((error as { status?: number | null }).status !== 404) throw error;
        store.setPropertyId(null);
        existingId = null;
        // Photos already uploaded belonged to the deleted listing; they will not
        // carry over to a new one, so drop them and ask for them again.
        const media = usePropertyWizardStore.getState().media;
        const onDevice = media.filter((item) => item.file);
        if (onDevice.length < media.length) {
          store.setMedia(onDevice);
          throw new Error(t("wizard.upload.photosLost"));
        }
      }
    }
    if (!result) {
      const attemptedAt = Date.now();
      try {
        result = await createPropertyMutation.mutateAsync(buildDto());
      } catch (error) {
        // No answer is not the same as "not created". An offline refusal never left the device.
        const status = (error as { status?: number | null }).status ?? null;
        if (!isOfflineError(error) && (isTimeoutError(error) || status === null)) {
          createAttemptRef.current ??= attemptedAt;
        }
        throw error;
      }
    }
    createAttemptRef.current = null;
    const propertyId = result.data?.id ?? existingId;
    if (!propertyId) throw new Error("The API did not return a property ID.");
    store.markSaved(propertyId, store);
    return propertyId;
  };

  const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(null);

  /** Uploads the photos and videos still on the device to the saved listing. */
  const uploadPendingMedia = async (propertyId: string) => {
    setUploadIssue(null);
    try {
      const outcome = await uploadLocalMedia(
        usePropertyWizardStore.getState().media,
        async (file, type, displayOrder) => {
          const response = await uploadMediaMutation.mutateAsync({ propertyId, file, type, displayOrder });
          if (!response.data) throw new Error("The API did not return uploaded media.");
          return response.data;
        },
        store.replaceMedia,
        (done, total) => setUploadProgress({ done, total }),
        (localId) => store.setMediaFailed(localId, true),
      );
      if (outcome.failedIds.length) {
        setUploadIssue({ uploaded: outcome.uploaded, failed: outcome.failedIds.length, total: outcome.total });
        throw new PartialUploadError(outcome.firstError);
      }
    } finally {
      setUploadProgress(null);
    }
  };

  /** The panel says what failed; the red banner would only repeat it. */
  const showSaveError = (error: unknown) => {
    if (error instanceof PartialUploadError) {
      setLocalError(isOfflineError(error.cause) ? toApiError(error.cause).message : null);
      return;
    }
    setLocalError(toApiError(error).message);
  };

  const retryFailedUploads = () => {
    void (lastActionRef.current === "draft" ? handleSaveDraft() : handleSubmit());
  };

  const validateStep = (step: number) => {
    if (step === 1) {
      const title = store.title.trim();
      const desc = store.description.trim();
      if (!title || !desc) {
        return t("wizard.validation.titleDescRequired");
      }
      if (title.length < 3 || title.length > 150) {
        return t("wizard.validation.titleLength");
      }
      if (/[<>{}\x00-\x1F]/.test(title)) {
        return t("wizard.validation.titleInvalid");
      }
      if (desc.length > 5000) {
        return t("wizard.validation.descLength");
      }
      if (/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(desc)) {
        return t("wizard.validation.descInvalid");
      }
      const subtypeProblem = validateSubtype(activeTypeConfig, store.subtype);
      if (subtypeProblem) return subtypeProblem;
    }
    if (step === 3) {
      const priceNum = Number(store.price);
      const areaNum = Number(store.areaSize);
      if (!store.priceOnRequest) {
        // 1 is what "Contact for price" is stored as, so a typed price must be above it.
        if (store.price.trim() === "" || !(priceNum > PRICE_ON_REQUEST)) {
          return t("wizard.validation.priceRequired");
        }
        if (!Number.isFinite(priceNum) || priceNum > 1_000_000_000_000) {
          return t("wizard.validation.priceMax");
        }
      }
      if (isBillboardForm(store)) {
        const problem = billboardProblem(store.billboard);
        if (problem) return t(`billboard.problem.${problem}`);
      } else if (!(areaNum > 0)) {
        return t("wizard.validation.areaPositive");
      } else if (!Number.isFinite(areaNum) || areaNum > 1_000_000) {
        return t("wizard.validation.areaMax");
      }
      const contact = contactProblem(store.phone, store.whatsappNumber);
      if (contact) return t(`wizard.validation.${contact}`);
    }
    if (step === 2) {
      const addr = store.address.trim();
      // The spot comes first on screen: the map pin, the device location or a Google Maps link.
      // Owners never type coordinates, and the address and area fill in from the pin.
      if (coordinateProblem(store.locationLat, store.locationLng) !== null) {
        return t("wizard.validation.pinRequired");
      }
      if (!addr) return t("wizard.validation.addressRequired");
      if (!store.areaId) return t("wizard.validation.areaRequired");
      if (addr.length > 300 || /[<>{}\x00-\x1F]/.test(addr)) {
        return t("wizard.validation.addressLength");
      }
    }
    return null;
  };


  const handleNext = async () => {
    if (store.currentStep === 4 && !hasEnoughPhotos(photos)) {
      setLocalError(null);
      setPhotoMissing((presses) => presses + 1);
      return;
    }
    const validationError = validateStep(store.currentStep);
    if (validationError) {
      setLocalError(validationError);
      return;
    }
    setLocalError(null);
    try {
      // Nothing is sent to the server here: the form stays on the device until Save draft or Submit.
      if (store.currentStep < 5) store.setCurrentStep((store.currentStep + 1) as 1 | 2 | 3 | 4 | 5);
    } catch (error) {
      setLocalError(toApiError(error).message);
    }
  };

  const handleBack = () => {
    if (store.currentStep > 1) {
      store.setCurrentStep((store.currentStep - 1) as any);
    }
  };

  const handleMobileBack = () => {
    if (store.currentStep > 1) {
      store.setCurrentStep((store.currentStep - 1) as any);
    } else {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.push("/seller" as never);
      }
    }
  };

  const handleSaveDraft = async () => {
    // A listing cannot be created without its area; everything else can wait.
    if (!store.areaId) {
      setLocalError(t("wizard.validation.draftNeedsArea"));
      return;
    }
    // Read live: a second tap can land before the disabled button re-renders.
    if (usePropertyWizardStore.getState().isSubmitting) return;
    lastActionRef.current = "draft";
    try {
      store.setIsSubmitting(true);
      setLocalError(null);
      const propertyId = await saveListing();
      // The draft keeps the photos picked so far, so they are not lost.
      await uploadPendingMedia(propertyId);
      notify(t("wizard.toast.draftSavedTitle"), t("wizard.toast.draftSavedMessage"), {
        confirmLabel: t("wizard.toast.viewMyListings"),
        onConfirm: () => {
          store.reset();
          router.replace("/my-properties" as never);
        },
      });
    } catch (error) {
      showSaveError(error);
    } finally {
      store.setIsSubmitting(false);
    }
  };

  const handlePickMedia = async (mediaType: "image" | "video") => {
    if (preparingMedia) return;
    const existingCount = store.media.filter((media) => media.mediaType === mediaType).length;
    const maxCount = mediaType === "image" ? 20 : 3;
    if (existingCount >= maxCount) {
      setLocalError(t(mediaType === "image" ? "wizard.media.limitReachedDesc" : "wizard.validation.videoLimit", { count: formatLocalizedNumber(maxCount, language) }));
      return;
    }
    // No permission request: the system photo picker needs none. On Android 11-12 the
    // request asked for WRITE_EXTERNAL_STORAGE, which cannot be granted there, and
    // blocked every upload.
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: [mediaType === "image" ? "images" : "videos"],
      quality: mediaType === "image" ? 0.85 : undefined,
    });
    if (result.canceled || !result.assets[0]) return;

    const asset = result.assets[0];
    const problem = checkPickedMedia({ ...asset, file: asset.file ?? undefined }, mediaType);
    if (problem) {
      setLocalError(t(MEDIA_PROBLEM_KEYS[problem]));
      return;
    }

    // Photos are scaled down here, once, so every later upload attempt is small.
    let file: UploadInput;
    if (mediaType === "image") {
      setPreparingMedia(true);
      try {
        file = await prepareImageForUpload({ ...asset, file: asset.file ?? undefined });
      } finally {
        setPreparingMedia(false);
      }
      if (isTooLargeAfterPrep(file)) {
        setLocalError(t(MEDIA_PROBLEM_KEYS.imageSize));
        return;
      }
    } else {
      file = asset.file ?? {
        uri: asset.uri,
        name: asset.fileName || "property.mp4",
        type: asset.mimeType || "video/mp4",
      };
    }
    // Kept on the device; it is uploaded when the listing is saved or submitted.
    setLocalError(null);
    store.addMedia({
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      url: asset.uri,
      displayOrder: store.media.length,
      mediaType,
      file,
      name: asset.fileName ?? undefined,
      lowRes: mediaType === "image" && isLowResolution(asset.width, asset.height),
    });
  };

  const handleDeleteMedia = async (mediaId: string) => {
    try {
      setLocalError(null);
      // Only a file that has been uploaded exists on the server.
      const item = store.media.find((media) => media.id === mediaId);
      if (item && !item.file && store.propertyId) {
        await deleteMediaMutation.mutateAsync({ mediaId, propertyId: store.propertyId });
      }
      store.removeMedia(mediaId);
    } catch (error) {
      setLocalError(toApiError(error).message);
    }
  };

  const handleSubmit = async () => {
    const errors = [validateStep(1), validateStep(2), validateStep(3)].filter(Boolean);
    if (errors.length) {
      setLocalError(errors[0] as string);
      return;
    }
    // A video alone does not count. Take the seller to the photos and say why there.
    if (!hasEnoughPhotos(photoCount(usePropertyWizardStore.getState().media))) {
      setLocalError(null);
      store.setCurrentStep(4);
      setPhotoMissing((presses) => presses + 1);
      return;
    }
    // Read live: a second tap can land before the disabled button re-renders.
    if (usePropertyWizardStore.getState().isSubmitting) return;
    lastActionRef.current = "submit";
    try {
      store.setIsSubmitting(true);
      setLocalError(null);
      // Write the listing, then its photos and videos, then send it for review.
      const propertyId = await saveListing();
      await uploadPendingMedia(propertyId);
      await submitMutation.mutateAsync(propertyId);
      trackListPropertySubmit({
        propertyId,
        purpose: store.listingType,
        propertyType: store.type,
        area: store.areaName || store.district || undefined,
        price: store.price ? Number(store.price) : undefined,
      });
      // Sent: the device copy of the draft is no longer needed.
      store.reset();
      notify(t("wizard.toast.submittedTitle"), t("wizard.toast.submittedMessage"), {
        confirmLabel: t("wizard.toast.viewMyListings"),
        onConfirm: () => {
          router.replace("/my-properties" as never);
        },
      });
    } catch (error) {
      showSaveError(error);
    } finally {
      store.setIsSubmitting(false);
    }
  };

  const logout = useAuthStore((s) => s.logout);
  const handleLogout = async () => {
    const confirmed = await confirmAction(t("wizard.logoutConfirm.title"), t("wizard.logoutConfirm.message"), {
      confirmLabel: t("wizard.logoutConfirm.confirm"),
      destructive: true,
    });
    if (!confirmed) return;
    logout();
    router.replace("/");
  };

  // Sidebar items - aligned with HomeNet standards (all seller tabs present)
  return (
    <SellerShell
      activeNav="create"
      onSearchQueryChange={setSearchQuery}
      scrollable={false}
      searchQuery={searchQuery}
      title={t("wizard.header.title")}
    >
      {/* Scrollable Wizard Body */}
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.workspaceScroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
          <View style={[styles.scrollBody, isPhone && styles.scrollBodyPhone, isNarrowPhone && styles.scrollBodyNarrow]}>
            {/* 5-Step Progress Stepper Bar */}
          <View style={styles.stepperContainer}>
            <View style={styles.stepperRow}>
              {/* Five equal slots, each circle at the centre of its own, so the steps sit evenly
                  across the page however long the labels are (the Bangla ones are much longer).
                  The line between two circles is one view, reaching back from each slot to the one before it. */}
              {steps.map((st, idx) => {
                const isDone = st.num < store.currentStep;
                const isCurrent = st.num === store.currentStep;

                return (
                  <View key={st.num} style={styles.stepSlot}>
                    {idx > 0 ? (
                      <View
                        style={[
                          styles.stepConnector,
                          st.num <= store.currentStep && styles.stepConnectorLineDone,
                        ]}
                      />
                    ) : null}

                    {/* Only a finished step can be pressed: it takes you back to it. */}
                    <Pressable
                      accessibilityLabel={st.title}
                      accessibilityRole="button"
                      aria-disabled={!isDone}
                      {...currentState(isCurrent, "step")}
                      disabled={!isDone}
                      onPress={() => store.setCurrentStep(st.num as 1 | 2 | 3 | 4 | 5)}
                      style={[
                        styles.stepCircle,
                        isDone && styles.stepCircleDone,
                        isCurrent && styles.stepCircleCurrent,
                        isDone && webPointer,
                      ]}
                    >
                      {isDone ? (
                        <Check color={colorTokens.onBrand} size={16} />
                      ) : (
                        <Text style={[styles.stepCircleText, isCurrent && styles.stepCircleTextCurrent]}>
                          {st.num}
                        </Text>
                      )}
                    </Pressable>

                    <Text
                      numberOfLines={2}
                      style={[
                        styles.stepLabelText,
                        isPhone && styles.stepLabelTextPhone,
                        (isDone || isCurrent) && styles.stepLabelTextActive,
                      ]}
                    >
                      {st.title}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Wizard Step Main Card */}
          <View style={[styles.stepCard, isPhone && styles.stepCardPhone, isNarrowPhone && styles.stepCardNarrow]}>
            {localError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorBannerText}>{localError}</Text>
              </View>
            ) : null}
            {store.restoredDraft && !store.isSubmitting ? (
              <DraftRestoredNotice
                onContinue={store.dismissRestoredDraft}
                onStartFresh={() => {
                  store.reset();
                  applyLink();
                  setUploadIssue(null);
                  setLocalError(null);
                }}
                updatedAt={store.draftUpdatedAt}
              />
            ) : null}
            {uploadIssue && !store.isSubmitting ? (
              <UploadIssuePanel
                failed={uploadIssue.failed}
                onRetry={retryFailedUploads}
                total={uploadIssue.total}
                uploaded={uploadIssue.uploaded}
              />
            ) : null}
            {uploadProgress ? (
              <Text accessibilityLiveRegion="polite" style={styles.formHelperText}>
                {t("wizard.validation.uploadProgress", { done: formatLocalizedNumber(uploadProgress.done, language), total: formatLocalizedNumber(uploadProgress.total, language) })}
              </Text>
            ) : null}
            {/* STEP 1: BASICS */}
            {store.currentStep === 1 && (
              <WizardBasicsStep activeTypeConfig={activeTypeConfig} />
            )}

            {/* STEP 2: LOCATION (Figma Node 56:2) */}
            {store.currentStep === 2 && (
              <WizardLocationStep onOpenAreaPicker={() => setAreaPickerVisible(true)} />
            )}

            {/* STEP 3: DETAILS */}
            {store.currentStep === 3 && (
              <WizardDetailsStep activeTypeConfig={activeTypeConfig} boardProblem={refusedBoardProblem} />
            )}

            {/* STEP 4: MEDIA (Figma Node 56:1219) */}
            {store.currentStep === 4 && (
              <WizardMediaStep
                isUploading={store.isSubmitting || preparingMedia}
                onDeleteMedia={handleDeleteMedia}
                onPickMedia={handlePickMedia}
                // Enough photos answer the note.
                photoMissing={photoMissing > 0 && !hasEnoughPhotos(photos)}
                photoPrompt={photoMissing}
                photoNoteRef={photoNoteRef}
              />
            )}

            {/* STEP 5: REVIEW */}
            {store.currentStep === 5 && (
              <WizardReviewStep activeTypeConfig={activeTypeConfig} />
            )}

            {/* Bottom Wizard Actions Navigation Bar */}
            <View style={[styles.wizardActionBar, isPhone && styles.wizardActionBarMobile]}>
              {/* On Desktop: Show Back only if step > 1 (desktop design preserved 100%) */}
              {/* On Mobile: Always show Back button (navigates back to previous step, or exits to dashboard on step 1) */}
              {isPhone ? (
                <Pressable
                  onPress={handleMobileBack}
                  style={({ pressed }) => [
                    styles.backBtn,
                    styles.backBtnMobile,
                    isNarrowPhone && styles.backBtnNarrow,
                    webPointer,
                    pressed && styles.pressed,
                  ]}
                >
                  <ChevronLeft color="#5C6B66" size={16} strokeWidth={2} />
                  <Text style={[styles.backBtnTextMobile, isNarrowPhone && styles.btnTextNarrow]}>{t("wizard.actions.back")}</Text>
                </Pressable>
              ) : store.currentStep > 1 ? (
                <Pressable
                  onPress={handleBack}
                  style={({ pressed }) => [styles.backBtn, webPointer, pressed && styles.pressed]}
                >
                  <ArrowLeft color="#0B1A17" size={16} />
                  <Text style={styles.backBtnText}>{t("wizard.actions.back")}</Text>
                </Pressable>
              ) : (
                <View />
              )}

              <View style={[styles.wizardRightActions, isPhone && styles.wizardRightActionsMobile, isNarrowPhone && styles.wizardRightActionsNarrow]}>
                {store.currentStep >= 3 ? (
                  <Pressable
                    disabled={store.isSubmitting}
                    onPress={() => void handleSaveDraft()}
                    style={({ pressed }) => [
                      styles.saveDraftBtn,
                      isPhone && styles.saveDraftBtnMobile,
                      isNarrowPhone && styles.saveDraftBtnNarrow,
                      webPointer,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Save color="#0B1A17" size={14} />
                    <Text style={[styles.saveDraftText, isPhone && styles.saveDraftTextMobile, isNarrowPhone && styles.btnTextNarrow]}>
                      {isNarrowPhone ? t("wizard.actions.save") : t("wizard.actions.saveDraft")}
                    </Text>
                  </Pressable>
                ) : null}

                {store.currentStep < 5 ? (
                  <Pressable
                    disabled={store.isSubmitting}
                    onPress={() => void handleNext()}
                    style={({ pressed }) => [
                      styles.nextBtn,
                      isPhone && styles.nextBtnMobile,
                      isNarrowPhone && styles.nextBtnNarrow,
                      webPointer,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text style={[styles.nextBtnText, isPhone && styles.nextBtnTextMobile, isNarrowPhone && styles.btnTextNarrow]}>{t("wizard.actions.next")}</Text>
                    <ChevronRight color={colorTokens.onBrand} size={15} strokeWidth={2} />
                  </Pressable>
                ) : (
                  <Pressable
                    disabled={store.isSubmitting}
                    onPress={() => void handleSubmit()}
                    style={({ pressed }) => [
                      styles.publishBtn,
                      isPhone && styles.publishBtnMobile,
                      isNarrowPhone && styles.publishBtnNarrow,
                      webPointer,
                      pressed && styles.pressed,
                    ]}
                  >
                    {store.isSubmitting ? (
                      <ActivityIndicator color={colorTokens.onBrand} size="small" />
                    ) : (
                      <Send color={colorTokens.onBrand} size={14} />
                    )}
                    <Text style={[styles.publishBtnText, isPhone && styles.publishBtnTextMobile, isNarrowPhone && styles.btnTextNarrow]}>
                      {isPhone ? t("wizard.actions.submit") : t("wizard.actions.submitVerification")}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          </View>
        </View>
        <FormFooter />
      </ScrollView>
      <AreaPicker
        visible={areaPickerVisible}
        onClose={() => setAreaPickerVisible(false)}
        selectedArea={selectedArea}
        initialCity={store.district || undefined}
        onSelect={(area) => {
          if (!area) return;
          store.setLocation({ areaId: area.id, areaName: area.name, district: inferAreaCity(area) ?? area.city ?? "" });
          setAreaPickerVisible(false);
          setLocalError(null);
        }}
      />
    </SellerShell>
  );
}
