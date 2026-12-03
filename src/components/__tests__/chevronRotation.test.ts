/**
 * @jest-environment node
 *
 * In the app, a rotation put on an icon turns it around its corner and out of sight. Every
 * "open" arrow is turned by a View around the icon instead.
 */
const fs = require("fs") as {
  readdirSync: (dir: string, options: { recursive: boolean }) => string[];
  readFileSync: (file: string, encoding: string) => string;
};

describe("rotated arrows", () => {
  it("never puts the rotation on the icon itself", () => {
    const files = fs.readdirSync("src", { recursive: true }).filter((file) => file.endsWith(".tsx"));
    expect(files.length).toBeGreaterThan(100);

    const offenders = files.filter((file) =>
      /<Chevron\w+\b[^>]*style=\{[^}]*[Oo]pen/.test(fs.readFileSync(`src/${file}`, "utf8")),
    );

    expect(offenders).toEqual([]);
  });
});
