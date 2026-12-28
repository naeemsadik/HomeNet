import { ApiError } from "@/services/apiClient";
import * as authApi from "@/services/authApi";
import * as tokenStorage from "@/services/tokenStorage";
import { useAuthStore } from "@/stores/authStore";

jest.mock("@/services/authApi", () => ({
  changePassword: jest.fn(),
  getCurrentUser: jest.fn(),
  loginUser: jest.fn(),
  loginWithGoogle: jest.fn(),
  logoutUser: jest.fn().mockResolvedValue(undefined),
  registerUser: jest.fn(),
}));
jest.mock("@/services/roleApi", () => ({ getUserRoles: jest.fn() }));
jest.mock("@/services/tokenStorage", () => ({
  clearTokens: jest.fn().mockResolvedValue(undefined),
  getAccessToken: jest.fn(),
  getRefreshToken: jest.fn().mockResolvedValue("refresh"),
  saveTokens: jest.fn(),
}));
jest.mock("@/stores/savedStore", () => ({
  useSavedStore: { getState: () => ({ syncGuestSaves: jest.fn(), clearSaved: jest.fn() }) },
}));

describe("useAuthStore.hydrate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.setState({
      user: { id: "u1", name: "Stale User", email: "stale@example.com", roles: [] } as never,
      hydrated: false,
      loading: true,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("clears stale auth state on 401 without retrying or triggering console.error", async () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    (tokenStorage.getAccessToken as jest.Mock).mockResolvedValue("stale-token");
    (authApi.getCurrentUser as jest.Mock).mockRejectedValue(new ApiError("Session expired", 401));

    try {
      await useAuthStore.getState().hydrate();

      expect(authApi.getCurrentUser).toHaveBeenCalledTimes(1);
      expect(authApi.getCurrentUser).toHaveBeenCalledWith({ expectedStatuses: [401] });
      expect(tokenStorage.clearTokens).toHaveBeenCalledTimes(1);
      expect(useAuthStore.getState()).toMatchObject({
        user: null,
        hydrated: true,
        loading: false,
      });
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it("keeps the session on a 403, which comes from a proxy and not from the API", async () => {
    jest.useFakeTimers();
    (tokenStorage.getAccessToken as jest.Mock).mockResolvedValue("valid-token");
    (authApi.getCurrentUser as jest.Mock).mockRejectedValue(new ApiError("Forbidden", 403));

    const hydratePromise = useAuthStore.getState().hydrate();
    await jest.advanceTimersByTimeAsync(4_000);
    await hydratePromise;

    expect(tokenStorage.clearTokens).not.toHaveBeenCalled();
    expect(useAuthStore.getState()).toMatchObject({ hydrated: true, loading: false });
  });

  it("retries transient 500 responses with backoff during hydrate", async () => {
    jest.useFakeTimers();
    (tokenStorage.getAccessToken as jest.Mock).mockResolvedValue("valid-token");
    (authApi.getCurrentUser as jest.Mock)
      .mockRejectedValueOnce(new ApiError("Server error", 500))
      .mockRejectedValueOnce(new ApiError("Server error", 500))
      .mockResolvedValueOnce({
        id: "u1",
        name: "Recovered User",
        email: "user@example.com",
        roles: ["buyer"],
      });

    const hydratePromise = useAuthStore.getState().hydrate();

    await jest.advanceTimersByTimeAsync(1_000);
    await jest.advanceTimersByTimeAsync(3_000);
    await hydratePromise;

    expect(authApi.getCurrentUser).toHaveBeenCalledTimes(3);
    expect(tokenStorage.clearTokens).not.toHaveBeenCalled();
    expect(useAuthStore.getState()).toMatchObject({
      hydrated: true,
      loading: false,
    });
    expect(useAuthStore.getState().user).toMatchObject({ id: "u1" });
  });
});
