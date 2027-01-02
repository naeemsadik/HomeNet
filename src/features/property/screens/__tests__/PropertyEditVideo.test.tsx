import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useAuthStore } from "@/stores/authStore";
import { notify } from "@/lib/alert";
import { useLanguageStore } from "@/i18n/useTranslation";
import { useToastStore } from "@/lib/toast";
import { ApiError } from "@/services/apiClient";
import { deletePropertyMedia, uploadPropertyMedia } from "@/services/propertyApi";
import { PropertyEditScreen } from "../PropertyEditScreen";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => {
  const Icon = () => null;
  return new Proxy({}, { get: () => Icon });
});
jest.mock("expo-image-picker", () => ({ launchImageLibraryAsync: jest.fn() }));
jest.mock("expo-image-manipulator", () => ({ SaveFormat: {}, manipulateAsync: jest.fn() }));
jest.mock("expo-router", () => ({ useLocalSearchParams: () => ({ id: "p1" }) }));
jest.mock("@/components/AppChrome", () => ({ AppChrome: ({ children }: { children: React.ReactNode }) => children }));
jest.mock("@/screens/NotFoundScreen", () => ({ NotFoundScreen: () => null }));
jest.mock("@/lib/alert", () => ({ notify: jest.fn(), confirmAction: jest.fn() }));
jest.mock("@/lib/navigation", () => ({ safeGoBack: jest.fn() }));
jest.mock("../../hooks/usePropertyMutations", () => ({ useUpdateProperty: () => ({ mutateAsync: async () => ({ data: { id: "p1" } }), error: null }) }));
jest.mock("@/services/propertyApi", () => ({ uploadPropertyMedia: jest.fn(), deletePropertyMedia: jest.fn() }));
const PHOTO = "https://x/a.jpg";
const VIDEO = "https://x/old.mp4";
const SAVED = [
  { id: "v1", media_type: "video", url: VIDEO, display_order: 0 },
  { id: "i1", media_type: "image", url: PHOTO, display_order: 1 },
];
let mockMedia: typeof SAVED = SAVED;
let mockStatus = "draft";
jest.mock("../../hooks/usePropertyDetail", () => ({
  fetchPropertyForViewer: async () => ({ id: "p1", user_id: "u1", status: mockStatus, title: "Flat", media: mockMedia }),
}));
let mockForm: { initialVideos: { uri: string }[]; initialImages: { uri: string }[]; photoOptional?: boolean; onSubmit: (...args: unknown[]) => Promise<void> };
jest.mock("../../components/PropertyForm", () => ({ PropertyForm: (props: typeof mockForm) => ((mockForm = props), null) }));

const upload = uploadPropertyMedia as jest.Mock;
const remove = deletePropertyMedia as jest.Mock;
const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 20))));
const pick = (name: string) => ({ uri: `blob:${name}`, file: new File(["raw"], name) });
type Picked = { uri: string; file?: File };
const save = (images: Picked[], videos: Picked[]) => act(async () => mockForm.onSubmit({}, images, videos));
let client: QueryClient;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };

async function openForm(media = SAVED) {
  mockMedia = media;
  await act(async () => root.render(<QueryClientProvider client={client}><PropertyEditScreen /></QueryClientProvider>));
  await settle();
}

beforeEach(() => {
  mockStatus = "draft";
  upload.mockReset().mockResolvedValue({});
  remove.mockReset().mockResolvedValue({});
  useAuthStore.setState({ hydrated: true, user: { id: "u1" } } as never);
  client = new QueryClient();
  root = createRoot(document.createElement("div"));
});
afterEach(async () => {
  await act(async () => root.unmount());
  client.clear();
});

it("shows a listing's saved videos for editing, and saves added and removed ones once", async () => {
  await openForm();
  expect(mockForm.initialVideos).toEqual([{ uri: VIDEO }]);
  expect(mockForm.initialImages).toEqual([{ uri: PHOTO }]);

  const added = pick("new.mov");
  remove.mockRejectedValueOnce(new Error("down"));
  await save([{ uri: PHOTO }], [added]); // the removal fails after the upload
  await save([{ uri: PHOTO }], [added]);
  expect(upload).toHaveBeenCalledTimes(1);
  expect(upload).toHaveBeenCalledWith("p1", added.file, "video");
  expect(upload.mock.invocationCallOrder[0]).toBeLessThan(remove.mock.invocationCallOrder[0]);
  expect(remove).toHaveBeenLastCalledWith("v1");
});

it("never deletes a file it just uploaded when a failed save is tried again", async () => {
  await openForm();
  const photo = pick("new.jpg");
  const video = pick("new.mp4");
  upload.mockResolvedValueOnce({ data: { id: "i2" } }).mockRejectedValueOnce(new Error("offline"));
  const form = [[{ uri: PHOTO }, photo], [{ uri: VIDEO }, video]] as const;
  await save([...form[0]], [...form[1]]);
  // Back online, the listing is read again and now holds the photo that did go up.
  mockMedia = [...SAVED, { id: "i2", media_type: "image", url: "https://x/new.jpg", display_order: 2 }];
  await act(async () => client.refetchQueries());
  await settle();
  await save([...form[0]], [...form[1]]);
  expect(upload).toHaveBeenCalledTimes(3);
  expect(remove).not.toHaveBeenCalled();
});

