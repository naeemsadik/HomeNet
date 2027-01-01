import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { Archive, Check, Eye, Pencil, RefreshCw, RotateCcw, Send, Trash2 } from "@/components/icons";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { ConfirmDialog } from "@/features/admin/components/ConfirmDialog";
import { useResponsive } from "@/hooks/useResponsive";
import { useTranslation } from "@/i18n";
import {
  archiveContent,
  canEditContent,
  canPermanentDelete,
  coverFileProblem,
  createContent,
  deleteContentPermanently,
  getAdminContent,
  updateContent,
  uploadContentCover,
  type CoverUpload,
  type PublishProblem,
} from "@/services/contentApi";
import { useAuthStore } from "@/stores/authStore";
import { colorTokens, fontTokens, radius } from "@/theme";
import { StudioEditor, type CoverState } from "../components/StudioEditor";
import { StudioPreview } from "../components/StudioPreview";
import { Chip, ContentStatusBadge, Notice, StudioButton } from "../components/StudioUi";
import { contentKeys, useContentPost } from "../hooks/useContent";
import type { ContentPost } from "../types/content";
import { serverReadiness, studioError, type StudioError } from "../utils/studioErrors";
import {
  emptyForm,
  fieldProblems,
  formFromPost,
  formPublishProblems,
  isSlugLocked,
  previewGuide,
  updateInput,
  withTemplate,
  type FieldProblem,
  type StudioForm,
} from "../utils/studioForm";
import { saveStudio, type StudioApi } from "../utils/studioSave";

const API: StudioApi = { create: createContent, update: updateContent, upload: uploadContentCover };

type Busy = "save" | "publish" | "status" | "archive" | "delete" | "reload" | null;
interface PickedCover {
  file: CoverUpload;
  name: string;
  uri: string;
}

/**
 * The Content Studio: `/admin/content/new` (id null) and `/admin/content/:id`.
 *
 * Wide screens show the editor and, beside it, the publishing panel over a
 * live preview. Phones switch between Editor and Preview, with the
 * publishing actions kept at the top of the editor so they are never a long
 * scroll away.
 */
export function ContentStudioScreen({ id }: { id: string | null }) {
  const { t } = useTranslation();
  const query = useContentPost(id);

  if (id && query.isLoading) {
    return (
      <Shell>
        <View style={styles.center}>
          <ActivityIndicator color={colorTokens.brand} size="large" />
        </View>
      </Shell>
    );
  }
  if (id && (query.isError || !query.data)) {
    const gone = studioError(query.error).kind === "code";
    return (
      <Shell>
        <View style={styles.center}>
          <Notice tone="error">{t(gone ? "admin.content.studio.notFound" : "admin.content.studio.loadError")}</Notice>
          <StudioButton label={t("admin.content.list.retry")} onPress={() => void query.refetch()} />
        </View>
      </Shell>
    );
  }
  return <Studio initial={query.data ?? null} />;
}

const goToList = () => router.replace("/admin/content" as never);

/**
 * What the first publish of a new post should still say after the screen
 * moves from /new to the post's own address (a new screen, so new state).
 */
let carriedNotice: { id: string; rebuild: boolean } | null = null;

function Shell({ children, onBack = goToList }: { children: React.ReactNode; onBack?: () => void }) {
  const { t } = useTranslation();
  return (
    <AdminShell
      activeTab="content"
      backAction={{ label: t("admin.content.studio.back"), onPress: onBack }}
    >
      {children}
    </AdminShell>
  );
}

