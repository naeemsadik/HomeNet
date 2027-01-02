import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { AlertTriangle, CheckCircle2, Info, type LucideIcon } from "@/components/icons";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { colorTokens, fontTokens, layout, radius, webPointer } from "@/theme";
import type { ContentStatus } from "../types/content";

/**
 * The Content Studio's small parts. They follow the admin pages around them:
 * the same chips, search field and hairline cards, the brand green only on
 * the one action that matters, and 44px tap areas throughout.
 */

type PressState = { pressed: boolean; hovered?: boolean; focused?: boolean };

/** 100000 reads as 100,000, in Bangla digits on the Bangla site. */
function groupDigits(value: number, language: "en" | "bn") {
  return formatLocalizedNumber(value.toLocaleString("en-US"), language);
}

export function useBangla() {
  return useTranslation().language === "bn";
}

// ─── Buttons ───────────────────────────────────────────────────────────────

export function StudioButton({
  label,
  onPress,
  tone = "secondary",
  icon: Icon,
  disabled,
  loading,
  testID,
  accessibilityLabel,
  grow,
}: {
  /** Share the row's width with its neighbours, for narrow screens. */
  grow?: boolean;
  label: string;
  onPress: () => void;
  tone?: "primary" | "secondary" | "danger" | "quiet";
  icon?: LucideIcon;
  disabled?: boolean;
  loading?: boolean;
  testID?: string;
  accessibilityLabel?: string;
}) {
  const bn = useBangla();
  const off = disabled || loading;
  const ink = tone === "primary" ? colorTokens.onBrand : tone === "danger" ? colorTokens.errorText : colorTokens.textPrimary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      aria-busy={Boolean(loading)}
      aria-disabled={Boolean(off)}
      disabled={off}
      onPress={onPress}
      testID={testID}
      style={({ pressed, hovered }: PressState) => [
        styles.button,
        grow && styles.grow,
        styles[tone],
        hovered && !off && styles[`${tone}Hover` as const],
        pressed && !off && styles.pressed,
        off && styles.disabled,
        webPointer,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={ink} /> : Icon ? <Icon color={ink} size={16} strokeWidth={1.75} /> : null}
      <Text style={[styles.buttonText, { color: ink }, bn && styles.buttonTextBn]}>{label}</Text>
    </Pressable>
  );
}

// ─── Chips and segmented choices ───────────────────────────────────────────

export function Chip({
  label,
  active,
  onPress,
  role = "radio",
  testID,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
  role?: "radio" | "tab" | "switch";
  testID?: string;
}) {
  const bn = useBangla();
  return (
    <Pressable
      accessibilityRole={role}
      aria-checked={role === "tab" ? undefined : active}
      aria-selected={role === "tab" ? active : undefined}
      onPress={onPress}
      testID={testID}
      style={({ pressed, hovered }: PressState) => [
        styles.chip,
        active && styles.chipActive,
        hovered && !active && styles.chipHover,
        pressed && styles.pressed,
        webPointer,
      ]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive, bn && styles.chipTextBn]}>{label}</Text>
    </Pressable>
  );
}

export function ChoiceRow({ label, children }: { label: string; children: ReactNode }) {
  const bn = useBangla();
  return (
    <View style={styles.choiceGroup}>
      <Text style={[styles.label, bn && styles.labelBn]}>{label}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.chipRow}>
        {children}
      </View>
    </View>
  );
}

// ─── Text fields ───────────────────────────────────────────────────────────

