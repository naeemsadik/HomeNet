import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { UploadInput } from "@/services/upload";
import { emptyBillboardDraft, isBillboardForm, type BillboardDraft } from "@/features/billboard/billboard";

type PropertyType = "residential" | "commercial" | "land" | "parking";
type ListingType = "sale" | "rent";

/**
 * A photo or video in the form. Until the listing is saved it lives on the
 * device: `file` holds it, `id` is a local one and `url` is a local preview.
 * Once uploaded, `file` is gone and `id` and `url` are the server's.
 */
export interface WizardMediaItem {
  id: string;
  url: string;
  displayOrder: number;
  mediaType: "image" | "video";
  file?: UploadInput;
  name?: string;
  /** The last upload of this local file failed; it is still on the device for a retry. */
  failed?: boolean;
  /** Under 800px on its longest side (photoResolution.ts): flagged softly, never blocked. */
  lowRes?: boolean;
}

export interface WizardState {
  // Basics
  title: string;
  type: PropertyType;
  subtype: string;
  listingType: ListingType;
  description: string;

  // Details
  price: string;
  /** "Contact for price": sent as price 1, and the typed price is ignored. */
  priceOnRequest: boolean;
  areaSize: string;
  areaUnit: "sqft" | "katha" | "bigha" | "sqm";
  bedrooms: string;
  bathrooms: string;
  floor: string;
  facing: string;
  amenities: Record<string, boolean>;
  /** Asked, and sent, only for a billboard (isBillboardForm). */
  billboard: BillboardDraft;
  /** The purpose and price choice a billboard replaced, put back if the owner picks another kind. */
  beforeBillboard: Pick<WizardState, "listingType" | "priceOnRequest"> | null;

  // Location
  district: string;
  areaId: string;
  areaName: string;
  address: string;
  locationLat: number | null;
  locationLng: number | null;

  // Media
  media: WizardMediaItem[];
  primaryMediaIndex: number;
  virtualTourUrl: string;

  // Contact
  phone: string;
  whatsappNumber: string;

  // Meta & Navigation
  propertyId: string | null;
  /** The typed fields as the server last took them, to tell a saved listing from one with edits since. */
  savedFields: string | null;
  currentStep: 1 | 2 | 3 | 4 | 5;
  isSubmitting: boolean;
  /** Who the saved draft belongs to, so another account on this device never sees it. */
  ownerId: string | null;
  /** When the form last changed, for "Draft from ..." and to tell an empty form from a draft. */
  draftUpdatedAt: number | null;
  /** Set when this session opened with a draft from an earlier visit. */
  restoredDraft: boolean;

  // Actions
  setBasics: (data: Partial<Pick<WizardState, "title" | "type" | "subtype" | "listingType" | "description" | "price" | "areaSize" | "areaUnit" | "areaId" | "areaName" | "address">>) => void;
  setDetails: (data: Partial<Pick<WizardState, "price" | "priceOnRequest" | "areaSize" | "areaUnit" | "bedrooms" | "bathrooms" | "floor" | "facing">>) => void;
  setBillboard: (data: Partial<BillboardDraft>) => void;
  setLocation: (data: Partial<Pick<WizardState, "district" | "areaId" | "areaName" | "address" | "locationLat" | "locationLng">>) => void;
  setMedia: (media: WizardMediaItem[]) => void;
  addMedia: (item: WizardMediaItem) => void;
  removeMedia: (id: string) => void;
  /** Swaps a local item for what the server stored. */
  replaceMedia: (id: string, item: WizardMediaItem) => void;
  setPrimaryMedia: (index: number) => void;
  setAmenities: (amenities: Record<string, boolean>) => void;
  toggleAmenity: (key: string) => void;
  setVirtualTourUrl: (url: string) => void;
  setContact: (data: Partial<Pick<WizardState, "phone" | "whatsappNumber">>) => void;
  setPropertyId: (id: string | null) => void;
  /** Records that the server took these fields: what was sent, not what has been typed since. */
  markSaved: (id: string, sent: DraftFields) => void;
  setCurrentStep: (step: 1 | 2 | 3 | 4 | 5) => void;
  setIsSubmitting: (v: boolean) => void;
  /** Marks a local file whose upload failed, or clears the mark. */
  setMediaFailed: (id: string, failed: boolean) => void;
  setOwner: (id: string | null) => void;
  dismissRestoredDraft: () => void;
  reset: () => void;
  /** Sign-out: forget the draft and its owner, on the device as well as in memory. */
  clearDraft: () => void;
}

