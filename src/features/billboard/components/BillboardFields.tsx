import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { ToggleRow } from "@/components/ToggleRow";
import { FieldBlock, Segmented } from "@/features/mess/components/wizard/fields";
import { formatLocalizedNumber, useTranslation } from "@/i18n";
import { colorTokens, fonts, radius } from "@/theme";
import {
  BILLBOARD_BOARD_TYPES,
  BILLBOARD_LIGHTING,
  FACING_MAX_LENGTH,
  billboardArea,
  numericText,
  type BillboardDraft,
  type BillboardProblem,
} from "../billboard";

/** The questions only a billboard is asked, shared by the listing wizard and the edit form. */
export function BillboardFields({
  draft,
  onChange,
  problem = null,
}: {
  draft: BillboardDraft;
  onChange: (patch: Partial<BillboardDraft>) => void;
  /** Shown under the field it is about. */
  problem?: BillboardProblem | null;
}) {
  const { t, language } = useTranslation();
  const area = billboardArea(draft);
  const errorFor = (...kinds: BillboardProblem[]) =>
    problem && kinds.includes(problem) ? t(`billboard.problem.${problem}`) : undefined;

  return (
    <View style={styles.fields}>
      <ToggleRow
        label={t("billboard.form.negotiable")}
        value={draft.negotiable}
        onChange={(negotiable) => onChange({ negotiable })}
      />
      <FieldBlock error={errorFor("size", "sizeMax")}>
        <View style={styles.row}>
          <View style={styles.half}>
            <BoardInput
              label={t("billboard.form.width")}
              inputMode="decimal"
              value={draft.widthFt}
              onChangeText={(text) => onChange({ widthFt: numericText(text) })}
            />
          </View>
          <View style={styles.half}>
            <BoardInput
              label={t("billboard.form.height")}
              inputMode="decimal"
              value={draft.heightFt}
              onChangeText={(text) => onChange({ heightFt: numericText(text) })}
            />
          </View>
        </View>
        {area ? (
          <Text accessibilityLiveRegion="polite" style={styles.area}>
            {t("billboard.form.area", { area: formatLocalizedNumber(area.toLocaleString("en-BD"), language) })}
          </Text>
        ) : null}
      </FieldBlock>
      {/* Both are optional, so tapping the chosen answer again takes it back. */}
      <FieldBlock label={t("billboard.form.boardType")}>
        <Segmented
          label={t("billboard.form.boardType")}
          options={BILLBOARD_BOARD_TYPES.map((value) => ({ value, label: t(`billboard.boardType.${value}`) }))}
          value={draft.boardType || null}
          onChange={(boardType) => onChange({ boardType: boardType === draft.boardType ? "" : boardType })}
        />
      </FieldBlock>
      <FieldBlock label={t("billboard.form.lighting")}>
        <Segmented
          label={t("billboard.form.lighting")}
          options={BILLBOARD_LIGHTING.map((value) => ({ value, label: t(`billboard.lighting.${value}`) }))}
          value={draft.lighting || null}
          onChange={(lighting) => onChange({ lighting: lighting === draft.lighting ? "" : lighting })}
        />
      </FieldBlock>
      <FieldBlock error={errorFor("facing")}>
        <BoardInput
          label={t("billboard.form.facing")}
          maxLength={FACING_MAX_LENGTH}
          placeholder={t("billboard.form.facingPlaceholder")}
          value={draft.facing}
          onChangeText={(facing) => onChange({ facing })}
        />
      </FieldBlock>
      <View style={styles.row}>
        <View style={styles.half}>
          <FieldBlock error={errorFor("minMonths")}>
            <BoardInput
              label={t("billboard.form.minMonths")}
              inputMode="numeric"
              value={draft.minMonths}
              onChangeText={(text) => onChange({ minMonths: numericText(text) })}
            />
          </FieldBlock>
        </View>
        <View style={styles.half}>
          <FieldBlock error={errorFor("availableFrom")}>
            <BoardInput
              label={t("billboard.form.availableFrom")}
              maxLength={10}
              placeholder="YYYY-MM-DD"
              value={draft.availableFrom}
              onChangeText={(text) => onChange({ availableFrom: dateText(text) })}
            />
            <Text style={styles.hint}>{t("billboard.form.availableFromHint")}</Text>
          </FieldBlock>
        </View>
      </View>
    </View>
  );
}

/** A date as typed, in Latin digits, with nothing but digits and dashes. */
const dateText = (text: string) =>
  text.replace(/[০-৯]/g, (digit) => numericText(digit)).replace(/[^\d-]/g, "");

function BoardInput({ label, ...input }: { label: string } & TextInputProps) {
  return (
    <View style={styles.block}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={colorTokens.muted} style={styles.input} {...input} />
    </View>
  );
}

const styles = StyleSheet.create({
  fields: { gap: 20 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 16 },
  // Two to a line where there is room, one where there is not: no width check needed.
  half: { flexGrow: 1, flexBasis: 130, minWidth: 0 },
  block: { gap: 8, flexGrow: 1, justifyContent: "space-between" },
  label: { fontFamily: fonts.semiBold, fontSize: 15, lineHeight: 21, color: colorTokens.ink },
  hint: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18, color: colorTokens.muted },
  area: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colorTokens.body },
  input: {
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surfaceSunken,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colorTokens.ink,
  },
});
