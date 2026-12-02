import { Alert, Platform } from "react-native";
import { sanitizeErrorMessage } from "./errorSanitizer";
import { showToast } from "./toast";

/**
 * Cross-platform replacements for `Alert.alert`, which is a no-op on
 * react-native-web: the platform this app primarily ships to.
 */

type NotifyOptions = {
  /** Native button label. Defaults to "OK". */
  confirmLabel?: string;
  /** Runs after the user dismisses, on both platforms. */
  onConfirm?: () => void;
};

type ConfirmOptions = {
  /** Native confirm button label. Defaults to "OK". */
  confirmLabel?: string;
  /** Native cancel button label. Defaults to "Cancel". */
  cancelLabel?: string;
  /** Styles the native confirm button as destructive. */
  destructive?: boolean;
};

function asBody(title: string, message?: string) {
  const safeMessage = message ? sanitizeErrorMessage(message) : undefined;
  return safeMessage ? `${title}\n\n${safeMessage}` : title;
}

export function notify(title: string, message?: string, options?: NotifyOptions) {
  const safeMessage = message ? sanitizeErrorMessage(message) : undefined;
  if (Platform.OS === "web") {
    // A toast, not window.alert: it never freezes the page or steals focus,
    // and it looks the same as the rest of the app's feedback. onConfirm runs
    // straight away, as it did after the old alert closed.
    const joiner = /[.!?।]$/.test(title.trim()) ? " " : ". ";
    const text = safeMessage ? `${title.trim()}${joiner}${safeMessage}` : title;
    showToast(text, { durationMs: Math.min(9000, Math.max(4000, text.length * 60)) });
    options?.onConfirm?.();
    return;
  }

  Alert.alert(title, safeMessage, [
    { text: options?.confirmLabel ?? "OK", onPress: options?.onConfirm },
  ]);
}

/**
 * Asks the user to confirm an action. Resolves `true` only when they confirm.
 *
 * The browser's confirm dialog only offers OK / Cancel, so word `message` so
 * that "OK" reads as the action (e.g. "Delete this listing?").
 */
export function confirmAction(
  title: string,
  message?: string,
  options?: ConfirmOptions,
): Promise<boolean> {
  const safeMessage = message ? sanitizeErrorMessage(message) : undefined;
  if (Platform.OS === "web") {
    return Promise.resolve(window.confirm(asBody(title, safeMessage)));
  }

  return new Promise((resolve) => {
    Alert.alert(
      title,
      safeMessage,
      [
        { text: options?.cancelLabel ?? "Cancel", style: "cancel", onPress: () => resolve(false) },
        {
          text: options?.confirmLabel ?? "OK",
          style: options?.destructive ? "destructive" : "default",
          onPress: () => resolve(true),
        },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
