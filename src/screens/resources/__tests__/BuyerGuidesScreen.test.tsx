import React from "react";
import { Pressable } from "react-native";
import renderer, { act, type ReactTestInstance } from "react-test-renderer";
import {
  BuyerGuidesScreen,
  CHECKLIST_ITEMS,
  PHASES_DATA,
  DEEP_DIVE_GUIDES,
} from "@/screens/resources/BuyerGuidesScreen";
import { bn, en, useLanguageStore } from "@/i18n";
import { AppLink } from "@/components/ui";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";
import { BuyerVideoGuides } from "@/features/news/components/ResourceVideoGuides";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;


jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

let mockAppChromeProps: Record<string, unknown> = {};
jest.mock("@/components/AppChrome", () => ({
  AppChrome: (props: { children: React.ReactNode; active?: string }) => {
    mockAppChromeProps = props;
    return props.children;
  },
}));

const textOf = (node: ReactTestInstance | string | number | null | undefined): string => {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  return (node.children || [])
    .map((child) => textOf(child as ReactTestInstance))
    .join(" ");
};

describe("BuyerGuidesScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAppChromeProps = {};
  });

  it("renders AppChrome with active=undefined so no bottom tab is falsely highlighted", () => {
    act(() => {
      renderer.create(<BuyerGuidesScreen />);
    });

    expect(mockAppChromeProps.active).toBeUndefined();
  });

  it("renders exactly one h1 with accessibilityRole='header' and aria-level={1}", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<BuyerGuidesScreen />);
    });

    const h1Headers = tree!.root.findAll(
      (node) => node.props.accessibilityRole === "header" && node.props["aria-level"] === 1,
    );
    expect(h1Headers.length).toBe(1);
    expect(textOf(h1Headers[0])).toContain(en.buyerGuides.headline);
  });

  it("renders semantic h2 headings for checklist, 4 phases, guides, and faqs", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<BuyerGuidesScreen />);
    });

    const h2Headers = tree!.root.findAll(
      (node) => node.props.accessibilityRole === "header" && node.props["aria-level"] === 2,
    );
    expect(h2Headers.length).toBeGreaterThanOrEqual(4);

    const fullH2Text = h2Headers.map((h) => textOf(h)).join(" ");
    expect(fullH2Text).toContain(en.buyerGuides.checklistTitle);
    expect(fullH2Text).toContain(en.buyerGuides.phasesTitle);
    expect(fullH2Text).toContain(en.buyerGuides.guidesTitle);
    expect(fullH2Text).toContain(en.buyerGuides.faqTitle);
  });

  it("starts the checklist with nothing ticked: 0% and low rating text", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<BuyerGuidesScreen />);
    });

    const fullText = textOf(tree!.root);
    expect(fullText).toContain(en.buyerGuides.readinessScore);
    expect(fullText).toMatch(/\b0\s*%/);
    expect(fullText).toContain(en.buyerGuides.scoreLow);

    // Verify all 6 checklist items are displayed
    expect(CHECKLIST_ITEMS.length).toBe(6);
    expect(fullText).toContain(en.buyerGuides.check1Title);
    expect(fullText).toContain(en.buyerGuides.check2Title);
    expect(fullText).toContain(en.buyerGuides.check3Title);
    expect(fullText).toContain(en.buyerGuides.check4Title);
    expect(fullText).toContain(en.buyerGuides.check5Title);
    expect(fullText).toContain(en.buyerGuides.check6Title);
  });

  it("toggles checklist items and updates readiness percentage and rating dynamically", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<BuyerGuidesScreen />);
    });

    const checkboxes = tree!.root.findAll(
      (node) =>
        node.type === Pressable && node.props.accessibilityRole === "checkbox",
    );
    expect(checkboxes.length).toBe(6);

    // Nothing is ticked until the buyer ticks it.
    for (const box of checkboxes) expect(box.props["aria-checked"]).toBe(false);

    // Toggle items 0, 1, 2 to checked -> 3 of 6 -> 50%
    act(() => {
      checkboxes[0].props.onPress();
      checkboxes[1].props.onPress();
      checkboxes[2].props.onPress();
    });

    let fullText = textOf(tree!.root);
    expect(fullText).toMatch(/50\s*%/);
    expect(fullText).toContain(en.buyerGuides.scoreMedium);

    // Toggle items 3, 4, 5 to checked -> 6 of 6 -> 100%
    act(() => {
      checkboxes[3].props.onPress();
      checkboxes[4].props.onPress();
      checkboxes[5].props.onPress();
    });

    fullText = textOf(tree!.root);
    expect(fullText).toMatch(/100\s*%/);
    expect(fullText).toContain(en.buyerGuides.scoreHigh);
  });

  it("renders all 4 property acquisition phases with timeline and warning callouts", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<BuyerGuidesScreen />);
    });

    expect(PHASES_DATA.length).toBe(4);
    const fullText = textOf(tree!.root);
    expect(fullText).toContain(en.buyerGuides.phase1Title);
    expect(fullText).toContain(en.buyerGuides.phase1Time);
    expect(fullText).toContain(en.buyerGuides.phase1Warning);

    expect(fullText).toContain(en.buyerGuides.phase2Title);
    expect(fullText).toContain(en.buyerGuides.phase2Time);
    expect(fullText).toContain(en.buyerGuides.phase2Warning);

    expect(fullText).toContain(en.buyerGuides.phase3Title);
    expect(fullText).toContain(en.buyerGuides.phase3Time);
    expect(fullText).toContain(en.buyerGuides.phase3Warning);

    expect(fullText).toContain(en.buyerGuides.phase4Title);
    expect(fullText).toContain(en.buyerGuides.phase4Time);
    expect(fullText).toContain(en.buyerGuides.phase4Warning);
  });

  it("renders all 5 curated deep-dive guide cards and navigates on press", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<BuyerGuidesScreen />);
    });

    expect(DEEP_DIVE_GUIDES.length).toBe(5);
    const fullText = textOf(tree!.root);
    expect(fullText).toContain(en.buyerGuides.guide1Title);
    expect(fullText).toContain(en.buyerGuides.guide2Title);
    expect(fullText).toContain(en.buyerGuides.guide3Title);
    expect(fullText).toContain(en.buyerGuides.guide4Title);
    expect(fullText).toContain(en.buyerGuides.guide5Title);

    // Real links, not press handlers: Google follows only <a href>.
    const hrefs = tree!.root.findAllByType(AppLink).map((link) => link.props.href);
    for (const guide of DEEP_DIVE_GUIDES) expect(hrefs).toContain(guide.href);
  });

  describe("video guides for buyers", () => {
    const guide = CURATED_PROPERTY_GUIDES.find((g) => g.slug === "7-things-to-verify-before-buying-land-bangladesh")!;
    const mount = () => {
      let tree!: renderer.ReactTestRenderer;
      act(() => {
        tree = renderer.create(<BuyerGuidesScreen />);
      });
      return tree;
    };
    afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));

    it("shows the video placeholder, the credit and a link to the full guide", () => {
      const tree = mount();
      const text = textOf(tree.root);
      expect(text).toContain(en.buyerGuides.videosTitle);
      expect(text).toContain(guide.title);
      expect(text).toContain(guide.excerpt);
      expect(text).toContain("UkilBari");
      expect(tree.root.findAll((n) => (n.type as unknown) === "iframe")).toHaveLength(0);
      const hrefs = tree.root.findAllByType(AppLink).map((link) => link.props.href);
      expect(hrefs).toContain(guide.href);
      expect(hrefs).toContain(guide.video!.originalUrl);
    });

    it("reads in Bangla", () => {
      act(() => useLanguageStore.getState().setLanguage("bn"));
      const text = textOf(mount().root);
      expect(text).toContain(bn.buyerGuides.videosTitle);
      expect(text).toContain(guide.titleBn);
      expect(text).toContain("উকিলবাড়ি");
    });

    it("leaves the section out when no buyer guide has a video", () => {
      let tree!: renderer.ReactTestRenderer;
      act(() => {
        tree = renderer.create(<BuyerVideoGuides guides={[]} />);
      });
      expect(tree.toJSON()).toBeNull();
    });
  });

  it("does not say an NEC proves there is no hidden claim", () => {
    expect(en.buyerGuides.check4Desc).not.toMatch(/proving no hidden/i);
    expect(en.buyerGuides.check4Desc).toMatch(/court/i);
    expect(bn.buyerGuides.check4Desc).toContain("মামলা");
  });

  it("toggles FAQ accordion expansion when pressing questions", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<BuyerGuidesScreen />);
    });

    // FAQ 1 is initially expanded
    let fullText = textOf(tree!.root);
    expect(fullText).toContain(en.buyerGuides.faq1A);

    const faqButtons = tree!.root.findAll(
      (node) =>
        node.type === Pressable &&
        node.props.accessibilityRole === "button" &&
        node.props["aria-expanded"] !== undefined,
    );
    expect(faqButtons.length).toBe(4);
    expect(faqButtons[0].props["aria-expanded"]).toBe(true);
    expect(faqButtons[1].props["aria-expanded"]).toBe(false);

    // Expand FAQ 2
    act(() => {
      faqButtons[1].props.onPress();
    });

    fullText = textOf(tree!.root);
    expect(fullText).toContain(en.buyerGuides.faq2A);

    // Collapse FAQ 1
    act(() => {
      faqButtons[0].props.onPress();
    });

    fullText = textOf(tree!.root);
    expect(fullText).not.toContain(en.buyerGuides.faq1A);
  });
});

