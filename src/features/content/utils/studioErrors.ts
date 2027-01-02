import { parseContentError, type PublishProblem } from "@/services/contentApi";
import type { TemplateType } from "../types/content";

/** Codes with their own sentence in admin.content.errors.codes. */
const KNOWN = ["1001", "1003", "1511", "1512", "1514", "1900", "1901", "1902", "1903", "1905", "1907", "1909", "1912", "1913"] as const;
type KnownCode = (typeof KNOWN)[number];

export type StudioError =
  | { kind: "conflict" }
  | { kind: "notReady"; items: string[] }
  | { kind: "code"; code: KnownCode; items: string[] }
  | { kind: "generic" };

/**
 * What to tell the editor about a failed request, decided by the API's
 * `error_code` alone (its wording is for developers and can change).
 */
export function studioError(error: unknown): StudioError {
  const failure = parseContentError(error);
  if (failure.isVersionConflict) return { kind: "conflict" };
  if (failure.isNotReadyToPublish) return { kind: "notReady", items: failure.errors };
  const code = failure.code === null ? null : String(failure.code);
  if (code && (KNOWN as readonly string[]).includes(code)) {
    // The API's field messages are written for developers, in English: editors get the code's own sentence.
    return { kind: "code", code: code as KnownCode, items: [] };
  }
  return { kind: "generic" };
}

/**
 * Turns a 1904 list into the Studio's own readiness sentences. The server's
 * strings name fields (`content_md_bn is required`), so they are matched by
 * field, never shown. Anything unrecognised is dropped: the notice's heading
 * still says the post isn't ready.
 */
export function serverReadiness(items: string[], template: TemplateType): PublishProblem[] {
  const out = new Set<PublishProblem>();
  for (const item of items) {
    const text = item.toLowerCase();
    if (/content_md|body/.test(text)) out.add(template === "article" ? "body_both" : "body_one");
    else if (/video/.test(text)) out.add("video");
    else if (/attribution|creator/.test(text)) out.add("attribution");
    else if (/cover/.test(text)) out.add("cover");
  }
  return [...out];
}
