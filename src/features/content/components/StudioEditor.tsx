import type { ReactNode } from "react";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { AlertTriangle, Globe, Image as ImageIcon, Trash2, Upload, User, Video, type LucideIcon } from "@/components/icons";
import { useTranslation } from "@/i18n";
import { colorTokens, fontTokens, layout, radius, webPointer } from "@/theme";
import { CONTENT_CATEGORIES, RISK_NOTE_TYPES, TEMPLATE_TYPES } from "../types/content";
import {
  LIMITS,
  SEO_GUIDE,
  requiredBlocks,
  slugify,
  slugProblem,
  usualAspectRatio,
  withVideoUrl,
  type Block,
  type FieldProblem,
  type StudioForm,
} from "../utils/studioForm";
import { Chip, ChoiceRow, Field, StudioButton } from "./StudioUi";

type PressState = { pressed: boolean; hovered?: boolean };

export interface CoverState {
  /** The saved cover, or a picked file's local address. */
  previewUri: string | null;
  /** A picked file that goes up on the next save. */
  pending: boolean;
  /** Why the last picked file was refused. */
  problem: "type" | "size" | null;
}

/** The input each problem belongs to, so the screen can take the editor there. */
export const PROBLEM_FIELD: Record<FieldProblem, string> = {
  title_en: "field-title-en",
  title_bn: "field-title-bn",
  video_url: "field-video-url",
  creator_name: "field-creator-name",
  creator_url: "field-creator-url",
  risk_text_en: "field-risk-en",
  risk_text_bn: "field-risk-bn",
  slug: "field-slug",
};

export interface StudioEditorProps {
  form: StudioForm;
  onChange: (next: StudioForm) => void;
  onTemplate: (template: StudioForm["template_type"]) => void;
  language: "en" | "bn";
  onLanguage: (language: "en" | "bn") => void;
  readOnly: boolean;
  slugLocked: boolean;
  problems: FieldProblem[];
  cover: CoverState;
  /** A save is running with the cover as it is: changing it now would be lost. */
  coverLocked: boolean;
  onPickCover: () => void;
  onRemoveCover: () => void;
}

/**
 * The left half of the Studio: post type and category, the text in one
 * language at a time, then the optional blocks, each folded away until it is
 * switched on. A block the post type needs is on and cannot be switched off.
 */
