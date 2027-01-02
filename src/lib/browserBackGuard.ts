import { useEffect, useRef } from "react";
import { Platform } from "react-native";

/**
 * usePreventRemove for the browser's own Back and Forward buttons. The router
 * answers those by resetting its whole state, which skips usePreventRemove, so
 * a page with unsaved text would be gone before anyone was asked.
 *
 * Browsers call popstate listeners in the order they were added, "capture" or
 * not. So the one listener here is added when this file loads, and app/_layout
 * imports it: that is before the router adds its own.
 */
interface Guard {
  /** The guarded page's place in the tab's history. */
  here: number | undefined;
  undoing: boolean;
  block: (go: () => void) => void;
}
let guard: Guard | null = null;

/** In browsers with the Navigation API; undefined elsewhere. */
const entryIndex = (): number | undefined =>
  (window as { navigation?: { currentEntry?: { index: number } | null } }).navigation?.currentEntry?.index;

function onPopState(event: PopStateEvent): void {
  if (!guard) return;
  if (guard.undoing) {
    guard.undoing = false;
    event.stopImmediatePropagation();
    return;
  }
  const now = entryIndex();
  // Without the Navigation API the direction is unknown: nearly always it is Back.
  const step = guard.here === undefined || now === undefined ? -1 : now - guard.here;
  if (step === 0) return;
  event.stopImmediatePropagation();
  guard.undoing = true;
  window.history.go(-step);
  guard.block(() => window.history.go(step));
}

if (Platform.OS === "web" && typeof window !== "undefined" && typeof window.addEventListener === "function") {
  window.addEventListener("popstate", onPopState);
}

/**
 * While `on`, a Back or Forward step is undone before the router hears of it,
 * and `onBlocked` gets a function that takes the step again once `on` is false.
 */
export function useBrowserBackGuard(on: boolean, onBlocked: (go: () => void) => void): void {
  const blocked = useRef(onBlocked);
  useEffect(() => {
    blocked.current = onBlocked;
  });
  useEffect(() => {
    if (!on || Platform.OS !== "web") return;
    const mine: Guard = { here: entryIndex(), undoing: false, block: (go) => blocked.current(go) };
    guard = mine;
    return () => {
      if (guard === mine) guard = null;
    };
  }, [on]);
}
