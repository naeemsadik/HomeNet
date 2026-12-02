import React, { act } from "react";
import renderer from "react-test-renderer";
import { checkPickedMedia, isTooLargeAfterPrep, MAX_IMAGE_EDGE, outputFormat, prepareImageForUpload, resizeTarget } from "@/lib/imagePrep";
import { findTimedOutCreate } from "@/features/property/utils/duplicateGuard";
import {
  hasWizardContent,
  persistedWizardDraft,
  usePropertyWizardStore,
} from "@/features/property/stores/propertyWizardStore";
import { useToastStore } from "@/lib/toast";
import { notify } from "@/lib/alert";
import { callPhone } from "@/lib/phone";
import { useSlowPending } from "@/hooks/useSlowPending";
import { NetworkBanner, RECONNECTED_VISIBLE_MS } from "@/components/NetworkBanner";
import { SafeImage } from "@/components/SafeImage";
import { useNetworkStore } from "@/lib/network";
import { en } from "@/i18n";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock("@/components/icons", () => new Proxy({}, { get: () => () => null }));
jest.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }) }));
jest.mock("expo-image-manipulator", () => ({
  SaveFormat: { JPEG: "jpeg", PNG: "png", WEBP: "webp" },
  manipulateAsync: jest.fn(),
}));
jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn().mockResolvedValue(true) }));

const { manipulateAsync } = jest.requireMock("expo-image-manipulator") as { manipulateAsync: jest.Mock };
const { setStringAsync } = jest.requireMock("expo-clipboard") as { setStringAsync: jest.Mock };

describe("pre-flight media checks", () => {
  it("rejects a wrong type, or a video over its limit", () => {
    expect(checkPickedMedia({ uri: "a", mimeType: "image/gif" }, "image")).toBe("imageType");
    expect(checkPickedMedia({ uri: "a", mimeType: "image/jpeg", fileSize: 11 * 1024 * 1024 }, "image", { sizeAfterPrep: false })).toBe("imageSize");
    expect(checkPickedMedia({ uri: "a", mimeType: "video/mp4", fileSize: 101 * 1024 * 1024 }, "video")).toBe("videoSize");
  });

  it("lets a large photo through to be scaled down; only what is still too big afterwards is refused", () => {
    expect(checkPickedMedia({ uri: "a", mimeType: "image/jpeg", fileSize: 15 * 1024 * 1024 }, "image")).toBeNull();
    expect(isTooLargeAfterPrep(new Blob([new Uint8Array(11 * 1024 * 1024)]))).toBe(true);
    expect(isTooLargeAfterPrep(new Blob(["small"]))).toBe(false);
  });

  it("keeps PNG and WebP in their own format so transparency survives", () => {
    expect(outputFormat("image/png").mime).toBe("image/png");
    expect(outputFormat("image/webp").mime).toBe("image/webp");
    expect(outputFormat("image/jpeg").mime).toBe("image/jpeg");
    expect(outputFormat(undefined).mime).toBe("image/jpeg");
  });

  it("lets a file through when the picker does not say its size or type", () => {
    expect(checkPickedMedia({ uri: "a" }, "image")).toBeNull();
    expect(checkPickedMedia({ uri: "a", mimeType: "image/png", fileSize: null }, "image")).toBeNull();
  });

  it("scales the longest side down to the cap and leaves small photos alone", () => {
    expect(resizeTarget(4000, 3000)).toEqual({ width: MAX_IMAGE_EDGE });
    expect(resizeTarget(3000, 4000)).toEqual({ height: MAX_IMAGE_EDGE });
    expect(resizeTarget(1200, 900)).toBeNull();
  });

  it("falls back to the original photo when resizing fails", async () => {
    manipulateAsync.mockRejectedValueOnce(new Error("decode failed"));
    const original = new File(["x"], "flat.jpg", { type: "image/jpeg" });
    await expect(prepareImageForUpload({ uri: "blob:a", file: original })).resolves.toBe(original);
  });
});

