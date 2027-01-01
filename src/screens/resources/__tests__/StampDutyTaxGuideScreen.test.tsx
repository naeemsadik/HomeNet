import React from "react";
import renderer, { act, type ReactTestInstance } from "react-test-renderer";
import { StampDutyTaxGuideScreen, stampDutyFaqEntries } from "@/screens/resources/StampDutyTaxGuideScreen";
import { en } from "@/i18n";
import { CURATED_PROPERTY_GUIDES } from "@/content/curatedGuides";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

let mockAppChromeProps: Record<string, unknown> = {};
jest.mock("@/components/AppChrome", () => ({
  AppChrome: (props: { children: React.ReactNode; active?: string }) => {
    mockAppChromeProps = props;
    return props.children;
  },
}));

const textOf = (node: ReactTestInstance): string =>
  node.children.map((child) => (typeof child === "string" ? child : textOf(child))).join(" ");

describe("StampDutyTaxGuideScreen", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAppChromeProps = {};
  });

  it("renders AppChrome with active=undefined so no bottom tab is falsely highlighted", () => {
    act(() => {
      renderer.create(<StampDutyTaxGuideScreen />);
    });

    expect(mockAppChromeProps.active).toBeUndefined();
  });

  it("renders exactly one h1 with accessibilityRole='header' and aria-level={1}", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });

    const h1Headers = tree!.root.findAll(
      (node) => node.props.accessibilityRole === "header" && node.props["aria-level"] === 1,
    );
    expect(h1Headers.length).toBe(1);
    expect(textOf(h1Headers[0])).toContain(en.stampDutyGuide.headline);
  });

  it("renders every answer the FAQ markup lists, before any is opened", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });
    const entries = stampDutyFaqEntries((key) => en.stampDutyGuide[key.split(".")[1] as "faq1Q"]);
    expect(entries.length).toBe(10);
    const fullText = textOf(tree!.root);
    for (const entry of entries) expect(fullText).toContain(entry.answer);
  });

  it("renders semantic h2 headings for all major sections", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });

    const h2Headers = tree!.root.findAll(
      (node) => node.props.accessibilityRole === "header" && node.props["aria-level"] === 2,
    );
    expect(h2Headers.length).toBe(4);
    const h2Texts = h2Headers.map((h) => textOf(h));
    expect(h2Texts[0]).toContain(en.stampDutyGuide.feesTitle);
    expect(h2Texts[1]).toContain(en.stampDutyGuide.workflowTitle);
    expect(h2Texts[2]).toContain(en.stampDutyGuide.documentsTitle);
    expect(h2Texts[3]).toContain(en.stampDutyGuide.faqTitle);
  });

  it("names the fees that apply but states no percentage rate", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });
    const fullText = textOf(tree!.root);
    expect(fullText).toContain(en.stampDutyGuide.fee1Title);
    expect(fullText).toContain(en.stampDutyGuide.fee5Title);
    // The fee list still quotes no rate: registration fee and local government
    // tax move with each Finance Act and sources disagree on them, so the page
    // names the fee and sends you to the Sub-Registry.
    //
    // The exception is the quick answers, which state the stamp duty rate.
    // That one is fixed in Schedule I of the Stamp Act 1899 as substituted by
    // the Finance Act 2022, so it is a statutory figure rather than an
    // unverified one. Strip those answers out and nothing else may show a %.
    const withoutSourcedAnswers = [
      en.stampDutyGuide.quick1A,
      en.stampDutyGuide.quick2A,
      en.stampDutyGuide.quick3A,
      en.stampDutyGuide.quick4A,
      en.stampDutyGuide.quick5A,
    ].reduce((text, answer) => text.replace(answer, ""), fullText);
    expect(withoutSourcedAnswers).not.toMatch(/\d+(\.\d+)?\s?%/);
    expect(fullText).toContain(en.stampDutyGuide.feesNote);
  });

  it("has no calculator and no compliance badge", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });
    expect(tree!.root.findAll((n) => n.props.keyboardType === "numeric" || n.props.keyboardType === "number-pad")).toHaveLength(0);
    expect(textOf(tree!.root)).not.toMatch(/Compliant|Aligned/);
  });

  it("renders 6-step registration workflow and legal document checklist", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });

    const fullText = textOf(tree!.root);
    expect(fullText).toContain(en.stampDutyGuide.step1Title);
    expect(fullText).toContain(en.stampDutyGuide.step6Title);
    expect(fullText).toContain(en.stampDutyGuide.doc1Title);
    expect(fullText).toContain(en.stampDutyGuide.doc7Title);
  });

  it("toggles FAQ accordion items when clicked", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });

    // The first panel is open by default, and the quick answers now lead.
    expect(textOf(tree!.root)).toContain(en.stampDutyGuide.quick1A);

    // Find FAQ 2 button
    const faq2Buttons = tree!.root.findAll(
      (node) =>
        node.props.onPress &&
        textOf(node).includes(en.stampDutyGuide.faq2Q),
    );
    expect(faq2Buttons.length).toBeGreaterThan(0);

    act(() => {
      faq2Buttons[0].props.onPress();
    });

    expect(textOf(tree!.root)).toContain(en.stampDutyGuide.faq2A);
  });

  it("renders the statutory legal disclaimer card", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });

    const fullText = textOf(tree!.root);
    expect(fullText).toContain(en.stampDutyGuide.disclaimerTitle);
    expect(fullText).toContain("Stamp Act 1899");
  });
});

describe("StampDutyTaxGuideScreen search copy", () => {
  it("keeps the title and description within search result limits", () => {
    expect(en.stampDutyGuide.metaTitle.length).toBeLessThanOrEqual(60);
    expect(en.stampDutyGuide.metaDescription.length).toBeGreaterThanOrEqual(120);
    expect(en.stampDutyGuide.metaDescription.length).toBeLessThanOrEqual(160);
  });

  it("links to the article that gives the rates and their sources", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });
    const slug = "dhaka-flat-registration-costs-breakdown";
    const links = tree!.root.findAll((n) => n.props.href === `/guides/${slug}`);
    expect(links.length).toBeGreaterThan(0);
    expect(textOf(links[0])).toContain(en.stampDutyGuide.costGuideLink);
    expect(CURATED_PROPERTY_GUIDES.some((guide) => guide.slug === slug)).toBe(true);
  });

  it("shows the intro and the scope note in the hero without quoting a rate", () => {
    let tree: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<StampDutyTaxGuideScreen />);
    });
    const text = textOf(tree!.root);
    expect(text).toContain(en.stampDutyGuide.intro);
    expect(text).toContain(en.stampDutyGuide.scopeNote);
    expect(`${en.stampDutyGuide.intro} ${en.stampDutyGuide.scopeNote}`).not.toMatch(/\d/);
  });
});
