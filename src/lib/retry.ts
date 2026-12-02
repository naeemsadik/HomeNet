import { isOfflineError } from "@/services/apiClient";

/**
 * Whether a failed request is worth sending again: a dropped connection, a
 * timeout or a 5xx. Never a 4xx (it fails the same way) and never while the
 * device is offline (it cannot succeed until the connection returns).
 */
export function isTransientError(error: unknown): boolean {
  if (isOfflineError(error)) return false;
  const status = (error as { status?: number | null; response?: { status?: number } } | null)?.status
    ?? (error as { response?: { status?: number } } | null)?.response?.status
    ?? null;
  if (status == null) return true;
  return status >= 500 || status === 408;
}

/** Runs `fn`, retrying transient failures up to `retries` more times with a short backoff. */
export async function withRetry<T>(
  fn: () => Promise<T>,
  {
    retries = 2,
    baseDelayMs = 1500,
    retryIf = () => true,
  }: { retries?: number; baseDelayMs?: number; retryIf?: (error: unknown) => boolean } = {},
): Promise<T> {
  let attempt = 0;
  for (;;) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= retries || !isTransientError(error) || !retryIf(error)) throw error;
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, baseDelayMs * attempt));
    }
  }
}
