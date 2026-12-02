import React, { Component, type ReactNode } from "react";
import { View, Text, StyleSheet, Pressable, Platform } from "react-native";
import { router } from "expo-router";
import { AlertTriangle, RotateCcw, Home } from "@/components/icons";
import { reportError } from "@/lib/errorLogger";
import { colorTokens, fonts, radius, webPointer } from "@/theme";

import { useTranslation } from "@/i18n";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** `null` hides the broken part quietly (the error is still reported). */
  fallback?: ReactNode;
  /** A fallback that can try again. Wins over `fallback`. */
  renderFallback?: (reset: () => void) => ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

/** The error as one short line: enough to report from a phone, never a stack trace. */
function errorSummary(error: unknown): string {
  const text = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  return text.length > 220 ? `${text.slice(0, 217)}...` : text;
}

function DefaultErrorFallback({
  error,
  onReset,
  onGoHome,
}: {
  error?: Error;
  onReset: () => void;
  onGoHome: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <AlertTriangle color={colorTokens.errorText} size={32} />
        </View>
        <Text style={styles.title}>{t("errorBoundary.title")}</Text>
        <Text style={styles.message}>{t("errorBoundary.message")}</Text>
        {/* In the phone app nothing else records a crash, so the cause is shown for a bug report. */}
        {error && Platform.OS !== "web" ? (
          <Text selectable style={styles.detail}>
            {errorSummary(error)}
          </Text>
        ) : null}
        <View style={styles.buttonRow}>
          <Pressable
            accessibilityLabel={t("errorBoundary.tryAgain")}
            onPress={onReset}
            style={[styles.primaryButton, webPointer]}
          >
            <RotateCcw color={colorTokens.onBrand} size={16} />
            <Text style={styles.primaryButtonText}>{t("errorBoundary.tryAgain")}</Text>
          </Pressable>
          <Pressable
            accessibilityLabel={t("errorBoundary.goHome")}
            onPress={onGoHome}
            style={[styles.secondaryButton, webPointer]}
          >
            <Home color={colorTokens.textPrimary} size={16} />
            <Text style={styles.secondaryButtonText}>{t("errorBoundary.goHome")}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Report full diagnostic error with component trace to server logs / telemetry
    reportError(error, {
      componentStack: errorInfo.componentStack ?? undefined,
    });
  }

  handleReset = () => {
    this.setState({ hasError: false, error: undefined });
  };

  handleGoHome = () => {
    this.setState({ hasError: false, error: undefined });
    try {
      router.replace("/");
    } catch {
      // A browser can reload the site root. On a phone `window.location` does not
      // exist, and this runs while the app is already failing, so it must not throw.
      if (Platform.OS === "web" && typeof window !== "undefined" && window.location) {
        window.location.href = "/";
      }
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.renderFallback) {
        return this.props.renderFallback(this.handleReset);
      }
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }

      return <DefaultErrorFallback error={this.state.error} onReset={this.handleReset} onGoHome={this.handleGoHome} />;
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: "100%",
    backgroundColor: colorTokens.background,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    maxWidth: 440,
    width: "100%",
    backgroundColor: colorTokens.surface,
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 2,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colorTokens.surfaceSunken,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontFamily: fonts.semiBold,
    color: colorTokens.textPrimary,
    marginBottom: 8,
    textAlign: "center",
  },
  message: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colorTokens.textSecondary,
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  detail: {
    fontSize: 11,
    lineHeight: 15,
    color: colorTokens.muted,
    textAlign: "center",
    marginTop: -12,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
    justifyContent: "center",
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colorTokens.brand,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  primaryButtonText: {
    fontSize: 14,
    fontFamily: fonts.semiBold,
    color: colorTokens.onBrand,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: colorTokens.surfaceSunken,
    borderWidth: 1,
    borderColor: colorTokens.cardBorder,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colorTokens.textPrimary,
  },
});

/**
 * Keeps a crash inside one part of a screen: the rest of the page stays, and
 * this part says it could not be shown, with a way to try again.
 */
export function SectionErrorBoundary({ children }: { children: ReactNode }) {
  return <ErrorBoundary renderFallback={(reset) => <SectionFallback onReset={reset} />}>{children}</ErrorBoundary>;
}

function SectionFallback({ onReset }: { onReset: () => void }) {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  return (
    <View role="alert" style={sectionStyles.box}>
      <AlertTriangle color={colorTokens.textSecondary} size={20} />
      <Text style={[sectionStyles.text, bn && { lineHeight: 22 }]}>{t("errorBoundary.sectionMessage")}</Text>
      <Pressable
        accessibilityLabel={t("errorBoundary.tryAgain")}
        accessibilityRole="button"
        onPress={onReset}
        style={({ pressed }) => [sectionStyles.button, pressed && { opacity: 0.7 }, webPointer]}
      >
        <RotateCcw color={colorTokens.textPrimary} size={15} />
        <Text style={sectionStyles.buttonText}>{t("errorBoundary.tryAgain")}</Text>
      </Pressable>
    </View>
  );
}

const sectionStyles = StyleSheet.create({
  box: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 28,
    paddingHorizontal: 16,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surfaceSunken,
  },
  text: {
    maxWidth: 420,
    textAlign: "center",
    color: colorTokens.textSecondary,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 20,
  },
  button: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colorTokens.border,
    backgroundColor: colorTokens.surface,
  },
  buttonText: { color: colorTokens.textPrimary, fontFamily: fonts.semiBold, fontSize: 14, lineHeight: 20 },
});
