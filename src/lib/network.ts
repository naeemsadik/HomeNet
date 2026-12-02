import { Platform } from "react-native";
import { onlineManager } from "@tanstack/react-query";
import { create } from "zustand";

/**
 * Whether the device has a network connection, for the whole app.
 *
 * One source: NetInfo on the phone, the browser's online/offline events on the
 * web. TanStack Query's onlineManager follows it, so paused queries resume the
 * moment the connection returns.
 *
 * The first snapshot is always "online". Nothing is read during the static
 * export or the first render, so the server HTML and the hydrated tree agree;
 * the listeners start after mount (see installNetworkListeners).
 *
 * "Online" means a network interface is up, not that HomeNet answers: a weak
 * signal still reports online. Timeouts cover that case.
 */
interface NetworkState {
  isOnline: boolean;
  /** Set when the connection came back, so the banner can say so briefly. */
  reconnectedAt: number | null;
  setOnline: (online: boolean) => void;
}

export const useNetworkStore = create<NetworkState>((set, get) => ({
  isOnline: true,
  reconnectedAt: null,
  setOnline: (online) => {
    const wasOnline = get().isOnline;
    if (wasOnline === online) return;
    set({ isOnline: online, reconnectedAt: online ? Date.now() : null });
  },
}));

export const isOnlineNow = () => useNetworkStore.getState().isOnline;

/**
 * Asks the device, not the cached flag. A request that finds the flag "offline"
 * calls this before it is refused: if an online event was missed, the flag would
 * otherwise stay false and refuse everything until a reload. Updates the store
 * when the device says it is online.
 */
export async function refreshOnlineState(): Promise<boolean> {
  let online = useNetworkStore.getState().isOnline;
  try {
    if (Platform.OS === "web") {
      online = typeof navigator === "undefined" || navigator.onLine !== false;
    } else {
      const NetInfo = (require("@react-native-community/netinfo") as typeof import("@react-native-community/netinfo")).default;
      online = (await NetInfo.fetch()).isConnected !== false;
    }
  } catch {
    // Cannot ask: keep what is known.
  }
  setOnline(online);
  return online;
}

function setOnline(online: boolean) {
  useNetworkStore.getState().setOnline(online);
}

let uninstall: (() => void) | null = null;

/**
 * Starts listening and points onlineManager at the store. Call once, after
 * mount. Returns a function that stops listening.
 */
export function installNetworkListeners(): () => void {
  if (uninstall) return uninstall;

  onlineManager.setEventListener((setQueryOnline) => {
    let stop: () => void = () => undefined;

    if (Platform.OS === "web") {
      if (typeof window === "undefined") return stop;
      const update = () => {
        const online = typeof navigator === "undefined" || navigator.onLine !== false;
        setOnline(online);
        setQueryOnline(online);
      };
      window.addEventListener("online", update);
      window.addEventListener("offline", update);
      update();
      stop = () => {
        window.removeEventListener("online", update);
        window.removeEventListener("offline", update);
      };
    } else {
      // Required lazily so the web bundle and its tests never load the native module.
      const NetInfo = (require("@react-native-community/netinfo") as typeof import("@react-native-community/netinfo")).default;
      stop = NetInfo.addEventListener((state) => {
        // Only a missing connection counts. isInternetReachable pings a Google URL
        // that some Bangladeshi networks and captive Wi-Fi block; trusting it
        // would refuse every request on a phone that is in fact online.
        // null ("not known yet") counts as online rather than flash the banner.
        const online = state.isConnected !== false;
        setOnline(online);
        setQueryOnline(online);
      });
    }
    return stop;
  });

  uninstall = () => {
    onlineManager.setEventListener(() => () => undefined);
    uninstall = null;
  };
  return uninstall;
}
