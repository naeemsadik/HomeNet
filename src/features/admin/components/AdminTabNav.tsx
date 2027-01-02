import { Pressable, StyleSheet, Text, View } from "react-native";
import { Bell, Building2, FileText, GraduationCap, MapPinned, Settings, ShieldCheck, Users } from "@/components/icons";
import { MESS_ENABLED } from "@/lib/features";
import { colorTokens, fontTokens } from "@/theme";
import type { UserRole } from "../types/admin";

import { hasPermission, isAdmin } from "@/lib/permissions";

import { LiveText } from "@/components/LiveText";
import { useTranslation } from "@/i18n";

export type AdminTab = "properties" | "content" | "notifications" | "users" | "roles" | "areas" | "universities" | "settings";

interface AdminTabNavProps {
  active: AdminTab;
  onChange: (tab: AdminTab) => void;
  userRoles: UserRole[];
  /** Counts shown beside a tab's label, e.g. unread notifications. */
  badges?: Partial<Record<AdminTab, number>>;
}

/** Each tab is its own page, so the address bar, the back button and a shared link all name it. */
export const ADMIN_TAB_PATH: Record<AdminTab, string> = {
  properties: "/admin/properties",
  content: "/admin/content",
  notifications: "/admin/notifications",
  users: "/admin/users",
  roles: "/admin/roles",
  areas: "/admin/areas",
  universities: "/admin/universities",
  settings: "/admin/settings",
};

/** Every staff permission except content editing. */
const STAFF_TOOL_PERMISSIONS = ["moderate_listing", "review_verification", "manage_users", "view_roles", "manage_roles", "manage_areas"];

const TABS: {
  key: AdminTab;
  label: string;
  icon: typeof Building2;
  permissions?: string[];
}[] = [
  // Not manage_properties: the buyer_seller role every account gets holds it,
  // so a content editor would land on the listing queue.
  { key: "properties", label: "Properties", icon: Building2, permissions: ["moderate_listing", "review_verification"] },
  { key: "content", label: "Content", icon: FileText, permissions: ["manage_content"] },
  // The API sends admin notifications to holders of moderate_listing. Not
  // manage_properties: every buyer_seller account has that one.
  { key: "notifications", label: "Notifications", icon: Bell, permissions: ["moderate_listing"] },
  { key: "users", label: "Users", icon: Users, permissions: ["manage_users"] },
  { key: "roles", label: "Roles", icon: ShieldCheck, permissions: ["view_roles", "manage_roles"] },
  { key: "areas", label: "Areas", icon: MapPinned, permissions: ["manage_areas"] },
  // The campus catalogue behind Mess & Seat Share, shown with the module.
  ...(MESS_ENABLED ? [{ key: "universities" as const, label: "Universities", icon: GraduationCap, permissions: ["manage_areas"] }] : []),
  // Staff settings, not a content editor's business.
  { key: "settings", label: "Settings", icon: Settings, permissions: STAFF_TOOL_PERMISSIONS },
];

/** The tabs this user may open: all of them for an admin, otherwise those their permissions allow. */
export function visibleAdminTabs(userRoles: UserRole[]) {
  return TABS.filter((tab) => {
    if (!tab.permissions) return true;
    return isAdmin(userRoles) || tab.permissions.some((permission) => hasPermission(userRoles, permission));
  });
}

export function AdminTabNav({ active, onChange, userRoles, badges }: AdminTabNavProps) {
  const { t } = useTranslation();
  const visibleTabs = visibleAdminTabs(userRoles);

  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {visibleTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = active === tab.key;
        const count = badges?.[tab.key] ?? 0;
        const label = t(`admin.tabs.${tab.key}` as any) || tab.label;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            style={[styles.tab, isActive && styles.tabActive]}
            accessibilityLabel={
              count > 0
                ? t("admin.tabs.tabAriaWithCount", { name: label, count })
                : t("admin.tabs.tabAria", { name: label })
            }
            accessibilityRole="tab"
            aria-selected={isActive}
          >
            <Icon color={isActive ? colorTokens.onBrand : colorTokens.textSecondary} size={16} />
            <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
              {label}
            </Text>
            {count > 0 ? (
              <View style={[styles.count, isActive && styles.countActive]}>
                <LiveText style={[styles.countText, isActive && styles.countTextActive]}>
                  {count > 99 ? "99+" : count}
                </LiveText>
              </View>
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  count: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colorTokens.errorText,
  },
  countActive: { backgroundColor: colorTokens.surface },
  countText: {
    color: colorTokens.onDanger,
    fontFamily: fontTokens.bold,
    fontSize: 10.5,
  },
  countTextActive: { color: colorTokens.errorText },
  container: {
    flexDirection: "row",
    gap: 6,
    flexWrap: "wrap",
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: colorTokens.backgroundAlt,
    borderWidth: 1,
    borderColor: colorTokens.divider,
  },
  tabActive: {
    backgroundColor: colorTokens.primary,
    borderColor: colorTokens.primary,
  },
  tabText: {
    fontSize: 13,
    fontFamily: fontTokens.semiBold,
    color: colorTokens.textSecondary,
  },
  tabTextActive: {
    color: colorTokens.onBrand,
  },
});
