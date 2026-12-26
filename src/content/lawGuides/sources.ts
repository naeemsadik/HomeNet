import type { GuideOffice, GuideSource } from "@/features/news/types/news";

/** The official site for Acts of Parliament. Over http on purpose: its https address gave no page when these were checked. */
const act = (id: number, title: string, titleBn: string): GuideSource => ({
  title,
  titleBn,
  publisher: "Laws of Bangladesh, Ministry of Law",
  publisherBn: "লজ অব বাংলাদেশ, আইন মন্ত্রণালয়",
  url: `http://bdlaws.minlaw.gov.bd/act-${id}.html`,
  kind: "official",
});

const article = (title: string, publisher: string, url: string, author?: string): GuideSource => ({
  title,
  publisher,
  url,
  kind: "article",
  ...(author ? { author } : {}),
});

/** Every page a guide is based on. Add one only after reading it. */
export const SOURCES = {
  rent: act(748, "House Rent Control Act, 1991", "বাড়ী ভাড়া নিয়ন্ত্রণ আইন, ১৯৯১"),
  cantt: act(332, "Cantonments Rent Restriction Act, 1963", "ক্যান্টনমেন্টস রেন্ট রেস্ট্রিকশন অ্যাক্ট, ১৯৬৩"),
  receipt: act(292, "Rent Receipt Ordinance, 1959", "রেন্ট রিসিট অর্ডিন্যান্স, ১৯৫৯"),
  tpa: act(48, "Transfer of Property Act, 1882", "সম্পত্তি হস্তান্তর আইন, ১৮৮২"),
  tpa26: act(1735, "Transfer of Property (Amendment) Act, 2026", "সম্পত্তি হস্তান্তর (সংশোধন) আইন, ২০২৬"),
  regact: act(90, "Registration Act, 1908", "রেজিস্ট্রেশন আইন, ১৯০৮"),
  rea: act(1055, "Real Estate Development and Management Act, 2010", "রিয়েল এস্টেট উন্নয়ন ও ব্যবস্থাপনা আইন, ২০১০"),
  landcrime: act(1454, "Land Crime Prevention and Remedy Act, 2023", "ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন, ২০২৩"),
  landreform: act(1455, "Land Reform Act, 2023", "ভূমি সংস্কার আইন, ২০২৩"),
  ldt: act(1449, "Land Development Tax Act, 2023", "ভূমি উন্নয়ন কর আইন, ২০২৩"),
  poa: act(1104, "Power of Attorney Act, 2012", "পাওয়ার অব অ্যাটর্নি আইন, ২০১২"),
  sat: act(241, "State Acquisition and Tenancy Act, 1950", "রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইন, ১৯৫০"),
  mflo: act(305, "Muslim Family Laws Ordinance, 1961", "মুসলিম পারিবারিক আইন অধ্যাদেশ, ১৯৬১"),
  acq: act(1220, "Acquisition and Requisition of Immovable Property Act, 2017", "স্থাবর সম্পত্তি অধিগ্রহণ ও হুকুমদখল আইন, ২০১৭"),
  buildact: act(254, "Building Construction Act, 1952", "ইমারত নির্মাণ আইন, ১৯৫২"),
  fire: act(900, "Fire Prevention and Extinction Act, 2003", "অগ্নি প্রতিরোধ ও নির্বাপণ আইন, ২০০৩"),
  hotel: act(1154, "Bangladesh Hotel and Restaurant Act, 2014", "বাংলাদেশ হোটেল ও রেস্তোরাঁ আইন, ২০১৪"),
  farmland: act(1679, "Land Use Control and Agricultural Land Protection Act, 2026", "ভূমি ব্যবহার নিয়ন্ত্রণ ও কৃষিভূমি সুরক্ষা আইন, ২০২৬"),
  rajukact: act(1696, "Rajdhani Unnayan Kartripakkha (RAJUK) Act, 2026", "রাজধানী উন্নয়ন কর্তৃপক্ষ আইন, ২০২৬"),
  bbra: act(1695, "Bangladesh Building Regulatory Authority Act, 2026", "বাংলাদেশ বিল্ডিং রেগুলেটরি কর্তৃপক্ষ আইন, ২০২৬"),
  spatial: act(1660, "Spatial Planning Act, 2026", "স্থানিক পরিকল্পনা আইন, ২০২৬"),
  gas26: act(1681, "Bangladesh Gas (Amendment) Act, 2026", "বাংলাদেশ গ্যাস (সংশোধন) আইন, ২০২৬"),
  solar: act(1747, "Special Solar Power Installation Act, 2026", "বিশেষ সৌরবিদ্যুৎ স্থাপন আইন, ২০২৬"),
  fin26: act(1725, "Finance Act, 2026", "অর্থ আইন, ২০২৬"),
  ita: act(1429, "Income Tax Act, 2023, as amended", "আয়কর আইন, ২০২৩ (সংশোধনীসহ)"),
  gifttax: act(743, "Gift Tax Act, 1990", "দানকর আইন, ১৯৯০"),
  rajukrules: {
    title: "Dhaka Metropolitan Building Construction Rules, 2025 (notice)",
    titleBn: "ঢাকা মহানগর ইমারত নির্মাণ বিধিমালা, ২০২৫ (নোটিশ)",
    publisher: "RAJUK",
    publisherBn: "রাজউক",
    url: "https://rajuk.gov.bd/pages/notices/695ba58935ce18e1c05b03bf",
    kind: "official",
  },
  bhclondon: {
    title: "Power of Attorney",
    publisher: "Bangladesh High Commission, London",
    publisherBn: "বাংলাদেশ হাইকমিশন, লন্ডন",
    url: "https://bhclondon.org.uk/power-of-attorney",
    kind: "official",
  },
  cgdubai: {
    title: "Power of Attorney (PoA)",
    publisher: "Consulate General of Bangladesh, Dubai",
    publisherBn: "বাংলাদেশ কনস্যুলেট জেনারেল, দুবাই",
    url: "https://bcgdubai.gov.bd/power-of-attorney-poa/",
    kind: "official",
  },
  tbsdncc: article(
    "Renting in Dhaka? These New Rules Change Everything",
    "The Business Standard",
    "https://www.tbsnews.net/bangladesh/what-new-rules-has-dhaka-north-set-house-rent-and-tenants-1339231",
  ),
  dsdncc: article(
    "No rent hike in 2 years, tenants must have access to roof and main gate",
    "The Daily Star",
    "https://www.thedailystar.net/news/bangladesh/news/no-rent-hike-2-years-tenants-must-have-access-roof-and-main-gate-4086366",
  ),
  tbscims: article(
    "Dhaka residents urged to register with CIMS to help strengthen public safety",
    "The Business Standard",
    "https://www.tbsnews.net/bangladesh/dmp-urges-dhaka-residents-register-cims-help-strengthen-public-safety-1498876",
  ),
  tbsagree: article(
    "Explainer: How to draft a proper flat or house rental agreement in Bangladesh",
    "The Business Standard",
    "https://www.tbsnews.net/explainer/explainer-how-draft-proper-flat-or-house-rental-agreement-bangladesh-1263016",
    "Ariful Islam",
  ),
  tbsrogue: article(
    "Rogue realtors deceive buyers of land and money",
    "The Business Standard",
    "https://www.tbsnews.net/node/335575",
    "Rezaul Karim",
  ),
  tbsdap: article(
    "How much taller will Dhaka's buildings get under revised DAP?",
    "The Business Standard",
    "https://www.tbsnews.net/node/1265636",
  ),
  feloan: article(
    "Bangladesh raises home-loan cap to Tk 40 million",
    "The Financial Express",
    "https://thefinancialexpress.com.bd/trade/bangladesh-raises-home-loan-cap-to-tk-40-million",
  ),
  feresch: article(
    "Housing loan rescheduling rules relaxed",
    "The Financial Express",
    "https://today.thefinancialexpress.com.bd/last-page/housing-loan-rescheduling-rules-relaxed-1770574309",
  ),
  fedeal: article(
    "Concluding clean deal in purchasing land",
    "The Financial Express",
    "https://thefinancialexpress.com.bd/reviews/concluding-clean-deal-in-purchasing-land-1572444815",
  ),
  dsfraud: article(
    "Preventing land-related fraud through digitalisation",
    "The Daily Star",
    "https://www.thedailystar.net/law-our-rights/law-vision/news/preventing-land-related-fraud-through-digitalisation-4022746",
    "M. Aysha Rahman",
  ),
} satisfies Record<string, GuideSource>;

