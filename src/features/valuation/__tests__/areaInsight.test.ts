import { getAreaInsight } from "../utils/areaInsight";
import { placesNearArea } from "../data/areaPlaces";

const sale = (median: number, status: "ok" | "thin" | "insufficient" = "ok") => ({
  n: 20,
  median,
  p25: median * 0.9,
  p75: median * 1.2,
  status,
});
const data = {
  areas: {
    gulshan: { sale: sale(18000) },
    uttara: { sale: sale(9000) },
    mirpur: { sale: sale(6000, "thin") },
    banani: { sale: sale(50000, "insufficient") },
    farmgate: {},
  },
  typical: { sale: 9000 },
};

describe("why an area costs what it does", () => {
  it("compares the area with the typical one and ranks it, dearest first", () => {
    expect(getAreaInsight("Gulshan 2", data)).toMatchObject({ vsTypicalPct: 100, rank: { position: 1, of: 3 } });
    expect(getAreaInsight("Uttara", data)).toMatchObject({ vsTypicalPct: 0, rank: { position: 2, of: 3 } });
    expect(getAreaInsight("Mirpur", data)).toMatchObject({ vsTypicalPct: -33, rank: { position: 3, of: 3 } });
  });

  it("claims no price for an area with too few listings, but still says what is near it", () => {
    const banani = getAreaInsight("Banani", data);
    expect(banani.price).toBeNull();
    expect(banani.rank).toBeNull();
    expect(banani.places.length).toBeGreaterThan(0);
  });

  it("says nothing about a place it does not know", () => {
    expect(getAreaInsight("Nowhere", data)).toMatchObject({ price: null, vsTypicalPct: null, rank: null, places: [] });
  });
});

describe("places near an area", () => {
  it("gives the closest of each kind, nearest first, and none beyond 4 km", () => {
    const places = placesNearArea("dhanmondi");
    expect(new Set(places.map((p) => p.kind)).size).toBe(places.length);
    expect(places.map((p) => p.km)).toEqual([...places.map((p) => p.km)].sort((a, b) => a - b));
    expect(Math.max(...places.map((p) => p.km))).toBeLessThanOrEqual(4);
    expect(places.find((p) => p.kind === "park")?.en).toBe("Dhanmondi Lake");
  });

  it("does not show Dhaka's places for a Chattogram area", () => {
    expect(placesNearArea("khulshi").map((p) => p.en)).toEqual(expect.arrayContaining(["Imperial Hospital"]));
    expect(placesNearArea("khulshi").map((p) => p.en).join()).not.toMatch(/metro|Dhaka/);
  });
});
