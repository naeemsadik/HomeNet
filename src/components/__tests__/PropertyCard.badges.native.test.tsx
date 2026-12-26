import React from "react";
import renderer, { act } from "react-test-renderer";
import { StyleSheet, Text, View } from "react-native";
import { PropertyCard } from "@/components/PropertyCard";

jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("@/lib/safeUrl", () => ({
  ...jest.requireActual("@/lib/safeUrl"),
  openExternalUrl: jest.fn(),
}));
jest.mock("@/hooks/useResponsive", () => ({ useResponsive: () => ({ isPhone: true, width: 390, height: 844 }) }));

const listing = {
  id: "p1",
  title: "Flat",
  price: 100,
  price_currency: "BDT",
  listing_type: "sale",
  is_verified: false,
  media: [{ id: "m1", url: "https://example.com/a.jpg", is_primary: true }],
};

/** The top offset of the "1/1" photo counter on the phone card. */
function counterTop(isVerified: boolean) {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(<PropertyCard property={{ ...listing, is_verified: isVerified } as never} />);
  });
  const text = tree.root.findAllByType(Text).find((node) => [node.props.children].flat().join("") === "1/1")!;
  let node = text.parent!;
  while (node.type !== View) node = node.parent!;
  const { top } = StyleSheet.flatten(node.props.style) as { top: number };
  act(() => tree.unmount());
  return top;
}

const luminance = (hex: string) =>
  [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
    return sum + weight * (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  }, 0);

describe("small grey text on a phone result card", () => {
  // The old grey was about 2.9:1 on white, under the 4.5:1 minimum for small text.
  it("is readable for the listing's age and for a card with no photo", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(
        <PropertyCard property={{ ...listing, media: [], created_at: new Date().toISOString() } as never} />,
      );
    });
    const small = tree.root.findAllByType(Text).filter((node) => /no photo|today|ago|added/i.test([node.props.children].flat().join("")));
    expect(small.length).toBeGreaterThanOrEqual(2);
    for (const node of small) {
      const { color } = StyleSheet.flatten(node.props.style) as { color: string };
      expect(1.05 / (luminance(color) + 0.05)).toBeGreaterThanOrEqual(4.5);
    }
    act(() => tree.unmount());
  });
});

// With a large system font, three equal columns cut "WhatsApp" off at the card's right edge on a
// 360 dp phone.
describe("the contact buttons on a phone result card", () => {
  it("size each column by its label, keep it on one line and cap how far the font grows", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<PropertyCard property={listing as never} />);
    });
    const labels = tree.root
      .findAllByType(Text)
      .filter((node) => ["Email", "Call", "WhatsApp"].includes(node.props.children));
    expect(labels).toHaveLength(3);
    for (const text of labels) {
      expect(text.props.numberOfLines).toBe(1);
      expect(text.props.maxFontSizeMultiplier).toBeLessThanOrEqual(1.3);
      expect((StyleSheet.flatten(text.props.style) as { flexShrink: number }).flexShrink).toBe(1);

      let button = text.parent!;
      while (typeof button.props.style !== "function") button = button.parent!;
      const style = StyleSheet.flatten(button.props.style({ pressed: false })) as Record<string, unknown>;
      expect(style.flex).toBeUndefined();
      expect(style).toMatchObject({ flexGrow: 1, flexShrink: 1, flexBasis: "auto" });
    }
    act(() => tree.unmount());
  });
});

describe("the photo counter on a phone result card", () => {
  it("sits in the corner when there is no badge", () => {
    expect(counterTop(false)).toBe(10);
  });

  it("sits below the Verified badge instead of under it", () => {
    expect(counterTop(true)).toBeGreaterThanOrEqual(44);
  });
});

