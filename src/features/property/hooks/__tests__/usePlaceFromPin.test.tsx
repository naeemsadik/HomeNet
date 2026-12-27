import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { ApiError } from "@/services/apiClient";
import { fetchAreaAtPoint } from "@/services/areaApi";
import { usePlaceFromPin, type PlaceFromPin } from "../usePlaceFromPin";
import type { Area } from "@/types/api";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mockEmptyAreas: Area[] = [];
jest.mock("@/hooks/useAllAreas", () => ({
  useAllAreas: () => ({ data: { items: mockEmptyAreas } }),
}));
jest.mock("@/services/areaApi", () => ({
  fetchAreaAtPoint: jest.fn(),
}));
jest.mock("@/services/geocodeApi", () => ({
  reverseGeocode: jest.fn(async () => null),
}));

const mockFetchAreaAtPoint = fetchAreaAtPoint as jest.MockedFunction<typeof fetchAreaAtPoint>;

describe("usePlaceFromPin resolve state machine & manual precedence", () => {
  let container: HTMLDivElement;
  let root: { render: (node: React.ReactNode) => void; unmount: () => void };
  let latestPlace: PlaceFromPin;
  const writeMock = jest.fn();
  let currentVal = { areaId: "", address: "" };

  function Harness({ pin }: { pin: { lat: number; lng: number } | null }) {
    latestPlace = usePlaceFromPin({
      pin,
      value: currentVal,
      read: () => currentVal,
      write: (patch) => {
        writeMock(patch);
        if (patch.areaId !== undefined) currentVal = { ...currentVal, areaId: patch.areaId };
      },
    });
    return null;
  }

  beforeEach(() => {
    jest.useFakeTimers();
    jest.clearAllMocks();
    currentVal = { areaId: "", address: "" };
    container = document.body.appendChild(document.createElement("div"));
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    jest.useRealTimers();
  });

  const renderPin = async (pin: { lat: number; lng: number } | null) => {
    const qc = new QueryClient();
    await act(async () =>
      root.render(
        <QueryClientProvider client={qc}>
          <Harness pin={pin} />
        </QueryClientProvider>,
      ),
    );
  };

  it("maps 503/1406 to unavailable (never outside_bangladesh) and 429 to rate_limited", async () => {
    mockFetchAreaAtPoint.mockRejectedValueOnce(new ApiError("Import not ready", 503, 1406));
    await renderPin({ lat: 23.792512, lng: 90.407812 });
    await act(async () => void (await jest.advanceTimersByTimeAsync(800)));

    expect(mockFetchAreaAtPoint).toHaveBeenCalledWith(
      { lat: 23.792512, lng: 90.407812 },
      expect.objectContaining({ signal: expect.any(AbortSignal) }),
    );
    expect(latestPlace.resolveStatus).toBe("unavailable");

    mockFetchAreaAtPoint.mockRejectedValueOnce(new ApiError("Rate limited", 429, 1000));
    await renderPin({ lat: 23.81, lng: 90.42 });
    await act(async () => void (await jest.advanceTimersByTimeAsync(800)));
    expect(latestPlace.resolveStatus).toBe("rate_limited");
  });

  it("maps inside_bangladesh: false to outside_bangladesh and invalid coords without HTTP calls", async () => {
    mockFetchAreaAtPoint.mockResolvedValueOnce({
      inside_bangladesh: false,
      district: null,
      area: null,
      match: "none",
      distance_km: null,
      alternatives: [],
    });
    await renderPin({ lat: 22.5726, lng: 88.3639 });
    await act(async () => void (await jest.advanceTimersByTimeAsync(800)));
    expect(latestPlace.resolveStatus).toBe("outside_bangladesh");

    mockFetchAreaAtPoint.mockClear();
    await renderPin({ lat: 999, lng: 90 });
    await act(async () => void (await jest.advanceTimersByTimeAsync(800)));
    expect(latestPlace.resolveStatus).toBe("invalid_coords");
    expect(mockFetchAreaAtPoint).not.toHaveBeenCalled();
  });

  it("cancels and beats in-flight resolve when the user manually chooses an area", async () => {
    let capturedSignal: AbortSignal | undefined;
    let resolvePending!: (val: any) => void;
    mockFetchAreaAtPoint.mockImplementationOnce((_pt, opts) => {
      capturedSignal = opts?.signal;
      return new Promise((res) => {
        resolvePending = res;
      });
    });

    await renderPin({ lat: 23.79, lng: 90.41 });
    await act(async () => void (await jest.advanceTimersByTimeAsync(750)));
    expect(capturedSignal?.aborted).toBe(false);

    const manualArea: Area = { id: "manual-banani", name: "Banani", city: "Dhaka", parent_area_id: null };
    await act(async () => latestPlace.chooseArea(manualArea));
    expect(capturedSignal?.aborted).toBe(true);
    expect(currentVal.areaId).toBe("manual-banani");

    // Even if the stale promise resolves late, manual selection wins
    await act(async () => {
      resolvePending({
        inside_bangladesh: true,
        district: { id: "d1", name: "Dhaka" },
        area: { id: "stale-gulshan", name: "Gulshan", city: "Dhaka", parent_area_id: null },
        match: "boundary",
        distance_km: 0,
        alternatives: [],
      });
    });
    expect(currentVal.areaId).toBe("manual-banani");
  });
});
