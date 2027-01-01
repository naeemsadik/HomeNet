import React, { act } from "react";
import renderer, { type ReactTestInstance } from "react-test-renderer";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ApiError } from "@/services/apiClient";
import { useAuthStore } from "@/stores/authStore";
import type { ContentPost } from "../types/content";
import * as api from "@/services/contentApi";
import { ContentListScreen } from "../screens/ContentListScreen";
import { ContentStudioScreen } from "../screens/ContentStudioScreen";


(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), replace: jest.fn() }, usePathname: () => "/admin/content/p1" }));
jest.mock("expo-image-picker", () => ({ launchImageLibraryAsync: jest.fn() }));
jest.mock("@/features/admin/components/AdminShell", () => ({ AdminShell: ({ children }: { children: React.ReactNode }) => children }));
jest.mock("@/features/admin/components/ConfirmDialog", () => ({
  ConfirmDialog: ({ visible, onConfirm, title }: { visible: boolean; onConfirm: () => void; title: string }) => {
    const { Pressable, Text } = jest.requireActual("react-native-web");
    return visible ? (
      <Pressable onPress={onConfirm} testID="confirm">
        <Text>{title}</Text>
      </Pressable>
    ) : null;
  },
}));
jest.mock("@/services/contentApi", () => ({
  ...jest.requireActual("@/services/contentApi"),
  listAdminContents: jest.fn(),
  getAdminContent: jest.fn(),
  createContent: jest.fn(),
  updateContent: jest.fn(),
  uploadContentCover: jest.fn(),
  archiveContent: jest.fn(),
  deleteContentPermanently: jest.fn(),
}));

const mocked = api as jest.Mocked<typeof api>;
const role = (name: string, permissions: string[]) => ({
  id: name,
  role_id: name,
  role: { id: name, name, role_permissions: permissions.map((p) => ({ permission: { name: p } })) },
});
const EDITOR = { id: "u1", roles: [role("content_editor", ["manage_content"])] };
const OTHER_EDITOR = { id: "u2", roles: [role("content_editor", ["manage_content"])] };
const ADMIN = { id: "a1", roles: [role("admin", ["manage_content", "delete_content"])] };

function signIn(who: { id: string; roles: unknown[] }) {
  act(() => useAuthStore.setState({ user: { id: who.id, full_name: "x", email: "x@y.z", avatar_url: null }, userRoles: who.roles as never, hydrated: true }));
}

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

const flush = () => act(async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
});

const mounted: renderer.ReactTestRenderer[] = [];
afterEach(async () => {
  for (const tree of mounted.splice(0)) await act(async () => tree.unmount());
});

async function mount(node: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  let tree!: renderer.ReactTestRenderer;
  await act(async () => {
    tree = renderer.create(<QueryClientProvider client={client}>{node}</QueryClientProvider>);
  });
  mounted.push(tree);
  await flush();
  await flush();
  return tree;
}
const byId = (tree: renderer.ReactTestRenderer, id: string) => tree.root.findAll((n) => n.props.testID === id && n.parent?.props.testID !== id);
const has = (tree: renderer.ReactTestRenderer, id: string) => byId(tree, id).length > 0;
const press = async (tree: renderer.ReactTestRenderer, id: string) => {
  const node = byId(tree, id).find((n) => typeof n.props.onPress === "function")!;
  await act(async () => node.props.onPress());
  await flush();
};
const textOf = (node: ReactTestInstance | string): string =>
  typeof node === "string" ? node : node.children.map((c) => textOf(c as ReactTestInstance)).join(" ");

beforeEach(() => jest.clearAllMocks());

