import { onlineManager } from "@tanstack/react-query";
import { installNetworkListeners, isOnlineNow, useNetworkStore } from "@/lib/network";
import { isTimeoutError, queryClient, shouldRetryQuery } from "@/lib/queryClient";
import { isTransientError, withRetry } from "@/lib/retry";
import { ApiError, isOfflineError, offlineError, UPLOAD_TIMEOUT_MS } from "@/services/apiClient";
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

  it("refuses a request at once with the no-internet message", async () => {
    useNetworkStore.setState({ isOnline: false });
    const error = await apiClient.get("/v1/anything").catch((e: unknown) => e);
    expect(isOfflineError(error)).toBe(true);
    expect((error as Error).message).toBe(en.errors.offline);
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

describe("withRetry", () => {
  it("retries transient failures and then succeeds", async () => {
    const fn = jest.fn().mockRejectedValueOnce(new ApiError("Network Error")).mockResolvedValueOnce("ok");
    await expect(withRetry(fn, { baseDelayMs: 0 })).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it("gives up after the retry budget", async () => {
    const fn = jest.fn().mockRejectedValue(new ApiError("x", 502));
    await expect(withRetry(fn, { retries: 2, baseDelayMs: 0 })).rejects.toBeInstanceOf(ApiError);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("never retries a 4xx or an offline refusal", async () => {
    expect(isTransientError(new ApiError("x", 422))).toBe(false);
    expect(isTransientError(offlineError())).toBe(false);
    const fn = jest.fn().mockRejectedValue(offlineError());
    await expect(withRetry(fn, { baseDelayMs: 0 })).rejects.toBeDefined();
    expect(fn).toHaveBeenCalledTimes(1);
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
});
