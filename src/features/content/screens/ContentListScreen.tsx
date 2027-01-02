import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { ChevronLeft, ChevronRight, FileText, Lock, Pencil, Plus, Search, X } from "@/components/icons";
import { useResponsive } from "@/hooks/useResponsive";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { canEditContent, MAX_QUERY_LENGTH } from "@/services/contentApi";
import { useAuthStore } from "@/stores/authStore";
import { colorTokens, fontTokens, layout, radius, webPointer } from "@/theme";
import { ContentStatusBadge, Chip, StudioButton } from "../components/StudioUi";
import { useContentList } from "../hooks/useContent";
import { CONTENT_CATEGORIES, CONTENT_STATUSES, TEMPLATE_TYPES, type ContentCategory, type ContentListItem, type ContentStatus } from "../types/content";

type PressState = { pressed: boolean; hovered?: boolean };

export function formatStudioDate(iso: string | null | undefined, language: string): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
}

/** Waits until typing stops before asking the API again. */
function useDebounced<T>(value: T, ms: number): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), ms);
    return () => clearTimeout(timer);
  }, [value, ms]);
  return settled;
}

/** The Content Studio's list of posts: every editor sees every post; the controls follow who may change it. */
export function ContentListScreen() {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  const { isPhone } = useResponsive();
  const user = useAuthStore((s) => s.user);
  const userRoles = useAuthStore((s) => s.userRoles);
  const viewer = user ? { id: user.id, roles: userRoles } : null;

  const [status, setStatus] = useState<ContentStatus | "all">("all");
  const [category, setCategory] = useState<ContentCategory | "all">("all");
  const [search, setSearch] = useState("");
  const q = useDebounced(search.trim(), 350);
  // A new filter starts from its first page: the page is kept with the filter it belongs to.
  const filterKey = `${status}|${category}|${q}`;
  const [pager, setPager] = useState({ key: filterKey, page: 1 });
  const page = pager.key === filterKey ? pager.page : 1;
  const setPage = (next: (current: number) => number) => setPager({ key: filterKey, page: next(page) });

  const { data, isLoading, isError, isFetching, refetch } = useContentList({
    status: status === "all" ? undefined : status,
    category: category === "all" ? undefined : category,
    q: q || undefined,
    page,
  });
  const items = data?.items ?? [];
  const totalPages = Math.max(1, data?.total_pages ?? 1);
  const filtered = status !== "all" || category !== "all" || Boolean(q);

  return (
    <View style={styles.container}>
      <View style={[styles.toolbar, isPhone && styles.toolbarPhone]}>
        <View style={styles.searchRow}>
          <Search color={colorTokens.textMuted} size={16} strokeWidth={1.75} />
          <TextInput
            accessibilityLabel={t("admin.content.list.searchLabel")}
            maxLength={MAX_QUERY_LENGTH}
            onChangeText={setSearch}
            placeholder={t("admin.content.list.searchPlaceholder")}
            placeholderTextColor={colorTokens.textMuted}
            style={[styles.searchInput, bn && styles.searchInputBn]}
            value={search}
          />
          {search ? (
            <Pressable
              accessibilityLabel={t("admin.clearSearch")}
              accessibilityRole="button"
              onPress={() => setSearch("")}
              style={[styles.clearSearch, webPointer]}
            >
              <X color={colorTokens.textMuted} size={14} strokeWidth={1.75} />
            </Pressable>
          ) : null}
        </View>
        <StudioButton
          icon={Plus}
          label={t("admin.content.list.newPost")}
          onPress={() => router.push("/admin/content/new" as never)}
          testID="content-new"
          tone="primary"
        />
      </View>

      <View accessibilityLabel={t("admin.content.list.statusFilter")} accessibilityRole="radiogroup" style={styles.chipRow}>
        {(["all", ...CONTENT_STATUSES] as const).map((value) => (
          <Chip
            active={status === value}
            key={value}
            label={value === "all" ? t("admin.content.list.allStatuses") : t(`admin.content.status.${value}`)}
            onPress={() => setStatus(value)}
          />
        ))}
      </View>
      <View accessibilityLabel={t("admin.content.list.categoryFilter")} accessibilityRole="radiogroup" style={styles.chipRow}>
        {(["all", ...CONTENT_CATEGORIES] as const).map((value) => (
          <Chip
            active={category === value}
            key={value}
            label={value === "all" ? t("admin.content.list.allCategories") : t(`admin.content.categories.${value}`)}
            onPress={() => setCategory(value)}
          />
        ))}
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colorTokens.brand} size="large" />
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <Text style={[styles.emptyText, bn && styles.emptyTextBn]}>{t("admin.content.list.loadError")}</Text>
          <StudioButton label={t("admin.content.list.retry")} onPress={() => void refetch()} />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.center}>
          <FileText color={colorTokens.textMuted} size={32} strokeWidth={1.5} />
          <Text style={[styles.emptyText, bn && styles.emptyTextBn]}>
            {t(filtered ? "admin.content.list.emptyFiltered" : "admin.content.list.empty")}
          </Text>
        </View>
      ) : (
        <View style={[styles.list, isFetching && styles.listRefreshing]} testID="content-list">
          {items.map((item, index) => (
            <ContentRow editable={canEditContent(viewer, item)} first={index === 0} item={item} key={item.id} mine={item.author_id === user?.id} />
          ))}
        </View>
      )}

      {data && data.total_pages > 1 ? (
        <View style={styles.pager}>
          <StudioButton
            disabled={page <= 1}
            icon={ChevronLeft}
            label={t("admin.content.list.previous")}
            onPress={() => setPage((p) => Math.max(1, p - 1))}
            tone="quiet"
          />
          <Text style={styles.pageText}>
            {t("admin.content.list.pageOf", {
              page: formatLocalizedNumber(page, language),
              total: formatLocalizedNumber(totalPages, language),
            })}
          </Text>
          <StudioButton
            disabled={page >= totalPages}
            icon={ChevronRight}
            label={t("admin.content.list.next")}
            onPress={() => setPage((p) => Math.min(totalPages, p + 1))}
            tone="quiet"
          />
        </View>
      ) : null}
    </View>
  );
}

