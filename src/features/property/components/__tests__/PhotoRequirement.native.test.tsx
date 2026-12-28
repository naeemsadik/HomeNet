import type { ScrollView, View } from "react-native";
import { revealInScroll } from "../PhotoRequirement";

const inner = {};
const scroll = (scrollTo: jest.Mock) => ({ getInnerViewRef: () => inner, scrollTo }) as unknown as ScrollView;
const noteAt = (y: number) =>
  ({
    measureLayout: (relativeTo: unknown, done: (x: number, y: number, w: number, h: number) => void) => {
      expect(relativeTo).toBe(inner);
      done(0, y, 300, 48);
    },
  }) as unknown as View;

describe("bringing the photo note into view in the app", () => {
  it("scrolls to where the note is, however far down the tips push it", () => {
    const scrollTo = jest.fn();
    revealInScroll(scroll(scrollTo), noteAt(919));
    expect(scrollTo).toHaveBeenCalledWith({ y: 759, animated: true });
  });

  it("does not scroll above the top", () => {
    const scrollTo = jest.fn();
    revealInScroll(scroll(scrollTo), noteAt(90));
    expect(scrollTo).toHaveBeenCalledWith({ y: 0, animated: true });
  });

  it("does nothing before the note or the page is there", () => {
    const scrollTo = jest.fn();
    revealInScroll(null, noteAt(90));
    revealInScroll(scroll(scrollTo), null);
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
