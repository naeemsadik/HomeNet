/**
 * The checks a mess listing must pass before it can be submitted for review
 * (PRD v1.0, section 2.3.4). The API runs the same list on
 * POST /v1/mess/:id/submit and again on approval (PATCH /v1/mess/:id/admin),
 * answering 422 with one line per failed check in data.errors. The demo
 * backend and the moderator's checklist on the listing page use this
 * function, so all three agree. The API also needs a phone number on the
 * lister's account when phone or WhatsApp is offered, which the app cannot see.
 *
 * The wizard does not call it: it checks the same rules field by field on the
 * form (schemas/messListing.ts), where each problem can point at its input.
 */
import { REQUIRED_MEDIA_LABELS } from "../constants/vocabulary";
import type { MediaLabel, MessDetailsInput, Seat, UtilityCharge } from "../types/mess";
import { costsComplete } from "./allInCost";

export type CompletenessKey =
  | "costs"
  | "available_seat"
  | "pin"
  | `photo_${"room" | "washroom" | "building"}`
  | "gender_policy"
  | "smoking_policy"
  | "meal_system"
  | "guest_policy"
  | "current_residents"
  | "contact_channels"
  | "residents_fit"
  | "area"
  | "room_counts"
  | "washroom_count"
  | "floor_level"
  | "tenant_type"
  | "managed_by"
  | "title";

export interface CompletenessCheck {
  key: CompletenessKey;
  ok: boolean;
}

/** What the checks read: a stored draft (partial) or a full listing from GET /v1/mess/:id. */
export interface CompletenessInput {
  /** A draft's facts may be absent (stored partial) or null (from GET /v1/mess/:id). */
  mess: { [K in keyof MessDetailsInput]?: MessDetailsInput[K] | null } | null | undefined;
  seats: readonly Pick<Seat, "status">[];
  charges: readonly Pick<UtilityCharge, "category" | "billing">[];
  media: readonly { label: MediaLabel | null }[];
  location_lat: number | null | undefined;
  location_lng: number | null | undefined;
  /** Absent in a stored draft the wizard has not titled yet. */
  title?: string | null;
  area?: { id: string } | null;
}

const REQUIRED_FIELDS = ["gender_policy", "smoking_policy", "meal_system", "guest_policy", "current_residents"] as const;

const present = (value: unknown) => value !== undefined && value !== null && value !== "";

/** Every check, in the order the lister fills the wizard. */
export function completenessChecks(listing: CompletenessInput): CompletenessCheck[] {
  const mess = listing.mess ?? {};
  const checks: CompletenessCheck[] = [
    { key: "area", ok: present(listing.area?.id) },
    { key: "pin", ok: listing.location_lat != null && listing.location_lng != null },
    { key: "gender_policy", ok: present(mess.gender_policy) },
    { key: "room_counts", ok: present(mess.total_rooms) && present(mess.total_seats) },
    { key: "washroom_count", ok: present(mess.washroom_count) },
    { key: "floor_level", ok: present(mess.floor_level) },
    { key: "current_residents", ok: present(mess.current_residents) },
    {
      key: "residents_fit",
      ok: !present(mess.current_residents) || !present(mess.total_seats) || mess.current_residents! <= mess.total_seats!,
    },
    { key: "available_seat", ok: listing.seats.some((seat) => seat.status === "available") },
    { key: "costs", ok: costsComplete(listing.charges) },
  ];
  for (const field of REQUIRED_FIELDS) {
    if (field !== "gender_policy" && field !== "current_residents") checks.push({ key: field, ok: present(mess[field]) });
  }
  for (const label of REQUIRED_MEDIA_LABELS) {
    checks.push({ key: `photo_${label}` as CompletenessKey, ok: listing.media.some((item) => item.label === label) });
  }
  checks.push({ key: "tenant_type", ok: present(mess.tenant_type) });
  checks.push({ key: "managed_by", ok: present(mess.managed_by) });
  checks.push({ key: "contact_channels", ok: (mess.contact_channels?.length ?? 0) > 0 });
  checks.push({ key: "title", ok: (listing.title ?? "").trim().length >= 5 });
  return checks;
}

/** The checks that fail; empty when the listing can be submitted. */
export function missingForSubmit(listing: CompletenessInput): CompletenessKey[] {
  return completenessChecks(listing)
    .filter((check) => !check.ok)
    .map((check) => check.key);
}
