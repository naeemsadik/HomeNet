import { usePropertyWizardStore } from "@/features/property/stores/propertyWizardStore";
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

beforeEach(() => {
  usePropertyWizardStore.setState({ title: "A flat in Dhanmondi", ownerId: "u1" });
});

describe("the saved listing draft and the session", () => {
  it("survives an expired session, so the seller signs back in and carries on", () => {
    useAuthStore.getState().resetSession();
    expect(usePropertyWizardStore.getState().title).toBe("A flat in Dhanmondi");
  });

  it("is forgotten on an explicit sign-out, so it does not stay on a shared device", async () => {
    await useAuthStore.getState().logout();
    expect(usePropertyWizardStore.getState().title).toBe("");
    expect(usePropertyWizardStore.getState().ownerId).toBeNull();
  });
});
