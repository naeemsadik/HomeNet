import React, { act } from "react";
import { MobileHeroSearchCard } from "@/components/MobileHeroSearchCard";
import { router } from "expo-router";

// Required, not imported: the package ships no types here, as in the other web tests.
const { createRoot } = require("react-dom/client");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@/lib/features", () => ({ ...jest.requireActual("@/lib/features"), MESS_ENABLED: true }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/components/AreaPicker", () => ({ AreaPicker: () => null }));
jest.mock("@/components/AdvancedFiltersModal", () => ({ AdvancedFiltersModal: () => null }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

describe("MobileHeroSearchCard with Shared living on", () => {
  it("offers Shared living as a link beside the three tabs, and opens it", async () => {
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    await act(async () => root.render(<MobileHeroSearchCard />));

    const tabs = Array.from(container.querySelectorAll('[role="tablist"] [role="tab"]'));
    expect(tabs.map((tab) => tab.textContent)).toEqual(["Buy", "Rent", "Holiday stay"]);

    // It opens another page, so it is a link, and not one of the tab list's tabs.
    const link = container.querySelector('[role="link"][aria-label="Shared living"]');
    expect(link).toBeTruthy();
    expect(link?.closest('[role="tablist"]')).toBeNull();

    await act(async () => {
      link?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(router.push).toHaveBeenCalledWith("/mess");

    await act(async () => root.unmount());
    container.remove();
  });
});
