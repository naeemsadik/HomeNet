import React from "react";
import renderer, { act, type ReactTestInstance, type ReactTestRenderer } from "react-test-renderer";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Dimensions } from "react-native";
import { router } from "expo-router";
import { BrowseScreen } from "@/screens/BrowseScreen";
import { getProperties } from "@/services/propertyApi";
import { fetchAreas } from "@/services/areaApi";
import { useAuthStore } from "@/stores/authStore";
import { useAuthModalStore } from "@/stores/useAuthModalStore";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let mockParams: Record<string, string> = {};
let mockActive: string | undefined;
jest.mock("expo-router", () => ({
  ...jest.requireActual("expo-router"),
  useLocalSearchParams: () => mockParams,
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), setParams: jest.fn(), canGoBack: () => false },
  usePathname: () => "/billboards",
  useIsFocused: () => true,
}));
jest.mock("@/services/propertyApi", () => ({ getProperties: jest.fn(), getPropertiesInAreas: jest.fn() }));
jest.mock("@/services/areaApi", () => ({ fetchAreas: jest.fn() }));
jest.mock("@/components/AppChrome", () => ({
  AppChrome: ({ children, active, customTopBar }: { children: React.ReactNode; active?: string; customTopBar?: React.ReactNode }) => {
    mockActive = active;
    return <>{customTopBar}{children}</>;
  },
}));

const getProps = getProperties as jest.Mock;
const board = {
  id: "b1", title: "Board at Mohakhali", type: "commercial", subtype: "billboard", listing_type: "rent", status: "active",
  price: 80000, price_currency: "BDT", media: [], created_at: "2026-10-01T00:00:00Z",
  amenities: { billboard: { width_ft: 40, height_ft: 20 } },
};

const textOf = (node: ReactTestInstance): string =>
  node.children.map((child) => (typeof child === "string" ? child : textOf(child))).join(" ");
const mounted: ReactTestRenderer[] = [];

async function mount() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  let tree!: ReactTestRenderer;
  await act(async () => {
    tree = renderer.create(
      <QueryClientProvider client={client}><BrowseScreen mode="billboard" /></QueryClientProvider>,
    );
  });
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 20)); });
  mounted.push(tree);
  return tree;
}
const button = (tree: ReactTestRenderer, label: string) =>
  tree.root.findAll((n) => typeof n.props.onPress === "function" && (n.props.accessibilityLabel === label || n.props.label === label || textOf(n) === label))[0];
const desktop = () => jest.spyOn(Dimensions, "get").mockReturnValue({ width: 1280, height: 900, scale: 2, fontScale: 1 });

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
  getProps.mockResolvedValue({ data: { items: [board], total: 1, page: 1, limit: 20 } });
  (fetchAreas as jest.Mock).mockResolvedValue({ data: { items: [], total: 0, page: 1, limit: 100 } });
});
afterEach(() => {
  for (const tree of mounted.splice(0)) act(() => tree.unmount());
  jest.restoreAllMocks();
});

describe("the billboards page", () => {
  it("opens on the billboards themselves, asked for by kind, with no search form first", async () => {
    const tree = await mount();
    expect(getProps.mock.calls[0][0]).toMatchObject({ type: "commercial", subtype: "billboard", listing_type: "rent" });
    const text = textOf(tree.root);
    expect(text).toContain("Billboards for rent in Bangladesh (1)");
    expect(text).toContain("40 × 20 ft");
    expect(mockActive).toBe("billboards");
  });

  it("does not call itself a search for property for sale", async () => {
    desktop();
    const tree = await mount();
    expect(textOf(tree.root)).not.toMatch(/for sale/i);
  });

  it("invites owners when there are none, and never says a filter is to blame", async () => {
    getProps.mockResolvedValue({ data: { items: [], total: 0, page: 1, limit: 20 } });
    const tree = await mount();
    expect(textOf(tree.root)).toContain("No billboards listed here yet");
    expect(textOf(tree.root)).not.toContain("Reset all filters");
  });

  it("offers to clear the filters when they are why nothing matched", async () => {
    mockParams = { min_price: "500000" };
    getProps.mockResolvedValue({ data: { items: [], total: 0, page: 1, limit: 20 } });
    const tree = await mount();
    expect(textOf(tree.root)).toContain("No billboards match these filters");
    expect(textOf(tree.root)).toContain("Reset all filters");
  });

  it("says loading failed, with a retry, instead of saying there are none", async () => {
    getProps.mockRejectedValue(new Error("down"));
    const tree = await mount();
    expect(textOf(tree.root)).toContain("Could not load");
    expect(textOf(tree.root)).not.toContain("No billboards listed");
    // "(0)" would say there are none.
    expect(textOf(tree.root)).not.toContain("(0)");
  });

  it("starts a billboard listing for a signed-in owner, and asks others to sign in first", async () => {
    getProps.mockResolvedValue({ data: { items: [], total: 0, page: 1, limit: 20 } });
    const form = "/property/create?type=commercial&subtype=billboard&listing_type=rent";
    const tree = await mount();
    const open = jest.fn();
    useAuthModalStore.setState({ open } as never);
    useAuthStore.setState({ user: null } as never);
    act(() => button(tree, "List your billboard").props.onPress());
    expect(router.push).not.toHaveBeenCalled();
    act(() => open.mock.calls[0][0]());
    expect(router.push).toHaveBeenCalledWith(form);
  });

  it.each([["phone", () => undefined], ["desktop", desktop]])("asks nothing about bedrooms on a %s", async (_name, size) => {
    size();
    const tree = await mount();
    const filters = tree.root.findAll((n) => n.props.accessibilityLabel === "Filters" || /filters/i.test(String(n.props.accessibilityLabel ?? "")))
      .find((n) => typeof n.props.onPress === "function")!;
    act(() => filters.props.onPress());
    const labels = tree.root.findAll((n) => typeof n.props.accessibilityLabel === "string").map((n) => n.props.accessibilityLabel).join("|");
    expect(labels).not.toMatch(/bedroom|bathroom|property type/i);
    expect(textOf(tree.root)).not.toMatch(/bedroom|bathroom|amenities/i);
    expect(labels).toMatch(/size/i);
  });
});
