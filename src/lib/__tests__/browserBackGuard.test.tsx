import React, { act } from "react";
import renderer from "react-test-renderer";
import { useBrowserBackGuard } from "../browserBackGuard";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("react-native", () => ({ Platform: { OS: "web" } }));

/** A tab three pages into its history. `routed` counts the steps the router was told about. */
const tab = { index: 3, routed: 0 };
const move = (step = 0) => {
  tab.index += step;
  window.dispatchEvent(new PopStateEvent("popstate"));
};
const router = () => {
  tab.routed += 1;
};

beforeEach(() => {
  Object.assign(tab, { index: 3, routed: 0 });
  jest.spyOn(window.history, "go").mockImplementation(move);
  window.addEventListener("popstate", router);
});
afterEach(() => {
  jest.restoreAllMocks();
  window.removeEventListener("popstate", router);
  delete (window as { navigation?: unknown }).navigation;
});

it.each([
  ["Back", -1, true],
  ["Forward", 1, true],
  ["a two-page Back", -2, true],
  ["Back without the Navigation API", -1, false],
])("holds %s until the editor agrees, then takes it", (_name, step, api) => {
  if (api) {
    const currentEntry = Object.defineProperty({}, "index", { get: () => tab.index });
    Object.defineProperty(window, "navigation", { configurable: true, value: { currentEntry } });
  }
  const onBlocked = jest.fn();
  const Probe = ({ on }: { on: boolean }) => {
    useBrowserBackGuard(on, onBlocked);
    return null;
  };
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(<Probe on />);
  });
  act(() => move(step));
  expect(onBlocked).toHaveBeenCalledTimes(1);
  expect(tab).toEqual({ index: 3, routed: 0 });

  act(() => tree.update(<Probe on={false} />));
  act(() => onBlocked.mock.calls[0][0]());
  expect(tab).toEqual({ index: 3 + step, routed: 1 });
  act(() => tree.unmount());
});
