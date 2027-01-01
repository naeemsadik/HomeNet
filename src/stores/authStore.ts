import { create } from "zustand";
import { usePropertyWizardStore } from "@/features/property/stores/propertyWizardStore";
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from "@/services/tokenStorage";
import {
  changePassword as changePasswordRequest,
  getCurrentUser,
  loginUser,
  loginWithGoogle,
  logoutUser,
  registerUser,
} from "@/services/authApi";
import { getRoles, getUserRoles } from "@/services/roleApi";
import { notifyUnauthorized, toApiError } from "@/services/apiClient";
import { useSavedStore } from "@/stores/savedStore";
import { withAvatarVersion } from "@/lib/avatarCache";
import type {
  AuthUser,
  ChangePasswordDto,
  LoginDto,
  RegisterDto,
  UserRole,
} from "@/types/api";

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  hydrated: boolean;
  error: string | null;
  errorCode: number | null;
  userRoles: UserRole[];
  register: (dto: RegisterDto) => Promise<boolean>;
  login: (dto: LoginDto) => Promise<boolean>;
  /** Signs in or up with the credential (ID token) Google Identity Services returns. */
  googleLogin: (idToken: string) => Promise<boolean>;
  logout: () => Promise<void>;
  fetchMe: (options?: { silentAuthProbe?: boolean }) => Promise<void>;
  fetchUserRoles: (userId: string) => Promise<void>;
  changePassword: (dto: ChangePasswordDto) => Promise<boolean>;
  clearError: () => void;
  hydrate: () => Promise<void>;
  resetSession: () => void;
}

/**
 * 401: the refresh in apiClient failed too. 404: the account is gone. Not 403: the API
 * never answers /v1/auth/me with it, so it comes from a proxy or firewall in between and
 * says nothing about the session.
 */
function isSessionGone(error: unknown) {
  const status = toApiError(error).status;
  return status === 401 || status === 404;
}

const RESTORE_RETRY_DELAYS_MS = [1_000, 3_000];

async function fetchMeWithRetry(fetchMe: () => Promise<void>) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetchMe();
    } catch (error) {
      if (isSessionGone(error) || attempt >= RESTORE_RETRY_DELAYS_MS.length) throw error;
      await new Promise((resolve) => setTimeout(resolve, RESTORE_RETRY_DELAYS_MS[attempt]));
    }
  }
}

function authError(error: unknown) {
  const normalized = toApiError(error);
  return { error: normalized.message, errorCode: normalized.errorCode };
}

/**
 * Whether it is known that nobody is signed in. False while the saved session is
 * still being restored: every full page load starts there, and treating it as
 * signed out flashed sign-in prompts at people who were signed in.
 */
