import type * as React from "react";
import { act } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AccountPromptBanner } from "@/components/landing/AccountPromptBanner";
import { MobileHeroSearchCard } from "@/components/MobileHeroSearchCard";
import { en } from "@/i18n/locales/en";
import { useAuthStore } from "@/stores/authStore";

// Required, not imported: the package ships no types here, as in the other web tests.
const { createRoot } = require("react-dom/client");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// The card's pickers and area list are not what is under test.
jest.mock("@/components/AreaPicker", () => ({ AreaPicker: () => null }));
jest.mock("@/components/AdvancedFiltersModal", () => ({ AdvancedFiltersModal: () => null }));
jest.mock("@/hooks/useAllAreas", () => ({ useAllAreas: () => ({ data: undefined }) }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), replace: jest.fn() } }));

const signedInUser = { id: "u1", full_name: "Member", email: "m@example.com", avatar_url: null };

let container: HTMLDivElement;
let root: { render: (node: React.ReactNode) => void; unmount: () => void };

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => root.unmount());
  container.remove();
  act(() => useAuthStore.setState({ user: null, hydrated: false }));
});

describe.each([
  ["the home page banner", () => <AccountPromptBanner />, en.home.featureSections.accountBanner.title],
  ["the phone home card", () => <MobileHeroSearchCard />, en.search.mobileHero.signInTitle],
])("%s", (_, element, invitation) => {
  const shown = async (state: { hydrated: boolean; user: typeof signedInUser | null }) => {
    act(() => useAuthStore.setState(state));
    await act(async () => root.render(<QueryClientProvider client={new QueryClient()}>{element()}</QueryClientProvider>));
    return (container.textContent ?? "").includes(invitation);
  };

  it("does not invite anyone to sign in while the saved session is still being restored", async () => {
    expect(await shown({ hydrated: false, user: null })).toBe(false);
  });

  it("invites a visitor once it is known nobody is signed in", async () => {
    expect(await shown({ hydrated: true, user: null })).toBe(true);
  });

  it("never invites someone who is signed in", async () => {
    expect(await shown({ hydrated: true, user: signedInUser })).toBe(false);
  });
});
