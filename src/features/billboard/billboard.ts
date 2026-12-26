import { BILLBOARDS_ENABLED } from "@/lib/features";

/**
 * A billboard for rent, kept as an ordinary property so that search, saving,
 * photos, moderation and My listings all work through the existing API:
 *
 *   type "commercial", subtype "billboard", listing_type "rent",
 *   price = rent per month, area_size = width x height in square feet.
 *
 * What a property has no column for sits under one key, `amenities.billboard`.
 * One key rather than eight, because app versions already installed list every
 * amenities key they do not know as a ticked feature ("Width ft").
 */
export const BILLBOARD_SUBTYPE = "billboard";

export const BILLBOARD_LIGHTING = ["none", "front_lit", "back_lit", "led"] as const;
export const BILLBOARD_BOARD_TYPES = ["roadside", "rooftop", "wall", "overbridge"] as const;
export type BillboardLighting = (typeof BILLBOARD_LIGHTING)[number];
export type BillboardBoardType = (typeof BILLBOARD_BOARD_TYPES)[number];

const MAX_SIDE_FT = 500;
const MAX_MONTHS = 60;
export const FACING_MAX_LENGTH = 80;

export function isBillboardSubtype(subtype: string | null | undefined): boolean {
  return (subtype ?? "").trim().toLowerCase() === BILLBOARD_SUBTYPE;
}

/**
 * Whether a stored listing is a billboard for rent. The subtype alone does not say so: owners can
 * type their own, and one may be selling the structure.
 */
export function isBillboardListing(
  listing: { type?: string | null; subtype?: string | null; listing_type?: string | null } | null | undefined,
): boolean {
  return listing?.type === "commercial" && listing.listing_type === "rent" && isBillboardSubtype(listing.subtype);
}

/**
 * Whether to show the "Reviewed" tag. The API sets `is_verified` when an admin approves a
 * listing. For a billboard that means the text and photos were read, not that anyone checked who
 * owns the board, and some are listed from the number on the board without the owner. So a
 * billboard never carries the claim, and neither does a listing without a photo: there was too
 * little to review.
 */
export function showsVerified(
  listing:
    | { subtype?: string | null; is_verified?: boolean | null; media?: readonly unknown[] | null; _count?: { media?: number } | null }
    | null
    | undefined,
): boolean {
  const photos = listing?.media?.length || listing?._count?.media || 0;
  return Boolean(listing?.is_verified) && photos > 0 && !isBillboardSubtype(listing?.subtype);
}

/** Whether the listing form is asking about a billboard: only while the feature is on. */
export function isBillboardForm(form: { type?: string; subtype?: string | null }): boolean {
  return BILLBOARDS_ENABLED && form.type === "commercial" && isBillboardSubtype(form.subtype);
}

/** The form's own state: text as typed, "" for a question not answered. */
export interface BillboardDraft {
  widthFt: string;
  heightFt: string;
  /** Which traffic or side sees the board, in the owner's words. */
  facing: string;
  lighting: BillboardLighting | "";
  boardType: BillboardBoardType | "";
  minMonths: string;
  /** YYYY-MM-DD; "" means available now. */
  availableFrom: string;
  negotiable: boolean;
}

export const emptyBillboardDraft: BillboardDraft = {
  widthFt: "",
  heightFt: "",
  facing: "",
  lighting: "",
  boardType: "",
  minMonths: "",
  availableFrom: "",
  negotiable: false,
};

/** What a listing says about its board; null is "not stated". */
export interface BillboardFacts {
  widthFt: number | null;
  heightFt: number | null;
  facing: string | null;
  lighting: BillboardLighting | null;
  boardType: BillboardBoardType | null;
  minMonths: number | null;
  availableFrom: string | null;
  negotiable: boolean;
}

const positive = (value: unknown): number | null =>
  typeof value === "number" && Number.isFinite(value) && value > 0 ? value : null;

const oneOf = <T extends string>(options: readonly T[], value: unknown): T | null =>
  options.find((option) => option === value) ?? null;

/** A real calendar day: "2027-02-31" is not one. */
function isIsoDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

type WithAmenities = { amenities?: Record<string, unknown> | null };