export const isSignedOut = (state: { hydrated: boolean; user: AuthUser | null }) => state.hydrated && !state.user;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,
  hydrated: false,
  error: null,
  errorCode: null,
  userRoles: [],

  register: async (dto) => {
    set({ loading: true, error: null, errorCode: null });
    try {
      const response = await registerUser(dto);
      if (!response.data) throw new Error(response.message || "Registration failed");
      await saveTokens(response.data.access_token, response.data.refresh_token);
      set({ user: response.data.user, loading: false });
      await get().fetchUserRoles(response.data.user.id);
      void useSavedStore.getState().syncGuestSaves();
      return true;
    } catch (error) {
      set({ loading: false, ...authError(error) });
      return false;
    }
  },

  login: async (dto) => {
    set({ loading: true, error: null, errorCode: null });
    try {
      const response = await loginUser(dto);
      if (!response.data) throw new Error(response.message || "Login failed");
      await saveTokens(response.data.access_token, response.data.refresh_token);
      set({ user: response.data.user, loading: false });
      await get().fetchUserRoles(response.data.user.id);
      void useSavedStore.getState().syncGuestSaves();
      return true;
    } catch (error) {
      set({ loading: false, ...authError(error) });
      return false;
    }
  },

  googleLogin: async (idToken) => {
    set({ loading: true, error: null, errorCode: null });
    try {
      const response = await loginWithGoogle(idToken);
      if (!response.data) throw new Error(response.message || "Google sign-in failed");
      await saveTokens(response.data.access_token, response.data.refresh_token);
      set({ user: response.data.user, loading: false });
      await get().fetchUserRoles(response.data.user.id);
      void useSavedStore.getState().syncGuestSaves();
      return true;
    } catch (error) {
      set({ loading: false, ...authError(error) });
      return false;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      const refreshToken = await getRefreshToken();
      if (refreshToken) await logoutUser(refreshToken).catch(() => undefined);
    } finally {
      await clearTokens();
      useSavedStore.getState().clearSaved();
      // A listing draft holds a phone number, an address and a map pin: it must
      // not outlive an explicit sign-out on a shared phone or browser. An expired
      // session (resetSession on its own) keeps it: the seller signs back in and
      // carries on, and the wizard already discards a draft another account made.
      usePropertyWizardStore.getState().clearDraft();
      get().resetSession();
      await notifyUnauthorized();
    }
  },

  fetchMe: async (options) => {
    set({ loading: true, error: null, errorCode: null });
    try {
      const response = await getCurrentUser(
        options?.silentAuthProbe ? { expectedStatuses: [401] } : undefined,
      );
      if (!response.data) throw new Error(response.message || "Profile not found");
      const me = response.data;
      set({
        user: {
          id: me.id,
          full_name: me.full_name,
          email: me.email,
          avatar_url: withAvatarVersion(me.avatar_url),
          email_verified: me.email_verified,
        },
        loading: false,
      });
      await get().fetchUserRoles(me.id);
    } catch (error) {
      set({ loading: false, ...authError(error) });
      throw error;
    }
  },

  fetchUserRoles: async (userId) => {
    try {
      const response = await getUserRoles(userId);
      const roles = response.data ?? [];
      const needsPermissions = roles.some(
        (ur) => !ur.role.role_permissions || ur.role.role_permissions.length === 0,
      );
      if (needsPermissions && roles.length > 0) {
        try {
          const allRolesResponse = await getRoles();
          const roleMap = new Map(
            (allRolesResponse.data ?? []).map((role) => [role.id, role.role_permissions]),
          );
          set({
            userRoles: roles.map((ur) => ({
              ...ur,
              role: {
                ...ur.role,
                role_permissions:
                  ur.role.role_permissions && ur.role.role_permissions.length > 0
                    ? ur.role.role_permissions
                    : (roleMap.get(ur.role_id) ?? roleMap.get(ur.role.id) ?? []),
              },
            })),
          });
          return;
        } catch {
          // Fall back to raw userRoles if /v1/roles is forbidden or unavailable.
        }
      }
      set({ userRoles: roles });
    } catch {
      set({ userRoles: [] });
    }
  },

  changePassword: async (dto) => {
    set({ loading: true, error: null, errorCode: null });
    try {
      await changePasswordRequest(dto);
      await clearTokens();
      get().resetSession();
      await notifyUnauthorized();
      return true;
    } catch (error) {
      set({ loading: false, ...authError(error) });
      return false;
    }
  },

  clearError: () => set({ error: null, errorCode: null }),

  hydrate: async () => {
    if (get().hydrated) return;
    try {
      if (await getAccessToken()) {
        await fetchMeWithRetry(() => get().fetchMe({ silentAuthProbe: true }));
        void useSavedStore.getState().syncGuestSaves();
      }
    } catch (error) {
      // Only a rejected session ends it. A 429, a 5xx or a dropped connection
      // says nothing about the tokens, and clearing them signed people out
      // whenever the API was busy.
      if (isSessionGone(error)) {
        await clearTokens();
        get().resetSession();
      }
    } finally {
      set({ hydrated: true, loading: false });
    }
  },

  resetSession: () => {
    useSavedStore.getState().clearSaved();
    set({
      user: null,
      loading: false,
      error: null,
      errorCode: null,
      userRoles: [],
    });
  },
}));

// A console handle for debugging. Never in production, where it would hand
// login, logout and resetSession to any script on the page.
if (__DEV__ && typeof window !== "undefined") {
  (window as any).__authStore = useAuthStore;
}
