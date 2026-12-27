import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAllAreas } from "@/hooks/useAllAreas";
import { inferAreaCity, type ParsedGooglePlace } from "@/lib/areaMatcher";
import { isValidCoordinatePair, roundResolveCoord } from "@/lib/coordinates";
import { GOOGLE_MAPS_API_KEY } from "@/lib/features";
import { fetchAreaAtPoint, type AreaAtPoint } from "@/services/areaApi";
import { reverseGeocode, type GeocodedPlace } from "@/services/geocodeApi";
import { googleReverseGeocode } from "@/services/googleGeocode";
import type { Area } from "@/types/api";
import type { MapPoint } from "../constants/areaCenters";
import { areaForPin, pinFillPatch, type PinFillPatch, type WrittenByPin } from "../utils/placeFromPin";

export type ResolveStatus =
  | "idle"
  | "resolving"
  | "resolved"
  | "outside_bangladesh"
  | "unavailable"
  | "rate_limited"
  | "invalid_coords"
  | "error";

/** What the lookup of the pin has done so far. */
interface PlaceLookup {
  status: "idle" | "looking" | "done" | "failed";
  resolveStatus: ResolveStatus;
  /** Where the area came from, when the lookup set one. */
  areaFrom: "place" | "nearest" | null;
  /** Other areas around the pin, offered as one-tap corrections. */
  suggestions: Area[];
  /** The address found at the pin, kept for when the box already holds something else. */
  address: string | null;
}

const NO_LOOKUP: PlaceLookup = {
  status: "idle",
  resolveStatus: "idle",
  areaFrom: null,
  suggestions: [],
  address: null,
};

function isAbortError(error: unknown): boolean {
  const e = error as { code?: string; name?: string } | null;
  return e?.code === "ERR_CANCELED" || e?.name === "AbortError";
}

function classifyResolveError(error: unknown): ResolveStatus {
  const e = error as { status?: number | null; errorCode?: number | null } | null;
  if (e?.status === 503 || e?.errorCode === 1406) return "unavailable";
  if (e?.status === 429) return "rate_limited";
  if (e?.status === 400 || e?.errorCode === 1001) return "invalid_coords";
  return "error";
}

/** What the map says is at a pin: Google when it is set up and answers, OpenStreetMap otherwise. */
async function geocode(pin: MapPoint): Promise<GeocodedPlace | null> {
  if (GOOGLE_MAPS_API_KEY) {
    try {
      return await googleReverseGeocode(pin);
    } catch {
      // A refused key costs nothing: ask OpenStreetMap.
    }
  }
  return reverseGeocode(pin);
}

/** Google's address without its "V99X+HJG" code, which means nothing to a buyer. */
const withoutPlusCode = (address: string | null) =>
  address?.replace(/^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}(,\s*|\s+)/, "").replace(/,\s*Bangladesh$/, "").trim() || null;

const NOTHING_WRITTEN: WrittenByPin = { areaId: null, address: null };

interface PlaceFromPinOptions {
  pin: MapPoint | null;
  /** The form's area and address as shown now. */
  value: { areaId: string; address: string };
  /** The same two, read when a lookup finishes rather than when it started. */
  read: () => { areaId: string; address: string };
  /** Gets the whole area as well, for a form that keeps one. */
  write: (patch: PinFillPatch, area?: Area | null) => void;
}

/**
 * Fills a form's area and address from its map pin, however the pin was set: a
 * tap, a drag, the device's location, a pasted link or a place searched for.
 *
 * What the owner typed is never overwritten. The area has to describe where the
 * pin is, so moving the pin empties it until the lookup answers. The forms need an
 * area to go on, so none of them can save the new pin with the old area, and an area
 * chosen while the lookup runs is the owner's own and stays.
 */
