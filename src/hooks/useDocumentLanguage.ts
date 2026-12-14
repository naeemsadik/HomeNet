import { useEffect } from "react";
import { Platform } from "react-native";
import { useLanguageStore } from "@/i18n";

/**
 * Keeps <html lang> in step with the language the reader picked. The static
 * export writes lang="en" on every page (app/+html.tsx); a Bengali reader's
 * page must say "bn" so screen readers pronounce it, browsers do not offer to
 * translate it, and crawlers that render JS see the right language. Runs after
 * mount only, so it never changes the server HTML and cannot cause a
 * hydration mismatch.
 */
export function useDocumentLanguage(): void {
  const language = useLanguageStore((s) => s.language);
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    document.documentElement.lang = language === "bn" ? "bn" : "en";
  }, [language]);
}
