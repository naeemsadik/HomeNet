/**
 * @jest-environment node
 *
 * The base CSS every web page is served with (app/+html.tsx).
 */
import React from "react";
import Root from "../../../app/+html";

// Required, not imported: the project has no type declarations for react-dom.
const { renderToStaticMarkup } = require("react-dom/server") as {
  renderToStaticMarkup: (node: React.ReactElement) => string;
};

describe("web base CSS", () => {
  // Without it a browser keeps an input about 20 characters wide: at 320px the sign-in fields
  // crushed their icons and pushed the show-password eye outside the field.
  it("lets a text field shrink inside a row", () => {
    const html = renderToStaticMarkup(<Root>{null}</Root>);

    expect(html).toMatch(/input,\s*textarea\s*\{\s*min-width:\s*0;\s*\}/);
  });
});
