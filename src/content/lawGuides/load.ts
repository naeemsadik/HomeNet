import type { GuideCredits } from "./earlierGuides";
import type { GuideBody } from "./types";

/**
 * One import per guide, so each article is its own small file on the web and
 * opening one does not download the others.
 */
const LOADERS: Record<string, () => Promise<{ default: GuideBody }>> = {
  "new-property-laws-bangladesh-2026": () => import("./bodies/new-property-laws-bangladesh-2026"),
  "house-rent-control-act-1991-bangladesh": () => import("./bodies/house-rent-control-act-1991-bangladesh"),
  "lifetime-use-property-gift-law-2026": () => import("./bodies/lifetime-use-property-gift-law-2026"),
  "agricultural-land-protection-act-2026": () => import("./bodies/agricultural-land-protection-act-2026"),
  "rajuk-act-2026-what-changed": () => import("./bodies/rajuk-act-2026-what-changed"),
  "dhaka-building-rules-2025-dap-changes": () => import("./bodies/dhaka-building-rules-2025-dap-changes"),
  "building-regulatory-authority-act-2026": () => import("./bodies/building-regulatory-authority-act-2026"),
  "illegal-gas-connection-penalty-2026": () => import("./bodies/illegal-gas-connection-penalty-2026"),
  "rooftop-solar-law-2026-bangladesh": () => import("./bodies/rooftop-solar-law-2026-bangladesh"),
  "property-registration-tax-finance-act-2026": () => import("./bodies/property-registration-tax-finance-act-2026"),
  "rental-income-tax-bangladesh": () => import("./bodies/rental-income-tax-bangladesh"),
  "land-development-tax-rules-bangladesh": () => import("./bodies/land-development-tax-rules-bangladesh"),
  "can-landlord-evict-tenant-bangladesh": () => import("./bodies/can-landlord-evict-tenant-bangladesh"),
  "rent-increase-rules-bangladesh": () => import("./bodies/rent-increase-rules-bangladesh"),
  "house-rent-receipt-rules-bangladesh": () => import("./bodies/house-rent-receipt-rules-bangladesh"),
  "landlord-cut-off-water-gas-electricity-repairs": () => import("./bodies/landlord-cut-off-water-gas-electricity-repairs"),
  "landlord-refuses-rent-deposit-rent-controller": () => import("./bodies/landlord-refuses-rent-deposit-rent-controller"),
  "rental-agreement-bangladesh-what-to-include": () => import("./bodies/rental-agreement-bangladesh-what-to-include"),
  "notice-to-vacate-house-bangladesh": () => import("./bodies/notice-to-vacate-house-bangladesh"),
  "dhaka-north-house-rent-guideline-2026": () => import("./bodies/dhaka-north-house-rent-guideline-2026"),
  "cantonment-area-house-rent-rules": () => import("./bodies/cantonment-area-house-rent-rules"),
  "dhaka-tenant-police-registration-cims-form": () => import("./bodies/dhaka-tenant-police-registration-cims-form"),
  "landlord-checklist-renting-out-flat-bangladesh": () => import("./bodies/landlord-checklist-renting-out-flat-bangladesh"),
  "developer-flat-buyer-rights-real-estate-act-2010": () => import("./bodies/developer-flat-buyer-rights-real-estate-act-2010"),
  "developer-late-handover-refund-bangladesh": () => import("./bodies/developer-late-handover-refund-bangladesh"),
  "unapproved-housing-project-plot-check": () => import("./bodies/unapproved-housing-project-plot-check"),
  "landowner-developer-joint-venture-agreement": () => import("./bodies/landowner-developer-joint-venture-agreement"),
  "bangladesh-home-loan-limit-2026": () => import("./bodies/bangladesh-home-loan-limit-2026"),
  "power-of-attorney-bangladesh-property-from-abroad": () => import("./bodies/power-of-attorney-bangladesh-property-from-abroad"),
  "selling-property-bangladesh-documents-checklist": () => import("./bodies/selling-property-bangladesh-documents-checklist"),
  "property-fraud-bangladesh-how-to-avoid": () => import("./bodies/property-fraud-bangladesh-how-to-avoid"),
  "land-deed-registration-time-limit-bangladesh": () => import("./bodies/land-deed-registration-time-limit-bangladesh"),
  "inherited-property-partition-deed-bangladesh": () => import("./bodies/inherited-property-partition-deed-bangladesh"),
  "pre-emption-right-co-sharer-land-bangladesh": () => import("./bodies/pre-emption-right-co-sharer-land-bangladesh"),
  "land-grabbing-illegal-possession-what-to-do": () => import("./bodies/land-grabbing-illegal-possession-what-to-do"),
  "land-ownership-limit-sharecropping-rules-bangladesh": () => import("./bodies/land-ownership-limit-sharecropping-rules-bangladesh"),
  "land-acquisition-compensation-bangladesh": () => import("./bodies/land-acquisition-compensation-bangladesh"),
  "building-without-approved-plan-fire-clearance": () => import("./bodies/building-without-approved-plan-fire-clearance"),
  "guest-house-short-stay-licence-bangladesh": () => import("./bodies/guest-house-short-stay-licence-bangladesh"),
};

export const LAW_GUIDE_SLUGS = Object.keys(LOADERS);

/** A whole article, or for a guide whose text is in curatedGuides.ts only its sources and office. */
export type LoadedGuideBody = GuideBody | GuideCredits;

/** What a guide's own page needs beyond its summary, or null when there is nothing more. */
export async function loadGuideBody(slug: string): Promise<LoadedGuideBody | null> {
  if (Object.hasOwn(LOADERS, slug)) return (await LOADERS[slug]()).default;
  const { EARLIER_GUIDES } = await import("./earlierGuides");
  return Object.hasOwn(EARLIER_GUIDES, slug) ? EARLIER_GUIDES[slug] : null;
}
