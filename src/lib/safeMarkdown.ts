import { isSafeLinkUrl } from "./safeUrl";

/**
 * Guide text from the Content Portal is raw markdown, stored exactly as an
 * editor typed it. The API does not clean it (its release guide says so), so
 * this does, before anything renders it.
 *
 * The app's MarkdownRenderer draws with React Native <Text>, which never turns
 * a string into HTML, so a tag in the text could not run even before this.
 * It would still show up as literal "<script>…" on the page, and the same
 * text also goes into the build snapshot, llms.txt and anything else that
 * reads it later. So raw HTML is removed here, once, and links whose target is
 * not a page of this site or an http(s)/mailto/tel address lose the link and
 * keep their words.
 */

/** Elements whose content is code or a foreign document, not words: dropped whole when they are closed. */
const BLOCK_ELEMENTS = "script|style|iframe|object|embed|noscript|template|svg|math|textarea|title|xmp|noembed|noframes";
/** The rest of a tag after its name. It may wrap onto the next line, but never into the next paragraph or quote. */
const TAG_REST = "(?:[\\s/](?:[^<>\\n]|\\n(?![ \\t]*(?:\\n|>)))*)?";
const BLOCK_RE = new RegExp(`<(${BLOCK_ELEMENTS})${TAG_REST}>[\\s\\S]*?<\\/\\1\\s*>`, "gi");
const COMMENT_RE = /<!--[\s\S]*?-->/g;
/** `<!DOCTYPE html>`, `<![CDATA[…]]>`, `<?xml … ?>`. */
const DECLARATION_RE = /<[!?][a-z[][^<>\n]*>/gi;
const TAG_RE = new RegExp(`<\\/?([a-z][\\w:.-]*)(${TAG_REST})>`, "gi");
/** `<https://rajuk.gov.bd>`. The first group is the start of a link that already wraps its target in angle brackets. */
const AUTOLINK_RE = /(\]\([ \t]*|^[ \t]{0,3}\[[^\]\n]+\]:[ \t]*)?<([a-z][a-z0-9+.-]*:[^\s<>]*)>/gim;
/**
 * HTML's own element names. Anything else in angle brackets without an attribute is the
 * editor's words ("tax if income <BDT 350,000 and >5", "write <your name>"), so it stays.
 */
const HTML_ELEMENTS = new Set(
  (
    BLOCK_ELEMENTS +
    "|a|abbr|acronym|address|applet|area|article|aside|audio|b|base|bdi|bdo|big|blockquote|body|br|button|canvas|caption|center|cite|code|col|colgroup" +
    "|data|datalist|dd|del|details|dfn|dialog|dir|div|dl|dt|em|fieldset|figcaption|figure|font|footer|form|frame|frameset|h1|h2|h3|h4|h5|h6|head|header|hr|html" +
    "|i|img|input|ins|kbd|label|legend|li|link|main|map|mark|marquee|menu|meta|meter|nav|ol|optgroup|option|output|p|param|picture|plaintext|pre|progress" +
    "|q|rp|rt|ruby|s|samp|section|select|slot|small|source|span|strike|strong|sub|summary|sup|table|tbody|td|tfoot|th|thead|time|tr|track|tt|u|ul|var|video|wbr"
  ).split("|"),
);
/** [words](target "title") and ![alt](target). The target may hold one level of brackets, as CommonMark allows: [x](javascript:alert(1)). */
const LINK_RE = /(!?)\[([^\]\n]*)\]\(\s*<?((?:[^()\s<>]|\([^()\s]*\))*)>?(?:\s+["'][^"'\n]*["'])?\s*\)/g;
/** [label]: target, a reference-style link definition. */
const REFERENCE_RE = /^[ \t]{0,3}\[[^\]\n]+\]:[ \t]*<?(\S+?)>?(?:[ \t]+.*)?$/gm;

/** A page of this site ("/rent", "/guides/x"), but not "//other.host" or "/\other". */
export function isInternalPath(target: string): boolean {
  return /^\/(?![/\\])/.test(target);
}

/** True when a markdown link may keep its target. */
export function isSafeMarkdownTarget(target: string): boolean {
  const clean = target.trim();
  return isInternalPath(clean) || isSafeLinkUrl(clean);
}

export function sanitizeMarkdown(markdown: string | null | undefined): string {
  if (!markdown) return "";
  let text = markdown.replace(/\0/g, "");
  // Twice, because removing one tag can join the halves of another ("<scr<script>ipt>").
  for (let pass = 0; pass < 2; pass += 1) {
    text = text
      .replace(COMMENT_RE, "")
      .replace(BLOCK_RE, "")
      .replace(DECLARATION_RE, "")
      .replace(TAG_RE, (whole, name: string, rest: string) => (HTML_ELEMENTS.has(name.toLowerCase()) || rest.includes("=") ? "" : whole));
  }
  // A bare address in angle brackets becomes an ordinary link; an unsafe one goes.
  text = text.replace(AUTOLINK_RE, (whole, wrapped: string | undefined, url: string) => {
    if (wrapped) return whole;
    if (!isSafeLinkUrl(url)) return "";
    return `[${url.replace(/[[\]]/g, "")}](${url.replace(/\(/g, "%28").replace(/\)/g, "%29")})`;
  });
  // An unsafe link or image keeps its words and loses its target.
  text = text.replace(LINK_RE, (whole, _bang: string, words: string, target: string) => (isSafeMarkdownTarget(target) ? whole : words));
  text = text.replace(REFERENCE_RE, (whole, target: string) => (isSafeMarkdownTarget(target) ? whole : ""));
  return text;
}