const initialState = {
  title: "",
  type: "residential" as PropertyType,
  subtype: "apartment",
  listingType: "sale" as ListingType,
  description: "",

  price: "",
  priceOnRequest: false,
  areaSize: "",
  areaUnit: "sqft" as const,
  bedrooms: "",
  bathrooms: "",
  floor: "",
  facing: "",
  amenities: {} as Record<string, boolean>,
  billboard: emptyBillboardDraft,
  beforeBillboard: null as Pick<WizardState, "listingType" | "priceOnRequest"> | null,

  district: "",
  areaId: "",
  areaName: "",
  address: "",
  locationLat: null,
  locationLng: null,

  media: [] as WizardMediaItem[],
  primaryMediaIndex: 0,
  virtualTourUrl: "",

  phone: "",
  whatsappNumber: "",

  propertyId: null as string | null,
  savedFields: null as string | null,
  currentStep: 1 as 1 | 2 | 3 | 4 | 5,
  isSubmitting: false,
  ownerId: null as string | null,
  draftUpdatedAt: null as number | null,
  restoredDraft: false,
};

/** The fields a seller types; a change to any of them makes the form a draft. */
const DRAFT_FIELDS = [
  "title", "description", "price", "areaSize", "bedrooms", "bathrooms", "floor", "facing",
  "district", "areaId", "address", "locationLat", "locationLng", "phone", "whatsappNumber",
  "virtualTourUrl", "media", "amenities", "priceOnRequest", "type", "subtype", "listingType", "areaUnit", "billboard",
] as const;

type DraftFields = Pick<WizardState, (typeof DRAFT_FIELDS)[number]>;

/** Photos are left out: they are sent on their own, after the fields. */
const fieldsKey = (state: DraftFields) =>
  JSON.stringify(DRAFT_FIELDS.filter((key) => key !== "media").map((key) => state[key]));

/**
 * Whether the form holds something the server does not have. A draft from an app
 * version that did not record what it sent counts as edited: nothing says it is safe to drop.
 */
export function hasUnsavedEdits(state: DraftFields & Pick<WizardState, "savedFields">): boolean {
  return state.savedFields !== fieldsKey(state) || state.media.some((item) => item.file);
}

/** Whether the form holds anything the seller would be sorry to lose. */
export function hasWizardContent(state: Pick<WizardState, "title" | "description" | "price" | "address" | "areaId" | "media" | "phone" | "areaSize">): boolean {
  return Boolean(
    state.title.trim() ||
      state.description.trim() ||
      state.price.trim() ||
      state.areaSize.trim() ||
      state.address.trim() ||
      state.areaId ||
      state.phone.trim() ||
      state.media.length,
  );
}

/**
 * What is written to the device. Photos still on the device are left out: a
 * browser file or a picker URI does not survive a reload, and a thumbnail that
 * cannot upload is worse than asking the seller to pick it again. Photos
 * already uploaded to a saved draft are kept.
 */
export function persistedWizardDraft(state: WizardState) {
  const { isSubmitting: _s, restoredDraft: _r, ...rest } = state;
  const data = Object.fromEntries(
    Object.entries(rest).filter(([, value]) => typeof value !== "function"),
  ) as Omit<typeof initialState, "isSubmitting" | "restoredDraft">;
  return { ...data, media: state.media.filter((item) => !item.file) };
}

/** The account the wizard was opened by, known even before the saved draft has loaded. */
let signedInOwner: string | null = null;

