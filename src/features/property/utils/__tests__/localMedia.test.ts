import type { WizardMediaItem } from "../../stores/propertyWizardStore";
import { offlineError } from "@/services/apiClient";
import { uploadLocalMedia, type StoredMedia } from "../localMedia";

const local = (id: string, mediaType: "image" | "video" = "image"): WizardMediaItem => ({
  id,
  url: `blob:${id}`,
  displayOrder: 0,
  mediaType,
  file: { uri: `file:///${id}`, name: `${id}.jpg`, type: "image/jpeg" },
  name: `${id}.jpg`,
});

const stored = (id: string): WizardMediaItem => ({ id, url: `https://cdn/${id}`, displayOrder: 0, mediaType: "image" });

describe("uploadLocalMedia", () => {
  it("uploads only what is still on the device, in order, keeping each one's place", async () => {
    const items = [stored("s1"), local("a"), local("b", "video")];
    const calls: [string, string, number][] = [];
    const swapped: string[] = [];
    await uploadLocalMedia(
      items,
      async (file, type, order): Promise<StoredMedia> => {
        calls.push([(file as { name: string }).name, type, order]);
        return { id: `srv-${order}`, url: `https://cdn/${order}`, display_order: order, media_type: type };
      },
      (localId, item) => swapped.push(`${localId}->${item.id}`),
    );
    expect(calls).toEqual([
      ["a.jpg", "image", 1],
      ["b.jpg", "video", 2],
    ]);
    expect(swapped).toEqual(["a->srv-1", "b->srv-2"]);
  });

  it.each([401, 403, 408, 429])(
    "ends the round at a %i, which is about the session or the rate and not one file, instead of repeating it for every photo",
    async (status) => {
      const upload = jest.fn().mockRejectedValue(Object.assign(new Error("refused"), { status }));
      const failed: string[] = [];
      const outcome = await uploadLocalMedia([local("a"), local("b"), local("c")], upload, jest.fn(), undefined, (id) => failed.push(id));
      expect(upload).toHaveBeenCalledTimes(1);
      expect(outcome.failedIds).toEqual(["a", "b", "c"]);
      expect(failed).toEqual(["a", "b", "c"]);
    },
  );

  it("ends the round at a lost connection or 5xx and marks the rest, without waiting on each", async () => {
    const upload = jest
      .fn()
      .mockResolvedValueOnce({ id: "srv-a", url: "u", display_order: 0, media_type: "image" })
      .mockRejectedValueOnce(Object.assign(new Error("Network Error"), { status: null }));
    const outcome = await uploadLocalMedia([local("a"), local("b"), local("c")], upload, () => {});
    expect(outcome).toMatchObject({ uploaded: 1, failedIds: ["b", "c"] });
    expect(upload).toHaveBeenCalledTimes(2);
  });

  it("carries on past a file the server refused (4xx) and reports which ones failed", async () => {
    const swapped: string[] = [];
    const failed: string[] = [];
    const upload = jest
      .fn()
      .mockResolvedValueOnce({ id: "srv-a", url: "u", display_order: 0, media_type: "image" })
      .mockRejectedValueOnce(Object.assign(new Error("too large"), { status: 413 }))
      .mockResolvedValueOnce({ id: "srv-c", url: "u", display_order: 2, media_type: "image" });
    const outcome = await uploadLocalMedia(
      [local("a"), local("b"), local("c")],
      upload,
      (localId) => swapped.push(localId),
      undefined,
      (localId) => failed.push(localId),
    );
    expect(swapped).toEqual(["a", "c"]);
    expect(failed).toEqual(["b"]);
    expect(outcome).toMatchObject({ uploaded: 2, failedIds: ["b"], total: 3 });
    expect(upload).toHaveBeenCalledTimes(3);
  });

  it("stops when the device goes offline and marks the rest as failed", async () => {
    const upload = jest
      .fn()
      .mockResolvedValueOnce({ id: "srv-a", url: "u", display_order: 0, media_type: "image" })
      .mockRejectedValueOnce(offlineError());
    const outcome = await uploadLocalMedia([local("a"), local("b"), local("c")], upload, () => {});
    expect(outcome.failedIds).toEqual(["b", "c"]);
    expect(upload).toHaveBeenCalledTimes(2);
  });

  it("reports progress before each upload", async () => {
    const progress: string[] = [];
    await uploadLocalMedia(
      [local("a"), local("b")],
      async (_file, type, order) => ({ id: `s${order}`, url: "u", display_order: order, media_type: type }),
      () => {},
      (done, total) => progress.push(`${done}/${total}`),
    );
    expect(progress).toEqual(["0/2", "1/2", "2/2"]);
  });
});
