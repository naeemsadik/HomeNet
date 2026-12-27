import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronLeft, ChevronRight, MapPinned, Pencil, Plus, Trash2, X } from "@/components/icons";
import { AreaPicker } from "@/components/AreaPicker";
import { ConfirmDialog } from "../components/ConfirmDialog";
import {
  createArea,
  deleteArea,
  fetchArea,
  fetchAreaChildren,
  updateArea,
} from "@/services/areaApi";
import { toApiError } from "@/services/apiClient";
import type { Area, AreaDetail, CreateAreaDto } from "@/types/api";
import { colorTokens, fontTokens, webPointer } from "@/theme";
import { LiveText } from "@/components/LiveText";
import { allAreasQuery, filterAreas, pageAreas } from "@/hooks/useAllAreas";
import { areaDisplayLabel, areaDisplayName } from "@/lib/allAreas";
import { SEARCH_DEBOUNCE_MS, useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useTranslation } from "@/i18n";
import { parseCoordinate } from "@/lib/coordinates";
import { ModalSafeView } from "@/components/ModalSafeView";

const ADMIN_AREAS_PAGE_SIZE = 20;

interface AreaFormProps {
  visible: boolean;
  initial: AreaDetail | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (dto: CreateAreaDto) => void;
}

function areaErrorMessage(error: unknown, t: (key: any) => string) {
  const apiError = toApiError(error);
  if (apiError.errorCode === 1402) return t("admin.areas.cannotDeleteWithListings");
  if (apiError.errorCode === 1407) return t("admin.areas.cannotDeleteMappedUnit");
  if (apiError.status === 409) return apiError.message || t("admin.areas.nameExists");
  if (apiError.status === 403) return apiError.message || t("admin.areas.permissionDenied");
  if (apiError.status === 404) return apiError.message || t("admin.areas.notFound");
  return apiError.message;
}

