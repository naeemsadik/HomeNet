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

/** Elements whose content is code or a foreign document, not words: dropped whole. */
const BLOCK_ELEMENTS = "script|style|iframe|object|embed|noscript|template|svg|math|textarea|title|xmp|noembed|noframes";
const BLOCK_RE = new RegExp(`<(${BLOCK_ELEMENTS})\\b[\\s\\S]*?(?:<\\/\\1\\s*>|$)`, "gi");
const COMMENT_RE = /<!--[\s\S]*?(?:-->|$)/g;
/** `<!DOCTYPE>`, `<![CDATA[`, `<?xml`. */
const DECLARATION_RE = /<[!?][\s\S]*?>/g;
/** Any tag, open or close, including autolinks such as <javascript:alert(1)>. A lone "<" before a digit or space stays. */
const TAG_RE = /<\/?[a-z][^<>]*(?:>|$)/gi;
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
    text = text.replace(COMMENT_RE, "").replace(BLOCK_RE, "").replace(DECLARATION_RE, "").replace(TAG_RE, "");
  }
  // An unsafe link or image keeps its words and loses its target.
  text = text.replace(LINK_RE, (whole, _bang: string, words: string, target: string) => (isSafeMarkdownTarget(target) ? whole : words));
  text = text.replace(REFERENCE_RE, (whole, target: string) => (isSafeMarkdownTarget(target) ? whole : ""));
  return text;
}