describe("BuyerGuidesScreen readiness score in Bangla", () => {
  afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));
  it("writes the percentage in Bangla digits", () => {
    act(() => useLanguageStore.getState().setLanguage("bn"));
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<BuyerGuidesScreen />);
    });
    const text = textOf(tree.root);
    expect(text).toMatch(/[০-৯]+ ?%/);
    expect(text).not.toMatch(/[0-9] ?%/);
  });
});

describe("BuyerGuidesScreen with two video guides", () => {
  afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));
  const slugs = ["7-things-to-verify-before-buying-land-bangladesh", "double-sale-property-fraud-dhaka-mutation-guide"];

  it("shows both guides, each with its own credit and a crawlable link, in both languages", () => {
    for (const lang of ["en", "bn"] as const) {
      act(() => useLanguageStore.getState().setLanguage(lang));
      let tree!: renderer.ReactTestRenderer;
      act(() => {
        tree = renderer.create(<BuyerGuidesScreen />);
      });
      const hrefs = tree.root.findAllByType(AppLink).map((l) => l.props.href);
      for (const slug of slugs) {
        const g = CURATED_PROPERTY_GUIDES.find((x) => x.slug === slug)!;
        expect(hrefs).toContain(g.href);
        expect(hrefs).toContain(g.video!.originalUrl);
        expect(textOf(tree.root)).toContain(lang === "bn" ? g.titleBn : g.title);
      }
      expect(tree.root.findAll((n) => (n.type as unknown) === "iframe")).toHaveLength(0);
    }
  });
});
