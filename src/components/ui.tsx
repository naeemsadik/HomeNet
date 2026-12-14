import type { WebPressState } from "@/lib/pressState";
import { Link, router, type Href } from "expo-router";
import { ArrowRight, Check, ChevronDown, type LucideIcon } from "@/components/icons";
import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
  View,
} from "react-native";
import { colors, colorTokens, fonts, radius, webPointer, brandButtonState } from "@/theme";
import { OverlayModal } from "@/components/OverlayModal";
import { useResponsive } from "@/hooks/useResponsive";
import { ModalSafeView } from "@/components/ModalSafeView";

export function AppLink({
  href,
  children,
  style,
  hoverStyle,
  accessibilityLabel,
  onPress,
}: {
  href: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Added while a mouse is over the link. */
  hoverStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  onPress?: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const hover = hoverStyle
    ? { onHoverIn: () => setHovered(true), onHoverOut: () => setHovered(false) }
    : null;
  const shown = hovered ? [style, hoverStyle] : style;

  const open = () => {
    onPress?.();
    if (href.startsWith("mailto:") || href.startsWith("tel:") || href.startsWith("http")) {
      // No app for it (a tablet without a dialer, say): nothing to open, nothing to crash.
      void Linking.openURL(href).catch(() => undefined);
      return;
    }
    router.push(href as Href);
  };

  const pressable = (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="link"
      onPress={open}
      {...hover}
      style={({ pressed }) => [webPointer, shown, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );

  // On the web a page link must be a real <a href>. A <div role="link"> that
  // calls router.push on click is invisible to Google: it follows only anchors,
  // so none of the site's internal links led it anywhere and every page it knew
  // of came from the sitemap alone. The router's Link renders the anchor and
  // still navigates in place (and opens a new tab on ctrl/cmd-click). Outside
  // pages get an anchor too, so a cited source is visible to a crawler.
  const outside = /^https?:\/\//.test(href);
  if (Platform.OS === "web" && (outside || href.startsWith("/"))) {
    return (
      // The style goes on Link, flattened: with asChild, Link hands the anchor its
      // own style and the child's is lost. Given to the child, every link on the
      // site rendered unstyled (the logo stacked in a column).
      // onPress goes on the child, never on Link. Link spreads its own props over
      // its navigation handler, so even onPress={undefined} replaced it, and the
      // click fell through to the anchor as a full page load.
      <Link
        asChild
        href={href as Href}
        style={StyleSheet.flatten([webPointer, shown]) as TextStyle}
      >
        <Pressable
          accessibilityLabel={accessibilityLabel}
          accessibilityRole="link"
          onPress={onPress}
          {...hover}
          // On the child: with asChild, Link's own target and rel do not reach the anchor.
          {...(outside ? { hrefAttrs: { target: "_blank", rel: "noopener noreferrer" } } : null)}
        >
          {children}
        </Pressable>
      </Link>
    );
  }

  return pressable;
}

export type ButtonVariant = "primary" | "secondary" | "ghost" | "destructive";

/**
 * The four button roles. There is no fifth.
 *
 * primary    : the one action this view exists for
 * secondary  : a real alternative, equal weight, lower emphasis
 * ghost      : tertiary / inline, no container until hovered
 * destructive: deletes or cannot be undone
 *
 * Foreground colours are brand-TEXT (#0F6D55), never brand-fill (#04cf92),
 * which measures 2.03:1 on white. Text on the brand fill is ink (`onBrand`,
 * 8.8:1): white on #04cf92 is 2.03:1 and fails WCAG AA.
 */
const VARIANT_FG: Record<ButtonVariant, string> = {
  primary: colorTokens.onBrand,
  secondary: colorTokens.ink,
  ghost: colorTokens.brandText,
  destructive: colorTokens.onDanger,
};

export function AppButton({
  label,
  onPress,
  icon: Icon,
  trailingIcon: TrailingIcon,
  variant = "primary",
  disabled,
  loading = false,
  style,
  accessibilityLabel,
}: {
  label: string;
  onPress?: () => void;
  icon?: LucideIcon;
  trailingIcon?: LucideIcon;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  /** A fuller name for a screen reader, e.g. which listing a repeated button acts on. */
  accessibilityLabel?: string;
}) {
  const isInert = disabled || loading;
  const fg = isInert ? colorTokens.subtle : VARIANT_FG[variant];

  return (
    <Pressable
      accessibilityRole="button"
      // While loading only a spinner shows, so the name has to come from here.
      accessibilityLabel={accessibilityLabel ?? label}
      aria-disabled={isInert} aria-busy={loading}
      disabled={isInert}
      onPress={onPress}
      style={({ pressed, hovered }: WebPressState) => [
        styles.button,
        variant === "primary" && styles.buttonPrimary,
        variant === "secondary" && styles.buttonSecondary,
        variant === "ghost" && styles.buttonGhost,
        variant === "destructive" && styles.buttonDestructive,
        hovered && !isInert && variant === "primary" && styles.buttonPrimaryHovered,
        hovered && !isInert && variant === "secondary" && styles.buttonSecondaryHovered,
        hovered && !isInert && variant === "ghost" && styles.buttonGhostHovered,
        hovered && !isInert && variant === "destructive" && styles.buttonDestructiveHovered,
        isInert && styles.buttonDisabled,
        style,
        webPointer,
        pressed && !isInert && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <>
          {Icon ? <Icon size={15} color={fg} /> : null}
          <Text style={[styles.buttonLabel, { color: fg }]}>{label}</Text>
          {TrailingIcon ? <TrailingIcon size={15} color={fg} /> : null}
        </>
      )}
    </Pressable>
  );
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
  step,
  style,
  iconWrapStyle,
  iconSize = 22,
  titleStyle,
  descriptionStyle,
  stepStyle,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  step?: string;
  style?: StyleProp<ViewStyle>;
  iconWrapStyle?: StyleProp<ViewStyle>;
  iconSize?: number;
  titleStyle?: StyleProp<TextStyle>;
  descriptionStyle?: StyleProp<TextStyle>;
  stepStyle?: StyleProp<TextStyle>;
}) {
  return (
    <View style={[styles.featureCard, style]}>
      {step ? <Text style={[styles.featureCardStep, stepStyle]}>{step}</Text> : null}
      <View style={[styles.featureCardIconWrap, iconWrapStyle]}>
        <Icon color={colors.green} size={iconSize} />
      </View>
      <Text style={[styles.featureCardTitle, titleStyle]}>{title}</Text>
      <Text style={[styles.featureCardDescription, descriptionStyle]}>{description}</Text>
    </View>
  );
}

export function SectionHeader({
  title,
  action = "View all",
  href,
  onAction,
  right,
}: {
  title: string;
  action?: string;
  href?: string;
  onAction?: () => void;
  right?: ReactNode;
}) {
  const { isPhone } = useResponsive();
  const actionContent = (
    <View style={styles.textLinkInner}>
      <Text style={[styles.textLinkText, isPhone && styles.textLinkTextPhone]}>{action}</Text>
      <ArrowRight color={colors.green} size={isPhone ? 13 : 15} />
    </View>
  );

  return (
    <View style={[styles.sectionHeading, isPhone && styles.sectionHeadingPhone]}>
      <View style={styles.sectionHeadingCopy}>
        <Text style={[styles.sectionTitle, isPhone && styles.sectionTitlePhone]}>{title}</Text>
      </View>
      {right ??
        (href ? (
          <AppLink href={href} style={[styles.textLink, isPhone && styles.textLinkPhone]}>
            {actionContent}
          </AppLink>
        ) : (
          <Pressable onPress={onAction} style={[styles.textLink, isPhone && styles.textLinkPhone, webPointer]}>
            {actionContent}
          </Pressable>
        ))}
    </View>
  );
}

export function Field({
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  style,
  ...rest
}: {
  value?: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  style?: StyleProp<TextStyle>;
} & Omit<TextInputProps, "style">) {
  return (
    <TextInput
      keyboardType={keyboardType}
      multiline={multiline}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#899790"
      style={[styles.field, multiline && styles.multiline, style]}
      value={value}
      {...rest}
    />
  );
}

export function SelectField({
  value,
  options,
  onChange,
  style,
  formatOption,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  style?: StyleProp<ViewStyle>;
  /** How a stored value is shown, when it is not fit to read as it is. */
  formatOption?: (option: string) => string;
}) {
  const [open, setOpen] = useState(false);
  const show = (option: string) => (formatOption ? formatOption(option) : option);

  return (
    <View style={[styles.selectWrap, style]}>
      <Pressable accessibilityLabel={`Select ${value}`} onPress={() => setOpen(true)} style={[styles.selectButton, webPointer]}>
        <Text numberOfLines={1} style={styles.selectValue}>{show(value)}</Text>
        <ChevronDown color={colors.green} size={14} />
      </Pressable>
      <OverlayModal animationType="fade" onRequestClose={() => setOpen(false)} visible={open}>
        <ModalSafeView style={styles.selectModalLayer}>
          <Pressable accessibilityLabel="Close options" onPress={() => setOpen(false)} style={styles.selectModalOverlay} />
          <View style={styles.selectMenu}>
            {options.map((option) => {
              const selected = value === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => {
                    onChange(option);
                    setOpen(false);
                  }}
                  style={[styles.selectOption, selected && styles.selectOptionActive, webPointer]}
                >
                  <Text style={[styles.selectOptionText, selected && styles.selectOptionTextActive]}>{show(option)}</Text>
                  {selected ? <Check color={colors.green} size={15} /> : null}
                </Pressable>
              );
            })}
          </View>
        </ModalSafeView>
      </OverlayModal>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.78 },
  featureCard: {
    position: "relative",
    flex: 1,
    padding: 20,
    borderRadius: radius.lg,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line,
  },
  featureCardStep: {
    position: "absolute",
    top: 13,
    right: 16,
    color: colors.line,
    fontFamily: fonts.extraBold,
    fontSize: 20,
  },
  featureCardIconWrap: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
    backgroundColor: colors.greenLight,
  },
  featureCardTitle: {
    marginTop: 16,
    marginBottom: 8,
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 16,
  },
  featureCardDescription: {
    color: colors.muted,
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  // One radius for every button: radius.sm (10). Pills are for chips and badges.
  button: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: radius.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "transparent",
  },
  buttonPrimary: { backgroundColor: colorTokens.brand },
  buttonPrimaryHovered: brandButtonState.hovered,
  buttonSecondary: {
    backgroundColor: colorTokens.surface,
    borderColor: colorTokens.divider,
  },
  buttonSecondaryHovered: { backgroundColor: colorTokens.surfaceSunken },
  buttonGhost: { backgroundColor: "transparent", paddingHorizontal: 12 },
  buttonGhostHovered: { backgroundColor: colorTokens.brandSurface },
  buttonDestructive: { backgroundColor: colorTokens.errorText },
  buttonDestructiveHovered: { backgroundColor: colorTokens.errorDark },
  buttonDisabled: {
    backgroundColor: colorTokens.surfaceSunken,
    borderColor: "transparent",
  },
  buttonLabel: { fontFamily: fonts.bold, fontSize: 14 },
  sectionHeading: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
    marginBottom: 16,
  },
  sectionHeadingPhone: {
    gap: 12,
    marginBottom: 14,
  },
  sectionHeadingCopy: { flexShrink: 1 },
  sectionTitle: {
    color: colors.ink,
    fontFamily: fonts.extraBold,
    fontSize: 24,
    letterSpacing: -0.4,
  },
  sectionTitlePhone: {
    fontSize: 19,
    lineHeight: 24,
    letterSpacing: -0.6,
  },
  textLink: { paddingVertical: 5 },
  textLinkPhone: { paddingVertical: 3 },
  textLinkInner: { flexDirection: "row", alignItems: "center", gap: 6 },
  textLinkText: { color: colors.greenOnLight, fontFamily: fonts.extraBold, fontSize: 13 },
  textLinkTextPhone: { fontSize: 12 },
  field: {
    minHeight: 46,
    color: colors.ink,
    fontFamily: fonts.regular,
    fontSize: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  multiline: { minHeight: 88, textAlignVertical: "top" },
  selectWrap: { minHeight: 46, justifyContent: "center", overflow: "hidden" },
  selectButton: { minWidth: 0, flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 6, paddingHorizontal: 12 },
  selectValue: { minWidth: 0, flex: 1, color: colors.ink, fontFamily: fonts.semiBold, fontSize: 14 },
  selectModalLayer: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  selectModalOverlay: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, backgroundColor: "rgba(6,28,20,0.28)" },
  selectMenu: { width: "100%", maxWidth: 320, overflow: "hidden", padding: 6, borderRadius: radius.md, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  selectOption: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, paddingHorizontal: 14, borderRadius: 9 },
  selectOptionActive: { backgroundColor: colors.greenLight },
  selectOptionText: { color: colors.ink, fontFamily: fonts.semiBold, fontSize: 14 },
  selectOptionTextActive: { color: colors.greenDark, fontFamily: fonts.extraBold },
});
