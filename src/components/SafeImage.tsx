import { type ComponentProps, type ComponentType, useEffect, useState } from "react";
import { Image as ExpoImage } from "expo-image";
import { Image as RNImage, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { ImageOff } from "@/components/icons";
import { useNetworkStore } from "@/lib/network";
import { colorTokens } from "@/theme";

/**
 * Where a photo would be when it cannot load: the same box, a quiet surface
 * and a monochrome icon. A dead or slow Cloudinary URL never leaves a blank
 * or broken frame.
 */
export function ImagePlaceholder({ style, iconSize = 28 }: { style?: StyleProp<unknown>; iconSize?: number }) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.placeholder, style as StyleProp<ViewStyle>]}
      testID="image-placeholder"
    >
      <ImageOff color={colorTokens.textMuted} size={iconSize} strokeWidth={1.5} />
    </View>
  );
}

type WithSource = { source?: unknown; style?: unknown; onError?: (...args: never[]) => void };

function sourceKey(source: unknown): string {
  if (!source) return "";
  if (typeof source === "number") return String(source);
  if (typeof source === "string") return source;
  return (source as { uri?: string }).uri ?? "";
}

function withImageFallback<P extends WithSource>(Component: ComponentType<P>) {
  function Fallible(props: P & { fallbackIconSize?: number }) {
    const { fallbackIconSize, ...rest } = props;
    const key = sourceKey(props.source);
    const [failed, setFailed] = useState(false);
    // The moment the connection returns; a photo that failed while offline or on a
    // dropped signal would otherwise stay a placeholder until the screen is reopened.
    const reconnectedAt = useNetworkStore((s) => s.reconnectedAt);
    // A new photo, or a returning connection, gets a fresh try.
    useEffect(() => setFailed(false), [key, reconnectedAt]);
    if (!key || failed) return <ImagePlaceholder iconSize={fallbackIconSize} style={props.style} />;
    const onError = (...args: never[]) => {
      setFailed(true);
      props.onError?.(...args);
    };
    return <Component {...(rest as unknown as P)} onError={onError} />;
  }
  return Fallible;
}

/** expo-image with the placeholder on failure. */
export const SafeImage = withImageFallback(ExpoImage as ComponentType<ComponentProps<typeof ExpoImage>>);
/** react-native Image with the placeholder on failure. */
export const SafeRNImage = withImageFallback(RNImage as ComponentType<ComponentProps<typeof RNImage>>);

const styles = StyleSheet.create({
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colorTokens.surfaceSunken,
  },
});