describe("timed-out create recovery", () => {
  const now = Date.parse("2026-12-02T10:30:00Z");
  const attempted = Date.parse("2026-12-02T10:20:00Z");

  it("finds the draft the timed-out request made", () => {
    const items = [
      { id: "old", title: "Flat in Banani", status: "draft" as const, created_at: "2026-12-01T10:00:00Z" },
      { id: "new", title: "Flat in Banani ", status: "draft" as const, created_at: "2026-12-02T10:20:30Z" },
    ];
    expect(findTimedOutCreate(items, "flat in banani", attempted, now)).toBe("new");
  });

  it("ignores listings that are older, not drafts, or titled differently", () => {
    const items = [
      { id: "a", title: "Flat in Banani", status: "pending" as const, created_at: "2026-12-02T10:21:00Z" },
      { id: "b", title: "Other", status: "draft" as const, created_at: "2026-12-02T10:21:00Z" },
    ];
    expect(findTimedOutCreate(items, "Flat in Banani", attempted, now)).toBeNull();
  });
});

describe("wizard draft persistence", () => {
  beforeEach(() => usePropertyWizardStore.getState().reset());

  it("saves typed fields and uploaded photos, never a photo still on the device", () => {
    usePropertyWizardStore.setState({
      title: "Flat in Banani",
      isSubmitting: true,
      media: [
        { id: "srv-1", url: "https://res.cloudinary.com/x.jpg", displayOrder: 0, mediaType: "image" },
        { id: "local-1", url: "blob:x", displayOrder: 1, mediaType: "image", file: new Blob(["x"]) },
      ],
    });
    const saved = persistedWizardDraft(usePropertyWizardStore.getState());
    expect(saved.title).toBe("Flat in Banani");
    expect(saved.media.map((m) => m.id)).toEqual(["srv-1"]);
    expect(saved).not.toHaveProperty("isSubmitting");
    expect(saved).not.toHaveProperty("setBasics");
  });

  it("writes the draft to the device and clears it on reset (as after submit)", async () => {
    usePropertyWizardStore.getState().setBasics({ title: "Duplex in Gulshan" });
    await new Promise((r) => setTimeout(r, 0));
    const AsyncStorage = jest.requireActual("@react-native-async-storage/async-storage/jest/async-storage-mock");
    const stored = JSON.parse((await AsyncStorage.getItem("homenet_property_wizard")) ?? "{}");
    expect(stored.state.title).toBe("Duplex in Gulshan");
    expect(usePropertyWizardStore.getState().draftUpdatedAt).not.toBeNull();

    usePropertyWizardStore.getState().reset();
    await new Promise((r) => setTimeout(r, 0));
    const cleared = JSON.parse((await AsyncStorage.getItem("homenet_property_wizard")) ?? "{}");
    expect(cleared.state.title).toBe("");
    expect(hasWizardContent(usePropertyWizardStore.getState())).toBe(false);
  });

  it("sign-out clears the draft and its owner, on the device too", async () => {
    usePropertyWizardStore.getState().setOwner("user-A");
    usePropertyWizardStore.getState().setBasics({ title: "Flat with phone and address" });
    usePropertyWizardStore.getState().clearDraft();
    await new Promise((r) => setTimeout(r, 0));
    const AsyncStorage = jest.requireActual("@react-native-async-storage/async-storage/jest/async-storage-mock");
    expect(await AsyncStorage.getItem("homenet_property_wizard")).toBeNull();
    expect(usePropertyWizardStore.getState()).toMatchObject({ title: "", ownerId: null });
  });

  it("a reset never keeps an account remembered from an earlier session", () => {
    usePropertyWizardStore.setState({ ownerId: "user-A-from-last-week" });
    usePropertyWizardStore.getState().clearDraft();
    usePropertyWizardStore.setState({ ownerId: "user-A-from-last-week" });
    usePropertyWizardStore.getState().reset();
    expect(usePropertyWizardStore.getState().ownerId).toBeNull();
  });

  it("marks and clears a failed upload on one item", () => {
    usePropertyWizardStore.setState({ media: [{ id: "l1", url: "u", displayOrder: 0, mediaType: "image", file: new Blob(["x"]) }] });
    usePropertyWizardStore.getState().setMediaFailed("l1", true);
    expect(usePropertyWizardStore.getState().media[0].failed).toBe(true);
    usePropertyWizardStore.getState().setMediaFailed("l1", false);
    expect(usePropertyWizardStore.getState().media[0].failed).toBe(false);
  });
});