function Studio({ initial }: { initial: ContentPost | null }) {
  const { t, language: siteLanguage } = useTranslation();
  const { isTablet } = useResponsive();
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const userRoles = useAuthStore((s) => s.userRoles);
  const viewer = user ? { id: user.id, roles: userRoles } : null;

  const [post, setPost] = useState<ContentPost | null>(initial);
  const [form, setForm] = useState<StudioForm>(() => (initial ? formFromPost(initial) : emptyForm()));
  const [language, setLanguage] = useState<"en" | "bn">(siteLanguage === "bn" ? "bn" : "en");
  const [view, setView] = useState<"editor" | "preview">("editor");
  const [picked, setPicked] = useState<PickedCover | null>(null);
  const [coverProblem, setCoverProblem] = useState<"type" | "size" | null>(null);
  const [problems, setProblems] = useState<FieldProblem[]>([]);
  const [error, setError] = useState<StudioError | null>(null);
  const [localNotReady, setLocalNotReady] = useState<string[]>([]);
  const [coverFailed, setCoverFailed] = useState(false);
  const [carried] = useState(() => {
    const notice = initial && carriedNotice?.id === initial.id ? carriedNotice : null;
    carriedNotice = null;
    return notice;
  });
  const [rebuildNotice, setRebuildNotice] = useState(Boolean(carried?.rebuild));
  const [savedAt, setSavedAt] = useState<Date | null>(carried ? new Date() : null);
  const [busy, setBusy] = useState<Busy>(null);
  const [confirm, setConfirm] = useState<"archive" | "delete" | "leave" | null>(null);
  // The form as last saved or loaded, to tell whether leaving would lose work.
  const [baseline, setBaseline] = useState(() => JSON.stringify(initial ? formFromPost(initial) : emptyForm()));
  const [openedAsNew] = useState(initial === null);
  const dirty = Boolean(picked) || JSON.stringify(form) !== baseline;

  // Closing the tab or reloading with unsaved work asks first (web).
  useEffect(() => {
    if (!dirty || typeof window === "undefined" || !window.addEventListener) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const leave = () => (dirty ? setConfirm("leave") : goToList());

  // A picked photo's local address lives as long as the pick.
  useEffect(() => {
    const uri = picked?.uri;
    return () => {
      if (uri?.startsWith("blob:") && typeof URL !== "undefined") URL.revokeObjectURL(uri);
    };
  }, [picked?.uri]);

  const editable = post ? canEditContent(viewer, post) : true;
  const archived = post?.status === "archived";
  const readOnly = !editable || archived;
  const slugLocked = isSlugLocked(post);
  const hasCover = Boolean(picked) || Boolean(post?.cover_image && form.blocks.cover);
  const readiness = formPublishProblems(form, { hasCover });
  const coverState: CoverState = {
    previewUri: form.blocks.cover ? picked?.uri ?? post?.cover_image?.url ?? null : null,
    pending: Boolean(picked),
    problem: coverProblem,
  };
  const { guide, videoPending } = useMemo(
    () => previewGuide(form, post, form.blocks.cover ? picked?.uri ?? null : null, t("admin.content.list.untitled")),
    [form, post, picked?.uri, t],
  );

  /** Keeps the cache in step with the server's latest copy, so reopening the post starts from its real version. */
  function adopt(next: ContentPost) {
    setPost(next);
    queryClient.setQueryData(contentKeys.post(next.id), next);
    void queryClient.invalidateQueries({ queryKey: ["admin-contents"] });
  }

  function clearMessages() {
    setError(null);
    setLocalNotReady([]);
    setCoverFailed(false);
    setRebuildNotice(false);
  }

  async function save(publish: boolean) {
    clearMessages();
    const found = fieldProblems(form, slugLocked);
    setProblems(found);
    if (found.length) {
      // A missing title in the other language would be invisible: open its tab.
      const missingHere = found.includes(language === "bn" ? "title_bn" : "title_en");
      if (!missingHere && found.includes(language === "bn" ? "title_en" : "title_bn")) setLanguage(language === "bn" ? "en" : "bn");
      return;
    }
    if (publish && readiness.length) {
      setLocalNotReady(readiness.map((p) => t(`admin.content.publish.problems.${p}`)));
      return;
    }
    const wasPublished = post?.status === "published";
    setBusy(publish ? "publish" : "save");
    const result = await saveStudio(API, { form, post, cover: picked ? { file: picked.file, name: picked.name } : null, publish });
    setBusy(null);
    if (result.post) adopt(result.post);
    if (!result.ok) {
      setError(studioError(result.error));
      if (result.stage === "cover") setCoverFailed(true);
      return;
    }
    setPicked(null);
    setCoverProblem(null);
    setBaseline(JSON.stringify(form));
    setSavedAt(new Date());
    const rebuild = result.post.status === "published" || wasPublished;
    if (rebuild) setRebuildNotice(true);
    // A new post gets its own address once it is fully saved, retries included.
    // Until then the screen keeps its state, so a failed cover upload retries
    // on the same draft.
    if (openedAsNew) {
      carriedNotice = { id: result.post.id, rebuild };
      router.replace(`/admin/content/${encodeURIComponent(result.post.id)}` as never);
    }
  }

  async function run(kind: Exclude<Busy, null>, work: () => Promise<ContentPost | null>) {
    clearMessages();
    const wasPublished = post?.status === "published";
    setBusy(kind);
    try {
      const next = await work();
      if (next) {
        adopt(next);
        const nextForm = formFromPost(next);
        setForm(nextForm);
        setBaseline(JSON.stringify(nextForm));
        if (wasPublished || next.status === "published") setRebuildNotice(true);
      }
    } catch (failure) {
      setError(studioError(failure));
    } finally {
      setBusy(null);
    }
  }

  // Moving to draft keeps what the editor has typed: it goes with the same PATCH.
  const moveToDraft = () =>
    post &&
    run("status", () =>
      updateContent(post.id, {
        ...(archived ? { version: post.version } : updateInput(form, post, { coverFileChosen: Boolean(picked) })),
        status: "draft",
      }),
    );
  const archive = () => post && run("archive", () => archiveContent(post.id));
  const reload = () =>
    post &&
    run("reload", async () => {
      const latest = await getAdminContent(post.id);
      setPicked(null);
      setProblems([]);
      return latest;
    });
  async function remove() {
    if (!post) return;
    setBusy("delete");
    try {
      await deleteContentPermanently(post.id);
      queryClient.removeQueries({ queryKey: contentKeys.post(post.id) });
      void queryClient.invalidateQueries({ queryKey: ["admin-contents"] });
      router.replace("/admin/content" as never);
    } catch (failure) {
      setError(studioError(failure));
      setBusy(null);
    }
  }

  async function pickCover() {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1 });
    const asset = result.canceled ? undefined : result.assets?.[0];
    if (!asset) return;
    const type = asset.mimeType ?? asset.file?.type ?? "";
    const size = asset.fileSize ?? asset.file?.size;
    const problem = coverFileProblem({ type, size });
    setCoverProblem(problem);
    if (problem) return;
    const name = asset.fileName ?? asset.file?.name ?? "cover";
    setPicked({ file: asset.file ?? { uri: asset.uri, name, type }, name, uri: asset.uri });
    setForm((f) => ({ ...f, blocks: { ...f.blocks, cover: true } }));
  }

  function removeCover() {
    setPicked(null);
    setCoverProblem(null);
    setForm((f) => ({ ...f, blocks: { ...f.blocks, cover: false } }));
  }

  // Someone who can only read the post has nothing to publish: no empty panel.
  const panel = !editable ? null : (
    <PublishPanel
      busy={busy}
      canDelete={Boolean(post && canPermanentDelete(viewer, post))}
      coverFailed={coverFailed}
      editable={editable}
      error={error}
      localNotReady={localNotReady}
      onArchive={() => setConfirm("archive")}
      onDelete={() => setConfirm("delete")}
      onMoveToDraft={() => void moveToDraft()}
      onPublish={() => void save(true)}
      onReload={() => void reload()}
      onSave={() => void save(false)}
      post={post}
      readiness={readiness}
      template={form.template_type}
      rebuildNotice={rebuildNotice}
      savedAt={savedAt}
    />
  );
  const editor = (
    <StudioEditor
      cover={coverState}
      form={form}
      language={language}
      onChange={setForm}
      onLanguage={setLanguage}
      onPickCover={() => void pickCover()}
      onRemoveCover={removeCover}
      onTemplate={(template) => setForm((f) => withTemplate(f, template))}
      problems={problems}
      readOnly={readOnly}
      slugLocked={slugLocked}
    />
  );
  const preview = <StudioPreview guide={guide} language={language} videoPending={videoPending} />;
  const heading = t(!post ? "admin.content.studio.newTitle" : editable ? "admin.content.studio.editTitle" : "admin.content.studio.viewTitle");
  const bn = siteLanguage === "bn";

  return (
    <Shell onBack={leave}>
      <View style={styles.headRow}>
        <Text accessibilityRole="header" aria-level={2} style={[styles.heading, bn && styles.headingBn]}>
          {heading}
        </Text>
        {post ? <ContentStatusBadge status={post.status} /> : null}
      </View>
      {!editable ? (
        <View style={styles.gapBelow}>
          <Notice testID="studio-readonly" tone="info">
            {t("admin.content.studio.readOnlyNotice")}
          </Notice>
        </View>
      ) : null}

      {isTablet ? (
        <View style={styles.stack}>
          <View accessibilityRole="tablist" style={styles.switcher}>
            <Chip active={view === "editor"} label={t("admin.content.studio.editorTab")} onPress={() => setView("editor")} role="tab" testID="view-editor" />
            <Chip active={view === "preview"} label={t("admin.content.studio.previewTab")} onPress={() => setView("preview")} role="tab" testID="view-preview" />
          </View>
          {panel}
          {view === "editor" ? editor : <View style={styles.previewCard}>{preview}</View>}
        </View>
      ) : (
        <View style={styles.columns}>
          <View style={styles.editorCol}>{editor}</View>
          <View style={styles.sideCol}>
            {panel}
            <View style={styles.previewCard}>
              <View style={styles.previewLabel}>
                <Eye color={colorTokens.textMuted} size={14} strokeWidth={1.75} />
                <Text style={[styles.previewLabelText, bn && styles.previewLabelTextBn]}>{t("admin.content.studio.previewTab")}</Text>
              </View>
              {preview}
            </View>
          </View>
        </View>
      )}

      <ConfirmDialog
        confirmLabel={t("admin.content.publish.archive")}
        icon={Archive}
        loading={busy === "archive"}
        message={
          dirty ? `${t("admin.content.publish.archiveMessage")} ${t("admin.content.publish.archiveUnsaved")}` : t("admin.content.publish.archiveMessage")
        }
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          void archive();
        }}
        title={t("admin.content.publish.archiveTitle")}
        variant="warning"
        visible={confirm === "archive"}
      />
      <ConfirmDialog
        cancelLabel={t("admin.content.studio.keepEditing")}
        confirmLabel={t("admin.content.studio.leaveConfirm")}
        message={t("admin.content.studio.leaveMessage")}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          goToList();
        }}
        title={t("admin.content.studio.unsavedLeave")}
        variant="warning"
        visible={confirm === "leave"}
      />
      <ConfirmDialog
        confirmLabel={t("admin.content.publish.deletePermanent")}
        icon={Trash2}
        loading={busy === "delete"}
        message={t("admin.content.publish.deleteMessage")}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          void remove();
        }}
        title={t("admin.content.publish.deleteTitle")}
        variant="danger"
        visible={confirm === "delete"}
      />
    </Shell>
  );
}

