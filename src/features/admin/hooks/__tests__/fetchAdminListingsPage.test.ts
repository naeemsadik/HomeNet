import { getAdminProperties } from "@/services/propertyApi";
import { getMessModeration } from "@/features/mess/api/messApi";
import { fetchAdminListingsPage } from "../useAdminProperties";

jest.mock("@/services/propertyApi", () => ({
  getAdminProperties: jest.fn(),
  adminUpdateProperty: jest.fn(),
  adminDeleteProperty: jest.fn(),
}));
jest.mock("@/features/mess/api/messApi", () => ({
  getMessModeration: jest.fn(),
  moderateMess: jest.fn(),
}));

beforeEach(() => jest.clearAllMocks());

describe("fetchAdminListingsPage", () => {
  it("reads the mess queue for the mess filter, in the admin row shape", async () => {
    (getMessModeration as jest.Mock).mockResolvedValueOnce({
      items: [
        {
          id: "m1",
          title: "Seats near UIU",
          subtype: "mess",
          status: "pending",
          is_verified: false,
          ready_to_publish: false,
          all_in_min: 5200,
          rent_from: 4500,
          created_at: "2026-11-30T00:00:00Z",
          updated_at: "2026-11-30T00:00:00Z",
          area: { id: "a1", name: "Badda" },
          cover: { url: "https://img/room.jpg", label: "room" },
          lister: { id: "u1", full_name: "Owner", avatar_url: null },
        },
      ],
      total: 1,
      page: 1,
      limit: 20,
    });

    const page = await fetchAdminListingsPage({ status: "pending", subtype: "mess,seat_share" }, 1);

    expect(getMessModeration).toHaveBeenCalledWith({ status: "pending", page: 1, limit: 20 });
    expect(getAdminProperties).not.toHaveBeenCalled();
    expect(page.items[0]).toMatchObject({
      id: "m1",
      subtype: "mess",
      price: 4500,
      price_currency: "BDT",
      user: { full_name: "Owner" },
      media: [{ url: "https://img/room.jpg" }],
    });
  });

  it("reads the property list otherwise", async () => {
    (getAdminProperties as jest.Mock).mockResolvedValueOnce({ data: { items: [], total: 0, page: 2, limit: 20 } });

    await fetchAdminListingsPage({ status: "pending", search: "gulshan" }, 2);

    expect(getAdminProperties).toHaveBeenCalledWith({ page: 2, limit: 20, status: "pending", search: "gulshan" });
    expect(getMessModeration).not.toHaveBeenCalled();
  });
});