export function Field({
  label,
  value,
  onChangeText,
  max,
  hint,
  error,
  multiline,
  minHeight,
  required,
  readOnly,
  guide,
  testID,
  ...rest
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  max?: number;
  hint?: string;
  error?: string | null;
  multiline?: boolean;
  minHeight?: number;
  required?: boolean;
  readOnly?: boolean;
  /** A length that reads well, shown with the counter: [low, high]. */
  guide?: readonly [number, number];
  testID?: string;
} & Pick<TextInputProps, "autoCapitalize" | "keyboardType" | "placeholder" | "autoCorrect">) {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  const length = value.length;
  const offGuide = guide && length > 0 && (length < guide[0] || length > guide[1]);
  return (
    <View style={styles.field}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, bn && styles.labelBn]}>
          {label}
          {required ? <Text style={styles.required}>{` · ${t("admin.content.blocks.required")}`}</Text> : null}
        </Text>
        {max ? (
          <Text style={[styles.counter, offGuide && styles.counterWarn, length > max && styles.counterOver]}>
            {t("admin.content.studio.counter", {
              count: groupDigits(length, language),
              max: guide ? `${groupDigits(guide[0], language)}–${groupDigits(guide[1], language)}` : groupDigits(max, language),
            })}
          </Text>
        ) : null}
      </View>
      <TextInput
        accessibilityLabel={label}
        aria-invalid={Boolean(error)}
        editable={!readOnly}
        maxLength={max}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholderTextColor={colorTokens.textMuted}
        testID={testID}
        textAlignVertical={multiline ? "top" : "center"}
        value={value}
        style={[
          styles.input,
          multiline && styles.inputMulti,
          multiline && minHeight ? { minHeight } : null,
          bn && styles.inputBn,
          error ? styles.inputError : null,
          readOnly && styles.inputReadOnly,
        ]}
        {...rest}
      />
      {error ? (
        <Text accessibilityLiveRegion="polite" style={[styles.error, bn && styles.hintBn]}>
          {error}
        </Text>
      ) : hint ? (
        <Text style={[styles.hint, bn && styles.hintBn]}>{hint}</Text>
      ) : null}
    </View>
  );
}

// ─── Notices ───────────────────────────────────────────────────────────────

const NOTICE = {
  info: { icon: Info, ink: colorTokens.textSecondary, bg: colorTokens.backgroundAlt, border: colorTokens.cardBorder },
  success: { icon: CheckCircle2, ink: colorTokens.success, bg: colorTokens.successSurface, border: colorTokens.successSurface },
  warning: { icon: AlertTriangle, ink: colorTokens.warningText, bg: colorTokens.warningSurface, border: colorTokens.warningSurface },
  error: { icon: AlertTriangle, ink: colorTokens.errorText, bg: colorTokens.errorSurface, border: colorTokens.errorSurface },
} as const;

export function Notice({
  tone,
  children,
  items,
  action,
  testID,
}: {
  tone: keyof typeof NOTICE;
  children: ReactNode;
  items?: string[];
  action?: ReactNode;
  testID?: string;
}) {
  const bn = useBangla();
  const { icon: Icon, ink, bg, border } = NOTICE[tone];
  return (
    <View
      accessibilityRole={tone === "error" || tone === "warning" ? "alert" : undefined}
      style={[styles.notice, { backgroundColor: bg, borderColor: border }]}
      testID={testID}
    >
      <View style={[styles.noticeIcon, bn && styles.noticeIconBn]}>
        <Icon color={ink} size={16} strokeWidth={1.75} />
      </View>
      <View style={styles.noticeBody}>
        <Text style={[styles.noticeText, bn && styles.noticeTextBn]}>{children}</Text>
        {items?.length ? (
          <View style={styles.noticeList}>
            {items.map((item) => (
              <Text key={item} style={[styles.noticeText, bn && styles.noticeTextBn]}>
                {`– ${item}`}
              </Text>
            ))}
          </View>
        ) : null}
        {action ? <View style={styles.noticeAction}>{action}</View> : null}
      </View>
    </View>
  );
}

// ─── Status ────────────────────────────────────────────────────────────────

const STATUS = {
  draft: { bg: colorTokens.backgroundAlt, ink: colorTokens.textSecondary },
  published: { bg: colorTokens.brandSurface, ink: colorTokens.brandText },
  archived: { bg: colorTokens.backgroundAlt, ink: colorTokens.textMuted },
} as const;

