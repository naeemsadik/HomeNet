import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import renderer, { act } from "react-test-renderer";
import { useLanguageStore } from "@/i18n";
import { LiveVisitors } from "../LiveVisitors";
import { LiveVisitorsHeartbeat } from "../useLiveVisitors";
import { currentVisitorId } from "../visitorId";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const server = jest.fn();
let tree: renderer.ReactTestRenderer;
let client: QueryClient;

const open = async () => {
  client = new QueryClient();
  await act(async () => {
    tree = renderer.create(
      <QueryClientProvider client={client}>
        <LiveVisitorsHeartbeat />
        <LiveVisitors />
        <LiveVisitors />
      </QueryClientProvider>,
    );
  });
  await act(async () => {
    await jest.advanceTimersByTimeAsync(10);
  });
};
const shown = () => JSON.stringify(tree.toJSON());

beforeEach(() => {
  jest.useFakeTimers();
  localStorage.clear();
  server.mockReset().mockImplementation(async () => ({ ok: true, json: async () => ({ active: 25 }) }));
  global.fetch = server;
});
afterEach(() => {
  act(() => {
    tree?.unmount();
    client?.clear();
    useLanguageStore.getState().setLanguage("en");
  });
  jest.useRealTimers();
});

it("shows the real count, sends one ping for both places it is shown, and pings again each minute", async () => {
  await open();
  expect(shown()).toContain("25 people are on HomeNet now");
  expect(server).toHaveBeenCalledTimes(1);
  expect(JSON.parse(server.mock.calls[0][1].body)).toEqual({ id: expect.stringMatching(/^[0-9a-f]{32}$/) });
  await act(async () => {
    await jest.advanceTimersByTimeAsync(60_000);
  });
  expect(server).toHaveBeenCalledTimes(2);
  expect(server.mock.calls[1][1].body).toBe(server.mock.calls[0][1].body);
});

it("keeps asking after one lost ping, and shows the count again", async () => {
  await open();
  server.mockRejectedValueOnce(new Error("timeout"));
  const minute = () => act(async () => {
    await jest.advanceTimersByTimeAsync(60_000);
  });
  await minute();
  expect(shown()).toBe("null");
  await minute();
  expect(server).toHaveBeenCalledTimes(3);
  expect(shown()).toContain("25 people are on HomeNet now");
});

it("counts in Bangla numerals for a Bangla reader", async () => {
  await open();
  act(() => useLanguageStore.getState().setLanguage("bn"));
  expect(shown()).toContain("এখন ২৫ জন হোমনেটে আছেন");
});

it("shows nothing while the real count is small, and never rounds it up", async () => {
  server.mockImplementation(async () => ({ ok: true, json: async () => ({ active: 19 }) }));
  await open();
  expect(shown()).toBe("null");
});

it.each([
  ["the server cannot say", async () => ({ ok: true, json: async () => ({ active: null }) })],
  ["there is no such address", async () => ({ ok: false, json: async () => ({}) })],
  ["the answer is not a count", async () => ({ ok: true, json: async () => ({ active: "9" }) })],
  ["the request fails", async () => Promise.reject(new Error("offline"))],
])("shows nothing and stops asking when %s", async (_when, reply) => {
  server.mockImplementation(reply);
  await open();
  expect(shown()).toBe("null");
  await act(async () => {
    await jest.advanceTimersByTimeAsync(180_000);
  });
  expect(server).toHaveBeenCalledTimes(1);
});

it("keeps one number per browser and makes a new one after half an hour away", () => {
  const start = 1_800_000_000_000;
  const id = currentVisitorId(start);
  expect(currentVisitorId(start + 60_000)).toBe(id);
  expect(currentVisitorId(start + 60_000 + 30 * 60_000)).not.toBe(id);
});
