import React from "react";
import renderer, { act } from "react-test-renderer";
import { SponsorPartners, SponsorSlot } from "../SponsorSlot";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
jest.mock("@/components/ui", () => ({ AppLink: () => null }));

it("shows no ad and no offer in the app, which is listed on Play as having no ads", () => {
  const x = { en: "x", bn: "x" };
  const sponsor = { id: "a", on: true, name: "A", headline: x, text: x, button: x, logo: "/a.svg", href: "https://a.example", placements: ["home" as const, "partners" as const] };
  for (const sponsors of [[sponsor], []]) {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<><SponsorSlot placement="home" sponsors={sponsors} /><SponsorPartners sponsors={sponsors} /></>);
    });
    expect(tree.toJSON()).toBeNull();
  }
});
