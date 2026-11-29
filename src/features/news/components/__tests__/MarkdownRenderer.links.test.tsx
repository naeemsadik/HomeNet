import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { MarkdownRenderer } from "../MarkdownRenderer";

jest.mock("@/components/icons", () => ({ Check: () => null, Copy: () => null }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function render(content: string) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<MarkdownRenderer content={content} />);
  });
  const anchors = Array.from(container.querySelectorAll("a"));
  const text = container.textContent ?? "";
  await act(async () => {
    root.unmount();
  });
  container.remove();
  return { anchors, text };
}

describe("links in guide articles", () => {
  it("writes an outside link as an anchor that opens in a new tab", async () => {
    const { anchors } = await render("See [the records](https://dlrms.land.gov.bd/).");
    expect(anchors).toHaveLength(1);
    expect(anchors[0].getAttribute("href")).toBe("https://dlrms.land.gov.bd/");
    expect(anchors[0].getAttribute("target")).toBe("_blank");
    expect(anchors[0].getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("writes a link to a page of this site as an anchor in the same tab", async () => {
    const { anchors } = await render("Browse [flats to rent](/rent).");
    expect(anchors.map((a) => a.getAttribute("href"))).toEqual(["/rent"]);
    expect(anchors[0].getAttribute("target")).toBeNull();
  });

  it.each(["javascript:alert", "data:text/html,x", "//evil.example", "/\\evil.example", "rent"])(
    "leaves %s as plain text",
    async (url) => {
      const { anchors, text } = await render(`Go [here](${url}) now.`);
      expect(anchors).toHaveLength(0);
      expect(text).toContain("here");
    },
  );
});
