import {
  useLanguageStore,
  translate,
  interpolate,
  restoreSavedLanguage,
} from "@/i18n";

describe("i18n engine and useTranslation hook", () => {
  beforeEach(() => {
    localStorage.clear();
    useLanguageStore.setState({ language: "en", currentLanguage: "en" });
  });

  describe("translate() & interpolate()", () => {
    it("translates static keys in English", () => {
      expect(translate("en", "nav.home")).toBe("Home");
      expect(translate("en", "hero.tabs.buy")).toBe("Buy");
      expect(translate("en", "propertyCard.verified")).toBe("Reviewed");
      expect(translate("en", "filters.title")).toBe("Advanced filters");
      expect(translate("en", "areaPicker.title")).toBe("Select Location");
      expect(translate("en", "browse.gridView")).toBe("Grid view");
      expect(translate("en", "propertyDetail.forSale")).toBe("For Sale");
      expect(translate("en", "propertyDetail.aboutProperty")).toBe(
        "About this property"
      );
      expect(translate("en", "propertyDetail.bookViewing")).toBe(
        "Book an Inspection / Visit"
      );
      expect(translate("en", "saved.title")).toBe("Saved Properties");
      expect(translate("en", "saved.emptyTitle")).toBe(
        "No saved properties yet"
      );
      expect(translate("en", "auth.signIn")).toBe("Sign in");
      expect(translate("en", "auth.signUp")).toBe("Create an account");
      expect(translate("en", "auth.resetPassword")).toBe("Reset password");
      expect(translate("en", "dashboard.sellerDashboard")).toBe("Seller Dashboard");
      expect(translate("en", "dashboard.totalListings")).toBe("Total Listings");
      expect(translate("en", "dashboard.tabs.myListings")).toBe("My Listings");
      expect(translate("en", "admin.dashboardTitle")).toBe("Admin Dashboard");
      expect(translate("en", "admin.columns.property")).toBe("Property");
      expect(translate("en", "admin.actions.activate")).toBe("Activate");
      expect(translate("en", "admin.areas.managementTitle")).toBe("Manage Areas & Locations");
      expect(translate("en", "admin.roles.managementTitle")).toBe("Roles & Access Permissions");
      expect(translate("en", "admin.roles.manageRoles")).toBe("Assign User Roles");
      expect(translate("en", "admin.permissions.moderateListing")).toBe("Moderate Listings");
      expect(translate("en", "seller.myListings")).toBe("My Listings");
      expect(translate("en", "seller.actions.edit")).toBe("Edit");
    });

    it("translates static keys in Bengali", () => {
      expect(translate("bn", "nav.home")).toBe("হোম");
      expect(translate("bn", "hero.tabs.buy")).toBe("কিনুন");
      expect(translate("bn", "propertyCard.verified")).toBe("পর্যালোচিত");
      expect(translate("bn", "filters.title")).toBe("অ্যাডভান্সড ফিল্টার");
      expect(translate("bn", "areaPicker.title")).toBe("এলাকা নির্বাচন করুন");
      expect(translate("bn", "browse.gridView")).toBe("গ্রিড ভিউ");
      expect(translate("bn", "propertyDetail.forSale")).toBe("বিক্রির জন্য");
      expect(translate("bn", "propertyDetail.aboutProperty")).toBe(
        "এই প্রপার্টি সম্পর্কে"
      );
      expect(translate("bn", "propertyDetail.bookViewing")).toBe(
        "ভিজিটের সময় নির্ধারণ করুন"
      );
      expect(translate("bn", "saved.title")).toBe("পছন্দের সংরক্ষিত প্রোপার্টি");
      expect(translate("bn", "saved.emptyTitle")).toBe(
        "আপনার পছন্দের কোনো প্রোপার্টি এখনো সংরক্ষণ করা হয়নি"
      );
      expect(translate("bn", "auth.signIn")).toBe("লগইন করুন");
      expect(translate("bn", "auth.signUp")).toBe("নতুন অ্যাকাউন্ট তৈরি করুন");
      expect(translate("bn", "auth.resetPassword")).toBe("পাসওয়ার্ড রিসেট করুন");
      expect(translate("bn", "dashboard.sellerDashboard")).toBe("সেলার ড্যাশবোর্ড");
      expect(translate("bn", "dashboard.totalListings")).toBe("মোট প্রপার্টি");
      expect(translate("bn", "dashboard.tabs.myListings")).toBe("আমার লিস্টিং");
      expect(translate("bn", "admin.dashboardTitle")).toBe("অ্যাডমিন ড্যাশবোর্ড");
      expect(translate("bn", "admin.eyebrow")).toBe("অ্যাডমিন নিয়ন্ত্রণ প্যানেল");
      expect(translate("bn", "admin.columns.property")).toBe("প্রপার্টি");
      expect(translate("bn", "admin.actions.activate")).toBe("সক্রিয় করুন");
      expect(translate("bn", "admin.areas.managementTitle")).toBe("এলাকা ও লোকেশন ব্যবস্থাপনা");
      expect(translate("bn", "admin.roles.managementTitle")).toBe("ভূমিকা ও অ্যাক্সেস পারমিশন");
      expect(translate("bn", "admin.roles.manageRoles")).toBe("ইউজার রোল নির্ধারণ করুন");
      expect(translate("bn", "admin.permissions.moderateListing")).toBe("প্রোপার্টি যাচাই ও নিয়ন্ত্রণ");
      expect(translate("bn", "admin.actions.delete")).toBe("অপসারণ করুন");
      expect(translate("bn", "admin.actions.confirm")).toBe("নিশ্চিত করুন");
      expect(translate("bn", "seller.myListings")).toBe("আমার লিস্টিং");
      expect(translate("bn", "seller.actions.edit")).toBe("সম্পাদনা");
    });

    it("translates filters, browse, and propertyDetail interpolation keys", () => {
      expect(translate("en", "filters.showResults", { count: 12 })).toBe(
        "Show 12 results"
      );
      expect(translate("bn", "filters.showResults", { count: "১২" })).toBe(
        "১২টি ফলাফল দেখুন"
      );
      expect(translate("en", "browse.propertiesFound", { count: 8 })).toBe(
        "8 properties found"
      );
      expect(translate("bn", "browse.propertiesFound", { count: "৮" })).toBe(
        "৮টি প্রপার্টি পাওয়া গেছে"
      );
      expect(
        translate("en", "propertyDetail.photoOf", { current: 1, total: 10 })
      ).toBe("1 of 10");
      expect(
        translate("bn", "propertyDetail.photoOf", { current: "১", total: "১০" })
      ).toBe("১ / ১০");
      expect(translate("en", "saved.count", { count: 3 })).toBe(
        "3 saved properties"
      );
      expect(translate("bn", "saved.count", { count: "৩" })).toBe(
        "৩টি পছন্দের সংরক্ষিত প্রোপার্টি"
      );
      expect(
        translate("en", "auth.socialComingSoon", { provider: "Google" })
      ).toBe("Google sign-in will be available soon.");
      expect(
        translate("bn", "auth.socialComingSoon", { provider: "Google" })
      ).toBe("Google সাইন-ইন শীঘ্রই উপলব্ধ হবে।");
      expect(
        translate("en", "admin.showingCount", { count: 5, total: 20 })
      ).toBe("Showing 5 of 20 properties");
      expect(
        translate("bn", "admin.showingCount", { count: "৫", total: "২০" })
      ).toBe("২০টির মধ্যে ৫টি প্রপার্টি দেখানো হচ্ছে");
      expect(
        translate("en", "seller.deleteConfirmMessage", { title: "Gulshan Flat" })
      ).toBe(
        "Are you sure you want to delete \"Gulshan Flat\"? This permanently removes the listing and its photos and cannot be undone.",
      );
      expect(
        translate("bn", "seller.deleteConfirmMessage", { title: "গুলশান ফ্ল্যাট" })
      ).toBe(
        "আপনি কি নিশ্চিত যে \"গুলশান ফ্ল্যাট\" মুছে ফেলতে চান? এর ফলে লিস্টিং ও এর ছবিগুলো স্থায়ীভাবে মুছে যাবে এবং আর ফেরানো যাবে না।",
      );
    });

    it("interpolates parameters with {{key}} format", () => {
      expect(
        translate("en", "propertyCard.photosCount", { count: 5 })
      ).toBe("5 Photos");
      expect(
        translate("bn", "propertyCard.photosCount", { count: 5 })
      ).toBe("5টি ছবি");
    });

    it("interpolates parameters with multiple variables", () => {
      const result = translate("en", "bookVisit.body", {
        sellerName: "Rahim",
        propertyTitle: "Green Villa",
      });
      expect(result).toContain("Rahim");
      expect(result).toContain("Green Villa");
    });

    it("interpolates helper directly", () => {
      expect(interpolate("Hello {{name}}!", { name: "Antigravity" })).toBe(
        "Hello Antigravity!"
      );
      expect(interpolate("Hello {name}!", { name: "Antigravity" })).toBe(
        "Hello Antigravity!"
      );
    });
  });

  describe("useLanguageStore", () => {
    it("initializes with default language 'en'", () => {
      expect(useLanguageStore.getState().language).toBe("en");
      expect(useLanguageStore.getState().currentLanguage).toBe("en");
    });

    it("switches language reactively when calling setLanguage('bn')", () => {
      useLanguageStore.getState().setLanguage("bn");
      expect(useLanguageStore.getState().language).toBe("bn");
      expect(useLanguageStore.getState().currentLanguage).toBe("bn");
      expect(localStorage.getItem("homenet_lang")).toBe("bn");
    });

    it("toggles language between 'en' and 'bn'", () => {
      expect(useLanguageStore.getState().language).toBe("en");

      useLanguageStore.getState().toggleLanguage();
      expect(useLanguageStore.getState().language).toBe("bn");
      expect(useLanguageStore.getState().currentLanguage).toBe("bn");

      useLanguageStore.getState().toggleLanguage();
      expect(useLanguageStore.getState().language).toBe("en");
      expect(useLanguageStore.getState().currentLanguage).toBe("en");
    });

    it("restores saved language from localStorage", () => {
      localStorage.setItem("homenet_lang", "bn");
      restoreSavedLanguage();
      expect(useLanguageStore.getState().language).toBe("bn");
      expect(useLanguageStore.getState().currentLanguage).toBe("bn");
    });

    it("starts in Bangla for a visitor in Bangladesh and in English elsewhere, without saving either", () => {
      const resolved = jest.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions");
      resolved.mockReturnValue({ timeZone: "Asia/Dhaka", locale: "en-US" } as Intl.ResolvedDateTimeFormatOptions);
      restoreSavedLanguage();
      expect(useLanguageStore.getState().language).toBe("bn");
      expect(localStorage.getItem("homenet_lang")).toBeNull();

      resolved.mockReturnValue({ timeZone: "America/New_York", locale: "en-US" } as Intl.ResolvedDateTimeFormatOptions);
      restoreSavedLanguage();
      expect(useLanguageStore.getState().language).toBe("en");
      resolved.mockRestore();
    });

    it("keeps a saved English choice on a Dhaka clock", () => {
      const resolved = jest
        .spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions")
        .mockReturnValue({ timeZone: "Asia/Dhaka", locale: "en-US" } as Intl.ResolvedDateTimeFormatOptions);
      localStorage.setItem("homenet_lang", "en");
      restoreSavedLanguage();
      expect(useLanguageStore.getState().language).toBe("en");
      resolved.mockRestore();
    });
  });

  describe("Schema Parity & Translation Integrity", () => {
    function getLeaves(obj: any, prefix = ""): Record<string, string> {
      const leaves: Record<string, string> = {};
      for (const k of Object.keys(obj)) {
        const fullKey = prefix ? `${prefix}.${k}` : k;
        if (typeof obj[k] === "object" && obj[k] !== null) {
          Object.assign(leaves, getLeaves(obj[k], fullKey));
        } else {
          leaves[fullKey] = String(obj[k]);
        }
      }
      return leaves;
    }

    const { en } = require("../locales/en");
    const { bn } = require("../locales/bn");
    const enLeaves = getLeaves(en);
    const bnLeaves = getLeaves(bn);

    it("has 100% exact key parity between English and Bengali dictionaries", () => {
      const enKeys = Object.keys(enLeaves).sort();
      const bnKeys = Object.keys(bnLeaves).sort();

      const missingInBn = enKeys.filter((k) => !(k in bnLeaves));
      const missingInEn = bnKeys.filter((k) => !(k in enLeaves));

      expect(missingInBn).toEqual([]);
      expect(missingInEn).toEqual([]);
      expect(enKeys).toEqual(bnKeys);
    });

    it("ensures no translation value is empty or undefined", () => {
      for (const [key, value] of Object.entries(enLeaves)) {
        expect(value.trim().length).toBeGreaterThan(0);
      }
      for (const [key, value] of Object.entries(bnLeaves)) {
        expect(value.trim().length).toBeGreaterThan(0);
      }
    });

    it("ensures matching interpolation parameters between en and bn", () => {
      const tokenRegex = /\{\{([^}]+)\}\}|\{([^}]+)\}/g;
      const normalizeTokens = (str: string) => {
        const matches = str.match(tokenRegex) || [];
        return matches.map((t) => t.replace(/[{}]/g, "").trim()).sort();
      };

      for (const key of Object.keys(enLeaves)) {
        const enTokens = normalizeTokens(enLeaves[key]);
        const bnTokens = normalizeTokens(bnLeaves[key]);
        expect(bnTokens).toEqual(enTokens);
      }
    });
  });
});

