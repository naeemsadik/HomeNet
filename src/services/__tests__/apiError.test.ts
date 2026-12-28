import axios from "axios";
import { toApiError } from "@/services/apiClient";

function httpError(status: number, body: Record<string, unknown>, config?: Record<string, unknown>) {
  return new axios.AxiosError("Request failed", "ERR_BAD_REQUEST", config as never, undefined, {
    status,
    statusText: "",
    headers: {},
    config: (config ?? {}) as never,
    data: body,
  });
}

describe("toApiError", () => {
  it("shows a plain sentence for a known code on a 403", () => {
    const error = toApiError(
      httpError(403, { success: false, message: "You do not have permission to modify this user", error_code: 1203, data: null }),
    );
    expect(error.message).toBe("You can't make changes to this account.");
    expect(error.status).toBe(403);
    expect(error.errorCode).toBe(1203);
  });

  it("keeps the generic text for the guard's plain 403", () => {
    const error = toApiError(httpError(403, { success: false, message: "Forbidden resource", error_code: 1003, data: null }));
    expect(error.message).toBe("You don't have access to this.");
    expect(error.rawMessage).toBe("Forbidden resource");
  });

  it("shows each validator problem once, in plain words", () => {
    const error = toApiError(
      httpError(400, {
        success: false,
        message: "area_id must be a UUID; price must be a number",
        error_code: 1001,
        data: { errors: ["area_id must be a UUID", "price must be a number"] },
      }),
    );
    expect(error.message).toBe("Some details aren't quite right. Please check them and try again.");
    expect(error.validationErrors).toEqual(["Some details aren't quite right. Please check them and try again."]);
  });

  it("handles 429 rate-limit responses gracefully and logs warning instead of error in dev", () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      const error = toApiError(
        httpError(429, { success: false, message: "Too many requests", error_code: 1029, data: null }),
      );
      expect(error.status).toBe(429);
      expect(error.message).toBe("You're going a little fast. Please wait a moment and try again.");
      expect(warnSpy).toHaveBeenCalledWith(
        "[HomeNet Rate Limit 429]",
        expect.objectContaining({ status: 429 }),
      );
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      warnSpy.mockRestore();
      errorSpy.mockRestore();
    }
  });

  it("skips reportError for expected 401 auth probes while still returning a typed ApiError", () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      const error = toApiError(
        httpError(
          401,
          { success: false, message: "Unauthorized", error_code: 1002, data: null },
          { url: "/v1/auth/me", expectedStatuses: [401] },
        ),
      );
      expect(error.status).toBe(401);
      expect(error.errorCode).toBe(1002);
      expect(errorSpy).not.toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it("still calls reportError for unexpected 401s without expectedStatuses and for 500s on auth probes", () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    try {
      const unexpected401 = toApiError(
        httpError(401, { success: false, message: "Unauthorized", error_code: 1002, data: null }, { url: "/v1/properties" }),
      );
      expect(unexpected401.status).toBe(401);
      expect(errorSpy).toHaveBeenCalledTimes(1);

      const probe500 = toApiError(
        httpError(
          500,
          { success: false, message: "Internal Server Error", error_code: 1000, data: null },
          { url: "/v1/auth/me", expectedStatuses: [401] },
        ),
      );
      expect(probe500.status).toBe(500);
      expect(errorSpy).toHaveBeenCalledTimes(2);
    } finally {
      errorSpy.mockRestore();
    }
  });
});