it("removes a file that a failed save uploaded, once the owner takes it out of the form", async () => {
  await openForm();
  const photo = pick("new.jpg");
  upload
    .mockResolvedValueOnce({ data: { id: "i2", media_type: "image", url: "https://x/new.jpg", display_order: 2 } })
    .mockRejectedValueOnce(new ApiError("Too large", 413));
  await save([{ uri: PHOTO }, photo], [{ uri: VIDEO }, pick("new.mp4")]);
  expect(remove).not.toHaveBeenCalled();
  await save([{ uri: PHOTO }], [{ uri: VIDEO }]);
  expect(remove.mock.calls).toEqual([["i2"]]);
  expect(upload).toHaveBeenCalledTimes(2);
});

it("does not send a video again when the API stored it but its answer was lost", async () => {
  await openForm();
  const video = pick("new.mp4");
  upload.mockRejectedValueOnce(new ApiError("Gateway Timeout", 504));
  await save([{ uri: PHOTO }], [{ uri: VIDEO }, video]);
  mockMedia = [...SAVED, { id: "v2", media_type: "video", url: "https://x/new.mp4", display_order: 2 }];
  await save([{ uri: PHOTO }], [{ uri: VIDEO }, video]);
  expect(upload).toHaveBeenCalledTimes(1);
  expect(remove).not.toHaveBeenCalled();
  // Taken out afterwards, that stored copy goes too.
  await save([{ uri: PHOTO }], [{ uri: VIDEO }]);
  expect(remove.mock.calls).toEqual([["v2"]]);
});

it("sends a video again when the API did not store it", async () => {
  await openForm();
  const video = pick("new.mp4");
  upload.mockRejectedValueOnce(new ApiError("Gateway Timeout", 504));
  await save([{ uri: PHOTO }], [{ uri: VIDEO }, video]);
  await save([{ uri: PHOTO }], [{ uri: VIDEO }, video]);
  expect(upload).toHaveBeenCalledTimes(2);
  expect(remove).not.toHaveBeenCalled();
});

it("makes room first when a video is swapped at the limit of three", async () => {
  const three = [1, 2, 3].map((n) => ({ id: `v${n}`, media_type: "video", url: `https://x/${n}.mp4`, display_order: n }));
  await openForm([...three, SAVED[1]]);
  await save([{ uri: PHOTO }], [{ uri: three[0].url }, { uri: three[1].url }, pick("new.mp4")]);
  expect(remove).toHaveBeenCalledTimes(1);
  expect(remove).toHaveBeenCalledWith("v3");
  expect(remove.mock.invocationCallOrder[0]).toBeLessThan(upload.mock.invocationCallOrder[0]);
});

it("treats a file that is already gone as removed, so the save can finish", async () => {
  await openForm();
  remove.mockRejectedValue(new ApiError("Media not found", 404));
  await save([{ uri: PHOTO }], []);
  expect(notify).toHaveBeenLastCalledWith("Success", expect.anything(), expect.anything());
});

it("says how many files are up while a save uploads, and clears it even when one fails", async () => {
  await openForm();
  const shown: (string | undefined)[] = [];
  upload.mockImplementation(async () => ({ data: void shown.push(useToastStore.getState().toast?.message) }));
  await save([{ uri: PHOTO }, pick("new.jpg")], [{ uri: VIDEO }, pick("new.mp4")]);
  expect(shown).toEqual(["Uploading photos and videos: 0 of 2", "Uploading photos and videos: 1 of 2"]);
  expect(useToastStore.getState().toast).toBeNull();

  upload.mockRejectedValue(new Error("offline"));
  await save([{ uri: PHOTO }], [{ uri: VIDEO }, pick("other.mp4")]);
  expect(useToastStore.getState().toast).toBeNull();
});

it("counts the files in Bangla digits when the app is in Bangla", async () => {
  await act(async () => useLanguageStore.setState({ language: "bn", currentLanguage: "bn" }));
  await openForm();
  let shown: string | undefined;
  upload.mockImplementation(async () => ({ data: void (shown = useToastStore.getState().toast?.message) }));
  await save([{ uri: PHOTO }], [{ uri: VIDEO }, pick("new.mp4")]);
  await act(async () => useLanguageStore.setState({ language: "en", currentLanguage: "en" }));
  expect(shown).toBe("ছবি ও ভিডিও আপলোড হচ্ছে: ১টির মধ্যে ০টি");
});

it("lets a draft be saved without a photo, also after its first save moved it to review", async () => {
  await openForm([]);
  expect(mockForm.photoOptional).toBe(true);
  mockStatus = "pending";
  mockMedia = SAVED;
  await act(async () => client.refetchQueries());
  await settle();
  expect(mockForm.photoOptional).toBe(true);
});

it("asks a live listing for a photo", async () => {
  mockStatus = "active";
  await openForm([]);
  expect(mockForm.photoOptional).toBe(false);
});

it("says how many photos are still needed when a waiting listing is saved with too few", async () => {
  mockStatus = "pending";
  await openForm();
  await save([{ uri: PHOTO }], [{ uri: VIDEO }]);
  expect(notify).toHaveBeenLastCalledWith("Success", "Changes saved. Add at least 4 photos: an admin can't approve this listing with fewer. You have 1 so far.", expect.anything());

  await save([{ uri: PHOTO }, pick("2.jpg"), pick("3.jpg"), pick("4.jpg")], [{ uri: VIDEO }]);
  expect(notify).toHaveBeenLastCalledWith("Success", "Property updated successfully.", expect.anything());
});
