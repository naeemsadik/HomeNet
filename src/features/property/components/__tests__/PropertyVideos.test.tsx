import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { useLanguageStore } from "@/i18n";
import { PropertyVideos } from "../PropertyVideos";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => {
  const Icon = () => null;
  return new Proxy({}, { get: () => Icon });
});

const url = (name: string) => `https://res.cloudinary.com/demo/video/upload/v1/${name}.mp4`;
const media = [
  { id: "v2", media_type: "video", url: url("roof"), display_order: 5 },
  { id: "i1", media_type: "image", url: "https://res.cloudinary.com/demo/image/upload/v1/a.jpg", display_order: 1 },
  { id: "v1", media_type: "video", url: url("tour"), display_order: 0 },
];

let container: HTMLDivElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };
let pause: jest.SpyInstance;
let load: jest.SpyInstance;
const videos = () => Array.from(container.querySelectorAll("video"));
const show = (props: Partial<React.ComponentProps<typeof PropertyVideos>> = {}) =>
  act(async () => root.render(<PropertyVideos media={media} title="Lake view flat" {...props} />));

beforeEach(() => {
  pause = jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => undefined);
  load = jest.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);
  useLanguageStore.getState().setLanguage("en");
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  jest.restoreAllMocks();
});

describe("a listing's videos on the web", () => {
  it("gives every video a player with controls, in display order, that downloads nothing until played", async () => {
    await show();
    expect(videos().map((video) => video.querySelector("source")?.getAttribute("src"))).toEqual([url("tour"), url("roof")]);
    for (const video of videos()) {
      expect(video.controls).toBe(true);
      expect(video.hasAttribute("playsinline")).toBe(true);
      expect(video.getAttribute("preload")).toBe("none");
      expect(video.autoplay).toBe(false);
      expect(video.getAttribute("poster")).toMatch(/f_jpg.*\.jpg$/);
    }
    expect(videos()[1].getAttribute("aria-label")).toBe("Video 2 of 2: Lake view flat");
  });

  it("shows nothing at all for a listing without video", async () => {
    await show({ media: [media[1]] });
    expect(container.textContent).toBe("");
  });

  it("stops when the page behind it is left, since the router keeps that page mounted", async () => {
    await show({ active: true });
    expect(pause).not.toHaveBeenCalled();
    await show({ active: false });
    expect(pause).toHaveBeenCalledTimes(2);
  });

  it("stops playing and downloading when it is removed", async () => {
    await show();
    await act(async () => root.render(null));
    expect(pause).toHaveBeenCalledTimes(2);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("says so, with a link to the file, when the last source fails", async () => {
    await show({ media: [media[2]] });
    const sources = container.querySelectorAll("source");
    await act(async () => void sources[0].dispatchEvent(new Event("error")));
    expect(videos()).toHaveLength(1);
    await act(async () => void sources[sources.length - 1].dispatchEvent(new Event("error")));
    expect(videos()).toHaveLength(0);
    expect(container.textContent).toContain("This video could not be played.");
    expect(container.querySelector(`a[href="${url("tour")}"]`)).not.toBeNull();
  });
});
