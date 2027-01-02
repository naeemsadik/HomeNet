import { bn } from "@/i18n/locales/bn";
import { en } from "@/i18n/locales/en";
import { MIN_PHOTOS, hasEnoughPhotos, photoCount, savesWithFewPhotos } from "../photoRule";

const photo = { mediaType: "image" as const };
const video = { mediaType: "video" as const };

describe("photo rule", () => {
  it("needs four photos, as the API does", () => {
    expect(MIN_PHOTOS).toBe(4);
    expect(hasEnoughPhotos(0)).toBe(false);
    expect(hasEnoughPhotos(3)).toBe(false);
    expect(hasEnoughPhotos(4)).toBe(true);
  });

  it("does not count a video as a photo", () => {
    expect(photoCount([video])).toBe(0);
    expect(hasEnoughPhotos(photoCount([photo, photo, photo, video]))).toBe(false);
    expect(photoCount([video, photo])).toBe(1);
  });

  it("lets a draft be saved without photos", () => {
    expect(savesWithFewPhotos({ status: "draft" }, 0)).toBe(true);
    expect(savesWithFewPhotos({ status: "draft" }, 2)).toBe(true);
  });

  it("treats a pending listing that never had enough photos as a saved draft", () => {
    // The API files a draft as pending once its title, type, purpose, price and phone are in.
    expect(savesWithFewPhotos({ status: "pending" }, 0)).toBe(true);
    expect(savesWithFewPhotos({ status: "pending" }, 3)).toBe(true);
    expect(savesWithFewPhotos({ status: "pending" }, 4)).toBe(false);
  });

  it("asks every other listing for its photos, and one approved but not published yet", () => {
    for (const status of ["active", "rejected", "archived", "sold"] as const) {
      expect(savesWithFewPhotos({ status }, 0)).toBe(false);
      expect(savesWithFewPhotos({ status }, 3)).toBe(false);
    }
    expect(savesWithFewPhotos({ status: "draft", ready_to_publish: true }, 0)).toBe(false);
  });

  it("gives the same number in the message for a listing the API sends back", () => {
    expect(en.errors.cannotSubmit).toContain(`at least ${MIN_PHOTOS} photos`);
    expect(bn.errors.cannotSubmit).toContain("অন্তত ৪টি ছবি");
  });
});