export function readBillboard({ amenities }: WithAmenities): BillboardFacts {
  const stored = amenities?.billboard;
  const raw = (stored && typeof stored === "object" ? stored : {}) as Record<string, unknown>;
  const facing = amenities?.facing;
  return {
    widthFt: positive(raw.width_ft),
    heightFt: positive(raw.height_ft),
    facing: typeof facing === "string" && facing.trim() ? facing.trim() : null,
    lighting: oneOf(BILLBOARD_LIGHTING, raw.lighting),
    boardType: oneOf(BILLBOARD_BOARD_TYPES, raw.board_type),
    minMonths: positive(raw.min_months),
    availableFrom: isIsoDay(raw.available_from) ? raw.available_from : null,
    negotiable: raw.negotiable === true,
  };
}

export function billboardDraftFrom(listing: WithAmenities): BillboardDraft {
  const facts = readBillboard(listing);
  return {
    widthFt: facts.widthFt?.toString() ?? "",
    heightFt: facts.heightFt?.toString() ?? "",
    facing: facts.facing ?? "",
    lighting: facts.lighting ?? "",
    boardType: facts.boardType ?? "",
    minMonths: facts.minMonths?.toString() ?? "",
    availableFrom: facts.availableFrom ?? "",
    negotiable: facts.negotiable,
  };
}

/** Width x height in square feet, or null until both are given. */
export function billboardArea(draft: Pick<BillboardDraft, "widthFt" | "heightFt">): number | null {
  const area = Number(draft.widthFt) * Number(draft.heightFt);
  return Number.isFinite(area) && area > 0 ? Math.round(area * 100) / 100 : null;
}

const validSide = (text: string) => Number(text) > 0 && Number(text) <= MAX_SIDE_FT;
const validFacing = (text: string) => !/[<>{}\x00-\x1F]/.test(text) && text.trim().length <= FACING_MAX_LENGTH;
const validMonths = (text: string) => Number.isInteger(Number(text)) && Number(text) >= 1 && Number(text) <= MAX_MONTHS;

/**
 * The part of a property that only a billboard fills in. An answer that is not valid yet is left
 * out: a draft is saved half typed, and one bad answer would make the API refuse all of it.
 */
export function billboardListingFields(draft: BillboardDraft) {
  const facing = validFacing(draft.facing) ? draft.facing.trim() : "";
  const width = validSide(draft.widthFt) ? Number(draft.widthFt) : null;
  const height = validSide(draft.heightFt) ? Number(draft.heightFt) : null;
  return {
    area_size: (width && height && billboardArea(draft)) || undefined,
    area_unit: "sqft" as const,
    amenities: {
      ...(facing ? { facing } : {}),
      billboard: {
        ...(width ? { width_ft: width } : {}),
        ...(height ? { height_ft: height } : {}),
        ...(draft.lighting ? { lighting: draft.lighting } : {}),
        ...(draft.boardType ? { board_type: draft.boardType } : {}),
        ...(validMonths(draft.minMonths) ? { min_months: Number(draft.minMonths) } : {}),
        ...(isIsoDay(draft.availableFrom) ? { available_from: draft.availableFrom } : {}),
        ...(draft.negotiable ? { negotiable: true } : {}),
      },
    },
  };
}

export type BillboardProblem = "size" | "sizeMax" | "minMonths" | "availableFrom" | "facing";

/** The first thing to fix before the board can be sent; null when it is ready. */
export function billboardProblem(draft: BillboardDraft): BillboardProblem | null {
  const sides = [Number(draft.widthFt), Number(draft.heightFt)];
  if (!sides.every((side) => side > 0)) return "size";
  if (sides.some((side) => side > MAX_SIDE_FT)) return "sizeMax";
  if (!validFacing(draft.facing)) return "facing";
  if (draft.minMonths && !validMonths(draft.minMonths)) return "minMonths";
  if (draft.availableFrom && !isIsoDay(draft.availableFrom)) return "availableFrom";
  return null;
}

/** Digits as typed on a Bangla or English keyboard, with at most one decimal point. */
export function numericText(text: string): string {
  const latin = text.replace(/[০-৯]/g, (digit) => String(digit.charCodeAt(0) - 0x09e6));
  const [whole, ...rest] = latin.replace(/[^\d.]/g, "").split(".");
  return rest.length ? `${whole}.${rest.join("").slice(0, 2)}` : whole;
}
