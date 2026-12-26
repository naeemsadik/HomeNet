import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useSimilarProperties } from "@/features/property/hooks/usePropertyDetail";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/services/propertyApi", () => ({
  getProperties: async () => ({ data: { items: [{ id: "shop1", subtype: "shop" }, { id: "board1", subtype: "billboard" }] } }),
}));

async function similarTo(subtype?: string) {
  let ids: string[] | undefined;
  function Probe() {
    ids = useSimilarProperties("commercial", "a1", "x", subtype).data?.map((item) => item.id);
    return null;
  }
  const root = createRoot(document.createElement("div"));
  const client = new QueryClient();
  await act(async () => root.render(<QueryClientProvider client={client}><Probe /></QueryClientProvider>));
  await act(async () => { await new Promise((done) => setTimeout(done, 0)); });
  await act(async () => root.unmount());
  client.clear();
  return ids;
}

it("never offers a billboard as similar to a shop", async () => {
  expect(await similarTo()).toEqual(["shop1"]);
});

it("still offers billboards beside a billboard", async () => {
  expect(await similarTo("billboard")).toContain("board1");
});
