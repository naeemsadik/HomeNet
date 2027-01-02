import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { useTranslation } from "@/i18n";
import { formatLocalizedNumber } from "@/i18n/dataTranslators";
import { colorTokens, fonts, radius } from "@/theme";
import { useVisitorNumbers } from "./useLiveVisitors";
import { largeEnough, SEARCH_REACH, type SearchReach } from "./visitorNumbers";

/** 1,23,456 in the reader's numerals, grouped as Bangladesh writes it. */
const grouped = (value: number, language: "en" | "bn") => formatLocalizedNumber(value.toLocaleString("en-IN"), language);

function useDay() {
  const { language } = useTranslation();
  return (day: string) =>
    new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
      new Date(`${day}T00:00:00Z`),
    );
}

function Row({ items, style, testID }: { items: { value: string; label: string }[]; style?: StyleProp<ViewStyle>; testID: string }) {
  const { language } = useTranslation();
  const bn = language === "bn";
  return (
    <View style={[styles.row, style]} testID={testID}>
      {items.map(({ value, label }) => (
        <View key={label} style={styles.item}>
          <Text style={[styles.value, bn && styles.valueBn]}>{value}</Text>
          <Text style={[styles.label, bn && styles.labelBn]}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

/** The home page's numbers: people here now, visits, and Google Search. Shows nothing until one is real and large enough. */
export function VisitorStats({ style, reach = SEARCH_REACH }: { style?: StyleProp<ViewStyle>; reach?: SearchReach | null }) {
  const { t, language } = useTranslation();
  const day = useDay();
  const numbers = useVisitorNumbers();
  const n = (value: number) => grouped(value, language);
  const items: { value: string; label: string }[] = [];
  if (largeEnough("active", numbers?.active)) items.push({ value: n(numbers!.active!), label: t("visitors.now") });
  if (largeEnough("today", numbers?.today)) items.push({ value: n(numbers!.today!), label: t("visitors.today") });
  if (numbers?.since && largeEnough("total", numbers.total)) items.push({ value: n(numbers.total), label: t("visitors.since", { day: day(numbers.since) }) });
  if (reach) {
    items.push({ value: n(reach.impressions), label: t("visitors.searchSeen", { count: n(reach.months) }) });
    items.push({ value: n(reach.clicks), label: t("visitors.searchClicks", { count: n(reach.months) }) });
  }
  return items.length ? <Row items={items} style={style} testID="visitor-stats" /> : null;
}

/** The same counts at any size, for admins, and a plain sentence when nothing is being counted. */
export function AdminVisitorNumbers() {
  const { t, language } = useTranslation();
  const day = useDay();
  const numbers = useVisitorNumbers();
  const bn = language === "bn";
  const n = (value: number | null) => (value === null ? "–" : grouped(value, language));
  if (!numbers) {
    return (
      <Text style={[styles.label, styles.start, bn && styles.labelBn]} testID="visitor-numbers-missing">
        {t("visitors.notCounting")}
      </Text>
    );
  }
  return (
    <Row
      items={[
        { value: n(numbers.active), label: t("visitors.now") },
        { value: n(numbers.today), label: t("visitors.today") },
        { value: n(numbers.total), label: numbers.since ? t("visitors.since", { day: day(numbers.since) }) : t("visitors.all") },
      ]}
      style={styles.adminRow}
      testID="admin-visitor-numbers"
    />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    columnGap: 32,
    rowGap: 12,
    width: "100%",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.card,
    backgroundColor: colorTokens.brandSurface,
  },
  adminRow: { justifyContent: "flex-start" },
  item: { alignItems: "center", minWidth: 96, maxWidth: 200 },
  value: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 27, color: colorTokens.ink },
  valueBn: { lineHeight: 32 },
  label: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19, color: colorTokens.ink, textAlign: "center" },
  labelBn: { lineHeight: 22 },
  start: { textAlign: "left" },
});
