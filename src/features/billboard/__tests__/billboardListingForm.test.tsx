import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useLanguageStore } from "@/i18n";
import { PropertyForm } from "@/features/property/components/PropertyForm";
import { PropertyCreateWizard } from "@/features/property/screens/PropertyCreateWizard";
import { usePropertyWizardStore } from "@/features/property/stores/propertyWizardStore";

// A saved listing has four photos: Save is refused with fewer (photoRule.ts).
const PHOTO = Array.from({ length: 4 }, () => ({ uri: "https://x/photo.jpg" }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
let mockParams: Record<string, string> = {};
const mockCreate = jest.fn();
const mockUpdate = jest.fn();
jest.mock("@/lib/features", () => ({ ...jest.requireActual("@/lib/features"), BILLBOARDS_ENABLED: true }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => false },
  useLocalSearchParams: () => mockParams,
  useIsFocused: () => true,
}));
jest.mock("@/lib/alert", () => ({ notify: jest.fn(), confirmAction: jest.fn() }));
jest.mock("@/components/AreaPicker", () => ({ AreaPicker: () => null }));
// The map and its lookups have tests of their own.
jest.mock("@/features/property/components/EditLocationFields", () => ({ EditLocationFields: () => null }));
jest.mock("@/components/FormFooter", () => ({ FormFooter: () => null }));
jest.mock("@/features/property/components/ImageUploader", () => ({ ImageUploader: () => null }));
jest.mock("@/features/property/components/VideoUploader", () => ({ VideoUploader: () => null }));
jest.mock("@/features/property/components/wizard/WizardLocationStep", () => ({ WizardLocationStep: () => null }));
jest.mock("@/features/seller/components/SellerShell", () => ({ SellerShell: ({ children }: { children: React.ReactNode }) => children }));
jest.mock("@/features/notification/hooks/useNotifications", () => ({
  useMarkAllRead: () => ({ mutate: jest.fn() }),
  useNotifications: () => ({ data: undefined, isLoading: false }),
  useUnreadCount: () => ({ data: undefined }),
}));
jest.mock("@/features/property/hooks/usePropertyMutations", () => ({
  useCreateProperty: () => ({ mutateAsync: mockCreate }),
  useUpdateProperty: () => ({ mutateAsync: mockUpdate }),
  useUploadMedia: () => ({ mutateAsync: jest.fn() }),
  useDeleteMedia: () => ({ mutateAsync: jest.fn() }),
  useSubmitForVerification: () => ({ mutateAsync: jest.fn() }),
}));

