import { ApiError } from "@/services/apiClient";
import { detailAvailability } from "../detailAvailability";

// A crawler that renders a live listing while the API is down must not be told
// the listing is gone: that answer (noindex, no canonical) drops real URLs.
describe("detailAvailability: gone vs temporarily unavailable", () => {
  it("is 'found' when the listing loaded", () => {
    expect(detailAvailability({ hasProperty: true, error: null })).toBe("found");
  });

  it("is 'missing' when the API answered without a listing or with a 404", () => {
    expect(detailAvailability({ hasProperty: false, error: null })).toBe("missing");
    expect(detailAvailability({ hasProperty: false, error: new ApiError("Not found", 404) })).toBe("missing");
    expect(detailAvailability({ hasProperty: false, error: new ApiError("Gone", 410) })).toBe("missing");
  });

  it("is 'unavailable' for a server error, a timeout or a lost connection", () => {
    expect(detailAvailability({ hasProperty: false, error: new ApiError("x", 500) })).toBe("unavailable");
    expect(detailAvailability({ hasProperty: false, error: new ApiError("x", 503) })).toBe("unavailable");
    expect(detailAvailability({ hasProperty: false, error: new ApiError("timeout of 15000ms exceeded") })).toBe("unavailable");
    expect(detailAvailability({ hasProperty: false, error: new Error("Network Error") })).toBe("unavailable");
  });
});
