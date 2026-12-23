import { readFileSync } from "node:fs";
import apiClient from "@/services/apiClient";
import { uploadPropertyMedia } from "@/services/propertyApi";
import { upsertPropertyDtoSchema } from "@/lib/schemas/property";
import { checkPickedMedia, MAX_VIDEO_BYTES } from "../imagePrep";
import { uploadLocalMedia } from "@/features/property/utils/localMedia";

describe("picking a video", () => {
  const pick = (mimeType: string, fileSize = 1000) => checkPickedMedia({ uri: "blob:x", mimeType, fileSize }, "video");

  it("accepts what the API stores: MP4, and the MOV an iPhone records", () => {
    expect(pick("video/mp4")).toBeNull();
    expect(pick("video/quicktime")).toBeNull();
  });

  it("refuses WebM and oversized files up front, with a reason, instead of failing after the upload", () => {
    expect(pick("video/webm")).toBe("videoType");
    expect(pick("video/mp4", MAX_VIDEO_BYTES + 1)).toBe("videoSize");
  });
});

describe("uploading a video", () => {
  it("sends the original file as a video, with time for 100 MB on a slow line", async () => {
    const post = jest.spyOn(apiClient, "post").mockResolvedValue({ data: { success: true, data: { id: "v1" } } });
    const file = new File(["raw-bytes"], "tour.mov", { type: "video/quicktime" });
    await uploadPropertyMedia("p1", file, "video", 3);
    const [path, body, config] = post.mock.calls[0] as [string, FormData, { timeout: number }];
    expect(path).toBe("/v1/properties/p1/media");
    expect(body.get("media_type")).toBe("video");
    expect(body.get("display_order")).toBe("3");
    expect((body.get("file") as File).name).toBe("tour.mov");
    expect((body.get("file") as File).size).toBe(file.size);
    expect(config.timeout).toBe(600_000);
    post.mockRestore();
  });

  it("uploads the videos of a draft along with its photos", async () => {
    const photo = new File(["a"], "a.jpg");
    const video = new File(["b"], "b.mp4");
    const upload = jest.fn(async (_file: unknown, media_type: "image" | "video", display_order: number) => ({ id: "s", url: "u", display_order, media_type }));
    const stored: unknown[] = [];
    await uploadLocalMedia(
      [
        { id: "1", url: "blob:a", displayOrder: 0, mediaType: "image", file: photo },
        { id: "2", url: "blob:b", displayOrder: 1, mediaType: "video", file: video },
      ],
      upload,
      (_id, item) => stored.push(item.mediaType),
    );
    expect(upload).toHaveBeenNthCalledWith(2, video, "video", 1);
    expect(stored).toEqual(["image", "video"]);
  });
});

it("keeps video media through the listing schema", () => {
  const media = [{ media_type: "video", url: "https://res.cloudinary.com/demo/video/upload/v1/a.mp4", display_order: 0 }];
  expect(upsertPropertyDtoSchema.partial().parse({ media }).media).toEqual([expect.objectContaining(media[0])]);
});

it("lets the browser play Cloudinary video: media-src is in the site's CSP", () => {
  const vercel = JSON.parse(readFileSync("vercel.json", "utf8")) as { headers: { headers: { key: string; value: string }[] }[] };
  const csp = vercel.headers.flatMap((rule) => rule.headers).find((h) => h.key === "Content-Security-Policy")!.value;
  const mediaSrc = csp.split(";").map((d) => d.trim()).find((d) => d.startsWith("media-src "));
  expect(mediaSrc?.split(" ").slice(1)).toEqual(["'self'", "blob:", "https://res.cloudinary.com"]);
});
