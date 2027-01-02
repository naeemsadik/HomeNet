import React, { useRef, useState } from "react";
import { safeGoBack } from "@/lib/navigation";
import { View, StyleSheet, ActivityIndicator, Text } from "react-native";
import { confirmAction, notify } from "@/lib/alert";
import { useLocalSearchParams } from "expo-router";
import { AppChrome } from "@/components/AppChrome";
import { PropertyForm } from "../components/PropertyForm";
import { useUpdateProperty } from "../hooks/usePropertyMutations";
import type { Property } from "../types/property";
import type { UpsertPropertyDto } from "@/types/api";
import { useResponsive } from "@/hooks/useResponsive";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { colorTokens, fonts } from "@/theme";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchPropertyForViewer } from "../hooks/usePropertyDetail";
import { isOfflineError, toApiError } from "@/services/apiClient";
import { deletePropertyMedia, uploadPropertyMedia } from "@/services/propertyApi";
import type { UploadInput } from "@/services/upload";
import { MAX_VIDEOS, type FormVideo } from "../components/VideoUploader";
import { isListingPhoto, isListingVideo, listingVideos } from "@/features/property/utils/listingMedia";
import { hasEnoughPhotos, MIN_PHOTOS, savesWithFewPhotos } from "@/features/property/utils/photoRule";
import { applyPhotoEdits, MAX_PHOTOS, removalsToMakeRoom } from "@/features/property/utils/removedPhotos";
import { NotFoundScreen } from "@/screens/NotFoundScreen";
import { useAuthStore } from "@/stores/authStore";
import { showToast, useToastStore } from "@/lib/toast";

type StoredMedia = NonNullable<Property["media"]>[number];

/** No answer, or a gateway's 5xx: the API may have stored the file all the same. */
function mayBeStored(error: unknown): boolean {
  if (isOfflineError(error)) return false;
  const { status } = toApiError(error);
  return status === null || status === 408 || status >= 500;
}