describe("ContentListScreen", () => {
  beforeEach(() => {
    mocked.listAdminContents.mockResolvedValue({
      items: [post({ id: "mine", author_id: "u1" }), post({ id: "theirs", author_id: "u2", status: "published" })],
      total: 2,
      page: 1,
      limit: 20,
      total_pages: 1,
    });
  });

  it("marks another editor's post read-only and the editor's own one editable", async () => {
    signIn(EDITOR);
    const tree = await mount(<ContentListScreen />);
    expect(textOf(byId(tree, "content-row-mine")[0])).toContain("Yours");
    expect(textOf(byId(tree, "content-row-theirs")[0])).toContain("Read only");
  });

  it("lets an admin edit everyone's posts", async () => {
    signIn(ADMIN);
    const tree = await mount(<ContentListScreen />);
    expect(byId(tree, "content-row-readonly")).toHaveLength(0);
  });

  it("asks for at most 20 posts and no unknown filters", async () => {
    signIn(EDITOR);
    await mount(<ContentListScreen />);
    expect(mocked.listAdminContents).toHaveBeenCalledWith({ limit: 20, page: 1, status: undefined, category: undefined, q: undefined });
  });
});

describe("ContentStudioScreen: who sees which controls", () => {
  it("shows another editor's post read-only, with no save, publish or archive", async () => {
    signIn(OTHER_EDITOR);
    mocked.getAdminContent.mockResolvedValue(post());
    const tree = await mount(<ContentStudioScreen id="p1" />);
    expect(has(tree, "studio-readonly")).toBe(true);
    for (const id of ["action-save", "action-publish", "action-archive", "action-delete"]) expect(has(tree, id)).toBe(false);
  });

  it("gives the author and an admin the edit and archive controls", async () => {
    for (const who of [EDITOR, ADMIN]) {
      signIn(who);
      mocked.getAdminContent.mockResolvedValue(post());
      const tree = await mount(<ContentStudioScreen id="p1" />);
      expect(has(tree, "action-save")).toBe(true);
      expect(has(tree, "action-archive")).toBe(true);
      expect(has(tree, "studio-readonly")).toBe(false);
    }
  });

  it("offers an archived post only Restore to draft, never Publish", async () => {
    signIn(EDITOR);
    mocked.getAdminContent.mockResolvedValue(post({ status: "archived" }));
    const tree = await mount(<ContentStudioScreen id="p1" />);
    expect(has(tree, "action-restore")).toBe(true);
    expect(has(tree, "action-publish")).toBe(false);
    expect(has(tree, "action-archive")).toBe(false);
  });

  it("shows Delete permanently only to an admin with delete_content, and only on an archived post", async () => {
    signIn(EDITOR);
    mocked.getAdminContent.mockResolvedValue(post({ status: "archived" }));
    expect(has(await mount(<ContentStudioScreen id="p1" />), "action-delete")).toBe(false);

    signIn(ADMIN);
    mocked.getAdminContent.mockResolvedValue(post({ status: "published" }));
    expect(has(await mount(<ContentStudioScreen id="p1" />), "action-delete")).toBe(false);

    mocked.getAdminContent.mockResolvedValue(post({ status: "archived" }));
    const tree = await mount(<ContentStudioScreen id="p1" />);
    expect(has(tree, "action-delete")).toBe(true);
    mocked.deleteContentPermanently.mockResolvedValue({ id: "p1" });
    await press(tree, "action-delete");
    await press(tree, "confirm");
    expect(mocked.deleteContentPermanently).toHaveBeenCalledWith("p1");
  });

  it("restores an archived post with a PATCH to draft", async () => {
    signIn(EDITOR);
    mocked.getAdminContent.mockResolvedValue(post({ status: "archived", version: 7 }));
    mocked.updateContent.mockResolvedValue(post({ status: "draft", version: 8 }));
    const tree = await mount(<ContentStudioScreen id="p1" />);
    await press(tree, "action-restore");
    expect(mocked.updateContent).toHaveBeenCalledWith("p1", { version: 7, status: "draft" });
    expect(has(tree, "action-publish")).toBe(true);
  });

  it("locks the address of a post that has been published", async () => {
    signIn(EDITOR);
    mocked.getAdminContent.mockResolvedValue(post({ published_at: "2026-12-01T00:00:00.000Z", seo: { keywords: [] } }));
    const tree = await mount(<ContentStudioScreen id="p1" />);
    const slug = tree.root.findAll((n) => n.props.testID === "field-slug" && n.props.editable !== undefined)[0];
    expect(slug.props.editable).toBe(false);
  });
});

