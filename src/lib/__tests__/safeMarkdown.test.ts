import { isSafeMarkdownTarget, sanitizeMarkdown } from "@/lib/safeMarkdown";

describe("sanitizeMarkdown", () => {
  it("drops a script and everything in it", () => {
    expect(sanitizeMarkdown("Before <script>alert(1)</script> after")).toBe("Before  after");
  });

  it("drops an image tag with an onerror handler", () => {
    const out = sanitizeMarkdown('Look <img src=x onerror="alert(1)"> here');
    expect(out).not.toMatch(/<|onerror/i);
    expect(out).toBe("Look  here");
  });

  it("drops an iframe and its content", () => {
    expect(sanitizeMarkdown('<iframe src="https://evil.example"></iframe>Text')).toBe("Text");
  });

  it("keeps the words of a javascript: link and loses the link", () => {
    expect(sanitizeMarkdown("[click](javascript:alert(1))")).toBe("click");
  });

  it("keeps the words of a data: link and loses the link", () => {
    expect(sanitizeMarkdown("[click](data:text/html,<script>alert(1)</script>)")).not.toMatch(/data:|script/i);
    expect(sanitizeMarkdown("[click](data:text/html;base64,PHNjcmlwdD4=)")).toBe("click");
  });

  it("neutralises vbscript:, whatever the case or spacing", () => {
    expect(sanitizeMarkdown("[x](VBScript:msgbox(1))")).toBe("x");
    expect(sanitizeMarkdown("[x]( javascript:alert(1) )")).toBe("x");
  });

  it("drops an unsafe image completely", () => {
    expect(sanitizeMarkdown("![pic](javascript:alert(1))")).toBe("pic");
  });

  it("drops an unsafe reference-style definition", () => {
    expect(sanitizeMarkdown("[a][r]\n\n[r]: javascript:alert(1)")).not.toMatch(/javascript/i);
  });

  it("drops a tag rebuilt from two halves", () => {
    expect(sanitizeMarkdown("<scr<script>x</script>ipt>alert(1)</script>")).not.toMatch(/<script/i);
  });

  it("drops an autolink to javascript:", () => {
    expect(sanitizeMarkdown("<javascript:alert(1)>")).toBe("");
  });

  it("drops HTML comments and an unclosed tag at the end", () => {
    expect(sanitizeMarkdown("a<!-- hidden -->b<img src=x onerror=alert(1)")).toBe("ab");
  });

  it("keeps ordinary markdown, safe links and a lone less-than sign", () => {
    const md = "# Title\n\n- Rent **5,000** < 10,000\n- [Guide](/guides/rent) and [RAJUK](https://rajuk.gov.bd)\n- [Call](tel:+8801700000000)";
    expect(sanitizeMarkdown(md)).toBe(md);
  });

  it("is empty for nothing", () => {
    expect(sanitizeMarkdown(null)).toBe("");
    expect(sanitizeMarkdown(undefined)).toBe("");
  });
});

describe("isSafeMarkdownTarget", () => {
  it.each([
    ["/guides/x", true],
    ["https://homenetbd.com", true],
    ["mailto:a@b.c", true],
    ["//evil.example", false],
    ["/\\evil.example", false],
    ["javascript:alert(1)", false],
    ["data:text/html,x", false],
  ])("%s: %s", (target, safe) => {
    expect(isSafeMarkdownTarget(target)).toBe(safe);
  });
});
