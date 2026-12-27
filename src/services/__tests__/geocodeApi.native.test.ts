import { reverseGeocode } from "@/services/geocodeApi";

it("names the app to OpenStreetMap, which refuses the name Android sends by itself", async () => {
  const fetchMock = jest.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ address: { road: "Road 11", suburb: "Banani", city: "Dhaka" } }),
  });
  (globalThis as { fetch: unknown }).fetch = fetchMock;

  await expect(reverseGeocode({ lat: 23.7937, lng: 90.4043 })).resolves.toMatchObject({ address: "Road 11, Banani, Dhaka" });
  expect(fetchMock.mock.calls[0][1].headers).toEqual({ Accept: "application/json", "User-Agent": "HomenetBD-App" });
});
