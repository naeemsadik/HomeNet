import { MIN_PHOTOS, hasEnoughPhotos, photoCount } from "../photoRule";

const photo = { mediaType: "image" as const };
const video = { mediaType: "video" as const };

describe("photo rule", () => {
  it("needs one photo", () => {
    expect(MIN_PHOTOS).toBe(1);
    expect(hasEnoughPhotos(0)).toBe(false);
    expect(hasEnoughPhotos(1)).toBe(true);
  });

  it("does not count a video as a photo", () => {
    expect(photoCount([video])).toBe(0);
    expect(hasEnoughPhotos(photoCount([video, video]))).toBe(false);
    expect(photoCount([video, photo])).toBe(1);
  });
});
