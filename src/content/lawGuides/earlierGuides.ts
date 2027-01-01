import type { PropertyGuide } from "@/features/news/types/news";
import { OFFICES, SOURCES } from "./sources";
import type { GuideSource } from "@/features/news/types/news";

const official = (title: string, publisher: string, url: string, titleBn?: string, publisherBn?: string): GuideSource => ({
  title,
  publisher,
  url,
  kind: "official",
  ...(titleBn ? { titleBn } : {}),
  ...(publisherBn ? { publisherBn } : {}),
});
const article = (title: string, publisher: string, url: string, author?: string): GuideSource => ({
  title,
  publisher,
  url,
  kind: "article",
  ...(author ? { author } : {}),
});

const MINISTRY = "Ministry of Land";
const MINISTRY_BN = "ভূমি মন্ত্রণালয়";
const landPortal = official("Land services portal", MINISTRY, "https://land.gov.bd", "ভূমিসেবা পোর্টাল", MINISTRY_BN);
const mutationPortal = official("e-Mutation portal", MINISTRY, "https://mutation.land.gov.bd", "ই-নামজারি পোর্টাল", MINISTRY_BN);
const taxPortal = official("Land development tax portal", MINISTRY, "https://ldtax.gov.bd", "ভূমি উন্নয়ন কর পোর্টাল", MINISTRY_BN);
const recordsPortal = official("Land records and maps service (DLRMS)", MINISTRY, "https://dlrms.land.gov.bd", "ভূমি রেকর্ড ও ম্যাপ সেবা (ডিএলআরএমএস)", MINISTRY_BN);
const financeAct2022 = official(
  "Finance Act, 2022, Schedule I (stamp duty)",
  "Laws of Bangladesh, Ministry of Law",
  "http://bdlaws.minlaw.gov.bd/act-1409/act-chapter-print-2323.html",
  "অর্থ আইন, ২০২২, প্রথম তফসিল (স্ট্যাম্প শুল্ক)",
  "লজ অব বাংলাদেশ, আইন মন্ত্রণালয়",
);

export type GuideCredits = Pick<PropertyGuide, "sources" | "confirmWith" | "related">;

/**
 * Sources and the office to check with, for the guides whose text is in
 * curatedGuides.ts. A guide left out here is HomeNet's own practical advice
 * with no outside source to credit, and its page says that instead.
 */
