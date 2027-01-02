import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { useLanguageStore } from "@/i18n";
import { en } from "@/i18n/locales/en";
import { PropertyForm } from "../PropertyForm";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
type Img = { uri: string };
const mockUploader: { props?: { images: Img[]; onAdd: (images: Img[]) => void; onRemove: (index: number) => void } } = {};
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("@/components/AreaPicker", () => ({ AreaPicker: () => null }));
jest.mock("../ImageUploader", () => ({
  ImageUploader: (props: NonNullable<typeof mockUploader.props>) => ((mockUploader.props = props), null),
}));
jest.mock("../VideoUploader", () => ({ VideoUploader: () => null }));
jest.mock("../wizard/LocationPicker", () => ({ LocationPicker: () => null }));
jest.mock("@/hooks/useAllAreas", () => ({ useAllAreas: () => ({ data: { items: [] } }) }));

const saved = {
  title: "Flat for sale", description: "A flat", type: "residential" as const, listing_type: "sale" as const, price: 5000000,
  area_id: "banani", address: "House 9, Road 11", location_lat: 23.7937, location_lng: 90.4043, area_size: 1200,
};
const area = { id: "banani", name: "Banani", city: "Dhaka District", parent_area_id: null, center_lat: 23.79, center_lng: 90.4 };
const video = { uri: "https://x/tour.mp4" };
let container: HTMLElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
const onSubmit = jest.fn();
const note = () => container.querySelector('[data-testid="photo-required"]');
const press = async (label: string) => {
  const target = [...container.querySelectorAll<HTMLElement>("*")].find((el) => !el.children.length && el.textContent === label);
  expect(target).toBeDefined();
  await act(async () => target!.click());
  await act(async () => void (await jest.advanceTimersByTimeAsync(50)));
};

async function openAtPhotos(initialImages: Img[], photoOptional = false) {
  await act(async () =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <PropertyForm
          mode="edit"
          initialData={saved}
          initialArea={area as never}
          initialImages={initialImages}
          initialVideos={[video] as never}
          photoOptional={photoOptional}
          onSubmit={onSubmit}
        />
      </QueryClientProvider>,
    ),
  );
  for (let i = 0; i < 3; i += 1) await press(en.wizard.form.next);
}
const stored = (n: number) => Array.from({ length: n }, (_, i) => ({ uri: `https://x/${i}.jpg` }));
const saveChanges = () => press(en.wizard.form.saveChanges);

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  useLanguageStore.getState().setLanguage("en");
  container = document.body.appendChild(document.createElement("div"));
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  jest.useRealTimers();
});

describe("edit form: at least four photos", () => {
  it("saves a listing that keeps its four photos", async () => {
    await openAtPhotos(stored(4));
    await saveChanges();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(note()).toBeNull();
  });

  it("blocks saving once a photo is removed and three are left, even with a video, and saves after a replacement", async () => {
    await openAtPhotos(stored(4));
    await act(async () => mockUploader.props!.onRemove(0));
    await saveChanges();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(note()?.textContent).toBe(en.photoRule.missingSome.replace("{{min}}", "4").replace("{{count}}", "3"));

    await act(async () => mockUploader.props!.onAdd([{ uri: "blob:new" }]));
    expect(note()).toBeNull();
    await saveChanges();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][1]).toEqual([...stored(4).slice(1), { uri: "blob:new" }]);
  });

  it("stays quiet when a photo added after the note is removed again, until Save is pressed", async () => {
    await openAtPhotos(stored(3));
    await saveChanges();
    expect(note()).not.toBeNull();
    await act(async () => mockUploader.props!.onAdd([{ uri: "blob:new" }]));
    await act(async () => mockUploader.props!.onRemove(0));
    expect(note()).toBeNull();
    await saveChanges();
    expect(note()).not.toBeNull();
  });

  it("saves a draft that has too few photos yet", async () => {
    await openAtPhotos(stored(2), true);
    await saveChanges();
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(note()).toBeNull();
  });

  it("opens an old listing with one photo and asks for more before saving", async () => {
    await openAtPhotos(stored(1));
    expect(mockUploader.props!.images).toEqual(stored(1));
    await saveChanges();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(note()).not.toBeNull();
  });
});
