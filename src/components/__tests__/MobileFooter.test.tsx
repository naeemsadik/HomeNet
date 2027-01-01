import React, { act } from "react";
// @ts-expect-error -- @types/react-dom is not in dependencies, Jest loads react-dom
import { createRoot } from "react-dom/client";
import { MobileFooter } from "@/components/MobileFooter";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@/features/presence/LiveVisitors", () => ({ LiveVisitors: () => null }));
jest.mock("@/components/icons", () => ({
  ArrowRight: () => null,
  Check: () => null,
  ChevronDown: () => null,
  Facebook: () => null,
  Linkedin: () => null,
  Youtube: () => null,
}));
jest.mock("@/components/GooglePlayButton", () => ({ GooglePlayButton: () => null }));

describe("MobileFooter", () => {
  let container: HTMLDivElement;
  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });
  afterEach(() => container.remove());

  async function open(label: string) {
    const button = container.querySelector(`[aria-label="${label}"]`);
    await act(async () => {
      button?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
  }

  it("shows the social links and the copyright notice, and only social pages we have", async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MobileFooter />);
    });

    for (const name of ["Facebook", "LinkedIn", "YouTube"]) {
      expect(container.querySelector(`[aria-label="${name}"]`)).toBeTruthy();
    }
    const facebookLink = container.querySelector('a[aria-label="Facebook"]');
    expect(facebookLink?.getAttribute("href")).toBe("https://www.facebook.com/profile.php?id=61595520292301");
    expect(facebookLink?.getAttribute("target")).toBe("_blank");
    expect(facebookLink?.getAttribute("rel")).toBe("noopener noreferrer");
    expect(container.textContent).toContain("HOMENET BD (PVT.) LTD.");
    for (const name of ["X", "Instagram", "TikTok"]) {
      expect(container.querySelector(`[aria-label="${name}"]`)).toBeNull();
    }

    await act(async () => root.unmount());
  });

  it("keeps the policies, account deletion and contact on screen with every section closed, each once", async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MobileFooter />);
    });

    const linkTo = (href: string) => container.querySelectorAll(`a[href="${href}"]`);
    // Contact is a mailto: link, which AppLink opens itself rather than rendering as an <a>.
    const contactLinks = () =>
      Array.from(container.querySelectorAll('[role="link"]')).filter((el) => el.textContent === "Contact us");
    const policyLinks = ["/sitemap", "/help", "/safety", "/terms", "/accessibility", "/privacy", "/delete-account"];
    for (const href of policyLinks) expect(linkTo(href)).toHaveLength(1);
    expect(contactLinks()).toHaveLength(1);

    // Opening the Homenet section does not list them a second time.
    await open("Homenet");
    expect(linkTo("/about")).toHaveLength(1);
    for (const href of policyLinks) expect(linkTo(href)).toHaveLength(1);
    expect(contactLinks()).toHaveLength(1);

    await act(async () => root.unmount());
  });

  // Area pages without listings are noindexed: linking them from every page
  // sent Google to them (the soft 404s). The homepage's browse section links
  // the areas that have listings; the footer keeps the index.
  it("links the all-areas page and no single area page", async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MobileFooter />);
    });
    await open("Locations");

    const hrefs = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(hrefs.some((href) => /^\/(buy|rent)\/./.test(href ?? ""))).toBe(false);
    expect(hrefs).toContain("/areas");
    expect(hrefs.some((href) => href?.includes("location="))).toBe(false);

    await act(async () => root.unmount());
  });

  it("renders all 7 resource links when opening the Resources section", async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MobileFooter />);
    });
    await open("Resources");

    const hrefs = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/resources/stamp-duty-tax-guide");
    expect(hrefs).toContain("/resources/property-price-index");
    expect(hrefs).toContain("/resources/property-valuation-guide");
    expect(hrefs).toContain("/resources/property-news-trends");
    expect(hrefs).toContain("/resources/buyer-guides");
    expect(hrefs).toContain("/resources/seller-guides");
    expect(hrefs).toContain("/resources/renter-guides");

    // Old stale links must not be present
    expect(hrefs).not.toContain("/guides");
    expect(hrefs).not.toContain("/market");
    expect(hrefs).not.toContain("/instant-valuation");

    // Excluded links must not be present
    expect(container.textContent).not.toContain("Landlord Guides");
    expect(container.textContent).not.toContain("Mortgage Calculator");

    await act(async () => root.unmount());
  });

  it("renders all 3 corporate links when opening the Homenet section", async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MobileFooter />);
    });
    await open("Homenet");

    const hrefs = Array.from(container.querySelectorAll("a")).map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("/press");
    expect(hrefs).toContain("/investors");
    expect(hrefs).toContain("/tech-blog");
    expect(hrefs).toContain("/about");
    expect(hrefs).toContain("/careers");

    // All links in Homenet section are distinct
    const homenetLinks = hrefs.filter((href): href is string =>
      ["/press", "/investors", "/tech-blog", "/about", "/careers"].includes(href ?? "")
    );
    expect(new Set(homenetLinks).size).toBe(5);

    // Corporate link texts are rendered
    expect(container.textContent).toContain("Press centre");
    expect(container.textContent).toContain("Investor relations");
    expect(container.textContent).toContain("Tech blog & AI models");

    await act(async () => root.unmount());
  });

  it("renders all 7 professional links with unique destinations and zero /seller or /about catch-alls", async () => {
    const root = createRoot(container);
    await act(async () => {
      root.render(<MobileFooter />);
    });
    await open("Professional");

    const professionalLinks = Array.from(container.querySelectorAll("a"))
      .map((a) => a.getAttribute("href"))
      .filter((href): href is string => Boolean(href?.startsWith("/professionals/")));

    expect(professionalLinks).toHaveLength(7);
    expect(new Set(professionalLinks).size).toBe(7);

    expect(professionalLinks).toContain("/professionals/boosting");
    expect(professionalLinks).toContain("/professionals/priority-alerts");
    expect(professionalLinks).toContain("/professionals/analytics");
    expect(professionalLinks).toContain("/professionals/verified-agency");
    expect(professionalLinks).toContain("/professionals/whatsapp-inquiries");
    expect(professionalLinks).toContain("/professionals/account-support");
    expect(professionalLinks).toContain("/professionals/advertise");

    // Zero catch-all links to /seller or /about among professional links
    expect(professionalLinks.some((h) => h === "/seller" || h === "/about")).toBe(false);

    // Labels rendered
    expect(container.textContent).toContain("Property Boosting");
    expect(container.textContent).toContain("Priority Notice & Alerts");
    expect(container.textContent).toContain("Listing Analytics");
    expect(container.textContent).toContain("Verified Agency Badge");
    expect(container.textContent).toContain("Direct WhatsApp Inquiries");
    expect(container.textContent).toContain("Dedicated Account Support");
    expect(container.textContent).toContain("Advertise on Homenet");

    await act(async () => root.unmount());
  });
});