export const usePropertyWizardStore = create<WizardState>()(
  persist(
  (set) => ({
  ...initialState,

  setBasics: (data) =>
    set((s) => {
      const wasBillboard = isBillboardForm(s);
      const next = { ...s, ...data };
      if (isBillboardForm(next)) {
        // A billboard is only let, by the month, however it was picked. A price choice made for
        // another kind of listing is dropped; one made for the board stays.
        const beforeBillboard = wasBillboard
          ? s.beforeBillboard
          : { listingType: next.listingType, priceOnRequest: s.priceOnRequest };
        return { ...next, beforeBillboard, listingType: "rent", priceOnRequest: wasBillboard && next.priceOnRequest };
      }
      // Picked by mistake, or spelled on the way to another kind ("billboard frame").
      return wasBillboard ? { ...next, ...s.beforeBillboard, ...data, beforeBillboard: null } : next;
    }),
  setDetails: (data) => set((s) => ({ ...s, ...data })),
  setBillboard: (data) => set((s) => ({ billboard: { ...s.billboard, ...data } })),
  setLocation: (data) => set((s) => ({ ...s, ...data })),

  setMedia: (media) => set({ media }),

  addMedia: (item) =>
    set((s) => ({
      media: [...s.media, item],
    })),

  removeMedia: (id) =>
    set((s) => ({
      media: s.media.filter((m) => m.id !== id),
      primaryMediaIndex:
        s.primaryMediaIndex >= s.media.length - 1
          ? Math.max(0, s.media.length - 2)
          : s.primaryMediaIndex,
    })),

  replaceMedia: (id, item) =>
    set((s) => ({
      // The uploaded photo is the same picture: keep its low-resolution note.
      media: s.media.map((m) => (m.id === id ? { ...item, lowRes: item.lowRes ?? m.lowRes } : m)),
    })),

  setPrimaryMedia: (index) => set({ primaryMediaIndex: index }),

  setAmenities: (amenities) => set({ amenities }),

  toggleAmenity: (key) =>
    set((s) => ({
      amenities: { ...s.amenities, [key]: !s.amenities[key] },
    })),

  setVirtualTourUrl: (url) => set({ virtualTourUrl: url }),

  setContact: (data) => set(data),

  setPropertyId: (id) => set({ propertyId: id }),

  markSaved: (id, sent) => set({ propertyId: id, savedFields: fieldsKey(sent) }),

  setCurrentStep: (step) => set({ currentStep: step }),

  setIsSubmitting: (v) => set({ isSubmitting: v }),

  setMediaFailed: (id, failed) =>
    set((s) => ({ media: s.media.map((m) => (m.id === id ? { ...m, failed } : m)) })),

  setOwner: (id) => {
    signedInOwner = id;
    set({ ownerId: id });
  },

  dismissRestoredDraft: () => set({ restoredDraft: false }),

  // A reset form belongs to whoever opened the wizard in this session (if
  // anyone), never to an account remembered from an earlier one. A prefill
  // that resets before the wizard mounts is therefore unowned, and the
  // wizard claims it for the signed-in user instead of wiping it.
  reset: () => set({ ...initialState, ownerId: signedInOwner }),

  clearDraft: () => {
    signedInOwner = null;
    set({ ...initialState });
    void usePropertyWizardStore.persist.clearStorage();
  },
}),
    {
      name: "homenet_property_wizard",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: persistedWizardDraft,
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // The saved draft can arrive after the wizard has named the signed-in
        // user. If it was written by someone else, it is thrown away here.
        if (signedInOwner && state.ownerId && state.ownerId !== signedInOwner) {
          usePropertyWizardStore.setState({ ...initialState, ownerId: signedInOwner });
          return;
        }
        if (signedInOwner && !state.ownerId) usePropertyWizardStore.setState({ ownerId: signedInOwner });
        if (hasWizardContent(state)) usePropertyWizardStore.setState({ restoredDraft: true, isSubmitting: false });
      },
    },
  ),
);

// Stamp the draft whenever a typed field changes, so "unsaved changes" and the
// restore note have something to go on.
usePropertyWizardStore.subscribe((state, prev) => {
  if (state.draftUpdatedAt !== prev.draftUpdatedAt) return;
  if (DRAFT_FIELDS.some((key) => state[key] !== prev[key])) {
    usePropertyWizardStore.setState({ draftUpdatedAt: hasWizardContent(state) ? Date.now() : null });
  }
});
