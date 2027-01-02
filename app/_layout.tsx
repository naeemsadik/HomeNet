// First, so production is silent before anything else can log.
import "@/lib/productionConsole";
import { useEffect } from "react";
import { Platform } from "react-native";
import { useFonts } from "expo-font";
import { QueryClientProvider } from "@tanstack/react-query";
// First, so its popstate listener is added before the router's (see the file).
import "@/lib/browserBackGuard";
import { Stack, usePathname } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { AuthModal } from "@/components/AuthModal";
import { ToastHost } from "@/components/ToastHost";
import { NetworkBanner } from "@/components/NetworkBanner";
import { installNetworkListeners } from "@/lib/network";
import { useDocumentLanguage } from "@/hooks/useDocumentLanguage";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { trackPageView } from "@/lib/ga";
import { setUnauthorizedHandler } from "@/services/apiClient";
import { useAuthStore } from "@/stores/authStore";
import { appFonts } from "@/theme/appFonts";
import { LiveVisitorsHeartbeat } from "@/features/presence/useLiveVisitors";
import { restoreSavedLanguage } from "@/i18n";
import { PageMeta } from "@/components/PageMeta";
import { queryClient } from "@/lib/queryClient";
import { fallbackTitleForPath } from "@/lib/seo";
import { installDomGuard } from "@/lib/domGuard";
import { installFieldFocus } from "@/lib/fieldFocus";

// Before React renders: browser translation/extensions might rewrite text nodes.
installDomGuard();
// Text fields show focus on the box they draw, not as a square ring inside it.
installFieldFocus();

export default function RootLayout() {
  // Latin subsets with font-display: swap on web; full files on native.
  const [loaded] = useFonts(appFonts);
  const pathname = usePathname();
  useDocumentLanguage();

  // Tells app/+html.tsx's CSS the page is hydrated and laid out for this screen, so it can show
  // the pre-rendered page it hid on wider screens (see the comment there). Two frames: the first
  // paints the hydrated tree, the second is when its layout for the real window size has settled.
  useEffect(() => {
    if (!loaded || Platform.OS !== "web" || typeof document === "undefined") return;
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => document.documentElement.classList.add("app-ready"));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [loaded]);

  // One GA4 page view per route. The app navigates on the client, so a single
  // config call at startup would record one page view for an entire session.
  // trackPageView configures GA4 on its first call, so this covers the
  // landing page too. A no-op unless EXPO_PUBLIC_GA_MEASUREMENT_ID is set.
  useEffect(() => {
    trackPageView(pathname);
  }, [pathname]);

  useEffect(() => {
    // Browser and phone alike: the language the user picked last time.
    void restoreSavedLanguage();

    setUnauthorizedHandler(() => {
      useAuthStore.getState().resetSession();
      queryClient.clear();
    });
    void useAuthStore.getState().hydrate();
    // After mount: the static HTML and the first render always assume online.
    const stopNetwork = installNetworkListeners();
    return () => {
      setUnauthorizedHandler(null);
      stopNetwork();
    };
  }, []);

  if (!loaded) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <ErrorBoundary>
          {/* Default document title. Routes that render their own PageMeta
            override this; without it, any route lacking one would ship the
            empty <title> that Expo Router emits by default. */}
          <PageMeta
            title={fallbackTitleForPath(pathname)}
            description="HomeNet BD is a property marketplace for Bangladesh. Browse flats, houses and plots for sale or rent and contact the owners directly. Listing is free."
            noCanonical
          />
          <StatusBar style="dark" />
          <Stack screenOptions={{ contentStyle: { backgroundColor: "#f8faf9" }, headerShown: false }} />
          <LiveVisitorsHeartbeat />
          <AuthModal />
          <NetworkBanner />
          <ToastHost />
        </ErrorBoundary>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}
