import type * as React from "react";
import { act } from "react";
// Required, not imported: the package ships no types here, as in the other web tests.
const { createRoot } = require("react-dom/client");
import { bn } from "@/i18n/locales/bn";
import { useLanguageStore } from "@/i18n";
import { LocationPicker } from "../LocationPicker.web";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// No Google key, so the OpenStreetMap picker renders; its map library is not what is under test.
jest.mock("@/lib/features", () => ({ ...jest.requireActual("@/lib/features"), GOOGLE_MAPS_API_KEY: "" }));
jest.mock("@/components/icons", () => ({ LocateFixed: () => null, X: () => null }));
jest.mock("leaflet", () => ({}));
jest.mock("leaflet/dist/leaflet.css", () => ({}), { virtual: true });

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
  act(() => useLanguageStore.getState().setLanguage("en"));
});

it("words the map picker in Bangla, with no English left", async () => {
  act(() => useLanguageStore.getState().setLanguage("bn"));
  jest.spyOn(console, "error").mockImplementation(() => undefined);

  await act(async () => root.render(<LocationPicker value={null} openAt={{ lat: 23.8, lng: 90.4 }} onChange={() => undefined} />));

  const shown = container.textContent ?? "";
  expect(shown).toContain(bn.wizard.mapPicker.pinTitle);
  expect(shown).toContain(bn.wizard.mapPicker.useMyLocation);
  expect(shown).toContain(bn.wizard.mapPicker.clickHelp);
  expect(shown).not.toMatch(/[A-Za-z]{3,}/);
});
