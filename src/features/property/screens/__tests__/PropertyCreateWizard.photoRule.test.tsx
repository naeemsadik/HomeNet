import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { PropertyCreateWizard } from "@/features/property/screens/PropertyCreateWizard";
import { usePropertyWizardStore, type WizardMediaItem } from "@/features/property/stores/propertyWizardStore";
import { useLanguageStore } from "@/i18n";
import { en } from "@/i18n/locales/en";
import { notify } from "@/lib/alert";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => false },
  useLocalSearchParams: () => ({}),
  useIsFocused: () => true,
}));
jest.mock("@/lib/alert", () => ({ notify: jest.fn(), confirmAction: jest.fn() }));
jest.mock("@/components/FormFooter", () => ({ FormFooter: () => null }));
jest.mock("@/components/AreaPicker", () => ({ AreaPicker: () => null }));
jest.mock("@/features/property/components/wizard/WizardLocationStep", () => ({ WizardLocationStep: () => null }));
jest.mock("@/features/property/components/wizard/WizardReviewStep", () => ({ WizardReviewStep: () => null }));
jest.mock("@/features/seller/components/SellerShell", () => ({ SellerShell: ({ children }: { children: React.ReactNode }) => children }));
jest.mock("@/features/notification/hooks/useNotifications", () => ({
  useMarkAllRead: () => ({ mutate: jest.fn() }),
  useNotifications: () => ({ data: undefined, isLoading: false }),
  useUnreadCount: () => ({ data: undefined }),
}));
const mockCreate = jest.fn();
const mockUpload = jest.fn();
const mockSubmit = jest.fn();
jest.mock("@/features/property/hooks/usePropertyMutations", () => ({
  useCreateProperty: () => ({ mutateAsync: mockCreate }),
  useUpdateProperty: () => ({ mutateAsync: async ({ id }: { id: string }) => ({ data: { id } }) }),
  useUploadMedia: () => ({ mutateAsync: mockUpload }),
  useDeleteMedia: () => ({ mutateAsync: jest.fn() }),
  useSubmitForVerification: () => ({ mutateAsync: mockSubmit }),
}));

const store = () => usePropertyWizardStore.getState();
const photo: WizardMediaItem = { id: "local-p", url: "blob:p", displayOrder: 0, mediaType: "image", file: new Blob(["p"]) as never };
const video: WizardMediaItem = { id: "local-v", url: "blob:v", displayOrder: 1, mediaType: "video", file: new Blob(["v"]) as never };

let container: HTMLDivElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
const note = () => container.querySelector('[data-testid="photo-required"]');
const press = async (label: string) => {
  const target = [...container.querySelectorAll<HTMLElement>("*")].find((el) => !el.children.length && el.textContent === label);
  expect(target).toBeDefined();
  await act(async () => target!.click());
  await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 10))));
};

// The phone layout says "Submit", the wide one "Submit for verification".
const pressSubmit = async () => {
  const labels = [en.wizard.actions.submit, en.wizard.actions.submitVerification];
  const label = labels.find((text) => [...container.querySelectorAll("*")].some((el) => !el.children.length && el.textContent === text));
  await press(label ?? labels[1]);
};

function fillValidListing(media: WizardMediaItem[]) {
  store().reset();
  store().setBasics({ title: "Flat in Mirpur", description: "Two bedrooms", type: "residential", subtype: "apartment" });
  store().setLocation({ address: "Road 2, Mirpur", areaId: "mirpur", areaName: "Mirpur", locationLat: 23.8, locationLng: 90.36 });
  store().setDetails({ price: "6000000", areaSize: "1100" });
  store().setContact({ phone: "01711000000" });
  store().setMedia(media);
}

beforeEach(async () => {
  jest.clearAllMocks();
  useLanguageStore.setState({ language: "en" });
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});
const open = (step: 4 | 5, media: WizardMediaItem[]) =>
  act(async () => {
    fillValidListing(media);
    store().setCurrentStep(step);
    root.render(<PropertyCreateWizard />);
  });

describe("create wizard: at least one photo", () => {
  it("keeps the seller on the media step with no photo and says why under the photos", async () => {
    await open(4, []);
    expect(container.textContent).toContain(en.photoRule.required);
    expect(container.textContent).toContain(en.photoRule.optional);
    await press(en.wizard.actions.next);
    expect(store().currentStep).toBe(4);
    expect(note()?.textContent).toBe(en.photoRule.missing);
  });

  it("does not let a video stand in for a photo", async () => {
    await open(4, [video]);
    await press(en.wizard.actions.next);
    expect(store().currentStep).toBe(4);
    expect(note()).not.toBeNull();
  });

  it("does not raise the note again by itself when a photo is added and then deleted", async () => {
    await open(4, []);
    await press(en.wizard.actions.next);
    expect(note()).not.toBeNull();
    await act(async () => store().addMedia(photo));
    expect(note()).toBeNull();
    await act(async () => store().removeMedia(photo.id));
    expect(note()).toBeNull();
  });

  it("goes on to review once there is a photo, with or without a video", async () => {
    await open(4, [photo, video]);
    await press(en.wizard.actions.next);
    expect(store().currentStep).toBe(5);
    expect(note()).toBeNull();
  });

  it("sends Submit with only a video back to the photos and creates nothing", async () => {
    await open(5, [video]);
    await pressSubmit();
    expect(mockCreate).not.toHaveBeenCalled();
    expect(store().currentStep).toBe(4);
    expect(note()).not.toBeNull();
  });

  it("never says submitted when the only photo failed to upload, and retries on the same listing", async () => {
    mockCreate.mockResolvedValue({ data: { id: "prop-1" } });
    mockUpload.mockRejectedValue(new Error("timeout"));
    await open(5, [photo]);
    await pressSubmit();
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockSubmit).not.toHaveBeenCalled();
    expect(notify).not.toHaveBeenCalled();
    expect(store().propertyId).toBe("prop-1");
    expect(store().media[0]).toMatchObject({ id: "local-p", failed: true });

    // The retry uploads to the listing already made instead of creating another.
    mockUpload.mockResolvedValue({ data: { id: "m1", url: "https://cdn/p.jpg", media_type: "image", display_order: 0 } });
    mockSubmit.mockResolvedValue({});
    await pressSubmit();
    expect(mockCreate).toHaveBeenCalledTimes(1);
    expect(mockSubmit).toHaveBeenCalledWith("prop-1");
  });
});