export function StudioEditor(props: StudioEditorProps) {
  const { form, onChange, onTemplate, language, onLanguage, readOnly, problems } = props;
  const { t } = useTranslation();
  const bn = language === "bn";
  const set = (patch: Partial<StudioForm>) => onChange({ ...form, ...patch });
  const has = (problem: FieldProblem) => problems.includes(problem);
  const required = t("admin.content.blocks.required");
  const aspect = form.video.aspect_ratio ?? usualAspectRatio(form.video.original_url);
  const suffix = bn ? "bn" : "en";

  return (
    <View style={styles.editor}>
      <ChoiceRow label={t("admin.content.studio.template")}>
        {TEMPLATE_TYPES.map((template) => (
          <Chip
            active={form.template_type === template}
            key={template}
            label={t(`admin.content.templates.${template}`)}
            onPress={() => !readOnly && onTemplate(template)}
            testID={`template-${template}`}
          />
        ))}
      </ChoiceRow>
      <Text style={[styles.hint, useBn() && styles.hintBn]}>{t(`admin.content.templateHints.${form.template_type}`)}</Text>

      <ChoiceRow label={t("admin.content.studio.category")}>
        {CONTENT_CATEGORIES.map((category) => (
          <Chip
            active={form.category === category}
            key={category}
            label={t(`admin.content.categories.${category}`)}
            onPress={() => !readOnly && set({ category })}
          />
        ))}
      </ChoiceRow>

      <View accessibilityRole="tablist" style={styles.langTabs}>
        <Chip active={!bn} label={t("admin.content.studio.english")} onPress={() => onLanguage("en")} role="tab" testID="lang-en" />
        <Chip active={bn} label={t("admin.content.studio.bangla")} onPress={() => onLanguage("bn")} role="tab" testID="lang-bn" />
      </View>

      <Field
        error={has(`title_${suffix}`) ? required : null}
        label={t("admin.content.studio.title")}
        max={LIMITS.title}
        onChangeText={(text) => set({ [`title_${suffix}`]: text } as Partial<StudioForm>)}
        readOnly={readOnly}
        required
        testID={`field-title-${suffix}`}
        value={form[`title_${suffix}`]}
      />
      <Field
        hint={t("admin.content.studio.excerptHint")}
        label={t("admin.content.studio.excerpt")}
        max={LIMITS.excerpt}
        minHeight={72}
        multiline
        onChangeText={(text) => set({ [`excerpt_${suffix}`]: text } as Partial<StudioForm>)}
        readOnly={readOnly}
        value={form[`excerpt_${suffix}`]}
      />
      <Field
        hint={t("admin.content.studio.bodyHint")}
        label={t("admin.content.studio.body")}
        max={LIMITS.body}
        minHeight={280}
        multiline
        onChangeText={(text) => set({ [`content_md_${suffix}`]: text } as Partial<StudioForm>)}
        readOnly={readOnly}
        testID={`field-body-${suffix}`}
        value={form[`content_md_${suffix}`]}
      />

      <Text accessibilityRole="header" aria-level={2} style={[styles.sectionTitle, bn && styles.sectionTitleBn]}>
        {t("admin.content.studio.optionalBlocks")}
      </Text>

      <BlockCard block="cover" icon={ImageIcon} title={t("admin.content.blocks.cover")} {...props}>
        <CoverBlock {...props} />
      </BlockCard>

      <BlockCard block="video" icon={Video} title={t("admin.content.blocks.video")} {...props}>
        <Field
          autoCapitalize="none"
          autoCorrect={false}
          error={has("video_url") ? t("admin.content.blocks.videoUrlInvalid") : null}
          hint={t("admin.content.blocks.videoUrlHint")}
          keyboardType="url"
          label={t("admin.content.blocks.videoUrl")}
          onChangeText={(original_url) => onChange(withVideoUrl(form, original_url))}
          placeholder="https://www.youtube.com/watch?v=…"
          readOnly={readOnly}
          required
          testID="field-video-url"
          value={form.video.original_url}
        />
        <ChoiceRow label={t("admin.content.blocks.aspect")}>
          <Chip
            active={aspect === "16:9"}
            label={t("admin.content.blocks.aspectLandscape")}
            onPress={() => !readOnly && set({ video: { ...form.video, aspect_ratio: "16:9" } })}
          />
          <Chip
            active={aspect === "9:16"}
            label={t("admin.content.blocks.aspectPortrait")}
            onPress={() => !readOnly && set({ video: { ...form.video, aspect_ratio: "9:16" } })}
          />
        </ChoiceRow>
        <Field
          hint={t("admin.content.blocks.durationHint")}
          label={t("admin.content.blocks.duration")}
          max={LIMITS.duration}
          onChangeText={(duration_label) => set({ video: { ...form.video, duration_label } })}
          readOnly={readOnly}
          value={form.video.duration_label}
        />
      </BlockCard>

      <BlockCard block="attribution" icon={User} title={t("admin.content.blocks.attribution")} {...props}>
        <Field
          error={has("creator_name") ? required : null}
          label={t("admin.content.blocks.creatorName")}
          max={120}
          onChangeText={(creator_name) => set({ attribution: { ...form.attribution, creator_name } })}
          readOnly={readOnly}
          required
          testID="field-creator-name"
          value={form.attribution.creator_name}
        />
        <Field
          label={t("admin.content.blocks.creatorNameBn")}
          max={120}
          onChangeText={(creator_name_bn) => set({ attribution: { ...form.attribution, creator_name_bn } })}
          readOnly={readOnly}
          value={form.attribution.creator_name_bn}
        />
        <Field
          autoCapitalize="none"
          autoCorrect={false}
          error={has("creator_url") ? t("admin.content.blocks.creatorUrlInvalid") : null}
          keyboardType="url"
          label={t("admin.content.blocks.creatorUrl")}
          onChangeText={(creator_url) => set({ attribution: { ...form.attribution, creator_url } })}
          readOnly={readOnly}
          testID={PROBLEM_FIELD.creator_url}
          value={form.attribution.creator_url}
        />
        <Field
          label={t("admin.content.blocks.disclaimerEn")}
          max={500}
          multiline
          onChangeText={(disclaimer_en) => set({ attribution: { ...form.attribution, disclaimer_en } })}
          readOnly={readOnly}
          value={form.attribution.disclaimer_en}
        />
        <Field
          label={t("admin.content.blocks.disclaimerBn")}
          max={500}
          multiline
          onChangeText={(disclaimer_bn) => set({ attribution: { ...form.attribution, disclaimer_bn } })}
          readOnly={readOnly}
          value={form.attribution.disclaimer_bn}
        />
      </BlockCard>

      <BlockCard block="riskNote" icon={AlertTriangle} title={t("admin.content.blocks.riskNote")} {...props}>
        <ChoiceRow label={t("admin.content.blocks.riskType")}>
          {RISK_NOTE_TYPES.map((type) => (
            <Chip
              active={form.riskNote.type === type}
              key={type}
              label={t(type === "warning" ? "admin.content.blocks.riskWarning" : type === "tip" ? "admin.content.blocks.riskTip" : "admin.content.blocks.riskLegal")}
              onPress={() => !readOnly && set({ riskNote: { ...form.riskNote, type } })}
            />
          ))}
        </ChoiceRow>
        <Field
          error={has("risk_text_en") ? required : null}
          label={t("admin.content.blocks.riskTextEn")}
          max={1000}
          multiline
          onChangeText={(text_en) => set({ riskNote: { ...form.riskNote, text_en } })}
          readOnly={readOnly}
          required
          testID={PROBLEM_FIELD.risk_text_en}
          value={form.riskNote.text_en}
        />
        <Field
          error={has("risk_text_bn") ? required : null}
          label={t("admin.content.blocks.riskTextBn")}
          max={1000}
          multiline
          onChangeText={(text_bn) => set({ riskNote: { ...form.riskNote, text_bn } })}
          readOnly={readOnly}
          required
          testID={PROBLEM_FIELD.risk_text_bn}
          value={form.riskNote.text_bn}
        />
      </BlockCard>

      <BlockCard block="seo" icon={Globe} title={t("admin.content.blocks.seo")} {...props}>
        <SeoBlock {...props} />
      </BlockCard>
    </View>
  );
}

