import React from "react";
import renderer, { act, type ReactTestInstance } from "react-test-renderer";
import { bn, en, useLanguageStore } from "@/i18n";
import { PhaseCard } from "../PhaseCard";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

const textOf = (node: ReactTestInstance | string): string =>
  typeof node === "string" ? node : node.children.map((c) => textOf(c as ReactTestInstance)).join("");
const GUIDES = ["buyerGuides", "sellerGuides", "renterGuides"] as const;
const PHASES = [1, 2, 3, 4] as const;

describe("PhaseCard", () => {
  afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));
  const mount = () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<PhaseCard body="Body" docs="Baya Deed, Khatians,  NEC" duration="3 days" risk="Check the meter." step="Phase 1" title="Title" />);
    });
    return textOf(tree.root);
  };

  it("lists each document on its own, and leads the risk with a plain label", () => {
    const text = mount();
    expect(text).toContain("Baya Deed  ·  Khatians  ·  NEC");
    expect(text).toContain(`${en.phaseCard.risk} Check the meter.`);
  });

  it("labels in Bangla for a Bangla reader", () => {
    act(() => useLanguageStore.getState().setLanguage("bn"));
    expect(mount()).toContain(bn.phaseCard.risk);
  });

  it("has no 'Warning:' boilerplate left in any guide, in either language", () => {
    for (const guide of GUIDES)
      for (const n of PHASES) {
        expect(en[guide][`phase${n}Warning`]).not.toMatch(/^warning|—/i);
        expect(bn[guide][`phase${n}Warning`]).not.toMatch(/^সতর্কতা|—/);
      }
  });
});
