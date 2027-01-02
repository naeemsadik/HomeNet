import { ApiError } from "@/services/apiClient";
import { visibleAdminTabs } from "@/features/admin/components/AdminTabNav";
import type { UserRole } from "@/features/admin/types/admin";
import type { ContentPost } from "../types/content";
import {
  createInput,
  emptyForm,
  fieldProblems,
  formFromPost,
  formPublishProblems,
  isSlugLocked,
  keywordList,
  previewGuide,
  slugify,
  slugProblem,
  updateInput,
  withVideoUrl,
  withTemplate,
} from "../utils/studioForm";
import { saveStudio, type StudioApi } from "../utils/studioSave";
import { studioError } from "../utils/studioErrors";

jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));


const role = (name: string, permissions: string[] = []): UserRole =>
  ({ id: name, role_id: name, role: { id: name, name, role_permissions: permissions.map((p) => ({ permission: { name: p } })) } }) as UserRole;

const post = (over: Partial<ContentPost> = {}): ContentPost => ({
  id: "p1",
  slug: "check-a-rent-deed",
  category: "renter",
  template_type: "article",
  title_en: "Check a rent deed",
  title_bn: "ভাড়ার চুক্তি যাচাই",
  excerpt_en: null,
  excerpt_bn: null,
  cover_image: null,
  video: null,
  published_at: null,
  updated_at: "2026-12-01T00:00:00.000Z",
  status: "draft",
  version: 3,
  author_id: "u1",
  created_at: "2026-11-01T00:00:00.000Z",
  content_md_en: "Body",
  content_md_bn: "বডি",
  attribution: null,
  risk_note: null,
  seo: null,
  ...over,
});

describe("admin tabs for a content editor", () => {
  it("shows a manage_content-only editor the Content tab and nothing else, even with the default buyer_seller role", () => {
    const editor = [role("content_editor", ["manage_content"]), role("buyer_seller", ["manage_properties"])];
    expect(visibleAdminTabs(editor).map((tab) => tab.key)).toEqual(["content"]);
  });

  it("still shows an admin every tool, Content included", () => {
    const keys = visibleAdminTabs([role("admin")]).map((tab) => tab.key);
    expect(keys[0]).toBe("properties");
    expect(keys).toEqual(expect.arrayContaining(["content", "users", "roles", "settings"]));
  });

  it("keeps Content away from a moderator without manage_content", () => {
    expect(visibleAdminTabs([role("moderator", ["moderate_listing"])]).map((tab) => tab.key)).not.toContain("content");
  });
});

describe("slugs", () => {
  it("makes an address from the English title", () => {
    expect(slugify("Check a Rent Deed (2026)!")).toBe("check-a-rent-deed-2026");
    expect(slugify("ভাড়ার চুক্তি")).toBe("");
  });

  it("refuses export and anything but letters, numbers and dashes", () => {
    expect(slugProblem("export")).toBe("export");
    expect(slugProblem("Bad Slug")).toBe("invalid");
    expect(slugProblem("a--b")).toBe("invalid");
    expect(slugProblem("rent-deed-2026")).toBeNull();
  });

  it("locks once published_at is set, even for a draft again", () => {
    expect(isSlugLocked(post({ published_at: null }))).toBe(false);
    expect(isSlugLocked(post({ status: "draft", published_at: "2026-12-01T00:00:00.000Z" }))).toBe(true);
  });

  it("never sends a slug change for a post that has been live", () => {
    const live = post({ published_at: "2026-12-01T00:00:00.000Z" });
    const form = { ...formFromPost(live), slug: "another-address" };
    expect(updateInput(form, live)).not.toHaveProperty("slug");
  });
});