export function ContentStatusBadge({ status }: { status: ContentStatus }) {
  const { t, language } = useTranslation();
  const { bg, ink } = STATUS[status];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]} testID={`content-status-${status}`}>
      <View style={[styles.badgeDot, { backgroundColor: ink }]} />
      <Text style={[styles.badgeText, { color: ink }, language === "bn" && styles.badgeTextBn]}>
        {t(`admin.content.status.${status}`)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: layout.touchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  primary: { backgroundColor: colorTokens.brand, borderColor: colorTokens.brand },
  primaryHover: { backgroundColor: colorTokens.brandHover, borderColor: colorTokens.brandHover },
  secondary: { backgroundColor: colorTokens.surface, borderColor: colorTokens.cardBorder },
  secondaryHover: { backgroundColor: colorTokens.backgroundAlt },
  danger: { backgroundColor: colorTokens.surface, borderColor: colorTokens.errorSurface },
  dangerHover: { backgroundColor: colorTokens.errorSurface },
  quiet: { backgroundColor: "transparent", borderColor: "transparent" },
  quietHover: { backgroundColor: colorTokens.backgroundAlt },
  pressed: { opacity: 0.85 },
  disabled: { opacity: 0.5 },
  buttonText: { fontFamily: fontTokens.semiBold, fontSize: 14, lineHeight: 20 },
  buttonTextBn: { lineHeight: 24 },

  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: layout.touchTarget,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radius.md,
    backgroundColor: colorTokens.backgroundAlt,
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
  },
  chipActive: { backgroundColor: colorTokens.brand, borderColor: colorTokens.brand },
  chipHover: { backgroundColor: colorTokens.cardBorder },
  chipText: { fontFamily: fontTokens.medium, fontSize: 13, lineHeight: 18, color: colorTokens.textSecondary },
  chipTextActive: { fontFamily: fontTokens.semiBold, color: colorTokens.onBrand },
  chipTextBn: { lineHeight: 22 },
  choiceGroup: { gap: 8 },

  field: { gap: 6 },
  labelRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  label: { flexShrink: 1, fontFamily: fontTokens.semiBold, fontSize: 13, lineHeight: 18, color: colorTokens.textPrimary },
  labelBn: { lineHeight: 22 },
  required: { fontFamily: fontTokens.regular, color: colorTokens.textMuted },
  counter: { fontFamily: fontTokens.regular, fontSize: 12, lineHeight: 16, color: colorTokens.textMuted, fontVariant: ["tabular-nums"] },
  grow: { flexGrow: 1 },
  counterWarn: { color: colorTokens.warningText },
  counterOver: { color: colorTokens.errorText },
  input: {
    minHeight: layout.touchTarget,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
    backgroundColor: colorTokens.surface,
    fontFamily: fontTokens.regular,
    fontSize: 15,
    lineHeight: 22,
    color: colorTokens.textPrimary,
  },
  inputMulti: { minHeight: 96 },
  inputBn: { lineHeight: 26 },
  inputError: { borderColor: colorTokens.errorText },
  inputReadOnly: { backgroundColor: colorTokens.backgroundAlt, color: colorTokens.textSecondary },
  hint: { fontFamily: fontTokens.regular, fontSize: 12.5, lineHeight: 18, color: colorTokens.textMuted },
  hintBn: { lineHeight: 22 },
  error: { fontFamily: fontTokens.medium, fontSize: 12.5, lineHeight: 18, color: colorTokens.errorText },

  notice: { flexDirection: "row", gap: 10, padding: 14, borderRadius: radius.md, borderWidth: 1 },
  noticeIcon: { marginTop: 2 },
  noticeIconBn: { marginTop: 4 },
  noticeBody: { flex: 1, gap: 6 },
  noticeText: { fontFamily: fontTokens.regular, fontSize: 14, lineHeight: 21, color: colorTokens.textPrimary },
  noticeTextBn: { lineHeight: 25 },
  noticeList: { gap: 2 },
  noticeAction: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 },

  badge: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm },
  badgeDot: { width: 6, height: 6, borderRadius: 3 },
  badgeText: { fontFamily: fontTokens.semiBold, fontSize: 12, lineHeight: 16 },
  badgeTextBn: { lineHeight: 20 },
});
