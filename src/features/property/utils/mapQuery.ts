/** Land-record labels in front of a place name: "Mouza: Sarai Jafrabad", "Thana: Mohammadpur". */
const LABEL = /^(mouza|thana|upazill?a)\s*:\s*/i;
/** Parts that are record numbers, not places: "RS Plot 1122", "Dag 45", "JL 12". */
const RECORD = /^((rs|cs|sa|bs)\s+)?(plot|dag|khatian|jl)\b[\s.:#-]*(no\.?\s*)?\d/i;

/**
 * The text Google's map searches for when a listing has no coordinates. Written the way deeds
 * write it, an address misleads: "Thana: Mohammadpur" put the pin on Mohammadpur Police
 * Station, as thana also means police station. Only the place names are kept, once each.
 */
export function mapSearchQuery(address: string | null | undefined, location: string | null | undefined): string {
  const seen = new Set<string>();
  const places = `${address ?? ""},${location ?? ""}`
    .split(",")
    .map((part) =>
      part
        .replace(/\(\s*jl[^)]*\)/gi, "")
        .trim()
        .replace(LABEL, "")
        .replace(/\s+thana$/i, ""),
    )
    .filter((part) => {
      const key = part.toLowerCase();
      if (!key || key === "bangladesh" || RECORD.test(part) || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  return [...places, "Bangladesh"].join(", ");
}
