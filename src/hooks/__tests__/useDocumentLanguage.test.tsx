import React, { act } from "react";
import renderer from "react-test-renderer";
import { useLanguageStore } from "@/i18n";
import { useDocumentLanguage } from "../useDocumentLanguage";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function Probe() {
  useDocumentLanguage();
  return null;
}

// Screen readers, browser translation and search engines read <html lang>.
// The static export always writes "en", so the page must correct it once the
// reader's language is known.
describe("useDocumentLanguage", () => {
  afterEach(() => act(() => useLanguageStore.getState().setLanguage("en")));

  it("sets <html lang> to bn for a Bengali reader and back to en", () => {
    act(() => useLanguageStore.getState().setLanguage("bn"));
    act(() => {
      renderer.create(<Probe />);
    });
    expect(document.documentElement.lang).toBe("bn");
    act(() => useLanguageStore.getState().setLanguage("en"));
    expect(document.documentElement.lang).toBe("en");
  });
});