describe("request bodies", () => {
  it("creates a draft, with no cover and no unknown fields", () => {
    const form = { ...emptyForm("photo_story"), title_en: "Flat tour", title_bn: "ফ্ল্যাট ঘুরে দেখা" };
    const body = createInput(form);
    expect(body).toMatchObject({ status: "draft", slug: "flat-tour", template_type: "photo_story" });
    expect(body).not.toHaveProperty("cover_image");
    expect(Object.keys(body).sort()).toEqual(
      ["category", "content_md_bn", "content_md_en", "excerpt_bn", "excerpt_en", "slug", "status", "template_type", "title_bn", "title_en"].sort(),
    );
  });

  it("sends each optional block whole, since the server replaces it", () => {
    const form = { ...formFromPost(post()), blocks: { ...emptyForm().blocks, attribution: true, riskNote: true } };
    form.attribution = { creator_name: "UkilBari", creator_name_bn: "", creator_url: "", disclaimer_en: "", disclaimer_bn: "" };
    form.riskNote = { type: "tip", text_en: "a", text_bn: "b" };
    const body = updateInput(form, post());
    expect(body.attribution).toEqual({ creator_name: "UkilBari", creator_name_bn: null, creator_url: null, disclaimer_en: null, disclaimer_bn: null });
    expect(body.risk_note).toEqual({ type: "tip", text_en: "a", text_bn: "b" });
  });

  it("clears a block switched off, and leaves out one the post never had", () => {
    const withNote = post({ risk_note: { type: "tip", text_en: "a", text_bn: "b" } });
    const form = formFromPost(withNote);
    form.blocks.riskNote = false;
    const body = updateInput(form, withNote);
    expect(body.risk_note).toBeNull();
    expect(body).not.toHaveProperty("video");
    expect(body).not.toHaveProperty("seo");
  });

  it("changes only the alt text of the existing cover with a PATCH that keeps its url and public_id", () => {
    const covered = post({ cover_image: { url: "https://res.cloudinary.com/x/c.jpg", public_id: "c/1", alt_en: "Old", alt_bn: null } });
    const form = formFromPost(covered);
    form.cover = { alt_en: "A signed deed", alt_bn: "সই করা চুক্তি" };
    expect(updateInput(form, covered).cover_image).toEqual({
      url: "https://res.cloudinary.com/x/c.jpg",
      public_id: "c/1",
      alt_en: "A signed deed",
      alt_bn: "সই করা চুক্তি",
    });
  });

  it("sends no cover when nothing about it changed, or when a new file is on its way", () => {
    const covered = post({ cover_image: { url: "u", public_id: "c/1", alt_en: "A", alt_bn: null } });
    expect(updateInput(formFromPost(covered), covered)).not.toHaveProperty("cover_image");
    const form = { ...formFromPost(covered), cover: { alt_en: "New", alt_bn: "" } };
    expect(updateInput(form, covered, { coverFileChosen: true })).not.toHaveProperty("cover_image");
  });

  it("removes the cover with cover_image: null", () => {
    const covered = post({ cover_image: { url: "u", public_id: "c/1" } });
    const form = formFromPost(covered);
    form.blocks.cover = false;
    expect(updateInput(form, covered).cover_image).toBeNull();
  });

  it("keeps 20 keywords at most, without repeats", () => {
    const raw = Array.from({ length: 25 }, (_, i) => `k${i}`).join(", ") + ", K1";
    expect(keywordList(raw)).toHaveLength(20);
    expect(keywordList("rent, Rent, deed")).toEqual(["rent", "deed"]);
  });
});

