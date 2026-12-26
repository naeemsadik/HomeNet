import { upsertPropertyDtoSchema } from "@/lib/schemas/property";
import {
  billboardDraftFrom,
  billboardListingFields,
  billboardProblem,
  emptyBillboardDraft,
  isBillboardListing,
  isBillboardSubtype,
  numericText,
  readBillboard,
  type BillboardDraft,
} from "../billboard";

const draft: BillboardDraft = {
  widthFt: "40",
  heightFt: "20",
  facing: "Traffic towards Banani",
  lighting: "front_lit",
  boardType: "roadside",
  minMonths: "3",
  availableFrom: "2027-01-15",
  negotiable: true,
};

describe("a billboard stored as an ordinary property", () => {
  it("knows a billboard by its subtype, however it was typed", () => {
    expect(isBillboardSubtype("billboard")).toBe(true);
    expect(isBillboardSubtype(" Billboard ")).toBe(true);
    expect(isBillboardSubtype("office")).toBe(false);
    expect(isBillboardSubtype(null)).toBe(false);
  });

  it("writes the size as area and the rest under one amenities key", () => {
    expect(billboardListingFields(draft)).toEqual({
      area_size: 800,
      area_unit: "sqft",
      amenities: {
        facing: "Traffic towards Banani",
        billboard: {
          width_ft: 40,
          height_ft: 20,
          lighting: "front_lit",
          board_type: "roadside",
          min_months: 3,
          available_from: "2027-01-15",
          negotiable: true,
        },
      },
    });
  });

  it("is accepted by the property form's own schema", () => {
    const dto = {
      area_id: "a1",
      title: "Billboard at Mohakhali",
      type: "commercial",
      subtype: "billboard",
      listing_type: "rent",
      price: 80000,
      price_currency: "BDT",
      ...billboardListingFields(draft),
    };
    expect(upsertPropertyDtoSchema.safeParse(dto).error?.issues).toBeUndefined();
  });

  it("leaves out what the owner did not answer", () => {
    expect(billboardListingFields({ ...emptyBillboardDraft, widthFt: "10", heightFt: "12.5" })).toEqual({
      area_size: 125,
      area_unit: "sqft",
      amenities: { billboard: { width_ft: 10, height_ft: 12.5 } },
    });
  });

  it("leaves out an answer still half typed, so a draft can be saved", () => {
    const halfway = { ...draft, heightFt: "900", minMonths: "0", availableFrom: "2027-1", facing: "north <" };
    expect(billboardListingFields(halfway)).toEqual({
      area_size: undefined,
      area_unit: "sqft",
      amenities: { billboard: { width_ft: 40, lighting: "front_lit", board_type: "roadside", negotiable: true } },
    });
  });

  it("is a billboard for rent only when it is commercial and let", () => {
    const board = { type: "commercial", subtype: "Billboard", listing_type: "rent" };
    expect(isBillboardListing(board)).toBe(true);
    expect(isBillboardListing({ ...board, listing_type: "sale" })).toBe(false);
    expect(isBillboardListing({ ...board, type: "land" })).toBe(false);
    expect(isBillboardListing({ ...board, subtype: "office" })).toBe(false);
    expect(isBillboardListing(undefined)).toBe(false);
  });

  it("reads back what was written, for the edit form", () => {
    const { amenities } = billboardListingFields(draft);
    expect(billboardDraftFrom({ amenities })).toEqual(draft);
  });

  it("reads missing or malformed data as unknown, never as a wrong fact", () => {
    const nothing = {
      widthFt: null, heightFt: null, facing: null, lighting: null,
      boardType: null, minMonths: null, availableFrom: null, negotiable: false,
    };
    expect(readBillboard({ amenities: null })).toEqual(nothing);
    expect(readBillboard({ amenities: { billboard: "yes" } })).toEqual(nothing);
    expect(
      readBillboard({
        amenities: {
          facing: 7,
          billboard: {
            width_ft: -4, height_ft: "abc", lighting: "neon<script>", board_type: 9,
            min_months: 0, available_from: "2027-02-31", negotiable: "true",
          },
        },
      }),
    ).toEqual(nothing);
  });
});

describe("what stops a billboard from being saved", () => {
  it("accepts a complete board, and one with only its size", () => {
    expect(billboardProblem(draft)).toBeNull();
    expect(billboardProblem({ ...emptyBillboardDraft, widthFt: "20", heightFt: "10" })).toBeNull();
  });

  it.each([
    [{ widthFt: "" }, "size"],
    [{ heightFt: "0" }, "size"],
    [{ widthFt: "501" }, "sizeMax"],
    [{ minMonths: "0" }, "minMonths"],
    [{ minMonths: "2.5" }, "minMonths"],
    [{ minMonths: "61" }, "minMonths"],
    [{ availableFrom: "15/01/2027" }, "availableFrom"],
    [{ availableFrom: "2027-02-31" }, "availableFrom"],
    [{ facing: "<b>north</b>" }, "facing"],
  ] as [Partial<BillboardDraft>, string][])("%j is refused as %s", (change, problem) => {
    expect(billboardProblem({ ...draft, ...change })).toBe(problem);
  });
});

describe("numbers as the owner types them", () => {
  it.each([["৪০", "40"], ["12.5", "12.5"], ["1,200 ft", "1200"], ["1.2.345", "1.23"], ["", ""]])("%s becomes %s", (typed, kept) => {
    expect(numericText(typed)).toBe(kept);
  });
});
