/*
 * Runs before the first paint. The pre-rendered HTML is English; a visitor who
 * will be shown Bangla (a saved choice, or a device in Bangladesh and nothing
 * saved) would otherwise see English for a moment and then watch it change.
 * This marks the page, and app/+html.tsx's CSS keeps the page invisible until
 * app/_layout.tsx has rendered it in the right language (class app-ready).
 * The page stays in the document for crawlers, and shows after 3 s regardless.
 *
 * The rules are the same as detectRegionalLanguage and getInitialLanguage in
 * src/i18n/useTranslation.ts; src/i18n/__tests__/langBoot.test.ts checks that
 * the two agree. A separate file, not an inline script: the CSP has no
 * 'unsafe-inline' for scripts.
 */
(function () {
  try {
    var saved = null;
    try {
      saved = localStorage.getItem("homenet_lang");
    } catch (e) {}
    var bangla = saved === "bn";
    if (saved !== "bn" && saved !== "en") {
      var zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      bangla = zone === "Asia/Dhaka" || zone === "Asia/Dacca";
      if (!bangla) {
        var tags = (navigator.languages ? Array.prototype.slice.call(navigator.languages) : []).concat(
          navigator.language || [],
          Intl.DateTimeFormat().resolvedOptions().locale || [],
        );
        bangla = tags.some(function (tag) {
          return /-BD$/i.test(tag);
        });
      }
    }
    if (bangla) document.documentElement.className += " lang-pending";
  } catch (e) {}
})();
