import { SITE_URL } from "@/lib/seo";
import { ORGANIZATION_ID } from "./brand";
import type { SchemaNode } from "./types";

export interface DatasetSchemaOptions {
  url: string;
  name: string;
  description?: string;
  inLanguage?: string;
  license?: string;
}

/**
 * A Dataset structured data node (e.g. Property Price Index) with a valid
 * license URL pointing to the Terms of Use page.
 */
export function datasetSchema(options: DatasetSchemaOptions): SchemaNode {
  return {
    "@type": "Dataset",
    "@id": `${options.url}#dataset`,
    url: options.url,
    name: options.name,
    description: options.description || undefined,
    inLanguage: options.inLanguage ?? "en-BD",
    license: options.license ?? `${SITE_URL}/terms`,
    creator: {
      "@type": "Organization",
      name: "HomeNet BD",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
    },
  };
}