export const EARLIER_GUIDES: Record<string, GuideCredits> = {
  "7-things-to-verify-before-buying-land-bangladesh": {
    sources: [
      SOURCES.tpa,
      recordsPortal,
      mutationPortal,
      taxPortal,
      article("Land buying checks (video)", "Facebook", "https://www.facebook.com/reel/1820826665855432/", "UkilBari"),
      article(
        "5 Questions to Ask Before Buying Property in Bangladesh",
        "The Daily Star",
        "https://www.thedailystar.net/supplements/your-property-guru/news/5-questions-ask-buying-property-bangladesh-4100156",
        "Rakibul Hasan Sanjer",
      ),
    ],
    confirmWith: OFFICES.acland,
    related: ["property-fraud-bangladesh-how-to-avoid", "how-to-verify-khatian-cs-sa-rs-bs", "land-deed-registration-time-limit-bangladesh"],
  },
  "bds-survey-bangladesh-land-record-checklist": {
    sources: [
      official(
        "What landowners should do during a survey",
        "Department of Land Records and Surveys",
        "https://dlrs.gov.bd/pages/static-pages/6922dc9c933eb65569e11412",
        "জরিপকালে ভূমি মালিকের করণীয়",
        "ভূমি রেকর্ড ও জরিপ অধিদপ্তর",
      ),
      SOURCES.tpa,
      recordsPortal,
      taxPortal,
      article("BDS survey (video)", "Facebook", "https://www.facebook.com/reel/2676877299401146/", "Aminul Islam Jewel"),
    ],
    confirmWith: OFFICES.acland,
    related: ["how-to-verify-khatian-cs-sa-rs-bs", "inherited-property-partition-deed-bangladesh", "land-development-tax-rules-bangladesh"],
  },
  "namzari-mutation-bangladesh-guide": {
    sources: [
      mutationPortal,
      article("Applicant can pay e-mutation fee online", "Bangladesh Sangbad Sangstha (BSS)", "https://www.bssnews.net/news/25997"),
    ],
    confirmWith: OFFICES.acland,
    related: ["land-deed-registration-time-limit-bangladesh", "land-development-tax-rules-bangladesh", "inherited-property-partition-deed-bangladesh"],
  },
  "how-to-verify-khatian-cs-sa-rs-bs": {
    sources: [
      recordsPortal,
      landPortal,
      official(
        "First Appeal 191 of 2017",
        "Supreme Court of Bangladesh, High Court Division",
        "https://supremecourt.gov.bd/resources/documents/1520646_First_Appea_No.191_of_2017.pdf",
        "ফার্স্ট আপিল ১৯১/২০১৭",
        "বাংলাদেশ সুপ্রিম কোর্ট, হাইকোর্ট বিভাগ",
      ),
      official(
        "Civil Revision 2098 of 2007",
        "Supreme Court of Bangladesh, High Court Division",
        "https://supremecourt.gov.bd/resources/documents/77972_CivilRevision_2098of2007.pdf",
        "সিভিল রিভিশন ২০৯৮/২০০৭",
        "বাংলাদেশ সুপ্রিম কোর্ট, হাইকোর্ট বিভাগ",
      ),
      article("Survey and Settlement Operations", "Banglapedia", "https://en.banglapedia.org/index.php/Survey_and_Settlement_Operations"),
      article(
        "Journey of digital land survey officially begins in Bangladesh",
        "Bangladesh Post",
        "https://bangladeshpost.net/posts/journey-of-digital-land-survey-officially-begins-in-bangladesh-117865",
      ),
      article("Warning about forged land documents (Bangla)", "bdnews24.com", "https://bangla.bdnews24.com/bangladesh/c1bb8c1e3fb6"),
    ],
    confirmWith: OFFICES.acland,
    related: ["7-things-to-verify-before-buying-land-bangladesh", "namzari-mutation-bangladesh-guide", "property-fraud-bangladesh-how-to-avoid"],
  },
  "dhaka-flat-registration-costs-breakdown": {
    sources: [
      SOURCES.ita,
      SOURCES.regact,
      financeAct2022,
      article(
        "Govt to double gain tax on land, flat registration",
        "The Business Standard",
        "https://www.tbsnews.net/economy/budget/govt-double-gain-tax-land-flat-registration-638738",
      ),
    ],
    confirmWith: OFFICES.subreg,
    related: ["property-registration-tax-finance-act-2026", "selling-property-bangladesh-documents-checklist", "land-deed-registration-time-limit-bangladesh"],
  },
  "bangladesh-rent-advance-law-tenant-rights": {
    sources: [SOURCES.rent],
    confirmWith: OFFICES.rentctl,
    related: ["house-rent-control-act-1991-bangladesh", "house-rent-receipt-rules-bangladesh", "rental-agreement-bangladesh-what-to-include"],
  },
  "dhaka-flat-rent-checklist-before-signing": {
    confirmWith: OFFICES.rentctl,
    related: ["rental-agreement-bangladesh-what-to-include", "bangladesh-rent-advance-law-tenant-rights", "dhaka-tenant-police-registration-cims-form"],
  },
  "rajuk-approved-flat-how-to-verify": {
    sources: [SOURCES.buildact, SOURCES.rajukact],
    confirmWith: OFFICES.rajuk,
    related: ["building-without-approved-plan-fire-clearance", "rajuk-act-2026-what-changed", "developer-flat-buyer-rights-real-estate-act-2010"],
  },
  "baina-nama-agreement-to-sell-bangladesh": {
    sources: [SOURCES.regact, SOURCES.tpa],
    confirmWith: OFFICES.subreg,
    related: ["land-deed-registration-time-limit-bangladesh", "property-fraud-bangladesh-how-to-avoid", "selling-property-bangladesh-documents-checklist"],
  },
  "buy-plot-land-bangladesh-checklist": {
    sources: [SOURCES.regact],
    confirmWith: OFFICES.subreg,
    related: ["baina-nama-agreement-to-sell-bangladesh", "unapproved-housing-project-plot-check", "land-deed-registration-time-limit-bangladesh"],
  },
  "heba-gift-deed-vs-sale-deed-bangladesh": {
    sources: [SOURCES.regact, SOURCES.tpa, SOURCES.tpa26],
    confirmWith: OFFICES.subreg,
    related: ["lifetime-use-property-gift-law-2026", "inherited-property-partition-deed-bangladesh", "land-deed-registration-time-limit-bangladesh"],
  },
  "buying-vs-renting-apartment-dhaka": {
    sources: [SOURCES.rent, SOURCES.regact, financeAct2022],
    confirmWith: OFFICES.lawyer,
    related: ["bangladesh-home-loan-limit-2026", "dhaka-flat-registration-costs-breakdown", "house-rent-control-act-1991-bangladesh"],
  },
  "dhaka-apartment-buyer-inspection-checklist": {
    confirmWith: OFFICES.rajuk,
    related: ["rajuk-approved-flat-how-to-verify", "developer-flat-buyer-rights-real-estate-act-2010", "building-without-approved-plan-fire-clearance"],
  },
  "direct-listing-saves-broker-commission-dhaka": {
    confirmWith: OFFICES.subreg,
    related: ["selling-property-bangladesh-documents-checklist", "landlord-checklist-renting-out-flat-bangladesh", "direct-owner-vs-broker-bangladesh"],
  },
};
