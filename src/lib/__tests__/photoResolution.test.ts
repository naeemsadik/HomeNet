import { LOW_RES_EDGE, isLowResolution } from "../photoResolution";

describe("isLowResolution", () => {
  it("flags a photo whose longest side is under 800px", () => {
    expect(LOW_RES_EDGE).toBe(800);
    expect(isLowResolution(720, 540)).toBe(true);
    expect(isLowResolution(480, 799)).toBe(true);
  });

  it("leaves a photo of 800px or more alone, whichever way it is held", () => {
    expect(isLowResolution(800, 600)).toBe(false);
    expect(isLowResolution(600, 800)).toBe(false);
    expect(isLowResolution(4032, 3024)).toBe(false);
  });

  it("says nothing when the size is unknown", () => {
    expect(isLowResolution(undefined, undefined)).toBe(false);
    expect(isLowResolution(0, 0)).toBe(false);
    expect(isLowResolution(640, undefined)).toBe(false);
    expect(isLowResolution(Number.NaN, 300)).toBe(false);
  });
});
