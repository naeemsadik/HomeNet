import { ApiError } from "@/services/apiClient";
import {
  buildCreatePayload,
  buildUpdatePayload,
  canEditContent,
  canMoveStatus,
  canPermanentDelete,
  coverFileProblem,
  MAX_COVER_BYTES,
  parseContentError,
  publishProblems,
} from "@/services/contentApi";
import type { UserRole } from "@/features/admin/types/admin";
import type { ContentCreateInput, ContentUpdateInput } from "@/features/content/types/content";

const role = (name: string, permissions: string[]): UserRole => ({
  id: name,
  role_id: name,
  role: {
    id: name,
    name,
    role_permissions: permissions.map((p) => ({ permission: { name: p } })) as never,
  },
});
const editor = { id: "u1", roles: [role("content_editor", ["manage_content"])] };
const admin = { id: "a1", roles: [role("admin", ["manage_content", "delete_content"])] };

describe("payload whitelisting", () => {
  it("drops fields the server owns or does not know", () => {
    const input = {
      title_en: "Rent rules",
      category: "renter",
      template_type: "article",
      author_id: "someone-else",
      version: 9,
      id: "x",
      published_at: "2026-01-01",
      cover_image: { url: "https://res.cloudinary.com/a.jpg", public_id: "a" },
      video: { original_url: "https://youtu.be/abc", aspect_ratio: "16:9", embed_url: "https://evil.example/x", platform: "youtube" },
      seo: { meta_title_en: "T", injected: true },
    } as unknown as ContentCreateInput;
    const body = buildCreatePayload(input);
    expect(body).toEqual({
      title_en: "Rent rules",
      category: "renter",
      template_type: "article",
      video: { original_url: "https://youtu.be/abc", aspect_ratio: "16:9" },
      seo: { meta_title_en: "T" },
    });
  });

  it("never sends a cover on create, which the server refuses with 1908", () => {
    const body = buildCreatePayload({ title_en: "x", cover_image: { url: "u" } } as unknown as ContentCreateInput);
    expect(body).not.toHaveProperty("cover_image");
  });

  it("does not let a new post start archived", () => {
    expect(buildCreatePayload({ status: "archived" } as unknown as ContentCreateInput)).not.toHaveProperty("status");
    expect(buildCreatePayload({ status: "published" } as unknown as ContentCreateInput).status).toBe("published");
  });

  it("sends version with a PATCH, and null to clear a block", () => {
    const body = buildUpdatePayload({ version: 3, video: null, cover_image: null, risk_note: null } as ContentUpdateInput);
    expect(body).toEqual({ version: 3, video: null, cover_image: null, risk_note: null });
  });

  it("leaves a field out of a PATCH when it was left out", () => {
    expect(buildUpdatePayload({ version: 1, title_en: "New" } as ContentUpdateInput)).toEqual({ version: 1, title_en: "New" });
  });
});

describe("parseContentError", () => {
  it("lists what a post still needs (1904)", () => {
    const failure = parseContentError(new ApiError("Not ready", 400, 1904, ["content_md_bn is required"]));
    expect(failure).toMatchObject({ code: 1904, isNotReadyToPublish: true, errors: ["content_md_bn is required"] });
  });

  it("spots a version conflict (1906)", () => {
    expect(parseContentError(new ApiError("Changed", 409, 1906)).isVersionConflict).toBe(true);
  });

  it("spots a file too large (1512), whatever the status", () => {
    expect(parseContentError(new ApiError("Too big", 413, 1512)).isFileTooLarge).toBe(true);
    expect(parseContentError(new ApiError("Too big", 400, 1512)).isFileTooLarge).toBe(true);
  });

  it("keeps the code of a cover on create (1908)", () => {
    const failure = parseContentError(new ApiError("No cover", 400, 1908));
    expect(failure.code).toBe(1908);
    expect(failure).toMatchObject({ isVersionConflict: false, isFileTooLarge: false, isNotReadyToPublish: false });
  });

  it("reads a network failure as having no code", () => {
    expect(parseContentError(new Error("offline"))).toMatchObject({ code: null, status: null, errors: [] });
  });
});

describe("status moves", () => {
  it.each([
    ["draft", "published", true],
    ["draft", "archived", true],
    ["published", "draft", true],
    ["published", "archived", true],
    ["archived", "draft", true],
    ["archived", "published", false],
  ] as const)("%s to %s: %s", (from, to, allowed) => {
    expect(canMoveStatus(from, to)).toBe(allowed);
  });
});

describe("publish requirements by template", () => {
  const base = { content_md_en: null, content_md_bn: null, attribution: null, cover_image: null, video: null };

  it("an article needs both bodies", () => {
    expect(publishProblems({ ...base, template_type: "article", content_md_en: "x" })).toEqual(["body_both"]);
    expect(publishProblems({ ...base, template_type: "article", content_md_en: "x", content_md_bn: "y" })).toEqual([]);
  });

  it("a video guide needs a video and one body", () => {
    expect(publishProblems({ ...base, template_type: "video_guide" })).toEqual(["video", "body_one"]);
    expect(publishProblems({ ...base, template_type: "video_guide", video: {}, content_md_bn: "y" })).toEqual([]);
  });

  it("a video-only post needs a video and a credit, and no body", () => {
    expect(publishProblems({ ...base, template_type: "video_only", video: {} })).toEqual(["attribution"]);
    expect(publishProblems({ ...base, template_type: "video_only", video: {}, attribution: { creator_name: "A" } })).toEqual([]);
  });

  it("a photo story needs a cover", () => {
    expect(publishProblems({ ...base, template_type: "photo_story" })).toEqual(["cover"]);
  });

  it("treats whitespace as no body", () => {
    expect(publishProblems({ ...base, template_type: "article", content_md_en: "  ", content_md_bn: "y" })).toEqual(["body_both"]);
  });
});

describe("who may do what", () => {
  it("lets the author edit their own post, not someone else's", () => {
    expect(canEditContent(editor, { author_id: "u1" })).toBe(true);
    expect(canEditContent(editor, { author_id: "u2" })).toBe(false);
  });

  it("lets an admin edit anyone's post", () => {
    expect(canEditContent(admin, { author_id: "u2" })).toBe(true);
  });

  it("lets nobody without manage_content edit", () => {
    expect(canEditContent({ id: "u1", roles: [role("buyer_seller", ["manage_properties"])] }, { author_id: "u1" })).toBe(false);
    expect(canEditContent(null, { author_id: "u1" })).toBe(false);
  });

  it("deletes for good only an archived post, and only with delete_content", () => {
    expect(canPermanentDelete(admin, { status: "archived" })).toBe(true);
    expect(canPermanentDelete(admin, { status: "published" })).toBe(false);
    expect(canPermanentDelete(editor, { status: "archived" })).toBe(false);
  });
});

describe("cover files", () => {
  it("takes the four image types up to 10 MB", () => {
    expect(coverFileProblem({ type: "image/webp", size: 1000 })).toBeNull();
    expect(coverFileProblem({ type: "image/gif", size: 1000 })).toBe("type");
    expect(coverFileProblem({ type: "image/jpeg", size: MAX_COVER_BYTES + 1 })).toBe("size");
  });
});