describe("non-blocking feedback on the web", () => {
  beforeEach(() => useToastStore.getState().dismiss());

  it("notify() shows a toast instead of window.alert", () => {
    const alertSpy = jest.spyOn(window, "alert").mockImplementation(() => undefined);
    const onConfirm = jest.fn();
    notify("Saved", "Your listing was updated", { onConfirm });
    expect(alertSpy).not.toHaveBeenCalled();
    expect(useToastStore.getState().toast?.message).toContain("Saved");
    expect(onConfirm).toHaveBeenCalled();
    alertSpy.mockRestore();
  });

  it("a call button on a computer copies the number and says so", async () => {
    await callPhone("01711-000000");
    expect(setStringAsync).toHaveBeenCalledWith("01711-000000");
    expect(useToastStore.getState().toast?.message).toBe(
      en.contact.phoneCopied.replace("{phone}", "01711-000000"),
    );
  });
});

describe("slow-network and offline UI", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    useNetworkStore.setState({ isOnline: true, reconnectedAt: null });
  });

  it("useSlowPending turns on only after the delay and resets when done", () => {
    let slow = false;
    function Probe({ pending }: { pending: boolean }) {
      slow = useSlowPending(pending, 5000);
      return null;
    }
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<Probe pending />);
    });
    act(() => jest.advanceTimersByTime(4999));
    expect(slow).toBe(false);
    act(() => jest.advanceTimersByTime(1));
    expect(slow).toBe(true);
    act(() => tree.update(<Probe pending={false} />));
    expect(slow).toBe(false);
  });

  it("the banner shows offline, then 'back online' briefly", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<NetworkBanner />);
    });
    expect(tree.root.findAll((n) => n.props.testID === "network-banner")).toHaveLength(0);

    act(() => useNetworkStore.getState().setOnline(false));
    expect(JSON.stringify(tree.toJSON())).toContain(en.network.offline);

    act(() => useNetworkStore.getState().setOnline(true));
    expect(JSON.stringify(tree.toJSON())).toContain(en.network.backOnline);

    act(() => jest.advanceTimersByTime(RECONNECTED_VISIBLE_MS));
    expect(tree.toJSON()).toBeNull();
  });
});

describe("broken photos", () => {
  it("SafeImage swaps a failed photo for the placeholder", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<SafeImage source={{ uri: "https://res.cloudinary.com/dead.jpg" }} style={{ width: 10, height: 10 }} />);
    });
    const img = tree.root.findAll((n) => typeof n.props.onError === "function")[0];
    act(() => img.props.onError({ error: "404" }));
    expect(tree.root.findAll((n) => n.props.testID === "image-placeholder").length).toBeGreaterThan(0);
  });

  it("a photo that failed offline is tried again when the connection returns", () => {
    useNetworkStore.setState({ isOnline: true, reconnectedAt: null });
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<SafeImage source={{ uri: "https://res.cloudinary.com/flaky.jpg" }} style={{ width: 10, height: 10 }} />);
    });
    const failImage = () => act(() => tree.root.findAll((n) => typeof n.props.onError === "function")[0].props.onError({ error: "network" }));
    const placeholders = () => tree.root.findAll((n) => n.props.testID === "image-placeholder").length;
    act(() => useNetworkStore.getState().setOnline(false));
    failImage();
    expect(placeholders()).toBeGreaterThan(0);
    act(() => useNetworkStore.getState().setOnline(true));
    expect(placeholders()).toBe(0);
    useNetworkStore.setState({ isOnline: true, reconnectedAt: null });
  });

  it("an empty source goes straight to the placeholder", () => {
    let tree!: renderer.ReactTestRenderer;
    act(() => {
      tree = renderer.create(<SafeImage source={{ uri: "" }} />);
    });
    expect(tree.root.findAll((n) => n.props.testID === "image-placeholder").length).toBeGreaterThan(0);
  });
});
