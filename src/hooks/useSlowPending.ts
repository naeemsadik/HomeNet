import { useEffect, useState } from "react";

/** How long a first load may take before the screen says it is slow. */
export const SLOW_PENDING_MS = 5000;

/**
 * True once `pending` has stayed true for `delayMs`. Resets as soon as the
 * work finishes, so a fast answer never shows the "slow" note.
 */
export function useSlowPending(pending: boolean, delayMs: number = SLOW_PENDING_MS): boolean {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!pending) {
      setSlow(false);
      return;
    }
    const timer = setTimeout(() => setSlow(true), delayMs);
    return () => clearTimeout(timer);
  }, [pending, delayMs]);
  return slow;
}
