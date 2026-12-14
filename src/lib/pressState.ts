import type { PressableStateCallbackType } from "react-native";

/** What react-native-web passes a Pressable's style function: the native type leaves out hover. */
export type WebPressState = PressableStateCallbackType & { hovered?: boolean };
