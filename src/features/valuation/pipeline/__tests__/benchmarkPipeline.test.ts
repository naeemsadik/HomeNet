import {
  DEFAULT_THRESHOLDS,
  buildBenchmarks,
  canonicalArea,
  cleanListings,
  csvToRecords,
  parseCsv,
  parsePrice,
  parseSizeSqft,
  parseTaka,
  percentile,
  readAabason,
  readBdhousing,
  readBikroy,
  readBproperty,
  renderReport,
  sizeEffect,
  statsFor,
  type Listing,
  type Priced,
} from "../benchmarkPipeline";

const listing = (over: Partial<Listing> = {}): Listing => ({
  source: "bproperty",
  purpose: "sale",
  areaRaw: "Gulshan 2, Dhaka",
  price: 20_000_000,
  sizeSqft: 1_600,
  id: "1",
  ...over,
});

describe("parseCsv", () => {
  it("reads quoted cells with commas, doubled quotes and line breaks", () => {
    const rows = parseCsv('a,b\r\n"1,5","say ""hi"""\r\n"line\nbreak",x\r\n');
    expect(rows).toEqual([
      ["a", "b"],
      ["1,5", 'say "hi"'],
      ["line\nbreak", "x"],
    ]);
  });

  it("skips blank lines and a leading byte-order mark", () => {
    expect(parseCsv("﻿a,b\n\n1,2\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("keeps empty cells so the columns still line up", () => {
    expect(csvToRecords("a,b,c\n1,,3\n")).toEqual([{ a: "1", b: "", c: "3" }]);
  });
});

describe("parsePrice", () => {
  it.each([
    ["BDT   4,200,000", 4_200_000],
    ["4200000.0", 4_200_000],
    [35_000_000, 35_000_000],
    ["  75,000 ", 75_000],
  ])("reads %p as %p", (input, expected) => {
    expect(parsePrice(input)).toBe(expected);
  });

  it.each(["", "Call for price", "0", "0.0", undefined, null])("gives null for %p", (input) => {
    expect(parsePrice(input as never)).toBeNull();
  });
});

describe("parseSizeSqft", () => {
  it("reads the number out of text and drops thousands commas", () => {
    expect(parseSizeSqft("1450 sqft")).toBe(1450);
    expect(parseSizeSqft("1,309")).toBe(1309);
    expect(parseSizeSqft(750)).toBe(750);
  });

  it("converts katha at 720 sqft each, from the unit or from the text", () => {
    expect(parseSizeSqft("3", "katha")).toBe(2160);
    expect(parseSizeSqft("2.5 Katha")).toBe(1800);
  });

  it("gives null for nothing, zero or text without a number", () => {
    expect(parseSizeSqft("")).toBeNull();
    expect(parseSizeSqft("0 sqft")).toBeNull();
    expect(parseSizeSqft("n/a")).toBeNull();
  });
});

describe("canonicalArea", () => {
  it.each([
    ["Gulshan 2, Gulshan, Dhaka", "gulshan"],
    ["North Gulshan", "gulshan"],
    ["Gulshan-2 Diplomatic Zone", "gulshan"],
    ["Baridhara Diplomatic Zone", "baridhara"],
    ["Banani DOHS", "banani"],
    ["Basundhara", "bashundhara"],
    ["Block-I, Bashundhara R-A, Dhaka", "bashundhara"],
    ["Uttra, Dhaka", "uttara"],
    ["Mohammedpur", "mohammadpur"],
    ["Malibag", "malibagh"],
    ["ECB Circle, Mirpur, Dhaka", "mirpur"],
    // Priced apart from the area whose name they carry.
    ["Baridhara DOHS, Dhaka", "baridhara-dohs"],
    ["Mirpur DOHS", "mirpur-dohs"],
    ["Monipur, Dhaka", "mirpur"],
    ["Pallabi", "mirpur"],
    ["Bashundhara Riverview, Dhaka", "bashundhara-riverview"],
    ["West Dhanmondi, Dhaka", "west-dhanmondi"],
    ["Jolshiri Abason, Dhaka", "jolshiri"],
  ])("reads %p as %p", (raw, expected) => {
    expect(canonicalArea(raw)).toBe(expected);
  });

  it("puts a place inside another before the larger one (Baridhara is not Gulshan)", () => {
    expect(canonicalArea("Baridhara, Gulshan")).toBe("baridhara");
  });

  it("gives null for a place it does not know, or nothing", () => {
    expect(canonicalArea("Barhmanbaria Sadar, Brahmanbaria")).toBeNull();
    expect(canonicalArea("Monipuripara, Dhaka")).toBeNull();
    expect(canonicalArea("")).toBeNull();
  });
});

describe("source readers", () => {
  it("bproperty: apartments with a price and a size only", () => {
    const rows = csvToRecords(
      [
        "listing_id,title,price,area_size,location_text,listing_type,property_type",
        "1,flat in mirpur,16600000,1233,\"Mirpur, Dhaka\",sale,apartment",
        "2,an office,5000000,900,Gulshan,sale,commercial",
        "3,no size,5000000,,Gulshan,sale,apartment",
      ].join("\n"),
    );
    const read = readBproperty(rows);
    expect(read).toHaveLength(1);
    expect(read[0]).toMatchObject({ source: "bproperty", purpose: "sale", price: 16_600_000, sizeSqft: 1233, id: "1" });
  });

  it("bikroy: reads the price and size columns it names", () => {
    const rows = csvToRecords(
      "title,price_amount,area_size_sqft,location_text,listing_type,property_type,listing_url\nx,3550000,750.0,Khilkhet,sale,apartment,u1",
    );
    expect(readBikroy(rows)[0]).toMatchObject({ price: 3_550_000, sizeSqft: 750, areaRaw: "Khilkhet" });
  });

  describe("bdhousing", () => {
    const read = (...rows: string[]) =>
      readBdhousing(
        csvToRecords(
          ["listing_id,title,listing_type,property_type,location_text,size,price_text,updated_date", ...rows].join("\n"),
        ),
        "2025-12-25",
      );

    it("takes the total when there is one, and the rate times the size when there is not", () => {
      const [total, rate] = read(
        '1,t,Sale,"Apartment/Flats ৳ 9,500 /sqft","Uttara, Dhaka",1500,৳ 1.50 Cr/total,2026-06-01',
        '2,t,Sale,"Apartment/Flats ৳ 9,500 /sqft","Uttara, Dhaka","1,000",Call for net price,2026-06-01',
      );
      expect(total).toMatchObject({ source: "bdhousing", purpose: "sale", price: 15_000_000, sizeSqft: 1500 });
      expect(rate).toMatchObject({ price: 9_500_000, sizeSqft: 1000 });
    });

    it("reads a rent, and a residential plot in katha", () => {
      const [rent, plot] = read(
        "1,t,Rent,Apartment/Flats,\"Uttara, Dhaka\",1800,৳ 35500 /monthly,2026-06-01",
        '2,t,Sale,"Residential Plot ৳ 50.00 Lac /katha","Purbachal, Dhaka",3,Call for net price,2026-06-01',
      );
      expect(rent).toMatchObject({ purpose: "rent", price: 35_500 });
      expect(plot).toMatchObject({ purpose: "land", price: 15_000_000, sizeSqft: 2160 });
    });

    it("leaves out other kinds, adverts with no price, a rate in the wrong unit and old adverts", () => {
      expect(
        read(
          '1,t,Sale,"Commercial Plot ৳ 50.00 Lac /katha",Uttara,3,Call for net price,2026-06-01',
          "2,t,Sale,Apartment/Flats,Uttara,1500,Call for net price,2026-06-01",
          '3,t,Sale,"Residential Plot ৳ 9,500 /sqft",Uttara,3,Call for net price,2026-06-01',
          '4,t,Sale,"Apartment/Flats ৳ 9,500 /sqft",Uttara,1500,৳ 1.50 Cr/total,2024-06-01',
        ),
      ).toEqual([]);
    });
  });

  it.each([
    ["৳ 1.50 Cr./total", 15_000_000],
    ["৳ 45.00 Lac/total", 4_500_000],
    ["৳ 9,500 /sqft", 9_500],
    ["Call for net price", null],
    [undefined, null],
  ])("parseTaka reads %p as %p", (text, expected) => {
    expect(parseTaka(text)).toBe(expected);
  });

  it("aabason: only plain flats; land-share, hostels, rooms and offices are left out", () => {
    const rows = csvToRecords(
      [
        "category,listing_id,title,location,price,Area",
        "/property/for-sale/residential/flat,1,t,\"Dhanmondi, Dhaka\",BDT   27000000,1800 sqft",
        "/property/for-sale/residential/landshare,2,t,\"Dhanmondi, Dhaka\",BDT   9000000,1400 sqft",
        "/property/to-rent/residential/girls-hostel,3,t,\"Dhanmondi, Dhaka\",BDT   5000,",
        "/property/to-rent/residential/flat,4,t,\"Dhanmondi, Dhaka\",BDT   50000,",
        "/property/to-rent/commercial/office-space,5,t,\"Dhanmondi, Dhaka\",BDT   80000,1000 sqft",
      ].join("\n"),
    );
    const read = readAabason(rows);
    expect(read).toHaveLength(1);
    expect(read[0]).toMatchObject({ purpose: "sale", id: "1" });
  });
});

describe("cleanListings", () => {
  it("keeps a good listing as a price per sqft", () => {
    const { kept } = cleanListings([listing()]);
    expect(kept).toEqual([expect.objectContaining({ area: "gulshan", perSqft: 12_500 })]);
  });

  it("drops and counts an unknown area, and lists it", () => {
    const { kept, dropped, unmapped } = cleanListings([
      listing({ areaRaw: "Brahmanbaria", id: "a" }),
      listing({ areaRaw: "Brahmanbaria", id: "b", price: 1 }),
      listing({ areaRaw: "", id: "c" }),
    ]);
    expect(kept).toHaveLength(0);
    expect(dropped["unmapped-area"]).toBe(3);
    expect(unmapped[0]).toEqual({ raw: "Brahmanbaria", count: 2 });
    expect(unmapped[1]).toEqual({ raw: "(blank)", count: 1 });
  });

  it("finds the area in the title only when the site left the location blank", () => {
    const blank = cleanListings([listing({ areaRaw: "", areaHint: "1233 sft flat for sale in mirpur dhaka" })]);
    expect(blank.kept[0].area).toBe("mirpur");

    const given = cleanListings([listing({ areaRaw: "Gulshan", areaHint: "near Dhanmondi lake" })]);
    expect(given.kept[0].area).toBe("gulshan");

    const unknown = cleanListings([listing({ areaRaw: "Somewhere", areaHint: "flat in mirpur" })]);
    expect(unknown.kept).toHaveLength(0);
  });

  it("drops a size outside 200 to 10,000 sqft", () => {
    const { kept, dropped } = cleanListings([
      listing({ sizeSqft: 150, id: "a" }),
      listing({ sizeSqft: 20_000, id: "b", price: 500_000_000 }),
    ]);
    expect(kept).toHaveLength(0);
    expect(dropped["size-out-of-range"]).toBe(2);
  });

  it("drops a total price typed ten times too high, and a rent typed as a sale", () => {
    const { kept, dropped } = cleanListings([
      listing({ price: 200_000_000, id: "a" }),
      listing({ purpose: "rent", price: 600_000, sizeSqft: 1_000, id: "b" }),
      listing({ purpose: "rent", price: 70_000, sizeSqft: 1_400, id: "c" }),
    ]);
    expect(dropped["price-per-sqft-out-of-range"]).toBe(2);
    expect(kept).toEqual([expect.objectContaining({ purpose: "rent", perSqft: 50 })]);
  });

  it("drops the same site id twice, and the same flat posted on two sites", () => {
    const { kept, dropped } = cleanListings([
      listing({ id: "1" }),
      listing({ id: "1", price: 21_000_000 }),
      listing({ source: "bikroy", id: "https://x/1" }),
    ]);
    expect(kept).toHaveLength(1);
    expect(dropped.duplicate).toBe(2);
  });

  it("keeps identical units a developer lists on one site: each is a real flat", () => {
    const { kept, dropped } = cleanListings([
      listing({ id: "a" }),
      listing({ id: "b" }),
      listing({ id: "c" }),
    ]);
    expect(kept).toHaveLength(3);
    expect(dropped.duplicate).toBe(0);
  });

  it("counts one plot rate from one site once: a land company reposts it", () => {
    const plot = (id: string, price: number, katha: number) =>
      listing({ purpose: "land", id, price, sizeSqft: katha * 720, areaRaw: "Purbachal" });
    const { kept, dropped } = cleanListings([
      plot("a", 6_900_000, 3),
      plot("b", 11_500_000, 5),
      plot("c", 9_000_000, 3),
    ]);
    expect(kept.map((k) => k.id)).toEqual(["a", "c"]);
    expect(dropped.duplicate).toBe(1);
  });

  it("still drops a listing on a second site that matches one already kept", () => {
    const { kept, dropped } = cleanListings([
      listing({ id: "a" }),
      listing({ id: "b" }),
      listing({ source: "bikroy", id: "https://x/1" }),
    ]);
    expect(kept.map((k) => k.source)).toEqual(["bproperty", "bproperty"]);
    expect(dropped.duplicate).toBe(1);
  });
});

describe("percentile", () => {
  it("interpolates between ranks, like a spreadsheet", () => {
    expect(percentile([1, 2, 3, 4], 50)).toBe(2.5);
    expect(percentile([10, 20, 30, 40, 50], 25)).toBe(20);
    expect(percentile([10, 20, 30, 40, 50], 75)).toBe(40);
  });

  it("handles one value and none", () => {
    expect(percentile([7], 90)).toBe(7);
    expect(percentile([], 50)).toBeNaN();
  });
});

describe("statsFor", () => {
  const priced = (n: number, source: Priced["source"] = "bikroy"): Priced[] =>
    Array.from({ length: n }, (_, i) => ({
      source,
      purpose: "sale" as const,
      area: "gulshan",
      perSqft: 10_000 + i * 100,
      sizeSqft: 1_500 + i,
      id: String(i),
    }));

  it("calls 15 or more listings ok, 5 to 14 thin and fewer insufficient", () => {
    expect(statsFor(priced(15), "sale").status).toBe("ok");
    expect(statsFor(priced(14), "sale").status).toBe("thin");
    expect(statsFor(priced(5), "sale").status).toBe("thin");
    expect(statsFor(priced(4), "sale").status).toBe("insufficient");
  });

  it("asks for more plots than flats before it uses a figure", () => {
    expect(statsFor(priced(6), "land").status).toBe("insufficient");
    expect(statsFor(priced(7), "land").status).toBe("thin");
  });

  it("gives the median, the quartiles and the spread", () => {
    const s = statsFor(priced(5), "sale");
    expect(s).toMatchObject({ n: 5, median: 10_200, p25: 10_100, p75: 10_300, min: 10_000, max: 10_400 });
  });

  it("says how much one source decides the figure", () => {
    const mixed = [...priced(6, "bikroy"), ...priced(2, "aabason")];
    expect(statsFor(mixed, "sale").bySource).toEqual({ bikroy: 6, aabason: 2 });
    expect(statsFor(mixed, "sale").largestSourceShare).toBe(0.75);
  });

  it("keeps one decimal on a rent, which is a small number", () => {
    const rent: Priced[] = [48.26, 52.71].map((perSqft, i) => ({
      source: "bproperty",
      purpose: "rent",
      area: "banani",
      perSqft,
      sizeSqft: 1_000,
      id: String(i),
    }));
    expect(statsFor(rent, "rent").median).toBe(50.5);
  });
});

describe("sizeEffect", () => {
  const flat = (area: string, sizeSqft: number, perSqft: number): Priced => ({
    source: "bikroy",
    purpose: "sale",
    area,
    sizeSqft,
    perSqft,
    id: `${area}-${sizeSqft}`,
  });
  const sizes = [1000, 1200, 1500, 1800, 2200];

  it("finds how the price per sqft rises with size inside an area", () => {
    const area = sizes.map((s) => flat("gulshan", s, 100 * s ** 0.5));
    expect(sizeEffect([area])).toBeCloseTo(0.5, 2);
  });

  it("does not mistake a dear area full of big flats for a size effect", () => {
    const cheap = sizes.map((s) => flat("mirpur", s, 6_000));
    const dear = sizes.map((s) => flat("gulshan", s * 2, 18_000));
    expect(sizeEffect([cheap, dear])).toBe(0);
  });

  it("is 0 with too few listings to say", () => {
    expect(sizeEffect([[flat("gulshan", 1000, 5_000), flat("gulshan", 2000, 10_000)]])).toBe(0);
  });
});

describe("buildBenchmarks", () => {
  const many = (count: number, over: Partial<Listing>): Listing[] =>
    Array.from({ length: count }, (_, i) =>
      listing({ id: `${over.source ?? "bproperty"}-${i}`, price: 20_000_000 + i * 100_000, ...over }),
    );

  it("groups by area and purpose and keeps only aggregates", () => {
    const { file } = buildBenchmarks(
      { bproperty: many(16, {}), bikroy: many(3, { source: "bikroy", areaRaw: "Mirpur", price: 9_000_000 }) },
      { asOf: "2026-10-30" },
    );
    expect(file.asOf).toBe("2026-10-30");
    expect(file.areas.gulshan.sale?.status).toBe("ok");
    expect(file.areas.mirpur.sale?.status).toBe("insufficient");
    expect(file.totals.read).toBe(19);
    // Nothing that identifies a listing is carried into the output.
    const text = JSON.stringify(file);
    expect(text).not.toMatch(/bproperty-\d|https?:\/\//);
  });

  it("gives a typical price from the areas that have a sample, not from single listings", () => {
    const { file } = buildBenchmarks(
      {
        bproperty: [
          ...many(5, { price: 16_000_000 }),
          ...many(5, { areaRaw: "Mirpur", price: 9_600_000 }).map((l) => ({ ...l, id: `m${l.id}` })),
          listing({ id: "one", areaRaw: "Banani", price: 90_000_000 }),
        ],
      },
      { asOf: "2026-10-30" },
    );
    expect(file.typical.sale).toBe(8_000);
    expect(file.areas.gulshan.sale?.medianSizeSqft).toBe(1_600);
  });

  it("uses the thresholds it is given", () => {
    const { file } = buildBenchmarks(
      { bproperty: many(3, {}) },
      { asOf: "2026-10-30", limits: { ...DEFAULT_THRESHOLDS, minListings: 3 } },
    );
    expect(file.areas.gulshan.sale?.status).toBe("ok");
  });

  it("renders a report with the areas and the places it could not place", () => {
    const { file, unmapped } = buildBenchmarks(
      { bproperty: [...many(16, {}), listing({ id: "x", areaRaw: "Nowhere" })] },
      { asOf: "2026-10-30" },
    );
    const report = renderReport(file, unmapped);
    expect(report).toContain("Valuation benchmarks as of 2026-10-30");
    expect(report).toMatch(/gulshan\s+sale\s+16/);
    expect(report).toContain("Nowhere");
  });
});