let container: HTMLDivElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
const LINK = { type: "commercial", subtype: "billboard", listing_type: "rent" };
const store = () => usePropertyWizardStore.getState();
const text = () => container.textContent ?? "";
const field = (label: string) => container.querySelector(`input[aria-label="${label}"]`) as HTMLInputElement;
const press = async (label: string) => {
  const named = [...container.querySelectorAll<HTMLElement>("[aria-label]")].find((el) => el.getAttribute("aria-label") === label && el.tagName !== "INPUT");
  // Some of the wizard's older buttons have no role; a click on their words reaches them.
  const target = named ?? [...container.querySelectorAll<HTMLElement>("*")].find((el) => !el.children.length && el.textContent === label);
  if (!target) throw new Error(`Nothing to press called ${label}`);
  await act(async () => target.click());
};
const type = async (label: string, value: string) => {
  const input = field(label);
  if (!input) throw new Error(`No field called ${label}`);
  const setValue = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value")!.set!;
  await act(async () => {
    setValue.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
  mockCreate.mockResolvedValue({ data: { id: "new1" } });
  useLanguageStore.getState().setLanguage("en");
  store().reset();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe("listing a billboard", () => {
  const open = async (step: 1 | 3) => {
    mockParams = LINK;
    await act(async () => root.render(<PropertyCreateWizard />));
    await act(async () => {
      store().setLocation({ areaId: "a1", areaName: "Mohakhali", district: "Dhaka", address: "Mohakhali" });
      store().setBasics({ title: "Board at Mohakhali", description: "On the ramp" });
      store().setCurrentStep(step);
    });
  };

  it("opens from its link as a billboard for rent, with no sale or holiday choice", async () => {
    await open(1);
    expect(store()).toMatchObject({ type: "commercial", subtype: "billboard", listingType: "rent" });
    expect(text()).toContain("Billboards are listed for monthly rent.");
    expect(text()).not.toContain("For Sale");
  });

  it("turns a listing that was for sale at a price on request into a monthly rent", async () => {
    await act(async () => root.render(<PropertyCreateWizard />));
    await act(async () => store().setDetails({ priceOnRequest: true }));
    await press("Commercial");
    await press("Billboard");
    expect(store()).toMatchObject({ subtype: "billboard", listingType: "rent", priceOnRequest: false });
  });

  it("asks about the board and not about floors or lifts, and saves it as a property", async () => {
    await open(3);
    expect(text()).not.toMatch(/floor|lifts/i);
    await type("Monthly rent (৳)", "৮০০০০");
    await type("Width (ft)", "40");
    await type("Height (ft)", "20");
    expect(text()).toContain("Board area: 800 sqft");
    await press("Front lit");
    await press("Rooftop");
    await type("Minimum rental, in months (optional)", "3");
    await press("Save");
    expect(mockCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "commercial", subtype: "billboard", listing_type: "rent", price: 80000, area_size: 800, area_unit: "sqft",
        amenities: { billboard: { width_ft: 40, height_ft: 20, lighting: "front_lit", board_type: "rooftop", min_months: 3 } },
      }),
    );
  });

  it("does not go on without the size, and says so", async () => {
    await open(3);
    await type("Monthly rent (৳)", "80000");
    await press("Next");
    expect(store().currentStep).toBe(3);
    expect(text()).toContain("Enter the width and height of the board in feet.");
  });

  it("shows the board in the review", async () => {
    await open(3);
    await act(async () => {
      store().setBillboard({ widthFt: "40", heightFt: "20", lighting: "led" });
      store().setCurrentStep(5);
    });
    expect(text()).toContain("40 × 20 ft");
    expect(text()).toContain("Commercial (Billboard) · For Rent");
    expect(text()).toContain("LED screen");
    expect(text()).not.toMatch(/floor/i);
  });

  it("reviews it wholly in Bangla for a Bangla owner", async () => {
    useLanguageStore.getState().setLanguage("bn");
    await open(3);
    await act(async () => {
      store().setBasics({ title: "বিলবোর্ড" });
      store().setDetails({ price: "80000" });
      store().setBillboard({ widthFt: "40", heightFt: "20" });
      store().setCurrentStep(5);
    });
    expect(text()).toContain("বাণিজ্যিক");
    expect(text()).toContain("৮০,০০০");
    expect(text()).toContain("০টি ছবি");
    expect(text()).not.toMatch(/Commercial|80,000|0টি/);
  });

  it("sends nothing about a board once the owner picks another kind", async () => {
    await open(3);
    await act(async () => {
      store().setBillboard({ widthFt: "40", heightFt: "20" });
      store().setBasics({ subtype: "office" });
    });
    await press("Save");
    expect(mockCreate.mock.calls[0][0].amenities).toEqual({});
  });

  it("takes a rent left for the owner to tell, and keeps that choice when the title changes", async () => {
    await open(3);
    await press("Contact for price");
    await type("Width (ft)", "40");
    await type("Height (ft)", "20");
    await act(async () => store().setBasics({ title: "Board at Rampura" }));
    await press("Save");
    expect(mockCreate.mock.calls[0][0]).toMatchObject({ subtype: "billboard", listing_type: "rent", price: 1 });
  });

  it("puts back the owner's sale and price choice when Billboard was only passed through", async () => {
    await act(async () => root.render(<PropertyCreateWizard />));
    await press("Commercial");
    await act(async () => store().setDetails({ priceOnRequest: true }));
    await press("Billboard");
    await press("Office Space");
    expect(store()).toMatchObject({ subtype: "office", listingType: "sale", priceOnRequest: true });
  });

  it("clears a board type or lighting picked by mistake, and says both are optional", async () => {
    await open(3);
    expect(text()).toContain("Board type (optional)");
    expect(text()).toContain("Lighting (optional)");
    await press("LED screen");
    await press("Rooftop");
    expect(store().billboard).toMatchObject({ lighting: "led", boardType: "rooftop" });
    await press("LED screen");
    await press("Rooftop");
    expect(store().billboard).toMatchObject({ lighting: "", boardType: "" });
  });

  it("says what is wrong at the field too, until it is put right", async () => {
    const message = "Write the date as year-month-day, like 2027-01-15.";
    const block = () => field("Available from (optional)").parentElement!.parentElement!.textContent;
    await open(3);
    await type("Monthly rent (৳)", "80000");
    await type("Width (ft)", "40");
    await type("Height (ft)", "20");
    await type("Available from (optional)", "2027-02-31");
    expect(block()).not.toContain(message);
    await press("Next");
    expect(block()).toContain(message);
    await type("Available from (optional)", "2027-02-28");
    expect(block()).not.toContain(message);
  });
});

describe("listing a billboard with an older draft in the form", () => {
  const flat = { title: "Flat in Mirpur", description: "Two beds", areaId: "a1", price: "25000" };
  const openLink = async () => {
    mockParams = LINK;
    await act(async () => root.render(<PropertyCreateWizard />));
  };

  /** Types a flat, presses Save, and leaves the form with the flat still in it. */
  const saveFlat = async () => {
    mockCreate.mockResolvedValueOnce({ data: { id: "flat1" } });
    await act(async () => root.render(<PropertyCreateWizard />));
    await act(async () => { store().setBasics(flat); store().setCurrentStep(3); });
    await press("Save");
    expect(store().propertyId).toBe("flat1");
    await act(async () => root.unmount());
    root = createRoot(container);
    mockCreate.mockClear();
  };

  it("leaves a flat already saved on the server alone", async () => {
    await saveFlat();
    await openLink();
    expect(store()).toMatchObject({ propertyId: null, title: "", type: "commercial", subtype: "billboard", listingType: "rent" });
    await act(async () => { store().setLocation({ areaId: "a1" }); store().setCurrentStep(3); });
    await press("Save");
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(mockCreate).toHaveBeenCalledWith(expect.objectContaining({ subtype: "billboard" }));
  });

  it("keeps edits a saved flat has not sent yet, as a flat, until the owner starts fresh", async () => {
    await saveFlat();
    store().setDetails({ price: "30000" });
    await openLink();
    expect(store()).toMatchObject({ propertyId: "flat1", price: "30000", type: "residential", subtype: "apartment" });
    expect(text()).toContain("Picked up where you left off");
    await press("Start fresh");
    expect(store()).toMatchObject({ propertyId: null, price: "", type: "commercial", subtype: "billboard", listingType: "rent" });
  });

  it("keeps what was typed while the flat was still being saved", async () => {
    let answer = (_: unknown) => {};
    mockCreate.mockReturnValueOnce(new Promise((resolve) => { answer = resolve; }));
    await act(async () => root.render(<PropertyCreateWizard />));
    await act(async () => { store().setBasics(flat); store().setCurrentStep(3); });
    await press("Save");
    await act(async () => store().setDetails({ price: "30000" }));
    await act(async () => answer({ data: { id: "flat1" } }));
    await act(async () => root.unmount());
    root = createRoot(container);
    await openLink();
    expect(store()).toMatchObject({ propertyId: "flat1", price: "30000", type: "residential" });
  });

  it("keeps a saved flat whose photo has not been uploaded", async () => {
    await saveFlat();
    store().addMedia({ id: "l1", url: "u", displayOrder: 0, mediaType: "image", file: new Blob(["x"]) });
    await openLink();
    expect(store().propertyId).toBe("flat1");
    expect(store().media).toHaveLength(1);
  });

  it("keeps a saved flat from an app version that did not record what was sent", async () => {
    store().setBasics(flat);
    store().setPropertyId("flat1");
    await openLink();
    expect(store()).toMatchObject({ propertyId: "flat1", title: "Flat in Mirpur", type: "residential" });
  });

  it("goes on with a billboard draft, rather than making a second one", async () => {
    store().setBasics({ title: "Board at Mohakhali", type: "commercial", subtype: "billboard" });
    store().setPropertyId("b1");
    await openLink();
    expect(store()).toMatchObject({ propertyId: "b1", title: "Board at Mohakhali" });
  });

  it("offers a clean start over what was typed for a flat, and starts it as a billboard", async () => {
    store().setBasics(flat);
    await openLink();
    expect(store().title).toBe("Flat in Mirpur");
    await press("Start fresh");
    expect(store()).toMatchObject({ title: "", type: "commercial", subtype: "billboard", listingType: "rent" });
  });

  it("stays a billboard when the saved draft loads after the form has opened", async () => {
    const { persist } = usePropertyWizardStore;
    const { name = "", version } = persist.getOptions();
    const hydrated = jest.spyOn(persist, "hasHydrated").mockReturnValue(false);
    await openLink();
    const saved = { state: { ...flat, type: "residential", subtype: "apartment", listingType: "sale" }, version };
    await AsyncStorage.setItem(name, JSON.stringify(saved));
    await act(async () => { await persist.rehydrate(); });
    hydrated.mockRestore();
    expect(store()).toMatchObject({ title: "Flat in Mirpur", type: "commercial", subtype: "billboard", listingType: "rent" });
  });
});

describe("editing a billboard", () => {
  const saved = {
    title: "Board at Mohakhali", description: "On the ramp", type: "commercial" as const, subtype: "billboard", listing_type: "rent" as const,
    price: 80000, area_id: "a1", address: "Mohakhali", area_size: 800, area_unit: "sqft" as const,
    amenities: { facing: "Old side", cctv: true, billboard: { width_ft: 40, height_ft: 20, lighting: "led" } },
  };
  const onSubmit = jest.fn();
  const next = () => press("Next");

  it("offers the board's own fields, checks them, and keeps what the form does not show", async () => {
    await act(async () => root.render(<PropertyForm mode="edit" initialImages={PHOTO} initialData={saved} onSubmit={onSubmit} />));
    expect(text()).not.toMatch(/residential/i);
    await next();
    await next();
    expect(text()).not.toMatch(/bedroom/i);
    expect(field("Width (ft)").value).toBe("40");

    await type("Width (ft)", "");
    await next();
    expect(text()).toContain("Enter the width and height of the board in feet.");

    await type("Width (ft)", "30");
    await type("Which traffic sees it? (optional)", "");
    await next();
    await press("Save Changes");
    const dto = onSubmit.mock.calls[0][0];
    expect(dto).toMatchObject({ subtype: "billboard", listing_type: "rent", area_size: 600, area_unit: "sqft" });
    expect(JSON.parse(JSON.stringify(dto.amenities))).toEqual({
      cctv: true,
      billboard: { width_ft: 30, height_ft: 20, lighting: "led" },
    });
  });

  it("can change a stated rent to contact for price, and keeps the description's line breaks", async () => {
    const description = "On the ramp\n\nCall the owner";
    await act(async () => root.render(<PropertyForm mode="edit" initialImages={PHOTO} initialData={{ ...saved, description }} onSubmit={onSubmit} />));
    // A one-line input would drop the breaks as soon as the text is edited.
    const box = container.querySelector("textarea")!;
    expect(box.value).toBe(description);
    const setValue = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value")!.set!;
    await act(async () => {
      setValue.call(box, `${description} today`);
      box.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await press("Contact for price");
    await next();
    await next();
    await next();
    await press("Save Changes");
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ price: 1, description: `${description} today` });
  });

  it("keeps the ordinary form for one that is for sale", async () => {
    await act(async () => root.render(<PropertyForm mode="edit" initialImages={PHOTO} initialData={{ ...saved, listing_type: "sale", price: 2000000 }} onSubmit={onSubmit} />));
    expect(text()).not.toContain("Monthly rent");
    await next();
    await next();
    expect(field("Width (ft)")).toBeNull();
  });
});
