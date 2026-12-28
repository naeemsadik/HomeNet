import { MIN_PHOTOS, hasEnoughPhotos, photoCount, savesWithoutPhotos } from "../photoRule";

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

  it("lets a draft be saved without photos", () => {
    expect(savesWithoutPhotos({ status: "draft" }, 0)).toBe(true);
    expect(savesWithoutPhotos({ status: "draft" }, 2)).toBe(true);
  });

  it("treats a pending listing that never had a photo as a saved draft", () => {
    // The API files a draft as pending once its title, type, purpose, price and phone are in.
    expect(savesWithoutPhotos({ status: "pending" }, 0)).toBe(true);
    expect(savesWithoutPhotos({ status: "pending" }, 1)).toBe(false);
  });

  it("asks every other listing for a photo, and one approved but not published yet", () => {
    for (const status of ["active", "rejected", "archived", "sold"] as const) {
      expect(savesWithoutPhotos({ status }, 0)).toBe(false);
    }
    expect(savesWithoutPhotos({ status: "draft", ready_to_publish: true }, 0)).toBe(false);
  });
});