// Issue #269 + mobile lister parity: lister identity (avatar/initials, name, phone or role) on the phone card.
describe("who is advertising, on a phone result card", () => {
  function texts(user: Record<string, unknown>, extra: Record<string, unknown> = {}) {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<PropertyCard property={{ ...listing, user, ...extra } as never} />);
    });
    const all = tree.root.findAllByType(Text).map((node) => [node.props.children].flat().join(""));
    const images = JSON.stringify(tree.toJSON());
    act(() => tree.unmount());
    return { all, images };
  }

  it("shows a company's name and logo, and does not call it the direct owner", () => {
    const { all, images } = texts({ account_type: "company", company_name: "AB Holdings", company_logo_url: "https://example.com/logo.png" });
    expect(all).toContain("AB Holdings");
    expect(images).toContain("logo.png");
    // The card is one link to a screen reader, so its label must name the company.
    expect(images).toMatch(/"accessibilityLabel":"[^"]*AB Holdings/);
    expect(all.join(" ")).not.toMatch(/direct/i);
  });

  it("falls back to initials when the company has no logo", () => {
    expect(texts({ account_type: "company", company_name: "AB Holdings" }).all).toContain("AH");
  });

  it("shows an individual lister's name, initials, and phone number (or direct-owner label)", () => {
    const withPhone = texts({ account_type: "individual", full_name: "Arman" }, { phone: ["01716656258"] });
    expect(withPhone.all).toContain("Arman");
    expect(withPhone.all).toContain("A");
    expect(withPhone.all).toContain("01716656258");

    const withoutPhone = texts({ account_type: "individual", full_name: "Arman" });
    expect(withoutPhone.all).toContain("Arman");
    expect(withoutPhone.all.join(" ")).toMatch(/direct/i);
  });

  it("never prints the lister's phone number for a mess listing", () => {
    const { all } = texts(
      { account_type: "individual", full_name: "Arman" },
      { subtype: "mess", phone: ["01716656258"] },
    );
    expect(all).toContain("Arman");
    expect(all).not.toContain("01716656258");
  });

  it("hides the phone number on sold/rented listings and avoids Invalid Date or /mo on Contact for price", () => {
    const { all } = texts(
      { account_type: "company", company_name: "AB Holdings" },
      {
        listing_type: "rent",
        price: 0,
        status: "sold",
        phone: ["01716656258"],
        created_at: "not-a-date",
      },
    );
    const joined = all.join(" ");
    expect(all).toContain("AB Holdings");
    expect(all).not.toContain("01716656258");
    expect(joined).not.toMatch(/Invalid Date/i);
    expect(joined).not.toMatch(/\/mo|\/month/i);
  });

  it("greets a lister with no name as the seller on WhatsApp, not as 'the owner'", () => {
    const { openExternalUrl } = jest.requireMock("@/lib/safeUrl") as { openExternalUrl: jest.Mock };
    openExternalUrl.mockClear();
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(
        <PropertyCard property={{ ...listing, user: { account_type: "individual" }, phone: ["01716656258"] } as never} />,
      );
    });
    const label = tree.root
      .findAllByType(Text)
      .find((t) => /whatsapp/i.test([t.props.children].flat().join("")))!;
    let button = label.parent!;
    while (typeof button.props.onPress !== "function") button = button.parent!;
    act(() => button.props.onPress());
    const url = decodeURIComponent(String(openExternalUrl.mock.calls[0]?.[0]));
    expect(url).toContain("Hello Seller,");
    expect(url).not.toMatch(/Hello the owner/);
    act(() => tree.unmount());
  });
});

describe("the verified claim on a phone result card", () => {
  const texts = (property: object) => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<PropertyCard property={{ ...listing, is_verified: true, ...property } as never} />);
    });
    const found = tree.root.findAllByType(Text).map((node) => [node.props.children].flat().join("")).join(" | ");
    act(() => tree.unmount());
    return found;
  };

  it("is shown for an approved flat and never for a billboard", () => {
    expect(texts({})).toMatch(/reviewed/i);
    const billboard = texts({ type: "commercial", subtype: "billboard", listing_type: "rent" });
    expect(billboard).not.toMatch(/reviewed|verified|direct owner/i);
  });
});
