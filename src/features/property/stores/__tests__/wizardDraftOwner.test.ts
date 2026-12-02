import AsyncStorage from "@react-native-async-storage/async-storage";
import { usePropertyWizardStore } from "../propertyWizardStore";

// BUG-1: another account's draft comes back on a shared device. The wizard
// stamps the signed-in user as owner on mount, but the saved draft rehydrates
// asynchronously and can land afterwards, replacing ownerId and every field.
it("BUG-1: a late rehydrate does not bring back another user's draft", async () => {
  await AsyncStorage.setItem(
    "homenet_property_wizard",
    JSON.stringify({ state: { title: "Flat of user A", ownerId: "user-A", media: [] }, version: 1 }),
  );
  // The read starts at app load; the wizard mounts while it is still in flight.
  const hydrating = usePropertyWizardStore.persist.rehydrate();
  usePropertyWizardStore.getState().setOwner("user-B");
  await hydrating;
  const s = usePropertyWizardStore.getState();
  expect(s.title).not.toBe("Flat of user A");
  expect(s.ownerId).toBe("user-B");
});