function AreaForm({ visible, initial, loading, error, onClose, onSubmit }: AreaFormProps) {
  const { t, language } = useTranslation();
  const [name, setName] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [boundary, setBoundary] = useState("");
  const [centroid, setCentroid] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [parent, setParent] = useState<Area | null>(null);

  useEffect(() => {
    if (!visible) return;
    setName(initial?.name ?? "");
    setCity(initial?.city ?? "Dhaka");
    setBoundary(initial?.boundary ?? "");
    setCentroid(initial?.centroid ?? "");
    setLat(initial?.center_lat != null ? String(initial.center_lat) : "");
    setLng(initial?.center_lng != null ? String(initial.center_lng) : "");
    setAdvanced(Boolean(initial?.boundary || initial?.centroid));
    setParent(
      initial?.parent
        ? {
            ...initial.parent,
            parent_area_id: null,
            city: initial.city,
          }
        : null,
    );
  }, [initial, visible]);

  const centerLat = parseCoordinate(lat, 90);
  const centerLng = parseCoordinate(lng, 180);
  const coordinatesValid = centerLat !== null && centerLng !== null;

  function submit() {
    if (!name.trim() || centerLat === null || centerLng === null) return;
    onSubmit({
      name: name.trim(),
      center_lat: centerLat,
      center_lng: centerLng,
      city: city.trim() || "Dhaka",
      parent_area_id: parent?.id ?? null,
      boundary: boundary.trim() || undefined,
      centroid: centroid.trim() || undefined,
    });
  }

  return (
    <>
      <Modal animationType="fade" transparent visible={visible} onRequestClose={onClose}>
        <ModalSafeView style={styles.overlay}>
          <View style={styles.formDialog}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>{initial ? t("admin.areas.editTitle") : t("admin.areas.createTitle")}</Text>
              <Pressable onPress={onClose} style={styles.iconButton} accessibilityLabel={t("admin.areas.closeFormAria")}>
                <X color={colorTokens.textSecondary} size={18} />
              </Pressable>
            </View>

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <Text style={styles.label}>{t("admin.areas.nameLabel")}</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder={t("admin.areas.namePlaceholder")}
              placeholderTextColor={colorTokens.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>{t("admin.areas.cityLabel")}</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder={t("admin.areas.cityPlaceholder")}
              placeholderTextColor={colorTokens.textMuted}
              style={styles.input}
            />

            <Text style={styles.label}>{t("admin.areas.latLabel")}</Text>
            <TextInput
              value={lat}
              onChangeText={setLat}
              keyboardType="numbers-and-punctuation"
              placeholder="23.8103"
              placeholderTextColor={colorTokens.textMuted}
              style={styles.input}
            />
            <Text style={styles.label}>{t("admin.areas.lngLabel")}</Text>
            <TextInput
              value={lng}
              onChangeText={setLng}
              keyboardType="numbers-and-punctuation"
              placeholder="90.4125"
              placeholderTextColor={colorTokens.textMuted}
              style={styles.input}
            />
            {!coordinatesValid && (lat !== "" || lng !== "") ? (
              <Text style={styles.errorText}>{t("admin.areas.coordinatesInvalid")}</Text>
            ) : null}

            <Text style={styles.label}>{t("admin.areas.parentLabel")}</Text>
            <Pressable onPress={() => setPickerOpen(true)} style={styles.parentButton}>
              <MapPinned color={colorTokens.primary} size={16} />
              <Text style={styles.parentText}>{parent?.name ?? t("admin.areas.noParent")}</Text>
            </Pressable>
            {parent ? (
              <Pressable onPress={() => setParent(null)} style={styles.clearParentButton}>
                <Text style={styles.advancedText}>{t("admin.areas.removeParent")}</Text>
              </Pressable>
            ) : null}

            <Pressable onPress={() => setAdvanced((value) => !value)} style={styles.advancedButton}>
              <Text style={styles.advancedText}>{advanced ? t("admin.areas.hideAdvanced") : t("admin.areas.showAdvanced")}</Text>
            </Pressable>

            {advanced ? (
              <View style={styles.advancedFields}>
                <Text style={styles.label}>{t("admin.areas.boundaryLabel")}</Text>
                <TextInput
                  value={boundary}
                  onChangeText={setBoundary}
                  multiline
                  placeholder={t("admin.areas.boundaryPlaceholder")}
                  placeholderTextColor={colorTokens.textMuted}
                  style={[styles.input, styles.multiline]}
                />
                <Text style={styles.label}>{t("admin.areas.centroidLabel")}</Text>
                <TextInput
                  value={centroid}
                  onChangeText={setCentroid}
                  placeholder={t("admin.areas.centroidPlaceholder")}
                  placeholderTextColor={colorTokens.textMuted}
                  style={styles.input}
                />
              </View>
            ) : null}

            <View style={styles.formActions}>
              <Pressable onPress={onClose} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>{t("common.cancel")}</Text>
              </Pressable>
              <Pressable
                onPress={submit}
                disabled={loading || !name.trim() || !coordinatesValid || parent?.id === initial?.id}
                style={[styles.primaryButton, (loading || !name.trim() || !coordinatesValid) && styles.disabled]}
              >
                {loading ? (
                  <ActivityIndicator color={colorTokens.onBrand} size="small" />
                ) : (
                  <Text style={styles.primaryButtonText}>{initial ? t("common.save") : t("admin.areas.create")}</Text>
                )}
              </Pressable>
            </View>
          </View>
        </ModalSafeView>
      </Modal>

      <AreaPicker
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        selectedArea={parent}
        initialCity={city || undefined}
        onSelect={(area) => setParent(area?.id === initial?.id ? null : area)}
      />
    </>
  );
}

export function AdminAreasScreen() {
  const { t, language } = useTranslation();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [path, setPath] = useState<Area[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<AreaDetail | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Area | null>(null);
  const [detailLoadingId, setDetailLoadingId] = useState<string | null>(null);
  const parentId = path.at(-1)?.id;
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const areasQuery = useQuery({
    queryKey: ["areas", "admin", debouncedSearch, page, parentId],
    queryFn: async () => {
      if (parentId && !debouncedSearch.trim()) {
        const response = await fetchAreaChildren(parentId);
        return { items: response.data ?? [], total: response.data?.length ?? 0, total_pages: 1 };
      }
      // Search and paging run on the shared all-areas list: the API answers
      // every areas query from one cache entry (see useAllAreas).
      const all = await queryClient.fetchQuery(allAreasQuery);
      return pageAreas(filterAreas(all.items, { search: debouncedSearch }), page, ADMIN_AREAS_PAGE_SIZE);
    },
    placeholderData: keepPreviousData,
  });

  const saveMutation = useMutation({
    mutationFn: (dto: CreateAreaDto) =>
      editing ? updateArea(editing.id, dto) : createArea(dto),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["areas"] });
      setFormOpen(false);
      setEditing(null);
      setFormError(null);
    },
    onError: (error) => setFormError(areaErrorMessage(error, t)),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteArea,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["areas"] });
      setDeleteTarget(null);
    },
    onError: (error) => {
      setDeleteTarget(null);
      setFormError(areaErrorMessage(error, t));
    },
  });

  async function openEdit(area: Area) {
    setFormError(null);
    setDetailLoadingId(area.id);
    try {
      const response = await fetchArea(area.id);
      if (!response.data) throw new Error(t("admin.areas.notFound"));
      setEditing(response.data);
      setFormOpen(true);
    } catch (error) {
      setFormError(areaErrorMessage(error, t));
    } finally {
      setDetailLoadingId(null);
    }
  }

  const allAreasCatalogQuery = useQuery(allAreasQuery);
  const areasById = useMemo(
    () => new Map((allAreasCatalogQuery.data?.items ?? []).map((a) => [a.id, a])),
    [allAreasCatalogQuery.data?.items],
  );
  const data = areasQuery.data?.items ?? [];
  const totalPages = areasQuery.data?.total_pages ?? 1;

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.title}>{t("admin.areas.managementTitle")}</Text>
          <Text style={styles.subtitle}>{t("admin.areas.managementSubtitle")}</Text>
        </View>
        <Pressable
          onPress={() => {
            setEditing(null);
            setFormError(null);
            setFormOpen(true);
          }}
          style={[styles.addButton, webPointer]}
        >
          <Plus color={colorTokens.onBrand} size={16} />
          <Text style={styles.addButtonText}>{t("admin.areas.addArea")}</Text>
        </Pressable>
      </View>

      <View style={styles.searchRow}>
        <TextInput
          value={search}
          onChangeText={(value) => {
            setSearch(value);
            setPage(1);
          }}
          placeholder={t("admin.areas.searchPlaceholder")}
          placeholderTextColor={colorTokens.textMuted}
          maxLength={100}
          style={styles.searchInput}
        />
      </View>

      {path.length > 0 && !search ? (
        <Pressable onPress={() => setPath((items) => items.slice(0, -1))} style={styles.backButton}>
          <ChevronLeft color={colorTokens.primary} size={16} />
          <Text style={styles.backText}>{path.map((area) => areaDisplayName(area, language)).join(" / ")}</Text>
        </Pressable>
      ) : null}

      {formError ? (
        <View
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          style={styles.errorBanner}
        >
          <Text style={styles.errorText}>{formError}</Text>
        </View>
      ) : null}

      {areasQuery.isLoading ? (
        <View style={styles.center}><ActivityIndicator color={colorTokens.primary} size="large" /></View>
      ) : areasQuery.isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{areaErrorMessage(areasQuery.error, t)}</Text>
          <Pressable onPress={() => areasQuery.refetch()} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>{t("admin.roles.retry")}</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={<View style={styles.center}><Text style={styles.emptyText}>{t("admin.areas.noAreasFound")}</Text></View>}
          renderItem={({ item }) => (
            <View style={styles.areaRow}>
              <Pressable
                onPress={() => item._count?.children && setPath((items) => [...items, item])}
                style={styles.areaInfo}
              >
                <MapPinned color={colorTokens.primary} size={18} />
                <View style={styles.areaCopy}>
                  <Text style={styles.areaName}>{areaDisplayLabel(item, areasById, language)}</Text>
                  <Text style={styles.areaMeta}>{item.city || t("admin.areas.noCity")} · {t("admin.areas.childrenCount", { count: item._count?.children ?? 0 })}</Text>
                </View>
                {item._count?.children ? <ChevronRight color={colorTokens.textMuted} size={16} /> : null}
              </Pressable>
              <Pressable disabled={detailLoadingId === item.id} onPress={() => void openEdit(item)} style={styles.iconButton} accessibilityLabel={t("admin.areas.editAria", { name: areaDisplayName(item, language) })}>
                {detailLoadingId === item.id ? (
                  <ActivityIndicator color={colorTokens.primary} size="small" />
                ) : (
                  <Pencil color={colorTokens.primary} size={15} />
                )}
              </Pressable>
              <Pressable onPress={() => setDeleteTarget(item)} style={styles.iconButton} accessibilityLabel={t("admin.areas.deleteAria", { name: areaDisplayName(item, language) })}>
                <Trash2 color={colorTokens.error} size={15} />
              </Pressable>
            </View>
          )}
        />
      )}

      {totalPages > 1 ? (
        <View style={styles.pagination}>
          <Pressable disabled={page === 1} onPress={() => setPage((value) => value - 1)} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>{t("admin.areas.prev")}</Text>
          </Pressable>
          <LiveText style={styles.pageText}>{page} / {totalPages}</LiveText>
          <Pressable disabled={page >= totalPages} onPress={() => setPage((value) => value + 1)} style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>{t("admin.areas.next")}</Text>
          </Pressable>
        </View>
      ) : null}

      <AreaForm
        visible={formOpen}
        initial={editing}
        loading={saveMutation.isPending}
        error={formError}
        onClose={() => setFormOpen(false)}
        onSubmit={(dto) => saveMutation.mutate(dto)}
      />

      <ConfirmDialog
        visible={!!deleteTarget}
        title={t("admin.areas.deleteTitle")}
        message={t("admin.areas.deleteMessage", { name: deleteTarget?.name ?? t("admin.areas.thisArea") })}
        confirmLabel={t("admin.actions.delete")}
        cancelLabel={t("common.cancel")}
        variant="danger"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  sectionHeader: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  title: { fontSize: 22, fontFamily: fontTokens.extraBold, color: colorTokens.textPrimary },
  subtitle: { fontSize: 13, fontFamily: fontTokens.regular, color: colorTokens.textSecondary, marginTop: 4 },
  addButton: { flexDirection: "row", alignItems: "center", gap: 6, borderRadius: 10, backgroundColor: colorTokens.primary, paddingHorizontal: 14, paddingVertical: 10 },
  addButtonText: { color: colorTokens.onBrand, fontFamily: fontTokens.bold, fontSize: 13 },
  searchRow: { borderRadius: 12, borderWidth: 1, borderColor: colorTokens.divider, backgroundColor: colorTokens.backgroundAlt, paddingHorizontal: 12 },
  searchInput: { minHeight: 42, color: colorTokens.textPrimary, fontFamily: fontTokens.regular },
  backButton: { flexDirection: "row", alignItems: "center", gap: 6 },
  backText: { color: colorTokens.primary, fontFamily: fontTokens.semiBold, fontSize: 12 },
  list: { paddingBottom: 8 },
  separator: { height: 8 },
  areaRow: { flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 12, borderWidth: 1, borderColor: colorTokens.divider, backgroundColor: colorTokens.background, padding: 12 },
  areaInfo: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  areaCopy: { flex: 1, gap: 2 },
  areaName: { color: colorTokens.textPrimary, fontFamily: fontTokens.bold, fontSize: 14 },
  areaMeta: { color: colorTokens.textMuted, fontFamily: fontTokens.regular, fontSize: 11 },
  iconButton: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: colorTokens.backgroundAlt },
  center: { alignItems: "center", justifyContent: "center", gap: 12, paddingVertical: 40 },
  emptyText: { color: colorTokens.textMuted, fontFamily: fontTokens.semiBold },
  errorBanner: { borderRadius: 10, borderWidth: 1, borderColor: colorTokens.error, backgroundColor: colorTokens.backgroundAlt, paddingHorizontal: 12, paddingVertical: 8 },
  errorText: { color: colorTokens.error, fontFamily: fontTokens.regular, fontSize: 12 },
  pagination: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 12 },
  pageText: { color: colorTokens.textSecondary, fontFamily: fontTokens.semiBold },
  overlay: { flex: 1, alignItems: "center", justifyContent: "center", padding: 20, backgroundColor: colorTokens.overlay },
  formDialog: { width: "100%", maxWidth: 520, maxHeight: "90%", borderRadius: 18, backgroundColor: colorTokens.background, padding: 20, gap: 8 },
  formHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  formTitle: { fontSize: 18, fontFamily: fontTokens.bold, color: colorTokens.textPrimary },
  label: { fontSize: 12, fontFamily: fontTokens.semiBold, color: colorTokens.textSecondary, marginTop: 4 },
  input: { minHeight: 42, borderRadius: 10, borderWidth: 1, borderColor: colorTokens.divider, paddingHorizontal: 12, color: colorTokens.textPrimary, fontFamily: fontTokens.regular },
  multiline: { minHeight: 74, paddingTop: 10, textAlignVertical: "top" },
  parentButton: { minHeight: 42, flexDirection: "row", alignItems: "center", gap: 8, borderRadius: 10, borderWidth: 1, borderColor: colorTokens.divider, paddingHorizontal: 12 },
  parentText: { color: colorTokens.textPrimary, fontFamily: fontTokens.regular },
  clearParentButton: { alignSelf: "flex-start", paddingVertical: 4 },
  advancedButton: { paddingVertical: 8 },
  advancedText: { color: colorTokens.primary, fontFamily: fontTokens.semiBold, fontSize: 12 },
  advancedFields: { gap: 8 },
  formActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 10 },
  primaryButton: { minWidth: 90, minHeight: 40, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: colorTokens.primary, paddingHorizontal: 14 },
  primaryButtonText: { color: colorTokens.onBrand, fontFamily: fontTokens.bold, fontSize: 13 },
  secondaryButton: { minHeight: 38, alignItems: "center", justifyContent: "center", borderRadius: 10, borderWidth: 1, borderColor: colorTokens.divider, paddingHorizontal: 14 },
  secondaryButtonText: { color: colorTokens.textSecondary, fontFamily: fontTokens.semiBold, fontSize: 12 },
  disabled: { opacity: 0.5 },
});
