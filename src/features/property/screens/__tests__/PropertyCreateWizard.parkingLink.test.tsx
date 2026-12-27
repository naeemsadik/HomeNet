import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { PropertyCreateWizard } from "@/features/property/screens/PropertyCreateWizard";
import { usePropertyWizardStore } from "@/features/property/stores/propertyWizardStore";
import { listParkingPath } from "@/lib/startListing";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const mockParams = Object.fromEntries(new URL(listParkingPath("rent"), "https://x.test").searchParams);
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => false },
  useLocalSearchParams: () => mockParams,
  useIsFocused: () => true,
}));
jest.mock("@/lib/alert", () => ({ notify: jest.fn(), confirmAction: jest.fn() }));
jest.mock("@/components/FormFooter", () => ({ FormFooter: () => null }));
jest.mock("@/components/AreaPicker", () => ({ AreaPicker: () => null }));
jest.mock("@/features/property/components/wizard/WizardLocationStep", () => ({ WizardLocationStep: () => null }));
jest.mock("@/features/seller/components/SellerShell", () => ({ SellerShell: ({ children }: { children: React.ReactNode }) => children }));
jest.mock("@/features/notification/hooks/useNotifications", () => ({
  useMarkAllRead: () => ({ mutate: jest.fn() }),
  useNotifications: () => ({ data: undefined, isLoading: false }),
  useUnreadCount: () => ({ data: undefined }),
}));
jest.mock("@/features/property/hooks/usePropertyMutations", () => ({
  useCreateProperty: () => ({ mutateAsync: jest.fn() }),
  useUpdateProperty: () => ({ mutateAsync: jest.fn() }),
  useUploadMedia: () => ({ mutateAsync: jest.fn() }),
  useDeleteMedia: () => ({ mutateAsync: jest.fn() }),
  useSubmitForVerification: () => ({ mutateAsync: jest.fn() }),
}));

const store = () => usePropertyWizardStore.getState();
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
beforeEach(() => {
  store().reset();
  root = createRoot(document.createElement("div"));
});
afterEach(async () => act(async () => root.unmount()));
const open = () => act(async () => root.render(<PropertyCreateWizard />));

it("opens as a parking space for rent", async () => {
  await open();
  expect(store()).toMatchObject({ type: "parking", subtype: "covered", listingType: "rent", areaUnit: "sqft" });
});

describe("with a flat already on the server in the form", () => {
  beforeEach(() => {
    store().setBasics({ type: "residential", subtype: "apartment", title: "Flat in Mirpur" });
    store().setPropertyId("flat1");
  });

  it("keeps edits not sent yet, as a flat, and offers to start fresh", async () => {
    await open();
    expect(store()).toMatchObject({ propertyId: "flat1", type: "residential", subtype: "apartment", restoredDraft: true });
  });

  it("starts an empty form when everything is saved, so the flat is never overwritten", async () => {
    store().markSaved("flat1", store());
    await open();
    expect(store()).toMatchObject({ propertyId: null, title: "", type: "parking", listingType: "rent" });
  });
});