export function PropertyEditScreen() {
  const { t, language } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isPhone } = useResponsive();
  const user = useAuthStore((s) => s.user);
  const hydrated = useAuthStore((s) => s.hydrated);
  const updateProperty = useUpdateProperty();
  const queryClient = useQueryClient();
  // One save is several requests; the form stays locked from the first to the last.
  const [saving, setSaving] = useState(false);

  const { data: propertyData, error: propertyError, isLoading } = useQuery({
    queryKey: ["property", id, "own"],
    // The owner's copy first: the public route hides a pending listing, and leaves out
    // the publishing flags this screen needs (go_live_on_approval, ready_to_publish).
    queryFn: () => fetchPropertyForViewer(id!, { ownFirst: true }),
    enabled: !!id,
  });

  // The media the form was opened with. The listing is read again while the form is open (after
  // a save, or on reconnecting); judged against that newer list, a file this form has just
  // uploaded looked like one its owner had taken out, and a second save deleted it.
  const [opened, setOpened] = useState<{ id: string; media: NonNullable<Property["media"]>; photoOptional: boolean } | null>(null);
  if (propertyData && opened?.id !== propertyData.id) {
    const media = propertyData.media ?? [];
    // Judged once, as opened: a first save can move a draft to pending, and its retry must still go through.
    setOpened({ id: propertyData.id, media, photoOptional: savesWithFewPhotos(propertyData, media.filter(isListingPhoto).length) });
  }
  const photos = (opened?.media ?? []).filter(isListingPhoto);
  const videos = listingVideos(opened?.media);
  // What this form has already sent and removed, so saving again after a failure does not repeat
  // it. Each sent file keeps its stored copy: `opened` does not have it, and the owner may still
  // take the file out of the form.
  const sent = useRef(new Map<UploadInput, StoredMedia | null>());
  const unanswered = useRef(new Map<UploadInput, "image" | "video">());
  const removed = useRef(new Set<string>());

  /** Finds the stored copies of files whose upload got no answer, so they are not sent twice. */
  const matchUnanswered = async (propertyId: string) => {
    if (!unanswered.current.size) return;
    const { media } = await fetchPropertyForViewer(propertyId, { ownFirst: true });
    const known = new Set([...(opened?.media ?? []), ...sent.current.values()].map((item) => item?.id));
    for (const [file, type] of [...unanswered.current]) {
      const stored = media?.find((item) => !known.has(item.id) && isListingVideo(item) === (type === "video"));
      if (!stored) continue;
      known.add(stored.id);
      sent.current.set(file, stored);
      unanswered.current.delete(file);
    }
  };
  const isOwner = Boolean(user && propertyData && user.id === propertyData.user_id);
  // A save sends a live listing, or one approved and held for its owner, back to review.
  const reviewNotice = propertyData?.status === "active" ? "offline" : propertyData?.ready_to_publish ? "held" : null;

  const handleSubmit = async (dto: UpsertPropertyDto, images: { uri: string; file?: Blob | File }[], formVideos: FormVideo[]) => {
    if (!id || !isOwner || saving) return;
    if (reviewNotice) {
      const confirmed = await confirmAction(
        t("property.editConfirmTitle"),
        t("property.editConfirmMessage", { title: propertyData?.title?.trim() || t("property.thisListing") }),
        { confirmLabel: t("property.editConfirmAction"), cancelLabel: t("common.cancel") },
      );
      if (!confirmed) return;
    }
    setSaving(true);
    try {
      const result = await updateProperty.mutateAsync({ id, dto });
      const propertyId = result.data?.id ?? id;

      // Together, so every new file is up before anything is removed: the API refuses to
      // remove a listing's last photo or video.
      const videoFiles = new Set<UploadInput | undefined>(formVideos.map((video) => video.file));
      // Videos take minutes on a slow line: say which file is going up.
      const newFiles = [...images, ...formVideos].filter((item) => item.file && !item.uri.startsWith("http")).length;
      let uploaded = 0;
      await matchUnanswered(propertyId);
      // Sent by an earlier, failed save and since taken out of the form: these go too.
      const inForm = new Set<UploadInput | undefined>([...images, ...formVideos].map((item) => item.file));
      const takenOut = [...sent.current].flatMap(([file, stored]) => (stored && !inForm.has(file) ? [stored] : []));
      const savedPhotos = [...photos, ...takenOut.filter(isListingPhoto)];
      const savedVideos = [...videos, ...listingVideos(takenOut)];
      try {
        await applyPhotoEdits<{ id: string; url: string }, UploadInput>({
          saved: [...savedPhotos, ...savedVideos],
          inForm: [...images, ...formVideos],
          first: [...removalsToMakeRoom(savedPhotos, images, MAX_PHOTOS), ...removalsToMakeRoom(savedVideos, formVideos, MAX_VIDEOS)],
          upload: async (file) => {
            const progress = { done: formatLocalizedNumber(uploaded, language), total: formatLocalizedNumber(newFiles, language) };
            showToast(t("wizard.validation.uploadProgress", progress), { durationMs: 600_000 });
            if (!sent.current.has(file)) {
              const type = videoFiles.has(file) ? "video" : "image";
              try {
                const { data } = await uploadPropertyMedia(propertyId, file, type);
                sent.current.set(file, data ?? null);
                unanswered.current.delete(file);
              } catch (error) {
                if (mayBeStored(error)) unanswered.current.set(file, type);
                throw error;
              }
            }
            uploaded += 1;
          },
          remove: async (item) => {
            if (removed.current.has(item.id)) return;
            await deletePropertyMedia(item.id).catch((error) => {
              // Already gone: an earlier try worked but its answer was lost.
              if (toApiError(error).status !== 404) throw error;
            });
            removed.current.add(item.id);
          },
        });
      } finally {
        if (newFiles) useToastStore.getState().dismiss();
      }
      // The photo requests skip the per-request refresh the hooks do; refresh once, now they are done.
      for (const queryKey of [["properties"], ["my-properties"], ["admin", "properties"], ["property", propertyId]]) {
        void queryClient.invalidateQueries({ queryKey });
      }

      // The API decides whether the save changed anything, so ask it what happened. A listing
      // sent for review is no longer public, and the save already worked, so a failed read is
      // not an error.
      const saved = reviewNotice ? await fetchPropertyForViewer(propertyId, { ownFirst: true }).catch(() => null) : null;
      const inReview = saved?.status === "pending";
      // A draft may be saved with too few photos, and so may a listing already waiting for review
      // (the API calls both "pending"). Neither can be approved like that, so say so.
      const message = hasEnoughPhotos(images.length)
        ? t(inReview ? "property.editInReview" : "property.updateSuccess")
        : t("property.updateNeedsPhotos", {
            min: formatLocalizedNumber(MIN_PHOTOS, language),
            count: formatLocalizedNumber(images.length, language),
          });
      notify(t("common.success"), message, { onConfirm: () => safeGoBack({ fallback: "/my-properties" }) });
    } catch (err: any) {
      notify(t("common.error"), toApiError(err).message);
    } finally {
      setSaving(false);
    }
  };

  if (isLoading || !hydrated) {
    return (
      <AppChrome active="sell">
        <View style={styles.center}>
          <ActivityIndicator color={colorTokens.primary} size="large" />
        </View>
      </AppChrome>
    );
  }

  if (propertyError || !propertyData) {
    return (
      <AppChrome active="sell">
        <View style={styles.center}>
          <Text style={styles.errorText}>
            {propertyError ? toApiError(propertyError).message : t("property.notFound")}
          </Text>
        </View>
      </AppChrome>
    );
  }

  // Least-privilege enforcement: only the authentic owner can edit a listing.
  if (!isOwner) {
    return <NotFoundScreen />;
  }

  const initialData: Partial<UpsertPropertyDto> = {
    title: propertyData.title,
    description: propertyData.description ?? undefined,
    type: propertyData.type,
    listing_type: propertyData.listing_type,
    price: propertyData.price,
    area_id: propertyData.area_id,
    address: propertyData.address ?? undefined,
    area_size: propertyData.area_size ?? undefined,
    area_unit: propertyData.area_unit ?? undefined,
    price_currency: propertyData.price_currency,
    location_lat: propertyData.location_lat ?? undefined,
    location_lng: propertyData.location_lng ?? undefined,
    amenities: propertyData.amenities ?? undefined,
    subtype: propertyData.subtype ?? undefined,
    virtual_tour_url: propertyData.virtual_tour_url ?? undefined,
    go_live_on_approval: propertyData.go_live_on_approval ?? true,
  };

  // The edit form shows every photo the listing has (see listingMedia.ts).
  const initialImages = photos.map((m) => ({ uri: m.url }));

  return (
    <AppChrome formPage active="sell">
      <View style={[styles.container, isPhone && styles.containerPhone]}>
        <PropertyForm
          key={propertyData.id}
          mode="edit"
          initialData={initialData}
          initialArea={propertyData.area ?? null}
          initialImages={initialImages}
          initialVideos={videos.map((video) => ({ uri: video.url }))}
          onSubmit={handleSubmit}
          onCancel={() => safeGoBack({ fallback: "/my-properties" })}
          reviewNotice={reviewNotice}
          photoOptional={opened?.photoOptional}
          loading={saving}
          error={updateProperty.error ? toApiError(updateProperty.error).message : null}
        />
      </View>
    </AppChrome>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E4EBE7",
  },
  containerPhone: {
    padding: 16,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  errorText: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colorTokens.textSecondary,
  },
});
