import React from "react";
import renderer, { act } from "react-test-renderer";
import { MobileHomeSections } from "@/components/MobileHomeSections";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("expo-image", () => ({ Image: () => null }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("@/features/news/hooks/usePropertyGuides", () => ({ usePropertyGuides: () => ({ data: [] }) }));
// If the home page ever renders a Play badge again, this stub shows up in the tree.
jest.mock("@/components/GooglePlayButton", () => ({ GooglePlayButton: () => "GooglePlayBadge" }));

describe("MobileHomeSections", () => {
  it("carries no app download block: the footer offers it once, on the website only", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<MobileHomeSections />);
    });
    const text = JSON.stringify(tree.toJSON());
    expect(text).not.toContain("Download the Homenet app");
    expect(text).not.toContain("GooglePlayBadge");
    act(() => tree.unmount());
  });
});