describe("what a post needs", () => {
  it("turns on the blocks a template needs when it is picked", () => {
    expect(withTemplate(emptyForm(), "video_only").blocks).toMatchObject({ video: true, attribution: true });
    expect(withTemplate(emptyForm(), "photo_story").blocks.cover).toBe(true);
  });

  it("asks a photo story for a cover, and counts a picked file", () => {
    const form = emptyForm("photo_story");
    expect(formPublishProblems(form, { hasCover: false })).toEqual(["cover"]);
    expect(formPublishProblems(form, { hasCover: true })).toEqual([]);
  });

  it("turns off the blocks only the old post type needed, unless they were filled in", () => {
    const back = withTemplate(emptyForm("video_only"), "article");
    expect(back.blocks).toMatchObject({ video: false, attribution: false });
    expect(fieldProblems({ ...back, title_en: "a", title_bn: "b" }, false)).toEqual([]);
    const filled = withTemplate({ ...emptyForm("video_only"), video: { original_url: "https://youtu.be/dQw4w9WgXcQ", aspect_ratio: null, duration_label: "" } }, "article");
    expect(filled.blocks).toMatchObject({ video: true, attribution: false });
  });

  it("leaves the video's shape to the API until the editor picks one", () => {
    const short = "https://www.youtube.com/shorts/dQw4w9WgXcQ";
    const form = { ...withVideoUrl(emptyForm("video_guide"), short), title_en: "a", title_bn: "b" };
    expect(createInput(form).video).toEqual({ original_url: short });
    expect(createInput({ ...form, video: { ...form.video, aspect_ratio: "16:9" } }).video).toMatchObject({ aspect_ratio: "16:9" });
  });

  it("does not keep a saved link's shape for a new link, but keeps a shape the editor chose", () => {
    const wide = { ...emptyForm(), video: { original_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", aspect_ratio: "16:9" as const, duration_label: "" } };
    expect(withVideoUrl(wide, "https://www.facebook.com/reel/123").video.aspect_ratio).toBeNull();
    const chosen = { ...wide, video: { ...wide.video, aspect_ratio: "9:16" as const } };
    expect(withVideoUrl(chosen, "https://youtu.be/otherVideo1").video.aspect_ratio).toBe("9:16");
  });

  it("asks for titles, a usable video link and a credit before any save", () => {
    const form = withTemplate({ ...emptyForm(), video: { original_url: "http://vimeo.com/1", aspect_ratio: "16:9", duration_label: "" } }, "video_only");
    expect(fieldProblems(form, false)).toEqual(["title_en", "title_bn", "video_url", "creator_name"]);
  });
});

describe("saveStudio", () => {
  const api = () => {
    let version = 1;
    const calls: string[] = [];
    const impl: StudioApi = {
      get: jest.fn(async () => post({ id: "new", version: 1 })),
      create: jest.fn(async () => {
        calls.push("create");
        return post({ id: "new", status: "draft", version: version++ });
      }),
      update: jest.fn(async (_id, input) => {
        calls.push(`update:${input.version}:${input.status ?? "-"}`);
        return post({ id: "new", status: input.status ?? "draft", version: version++, cover_image: { url: "u", public_id: "c" } });
      }),
      upload: jest.fn(async () => {
        calls.push("upload");
        return post({ id: "new", status: "draft", version: version++, cover_image: { url: "u", public_id: "c" } });
      }),
    };
    return { impl, calls };
  };
  const photoStory = { ...emptyForm("photo_story"), title_en: "Flat tour", title_bn: "ফ্ল্যাট" };
  const file = { file: { uri: "file:///c.jpg", name: "c.jpg", type: "image/jpeg" }, name: "c.jpg" };

  it("creates a draft, uploads the cover, then publishes with the newest version", async () => {
    const { impl, calls } = api();
    const result = await saveStudio(impl, { form: photoStory, post: null, cover: file, publish: true });
    expect(calls).toEqual(["create", "upload", "update:2:published"]);
    expect(impl.create).toHaveBeenCalledWith(expect.not.objectContaining({ cover_image: expect.anything() }));
    expect(result).toMatchObject({ ok: true, post: { status: "published", version: 3 } });
  });

  it("keeps the new draft when the upload fails, and the retry uploads to it instead of creating another", async () => {
    const { impl, calls } = api();
    (impl.upload as jest.Mock).mockRejectedValueOnce(new ApiError("Too big", 413, 1512));
    const first = await saveStudio(impl, { form: photoStory, post: null, cover: file, publish: true });
    expect(first).toMatchObject({ ok: false, stage: "cover", post: { id: "new", version: 1 } });

    const retry = await saveStudio(impl, { form: photoStory, post: first.post, cover: file, publish: true });
    expect(calls.filter((c) => c === "create")).toHaveLength(1);
    expect(calls.slice(1)).toEqual(["update:1:-", "upload", "update:3:published"]);
    expect(retry.ok).toBe(true);
  });

  it("counts a photo the server stored after the browser gave up, and goes on to publish", async () => {
    const { impl, calls } = api();
    (impl.upload as jest.Mock).mockRejectedValueOnce(new ApiError("timeout of 90000ms exceeded", null, null));
    (impl.get as jest.Mock).mockResolvedValueOnce(post({ id: "new", version: 2, cover_image: { url: "u", public_id: "c" } }));
    const result = await saveStudio(impl, { form: photoStory, post: null, cover: file, publish: true });
    expect(calls).toEqual(["create", "update:2:published"]);
    expect(result.ok).toBe(true);
  });

  it.each([
    ["nothing was stored", { version: 1, cover_image: null }],
    ["a colleague saved in between", { version: 3, cover_image: { url: "u", public_id: "theirs" } }],
  ])("reports the failed upload, on the version it knew, when %s", async (_name, now) => {
    const { impl } = api();
    (impl.upload as jest.Mock).mockRejectedValueOnce(new ApiError("timeout of 90000ms exceeded", null, null));
    (impl.get as jest.Mock).mockResolvedValueOnce(post({ id: "new", ...now }));
    expect(await saveStudio(impl, { form: photoStory, post: null, cover: file, publish: false })).toMatchObject({ ok: false, stage: "cover", post: { version: 1 } });
  });

  it("publishes an existing draft in one PATCH when there is no file to upload", async () => {
    const { impl, calls } = api();
    await saveStudio(impl, { form: formFromPost(post()), post: post(), cover: null, publish: true });
    expect(calls).toEqual(["update:3:published"]);
  });
});

describe("studioError", () => {
  it("lists what is missing for 1904", () => {
    expect(studioError(new ApiError("x", 400, 1904, ["content_md_bn is required"]))).toEqual({ kind: "notReady", items: ["content_md_bn is required"] });
  });

  it("spots a version conflict (1906)", () => {
    expect(studioError(new ApiError("x", 409, 1906))).toEqual({ kind: "conflict" });
  });

  it.each(["1901", "1902", "1903", "1905", "1907", "1909", "1511", "1512", "1912", "1913"])("has a sentence for %s", (code) => {
    expect(studioError(new ApiError("x", 400, Number(code)))).toMatchObject({ kind: "code", code });
  });

  it("falls back to a plain message for a network failure", () => {
    expect(studioError(new Error("offline"))).toEqual({ kind: "generic" });
  });
});

describe("the preview", () => {
  it("cleans script tags and javascript: links from the body", () => {
    const form = { ...emptyForm(), title_en: "T", title_bn: "ট", content_md_en: "Hi <script>alert(1)</script>[x](javascript:alert(1))" };
    expect(previewGuide(form, null, null).guide?.contentMarkdown).toBe("Hi x");
  });

  it("plays only the server's embed address, and shows a placeholder for an unsaved link", () => {
    const saved = post({
      video: { platform: "youtube", original_url: "https://youtu.be/dQw4w9WgXcQ", embed_url: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ", aspect_ratio: "16:9" },
    });
    const form = formFromPost(saved);
    expect(previewGuide(form, saved, null).guide?.video?.embedUrl).toBe("https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ");
    const changed = { ...form, video: { ...form.video, original_url: "https://youtu.be/otherVideo1" } };
    expect(previewGuide(changed, saved, null)).toMatchObject({ videoPending: true });
    expect(previewGuide(changed, saved, null).guide?.video).toBeUndefined();
  });

  it("leaves out a block that is switched off", () => {
    const withNote = post({ risk_note: { type: "tip", text_en: "a", text_bn: "b" } });
    const form = formFromPost(withNote);
    form.blocks.riskNote = false;
    expect(previewGuide(form, withNote, null).guide?.riskNote).toBeUndefined();
  });
});
