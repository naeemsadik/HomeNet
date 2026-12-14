import { execFileSync } from "child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join, resolve } from "path";

const ROOT = resolve(__dirname, "../../..");
const read = (file: string) => readFileSync(join(ROOT, file), "utf8");
const vercel = JSON.parse(read("vercel.json"));

function sourceFiles(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(dir, name);
    if (name === "__tests__" || name === "locales") return [];
    return statSync(join(ROOT, path)).isDirectory() ? sourceFiles(path) : /\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

describe("what Google is asked to index", () => {
  it("redirects the alias pages on the server, so no empty stub carries the homepage's title", () => {
    const redirects = Object.fromEntries(vercel.redirects.map((r: { source: string; destination: string }) => [r.source, r.destination]));
    expect(redirects["/valuation"]).toBe("/instant-valuation");
    expect(redirects["/search"]).toBe("/buy");
    expect(redirects["/home"]).toBe("/");
    // The old seat-listings page: saved links land on My listings, and the
    // redirect runs before the /mess/:id rewrite that would read "my" as an id.
    expect(redirects["/mess/my"]).toBe("/my-properties");
  });

  it("does not inject a blanket canonical Link header on /property/:id responses, so deleted/unknown IDs on the 200 shell never carry a self-referencing canonical", () => {
    const rule = vercel.headers.find((h: { source: string }) => h.source.startsWith("/property/:id"));
    expect(rule).toBeUndefined();
  });

  it("answers an unknown guide with a real 404: every guide is exported, so there is no shell rewrite", () => {
    expect(vercel.rewrites.map((r: { source: string }) => r.source)).not.toContain("/guides/:slug");
  });

  it("does not link to an alias page that redirects", () => {
    const aliases = ["/valuation", "/search", "/home", "/mess/my"];
    const offenders = [...sourceFiles("src"), ...sourceFiles("app")].filter((file) => {
      const text = read(file);
      return aliases.some((alias) => new RegExp(`(href|push|replace)[:=(\\s{]+["']${alias}["'?]`).test(text));
    });
    expect(offenders).toEqual([]);
  });

  it("links the area pages from the footers by their own address, not a ?location= copy of /buy", () => {
    for (const file of ["src/components/Footer.tsx", "src/components/MobileFooter.tsx"]) {
      const text = read(file);
      expect(text).not.toMatch(/href: "\/buy\?(location|city)=/);
      expect(text).toContain('href: "/buy/gulshan"');
      expect(text).toContain('href: "/areas"');
    }
  });

  it("lists the areas hub in the sitemap and leaves out /explore, which copies /buy", () => {
    const script = read("scripts/generate-sitemap.mjs");
    expect(script).toContain('path: "/areas"');
    expect(script).not.toContain('path: "/explore"');
  });

  describe("area pages in the sitemap", () => {
    // Runs the real generator on a small fake export: Dhaka seen empty for sale, Dhaka seen with
    // listings to rent, Chattogram not fetched at all (the API failed during the build).
    const sitemap = (() => {
      const dist = mkdtempSync(join(tmpdir(), "sitemap-"));
      const page = (intent: string, slug: string, snapshot: object) => {
        mkdirSync(join(dist, intent), { recursive: true });
        writeFileSync(
          join(dist, intent, `${slug}.html`),
          `<html><script type="application/json" id="build-snapshot">${JSON.stringify(snapshot)}</script></html>`,
        );
      };
      page("buy", "dhaka", { total: 0, items: [] });
      page("rent", "dhaka", { total: 3, items: [{ updated_at: "2026-11-01T00:00:00Z" }] });
      execFileSync(process.execPath, [join(ROOT, "scripts/generate-sitemap.mjs"), dist], { cwd: ROOT, stdio: "pipe" });
      const xml = readFileSync(join(dist, "sitemap.xml"), "utf8");
      rmSync(dist, { recursive: true, force: true });
      return xml;
    })();

    it("leaves out an area the build saw with no listings", () => {
      expect(sitemap).not.toContain("<loc>https://www.homenetbd.com/buy/dhaka</loc>");
    });

    it("lists an area with listings, dated by its newest one", () => {
      expect(sitemap).toMatch(/<loc>https:\/\/www\.homenetbd\.com\/rent\/dhaka<\/loc>\n    <lastmod>2026-11-01<\/lastmod>/);
    });

    it("keeps an area the build could not fetch, so one failed request cannot drop every area page", () => {
      expect(sitemap).toContain("<loc>https://www.homenetbd.com/buy/chattogram</loc>");
      expect(sitemap).toContain("<loc>https://www.homenetbd.com/rent/chattogram</loc>");
    });
  });

  describe("property pages in the sitemap", () => {
    const sitemap = (() => {
      const dist = mkdtempSync(join(tmpdir(), "sitemap-props-"));
      mkdirSync(join(dist, "property"), { recursive: true });
      const prop = (name: string, html: string) => writeFileSync(join(dist, "property", `${name}.html`), html);
      prop(
        "active-1",
        `<html><script type="application/json" id="build-snapshot">${JSON.stringify({ id: "active-1", status: "active", updated_at: "2026-11-05T00:00:00Z" })}</script></html>`,
      );
      prop(
        "archived-1",
        `<html><script type="application/json" id="build-snapshot">${JSON.stringify({ id: "archived-1", status: "archived", updated_at: "2026-11-05T00:00:00Z" })}</script></html>`,
      );
      prop(
        "noindex-1",
        `<html><head><meta name="robots" content="noindex, follow" /></head><script type="application/json" id="build-snapshot">${JSON.stringify({ id: "noindex-1", status: "active" })}</script></html>`,
      );
      // A snapshot that does not say the listing is active (pending, draft, or a
      // half-written record) must not be offered to Google.
      prop(
        "no-status-1",
        `<html><script type="application/json" id="build-snapshot">${JSON.stringify({ id: "no-status-1", updated_at: "2026-11-05T00:00:00Z" })}</script></html>`,
      );
      prop("no-id-1", `<html><script type="application/json" id="build-snapshot">${JSON.stringify({})}</script></html>`);
      prop("missing-snapshot", `<html><body>Loading...</body></html>`);
      prop("[id]", `<html><body>Shell</body></html>`);
      prop("create", `<html><body>Create</body></html>`);
      prop("edit", `<html><body>Edit</body></html>`);
      execFileSync(process.execPath, [join(ROOT, "scripts/generate-sitemap.mjs"), dist], { cwd: ROOT, stdio: "pipe" });
      const xml = readFileSync(join(dist, "sitemap.xml"), "utf8");
      rmSync(dist, { recursive: true, force: true });
      return xml;
    })();

    it("includes only active, existing properties with their lastmod date", () => {
      expect(sitemap).toMatch(
        /<loc>https:\/\/www\.homenetbd\.com\/property\/active-1<\/loc>\n    <lastmod>2026-11-05<\/lastmod>/,
      );
    });

    it("excludes archived, noindex, shell, form, and missing-snapshot property pages", () => {
      for (const excluded of ["archived-1", "no-status-1", "noindex-1", "no-id-1", "missing-snapshot", "%5Bid%5D", "[id]", "create", "edit"]) {
        expect(sitemap).not.toContain(`/property/${excluded}`);
      }
    });
  });

  it("keeps a listing the build could not fetch out of the index, so one failed fetch cannot fail the deploy", () => {
    // Exported as the loading state, with no <h1>. Were it indexable, check-seo would stop the build.
    const screen = read("src/features/property/screens/PropertyDetailScreen.tsx");
    expect(screen).toMatch(/isLoading && !property[\s\S]{0,400}<PageMeta [^>]*\bnoindex\b/);
  });

  it("marks missing/deleted property pages noindex, follow and suppresses self-referencing canonicals", () => {
    const screen = read("src/features/property/screens/PropertyDetailScreen.tsx");
    expect(screen).toMatch(/if \(!property\)[\s\S]{0,400}robots="noindex, follow"[\s\S]{0,120}noCanonical/);
  });

  it("includes automated IndexNow submission in the post-build / sitemap pipeline", () => {
    const pkg = JSON.parse(read("package.json"));
    expect(pkg.scripts.build).toContain("scripts/submit-indexnow.mjs");
    expect(pkg.scripts.sitemap).toContain("scripts/submit-indexnow.mjs");
    expect(pkg.scripts.indexnow).toBe("node scripts/submit-indexnow.mjs --force");
  });

  it("does not use Expo's route loaders, which re-bundle the whole app for every page and failed the deploy", () => {
    expect(read("app.json")).not.toContain("unstable_useServerDataLoaders");
  });
});

describe("a listing page during an API outage", () => {
  it("does not mark the page noindex or drop its canonical when the API is down", () => {
    const screen = readFileSync(join(__dirname, "../../features/property/screens/PropertyDetailScreen.tsx"), "utf8");
    // The outage branch renders before the not-found branch and sets no PageMeta,
    // so the listing's own exported title, canonical and robots stay in place.
    const outage = screen.match(/if \(availability === "unavailable"\)[\s\S]*?\r?\n  }\r?\n/);
    expect(outage).not.toBeNull();
    expect(outage![0]).not.toMatch(/<PageMeta|noindex|noCanonical/);
  });
});

describe("one canonical host", () => {
  it("never links the bare apex domain: every site URL is https://www.homenetbd.com", () => {
    let matches = "";
    try {
      matches = execFileSync(
        "git",
        ["grep", "-nE", "https?://homenetbd[.]com", "--", "src", "app", "scripts", "public", "vercel.json", "app.json", ":!*__tests__*"],
        { cwd: ROOT, encoding: "utf8" },
      );
    } catch {
      // git grep exits 1 when nothing matches: the result we want.
    }
    expect(matches).toBe("");
  });
});

describe("social preview image", () => {
  it("is 1200x630, the size Facebook, X, LinkedIn and WhatsApp crop to", () => {
    const png = readFileSync(join(ROOT, "public/og-image.png"));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
  });
});

describe("largest contentful paint on browse pages", () => {
  const card = readFileSync(join(ROOT, "src/components/PropertyCard.tsx"), "utf8");
  const row = readFileSync(join(ROOT, "src/components/ResultListingCard.tsx"), "utf8");
  const browse = readFileSync(join(ROOT, "src/screens/BrowseScreen.tsx"), "utf8");

  it("loads the first result's photo eagerly at high priority, and only that one", () => {
    // The first card's photo is usually the largest thing above the fold.
    // Lazy-loading it makes the browser wait for layout before fetching it.
    expect(browse).toMatch(/sortedResults\.map\(\(prop, index\)/);
    expect(browse).toMatch(/priority=\{index === 0\}/);
    for (const source of [card, row]) {
      expect(source).toMatch(/priority \? \{ fetchPriority: "high", loading: "eager" \} : \{ loading: "lazy" \}/);
    }
    // expo-image writes the browser's fetchpriority from its own `priority`
    // prop ("normal" becomes "auto") and overrides a passed fetchPriority, so
    // the card must also set priority="high".
    expect(card).toMatch(/priority=\{idx === 0 && priority \? "high" : "normal"\}/);
    expect(card).toMatch(/priority=\{priority \? "high" : "normal"\}/);
    expect(row).toMatch(/priority=\{main && priority \? "high" : "normal"\}/);
  });
});

describe("connection hints", () => {
  const html = readFileSync(join(ROOT, "app/+html.tsx"), "utf8");
  const home = readFileSync(join(ROOT, "app/index.tsx"), "utf8");

  it("preconnects every page to Cloudinary, which serves the listing photos", () => {
    expect(html).toContain('<link rel="preconnect" href="https://res.cloudinary.com"');
  });

  it("preconnects to Unsplash only on the homepage, the one page whose hero comes from there", () => {
    expect(html).not.toContain("images.unsplash.com");
    expect(home).toContain('<link rel="preconnect" href="https://images.unsplash.com"');
  });
});
