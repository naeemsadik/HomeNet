import React from "react";
import { StyleSheet } from "react-native";
import renderer, { act } from "react-test-renderer";
import { MobileHomeSections } from "@/components/MobileHomeSections";
import { PHOTO_FEATURE_CARDS } from "@/content/homeFeatureSections";
import { en } from "@/i18n/locales/en";
import { LIST_PROPERTY_PATH, startListing } from "@/lib/startListing";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mockPush = jest.fn();
// Link asChild as the router does it: its onPress runs first and may stop the navigation.
jest.mock("expo-router", () => {
  const { cloneElement } = jest.requireActual("react");
  return {
    router: { push: jest.fn() },
    Link: ({ children, href, onPress }: any) =>
      cloneElement(children, {
        onPress: () => {
          let stopped = false;
          onPress?.({ preventDefault: () => (stopped = true) });
          if (!stopped) mockPush(href);
        },
      }),
  };
});
jest.mock("@/lib/startListing", () => ({ ...jest.requireActual("@/lib/startListing"), startListing: jest.fn() }));
jest.mock("expo-image", () => ({ Image: () => null }));
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("@/features/news/hooks/usePropertyGuides", () => ({ usePropertyGuides: () => ({ data: [] }) }));
// If the home page ever renders a Play badge again, this stub shows up in the tree.
jest.mock("@/components/GooglePlayButton", () => ({ GooglePlayButton: () => "GooglePlayBadge" }));

const render = () => {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(<MobileHomeSections />);
  });
  return tree;
};

const cards = (tree: renderer.ReactTestRenderer) =>
  tree.root.findAll((n) => n.props.accessibilityRole === "link" && typeof n.type !== "string" && n.props.onPress, {
    deep: false,
  });

describe("MobileHomeSections", () => {
  beforeEach(() => jest.clearAllMocks());

  it("shows the same six cards as the website, in the same order, then the parking link", () => {
    const tree = render();
    const photo = en.home.featureSections.photoCards;
    expect(cards(tree).map((n) => n.props.accessibilityLabel)).toEqual([
      photo.listProperty.title,
      photo.valuation.title,
      photo.guides.title,
      photo.mortgage.title,
      photo.mess.title,
      photo.holiday.title,
      en.parking.homeTitle,
    ]);
    const text = JSON.stringify(tree.toJSON());
    for (const card of [photo.listProperty, photo.mess]) {
      expect(text).toContain(card.badge);
      expect(text).toContain(card.description);
    }
    // AI search is not built yet, so the home page must not offer it.
    expect(text).not.toContain("Try AI search");
    act(() => tree.unmount());
  });

  // The desktop grid stretches its cards (flex: 1). Stacked in one column that gave every card the
  // same height, and the guides card, with a two-line title, lost its bottom padding.
  it("lets each stacked card take its own height", () => {
    const tree = render();
    for (const card of cards(tree).slice(0, PHOTO_FEATURE_CARDS.length)) {
      expect(StyleSheet.flatten(card.props.style)).toMatchObject({ flexGrow: 0, flexShrink: 0, flexBasis: "auto" });
    }
    act(() => tree.unmount());
  });

  it("asks for sign-in before the listing form, and opens the other cards directly", () => {
    const tree = render();
    const [list, valuation] = cards(tree);
    act(() => list.props.onPress());
    expect(startListing).toHaveBeenCalledTimes(1);
    expect(mockPush).not.toHaveBeenCalledWith(LIST_PROPERTY_PATH);
    act(() => valuation.props.onPress());
    expect(mockPush).toHaveBeenCalledWith(PHOTO_FEATURE_CARDS[1].href);
    act(() => tree.unmount());
  });

  it("carries no app download block: the footer offers it once, on the website only", () => {
    const tree = render();
    const text = JSON.stringify(tree.toJSON());
    expect(text).not.toContain("Download the Homenet app");
    expect(text).not.toContain("GooglePlayBadge");
    act(() => tree.unmount());
  });
});