export function usePlaceFromPin({ pin, value, read, write }: PlaceFromPinOptions) {
  const queryClient = useQueryClient();
  const areas = useAllAreas().data?.items;
  const areasById = useMemo(() => new Map((areas ?? []).map((a) => [a.id, a])), [areas]);

  // What this hook wrote itself, so that only its own values are ever replaced.
  const written = useRef<WrittenByPin>(NOTHING_WRITTEN);
  const [auto, setAuto] = useState<WrittenByPin>(NOTHING_WRITTEN);
  const chosenPlace = useRef<{ at: MapPoint; address: string | null } | null>(null);
  const [latest, setLatest] = useState<PlaceLookup>(NO_LOOKUP);
  const latestLookup = useRef(0);
  const activeController = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!pin) return;
    if (!isValidCoordinatePair(pin.lat, pin.lng)) {
      setLatest({ ...NO_LOOKUP, status: "failed", resolveStatus: "invalid_coords" });
      return;
    }

    const attempt = ++latestLookup.current;
    const roundedLat = roundResolveCoord(pin.lat);
    const roundedLng = roundResolveCoord(pin.lng);

    // Wait for the pin to settle: dragging it around is one lookup, not dozens.
    const timer = setTimeout(() => {
      const controller = new AbortController();
      activeController.current?.abort();
      activeController.current = controller;

      void (async () => {
        setLatest({ ...NO_LOOKUP, status: "looking", resolveStatus: "resolving" });
        let geocodeFailed = false;
        let resolveStatus: ResolveStatus = "resolved";

        const [place, atPoint] = await Promise.all([
          geocode(pin).catch(() => {
            geocodeFailed = true;
            return null;
          }),
          // An API without this lookup, or one that is down, leaves the names and the nearest area to decide.
          queryClient
            .fetchQuery({
              queryKey: ["areas", "at", roundedLat, roundedLng],
              queryFn: () => fetchAreaAtPoint(pin, { signal: controller.signal }),
              staleTime: 10 * 60_000,
              retry: false,
            })
            .catch((error: unknown): AreaAtPoint | null => {
              if (isAbortError(error)) return null;
              resolveStatus = classifyResolveError(error);
              return null;
            }),
        ]);

        if (controller.signal.aborted || attempt !== latestLookup.current) return;

        if (atPoint && atPoint.inside_bangladesh === false) {
          resolveStatus = "outside_bangladesh";
        }

        const chosen = chosenPlace.current;
        const isChosen =
          chosen &&
          Math.abs(chosen.at.lat - pin.lat) < 0.0002 &&
          Math.abs(chosen.at.lng - pin.lng) < 0.0002;
        const address = (isChosen ? chosen.address : null) ?? (place?.address || null);
        const found = areaForPin(pin, place, atPoint, areas ?? []);

        const filled = pinFillPatch(read(), written.current, found.area, address);
        written.current = filled.written;
        if (Object.keys(filled.patch).length > 0) write(filled.patch, found.area);
        setAuto(filled.written);
        setLatest({
          status: geocodeFailed && !address ? "failed" : "done",
          resolveStatus,
          areaFrom: found.from,
          suggestions: found.suggestions,
          address,
        });
      })();
    }, 700);

    return () => {
      clearTimeout(timer);
      latestLookup.current += 1;
      activeController.current?.abort();
    };
    // The pin's two numbers and the area list are what a lookup depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pin?.lat, pin?.lng, areas]);

  // With no pin there is nothing to have looked up.
  const lookup = pin ? latest : NO_LOOKUP;
  const lookedUp = lookup.status === "done" || lookup.status === "failed";

  const cancelInFlightResolve = () => {
    latestLookup.current += 1;
    activeController.current?.abort();
  };

  return {
    status: lookup.status,
    resolveStatus: lookup.resolveStatus,
    lookedUp,
    areasById,
    areaFrom: lookup.areaFrom,
    /** The form still holds what the pin put there. */
    areaFilled: value.areaId !== "" && value.areaId === auto.areaId,
    addressFilled: value.address.trim() !== "" && value.address === auto.address,
    suggestions: lookup.suggestions.filter((area) => area.id !== value.areaId),
    /** The map's address, when the box holds a different one. */
    mapAddress:
      lookup.address && value.address.trim() && !value.address.includes(lookup.address)
        ? lookup.address
        : null,

    /**
     * Call with the new pin when the owner places or drags it, but not for one
     * restored from a draft: reopening the step keeps the area they chose.
     */
    pinMoved: (next: MapPoint) => {
      // The same spot again (a link pasted twice) is not looked up again.
      if (pin && pin.lat === next.lat && pin.lng === next.lng) return;
      setLatest({ ...NO_LOOKUP, status: "looking", resolveStatus: "resolving" });
      written.current = { ...written.current, areaId: null };
      if (read().areaId !== "") write({ areaId: "", areaName: "", district: "" }, null);
    },
    /** A place picked in the map's search box: its own address is better than the one looked up at its pin. */
    placeSelected: (parsed: ParsedGooglePlace) => {
      chosenPlace.current = parsed.coordinates
        ? { at: parsed.coordinates, address: withoutPlusCode(parsed.formattedAddress) }
        : null;
    },
    chooseArea: (area: Area) => {
      cancelInFlightResolve();
      written.current = { ...written.current, areaId: null };
      setAuto((prev) => ({ ...prev, areaId: null }));
      write(
        {
          areaId: area.id,
          areaName: area.name,
          district: inferAreaCity(area, areasById) ?? area.city ?? "",
        },
        area,
      );
    },
    clearArea: () => {
      cancelInFlightResolve();
      written.current = { ...written.current, areaId: null };
      setAuto((prev) => ({ ...prev, areaId: null }));
      write({ areaId: "", areaName: "", district: "" }, null);
    },
    applyMapAddress: () => {
      if (!lookup.address) return;
      written.current = { ...written.current, address: lookup.address };
      setAuto((prev) => ({ ...prev, address: lookup.address }));
      write({ address: lookup.address });
    },
  };
}

export type PlaceFromPin = ReturnType<typeof usePlaceFromPin>;
