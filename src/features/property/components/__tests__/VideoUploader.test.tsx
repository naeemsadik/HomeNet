import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { launchImageLibraryAsync } from "expo-image-picker";
import { manipulateAsync } from "expo-image-manipulator";
import { useLanguageStore } from "@/i18n";
import { VideoUploader } from "../VideoUploader";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("expo-image-picker", () => ({ launchImageLibraryAsync: jest.fn() }));
jest.mock("expo-image-manipulator", () => ({ SaveFormat: {}, manipulateAsync: jest.fn() }));
jest.mock("@/components/icons", () => {
  const Icon = () => null;
  return new Proxy({}, { get: () => Icon });
});

const picker = launchImageLibraryAsync as jest.Mock;
let container: HTMLDivElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
const onAdd = jest.fn();
const onRemove = jest.fn();
const show = (props: Partial<React.ComponentProps<typeof VideoUploader>> = {}) =>
  act(async () => root.render(<VideoUploader onAdd={onAdd} onRemove={onRemove} videos={[]} {...props} />));
const press = (label: string) => act(async () => container.querySelector<HTMLElement>(`[aria-label="${label}"]`)!.click());

beforeEach(() => {
  jest.clearAllMocks();
  useLanguageStore.getState().setLanguage("en");
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
});

describe("VideoUploader", () => {
  it("hands over the picked file untouched, never through the image compressor", async () => {
    const file = new File(["raw"], "tour.mov", { type: "video/quicktime" });
    picker.mockResolvedValue({ canceled: false, assets: [{ uri: "blob:v", mimeType: file.type, fileName: file.name, file }] });
    await show();
    await press("Upload a walkthrough video");
    expect(picker).toHaveBeenCalledWith(expect.objectContaining({ mediaTypes: ["videos"] }));
    expect(onAdd).toHaveBeenCalledWith({ uri: "blob:v", name: "tour.mov", file });
    expect(manipulateAsync).not.toHaveBeenCalled();
  });

  it("says why a file is refused instead of dropping it silently", async () => {
    picker.mockResolvedValue({ canceled: false, assets: [{ uri: "blob:v", mimeType: "video/webm" }] });
    await show();
    await press("Upload a walkthrough video");
    expect(onAdd).not.toHaveBeenCalled();
    expect(container.querySelector('[role="alert"]')?.textContent).toBe("Videos must be MP4 or MOV.");
  });

  it("shows a still of each saved video, so two can be told apart", async () => {
    await show({ videos: [{ uri: "https://res.cloudinary.com/x/video/upload/v1/a.mp4" }, { uri: "blob:new", name: "new.mp4" }] });
    const stills = [...container.querySelectorAll("img")].map((img) => img.src);
    expect(stills).toEqual([expect.stringMatching(/\/video\/upload\/so_0,.*\/v1\/a\.jpg$/)]);
  });

  it("lists saved videos, removes one, and stops offering more at the limit", async () => {
    await show({ videos: [1, 2, 3].map((n) => ({ uri: `https://x/${n}.mp4` })) });
    expect(container.querySelector('[aria-label="Upload a walkthrough video"]')).toBeNull();
    await press("Remove video 2");
    expect(onRemove).toHaveBeenCalledWith(1);
  });
});
