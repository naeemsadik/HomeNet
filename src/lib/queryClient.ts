import { QueryClient } from "@tanstack/react-query";

function statusOf(error: unknown): number | null {
  const e = error as { status?: number | null; statusCode?: number; response?: { status?: number } } | null;
  return e?.status ?? e?.statusCode ?? e?.response?.status ?? null;
}

/** A request that hit the client timeout. Retrying one on a weak signal only doubles the wait. */
export function isTimeoutError(error: unknown): boolean {
  const e = error as { rawMessage?: string; message?: string; code?: string } | null;
  const text = `${e?.rawMessage ?? ""} ${e?.message ?? ""}`;
  return e?.code === "ECONNABORTED" || /timeout of \d+ms exceeded|timed? ?out/i.test(text);
}

/**
 * Whether a failed read is worth one more try.
 *
 * - 4xx fails the same way again (and retrying a 429 adds to the limit).
 * - A timeout already cost the full wait; a second one would leave the reader
 *   on a skeleton for half a minute. They get the error and a Retry button.
 * - Anything else (a dropped connection, a 5xx) gets one quick retry.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  const status = statusOf(error);
  if (status != null && status >= 400 && status < 500) return false;
  if (isTimeoutError(error)) return false;
  return failureCount < 1;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetryQuery,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 4000),
      staleTime: 5 * 60 * 1000,
      gcTime: 30 * 60 * 1000,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
    mutations: {
      // TanStack's default ("online") parks a mutation while the browser is
      // offline, and the button that started it spins forever. "always" sends
      // it: apiClient refuses it at once with the "no internet" message, so
      // the screen can reset and say so.
      networkMode: "always",
    },
  },
});
