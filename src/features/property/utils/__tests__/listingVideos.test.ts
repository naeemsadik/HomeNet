import { isListingPhoto, isListingVideo, listingCover, listingPhotos, listingVideos } from "../listingMedia";
import { videoPoster, videoSources } from "@/lib/cloudinaryImage";

const BASE = "https://res.cloudinary.com/demo/video/upload";
const FILE = "v1797072137/homenet/properties/p1/videos/tour";

/** The media of a live listing, as GET /v1/properties/:id answers it: the video comes first. */
const media = [
  { id: "v1", media_type: "video", url: `${BASE}/${FILE}.mp4`, thumbnail_url: `${BASE}/w_400,h_300,c_fill,so_0/${FILE}.mp4`, display_order: 0 },
  { id: "i1", media_type: "image", url: "https://res.cloudinary.com/demo/image/upload/v1/a.jpg", thumbnail_url: null, display_order: 1 },
];

describe("listing videos", () => {
  it("returns the videos in display order and keeps them out of the photos", () => {
    const second = { ...media[0], id: "v0", url: `${BASE}/v1/second.mp4`, display_order: 4 };
    expect(listingVideos([second, ...media]).map((video) => video.id)).toEqual(["v1", "v0"]);
    expect(listingPhotos(media)).toEqual([media[1].url]);
    expect(listingCover(media)).toBe(media[1].url);
    expect(listingVideos(null)).toEqual([]);
  });

  it("recognises a video by its address when the API sends no type, as in lists", () => {
    for (const url of [`${BASE}/v1/tour`, "https://cdn.example/tour.MOV", "https://cdn.example/tour.mp4?x=1"]) {
      expect(isListingVideo({ url })).toBe(true);
      expect(isListingPhoto({ url })).toBe(false);
    }
    expect(isListingVideo({ url: "https://cdn.example/video-room.jpg" })).toBe(false);
    expect(isListingVideo({ url: "", media_type: "video" })).toBe(false);
  });
});

describe("video delivery", () => {
  it("makes a still JPEG for the poster: the API's thumbnail_url is itself an MP4", () => {
    expect(videoPoster(media[0].url, 1280)).toBe(`${BASE}/so_0,w_1280,c_limit,q_auto,f_jpg/${FILE}.jpg`);
    expect(videoPoster("https://cdn.example/tour.mp4", 1280)).toBeUndefined();
  });

  it("plays an MP4 as stored, with an H.264 copy for browsers that cannot decode it", () => {
    expect(videoSources(`${BASE}/${FILE}.mp4`)).toEqual([`${BASE}/${FILE}.mp4`, `${BASE}/f_mp4,vc_h264,q_auto/${FILE}.mp4`]);
  });

  it("asks for the H.264 copy first for an iPhone MOV, which most browsers refuse", () => {
    expect(videoSources(`${BASE}/${FILE}.mov`)).toEqual([`${BASE}/f_mp4,vc_h264,q_auto/${FILE}.mp4`, `${BASE}/${FILE}.mov`]);
    expect(videoSources("https://cdn.example/tour.mov")).toEqual(["https://cdn.example/tour.mov"]);
  });
});