describe("ContentStudioScreen: saving", () => {
  it("lists what 1904 says is missing in the Studio's own words, never the API's field names", async () => {
    signIn(EDITOR);
    mocked.getAdminContent.mockResolvedValue(post());
    mocked.updateContent.mockRejectedValue(new ApiError("Not ready", 400, 1904, ["content_md_bn is required", "cover_image is required"]));
    const tree = await mount(<ContentStudioScreen id="p1" />);
    await press(tree, "action-publish");
    const notice = textOf(byId(tree, "studio-not-ready")[0]);
    expect(notice).toContain("Text in English and Bangla");
    expect(notice).toContain("A cover photo");
    expect(notice).not.toMatch(/content_md|cover_image/);
  });

  it("shows the conflict banner on 1906 and reloads the latest version", async () => {
    signIn(EDITOR);
    mocked.getAdminContent.mockResolvedValueOnce(post({ version: 3 }));
    mocked.updateContent.mockRejectedValueOnce(new ApiError("Changed", 409, 1906));
    const tree = await mount(<ContentStudioScreen id="p1" />);
    await press(tree, "action-save");
    expect(has(tree, "studio-conflict")).toBe(true);

    mocked.getAdminContent.mockResolvedValueOnce(post({ version: 9, title_en: "Their title" }));
    await press(tree, "conflict-reload");
    expect(has(tree, "studio-conflict")).toBe(false);
    mocked.updateContent.mockResolvedValueOnce(post({ version: 10 }));
    await press(tree, "action-save");
    expect(mocked.updateContent).toHaveBeenLastCalledWith("p1", expect.objectContaining({ version: 9, title_en: "Their title" }));
  });

  it("says the site rebuilds after a publish", async () => {
    signIn(EDITOR);
    mocked.getAdminContent.mockResolvedValue(post());
    mocked.updateContent.mockResolvedValue(post({ status: "published", version: 4, published_at: "2027-01-01T00:00:00.000Z" }));
    const tree = await mount(<ContentStudioScreen id="p1" />);
    await press(tree, "action-publish");
    expect(has(tree, "studio-rebuild")).toBe(true);
  });

  it("publishes nothing locally known to be incomplete, and says what is missing", async () => {
    signIn(EDITOR);
    const tree = await mount(<ContentStudioScreen id={null} />);
    await act(async () => byId(tree, "field-title-en").find((n) => n.props.onChangeText)!.props.onChangeText("Rent deed"));
    await press(tree, "action-publish");
    expect(mocked.createContent).not.toHaveBeenCalled();
    // The Bangla title is missing, so the Studio opens the Bangla tab where its error shows.
    const bnTitle = tree.root.findAll((n) => n.props.testID === "field-title-bn" && n.props["aria-invalid"] !== undefined)[0];
    expect(bnTitle.props["aria-invalid"]).toBe(true);
  });

  it("refuses a video file picked as a cover, with the reason", async () => {
    signIn(EDITOR);
    const picker = jest.requireMock("expo-image-picker") as { launchImageLibraryAsync: jest.Mock };
    picker.launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: "file:///v.mp4", mimeType: "video/mp4", fileSize: 1000 }] });
    const tree = await mount(<ContentStudioScreen id={null} />);
    await press(tree, "toggle-cover");
    await press(tree, "cover-pick");
    expect(textOf(byId(tree, "cover-problem")[0])).toContain("isn't a photo");
    expect(has(tree, "cover-thumb")).toBe(false);
  });
});

