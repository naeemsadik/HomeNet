import { Linking, Platform } from "react-native";
import * as Clipboard from "expo-clipboard";
import { translate, useLanguageStore } from "@/i18n";
import { showToast } from "@/lib/toast";

/** Digits and a leading +, which is all a tel: link needs. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/**
 * A browser on a computer has nothing to dial with: a tel: link there opens
 * nothing at all, or a "pick an app" dialog. A touch screen almost always can.
 */
function webCanDial(): boolean {
  if (typeof window === "undefined") return false;
  const coarse = typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
  return coarse || (typeof navigator !== "undefined" && navigator.maxTouchPoints > 0);
}

async function copyNumber(phone: string) {
  const lang = useLanguageStore.getState().language;
  try {
    await Clipboard.setStringAsync(phone);
    showToast(translate(lang, "contact.phoneCopied", { phone }));
  } catch {
    // Even the clipboard can be blocked; the number itself is still useful.
    showToast(translate(lang, "contact.callThisNumber", { phone }), { durationMs: 8000 });
  }
}

/**
 * Opens the dialer, or, where there is no dialer (a desktop browser, a tablet
 * without calling), copies the number and says so. Never fails silently.
 */
export async function callPhone(phone: string): Promise<void> {
  const clean = phone.trim();
  if (!clean) return;
  if (Platform.OS === "web" && !webCanDial()) {
    await copyNumber(clean);
    return;
  }
  try {
    await Linking.openURL(telHref(clean));
  } catch {
    await copyNumber(clean);
  }
}
