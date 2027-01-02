import { useQuery } from "@tanstack/react-query";
import { useRef } from "react";
import { Platform } from "react-native";
import { currentVisitorId } from "./visitorId";
import { largeEnough, readVisitorNumbers, type VisitorNumbers } from "./visitorNumbers";

const QUERY_KEY = ["live-visitors"];
/** Shorter than the 90 seconds after which api/presence.js forgets a visitor. */
const EVERY_MS = 60 * 1000;

/** Tells the server this page is open and returns its counts, or null when it cannot say. */
export async function pingPresence(): Promise<VisitorNumbers | null> {
  try {
    const response = await fetch("/api/presence", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: currentVisitorId() }),
    });
    if (!response.ok) return null;
    return readVisitorNumbers(await response.json());
  } catch {
    // Offline, or a host with no such function (local development).
    return null;
  }
}

/**
 * Keeps this browser in the count while a page is in front of the reader.
 * Mounted once, in the root layout. Website only: the Android app has no page
 * on this address to ask.
 *
 * Not through apiClient: this is a function on the website itself, not the
 * HomeNet API, and it must not carry the reader's sign-in.
 */
export function LiveVisitorsHeartbeat() {
  // No answer to the first ping means there is no counter. After a real count, it is one lost ping.
  const counted = useRef(false);
  useQuery({
    queryKey: QUERY_KEY,
    queryFn: pingPresence,
    enabled: Platform.OS === "web",
    // A tab in the background sends nothing, and asks again when it comes back.
    refetchInterval: (query) => {
      if (query.state.data != null) counted.current = true;
      return counted.current ? EVERY_MS : false;
    },
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: EVERY_MS / 2,
    retry: false,
  });
  return null;
}

/** The latest counts, or null. Reads what the heartbeat fetched and sends nothing itself. */
export function useVisitorNumbers(): VisitorNumbers | null {
  const { data } = useQuery({ queryKey: QUERY_KEY, queryFn: pingPresence, enabled: false });
  return data ?? null;
}

/** How many people are here now, once there are enough to show (SHOW_FROM). */
export function useLiveVisitors(): number | null {
  const active = useVisitorNumbers()?.active;
  return largeEnough("active", active) ? active : null;
}