const LAWS_SITE = "http://bdlaws.minlaw.gov.bd";

/** Where a reader can check the current position. `name` follows "confirm the latest position with". */
export const OFFICES = {
  rentctl: {
    name: "the Rent Controller for your area. The full Act is on the Laws of Bangladesh website",
    nameBn: "আপনার এলাকার ভাড়া নিয়ন্ত্রক। পুরো আইনটি লজ অব বাংলাদেশ ওয়েবসাইটে আছে",
    url: SOURCES.rent.url,
  },
  lawyer: {
    name: "a property lawyer, and read the current Act on the Laws of Bangladesh website",
    nameBn: "একজন সম্পত্তিবিষয়ক আইনজীবী। আইনের হালনাগাদ পাঠ লজ অব বাংলাদেশ ওয়েবসাইটে আছে",
    url: LAWS_SITE,
  },
  bdlaws: { name: "the Laws of Bangladesh website", nameBn: "লজ অব বাংলাদেশ ওয়েবসাইট", url: LAWS_SITE },
  dncc: {
    name: "your Dhaka North City Corporation zonal office",
    nameBn: "ঢাকা উত্তর সিটি কর্পোরেশনের আঞ্চলিক কার্যালয়",
    url: "https://dncc.gov.bd",
  },
  cantt: {
    name: "your Cantonment Board office. The full Act is on the Laws of Bangladesh website",
    nameBn: "আপনার ক্যান্টনমেন্ট বোর্ড কার্যালয়। পুরো আইনটি লজ অব বাংলাদেশ ওয়েবসাইটে আছে",
    url: SOURCES.cantt.url,
  },
  dmp: { name: "your local police station or Dhaka Metropolitan Police", nameBn: "আপনার থানা বা ঢাকা মহানগর পুলিশ (ডিএমপি)", url: "https://dmp.gov.bd" },
  rajuk: {
    name: "RAJUK, or the development authority for your area outside Dhaka",
    nameBn: "রাজউক, আর ঢাকার বাইরে হলে আপনার এলাকার উন্নয়ন কর্তৃপক্ষ",
    url: "https://rajuk.gov.bd",
  },
  localauth: {
    name: "the authority that approves building plans in your area (RAJUK in Dhaka)",
    nameBn: "আপনার এলাকার নকশা অনুমোদনকারী কর্তৃপক্ষ (ঢাকায় রাজউক)",
    url: "https://rajuk.gov.bd",
  },
  bb: { name: "your bank and Bangladesh Bank", nameBn: "আপনার ব্যাংক ও বাংলাদেশ ব্যাংক", url: "https://www.bb.org.bd" },
  mission: {
    name: "the Bangladesh mission where you will sign, and the Ministry of Foreign Affairs",
    nameBn: "যে বাংলাদেশ মিশনে সই করবেন সেটি, আর পররাষ্ট্র মন্ত্রণালয়",
    url: "https://mofa.gov.bd",
  },
  subreg: {
    name: "the Sub-registry office for the area where the property is",
    nameBn: "সম্পত্তি যে এলাকায়, সেখানকার সাব-রেজিস্ট্রি অফিস",
    url: "https://rd.gov.bd",
  },
  acland: { name: "the AC Land office of your upazila or circle", nameBn: "আপনার উপজেলা বা সার্কেলের এসিল্যান্ড অফিস", url: "https://land.gov.bd" },
  dc: { name: "the Deputy Commissioner's office of your district", nameBn: "আপনার জেলা প্রশাসকের কার্যালয়", url: "https://bangladesh.gov.bd" },
  nbr: { name: "the National Board of Revenue or a tax adviser", nameBn: "জাতীয় রাজস্ব বোর্ড (এনবিআর) বা একজন কর পরামর্শক", url: "https://nbr.gov.bd" },
  ldtax: { name: "your Union or Pouro land office, or the land tax portal", nameBn: "আপনার ইউনিয়ন বা পৌর ভূমি অফিস, অথবা ভূমি উন্নয়ন কর পোর্টাল", url: "https://ldtax.gov.bd" },
  gasco: {
    name: "your gas distribution company (Titas in Dhaka). The full Act is on the Laws of Bangladesh website",
    nameBn: "আপনার গ্যাস বিতরণ কোম্পানি (ঢাকায় তিতাস)। পুরো আইনটি লজ অব বাংলাদেশ ওয়েবসাইটে আছে",
    url: SOURCES.gas26.url,
  },
  powerco: { name: "your electricity distribution company or the Power Division", nameBn: "আপনার বিদ্যুৎ বিতরণ কোম্পানি বা বিদ্যুৎ বিভাগ", url: "https://powerdivision.gov.bd" },
} satisfies Record<string, GuideOffice>;
