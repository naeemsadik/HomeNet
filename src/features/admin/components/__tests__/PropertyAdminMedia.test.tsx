import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useLanguageStore } from "@/i18n";
import { useAuthStore } from "@/stores/authStore";
import { getAdminPropertyById } from "@/services/propertyApi";
import { PropertyAdminItemRow } from "../PropertyAdminItem";
import type { PropertyAdminItem } from "../../types/admin";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => {
  const Icon = () => null;
  return new Proxy({}, { get: () => Icon });
});
let mockFocused = true;
jest.mock("expo-router", () => ({ ...jest.requireActual("expo-router"), useIsFocused: () => mockFocused }));
jest.mock("@/services/propertyApi", () => ({ getAdminPropertyById: jest.fn() }));

const VIDEO = "https://res.cloudinary.com/demo/video/upload/v1/tour.mp4";
const PHOTO = "https://res.cloudinary.com/demo/image/upload/v1/a.jpg";
/** A row of GET /v1/properties/admin: photos only, but the count includes the video. */
const item = {
  id: "p1", title: "Lake view flat", price: 100, price_currency: "BDT", status: "pending", subtype: null,
  media: [{ id: "i1", url: PHOTO }], _count: { media: 2 }, created_at: "2026-12-01T10:00:00Z",
} as unknown as PropertyAdminItem;

const read = getAdminPropertyById as jest.Mock;
let container: HTMLDivElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
let client: QueryClient;
const toggle = () => container.querySelector<HTMLElement>('[aria-label^="Photos and videos"]');
const show = (row = item) =>
  act(async () =>
    root.render(
      <QueryClientProvider client={client}>
        <PropertyAdminItemRow item={row} onApprove={jest.fn()} onDelete={jest.fn()} onReject={jest.fn()} onView={jest.fn()} />
      </QueryClientProvider>,
    ),
  );
const open = async () => {
  await act(async () => toggle()!.click());
  await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 20))));
};
const signIn = (permissions: string[], hydrated = true) =>
  useAuthStore.setState({
    hydrated,
    user: { id: "a1" },
    userRoles: [{ role: { name: "staff", role_permissions: permissions.map((name) => ({ permission: { name } })) } }],
  } as never);

beforeEach(() => {
  mockFocused = true;
  jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
  jest.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);
  read.mockReset();
  useLanguageStore.getState().setLanguage("en");
  signIn(["manage_properties"]);
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  client.clear();
  container.remove();
});

describe("media in the approval queue", () => {
  it("plays the listing's video and shows its photos before it is activated", async () => {
    read.mockResolvedValue({
      data: { media: [{ id: "v1", media_type: "video", url: VIDEO, display_order: 0 }, { id: "i1", media_type: "image", url: PHOTO, display_order: 1 }] },
    });
    await show();
    expect(read).not.toHaveBeenCalled();
    await open();
    expect(read).toHaveBeenCalledWith("p1");
    expect(container.querySelector("video source")?.getAttribute("src")).toBe(VIDEO);
    expect(container.textContent).toContain("1 photo");
    expect(container.textContent).toContain("1 video");
    await act(async () => toggle()!.click());
    expect(container.querySelector("video")).toBeNull();
  });

  it("stops the video when another page opens over the queue", async () => {
    read.mockResolvedValue({ data: { media: [{ id: "v1", media_type: "video", url: VIDEO, display_order: 0 }] } });
    await show();
    await open();
    (HTMLMediaElement.prototype.pause as jest.Mock).mockClear();
    mockFocused = false;
    await show({ ...item });
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalled();
    mockFocused = true;
  });

  it("offers a retry when the media cannot be read", async () => {
    read.mockRejectedValue(new Error("down"));
    await show();
    await open();
    expect(container.textContent).toContain("Could not load the photos and videos.");
    read.mockResolvedValue({ data: { media: [] } });
    await act(async () => container.querySelector<HTMLElement>('[aria-label="Try again"]')!.click());
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 20))));
    expect(container.textContent).toContain("This listing has no photos or videos.");
  });

  it("stays out of the page until the session is read, and for staff without the permission", async () => {
    signIn(["manage_properties"], false);
    await show();
    expect(toggle()).toBeNull();
    await act(async () => signIn([]));
    expect(toggle()).toBeNull();
  });

  it("never draws a video as the cover picture", async () => {
    await show({ ...item, media: [{ id: "v1", url: VIDEO }] });
    expect(container.querySelector("img")).toBeNull();
  });
});