const useBn = () => useTranslation().language === "bn";

function BlockCard({
  block,
  title,
  icon: Icon,
  children,
  form,
  onChange,
  readOnly,
}: StudioEditorProps & {
  block: Block;
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  const bn = useBn();
  const needed = requiredBlocks(form.template_type).includes(block);
  const on = form.blocks[block];
  const locked = readOnly || needed;
  const state = t(on ? "admin.content.studio.on" : "admin.content.studio.off");
  return (
    <View style={[styles.block, on && styles.blockOn]} testID={`block-${block}`}>
      <Pressable
        accessibilityLabel={t("admin.content.studio.blockToggleAria", { name: title, state })}
        accessibilityRole="switch"
        aria-disabled={locked}
        aria-checked={on}
        disabled={locked}
        onPress={() => onChange({ ...form, blocks: { ...form.blocks, [block]: !on } })}
        style={({ hovered }: PressState) => [styles.blockHead, hovered && !locked && styles.blockHeadHover, webPointer]}
        testID={`toggle-${block}`}
      >
        <Icon color={colorTokens.textSecondary} size={16} strokeWidth={1.75} />
        <Text style={[styles.blockTitle, bn && styles.blockTitleBn]}>{title}</Text>
        {needed ? <Text style={[styles.blockNeeded, bn && styles.hintBn]}>{t("admin.content.blocks.required")}</Text> : null}
        <View style={[styles.switchTrack, on && styles.switchTrackOn, locked && styles.switchLocked]}>
          <View style={[styles.switchThumb, on && styles.switchThumbOn]} />
        </View>
      </Pressable>
      {on ? <View style={styles.blockBody}>{children}</View> : null}
    </View>
  );
}

function CoverBlock({ form, onChange, readOnly, cover, coverLocked, onPickCover, onRemoveCover }: StudioEditorProps) {
  const { t } = useTranslation();
  const bn = useBn();
  const set = (patch: Partial<StudioForm["cover"]>) => onChange({ ...form, cover: { ...form.cover, ...patch } });
  return (
    <>
      {cover.previewUri ? (
        <Image
          accessibilityLabel={form.cover.alt_en || undefined}
          contentFit="cover"
          source={{ uri: cover.previewUri }}
          style={styles.coverThumb}
          testID="cover-thumb"
        />
      ) : null}
      {cover.pending ? <Text style={[styles.hint, bn && styles.hintBn]}>{t("admin.content.blocks.coverPending")}</Text> : null}
      {!readOnly ? (
        <View style={styles.buttonRow}>
          <StudioButton
            disabled={coverLocked}
            icon={Upload}
            label={t(cover.previewUri ? "admin.content.blocks.coverReplace" : "admin.content.blocks.coverPick")}
            onPress={onPickCover}
            testID="cover-pick"
          />
          {cover.previewUri && !requiredBlocks(form.template_type).includes("cover") ? (
            <StudioButton disabled={coverLocked} icon={Trash2} label={t("admin.content.blocks.coverRemove")} onPress={onRemoveCover} testID="cover-remove" tone="quiet" />
          ) : null}
        </View>
      ) : null}
      {cover.problem ? (
        <Text accessibilityLiveRegion="polite" style={[styles.error, bn && styles.hintBn]} testID="cover-problem">
          {t(cover.problem === "size" ? "admin.content.blocks.coverTooBig" : "admin.content.blocks.coverWrongType")}
        </Text>
      ) : (
        <Text style={[styles.hint, bn && styles.hintBn]}>{t("admin.content.blocks.coverRules")}</Text>
      )}
      <Field
        hint={t("admin.content.blocks.altHint")}
        label={t("admin.content.blocks.altEn")}
        max={LIMITS.alt}
        onChangeText={(alt_en) => set({ alt_en })}
        readOnly={readOnly}
        testID="field-alt-en"
        value={form.cover.alt_en}
      />
      <Field
        label={t("admin.content.blocks.altBn")}
        max={LIMITS.alt}
        onChangeText={(alt_bn) => set({ alt_bn })}
        readOnly={readOnly}
        testID="field-alt-bn"
        value={form.cover.alt_bn}
      />
    </>
  );
}

function SeoBlock({ form, onChange, readOnly, slugLocked, problems }: StudioEditorProps) {
  const { t } = useTranslation();
  const set = (patch: Partial<StudioForm["seo"]>) => onChange({ ...form, seo: { ...form.seo, ...patch } });
  const slug = form.slug.trim();
  const problem = slugProblem(slug);
  const slugError = problems.includes("slug") || problem ? t(problem === "export" ? "admin.content.blocks.slugExport" : "admin.content.blocks.slugInvalid") : null;
  return (
    <>
      <Field
        autoCapitalize="none"
        autoCorrect={false}
        error={slugLocked ? null : slugError}
        hint={t(slugLocked ? "admin.content.blocks.slugLocked" : "admin.content.blocks.slugHint")}
        label={t("admin.content.blocks.slug")}
        max={LIMITS.slug}
        onChangeText={(text) => onChange({ ...form, slug: text.toLowerCase() })}
        placeholder={slugify(form.title_en) || undefined}
        readOnly={readOnly || slugLocked}
        testID="field-slug"
        value={form.slug}
      />
      <Field guide={SEO_GUIDE.title} hint={t("admin.content.blocks.metaTitleHint")} label={t("admin.content.blocks.metaTitleEn")} max={120} onChangeText={(meta_title_en) => set({ meta_title_en })} readOnly={readOnly} value={form.seo.meta_title_en} />
      <Field guide={SEO_GUIDE.title} label={t("admin.content.blocks.metaTitleBn")} max={120} onChangeText={(meta_title_bn) => set({ meta_title_bn })} readOnly={readOnly} value={form.seo.meta_title_bn} />
      <Field guide={SEO_GUIDE.description} hint={t("admin.content.blocks.metaDescHint")} label={t("admin.content.blocks.metaDescEn")} max={320} multiline onChangeText={(meta_desc_en) => set({ meta_desc_en })} readOnly={readOnly} value={form.seo.meta_desc_en} />
      <Field guide={SEO_GUIDE.description} label={t("admin.content.blocks.metaDescBn")} max={320} multiline onChangeText={(meta_desc_bn) => set({ meta_desc_bn })} readOnly={readOnly} value={form.seo.meta_desc_bn} />
      <Field hint={t("admin.content.blocks.keywordsHint")} label={t("admin.content.blocks.keywords")} max={600} onChangeText={(keywords) => set({ keywords })} readOnly={readOnly} value={form.seo.keywords} />
    </>
  );
}

const styles = StyleSheet.create({
  editor: { gap: 18 },
  hint: { marginTop: -8, fontFamily: fontTokens.regular, fontSize: 12.5, lineHeight: 18, color: colorTokens.textMuted },
  hintBn: { lineHeight: 22 },
  error: { fontFamily: fontTokens.medium, fontSize: 12.5, lineHeight: 18, color: colorTokens.errorText },
  langTabs: { flexDirection: "row", gap: 8, paddingTop: 6, borderTopWidth: 1, borderTopColor: colorTokens.divider, marginTop: 4 },
  sectionTitle: { marginTop: 8, fontFamily: fontTokens.headingSemiBold, fontSize: 16, lineHeight: 22, color: colorTokens.textPrimary },
  sectionTitleBn: { lineHeight: 26 },
  block: { borderRadius: radius.xl, borderWidth: 1, borderColor: colorTokens.cardBorder, backgroundColor: colorTokens.surface, overflow: "hidden" },
  blockOn: { borderColor: colorTokens.brandBorder },
  blockHead: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 16 },
  blockHeadHover: { backgroundColor: colorTokens.canvas },
  blockTitle: { flex: 1, fontFamily: fontTokens.semiBold, fontSize: 14.5, lineHeight: 20, color: colorTokens.textPrimary },
  blockTitleBn: { lineHeight: 25 },
  blockNeeded: { fontFamily: fontTokens.regular, fontSize: 12, lineHeight: 16, color: colorTokens.textMuted },
  blockBody: { gap: 16, padding: 16, paddingTop: 4 },
  switchTrack: { width: 36, height: 20, borderRadius: 10, padding: 2, backgroundColor: colorTokens.cardBorder },
  switchTrackOn: { backgroundColor: colorTokens.brand },
  switchLocked: { opacity: 0.6 },
  switchThumb: { width: 16, height: 16, borderRadius: 8, backgroundColor: colorTokens.surface },
  switchThumbOn: { transform: [{ translateX: 16 }] },
  coverThumb: { width: "100%", maxWidth: 360, aspectRatio: 16 / 9, borderRadius: radius.lg, backgroundColor: colorTokens.surfaceSunken },
  buttonRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, minHeight: layout.touchTarget },
});
