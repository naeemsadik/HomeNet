import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { ResultListingCard } from "@/components/ResultListingCard";
import type { Property } from "@/features/property/types/property";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@/components/icons", () => {
  const Icon = () => null;
  return new Proxy({}, { get: () => Icon });
});

const listing = (media: { url: string; media_type?: string; display_order?: number }[]) =>
  ({
    id: "p1",
    title: "3 bed apartment in Badda",
    listing_type: "sale",
    type: "residential",
    status: "active",
    price: 8500000,
    price_currency: "BDT",
    media,
    created_at: "2026-10-23T00:00:00Z",
  }) as unknown as Property;

async function render(property: Property) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(<ResultListingCard property={property} saved={false} onSave={() => undefined} />);
  });
  return { container, done: async () => { await act(async () => root.unmount()); container.remove(); } };
}

describe("ResultListingCard photos (the wide search result card)", () => {
  it.each([["IMAGE"], ["photo"], [undefined]])("shows the photo when the API calls its type %s", async (mediaType) => {
    const { container, done } = await render(listing([{ url: "https://res.cloudinary.com/x/image/upload/a.jpg", media_type: mediaType }]));
    expect(container.textContent).not.toContain("No photo provided");
    expect(container.innerHTML).toContain("a.jpg");
    await done();
  });

  it("still says so when the listing really has no photo", async () => {
    const { container, done } = await render(listing([]));
    expect(container.textContent).toContain("No photo provided");
    await done();
  });
});

describe("ResultListingCard with a mess listing (a mess row in generic results)", () => {
  const messRow = () =>
    ({
      ...(listing([]) as unknown as Record<string, unknown>),
      id: "m1",
      subtype: "mess",
      listing_type: "rent",
      phone: ["01711000000"],
      whatsapp_number: "+8801711000000",
    }) as unknown as Property;

  it("never prints the lister's number or a WhatsApp link: those are revealed on the mess page", async () => {
    const { container, done } = await render(messRow());
    expect(container.textContent).not.toContain("01711000000");
    expect(container.innerHTML).not.toContain("wa.me");
    await done();
  });

  it("still shows a normal listing's number", async () => {
    const { container, done } = await render({ ...(messRow() as unknown as Record<string, unknown>), subtype: "apartment" } as unknown as Property);
    expect(container.textContent).toContain("01711000000");
    await done();
  });
});

describe("ResultListingCard contact row", () => {
  it("wraps the actions below the number instead of cutting the number off", async () => {
    const { container, done } = await render({ ...(listing([]) as unknown as Record<string, unknown>), phone: ["01793268944"] } as unknown as Property);

    // Jest cannot lay out, so this pins the two styles that keep the number whole.
    const number = Array.from(container.querySelectorAll("div")).find((el) => el.textContent === "01793268944" && el.children.length === 0);
    const above: CSSStyleDeclaration[] = [];
    for (let el = number?.parentElement; el && el !== container; el = el.parentElement) above.push(window.getComputedStyle(el));

    expect(number).toBeDefined();
    expect(above.some((style) => style.minWidth === "170px")).toBe(true);
    expect(above.some((style) => style.flexWrap === "wrap")).toBe(true);
    await done();
  });
});

// Issue #269: the number took the name's place.
describe("ResultListingCard lister lines", () => {
  const card = (user: Record<string, unknown>, phone?: string[]) =>
    ({ ...(listing([]) as unknown as Record<string, unknown>), user, phone }) as unknown as Property;
  const lines = (container: HTMLElement) =>
    Array.from(container.querySelectorAll("div")).filter((el) => el.children.length === 0).map((el) => el.textContent);

  it("names the lister first and prints the number under the name", async () => {
    const { container, done } = await render(card({ full_name: "Arman", account_type: "individual" }, ["01758888333"]));
    const text = lines(container);
    expect(text).toContain("Arman");
    expect(text.indexOf("Arman")).toBeLessThan(text.indexOf("01758888333"));
    await done();
  });

  it("never calls a company without a number a direct owner", async () => {
    const { container, done } = await render(card({ account_type: "company", company_name: "AB Holdings" }));
    expect(lines(container).filter((t) => t === "AB Holdings")).toHaveLength(1);
    expect(container.textContent).not.toMatch(/direct/i);
    await done();
  });
});

describe("ResultListingCard and the verified claim", () => {
  const verifiedText = /reviewed listing/i;
  const photo = [{ url: "https://res.cloudinary.com/demo/image/upload/v1/a.jpg", media_type: "image", display_order: 0 }];

  it("shows it for an approved flat", async () => {
    const { container, done } = await render({ ...listing(photo), is_verified: true } as Property);
    expect(container.textContent).toMatch(verifiedText);
    await done();
  });

  it("does not show it on an approved listing without a photo", async () => {
    const { container, done } = await render({ ...listing([]), is_verified: true } as Property);
    expect(container.textContent).not.toMatch(verifiedText);
    await done();
  });

  it("never shows it for a billboard, nor calls the lister its owner", async () => {
    const billboard = { ...listing(photo), type: "commercial", subtype: "billboard", listing_type: "rent", is_verified: true };
    const { container, done } = await render(billboard as Property);
    expect(container.textContent).not.toMatch(verifiedText);
    expect(container.textContent).not.toMatch(/direct owner/i);
    await done();
  });
});

describe("the link a search engine follows", () => {
  const press = (link: Element, init: MouseEventInit = {}) => {
    const event = new MouseEvent("click", { bubbles: true, cancelable: true, ...init });
    link.dispatchEvent(event);
    return event;
  };

  it("is a real anchor to the listing, and a plain click does not reload the page", async () => {
    const { container, done } = await render(listing([]));
    const link = container.querySelector('a[href^="/property/"]')!;
    expect(link.getAttribute("href")).toContain("p1");
    expect(press(link).defaultPrevented).toBe(true);
    await done();
  });

  it("leaves a ctrl click to the browser, which opens a new tab", async () => {
    const { container, done } = await render(listing([]));
    expect(press(container.querySelector('a[href^="/property/"]')!, { ctrlKey: true }).defaultPrevented).toBe(false);
    await done();
  });
});