function PublishPanel({
  post,
  editable,
  busy,
  readiness,
  template,
  error,
  localNotReady,
  coverFailed,
  rebuildNotice,
  savedAt,
  canDelete,
  onSave,
  onPublish,
  onMoveToDraft,
  onArchive,
  onDelete,
  onReload,
}: {
  post: ContentPost | null;
  editable: boolean;
  busy: Busy;
  readiness: PublishProblem[];
  template: StudioForm["template_type"];
  error: StudioError | null;
  localNotReady: string[];
  coverFailed: boolean;
  rebuildNotice: boolean;
  savedAt: Date | null;
  canDelete: boolean;
  onSave: () => void;
  onPublish: () => void;
  onMoveToDraft: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onReload: () => void;
}) {
  const { t, language } = useTranslation();
  const { isTablet } = useResponsive();
  const bn = language === "bn";
  const status = post?.status ?? "draft";
  const working = busy !== null;
  // The server's 1904 list names fields for developers; editors see the Studio's own sentences.
  const serverProblems = error?.kind === "notReady" ? serverReadiness(error.items, template) : [];
  const notReadyItems =
    error?.kind === "notReady"
      ? (serverProblems.length ? serverProblems : readiness).map((p) => t(`admin.content.publish.problems.${p}`))
      : localNotReady;

  return (
    <View style={styles.panel} testID="publish-panel">
      <Text accessibilityRole="header" aria-level={2} style={[styles.panelTitle, bn && styles.panelTitleBn]}>
        {t("admin.content.publish.panelTitle")}
      </Text>

      {status !== "archived" && editable ? (
        readiness.length ? (
          <View style={styles.checklist} testID="publish-checklist">
            <Text style={[styles.checkHead, bn && styles.checkTextBn]}>{t("admin.content.publish.checklist")}</Text>
            {readiness.map((problem) => (
              <View key={problem} style={styles.checkRow}>
                <View style={styles.checkDot} />
                <Text style={[styles.checkText, bn && styles.checkTextBn]}>{t(`admin.content.publish.problems.${problem}`)}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.checkRow} testID="publish-ready">
            <Check color={colorTokens.brandText} size={16} strokeWidth={2} />
            <Text style={[styles.readyText, bn && styles.checkTextBn]}>{t("admin.content.publish.ready")}</Text>
          </View>
        )
      ) : null}

      {error?.kind === "conflict" ? (
        <Notice
          action={<StudioButton icon={RefreshCw} label={t("admin.content.errors.reload")} loading={busy === "reload"} onPress={onReload} testID="conflict-reload" />}
          testID="studio-conflict"
          tone="warning"
        >
          {t("admin.content.errors.conflict")}
        </Notice>
      ) : null}
      {notReadyItems.length ? (
        <Notice items={notReadyItems} testID="studio-not-ready" tone="error">
          {t("admin.content.errors.notReady")}
        </Notice>
      ) : null}
      {error?.kind === "code" ? (
        <Notice items={error.items} testID={`studio-error-${error.code}`} tone="error">
          {coverFailed ? `${t("admin.content.publish.coverFailed")} ` : ""}
          {t(`admin.content.errors.codes.${error.code}`)}
        </Notice>
      ) : null}
      {error?.kind === "generic" ? (
        <Notice testID="studio-error-generic" tone="error">
          {coverFailed ? `${t("admin.content.publish.coverFailed")} ` : ""}
          {t("admin.content.errors.generic")}
        </Notice>
      ) : null}
      {rebuildNotice ? (
        <Notice testID="studio-rebuild" tone="success">
          {t("admin.content.publish.rebuildNotice")}
        </Notice>
      ) : savedAt && !error ? (
        <Text style={[styles.savedText, bn && styles.checkTextBn]}>
          {t("admin.content.publish.lastSaved", {
            time: savedAt.toLocaleTimeString(bn ? "bn-BD" : "en-GB", { hour: "2-digit", minute: "2-digit" }),
          })}
        </Text>
      ) : null}

      {editable ? (
        <View style={styles.actions}>
          {status === "draft" ? (
            <>
              <StudioButton grow={isTablet} icon={Send} label={t("admin.content.publish.publish")} loading={busy === "publish"} disabled={working} onPress={onPublish} testID="action-publish" tone="primary" />
              <StudioButton
                grow={isTablet}
                icon={Pencil}
                label={coverFailed ? t("admin.content.publish.retryCover") : t("admin.content.publish.saveDraft")}
                loading={busy === "save"}
                disabled={working}
                onPress={onSave}
                testID="action-save"
              />
            </>
          ) : null}
          {status === "published" ? (
            <>
              <StudioButton grow={isTablet} icon={Check} label={t("admin.content.publish.saveChanges")} loading={busy === "save"} disabled={working} onPress={onSave} testID="action-save" tone="primary" />
              <StudioButton grow={isTablet} icon={RotateCcw} label={t("admin.content.publish.moveToDraft")} loading={busy === "status"} disabled={working} onPress={onMoveToDraft} testID="action-to-draft" />
            </>
          ) : null}
          {status === "archived" ? (
            <StudioButton grow={isTablet} icon={RotateCcw} label={t("admin.content.publish.restore")} loading={busy === "status"} disabled={working} onPress={onMoveToDraft} testID="action-restore" tone="primary" />
          ) : null}
          {post && status !== "archived" ? (
            <StudioButton grow={isTablet} icon={Archive} label={t("admin.content.publish.archive")} disabled={working} onPress={onArchive} testID="action-archive" tone="quiet" />
          ) : null}
          {canDelete ? (
            <StudioButton grow={isTablet} icon={Trash2} label={t("admin.content.publish.deletePermanent")} disabled={working} onPress={onDelete} testID="action-delete" tone="danger" />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center", gap: 14, paddingVertical: 64 },
  headRow: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 12, marginBottom: 16 },
  heading: { fontFamily: fontTokens.headingBold, fontSize: 20, lineHeight: 27, color: colorTokens.textPrimary },
  headingBn: { lineHeight: 32 },
  gapBelow: { marginBottom: 16 },
  stack: { gap: 16 },
  switcher: { flexDirection: "row", gap: 8 },
  columns: { flexDirection: "row", alignItems: "flex-start", gap: 32 },
  editorCol: { flex: 7, minWidth: 0 },
  sideCol: { flex: 5, minWidth: 0, gap: 16 },
  panel: {
    gap: 14,
    padding: 20,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
    backgroundColor: colorTokens.surface,
  },
  panelTitle: { fontFamily: fontTokens.headingSemiBold, fontSize: 16, lineHeight: 22, color: colorTokens.textPrimary },
  panelTitleBn: { lineHeight: 26 },
  checklist: { gap: 6 },
  checkHead: { fontFamily: fontTokens.medium, fontSize: 13, lineHeight: 18, color: colorTokens.textSecondary },
  checkRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  checkDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colorTokens.warningText },
  checkText: { flexShrink: 1, fontFamily: fontTokens.regular, fontSize: 14, lineHeight: 20, color: colorTokens.textPrimary },
  checkTextBn: { lineHeight: 24 },
  readyText: { fontFamily: fontTokens.semiBold, fontSize: 14, lineHeight: 20, color: colorTokens.brandText },
  savedText: { fontFamily: fontTokens.regular, fontSize: 13, lineHeight: 18, color: colorTokens.textMuted },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  previewCard: {
    gap: 14,
    padding: 20,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
    backgroundColor: colorTokens.canvas,
  },
  previewLabel: { flexDirection: "row", alignItems: "center", gap: 6 },
  previewLabelText: { fontFamily: fontTokens.medium, fontSize: 12.5, lineHeight: 16, color: colorTokens.textMuted },
  previewLabelTextBn: { lineHeight: 20 },
});
