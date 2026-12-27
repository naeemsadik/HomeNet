import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { AdminAreasScreen } from "../AdminAreasScreen";
import { deleteArea, fetchArea } from "@/services/areaApi";
import { ApiError } from "@/services/apiClient";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("@/components/AreaPicker", () => ({ AreaPicker: () => null }));
jest.mock("@/components/ModalSafeView", () => ({
  ModalSafeView: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock("../../components/ConfirmDialog", () => ({
  ConfirmDialog: ({ visible, onConfirm }: { visible: boolean; onConfirm: () => void }) =>
    visible ? <button onClick={onConfirm}>Confirm Delete</button> : null,
}));
jest.mock("@/hooks/useAllAreas", () => ({
  allAreasQuery: {
    queryKey: ["areas", "all"],
    queryFn: async () => ({
      items: [
        { id: "thana-1", name: "Gulshan Thana", name_bn: "গুলশান থানা", city: "Dhaka", parent_area_id: null, _count: { children: 0 } },
      ],
      total: 1,
      complete: true,
    }),
  },
  filterAreas: (items: any[]) => items,
  pageAreas: (items: any[]) => ({ items, total: items.length, total_pages: 1 }),
}));
jest.mock("@/services/areaApi", () => ({
  createArea: jest.fn(),
  updateArea: jest.fn(),
  deleteArea: jest.fn(),
  fetchArea: jest.fn(),
  fetchAreaChildren: jest.fn(),
}));

const mockDeleteArea = deleteArea as jest.MockedFunction<typeof deleteArea>;
const mockFetchArea = fetchArea as jest.MockedFunction<typeof fetchArea>;

/** Runs pending work until `find` returns something: the area list and the delete answer arrive when they arrive. */
async function waitFor<T>(find: () => T | null | undefined | false): Promise<T> {
  for (let tries = 0; tries < 100; tries += 1) {
    const found = find();
    if (found) return found;
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
    });
  }
  throw new Error("Waited 1 second and it never appeared");
}

describe("AdminAreasScreen", () => {
  let container: HTMLDivElement;
  let root: { render: (node: React.ReactNode) => void; unmount: () => void };

  beforeEach(() => {
    jest.clearAllMocks();
    container = document.body.appendChild(document.createElement("div"));
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
  });

  it("displays explicit 1407 error banner when deleting a mapped upazila/thana, even if formOpen is true", async () => {
    mockDeleteArea.mockRejectedValueOnce(new ApiError("Cannot delete an upazila or thana that is on the map", 400, 1407));
    mockFetchArea.mockResolvedValueOnce({
      success: true,
      message: "OK",
      data: { id: "thana-1", name: "Gulshan Thana", city: "Dhaka", parent_area_id: null, center_lat: 23.79, center_lng: 90.41, parent: null, children: [] },
    });

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    await act(async () =>
      root.render(
        <QueryClientProvider client={qc}>
          <AdminAreasScreen />
        </QueryClientProvider>,
      ),
    );

    const deleteBtn = await waitFor(() => container.querySelector<HTMLElement>('[aria-label*="Delete"]'));
    await act(async () => deleteBtn.click());

    const confirmBtn = await waitFor(() =>
      [...container.querySelectorAll("button")].find((b) => b.textContent === "Confirm Delete"),
    );
    await act(async () => confirmBtn.click());

    await waitFor(() => container.textContent?.includes("Cannot delete an upazila or thana that is on the map."));
  });
});
