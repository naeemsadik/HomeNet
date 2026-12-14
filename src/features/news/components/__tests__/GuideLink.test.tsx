import React from "react";
import { Text } from "react-native";
import renderer, { act } from "react-test-renderer";
import { AppLink } from "@/components/ui";
import { GuideLink } from "../GuideLink";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));

const mount = (guide: React.ComponentProps<typeof GuideLink>["guide"]) => {
  let tree!: renderer.ReactTestRenderer;
  act(() => {
    tree = renderer.create(
      <GuideLink accessibilityLabel="Card" guide={guide}>
        <Text>Card</Text>
      </GuideLink>,
    );
  });
  return tree.root;
};
const anchors = (root: renderer.ReactTestInstance) => root.findAll((n) => n.type === "a");

describe("GuideLink", () => {
  it("is an anchor to our own guide, in the same tab", () => {
    const [a] = anchors(mount({ sourceType: "homenet", href: "/guides/one" } as never));
    expect(a.props.href).toBe("/guides/one");
    expect(a.props.target).toBeUndefined();
  });

  it("is an anchor to a news item's source, in a new tab", () => {
    const [a] = anchors(mount({ sourceType: "rss", href: "/guides/x", sourceUrl: "https://example.com/news" } as never));
    expect(a.props.href).toBe("https://example.com/news");
    expect(a.props.target).toBe("_blank");
    expect(a.props.rel).toContain("noopener");
  });

  it("is no link at all when a feed sends an address we would not open", () => {
    const root = mount({ sourceType: "rss", href: "javascript:alert(1)" } as never);
    expect(root.findAllByType(AppLink)).toHaveLength(0);
    expect(anchors(root)).toHaveLength(0);
  });
});
