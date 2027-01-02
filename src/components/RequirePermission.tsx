import { Fragment, useState, type ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useTranslation } from "@/i18n";
import { hasPermission } from "@/lib/permissions";
import { NotFoundScreen } from "@/screens/NotFoundScreen";
import { useAuthModalStore } from "@/stores/useAuthModalStore";
import { useAuthStore } from "@/stores/authStore";
import { colorTokens, fontTokens, layout, radius, webPointer } from "@/theme";
import { AppChrome } from "./AppChrome";

/**
 * Route gate for staff-only pages the public shouldn't know exist.
 *
 * Anyone without `permission`, signed-out visitors included, gets the same
 * not-found page as a mistyped URL, and `children` never mount, so the page's
 * own API calls never fire. Use RequireAuth instead when a page should invite
 * the visitor to sign in.
 *
 * Pass the permission the API checks for the page's data, so the page never
 * renders for someone whose requests would be refused.
 *
 * `keepOnSessionEnd` is for pages where people write. When the session ends
 * under someone who was already in, the page stays mounted but hidden, behind
 * a note asking them to sign in, and comes back as they left it. Another
 * account starts afresh.
 */
export function RequirePermission({
  permission,
  children,
  keepOnSessionEnd = false,
}: {
  permission: string;
  children: ReactNode;
  keepOnSessionEnd?: boolean;
}) {
  const hydrated = useAuthStore((s) => s.hydrated);
  const allowed = useAuthStore(
    (s) => s.user !== null && hasPermission(s.userRoles, permission),
  );

  const userId = useAuthStore((s) => s.user?.id ?? null);
  const rolesKnown = useAuthStore((s) => s.userRoles.length > 0);
  const [openedBy, setOpenedBy] = useState<string | null>(null);
  if (keepOnSessionEnd && allowed && openedBy !== userId) setOpenedBy(userId);
  // Signing back in sets the user first and the roles a moment later: still waiting then.
  const waiting = openedBy !== null && !allowed && (userId === null || (userId === openedBy && !rolesKnown));

  // The session restore loads roles before setting `hydrated`. Deciding
  // earlier would flash the 404 at a signed-in admin on every refresh.
  if (!hydrated) {
    return (
      <AppChrome active="home">
        <View style={styles.center}>
          <ActivityIndicator color={colorTokens.brand} size="large" />
        </View>
      </AppChrome>
    );
  }

  if (keepOnSessionEnd && (allowed || waiting)) {
    return (
      <>
        {waiting ? <SessionEnded /> : null}
        <View style={waiting ? styles.hidden : styles.page}>
          <Fragment key={allowed ? userId : openedBy}>{children}</Fragment>
        </View>
      </>
    );
  }

  if (!allowed) return <NotFoundScreen />;

  return <>{children}</>;
}

function SessionEnded() {
  const { t, language } = useTranslation();
  const bn = language === "bn";
  return (
    <AppChrome active="home">
      <View accessibilityRole="alert" style={styles.ended} testID="session-ended">
        <Text style={[styles.endedTitle, bn && styles.endedTitleBn]}>{t("admin.content.studio.sessionEndedTitle")}</Text>
        <Text style={[styles.endedCopy, bn && styles.endedCopyBn]}>{t("admin.content.studio.sessionEndedCopy")}</Text>
        <Pressable
          accessibilityRole="button"
          // With a callback, signing in stays on this page instead of going to the dashboard.
          onPress={() => useAuthModalStore.getState().open(() => {})}
          style={({ pressed }) => [styles.endedButton, pressed && styles.pressed, webPointer]}
          testID="session-sign-in"
        >
          <Text style={[styles.endedButtonText, bn && styles.endedCopyBn]}>{t("admin.content.studio.sessionEndedSignIn")}</Text>
        </Pressable>
      </View>
    </AppChrome>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  hidden: { display: "none" },
  ended: { flex: 1, minHeight: 420, alignItems: "center", justifyContent: "center", gap: 12, paddingHorizontal: 24 },
  endedTitle: { fontFamily: fontTokens.headingBold, fontSize: 20, lineHeight: 27, color: colorTokens.textPrimary, textAlign: "center" },
  endedTitleBn: { lineHeight: 32 },
  endedCopy: { maxWidth: 420, fontFamily: fontTokens.regular, fontSize: 15, lineHeight: 22, color: colorTokens.textSecondary, textAlign: "center" },
  endedCopyBn: { lineHeight: 26 },
  endedButton: {
    minHeight: layout.touchTarget,
    justifyContent: "center",
    marginTop: 4,
    paddingHorizontal: 24,
    borderRadius: radius.lg,
    backgroundColor: colorTokens.brand,
  },
  endedButtonText: { fontFamily: fontTokens.semiBold, fontSize: 15, lineHeight: 22, color: colorTokens.onBrand },
  pressed: { opacity: 0.8 },
  center: {
    flex: 1,
    minHeight: 420,
    alignItems: "center",
    justifyContent: "center",
  },
});