function ContentRow({ item, editable, mine, first }: { item: ContentListItem; editable: boolean; mine: boolean; first: boolean }) {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  const { isPhone } = useResponsive();
  const title = (bn ? item.title_bn || item.title_en : item.title_en || item.title_bn) || t("admin.content.list.untitled");
  // A value this build does not know yet is left out rather than shown as a raw key.
  const meta = [
    TEMPLATE_TYPES.includes(item.template_type) ? t(`admin.content.templates.${item.template_type}`) : null,
    CONTENT_CATEGORIES.includes(item.category) ? t(`admin.content.categories.${item.category}`) : null,
    t("admin.content.list.updated", { date: formatStudioDate(item.updated_at, language) }),
  ]
    .filter(Boolean)
    .join("  ·  ");
  return (
    <Pressable
      accessibilityLabel={t("admin.content.list.openAria", { title })}
      accessibilityRole="link"
      onPress={() => router.push(`/admin/content/${encodeURIComponent(item.id)}` as never)}
      style={({ pressed, hovered }: PressState) => [
        styles.row,
        !first && styles.rowDivider,
        isPhone && styles.rowPhone,
        hovered && styles.rowHover,
        pressed && styles.rowPressed,
        webPointer,
      ]}
      testID={`content-row-${item.id}`}
    >
      <View style={styles.rowMain}>
        <Text numberOfLines={2} style={[styles.rowTitle, bn && styles.rowTitleBn]}>
          {title}
        </Text>
        <Text style={[styles.rowMeta, bn && styles.rowMetaBn]}>{meta}</Text>
      </View>
      <View style={[styles.rowSide, isPhone && styles.rowSidePhone]}>
        <ContentStatusBadge status={item.status} />
        <View style={styles.access} testID={editable ? "content-row-editable" : "content-row-readonly"}>
          {editable ? <Pencil color={colorTokens.textMuted} size={14} strokeWidth={1.75} /> : <Lock color={colorTokens.textMuted} size={14} strokeWidth={1.75} />}
          <Text style={[styles.accessText, bn && styles.rowMetaBn]}>
            {editable ? (mine ? t("admin.content.list.yours") : t("admin.content.studio.editTitle")) : t("admin.content.list.readOnly")}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  toolbar: { flexDirection: "row", alignItems: "center", gap: 12 },
  toolbarPhone: { flexDirection: "column", alignItems: "stretch" },
  searchRow: {
    flex: 1,
    minHeight: layout.touchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
    backgroundColor: colorTokens.background,
  },
  searchInput: { flex: 1, minHeight: 42, fontFamily: fontTokens.regular, fontSize: 14, color: colorTokens.textPrimary },
  searchInputBn: { lineHeight: 22 },
  clearSearch: { width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: radius.pill },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  center: { alignItems: "center", justifyContent: "center", gap: 12, paddingVertical: 56 },
  emptyText: { maxWidth: 360, textAlign: "center", fontFamily: fontTokens.regular, fontSize: 14, lineHeight: 21, color: colorTokens.textSecondary },
  emptyTextBn: { lineHeight: 25 },
  list: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
    backgroundColor: colorTokens.surface,
    overflow: "hidden",
  },
  listRefreshing: { opacity: 0.6 },
  row: { flexDirection: "row", alignItems: "center", gap: 16, paddingHorizontal: 20, paddingVertical: 16, minHeight: 72 },
  rowPhone: { flexDirection: "column", alignItems: "stretch", gap: 10, paddingHorizontal: 16 },
  rowDivider: { borderTopWidth: 1, borderTopColor: colorTokens.divider },
  rowHover: { backgroundColor: colorTokens.canvas },
  rowPressed: { backgroundColor: colorTokens.surfaceSunken },
  rowMain: { flex: 1, gap: 4 },
  rowTitle: { fontFamily: fontTokens.semiBold, fontSize: 15, lineHeight: 21, color: colorTokens.textPrimary },
  rowTitleBn: { lineHeight: 26 },
  rowMeta: { fontFamily: fontTokens.regular, fontSize: 12.5, lineHeight: 18, color: colorTokens.textMuted },
  rowMetaBn: { lineHeight: 22 },
  rowSide: { alignItems: "flex-end", gap: 6, minWidth: 120 },
  rowSidePhone: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minWidth: 0 },
  access: { flexDirection: "row", alignItems: "center", gap: 6 },
  accessText: { fontFamily: fontTokens.medium, fontSize: 12.5, lineHeight: 18, color: colorTokens.textMuted },
  pager: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  pageText: { fontFamily: fontTokens.medium, fontSize: 13, color: colorTokens.textSecondary, fontVariant: ["tabular-nums"] },
});
