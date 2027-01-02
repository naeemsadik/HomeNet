import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { AppChrome } from "@/components/AppChrome";
import { AppLink } from "@/components/ui";
import { useResponsive } from "@/hooks/useResponsive";
import { LAW_GUIDE_SUMMARIES } from "@/content/lawGuides";
import { usePropertyGuides } from "@/features/news/hooks/usePropertyGuides";
import { getLocalizedGuideTitle } from "@/features/news/utils/guideTranslators";
import { useTranslation } from "@/i18n";
import { BILLBOARDS_ENABLED } from "@/lib/features";
import { colorTokens, fonts, layout, webPointer } from "@/theme";
import {
  HOMENET_LINKS,
  LEGAL_LINKS,
  LOCATION_LINKS,
  PARKING_HREF,
  PROFESSIONAL_LINKS,
  RESOURCE_LINKS,
  STUDENT_ACCOMMODATION_HREF,
} from "@/constants/navigation";

interface SitemapLink {
  label: string;
  /** For the links written here; the shared nav links come translated already. */
  labelBn?: string;
  href: string;
}

interface SitemapSection {
  titleKey: string;
  links: SitemapLink[];
}

/** An area page lives at /buy/<slug> and /rent/<slug>; "All areas" has no rent twin. */
const areaSlug = (href: string) => href.replace(/^\/buy\//, "");

/**
 * The site map reads like a printed index: a plain heading, then its links in a
 * single list, with the headings set in columns. No cards, no boxes.
 */
export function SitemapScreen() {
  const { t, language } = useTranslation();
  const { isPhone, isTablet, containerMaxWidth } = useResponsive();
  const columns = isPhone ? 1 : isTablet ? 2 : 3;
  const { data: allGuides } = usePropertyGuides({ limit: 200 });
  const portalGuides = (allGuides?.items ?? []).filter((guide) => guide.origin === "api");

  const areas = LOCATION_LINKS.filter((loc) => loc.href.startsWith("/buy/"));

  const sections: SitemapSection[] = [
    {
      titleKey: "sitemap.buySection",
      links: [
        { label: "Search homes for sale", labelBn: "বিক্রির বাড়ি খুঁজুন", href: "/buy" },
        { label: "Commercial properties for sale", labelBn: "বিক্রির বাণিজ্যিক প্রপার্টি", href: "/buy?type=commercial" },
        { label: "New developments", labelBn: "নতুন প্রকল্প", href: "/buy?condition=new" },
        { label: t("footer.verifiedListings"), href: "/buy?is_verified=true" },
        { label: "Recently sold property prices", labelBn: "সম্প্রতি বিক্রি হওয়া প্রপার্টির দাম", href: "/buy?status=sold" },
        { label: "Recently rented properties", labelBn: "সম্প্রতি ভাড়া হওয়া প্রপার্টি", href: "/rent?status=rented" },
      ],
    },
    {
      titleKey: "sitemap.rentSection",
      links: [
        { label: "Search homes for rent", labelBn: "ভাড়ার বাড়ি খুঁজুন", href: "/rent" },
        { label: "Short-let & serviced apartments", labelBn: "স্বল্পমেয়াদি ও সার্ভিসড অ্যাপার্টমেন্ট", href: "/rent?subtype=short-let" },
        ...(STUDENT_ACCOMMODATION_HREF ? [{ label: t("mess.nav"), href: STUDENT_ACCOMMODATION_HREF }] : []),
        ...(BILLBOARDS_ENABLED ? [{ label: t("billboard.nav"), href: "/billboards" }] : []),
        { label: t("parking.navLong"), href: PARKING_HREF },
      ],
    },
    {
      titleKey: "sitemap.areasSaleSection",
      links: [
        { label: t("footer.allAreas"), href: "/areas" },
        ...areas.map((loc) => ({ label: t(loc.labelKey), href: loc.href })),
      ],
    },
    {
      titleKey: "sitemap.areasRentSection",
      links: areas.map((loc) => ({ label: t(loc.labelKey), href: `/rent/${areaSlug(loc.href)}` })),
    },
    {
      titleKey: "sitemap.resourcesSection",
      links: [
        ...RESOURCE_LINKS.map((res) => ({ label: t(res.labelKey), href: res.href })),
        { label: "Instant Property Valuation", labelBn: "তাৎক্ষণিক প্রপার্টি মূল্যায়ন", href: "/instant-valuation" },
      ],
    },
    {
      titleKey: "sitemap.legalSection",
      links: [
        { label: "Property Guides & Legal Advice Hub", labelBn: "প্রপার্টি ও আইনি গাইড", href: "/guides" },
        { label: "Namzari & Mutation Guide", labelBn: "নামজারি গাইড", href: "/guides/namzari-mutation-bangladesh-guide" },
        { label: "Katha, Bigha, Decimal & Sqft", labelBn: "কাঠা, বিঘা, শতাংশ ও বর্গফুট", href: "/guides/understanding-katha-bigha-decimal-sqft" },
        { label: "Dhaka Flat Registration Costs", labelBn: "ঢাকায় ফ্ল্যাট রেজিস্ট্রেশনের খরচ", href: "/guides/dhaka-flat-registration-costs-breakdown" },
        { label: "How to Verify a RAJUK-Approved Flat", labelBn: "রাজউক অনুমোদিত ফ্ল্যাট যাচাই", href: "/guides/rajuk-approved-flat-how-to-verify" },
        { label: "7 Things to Verify Before Buying Land", labelBn: "জমি কেনার আগে ৭টি যাচাই", href: "/guides/7-things-to-verify-before-buying-land-bangladesh" },
        { label: "BDS Survey Checklist for Landowners", labelBn: "জমির মালিকদের জন্য বিডিএস জরিপ চেকলিস্ট", href: "/guides/bds-survey-bangladesh-land-record-checklist" },
        { label: "Same Flat or Land Sold Twice: Double Sale Fraud", labelBn: "একই জমি বা ফ্ল্যাট বারবার বিক্রির প্রতারণা", href: "/guides/double-sale-property-fraud-dhaka-mutation-guide" },
        { label: "Check Your Namjari Application Status Online", labelBn: "নামজারি আবেদনের অবস্থা অনলাইনে দেখুন", href: "/guides/namjari-application-status-check-online" },
        { label: "Pay Land Tax (Khajna) Online", labelBn: "অনলাইনে খাজনা দেওয়ার নিয়ম", href: "/guides/land-tax-khajna-online-payment-ldtax" },
        { label: "Porcha vs Khatian: The Difference", labelBn: "পর্চা আর খতিয়ানের পার্থক্য", href: "/guides/porcha-vs-khatian-difference" },
        { label: "How to Verify Khatian", labelBn: "খতিয়ান যাচাই", href: "/guides/how-to-verify-khatian-cs-sa-rs-bs" },
        { label: "Buying a Plot or Land: The Steps in Order", labelBn: "প্লট বা জমি কেনার ধাপ", href: "/guides/buy-plot-land-bangladesh-checklist" },
        { label: "Shop and Office Space Rent in Dhaka", labelBn: "ঢাকায় দোকান ও অফিস ভাড়া", href: "/guides/shop-office-space-rent-dhaka" },
        { label: "Garage and Car Parking Rent in Dhaka", labelBn: "ঢাকায় গ্যারেজ ও পার্কিং ভাড়া", href: "/guides/garage-car-parking-rent-dhaka" },
        { label: "Billboard and Outdoor Ad Space Rent", labelBn: "বিলবোর্ড ও আউটডোর বিজ্ঞাপনের জায়গা ভাড়া", href: "/guides/billboard-advertising-space-rent-dhaka" },
        ...LAW_GUIDE_SUMMARIES.map((guide) => ({ label: getLocalizedGuideTitle(guide, language), href: guide.href })),
        // Guides posted from the Content Portal, once the API has answered. The
        // first render lists the bundled ones only, in the HTML and in the
        // browser alike, so the page hydrates cleanly.
        ...portalGuides.map((guide) => ({ label: getLocalizedGuideTitle(guide, language), href: guide.href })),
      ],
    },
    {
      titleKey: "sitemap.companySection",
      links: [
        ...HOMENET_LINKS.map((item) => ({ label: t(item.labelKey), href: item.href })),
        ...PROFESSIONAL_LINKS.map((item) => ({ label: t(item.labelKey), href: item.href })),
        ...LEGAL_LINKS.map((item) => ({ label: t(item.labelKey), href: item.href })),
        { label: t("footer.deleteAccount"), href: "/delete-account" },
      ],
    },
  ];

  return (
    <AppChrome active={undefined}>
      <View style={[styles.container, { maxWidth: containerMaxWidth }]}>
        <Text accessibilityRole="header" aria-level={1} style={[styles.title, isPhone && styles.titlePhone]}>
          {t("sitemap.title")}
        </Text>

        <View style={styles.sections}>
          {sections.filter((section) => section.links.length > 0).map((section) => (
            <View key={section.titleKey} style={{ width: `${100 / columns}%`, paddingRight: isPhone ? 0 : 32 }}>
              <Text accessibilityRole="header" aria-level={2} style={styles.sectionTitle}>
                {t(section.titleKey as never)}
              </Text>
              {section.links.map((link) => (
                <AppLink
                  key={`${section.titleKey}-${link.href}-${link.label}`}
                  href={link.href}
                  style={[styles.linkRow, webPointer]}
                >
                  <Text style={[styles.linkText, language === "bn" && styles.linkTextBn]}>
                    {language === "bn" && link.labelBn ? link.labelBn : link.label}
                  </Text>
                </AppLink>
              ))}
            </View>
          ))}
        </View>
      </View>
    </AppChrome>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: layout.gutter,
    paddingTop: 40,
    paddingBottom: 64,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 32,
    lineHeight: 40,
    color: colorTokens.ink,
    marginBottom: 32,
  },
  titlePhone: { fontSize: 26, lineHeight: 32, marginBottom: 24 },
  sections: { flexDirection: "row", flexWrap: "wrap", rowGap: 40 },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    lineHeight: 24,
    color: colorTokens.ink,
    marginBottom: 8,
  },
  linkRow: { minHeight: 44, justifyContent: "center" },
  linkText: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colorTokens.brandText },
  linkTextBn: { lineHeight: 26 },
});
