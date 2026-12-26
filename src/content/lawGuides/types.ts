import type { PropertyGuide } from "@/features/news/types/news";

/** Everything a guide page needs beyond the summary in ./index.ts. */
export type GuideBody = Required<
  Pick<PropertyGuide, "contentMarkdown" | "contentMarkdownBn" | "faq" | "sources" | "confirmWith" | "related">
>;
