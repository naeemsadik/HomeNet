import { uploadContentCover } from "@/services/contentApi";
import { onlineManager } from "@tanstack/react-query";
import { installNetworkListeners, isOnlineNow, refreshOnlineState, useNetworkStore } from "@/lib/network";
import { isTimeoutError, queryClient, shouldRetryQuery } from "@/lib/queryClient";
import { ApiError, isOfflineError, UPLOAD_TIMEOUT_MS } from "@/services/apiClient";
import apiClient from "@/services/apiClient";
import { en } from "@/i18n";
import { uploadPropertyMedia } from "@/services/propertyApi";

describe("network status", () => {
  afterEach(() => useNetworkStore.setState({ isOnline: true, reconnectedAt: null }));

  it("starts online, so the static HTML and first render never show the offline state", () => {
    expect(useNetworkStore.getState().isOnline).toBe(true);
  });

  it("follows the browser's offline and online events and drives onlineManager", () => {
    const stop = installNetworkListeners();
    const onLine = jest.spyOn(window.navigator, "onLine", "get");
    onLine.mockReturnValue(false);
    window.dispatchEvent(new Event("offline"));
    expect(isOnlineNow()).toBe(false);
    expect(onlineManager.isOnline()).toBe(false);

    onLine.mockReturnValue(true);
    window.dispatchEvent(new Event("online"));
    expect(isOnlineNow()).toBe(true);
    expect(onlineManager.isOnline()).toBe(true);
    expect(useNetworkStore.getState().reconnectedAt).not.toBeNull();
    onLine.mockRestore();
    stop();
  });
});

describe("fail-fast requests while offline", () => {
  afterEach(() => useNetworkStore.setState({ isOnline: true, reconnectedAt: null }));

  it("refuses a request at once with the no-internet message, when the device agrees", async () => {
    const onLine = jest.spyOn(window.navigator, "onLine", "get").mockReturnValue(false);
    useNetworkStore.setState({ isOnline: false });
    const error = await apiClient.get("/v1/anything").catch((e: unknown) => e);
    expect(isOfflineError(error)).toBe(true);
    expect((error as Error).message).toBe(en.errors.offline);
    onLine.mockRestore();
  });

  it("asks the device before refusing: a missed online event does not block every request until a reload", async () => {
    const onLine = jest.spyOn(window.navigator, "onLine", "get").mockReturnValue(true);
    useNetworkStore.setState({ isOnline: false }); // the flag is stale
    expect(await refreshOnlineState()).toBe(true);
    expect(isOnlineNow()).toBe(true);

    onLine.mockReturnValue(false);
    expect(await refreshOnlineState()).toBe(false);
    expect(isOnlineNow()).toBe(false);
    onLine.mockRestore();
  });

  it("sends mutations even when TanStack thinks the browser is offline, so they never sit paused", () => {
    expect(queryClient.getDefaultOptions().mutations?.networkMode).toBe("always");
  });
});

describe("read retries", () => {
  it("does not retry a timeout: the reader gets the error and a Retry button", () => {
    const timeout = new ApiError("timeout of 15000ms exceeded");
    expect(isTimeoutError(timeout)).toBe(true);
    expect(shouldRetryQuery(0, timeout)).toBe(false);
  });

  it("retries a dropped connection or 5xx once, never a 4xx", () => {
    expect(shouldRetryQuery(0, new ApiError("Network Error"))).toBe(true);
    expect(shouldRetryQuery(1, new ApiError("Network Error"))).toBe(false);
    expect(shouldRetryQuery(0, new ApiError("x", 503))).toBe(true);
    expect(shouldRetryQuery(0, new ApiError("x", 404))).toBe(false);
  });
});

describe("media upload request", () => {
  it("uses the long upload timeout instead of the 15 s default", async () => {
    const post = jest.spyOn(apiClient, "post").mockResolvedValue({ data: { success: true, data: { id: "m1" } } });
    await uploadPropertyMedia("p1", new Blob(["x"], { type: "image/jpeg" }), "image", 0);
    expect(post).toHaveBeenCalledWith(
      "/v1/properties/p1/media",
      expect.any(FormData),
      expect.objectContaining({ timeout: UPLOAD_TIMEOUT_MS }),
    );
    expect(UPLOAD_TIMEOUT_MS).toBe(90_000);
    post.mockRestore();
  });

  it("gives a guide's cover photo the same time", async () => {
    const post = jest.spyOn(apiClient, "post").mockResolvedValue({ data: { success: true, data: { id: "c1" } } });
    await uploadContentCover("c1", { file: new Blob(["x"], { type: "image/jpeg" }), name: "c.jpg" } as never);
    expect(post).toHaveBeenCalledWith(expect.any(String), expect.any(FormData), expect.objectContaining({ timeout: UPLOAD_TIMEOUT_MS }));
    post.mockRestore();
  });

  it("never resends an upload by itself: the server may already have stored it", async () => {
    const post = jest.spyOn(apiClient, "post").mockRejectedValue(new ApiError("Network Error"));
    await expect(uploadPropertyMedia("p1", new Blob(["x"]), "image", 0)).rejects.toBeDefined();
    expect(post).toHaveBeenCalledTimes(1);
    post.mockRestore();
  });
});
