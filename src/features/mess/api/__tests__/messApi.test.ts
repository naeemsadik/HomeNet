import apiClient from "@/services/apiClient";
import { archiveProperty, deleteProperty, publishProperty, submitProperty, uploadPropertyMedia } from "@/services/propertyApi";
import { httpBackend } from "../messApi";

jest.mock("@/services/apiClient", () => ({
  ...jest.requireActual("@/services/apiClient"),
  __esModule: true,
  default: { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() },
}));

jest.mock("@/services/propertyApi", () => ({
  submitProperty: jest.fn(),
  archiveProperty: jest.fn(),
  deleteProperty: jest.fn(),
  publishProperty: jest.fn(),
  uploadPropertyMedia: jest.fn(),
  deletePropertyMedia: jest.fn(),
}));

const client = apiClient as unknown as Record<"get" | "post" | "put" | "patch", jest.Mock>;
const ok = <T>(data: T) => ({ data: { success: true, message: "OK", data } });

beforeEach(() => jest.clearAllMocks());

describe("httpBackend (the PRD 2.3 contract)", () => {
  it("searches GET /v1/mess with the filters as API query params", async () => {
    client.get.mockResolvedValueOnce(ok({ items: [], total: 0, page: 1, limit: 20 }));
    await httpBackend.searchMess({ campus_id: "c-uiu", max_walk_min: 15, meal_system: ["meal_manager"], no_smoking: true }, 1, 20);
    expect(client.get).toHaveBeenCalledWith("/v1/mess", {
      params: { page: 1, limit: 20, campus_id: "c-uiu", max_walk_min: 15, meal_system: "meal_manager", no_smoking: true },
    });
  });

  it("unwraps the envelope", async () => {
    client.get.mockResolvedValueOnce(ok({ id: "m1" }));
    await expect(httpBackend.getMessDetail("m1")).resolves.toEqual({ id: "m1" });
  });

  it("fails clearly when a success carries no data", async () => {
    client.get.mockResolvedValueOnce({ data: { success: true, message: "Empty", data: null } });
    await expect(httpBackend.getMessDetail("m1")).rejects.toThrow();
  });

  it("encodes ids in the path", async () => {
    client.get.mockResolvedValueOnce(ok({}));
    await httpBackend.getMessDetail("a/b");
    expect(client.get).toHaveBeenCalledWith("/v1/mess/a%2Fb");
  });

  it("upserts drafts with POST /v1/mess", async () => {
    client.post.mockResolvedValueOnce(ok({ id: "m1", status: "draft" }));
    const dto = { property_id: "m1", charges: [{ category: "gas" as const, billing: "included" as const }] };
    await expect(httpBackend.upsertMess(dto)).resolves.toEqual({ id: "m1", status: "draft" });
    expect(client.post).toHaveBeenCalledWith("/v1/mess", dto);
  });

  it("asks for a number with POST /v1/mess/:id/contact and the channel", async () => {
    client.post.mockResolvedValueOnce(ok({ phone: "+8801700000001" }));
    await expect(httpBackend.contactLister("m1", "phone")).resolves.toEqual({ phone: "+8801700000001" });
    expect(client.post).toHaveBeenCalledWith("/v1/mess/m1/contact", { channel: "phone" });
  });

  it("changes a seat with PATCH /v1/mess/:id/seats/:seatId", async () => {
    client.patch.mockResolvedValueOnce(ok(null));
    await httpBackend.setSeatStatus("m1", "s1", "filled");
    expect(client.patch).toHaveBeenCalledWith("/v1/mess/m1/seats/s1", { status: "filled" });
  });

  it("confirms with POST /v1/mess/:id/confirm and reports with a reason", async () => {
    client.post.mockResolvedValue(ok(null));
    await httpBackend.confirmAvailable("m1");
    await httpBackend.reportMess("m1", "fake_listing");
    expect(client.post).toHaveBeenNthCalledWith(1, "/v1/mess/m1/confirm");
    expect(client.post).toHaveBeenNthCalledWith(2, "/v1/mess/m1/report", { reason: "fake_listing" });
  });

  it("submits with POST /v1/mess/:id/submit", async () => {
    client.post.mockResolvedValueOnce(ok({ id: "m1", status: "pending" }));
    await expect(httpBackend.submitMess("m1")).resolves.toEqual({ id: "m1", status: "pending" });
    expect(client.post).toHaveBeenCalledWith("/v1/mess/m1/submit");
    expect(submitProperty).not.toHaveBeenCalled();
  });

  it("uploads a labelled photo to POST /v1/mess/:id/media, without a media_type field", async () => {
    client.post.mockResolvedValueOnce(ok({ id: "p1", url: "u", label: "washroom", display_order: 2 }));
    const file = { uri: "file://x.jpg", name: "x.jpg", type: "image/jpeg" };
    await expect(httpBackend.uploadMessMedia("m1", file, "washroom", 2)).resolves.toEqual({
      id: "p1",
      url: "u",
      label: "washroom",
      display_order: 2,
    });
    const [path, form] = client.post.mock.calls[0] as [string, FormData];
    expect(path).toBe("/v1/mess/m1/media");
    expect(form.get("label")).toBe("washroom");
    expect(form.get("display_order")).toBe("2");
    // The API refuses fields it does not know.
    expect(form.get("media_type")).toBeNull();
    expect(uploadPropertyMedia).not.toHaveBeenCalled();
  });

  it("deletes a photo with DELETE /v1/mess/media/:id", async () => {
    const del = (apiClient as unknown as { delete: jest.Mock }).delete;
    del.mockResolvedValueOnce(ok(null));
    await httpBackend.deleteMessMedia("p/1");
    expect(del).toHaveBeenCalledWith("/v1/mess/media/p%2F1");
  });

  it("reads the full university list from the staff route", async () => {
    client.get.mockResolvedValueOnce(ok([]));
    await httpBackend.getAdminUniversities();
    expect(client.get).toHaveBeenCalledWith("/v1/universities/admin");
  });

  it("pages the lister's own listings with GET /v1/mess/my", async () => {
    client.get.mockResolvedValueOnce(ok({ items: [], total: 0, page: 2, limit: 50 }));
    await httpBackend.getMyMessListings(2);
    expect(client.get).toHaveBeenCalledWith("/v1/mess/my", { params: { page: 2, limit: 50 } });
  });

  it("archives, deletes and publishes through the owner's property routes", async () => {
    const done = { success: true, message: "OK", data: null };
    (archiveProperty as jest.Mock).mockResolvedValueOnce(done);
    (deleteProperty as jest.Mock).mockResolvedValueOnce(done);
    (publishProperty as jest.Mock).mockResolvedValueOnce(done);
    await httpBackend.archiveMess("m1");
    await httpBackend.deleteMess("m1");
    await httpBackend.publishMess("m1");
    expect(archiveProperty).toHaveBeenCalledWith("m1");
    expect(deleteProperty).toHaveBeenCalledWith("m1");
    expect(publishProperty).toHaveBeenCalledWith("m1");
  });

  it("reads seat preferences as null when there are none", async () => {
    client.get.mockResolvedValueOnce(ok(null));
    await expect(httpBackend.getSeatPreferences()).resolves.toBeNull();
  });
});
