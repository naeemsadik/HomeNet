import { useCallback } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getCalendars, getLocales } from "expo-localization";
import { create } from "zustand";
import { en } from "./locales/en";
import { bn } from "./locales/bn";
import type { SupportedLanguage, TranslationKey } from "./types";

const STORAGE_KEY = "homenet_lang";

function flattenDictionary(obj: Record<string, unknown>, prefix = ""): Record<string, string> {
  const flattened: Record<string, string> = {};
  for (const key of Object.keys(obj)) {
    const val = obj[key];
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (typeof val === "object" && val !== null) {
      Object.assign(flattened, flattenDictionary(val as Record<string, unknown>, fullKey));
    } else if (typeof val === "string") {
      flattened[fullKey] = val;
    }
  }
  return flattened;
}

const flatEn = flattenDictionary(en);
const flatBn = flattenDictionary(bn);

const dictionaries: Record<SupportedLanguage, Record<string, string>> = {
  en: flatEn,
  bn: flatBn,
};

export function interpolate(template: string, params?: Record<string, string | number>): string {
  if (!params) return template;
  return template.replace(/\{{1,2}(\w+)\}{1,2}/g, (_, key) => {
    return key in params ? String(params[key]) : `{${key}}`;
  });
}

export function translate(
  lang: SupportedLanguage,
  key: TranslationKey,
  params?: Record<string, string | number>
): string {
  const dict = dictionaries[lang] || dictionaries.en;
  const raw = dict[key] ?? dictionaries.en[key] ?? key;
  return interpolate(raw, params);
}

/** A saved value is trusted only if it names a language we have. */
function asLanguage(saved: string | null): SupportedLanguage | null {
  return saved === "bn" || saved === "en" ? saved : null;
}

/** Time zones Bangladesh has gone by; "Asia/Dacca" is the old name some devices still report. */
const BANGLADESH_TIME_ZONES = ["Asia/Dhaka", "Asia/Dacca"];

/**
 * What the phone's own settings say, read from the operating system. Hermes
 * (the JavaScript engine in the app) can answer "UTC" for the time zone on
 * Android, so Intl alone made a phone in Dhaka open in English. Returns null
 * in a browser, or when the OS gave nothing usable, so the Intl check still runs.
 */
function detectFromPhoneSettings(): SupportedLanguage | null {
  if (Platform.OS === "web") return null;
  try {
    const zone = getCalendars()[0]?.timeZone;
    if (zone && BANGLADESH_TIME_ZONES.includes(zone)) return "bn";
    const region = getLocales().some((l) => l.regionCode?.toUpperCase() === "BD" || /-BD$/i.test(l.languageTag));
    if (region) return "bn";
  } catch {
    // module unavailable: fall through to Intl
  }
  return null;
}

/**
 * The language a first-time visitor should start in. Bangla when the device
 * says it is in Bangladesh: its time zone is Dhaka, or its region is BD (en-BD,
 * bn-BD). English for everyone else, including Bangla speakers elsewhere, such
 * as bn-IN.
 *
 * Read from the device, not from the network: no permission prompt, no request,
 * nothing leaves the phone. It is a hint, not a fact: a Bangladeshi abroad on a
 * local clock gets English, and the language switch is one tap away. Never
 * saved: only a tap on the switch counts as the reader's choice.
 */
export function detectRegionalLanguage(): SupportedLanguage {
  const fromPhone = detectFromPhoneSettings();
  if (fromPhone) return fromPhone;
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (zone && BANGLADESH_TIME_ZONES.includes(zone)) return "bn";
  } catch {
    // no Intl time zone: fall through to the locale
  }
  try {
    const locales: string[] = [];
    if (typeof navigator !== "undefined") {
      if (Array.isArray(navigator.languages)) locales.push(...navigator.languages);
      if (navigator.language) locales.push(navigator.language);
    }
    locales.push(Intl.DateTimeFormat().resolvedOptions().locale);
    if (locales.some((tag) => /-BD$/i.test(tag))) return "bn";
  } catch {
    // nothing readable: English
  }
  return "en";
}

/** The language saved in the browser, or null: nothing saved, no localStorage (a phone), or storage blocked. */
function readSavedBrowserLanguage(): SupportedLanguage | null {
  if (Platform.OS === "web" && typeof window !== "undefined" && typeof localStorage !== "undefined") {
    try {
      return asLanguage(localStorage.getItem(STORAGE_KEY));
    } catch {
      // ignore storage access restrictions
    }
  }
  return null;
}

/**
 * Synchronous, so the first paint is already in the saved language. On a phone
 * there is no localStorage: this is "en" there, and restoreSavedLanguage()
 * reads the real value from AsyncStorage.
 */
export function getInitialLanguage(): SupportedLanguage {
  return readSavedBrowserLanguage() ?? "en";
}

export interface LanguageState {
  language: SupportedLanguage;
  currentLanguage: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  toggleLanguage: () => void;
}

const initialLang = getInitialLanguage();

export const useLanguageStore = create<LanguageState>((set, get) => ({
  language: initialLang,
  currentLanguage: initialLang,
  setLanguage: (lang: SupportedLanguage) => {
    if (Platform.OS !== "web") {
      // The screen changes now; saving is best effort and must never block that.
      AsyncStorage.setItem(STORAGE_KEY, lang).catch(() => {});
    } else if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(STORAGE_KEY, lang);
      } catch {
        // ignore storage access restrictions
      }
    }
    set({ language: lang, currentLanguage: lang });
  },
  toggleLanguage: () => {
    const next = get().language === "en" ? "bn" : "en";
    get().setLanguage(next);
  },
}));

/**
 * Applies the language saved on this device. In a browser this is immediate; on a
 * phone it waits for AsyncStorage. Never rejects: a storage failure leaves the
 * current language as it is.
 */
export async function restoreSavedLanguage(): Promise<void> {
  let initial: SupportedLanguage | null;
  if (Platform.OS === "web") {
    initial = readSavedBrowserLanguage();
  } else {
    try {
      initial = asLanguage(await AsyncStorage.getItem(STORAGE_KEY));
    } catch {
      // The saved choice could not be read, so it may well exist: guessing from
      // the region could override a reader who picked English. Leave as is.
      return;
    }
  }
  // Nothing saved yet: start from the visitor's region. Done here, after mount,
  // and not in getInitialLanguage, so the static HTML and the first render
  // stay English (what search engines index) and hydration still matches.
  const next = initial ?? detectRegionalLanguage();
  useLanguageStore.setState({ language: next, currentLanguage: next });
}

export function useTranslation() {
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const toggleLanguage = useLanguageStore((s) => s.toggleLanguage);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>) => {
      return translate(language, key, params);
    },
    [language]
  );

  return {
    t,
    language,
    setLanguage,
    toggleLanguage,
  };
}
