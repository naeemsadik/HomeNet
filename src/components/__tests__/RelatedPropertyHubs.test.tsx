import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { RelatedPropertyHubs } from "../RelatedPropertyHubs";

jest.mock("@/components/icons", () =>
  new Proxy({}, { get: (_target, name) => (name === "__esModule" ? false : () => null) }),
);

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function hrefs(areas?: Parameters<typeof RelatedPropertyHubs>[0]["areas"]) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<RelatedPropertyHubs areas={areas} />);
  });
  const out = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
  await act(async () => root.unmount());
  container.remove();
  return out.filter((h) => /^\/(buy|rent)\/|^\/areas$/.test(h ?? ""));
}

describe("RelatedPropertyHubs", () => {
  it("links only the area pages the build found listings in", async () => {
    expect(
      await hrefs([
        { intent: "buy", slug: "badda", href: "/buy/badda", count: 2 },
        { intent: "rent", slug: "dhaka", href: "/rent/dhaka", count: 2 },
      ]),
    ).toEqual(["/buy/badda", "/rent/dhaka", "/areas"]);
  });

  it("without build data, links the area index and no single area page", async () => {
    expect(await hrefs(undefined)).toEqual(["/areas"]);
  });
});
