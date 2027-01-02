import React from "react";
import renderer, { act } from "react-test-renderer";
import { SponsorSlot } from "../SponsorSlot";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/ui", () => ({ AppLink: () => null }));

it("shows no ad and no offer in the app, which is listed on Play as having no ads", () => {
  const sponsor = { id: "a", name: "A", line: { en: "x", bn: "x" }, href: "https://a.example", placements: ["home" as const] };
  for (const sponsors of [[sponsor], []]) {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<SponsorSlot placement="home" sponsors={sponsors} />);
    });
    expect(tree.toJSON()).toBeNull();
  }
});