describe("ContentStudioScreen: keeping work safe", () => {
  const router = () => (jest.requireMock("expo-router") as { router: { replace: jest.Mock } }).router;

  it("moves to its own address after a cover retry succeeds, and still says the site rebuilds", async () => {
    signIn(EDITOR);
    const picker = jest.requireMock("expo-image-picker") as { launchImageLibraryAsync: jest.Mock };
    picker.launchImageLibraryAsync.mockResolvedValue({ canceled: false, assets: [{ uri: "file:///c.jpg", mimeType: "image/jpeg", fileSize: 1000, fileName: "c.jpg" }] });
    const draft = post({ id: "p9", template_type: "photo_story", version: 1 });
    const published = post({ id: "p9", template_type: "photo_story", status: "published", version: 4, published_at: "2027-01-01T00:00:00Z", cover_image: { url: "https://res.cloudinary.com/x/c.jpg", public_id: "c" } });
    mocked.createContent.mockResolvedValue(draft);
    mocked.uploadContentCover.mockRejectedValueOnce(new ApiError("Too big", 413, 1512)).mockResolvedValueOnce({ ...draft, version: 3, cover_image: published.cover_image });
    mocked.updateContent.mockResolvedValueOnce({ ...draft, version: 2 }).mockResolvedValueOnce(published);

    const tree = await mount(<ContentStudioScreen id={null} />);
    await press(tree, "template-photo_story");
    await act(async () => byId(tree, "field-title-en").find((n) => n.props.onChangeText)!.props.onChangeText("Flat tour"));
    await press(tree, "lang-bn");
    await act(async () => byId(tree, "field-title-bn").find((n) => n.props.onChangeText)!.props.onChangeText("ফ্ল্যাট"));
    await press(tree, "cover-pick");
    await press(tree, "action-publish");
    expect(router().replace).not.toHaveBeenCalled();

    await press(tree, "action-publish");
    expect(mocked.createContent).toHaveBeenCalledTimes(1);
    expect(router().replace).toHaveBeenCalledWith("/admin/content/p9");

    mocked.getAdminContent.mockResolvedValue(published);
    const next = await mount(<ContentStudioScreen id="p9" />);
    expect(has(next, "studio-rebuild")).toBe(true);
  });

  it("keeps typed changes when a published post moves to draft", async () => {
    signIn(EDITOR);
    mocked.getAdminContent.mockResolvedValue(post({ status: "published", version: 5, published_at: "2026-12-01T00:00:00Z" }));
    mocked.updateContent.mockResolvedValue(post({ status: "draft", version: 6, title_en: "Fixed title", published_at: "2026-12-01T00:00:00Z" }));
    const tree = await mount(<ContentStudioScreen id="p1" />);
    await act(async () => byId(tree, "field-title-en").find((n) => n.props.onChangeText)!.props.onChangeText("Fixed title"));
    await press(tree, "action-to-draft");
    expect(mocked.updateContent).toHaveBeenCalledWith("p1", expect.objectContaining({ version: 5, status: "draft", title_en: "Fixed title" }));
  });
});

describe("the live preview", () => {
  it("renders a script tag and a javascript: link as harmless text", async () => {
    signIn(EDITOR);
    mocked.getAdminContent.mockResolvedValue(post({ content_md_en: 'Read <script>alert(1)</script> [this](javascript:alert(1)) <img src=x onerror="alert(1)">' }));
    const tree = await mount(<ContentStudioScreen id="p1" />);
    // A narrow test window shows the Editor / Preview switcher.
    if (has(tree, "view-preview")) await press(tree, "view-preview");
    const preview = byId(tree, "studio-preview")[0];
    const text = textOf(preview);
    expect(text).toContain("Read");
    expect(text).not.toMatch(/script|alert|onerror/);
    expect(preview.findAll((n) => typeof n.props.href === "string" && /javascript:/i.test(n.props.href))).toHaveLength(0);
  });
});
