import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import renderer, { act } from "react-test-renderer";
import { LiveVisitors } from "../LiveVisitors";
import { LiveVisitorsHeartbeat } from "../useLiveVisitors";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

it("sends nothing and shows nothing in the Android app", async () => {
  const server = jest.fn();
  global.fetch = server;
  let tree: renderer.ReactTestRenderer;
  await act(async () => {
    tree = renderer.create(
      <QueryClientProvider client={new QueryClient()}>
        <LiveVisitorsHeartbeat />
        <LiveVisitors />
      </QueryClientProvider>,
    );
  });
  expect(tree!.toJSON()).toBeNull();
  expect(server).not.toHaveBeenCalled();
  act(() => tree!.unmount());
});
