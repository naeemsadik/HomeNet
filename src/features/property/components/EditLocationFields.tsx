import { type ReactNode, useState } from "react";
import { Platform } from "react-native";
import { useAllAreas } from "@/hooks/useAllAreas";
import type { Area } from "@/types/api";
import { areaCenterFor, type MapPoint } from "../constants/areaCenters";
import { usePlaceFromPin } from "../hooks/usePlaceFromPin";
import type { PinFillPatch } from "../utils/placeFromPin";
import { AddressFromPinNotes, AreaFromPinNotes } from "./PinFillNotes";
import { LocationPicker } from "./wizard/LocationPicker";

interface EditLocationFieldsProps {
  area: Area | null;
  areaId: string;
  address: string;
  pin: MapPoint | null;
  onPinChange: (pin: MapPoint | null) => void;
  /** False for a listing saved with a pin: the API keeps the old spot when none is sent, so it can only be moved. */
  canClearPin: boolean;
  /** The form's area and address when a lookup finishes. */
  read: () => { areaId: string; address: string };
  onFill: (patch: PinFillPatch, area?: Area | null) => void;
  areaField: ReactNode;
  addressField: ReactNode;
}

/**
 * The location step when editing a listing: the pin, with the area and address it
 * fills in. The app has no pin map yet, so there it is the two fields alone.
 */
export function EditLocationFields({ area, areaId, address, pin, onPinChange, canClearPin, read, onFill, areaField, addressField }: EditLocationFieldsProps) {
  const areas = useAllAreas().data?.items ?? [];
  // Opening the form is not a reason to look the saved pin up: only a pin the owner moves is.
  const [moved, setMoved] = useState(false);
  const place = usePlaceFromPin({ pin: moved ? pin : null, value: { areaId, address }, read, write: onFill });

  return (
    <>
      {Platform.OS === "web" ? (
        <LocationPicker
          value={pin}
          clearable={canClearPin}
          openAt={pin ?? areaCenterFor(areaId, area?.name ?? "", areas)}
          onChange={(next) => {
            if (next) place.pinMoved(next);
            setMoved(true);
            onPinChange(next);
          }}
          onPlaceSelected={place.placeSelected}
        />
      ) : null}
      {areaField}
      <AreaFromPinNotes place={place} hasArea={areaId !== ""} />
      {addressField}
      <AddressFromPinNotes place={place} hasAddress={address.trim() !== ""} />
    </>
  );
}
