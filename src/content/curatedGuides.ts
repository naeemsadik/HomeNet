import type { PropertyGuide } from "@/features/news/types/news";
import { LAW_GUIDE_SUMMARIES } from "./lawGuides";

/**
 * Curated property and legal guides for Bangladesh.
 *
 * Serves as:
 * 1. Initial content for HomeNet's guides & insights.
 * 2. Instant zero-latency fallback whenever backend `/v1/guides` is unavailable.
 *
 * Rules for this file:
 * - Credit "HomeNet Team". Never invent a desk, specialist or credential.
 * - Any statutory fee, tax or rate needs the fee disclaimer, a cited source,
 *   and `updatedAt` set to the date the figure was last checked. Rates change
 *   with every Finance Act.
 */
const EARLIER_PROPERTY_GUIDES: PropertyGuide[] = [
  {
    id: "guide-land-seven-checks",
    slug: "7-things-to-verify-before-buying-land-bangladesh",
    category: "Legal",
    topics: ["buysell"],
    title: "Buying Land in Bangladesh? Check These 7 Things Before You Pay",
    seoTitle: "7 Checks Before Buying Land in Bangladesh",
    titleBn: "জমি কেনার টাকা দেওয়ার আগে এই ৭টি জিনিস দেখে নিন",
    excerpt:
      "Deed, khatian, namjari, khajna, mouza map, possession and NEC. See what each one tells you, where to check it, and when to walk away.",
    excerptBn:
      "দলিল, খতিয়ান, নামজারি, খাজনা, নকশা, দখল আর দায়মুক্তি সনদ। কোনটা কোথায় যাচাই করবেন, কী দেখলে আর এগোবেন না, সহজ করে লেখা।",
    readTime: "5 min read",
    imageUrl: null,
    publishedAt: "2026-12-14T06:00:00.000Z",
    href: "/guides/7-things-to-verify-before-buying-land-bangladesh",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    video: {
      platform: "facebook",
      originalUrl: "https://www.facebook.com/reel/1820826665855432/",
      embedUrl:
        "https://www.facebook.com/plugins/video.php?height=476&href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1820826665855432%2F&show_text=false&width=267&t=0",
      aspectRatio: "9:16",
      creatorName: "UkilBari",
      creatorNameBn: "উকিলবাড়ি",
      creatorUrl: "https://ukilbari.com",
      durationLabel: "0:21",
    },
    // "Buying" also lists it under the videos on /resources/buyer-guides.
    tags: ["Buying", "Land", "Khatian", "Mutation", "Deed"],
    tagsBn: ["জমি কেনা", "দলিল", "খতিয়ান", "নামজারি", "দখল"],
    contentMarkdown: `
A lot of land trouble starts when a buyer pays first and checks later. UkilBari's 21-second video above lists seven things to look at before you pay. Below, we explain what each one tells you and where to check it.

Don't rely on any one paper. Lay all seven side by side and see if they describe the same plot and the same owner.

## 1. Deed (দলিল, Dolil)

This is the registered document that made the seller the owner. Ask to see the original. Then ask for the older deeds behind it, called বায়া দলিল, and follow the land from one owner to the next.

- Get a certified copy from the Sub-Registry office and compare it with the seller's original.
- Names, plot number, land area and boundaries should match in every deed.

**Stop if** you are shown only photocopies, or a deed in the middle is missing and nobody can say why.

## 2. Khatian (খতিয়ান)

A khatian is the land record made during a government survey. You will hear four names: CS, SA, RS and BS, which many people in cities call the City Jorip. Read them oldest to newest and match the owners with the deeds.

Look hardest at the latest one. [Section 53C of the Transfer of Property Act](https://bdlaws.minlaw.gov.bd/act-print-48/section-print-25437.html) says a sale is void if the seller's name is not in the latest khatian. If the seller inherited the land, the name of the person they inherited from is also accepted.

- Search the record at [dlrms.land.gov.bd](https://dlrms.land.gov.bd) or take a certified copy.
- A khatian does not replace the deed. Our [khatian guide](/guides/how-to-verify-khatian-cs-sa-rs-bs) covers each survey.

## 3. Mutation (নামজারি, Namjari)

After land changes hands, mutation puts the new owner's name in the government record. The seller should have a mutation khatian in their own name, with the DCR receipt.

- Check the case at [mutation.land.gov.bd](https://mutation.land.gov.bd) or at the AC Land office.
- If the land is inherited, ask who the other heirs are and whether they have divided their shares.

**Stop if** the mutation is still in someone else's name. The steps are in our [namjari guide](/guides/namzari-mutation-bangladesh-guide).

## 4. Land tax (খাজনা, Khajna)

Ask for the latest tax receipt, the দাখিলা. Check the owner's name and plot number on it, and see that no year is unpaid.

- You can check at [ldtax.gov.bd](https://ldtax.gov.bd) or at the Union or Pourashava land office.
- Paying tax does not make someone the owner, so don't accept a receipt as proof by itself.

## 5. Mouza map (নকশা, Noksha)

The papers may be fine and the land you were shown may still be a different plot. The mouza map settles that. It shows where each plot number (দাগ নম্বর) sits.

- Take the map to the land with a surveyor (আমিন) you hired yourself.
- Measure the plot. Check its edges and the road to it against the map and the deed.

## 6. Possession (দখল, Dokhol)

Go and see who is using the land. If someone else lives there, farms it or has fenced it, there may be a dispute that no paper mentions.

- Visit more than once, and go at least once without the seller.
- Talk to the neighbours and the tea stall nearby. Ask whose land it is and whether there has been any trouble over it.

**Stop if** anyone else says the land is theirs, even if they have no papers in hand. Let a lawyer look into it first.

## 7. Non-encumbrance certificate (দায়মুক্তি সনদ, NEC)

You get this from the Sub-Registry office. It tells you whether a mortgage, sale or other deed was registered on the land during the years you searched.

It **does not show court cases** or injunctions. It can also miss a bank loan where the owner only left the original deeds with the bank.

- Ask a lawyer to search the local courts separately.
- See the original deeds with your own eyes. If the seller can't show them, ask who has them.

## Before you pay

- Owner's name, plot number and land area should be the same in every paper.
- Don't pay on someone's word. If you give a deposit, do it with a registered [baina-nama](/guides/baina-nama-agreement-to-sell-bangladesh) and pay through a bank.
- Show the papers to a lawyer you chose, not one the seller suggests.
- After you buy, take possession and file namjari at once. Our guide on [how the same flat or land gets sold twice](/guides/double-sale-property-fraud-dhaka-mutation-guide) explains why.

---

> **Please note:** This guide is for general information and is not legal advice. Land rules change and every plot has its own history, so talk to a land lawyer before you pay. The video is by [UkilBari](https://ukilbari.com) and plays from Facebook. HomeNet wrote the article.
    `.trim(),
    contentMarkdownBn: `
আগে টাকা দিয়ে পরে কাগজ দেখতে গিয়ে অনেকেই জমি নিয়ে ঝামেলায় পড়েন। উকিলবাড়ির ২১ সেকেন্ডের ভিডিওটিতে সাতটি জিনিসের কথা বলা হয়েছে, যেগুলো টাকা দেওয়ার আগেই দেখে নেওয়া দরকার। কোনটা দেখে কী বুঝবেন আর কোথায় যাচাই করবেন, নিচে একে একে লিখেছি।

একটা কাগজ ঠিক আছে দেখেই ভরসা করবেন না। সাতটাই পাশাপাশি রেখে মিলিয়ে দেখুন, সব জায়গায় একই জমি আর একই মালিকের কথা আছে কি না।

## ১. দলিল

যে রেজিস্ট্রি দলিলে বিক্রেতা জমির মালিক হয়েছেন, সেটার মূল কপি দেখতে চান। এরপর চান আগের দলিলগুলো, মানে বায়া দলিল। জমিটা কার কাছ থেকে কার কাছে এসেছে, তাতে পুরো হিসাবটা পাওয়া যায়।

- সাব-রেজিস্ট্রি অফিস থেকে দলিলের সার্টিফায়েড কপি তুলে মূল দলিলের সঙ্গে মেলান।
- নাম, দাগ নম্বর, জমির পরিমাণ আর চৌহদ্দি সব দলিলে এক হতে হবে।

**থেমে যান, যদি** শুধু ফটোকপি দেখানো হয়, কিংবা মাঝের কোনো দলিল নেই আর কেউ তার কারণ বলতে পারে না।

## ২. খতিয়ান

সরকারি জরিপে জমির যে রেকর্ড তৈরি হয়, সেটাই খতিয়ান। সিএস, এসএ, আরএস আর বিএস, এই চারটা নাম শুনবেন। শহরে বিএসকে অনেকে সিটি জরিপ বলেন। পুরোনোটা থেকে শুরু করে নতুনটা পর্যন্ত দেখুন, আর দলিলের মালিকদের সঙ্গে নাম মেলান।

সবচেয়ে ভালো করে দেখবেন সর্বশেষ খতিয়ানটা। [সম্পত্তি হস্তান্তর আইনের ৫৩সি ধারায়](https://bdlaws.minlaw.gov.bd/act-print-48/section-print-25437.html) বলা আছে, সর্বশেষ খতিয়ানে বিক্রেতার নাম না থাকলে সেই বিক্রি বাতিল। ওয়ারিশ সূত্রে পাওয়া জমি হলে, যাঁর কাছ থেকে পেয়েছেন তাঁর নাম থাকলেও চলবে।

- [dlrms.land.gov.bd](https://dlrms.land.gov.bd) সাইটে খতিয়ান খুঁজে দেখুন, নয়তো সার্টিফায়েড কপি তুলুন।
- খতিয়ান থাকলেই দলিলের কাজ হয়ে যায় না। কোন জরিপ কী, জানতে পড়ুন আমাদের [খতিয়ান গাইড](/guides/how-to-verify-khatian-cs-sa-rs-bs)।

## ৩. নামজারি (মিউটেশন)

জমি হাতবদল হলে সরকারি রেকর্ডে নতুন মালিকের নাম তুলতে হয়। এটাই নামজারি। বিক্রেতার কাছে নিজের নামের নামজারি খতিয়ান আর ডিসিআর থাকার কথা।

- [mutation.land.gov.bd](https://mutation.land.gov.bd) সাইটে বা এসি ল্যান্ড অফিসে গিয়ে মিলিয়ে নিন।
- জমি ওয়ারিশ সূত্রে পাওয়া হলে জিজ্ঞেস করুন, আর কে কে ওয়ারিশ আছেন, ভাগ-বণ্টন হয়েছে কি না।

**থেমে যান, যদি** নামজারি এখনো অন্য কারও নামে থাকে। কীভাবে নামজারি হয়, তা আছে আমাদের [নামজারি গাইডে](/guides/namzari-mutation-bangladesh-guide)।

## ৪. খাজনা ও দাখিলা

শেষবার খাজনা দেওয়ার রসিদ, মানে দাখিলাটা দেখুন। মালিকের নাম আর দাগ নম্বর ঠিক আছে কি না, কোনো বছরের খাজনা বাকি আছে কি না মিলিয়ে নিন।

- [ldtax.gov.bd](https://ldtax.gov.bd) সাইটে, কিংবা ইউনিয়ন বা পৌর ভূমি অফিসে খোঁজ নিতে পারেন।
- খাজনা দিলেই কেউ জমির মালিক হয়ে যান না। তাই শুধু দাখিলা দেখে মালিকানা ধরে নেবেন না।

## ৫. মৌজা নকশা

কাগজপত্র সব ঠিক, অথচ আপনাকে দেখানো হয়েছে অন্য জমি, এমনও হয়। কোন দাগ নম্বরের জমি কোথায়, সেটা বোঝা যায় মৌজা নকশা দেখে।

- নকশা হাতে নিয়ে জমিতে যান। আমিন ঠিক করবেন আপনি নিজে, বিক্রেতা নয়।
- জমিটা মাপান। সীমানা আর ঢোকার রাস্তা নকশা ও দলিলের সঙ্গে মেলে কি না দেখুন।

## ৬. সরেজমিন দখল

জমিতে গিয়ে দেখুন এখন কে আছে। অন্য কেউ ঘর তুলে থাকলে, চাষ করলে বা বেড়া দিয়ে রাখলে বুঝবেন ঝামেলা থাকতে পারে, কাগজে তার কোনো উল্লেখ না-ও থাকতে পারে।

- একবার গিয়ে শেষ করবেন না। অন্তত একবার বিক্রেতাকে না জানিয়ে যান।
- পাশের বাড়ির লোক আর মোড়ের চায়ের দোকানে কথা বলুন। জমিটা কার, এ নিয়ে কখনো ঝামেলা হয়েছে কি না, জিজ্ঞেস করুন।

**থেমে যান, যদি** অন্য কেউ জমিটা নিজের বলে দাবি করেন, হাতে কাগজ না থাকলেও। আগে আইনজীবীকে দিয়ে বিষয়টা দেখান।

## ৭. দায়মুক্তি সনদ (NEC)

এটা পাবেন সাব-রেজিস্ট্রি অফিসে। যে কয় বছরের তল্লাশি দেবেন, তার মধ্যে জমিটা বন্ধক দেওয়া, বিক্রি করা বা অন্য কোনো দলিল রেজিস্ট্রি হয়েছে কি না, সেটা জানা যায়।

তবে এই সনদে **মামলা বা আদালতের নিষেধাজ্ঞার কথা থাকে না**। মালিক যদি শুধু মূল দলিল ব্যাংকে জমা রেখে লোন নিয়ে থাকেন, সেটাও ধরা না পড়তে পারে।

- জমি নিয়ে মামলা আছে কি না, উকিল দিয়ে আদালতে আলাদা করে খোঁজ নিন।
- মূল দলিল নিজের চোখে দেখুন। দেখাতে না পারলে জিজ্ঞেস করুন, দলিল এখন কার কাছে।

## টাকা দেওয়ার আগে

- মালিকের নাম, দাগ নম্বর আর জমির পরিমাণ সব কাগজে এক আছে কি না, আরেকবার মেলান।
- মুখের কথায় টাকা দেবেন না। বায়না করলে [বায়নানামা](/guides/baina-nama-agreement-to-sell-bangladesh) রেজিস্ট্রি করে নিন, টাকা দিন ব্যাংকের মাধ্যমে।
- কাগজ দেখান আপনার নিজের ঠিক করা উকিলকে। বিক্রেতার চেনা উকিলের কথায় ভরসা করবেন না।
- কেনার পর সঙ্গে সঙ্গে দখল নিন আর নামজারি করুন। কেন, তা আছে [একই জমি বা ফ্ল্যাট বারবার বিক্রির প্রতারণা](/guides/double-sale-property-fraud-dhaka-mutation-guide) লেখায়।

---

> **জেনে রাখুন:** লেখাটা সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়। নিয়ম বদলায়, একেক জমির অবস্থাও একেক রকম। তাই টাকা দেওয়ার আগে জমিজমার কাজ বোঝেন এমন একজন আইনজীবীর সঙ্গে কথা বলুন। ভিডিওটি [উকিলবাড়ির](https://ukilbari.com), চলে ফেসবুক থেকে। লেখাটা হোমনেটের।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-bds-survey-checklist",
    slug: "bds-survey-bangladesh-land-record-checklist",
    category: "Legal",
    title: "BDS Survey Warning for Landowners: 8 Steps to Keep Your Land Record Right",
    seoTitle: "BDS Survey Checklist for Bangladesh Landowners",
    seoDescription:
      "BDS jorip is re-recording your land. Gather CS, SA, RS and BS khatians, mark the boundary, check the draft khatian and file a rule 30 objection in time.",
    titleBn: "বিডিএস জরিপ সতর্কবার্তা: জমির রেকর্ড ঠিক রাখতে ৮টি কাজ",
    excerpt:
      "The Bangladesh Digital Survey is writing a new khatian for your land. Get your papers in order, check the draft against your deeds, and object within the 30 days if it is wrong.",
    excerptBn:
      "বিডিএস জরিপে আপনার জমির নতুন খতিয়ান তৈরি হচ্ছে। কাগজপত্র গুছিয়ে রাখুন, খসড়া খতিয়ান দলিলের সঙ্গে মিলিয়ে দেখুন, ভুল পেলে ৩০ দিনের মধ্যে আপত্তি দিন।",
    readTime: "6 min read",
    imageUrl: null,
    publishedAt: "2026-12-24T06:00:00.000Z",
    href: "/guides/bds-survey-bangladesh-land-record-checklist",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    video: {
      platform: "facebook",
      originalUrl: "https://www.facebook.com/reel/2676877299401146/",
      embedUrl:
        "https://www.facebook.com/plugins/video.php?height=476&href=https%3A%2F%2Fwww.facebook.com%2Freel%2F2676877299401146%2F&show_text=false&width=267&t=0",
      aspectRatio: "9:16",
      // The name and page Facebook's own player shows for this reel.
      creatorName: "Aminul Islam Jewel",
      creatorNameBn: "আমিনুল ইসলাম জুয়েল",
      creatorUrl: "https://www.facebook.com/aminul.jewel.9",
      durationLabel: "0:56",
    },
    // "Selling" lists it under the videos on /resources/seller-guides.
    tags: ["Selling", "Land", "BDS Survey", "Khatian", "Objection"],
    tagsBn: ["জমি বিক্রি", "বিডিএস জরিপ", "খতিয়ান", "আপত্তি", "জমির রেকর্ড"],
    faq: [
      {
        question: "How long do I have to object to a draft BDS khatian?",
        answer:
          "After attestation, DLRS keeps the draft map and record open for public inspection for 30 days. Objections are filed in that window under rule 30 of the Tenancy Rules, 1955. Dates differ by mouza, so go by the notice from your survey camp or settlement office.",
        questionBn: "খসড়া বিডিএস খতিয়ানে আপত্তি দেওয়ার সময় কত দিন?",
        answerBn:
          "তসদিকের পর ডিএলআরএস খসড়া নকশা আর রেকর্ড ৩০ দিন সবার দেখার জন্য খোলা রাখে। আপত্তি দিতে হয় এই সময়ের মধ্যেই, প্রজাস্বত্ব বিধিমালা ১৯৫৫-এর ৩০ বিধিতে। একেক মৌজায় তারিখ একেক রকম, তাই জরিপ ক্যাম্প বা সেটেলমেন্ট অফিসের বিজ্ঞপ্তি দেখে নিন।",
      },
      {
        question: "Who hears an appeal against a BDS objection decision?",
        answer:
          "The Settlement Officer, under rule 31 of the Tenancy Rules, 1955. You file it on the set form with a certified copy of the objection order.",
        questionBn: "আপত্তির রায়ের বিরুদ্ধে আপিল কে শোনেন?",
        answerBn:
          "সেটেলমেন্ট অফিসার, প্রজাস্বত্ব বিধিমালা ১৯৫৫-এর ৩১ বিধিতে। নির্দিষ্ট ফরমে, আপত্তি মামলার রায়ের সার্টিফায়েড নকলসহ আপিল দাখিল করতে হয়।",
      },
      {
        question: "Do I have to pay for the field porcha?",
        answer:
          "No. DLRS hands out the field porcha free at the bujharat and attestation stages. Pay survey fees only against a DCR receipt.",
        questionBn: "মাঠ পর্চার জন্য কি টাকা দিতে হয়?",
        answerBn:
          "না। বুঝারত আর তসদিকের সময় ডিএলআরএস মাঠ পর্চা বিনা পয়সায় দেয়। জরিপের কোনো ফি দিলে ডিসিআর রসিদ নিয়ে দিন।",
      },
      {
        question: "Can a BDS khatian be corrected after final publication?",
        answer:
          "A clerical mistake or a fraudulent entry can still be raised with the Zonal Settlement Officer. A dispute over who owns the land can go to the Land Survey Tribunal. Talk to a land lawyer before you file anything.",
        questionBn: "চূড়ান্ত প্রকাশনার পর কি বিডিএস খতিয়ান সংশোধন করা যায়?",
        answerBn:
          "করণিক ভুল বা প্রতারণামূলক এন্ট্রি হলে জোনাল সেটেলমেন্ট অফিসারের কাছে আবেদন করা যায়। জমির মালিকানা নিয়ে বিরোধ হলে সেটা যেতে পারে ভূমি জরিপ ট্রাইব্যুনালে। কিছু দাখিলের আগে জমিজমার আইনজীবীর সঙ্গে কথা বলুন।",
      },
    ],
    contentMarkdown: `
The video above lists eight things to do while the BDS survey runs in your area. Below we go through them one by one, with the rule each one rests on. If you plan to sell, it matters even more: a buyer's lawyer will look for your name in the latest khatian before anything else.

# What is the BDS survey?

BDS stands for Bangladesh Digital Survey. The Department of Land Records and Surveys (DLRS) is measuring each mouza again and writing a new khatian and map for it. Once that record is final, it is the one everyone goes by. A mistake is far easier to fix while the survey is still open than after it ends.

The survey moves in stages: public notice, measurement (kistwar), writing up owners (khanapuri), handing out the field porcha (bujharat), attestation (tasdik), draft publication, objections, appeals and final publication. Each step below belongs to one of them.

# What should you do before the survey team comes?

## 1. Have you collected every khatian: CS, SA, RS and BS?

Pull out the record from each survey that covered your land. In cities the BS is often called the City jorip. Lay them out from oldest to newest and follow the owner's name down to you. Our [khatian guide](/guides/how-to-verify-khatian-cs-sa-rs-bs) explains what each one is. If one is missing, look it up on [dlrms.land.gov.bd](https://dlrms.land.gov.bd) or apply for a certified copy.

## 2. Do you have the original deed, and the bia deeds behind it?

The amin writes down owners from the records, the deeds and who holds the land. Keep your own registered deed and the earlier deeds (bia dolil) that show how the land came down to the person who sold it to you. Photocopies are fine for checking at home. Take the originals when an officer asks to see them.

## 3. Are your namjari khatian and land tax dakhila up to date?

The namjari (mutation) khatian shows the government record has already moved to your name. The dakhila is the receipt for land development tax. If either is old or missing, fix that first. See our [namjari guide](/guides/namzari-mutation-bangladesh-guide) and [ldtax.gov.bd](https://ldtax.gov.bd).

## 4. Do the dag number and land area match in every paper?

Put the khatians, deeds and namjari side by side and compare the dag number and the area. One wrong digit in a dag number can put your land on someone else's record. Write every mismatch on a sheet of paper. You will want to show it to the amin.

## 5. Have you marked the boundary on the land?

DLRS asks owners to mark their ail and boundaries before measurement starts. Put boundary posts wherever the line is not obvious. If a neighbour disagrees about the line, try to settle it before the team arrives, because the map is drawn from what they see on the ground.

# What should you do while the team is on your land?

## 6. Will you be there for the field survey with the right information?

Be there yourself, or send someone who knows the land and has the papers. During khanapuri the team writes down the owner's name, share and area. At bujharat you get a field porcha, free of charge. Read every line of it. If something is wrong, fill in the dispute form and hand it to the amin there and then. The halka officer hears it.

Pay only fees that come with a DCR receipt. DLRS says any payment outside a DCR is not allowed.

# What happens when the draft BDS khatian comes out?

## 7. Have you checked the draft BDS khatian?

After attestation, the map and record stay open for public inspection for 30 days. This is the draft publication, or DP. Khatians get new numbers at this stage, so take your porcha to the DP camp, get your DP number and read the entry slowly: names, shares, dag numbers, area and land class.

## 8. If something is wrong, have you filed an objection in time?

Within those 30 days you can file an objection under rule 30 of the Tenancy Rules, 1955, on the set form with a court fee. The DLRS page mentions a 10 taka court fee, but ask the camp for the current amount before you file. Say exactly what is wrong and attach copies of your papers. The objection officer gives notice to both sides, hears them, and corrects the record if you are right.

If you disagree with that decision, you can appeal to the Settlement Officer under rule 31, with a certified copy of the objection order. After the appeals, the record goes to final publication under rule 33.

# What if you missed the window?

After final publication, a clerical mistake or a fraudulent entry can still be raised with the Zonal Settlement Officer. A dispute over who owns the land is another matter and can go to the Land Survey Tribunal. Talk to a land lawyer before you do anything.

# Planning to sell?

Under [section 53C of the Transfer of Property Act](https://bdlaws.minlaw.gov.bd/act-print-48/section-print-25437.html), a sale is void if the seller's name is not in the latest khatian. If the land came by inheritance, the name of the person it was inherited from is also accepted. A correct BDS record now saves you a stalled sale later. Buying instead? Read [how the same flat or land gets sold twice](/guides/double-sale-property-fraud-dhaka-mutation-guide). The checks a buyer will run are in [7 things to verify before buying land](/guides/7-things-to-verify-before-buying-land-bangladesh), and the rest of the selling steps are on [Seller Guides](/resources/seller-guides). More reading in [all guides](/guides).

---

> **Please note:** This guide is for general information and is not legal advice. Survey dates and camps differ from one mouza to the next, so ask your Upazila or Zonal Settlement Office, or the AC Land office, for your mouza's schedule. If the land is in dispute, talk to a land lawyer. The video is by [Aminul Islam Jewel (আমিনুল ইসলাম জুয়েল)](https://www.facebook.com/aminul.jewel.9) and plays from Facebook. HomeNet wrote the article. Steps and rules from [DLRS: what landowners should do during a survey](https://dlrs.gov.bd/pages/static-pages/6922dc9c933eb65569e11412).
    `.trim(),
    contentMarkdownBn: `
ভিডিওটিতে বিডিএস জরিপ চলার সময় জমির মালিকদের আটটা কাজের কথা বলা হয়েছে। নিচে একে একে লিখেছি, সঙ্গে প্রতিটার পেছনের নিয়মটাও। জমি বিক্রির কথা ভাবলে এটা আরও জরুরি, কারণ ক্রেতার উকিল সবার আগে দেখবেন সর্বশেষ খতিয়ানে আপনার নাম আছে কি না।

# বিডিএস জরিপ কী?

বিডিএস মানে বাংলাদেশ ডিজিটাল সার্ভে। ভূমি রেকর্ড ও জরিপ অধিদপ্তর (ডিএলআরএস) প্রতিটা মৌজা নতুন করে মেপে নতুন খতিয়ান আর নকশা তৈরি করছে। রেকর্ড চূড়ান্ত হয়ে গেলে সবাই সেটাই মানবে। জরিপ চলার সময় ভুল ঠিক করানো সহজ, শেষ হয়ে গেলে অনেক কঠিন।

জরিপ হয় ধাপে ধাপে: বিজ্ঞপ্তি, কিস্তোয়ার (মাপজোখ), খানাপুরী, বুঝারত, তসদিক, খসড়া প্রকাশনা, আপত্তি, আপিল আর চূড়ান্ত প্রকাশনা। নিচের প্রতিটা কাজ এর কোনো একটা ধাপের সঙ্গে মেলে।

# জরিপ দল আসার আগে কী করবেন?

## ১. সিএস, এসএ, আরএস আর বিএস, সব খতিয়ান কি হাতে আছে?

আপনার জমি যে যে জরিপে এসেছে, প্রতিটার খতিয়ান বের করুন। শহরে বিএসকে অনেকে সিটি জরিপ বলেন। পুরোনোটা থেকে নতুনটা পর্যন্ত সাজিয়ে মালিকের নাম ধরে ধরে আপনার নাম পর্যন্ত আসুন। কোনটা কী, তা আছে আমাদের [খতিয়ান গাইডে](/guides/how-to-verify-khatian-cs-sa-rs-bs)। কোনোটা না পেলে [dlrms.land.gov.bd](https://dlrms.land.gov.bd) সাইটে খুঁজুন, নয়তো সার্টিফায়েড কপির আবেদন করুন।

## ২. মূল দলিল আর বায়া দলিল কি মিলিয়ে দেখেছেন?

আমিন মালিকের নাম লেখেন রেকর্ড, দলিল আর দখল দেখে। নিজের রেজিস্ট্রি দলিলের পাশাপাশি আগের দলিলগুলোও রাখুন, মানে বায়া দলিল, যাতে বোঝা যায় জমিটা কার হাত ঘুরে আপনার কাছে এসেছে। বাসায় মেলানোর জন্য ফটোকপি চলে। কর্মকর্তা দেখতে চাইলে মূল কপি নিয়ে যান।

## ৩. নামজারি খতিয়ান আর খাজনার দাখিলা কি হালনাগাদ?

নামজারি খতিয়ান দেখায়, সরকারি রেকর্ডে জমি আপনার নামে উঠেছে। দাখিলা হলো ভূমি উন্নয়ন কর দেওয়ার রসিদ। কোনোটা পুরোনো হলে বা হারিয়ে গেলে আগে সেটা ঠিক করুন। দেখুন আমাদের [নামজারি গাইড](/guides/namzari-mutation-bangladesh-guide) আর [ldtax.gov.bd](https://ldtax.gov.bd)।

## ৪. দাগ নম্বর আর জমির পরিমাণ কি সব কাগজে এক?

খতিয়ান, দলিল আর নামজারি পাশাপাশি রেখে দাগ নম্বর আর পরিমাণ মেলান। দাগ নম্বরে একটা অঙ্ক ভুল হলেই আপনার জমি অন্যের রেকর্ডে চলে যেতে পারে। যেখানে যেখানে অমিল পাবেন, একটা কাগজে টুকে রাখুন। আমিনকে দেখাতে কাজে লাগবে।

## ৫. জমির সীমানা কি চিহ্নিত করেছেন?

মাপজোখ শুরুর আগেই ডিএলআরএস মালিকদের আইল আর সীমানা চিহ্নিত করে রাখতে বলে। যেখানে সীমানা বোঝা যায় না, সেখানে সীমানা খুঁটি পুঁতে দিন। পাশের জমির মালিকের সঙ্গে সীমানা নিয়ে মতভেদ থাকলে দল আসার আগেই মিটিয়ে নেওয়ার চেষ্টা করুন, কারণ নকশা আঁকা হয় মাঠে যা দেখা যায় তা দেখে।

# মাঠ জরিপের সময় কী করবেন?

## ৬. মাঠ জরিপে কি নিজে থেকে সঠিক তথ্য দিচ্ছেন?

নিজে থাকুন। না পারলে এমন কাউকে পাঠান, যিনি জমিটা চেনেন আর কাগজপত্র সঙ্গে রাখেন। খানাপুরীতে মালিকের নাম, অংশ আর পরিমাণ লেখা হয়। বুঝারতে আপনাকে মাঠ পর্চা দেওয়া হবে, বিনা পয়সায়। প্রতিটা লাইন পড়ুন। ভুল থাকলে নির্দিষ্ট ডিসপুট ফরম পূরণ করে তখনই আমিনের কাছে জমা দিন। হল্কা অফিসার শুনানি করে নিষ্পত্তি করবেন।

ফি দেবেন শুধু ডিসিআর রসিদ নিয়ে। ডিএলআরএস নিজেই বলছে, ডিসিআর ছাড়া কোনো লেনদেন চলবে না।

# খসড়া বিডিএস খতিয়ান বের হলে কী করবেন?

## ৭. খসড়া বিডিএস খতিয়ান কি যাচাই করেছেন?

তসদিকের পর নকশা আর রেকর্ড ৩০ দিন সবার দেখার জন্য খোলা থাকে। এটাই খসড়া প্রকাশনা, সংক্ষেপে ডিপি। এ সময় খতিয়ানের নম্বর বদলে যায়, তাই পর্চা নিয়ে ডিপি ক্যাম্পে গিয়ে নতুন ডিপি নম্বরটা জেনে নিন। তারপর ধীরেসুস্থে পড়ুন: নাম, অংশ, দাগ নম্বর, পরিমাণ আর জমির শ্রেণি।

## ৮. ভুল থাকলে কি নির্ধারিত সময়ের মধ্যে আপত্তি দাখিল করেছেন?

ওই ৩০ দিনের মধ্যে প্রজাস্বত্ব বিধিমালা ১৯৫৫-এর ৩০ বিধিতে আপত্তি দাখিল করা যায়, নির্দিষ্ট ফরমে, কোর্ট ফি লাগিয়ে। ডিএলআরএসের পাতায় ১০ টাকার কোর্ট ফির কথা আছে, তবে জমা দেওয়ার আগে ক্যাম্পে চলতি ফি জেনে নিন। কী ভুল হয়েছে স্পষ্ট করে লিখুন, সঙ্গে কাগজের কপি দিন। আপত্তি অফিসার দুই পক্ষকে নোটিশ দিয়ে শুনানি করবেন, আপনার দাবি ঠিক হলে রেকর্ড সংশোধন করবেন।

সেই রায় মানতে না পারলে আপত্তি মামলার রায়ের নকল তুলে ৩১ বিধিতে সেটেলমেন্ট অফিসারের কাছে আপিল করতে পারেন। আপিলের পর ৩৩ বিধিতে রেকর্ডের চূড়ান্ত প্রকাশনা হয়।

# সময় পেরিয়ে গেলে কী হবে?

চূড়ান্ত প্রকাশনার পরও করণিক ভুল বা প্রতারণামূলক এন্ট্রি ধরা পড়লে জোনাল সেটেলমেন্ট অফিসারের কাছে আবেদন করা যায়। কিন্তু জমির মালিকানা নিয়ে বিরোধ হলে সেটা যেতে পারে ভূমি জরিপ ট্রাইব্যুনালে। কিছু করার আগে জমিজমার কাজ বোঝেন এমন একজন আইনজীবীর সঙ্গে কথা বলুন।

# শিগগির জমি বিক্রি করবেন?

[সম্পত্তি হস্তান্তর আইনের ৫৩সি ধারায়](https://bdlaws.minlaw.gov.bd/act-print-48/section-print-25437.html) বলা আছে, সর্বশেষ খতিয়ানে বিক্রেতার নাম না থাকলে সেই বিক্রি বাতিল। ওয়ারিশ সূত্রে পাওয়া জমি হলে, যাঁর কাছ থেকে পেয়েছেন তাঁর নাম থাকলেও চলবে। তাই এখনই বিডিএস রেকর্ড ঠিক করিয়ে রাখলে পরে বিক্রি আটকে যাবে না। কিনতে চাইলে পড়ুন [একই জমি বা ফ্ল্যাট বারবার বিক্রির প্রতারণা](/guides/double-sale-property-fraud-dhaka-mutation-guide)। ক্রেতা কী কী দেখবেন, তা আছে [জমি কেনার আগে ৭টি যাচাই](/guides/7-things-to-verify-before-buying-land-bangladesh) লেখায়। বিক্রির বাকি ধাপ পাবেন [বিক্রেতার গাইডে](/resources/seller-guides)। আরও পড়ুন [সব গাইড](/guides) পাতায়।

---

> **জেনে রাখুন:** লেখাটা সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়। একেক মৌজায় জরিপের তারিখ আর ক্যাম্প একেক রকম, তাই আপনার মৌজার সময়সূচি উপজেলা বা জোনাল সেটেলমেন্ট অফিস, কিংবা এসি ল্যান্ড অফিস থেকে জেনে নিন। জমি নিয়ে বিরোধ থাকলে জমিজমার আইনজীবীর সঙ্গে কথা বলুন। ভিডিওটি [আমিনুল ইসলাম জুয়েলের](https://www.facebook.com/aminul.jewel.9), চলে ফেসবুক থেকে। লেখাটা হোমনেটের। ধাপ আর বিধিগুলো নেওয়া [ডিএলআরএসের "জরিপকালে ভূমি মালিকের করণীয়"](https://dlrs.gov.bd/pages/static-pages/6922dc9c933eb65569e11412) পাতা থেকে।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-double-sale-fraud",
    slug: "double-sale-property-fraud-dhaka-mutation-guide",
    category: "Buying",
    title: "How the Same Flat or Land Gets Sold Twice in Dhaka, and How to Stop It",
    seoTitle: "Same Flat Sold Twice in Dhaka? Do Namjari Fast",
    seoDescription:
      "A seller can keep the old namjari porcha and sell your flat or land again. See why the sub-registry misses it, and how possession and namjari protect you.",
    titleBn: "ঢাকায় একই জমি বা ফ্ল্যাট বারবার বিক্রির প্রতারণা: ফাঁকটা কোথায়, বাঁচবেন কীভাবে",
    excerpt:
      "After a sale, the seller may still hold the old namjari porcha. If you wait to mutate, they can sell the same property again. Take possession and file namjari right away.",
    excerptBn:
      "বিক্রির পরও পুরোনো নামজারি পরচা বিক্রেতার হাতে থেকে যায়। আপনি নামজারিতে দেরি করলে একই সম্পত্তি আবার বিক্রি হতে পারে। কেনার পরপরই দখল নিন, নামজারি করুন।",
    readTime: "5 min read",
    imageUrl: null,
    publishedAt: "2026-12-24T09:00:00.000Z",
    href: "/guides/double-sale-property-fraud-dhaka-mutation-guide",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    video: {
      platform: "facebook",
      originalUrl: "https://www.facebook.com/reel/1837861797366143/",
      embedUrl:
        "https://www.facebook.com/plugins/video.php?height=476&href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1837861797366143%2F&show_text=false&width=267&t=0",
      aspectRatio: "9:16",
      // The page Facebook's own player names for this reel.
      creatorName: "Alamin Islam Deed Services",
      creatorNameBn: "আলামিন ইসলাম ডিড সার্ভিসেস",
      creatorUrl: "https://www.facebook.com/AlaminIslamDeedServices",
      durationLabel: "2:24",
    },
    tags: ["Buying", "Fraud", "Mutation", "Possession", "Deed"],
    tagsBn: ["জমি কেনা", "প্রতারণা", "নামজারি", "দখল", "দলিল"],
    faq: [
      {
        question: "How can the same flat or land be sold twice in Dhaka?",
        answer:
          "The seller keeps the old namjari porcha after the sale, or pulls a fresh certified copy of it. Until the buyer mutates the property, the government record still shows the seller as owner, so the same paper can be shown to a second buyer.",
        questionBn: "ঢাকায় একই ফ্ল্যাট বা জমি দুবার বিক্রি হয় কীভাবে?",
        answerBn:
          "বিক্রির পরও পুরোনো নামজারি পরচা বিক্রেতার হাতে থাকে, নয়তো তিনি নতুন করে সার্টিফাইড কপি তুলে নেন। ক্রেতা নামজারি না করা পর্যন্ত সরকারি রেকর্ডে বিক্রেতাই মালিক থাকেন, তাই একই কাগজ দেখিয়ে আরেকজনের কাছে বিক্রি করা যায়।",
      },
      {
        question: "Why doesn't the sub-registry stop a second sale?",
        answer:
          "Sub-Registrars move between offices, and no officer can recall every deed registered for every plot. The office registers the deed in front of it. Checking past sales falls to the buyer, through a search and a non-encumbrance certificate.",
        questionBn: "সাব-রেজিস্ট্রি অফিস দ্বিতীয় বিক্রি আটকায় না কেন?",
        answerBn:
          "সাব-রেজিস্ট্রারদের বদলির চাকরি, আর কোনো কর্মকর্তার পক্ষেই প্রতিটা দাগের প্রতিটা দলিল মনে রাখা সম্ভব নয়। অফিস সামনে আসা দলিলটাই রেজিস্ট্রি করে। আগে বিক্রি হয়েছে কি না, সেটা তল্লাশি আর দায়মুক্তি সনদ দিয়ে ক্রেতাকেই দেখতে হয়।",
      },
      {
        question: "What happens if I delay namjari after buying?",
        answer:
          "The seller can sell the same property again. If the second buyer applies for namjari first, the AC Land office may find only the seller's name in its record and grant mutation to them. You may still win in court, but that can take years and a lot of money.",
        questionBn: "কেনার পর নামজারিতে দেরি করলে কী হতে পারে?",
        answerBn:
          "বিক্রেতা একই সম্পত্তি আবার বিক্রি করতে পারেন। দ্বিতীয় ক্রেতা আগে নামজারির আবেদন করলে এসি ল্যান্ড অফিস রেকর্ডে শুধু বিক্রেতার নাম পেয়ে তাঁর নামেই নামজারি দিয়ে দিতে পারে। আদালতে আপনি হয়তো জিতবেন, কিন্তু তাতে বছরের পর বছর আর অনেক টাকা চলে যায়।",
      },
      {
        question: "What should I do right after buying a flat or land?",
        answer:
          "Take possession the same day, apply for namjari at mutation.land.gov.bd or the AC Land office as soon as the deed is registered, then pay land tax in your own name and keep every receipt.",
        questionBn: "ফ্ল্যাট বা জমি কেনার পরপরই কী করব?",
        answerBn:
          "সেদিনই দখল নিন। দলিল রেজিস্ট্রি হলেই mutation.land.gov.bd সাইটে বা এসি ল্যান্ড অফিসে নামজারির আবেদন করুন। তারপর নিজের নামে খাজনা দিন, প্রতিটা রসিদ রেখে দিন।",
      },
    ],
    contentMarkdown: `
You bought a flat, registered the deed and paid in full. A year later someone else turns up with a deed for the same flat. It happens in Dhaka more often than people think, and it nearly always comes through one gap. The video above explains it in under two and a half minutes. Here is the same warning in writing, with what to do about it.

# How does the same flat or land get sold twice?

The seller's old namjari porcha does not vanish when they sell. The paper stays with them, and they can pull a fresh certified copy whenever they like. Until you mutate the property, the government record still shows the seller as owner. That old porcha is what a dishonest seller puts in front of the next buyer.

# Why doesn't the sub-registry catch it?

Sub-Registrars hold transferable posts and move from office to office. Even one who stays put cannot remember every deed registered for every plot. The office registers the deed placed in front of it. Checking for an earlier sale is the buyer's job, through a search (tallashi) and a non-encumbrance certificate. What that certificate shows, and what it misses, is in our [7 things to verify before buying land](/guides/7-things-to-verify-before-buying-land-bangladesh).

# What happens if you delay namjari?

Say you buy and register, but leave namjari for later. The seller sells the same property to a second buyer, who applies for namjari first. The AC Land office looks at its record, finds the seller's name and not yours, and may grant mutation to the second buyer. Now there are two deeds, and the government record sits with the wrong one.

There is a second reason to hurry. Under [section 53C of the Transfer of Property Act](https://bdlaws.minlaw.gov.bd/act-print-48/section-print-25437.html), a sale needs the seller's name in the latest khatian. While you have not mutated, the seller's name is still there, so a second sale looks clean on paper.

# If the law is on your side, why is it still a problem?

Once the seller sold to you, they had nothing left to sell, so the second deed should not beat yours. But a court decides that, and land cases in Bangladesh can run for years. You keep paying a lawyer and turning up to hearings, and someone else may be living in the flat the whole time.

# What if the property is also mortgaged to a bank?

Some sellers also take a bank loan against the same property, often by leaving the original deed with the bank. Then the bank has a claim too, and a fight between two buyers and a seller becomes a fight with a lender as well. A non-encumbrance certificate may not show a loan made that way. If the seller says the original deed is "with the bank", stop and get a written release from the bank before you pay anything.

# What should you do right after buying?

## 1. Take possession the same day

Move in or put your own lock on the door. For land, put up a fence or a signboard with your name. Tell the building society and the neighbours that the property has changed hands. A second buyer who comes to look will see someone already there.

## 2. Apply for namjari straight away

File at [mutation.land.gov.bd](https://mutation.land.gov.bd) or at the AC Land office as soon as the deed is registered, and keep the DCR receipt. The steps are in our [namjari guide](/guides/namzari-mutation-bangladesh-guide).

## 3. Pay land tax in your own name

Once namjari is done, pay land development tax at [ldtax.gov.bd](https://ldtax.gov.bd) and keep the dakhila. Each receipt in your name adds to the record that the property is yours.

## 4. Keep the originals safe and follow up

Keep the original deed, the bia deeds and the new namjari khatian somewhere safe. Check the namjari case until the new khatian is issued in your name.

# What should you check before you pay?

- Get a search and a non-encumbrance certificate from the sub-registry for the years that matter.
- See that the namjari is in the seller's name and the land tax is paid up.
- Ask the neighbours who lives there and whether anyone else has come asking about the property.

Buying land in an area under the new survey? Read our [BDS survey checklist](/guides/bds-survey-bangladesh-land-record-checklist) too. The rest of the buying steps are on [Buyer Guides](/resources/buyer-guides).

---

> **Please note:** This guide is for general information and is not legal advice. Check the records at the relevant Sub-Registry and AC Land office, and have a property lawyer look at the papers before you pay. The video plays from Facebook, and its creator is credited under the player. HomeNet wrote this article independently.
    `.trim(),
    contentMarkdownBn: `
ফ্ল্যাট কিনলেন, দলিল রেজিস্ট্রি করলেন, পুরো টাকাও দিলেন। বছরখানেক পর আরেকজন এসে একই ফ্ল্যাটের দলিল দেখালেন। ঢাকায় এমন ঘটনা যত ভাবেন তার চেয়ে বেশি ঘটে, আর প্রায় সবসময় একটা ফাঁক দিয়েই ঘটে। ওপরের ভিডিওতে আড়াই মিনিটের কম সময়ে সেটা বলা হয়েছে। নিচে একই কথা লিখে দিলাম, সঙ্গে কী করবেন সেটাও।

# একই ফ্ল্যাট বা জমি দুবার বিক্রি হয় কীভাবে?

বিক্রি হয়ে গেলেও বিক্রেতার পুরোনো নামজারি পরচা তো আর উধাও হয় না। কাগজটা তাঁর কাছেই থাকে, আর চাইলে যখন খুশি নতুন সার্টিফাইড কপি তুলতে পারেন। আপনি নামজারি না করা পর্যন্ত সরকারি রেকর্ডে বিক্রেতাই মালিক। অসৎ বিক্রেতা পরের ক্রেতাকে ওই পুরোনো পরচাই দেখান।

# সাব-রেজিস্ট্রি অফিস এটা ধরে না কেন?

সাব-রেজিস্ট্রারদের বদলির চাকরি, এক অফিস থেকে আরেক অফিসে যান। একই জায়গায় থাকলেও প্রতিটা দাগের প্রতিটা দলিল কারও মনে থাকে না। অফিস সামনে আসা দলিলটাই রেজিস্ট্রি করে। আগে বিক্রি হয়েছে কি না, তা দেখার দায় ক্রেতার, তল্লাশি আর দায়মুক্তি সনদ দিয়ে। এই সনদে কী থাকে আর কী থাকে না, লেখা আছে আমাদের [জমি কেনার আগে ৭টি যাচাই](/guides/7-things-to-verify-before-buying-land-bangladesh) গাইডে।

# নামজারিতে দেরি করলে কী হয়?

ধরুন, কিনলেন, রেজিস্ট্রিও করলেন, কিন্তু নামজারি পরে করবেন ভাবলেন। এর মধ্যে বিক্রেতা একই সম্পত্তি আরেকজনের কাছে বেচে দিলেন, আর তিনি আগে নামজারির আবেদন করলেন। এসি ল্যান্ড অফিস রেকর্ডে আপনার নাম পায় না, পায় বিক্রেতার নাম, তাই নামজারি দ্বিতীয় ক্রেতার নামেই হয়ে যেতে পারে। তখন দলিল দুটো, আর সরকারি রেকর্ড ভুল জনের পক্ষে।

তাড়াতাড়ি করার আরেকটা কারণ আছে। [সম্পত্তি হস্তান্তর আইনের ৫৩সি ধারা](https://bdlaws.minlaw.gov.bd/act-print-48/section-print-25437.html) বলছে, বিক্রির জন্য সর্বশেষ খতিয়ানে বিক্রেতার নাম থাকতে হবে। আপনি নামজারি না করলে সেখানে বিক্রেতার নামই থেকে যায়, তাই কাগজে-কলমে দ্বিতীয় বিক্রিটাও ঠিকঠাক দেখায়।

# আইন পক্ষে থাকলেও ঝামেলা কেন?

আপনার কাছে বেচার পর বিক্রেতার হাতে বেচার মতো আর কিছু ছিল না, তাই দ্বিতীয় দলিল আপনার দলিলকে হারানোর কথা নয়। কিন্তু সেটা ঠিক করবে আদালত, আর জমির মামলা এ দেশে বছরের পর বছর চলে। মামলার খরচ আর হাজিরার ঝামেলা চলতেই থাকে, এর মধ্যে হয়তো ফ্ল্যাটে অন্য কেউ থাকছেন।

# সম্পত্তি ব্যাংকে বন্ধক থাকলে?

কোনো কোনো বিক্রেতা একই সম্পত্তি বন্ধক রেখে ব্যাংক থেকে ঋণও নেন, অনেক সময় মূল দলিল ব্যাংকে জমা রেখে। তখন ব্যাংকেরও দাবি তৈরি হয়, আর ক্রেতা-বিক্রেতার ঝামেলায় একটা ঋণদাতা প্রতিষ্ঠানও জড়িয়ে যায়। এভাবে নেওয়া ঋণ দায়মুক্তি সনদে না-ও ধরা পড়তে পারে। বিক্রেতা যদি বলেন মূল দলিল "ব্যাংকে আছে", সেখানেই থামুন। টাকা দেওয়ার আগে ব্যাংকের লিখিত ছাড়পত্র নিন।

# কেনার পরপরই কী করবেন?

## ১. সেদিনই দখল নিন

উঠে পড়ুন, নয়তো দরজায় নিজের তালা লাগান। জমি হলে বেড়া দিন বা নিজের নামে সাইনবোর্ড টাঙান। বিল্ডিং সোসাইটি আর প্রতিবেশীদের জানিয়ে দিন যে মালিক বদলেছে। পরে কেউ দেখতে এলে বুঝবেন, এখানে কেউ আগেই আছেন।

## ২. দেরি না করে নামজারির আবেদন করুন

দলিল রেজিস্ট্রি হলেই [mutation.land.gov.bd](https://mutation.land.gov.bd) সাইটে বা এসি ল্যান্ড অফিসে আবেদন করুন, ডিসিআর রসিদ রেখে দিন। ধাপগুলো আছে আমাদের [নামজারি গাইডে](/guides/namzari-mutation-bangladesh-guide)।

## ৩. নিজের নামে খাজনা দিন

নামজারি হয়ে গেলে [ldtax.gov.bd](https://ldtax.gov.bd) সাইটে ভূমি উন্নয়ন কর দিন, দাখিলা রেখে দিন। আপনার নামের প্রতিটা রসিদ প্রমাণ করে, সম্পত্তিটা আপনার।

## ৪. মূল কাগজ যত্নে রাখুন, খোঁজ রাখুন

মূল দলিল, বায়া দলিল আর নতুন নামজারি খতিয়ান নিরাপদে রাখুন। নতুন খতিয়ান আপনার নামে না আসা পর্যন্ত নামজারি কেসের খোঁজ নিতে থাকুন।

# টাকা দেওয়ার আগে কী দেখবেন?

- দরকারি বছরগুলোর জন্য সাব-রেজিস্ট্রি অফিস থেকে তল্লাশি করান আর দায়মুক্তি সনদ নিন।
- নামজারি বিক্রেতার নামে আছে কি না, খাজনা বাকি আছে কি না, দেখে নিন।
- প্রতিবেশীদের জিজ্ঞেস করুন কে থাকেন, আর আগে কেউ এই সম্পত্তির খোঁজে এসেছিলেন কি না।

নতুন জরিপ চলছে এমন এলাকায় জমি কিনলে আমাদের [বিডিএস জরিপ চেকলিস্টটাও](/guides/bds-survey-bangladesh-land-record-checklist) পড়ে নিন। কেনার বাকি ধাপ পাবেন [ক্রেতার গাইডে](/resources/buyer-guides)।

---

> **জেনে রাখুন:** লেখাটা সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়। সংশ্লিষ্ট সাব-রেজিস্ট্রি অফিস আর এসি ল্যান্ড অফিসে রেকর্ড মিলিয়ে নিন, টাকা দেওয়ার আগে একজন প্রপার্টি আইনজীবীকে কাগজ দেখান। ভিডিওটি চলে ফেসবুক থেকে, নির্মাতার নাম দেওয়া আছে প্লেয়ারের নিচে। লেখাটা হোমনেট নিজে লিখেছে।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-namjari-status-check",
    slug: "namjari-application-status-check-online",
    category: "Legal",
    title: "How to Check Your Namjari Application Status Online",
    seoTitle: "Namjari Application Status Check Online (BD)",
    seoDescription:
      "Applied for namjari? Track it with the application ID from your SMS on mutation.land.gov.bd, know what each stage means, and what to do if it stalls.",
    titleBn: "নামজারি আবেদনের সর্বশেষ অবস্থা অনলাইনে কীভাবে দেখবেন",
    excerpt:
      "Your namjari application ID arrives by SMS. Use it on mutation.land.gov.bd to see where the case stands, from field report to hearing to the DCR fee.",
    excerptBn:
      "নামজারির আবেদন আইডি আসে এসএমএসে। সেটা দিয়ে mutation.land.gov.bd সাইটে দেখুন কেস কোথায় আছে: মাঠের প্রতিবেদন, শুনানি, না ডিসিআর ফির ধাপে।",
    readTime: "4 min read",
    imageUrl: null,
    publishedAt: "2026-12-24T12:00:00.000Z",
    href: "/guides/namjari-application-status-check-online",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Namzari", "Mutation", "Application Status", "AC Land", "DCR"],
    tagsBn: ["নামজারি", "আবেদন চেক", "সর্বশেষ অবস্থা", "এসি ল্যান্ড", "ডিসিআর"],
    faq: [
      {
        question: "How do I check my namjari application status?",
        answer:
          "Open mutation.land.gov.bd, choose your division and enter the application number that came by SMS when you applied. Keep your NID number ready, since the form has a field for it. The case then shows the stage it has reached.",
        questionBn: "নামজারি আবেদনের অবস্থা কীভাবে দেখব?",
        answerBn: "mutation.land.gov.bd সাইটে গিয়ে বিভাগ বেছে নিন, তারপর আবেদনের সময় এসএমএসে পাওয়া আবেদন নম্বর দিন। এনআইডি নম্বরও হাতের কাছে রাখুন, ফরমে তার ঘর আছে। কেস কোন ধাপে আছে, এরপর দেখা যাবে।",
      },
      {
        question: "I lost the SMS with my application ID. What now?",
        answer:
          "Call the land services hotline 16122 or go to your AC Land office with your NID and the deed. Keep the ID somewhere safe this time, since every later step uses it.",
        questionBn: "আবেদন আইডির এসএমএস হারিয়ে ফেলেছি, এখন কী করব?",
        answerBn: "ভূমি সেবার হটলাইন ১৬১২২-এ ফোন করুন, নয়তো এনআইডি আর দলিল নিয়ে এসি ল্যান্ড অফিসে যান। এবার আইডিটা কোথাও লিখে রাখুন, পরের প্রতিটা ধাপে এটা লাগে।",
      },
      {
        question: "What fees are paid during namjari?",
        answer:
          "A Tk 20 court fee and a Tk 50 notice fee when you apply, then a Tk 1,100 DCR fee once the AC Land approves. Pay only through the portal or against a DCR receipt.",
        questionBn: "নামজারিতে কোন কোন ফি দিতে হয়?",
        answerBn: "আবেদনের সময় ২০ টাকা কোর্ট ফি আর ৫০ টাকা নোটিশ ফি, অনুমোদনের পর ১,১০০ টাকা ডিসিআর ফি। টাকা দিন শুধু পোর্টালে, নয়তো ডিসিআর রসিদ নিয়ে।",
      },
      {
        question: "My application has not moved for weeks. What can I do?",
        answer:
          "Check whether a hearing date or a request for papers was sent to you. If nothing was, visit the AC Land office with the application ID and ask which step it is waiting on.",
        questionBn: "কয়েক সপ্তাহ ধরে আবেদন একই জায়গায় আটকে আছে, কী করব?",
        answerBn: "শুনানির তারিখ বা কোনো কাগজ চেয়ে নোটিশ এসেছে কি না দেখুন। কিছু না এলে আবেদন আইডি নিয়ে এসি ল্যান্ড অফিসে গিয়ে জিজ্ঞেস করুন, কোন ধাপে আটকে আছে।",
      },
    ],
    contentMarkdown: `
You applied for namjari, got an SMS, and now you want to know what is happening. The good part: you do not have to visit the land office to find out. You can check online with the application ID from that SMS, your division and your NID number.

# Where do you check the status?

Go to [mutation.land.gov.bd](https://mutation.land.gov.bd), the Ministry of Land's e-mutation site. Under "See the latest status of an application" (*আবেদনের সর্বশেষ অবস্থা দেখুন*), choose the division where the land is, then enter the application number from the SMS you got when you applied. The form also has a field for your NID number and a security code. The case then shows the stage it has reached.

Keep that ID written down somewhere other than your phone. Every later step, including paying the DCR fee, uses it.

# What do the stages mean?

## 1. Application received

Your papers and the Tk 20 court fee and Tk 50 notice fee are in. The case now goes to the land office for your area.

## 2. Field verification

The union or circle land office (the tahsil office) checks the land and the papers on the ground, then sends a report to the AC Land. This is usually the slowest part. If the tahsildar calls, answer and keep the papers handy.

## 3. Hearing

The AC Land may call a hearing, where the parties show original documents. You get a date by notice. Missing it is one of the most common reasons a case stalls.

## 4. Approval and DCR fee

When the AC Land approves, an SMS arrives. Pay the Tk 1,100 DCR fee online: Tk 1,000 for the record correction and Tk 100 for the khatian.

## 5. Download the khatian and DCR

Download the QR-coded namjari khatian and the DCR from the portal. Print both and keep them with your deed.

# What if it is stuck?

First check whether you missed a notice: a hearing date, or a request for another paper. If nothing came, go to the AC Land office with the application ID and ask which step it is waiting on. For help on the phone, the land services hotline is 16122.

Never pay anyone outside the portal "to speed it up". A payment without a DCR receipt is not an official fee.

# Why the hurry matters

Until namjari is done, the government record still shows the seller as owner. That is the gap behind the same flat or land being sold twice, explained in [how the same flat or land gets sold twice](/guides/double-sale-property-fraud-dhaka-mutation-guide). The full application steps are in our [namjari guide](/guides/namzari-mutation-bangladesh-guide), and once it is done you can [pay land tax online in your own name](/guides/land-tax-khajna-online-payment-ldtax).

---

> **Please note:** This guide is for general information and is not legal advice. Portal screens and fees can change, so go by what mutation.land.gov.bd and your AC Land office show. Fees from the [e-mutation portal](https://mutation.land.gov.bd) and [BSS, 2 Nov 2021](https://www.bssnews.net/news/25997). Hotline from [land.gov.bd](https://land.gov.bd).
    `.trim(),
    contentMarkdownBn: `
নামজারির আবেদন করেছেন, এসএমএসও এসেছে, এখন জানতে চান কাজ কতদূর। ভালো খবর হলো, এটা জানতে ভূমি অফিসে দৌড়াতে হয় না। ওই এসএমএসের আবেদন আইডি, আপনার বিভাগ আর এনআইডি নম্বর দিয়ে অনলাইনেই দেখা যায়।

# কোথায় দেখবেন?

ভূমি মন্ত্রণালয়ের ই-নামজারি সাইট [mutation.land.gov.bd](https://mutation.land.gov.bd)-তে যান। "আবেদনের সর্বশেষ অবস্থা দেখুন" অংশে জমি যে বিভাগে সেটা বেছে নিন, তারপর আবেদনের সময় পাওয়া এসএমএসের আবেদন নম্বর দিন। ফরমে এনআইডি নম্বর আর একটা নিরাপত্তা কোডের ঘরও আছে। কেস কোন ধাপে আছে, এরপর দেখা যাবে।

আইডিটা শুধু ফোনে রাখবেন না, কোথাও লিখে রাখুন। ডিসিআর ফি দেওয়াসহ পরের প্রতিটা ধাপে এটা লাগে।

# কোন ধাপের মানে কী?

## ১. আবেদন জমা হয়েছে

কাগজপত্র আর ২০ টাকা কোর্ট ফি ও ৫০ টাকা নোটিশ ফি জমা হয়েছে। কেস এখন আপনার এলাকার ভূমি অফিসে যাবে।

## ২. মাঠপর্যায়ে তদন্ত

ইউনিয়ন বা সার্কেল ভূমি অফিস (তহশিল অফিস) সরেজমিনে জমি আর কাগজ দেখে এসি ল্যান্ডের কাছে প্রতিবেদন পাঠায়। সাধারণত এই ধাপেই সবচেয়ে বেশি সময় লাগে। তহশিলদার ফোন করলে ধরুন, কাগজপত্র হাতের কাছে রাখুন।

## ৩. শুনানি

এসি ল্যান্ড শুনানি ডাকতে পারেন, সেখানে মূল কাগজ দেখাতে হয়। তারিখ জানানো হয় নোটিশে। শুনানিতে না যাওয়াই কেস আটকে যাওয়ার সবচেয়ে সাধারণ কারণগুলোর একটা।

## ৪. অনুমোদন ও ডিসিআর ফি

এসি ল্যান্ড অনুমোদন দিলে এসএমএস আসে। তখন অনলাইনে ১,১০০ টাকা ডিসিআর ফি দিন: রেকর্ড সংশোধনের ১,০০০ টাকা আর খতিয়ানের ১০০ টাকা।

## ৫. খতিয়ান আর ডিসিআর ডাউনলোড

পোর্টাল থেকে কিউআর কোডসহ নামজারি খতিয়ান আর ডিসিআর নামিয়ে নিন। দুটোই প্রিন্ট করে দলিলের সঙ্গে রাখুন।

# আটকে গেলে কী করবেন?

আগে দেখুন কোনো নোটিশ বাদ পড়েছে কি না: শুনানির তারিখ, বা নতুন কোনো কাগজ চাওয়া হয়েছে কি না। কিছু না এলে আবেদন আইডি নিয়ে এসি ল্যান্ড অফিসে গিয়ে জিজ্ঞেস করুন, কোন ধাপে আটকে আছে। ফোনে সাহায্যের জন্য ভূমি সেবার হটলাইন ১৬১২২।

"তাড়াতাড়ি করে দেব" বলে কেউ পোর্টালের বাইরে টাকা চাইলে দেবেন না। ডিসিআর রসিদ ছাড়া কোনো টাকা সরকারি ফি নয়।

# দেরি কেন বিপদ

নামজারি না হওয়া পর্যন্ত সরকারি রেকর্ডে বিক্রেতাই মালিক থাকেন। একই জমি বা ফ্ল্যাট দুবার বিক্রির ফাঁকটা এখানেই, বিস্তারিত আছে [একই জমি বা ফ্ল্যাট বারবার বিক্রির প্রতারণা](/guides/double-sale-property-fraud-dhaka-mutation-guide) লেখায়। আবেদনের পুরো নিয়ম আছে আমাদের [নামজারি গাইডে](/guides/namzari-mutation-bangladesh-guide), আর নামজারি হয়ে গেলে [নিজের নামে অনলাইনে খাজনা দিন](/guides/land-tax-khajna-online-payment-ldtax)।

---

> **জেনে রাখুন:** লেখাটা সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়। পোর্টালের পাতা আর ফি বদলাতে পারে, তাই mutation.land.gov.bd আর আপনার এসি ল্যান্ড অফিস যা বলে সেটাই মানুন। ফির তথ্য [ই-নামজারি পোর্টাল](https://mutation.land.gov.bd) আর [বাসস, ২ নভেম্বর ২০২১](https://www.bssnews.net/news/25997) থেকে, হটলাইন [land.gov.bd](https://land.gov.bd) থেকে।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-khajna-online",
    slug: "land-tax-khajna-online-payment-ldtax",
    category: "Legal",
    title: "How to Pay Land Tax (Khajna) Online in Bangladesh",
    seoTitle: "Pay Khajna (Land Tax) Online on ldtax.gov.bd",
    seoDescription:
      "Pay land development tax online on ldtax.gov.bd: what you need to register, adding your khatian, paying and downloading the dakhila, and advance payment.",
    titleBn: "অনলাইনে খাজনা (ভূমি উন্নয়ন কর) দেওয়ার নিয়ম",
    excerpt:
      "Register on ldtax.gov.bd with your mobile number, NID and khatian details, add your holding, then pay and download the dakhila. No land office queue needed.",
    excerptBn:
      "মোবাইল নম্বর, এনআইডি আর খতিয়ানের তথ্য দিয়ে ldtax.gov.bd-তে নিবন্ধন করুন, হোল্ডিং যোগ করুন, তারপর খাজনা দিয়ে দাখিলা নামিয়ে নিন। ভূমি অফিসে লাইন লাগে না।",
    readTime: "4 min read",
    imageUrl: null,
    publishedAt: "2026-12-24T12:00:00.000Z",
    href: "/guides/land-tax-khajna-online-payment-ldtax",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Land Tax", "Khajna", "Dakhila", "Online", "Ministry of Land"],
    tagsBn: ["খাজনা", "ভূমি উন্নয়ন কর", "দাখিলা", "অনলাইন", "ভূমি মন্ত্রণালয়"],
    faq: [
      {
        question: "What do I need to register on ldtax.gov.bd?",
        answer:
          "An active mobile number, your NID number, the date of birth on your NID, and the details from your dakhila or mutation (kharij) khatian. You can register at any time.",
        questionBn: "ldtax.gov.bd-তে নিবন্ধনে কী কী লাগে?",
        answerBn: "সচল মোবাইল নম্বর, এনআইডি নম্বর, এনআইডিতে থাকা জন্ম তারিখ, আর দাখিলা বা খারিজ খতিয়ানের তথ্য। নিবন্ধন যেকোনো সময় করা যায়।",
      },
      {
        question: "Can I pay land tax in advance?",
        answer: "Yes. The site allows advance payment of up to three years of land development tax.",
        questionBn: "খাজনা কি অগ্রিম দেওয়া যায়?",
        answerBn: "হ্যাঁ। সাইটে সর্বোচ্চ তিন বছরের ভূমি উন্নয়ন কর অগ্রিম দেওয়া যায়।",
      },
      {
        question: "Why does the dakhila matter?",
        answer:
          "The dakhila is the receipt you get after paying. The land tax site itself calls it an important paper for namjari and for buying or selling land. Keep every one.",
        questionBn: "দাখিলা কেন দরকার?",
        answerBn: "খাজনা দেওয়ার পর যে রসিদ পান, সেটাই দাখিলা। ভূমি উন্নয়ন কর সাইট নিজেই বলছে, নামজারি আর জমি কেনাবেচায় এটা দরকারি কাগজ। প্রতিটা দাখিলা রেখে দিন।",
      },
      {
        question: "My khatian shows as pending after I added it. Why?",
        answer:
          "The land office has to match your khatian to a holding before you can pay. Waiting khatians are normal. If it stays pending for long, ask your union land office.",
        questionBn: "খতিয়ান যোগ করার পর অপেক্ষমান দেখাচ্ছে কেন?",
        answerBn: "খাজনা দেওয়ার আগে ভূমি অফিসকে আপনার খতিয়ান একটা হোল্ডিংয়ের সঙ্গে মেলাতে হয়। কিছুদিন অপেক্ষমান থাকা স্বাভাবিক। অনেক দিন আটকে থাকলে ইউনিয়ন ভূমি অফিসে খোঁজ নিন।",
      },
    ],
    contentMarkdown: `
Paying khajna used to mean a day at the union land office. Now most people can do it from a phone on [ldtax.gov.bd](https://ldtax.gov.bd), the Ministry of Land's land development tax site, and get the dakhila the same day.

# What do you need before you start?

The site lists four things for registering your land:

- An active mobile number.
- Your NID number.
- The date of birth on your NID.
- The details from your dakhila or your mutation (kharij) khatian.

There is no deadline to register. You can do it whenever you are ready.

# How do you pay, step by step?

## 1. Register

Open ldtax.gov.bd and register as a citizen with your mobile number and NID details.

## 2. Add your khatian

Enter the khatian details of your land. The land office then matches it to a holding. Until it does, the khatian shows as waiting, which is normal for a new entry. If it stays that way for a long time, ask your union land office.

## 3. Pay

Once the holding is linked, the site shows what is due. Pay with one of the payment methods it offers. You can also pay up to three years in advance.

## 4. Download the dakhila

After paying you get the dakhila. Download it and keep a printed copy with your deed.

# Why bother paying on time?

The land tax site itself calls the dakhila an important paper for namjari and for buying or selling land. Buyers ask to see it, and so does the AC Land office during namjari. Arrears turn up at the worst moment, usually in the middle of a sale.

A dakhila on its own does not make you the owner, though. Ownership comes from the registered deed and namjari. Our [list of 7 things to verify before buying land](/guides/7-things-to-verify-before-buying-land-bangladesh) shows where the dakhila fits.

# Just bought the land?

Do namjari first, so the tax is paid in your own name. You can [check your namjari application status online](/guides/namjari-application-status-check-online) while you wait.

---

> **Please note:** This guide is for general information and is not legal advice. The site's screens and payment options can change, so go by what ldtax.gov.bd shows, and ask your union land office if your holding is wrong. Requirements and the three-year advance rule are from the [ldtax.gov.bd](https://ldtax.gov.bd) home page and FAQ.
    `.trim(),
    contentMarkdownBn: `
একসময় খাজনা দিতে মানে ইউনিয়ন ভূমি অফিসে একটা দিন চলে যাওয়া। এখন বেশির ভাগ মানুষ ফোন থেকেই ভূমি মন্ত্রণালয়ের ভূমি উন্নয়ন কর সাইট [ldtax.gov.bd](https://ldtax.gov.bd)-তে খাজনা দিতে পারেন, দাখিলাও পান সেদিনই।

# শুরুর আগে কী লাগবে?

জমি নিবন্ধনের জন্য সাইটে চারটা জিনিসের কথা বলা আছে:

- সচল মোবাইল নম্বর।
- এনআইডি নম্বর।
- এনআইডিতে থাকা জন্ম তারিখ।
- দাখিলা বা খারিজ খতিয়ানের তথ্য।

নিবন্ধনের কোনো শেষ তারিখ নেই, যখন সুবিধা তখনই করতে পারেন।

# ধাপে ধাপে কীভাবে দেবেন?

## ১. নিবন্ধন করুন

ldtax.gov.bd খুলে মোবাইল নম্বর আর এনআইডির তথ্য দিয়ে নাগরিক হিসেবে নিবন্ধন করুন।

## ২. খতিয়ান যোগ করুন

জমির খতিয়ানের তথ্য দিন। এরপর ভূমি অফিস সেটা একটা হোল্ডিংয়ের সঙ্গে মেলায়। ততক্ষণ খতিয়ান অপেক্ষমান দেখায়, নতুন এন্ট্রিতে এটা স্বাভাবিক। অনেক দিন এভাবে থাকলে ইউনিয়ন ভূমি অফিসে খোঁজ নিন।

## ৩. খাজনা দিন

হোল্ডিং যুক্ত হলে সাইট দেখাবে কত বাকি। সাইটে যে পেমেন্ট পদ্ধতিগুলো আছে, তার একটা দিয়ে দিন। চাইলে তিন বছর পর্যন্ত অগ্রিমও দিতে পারেন।

## ৪. দাখিলা নামিয়ে নিন

টাকা দেওয়ার পর দাখিলা পাবেন। নামিয়ে নিন, একটা প্রিন্ট দলিলের সঙ্গে রেখে দিন।

# সময়মতো দেওয়া কেন দরকার?

ভূমি উন্নয়ন কর সাইট নিজেই বলছে, নামজারি আর জমি কেনাবেচায় দাখিলা দরকারি কাগজ। ক্রেতা দেখতে চান, নামজারির সময় এসি ল্যান্ড অফিসও চায়। বকেয়া খাজনা ধরা পড়ে সবচেয়ে খারাপ সময়ে, সাধারণত বিক্রির মাঝপথে।

তবে শুধু দাখিলা থাকলেই কেউ মালিক হন না। মালিকানা আসে রেজিস্ট্রি দলিল আর নামজারি থেকে। দাখিলা কোথায় বসে, দেখুন আমাদের [জমি কেনার আগে ৭টি যাচাই](/guides/7-things-to-verify-before-buying-land-bangladesh) লেখায়।

# সবে জমি কিনেছেন?

আগে নামজারি করুন, যাতে খাজনা আপনার নামেই দেওয়া যায়। অপেক্ষার সময় [নামজারি আবেদনের অবস্থা অনলাইনে দেখে নিন](/guides/namjari-application-status-check-online)।

---

> **জেনে রাখুন:** লেখাটা সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়। সাইটের পাতা আর পেমেন্ট পদ্ধতি বদলাতে পারে, তাই ldtax.gov.bd যা দেখায় সেটাই মানুন, আর হোল্ডিংয়ে ভুল থাকলে ইউনিয়ন ভূমি অফিসে বলুন। কী কী লাগে আর তিন বছরের অগ্রিমের নিয়ম নেওয়া [ldtax.gov.bd](https://ldtax.gov.bd)-এর মূল পাতা ও সাধারণ জিজ্ঞাসা থেকে।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-porcha-vs-khatian",
    slug: "porcha-vs-khatian-difference",
    category: "Legal",
    title: "Porcha vs Khatian: Are They the Same Thing?",
    seoTitle: "Porcha vs Khatian: What Is the Difference?",
    seoDescription:
      "Porcha and khatian mean nearly the same record at different stages. See what a field porcha is, when it becomes a khatian, and which copy a buyer needs.",
    titleBn: "পর্চা আর খতিয়ান কি একই জিনিস? সহজ ভাষায় পার্থক্য",
    excerpt:
      "People use porcha and khatian for the same paper, and mostly that is fine. The difference is the stage: a field porcha comes during the survey, the khatian after it.",
    excerptBn:
      "পর্চা আর খতিয়ান, দুটো শব্দ লোকে একই কাগজ বোঝাতে বলে, বেশির ভাগ সময় তাতে ভুলও নেই। পার্থক্যটা ধাপের: জরিপ চলার সময় মাঠ পর্চা, জরিপ শেষে খতিয়ান।",
    readTime: "4 min read",
    imageUrl: null,
    publishedAt: "2026-12-24T12:00:00.000Z",
    href: "/guides/porcha-vs-khatian-difference",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Khatian", "Porcha", "Land Records", "Survey", "Buying"],
    tagsBn: ["খতিয়ান", "পর্চা", "জমির রেকর্ড", "জরিপ", "জমি কেনা"],
    faq: [
      {
        question: "Are porcha and khatian the same?",
        answer:
          "In everyday use, mostly yes: both mean the record of a plot's owner, share and area. Strictly, a porcha is a copy of that record, and a field porcha is the draft one handed out during a survey.",
        questionBn: "পর্চা আর খতিয়ান কি একই?",
        answerBn: "রোজকার কথায় মোটামুটি হ্যাঁ, দুটোই জমির মালিক, অংশ আর পরিমাণের রেকর্ড বোঝায়। ঠিকঠাক বললে পর্চা হলো সেই রেকর্ডের কপি, আর মাঠ পর্চা হলো জরিপের সময় দেওয়া খসড়া কপি।",
      },
      {
        question: "What is a field porcha (mat porcha)?",
        answer:
          "During a survey, the survey team gives each owner a copy of what they recorded, at the bujharat stage. That is the field porcha. Check it and file a dispute at once if it is wrong.",
        questionBn: "মাঠ পর্চা কী?",
        answerBn: "জরিপের বুঝারত ধাপে জরিপ দল যা লিখেছে, তার একটা কপি প্রত্যেক মালিককে দেয়। এটাই মাঠ পর্চা। মিলিয়ে দেখুন, ভুল থাকলে তখনই আপত্তি দিন।",
      },
      {
        question: "Does a porcha or khatian prove I own the land?",
        answer:
          "No. It records who holds the land, but ownership comes from the chain of registered deeds and namjari. Check the deeds and the khatian together.",
        questionBn: "পর্চা বা খতিয়ান কি মালিকানার প্রমাণ?",
        answerBn: "না। এতে লেখা থাকে জমি কার দখলে বা রেকর্ডে, কিন্তু মালিকানা আসে রেজিস্ট্রি দলিলের ধারাবাহিকতা আর নামজারি থেকে। দলিল আর খতিয়ান একসঙ্গে দেখুন।",
      },
      {
        question: "Where can I get a copy of a khatian?",
        answer:
          "Search on dlrms.land.gov.bd, which lists an online copy with a QR code and a certified copy. Check any copy someone else hands you against the official record.",
        questionBn: "খতিয়ানের কপি কোথায় পাব?",
        answerBn: "dlrms.land.gov.bd সাইটে খুঁজুন, সেখানে কিউআর কোডসহ অনলাইন কপি আর সার্টিফায়েড কপি দুটোই পাওয়া যায়। অন্যের দেওয়া কপি সরকারি রেকর্ডের সঙ্গে মিলিয়ে নিন।",
      },
    ],
    contentMarkdown: `
"Bring the porcha." "Show me the khatian." You will hear both in any land deal, often about the same piece of paper. Mostly that is fine. The words point to the same record, seen at different stages.

# What is a khatian?

A khatian is the government's record for land: who holds it, their share, the dag (plot) numbers and the area. Each survey (CS, SA, RS, BS) produced its own khatian, and namjari produces a new one when land changes hands. Our [khatian guide](/guides/how-to-verify-khatian-cs-sa-rs-bs) explains the different surveys.

# What is a porcha?

A porcha is a copy of a khatian entry, the paper you actually hold. When someone says "porcha", they usually mean a copy of the khatian for their land, whether a survey khatian or a namjari khatian. That is why "namjari porcha" and "namjari khatian" get used for the same thing.

# So where is the real difference?

It shows up during a survey. The Department of Land Records and Surveys describes the stages:

## 1. Field porcha (mat porcha)

At the bujharat stage, the survey team gives each owner a copy of what they wrote down. This is the field porcha. It is a draft. If it is wrong, fill in the dispute form and give it to the amin then.

## 2. Attested porcha

At the attestation (tasdik) stage, an officer checks the papers and attests the record. DLRS calls the attested porcha the first legal basis of ownership in the new record.

## 3. Final khatian

After draft publication, objections and appeals, the record is finally published. From then on it is the khatian everyone goes by.

So during a survey, "porcha" means a draft you can still correct. After it, porcha and khatian are the same record. Our [BDS survey checklist](/guides/bds-survey-bangladesh-land-record-checklist) covers what to do at each stage.

# Does either one prove you own the land?

No. A khatian records who holds the land, but ownership comes from the chain of registered deeds and namjari. A seller with a porcha in hand may already have sold the land, as explained in [how the same flat or land gets sold twice](/guides/double-sale-property-fraud-dhaka-mutation-guide).

# Where do you get a copy?

Search on [dlrms.land.gov.bd](https://dlrms.land.gov.bd). It offers an online copy with a QR code and a certified copy. Be careful with copies other people hand you. Check them against the official record.

---

> **Please note:** This guide is for general information and is not legal advice. Before you rely on any porcha or khatian in a sale, have a land lawyer look at it with the deeds. Survey stages are from [DLRS: what landowners should do during a survey](https://dlrs.gov.bd/pages/static-pages/6922dc9c933eb65569e11412).
    `.trim(),
    contentMarkdownBn: `
"পর্চাটা নিয়ে আসেন।" "খতিয়ানটা দেখান।" জমির যেকোনো লেনদেনে দুটো কথাই শুনবেন, অনেক সময় একই কাগজ নিয়ে। বেশির ভাগ ক্ষেত্রে তাতে ভুল নেই। দুটো শব্দ একই রেকর্ড বোঝায়, শুধু আলাদা আলাদা ধাপে।

# খতিয়ান কী?

খতিয়ান হলো জমির সরকারি রেকর্ড: জমি কার, কত অংশ, দাগ নম্বর আর পরিমাণ। প্রতিটা জরিপে (সিএস, এসএ, আরএস, বিএস) আলাদা খতিয়ান হয়েছে, আর জমি হাতবদলের পর নামজারিতে নতুন খতিয়ান হয়। জরিপগুলোর পার্থক্য আছে আমাদের [খতিয়ান গাইডে](/guides/how-to-verify-khatian-cs-sa-rs-bs)।

# পর্চা কী?

পর্চা হলো খতিয়ানের এন্ট্রির কপি, মানে যে কাগজটা আপনার হাতে থাকে। কেউ "পর্চা" বললে সাধারণত নিজের জমির খতিয়ানের কপিই বোঝান, সেটা জরিপের খতিয়ান হোক বা নামজারি খতিয়ান। এজন্যই "নামজারি পর্চা" আর "নামজারি খতিয়ান" একই জিনিস বোঝাতে চলে।

# তাহলে আসল পার্থক্য কোথায়?

পার্থক্যটা বোঝা যায় জরিপের সময়। ভূমি রেকর্ড ও জরিপ অধিদপ্তর ধাপগুলো এভাবে বলেছে:

## ১. মাঠ পর্চা

বুঝারত ধাপে জরিপ দল যা লিখেছে, তার একটা কপি প্রত্যেক মালিককে দেয়। এটাই মাঠ পর্চা, এটা খসড়া। ভুল থাকলে তখনই ডিসপুট ফরম পূরণ করে আমিনের কাছে দিন।

## ২. তসদিক পর্চা

তসদিক ধাপে একজন কর্মকর্তা কাগজ যাচাই করে রেকর্ড সত্যায়ন করেন। ডিএলআরএস বলছে, তসদিক করা পর্চাই নতুন রেকর্ডে মালিকানার প্রাথমিক আইনগত ভিত্তি।

## ৩. চূড়ান্ত খতিয়ান

খসড়া প্রকাশনা, আপত্তি আর আপিলের পর রেকর্ড চূড়ান্তভাবে প্রকাশ হয়। তখন থেকে সেটাই সবাই মানবে।

মানে জরিপ চলার সময় "পর্চা" হলো এমন খসড়া, যা এখনো ঠিক করানো যায়। জরিপ শেষে পর্চা আর খতিয়ান একই রেকর্ড। প্রতিটা ধাপে কী করবেন, আছে আমাদের [বিডিএস জরিপ চেকলিস্টে](/guides/bds-survey-bangladesh-land-record-checklist)।

# কোনোটা কি মালিকানার প্রমাণ?

না। খতিয়ানে লেখা থাকে জমি কার রেকর্ডে, কিন্তু মালিকানা আসে রেজিস্ট্রি দলিলের ধারাবাহিকতা আর নামজারি থেকে। হাতে পর্চা আছে মানেই বিক্রেতা জমিটা আগে বেচে দেননি, এমন নয়। বিস্তারিত আছে [একই জমি বা ফ্ল্যাট বারবার বিক্রির প্রতারণা](/guides/double-sale-property-fraud-dhaka-mutation-guide) লেখায়।

# কপি কোথায় পাবেন?

[dlrms.land.gov.bd](https://dlrms.land.gov.bd) সাইটে খুঁজুন। সেখানে কিউআর কোডসহ অনলাইন কপি আর সার্টিফায়েড কপি দুটোই পাওয়া যায়। অন্যের দেওয়া কপিতে সাবধান, সরকারি রেকর্ডের সঙ্গে মিলিয়ে নিন।

---

> **জেনে রাখুন:** লেখাটা সাধারণ তথ্যের জন্য, আইনি পরামর্শ নয়। বিক্রিতে কোনো পর্চা বা খতিয়ানের ওপর ভরসা করার আগে দলিলসহ একজন জমিজমার আইনজীবীকে দেখান। জরিপের ধাপগুলো নেওয়া [ডিএলআরএসের "জরিপকালে ভূমি মালিকের করণীয়"](https://dlrs.gov.bd/pages/static-pages/6922dc9c933eb65569e11412) পাতা থেকে।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-namzari-mutation",
    slug: "namzari-mutation-bangladesh-guide",
    seoTitle: "Namzari (Mutation) in Bangladesh: Step by Step",
    category: "Legal",
    title: "Understanding Namzari (Mutation) in Bangladesh: Step-by-Step Guide",
    titleBn: "বাংলাদেশে ই-নামজারি (মিউটেশন) করার নিয়ম: ধাপভিত্তিক পূর্ণাঙ্গ নির্দেশিকা",
    excerpt:
      "Why registering a deed at the Sub-registry is not enough: how to complete online Namzari via mutation.land.gov.bd and secure government revenue records.",
    excerptBn:
      "সাব-রেজিস্ট্রি অফিসে শুধু সাফ-কবলা দলিল করলেই মালিকানা নিশ্চিত হয় না, mutation.land.gov.bd-এর মাধ্যমে অনলাইনে নামজারি সম্পন্ন করার নিয়মাবলী।",
    readTime: "5 min read",
    imageUrl:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1200&q=85",
    publishedAt: "2026-08-15T09:00:00.000Z",
    updatedAt: "2026-09-27T00:00:00.000Z",
    href: "/guides/namzari-mutation-bangladesh-guide",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Namzari", "Mutation", "Land Ministry", "AC Land", "DCR"],
    tagsBn: ["নামজারি", "মিউটেশন", "ভূমি মন্ত্রণালয়", "এসিল্যান্ড", "ডিসিআর"],
    contentMarkdown: `
# Understanding Namzari (Mutation) in Bangladesh

> **Disclaimer:** Rates cited are for reference only. Verify all statutory fees with
> the relevant Sub-registry, NBR circular, or a qualified lawyer before any transaction.

Many property buyers in Bangladesh mistakenly believe that completing a purchase deed (*Saf-Kabala*) at the Sub-registry office is the final step in establishing ownership. **It is not.**

Until you mutate the land record in your name through **Namzari** (Mutation), the official government revenue record (*Khatian*) remains under the previous owner's name. This means:
- The previous owner can unlawfully attempt to sell or mortgage the land using old records.
- You cannot legally pay land development tax (*Khajna*) in your own name.
- You cannot secure a bank mortgage or obtain construction plan approvals from development authorities like RAJUK or CDA.

---

## What is Namzari?
Namzari is the legal procedure where the Assistant Commissioner of Land (AC Land) replaces the seller's name with the buyer's name in the government's Record of Rights (ROR/Khatian) and registers it in the Land Office Register-II (*Jamabandi*).

---

## Required Documents for Online Namzari
Applications are filed online through **mutation.land.gov.bd**:

1. **National ID Card (NID)** of the applicant.
2. **Original Sale Deed (*Saf-Kabala*)** or certified copy.
3. **Chain of Deeds (*Via Dolil*)** tracing ownership history.
4. **Latest Recorded Khatian** (RS / BS / City Survey).
5. **Up-to-date Land Development Tax Receipt (*Khajna Dakhila*)**.
6. **Inheritance Certificate (*Waris Sanad*)**, if the property was inherited.

---

## Step-by-Step Procedure

### 1. Online Application
Visit [mutation.land.gov.bd](https://mutation.land.gov.bd) and select "New Application" (*Notun Abedon*). Fill in your NID, mobile number, district, upazila/thana, and mouza details. Upload scanned copies of your deed and tax receipts; the portal lists the accepted file types and sizes. You pay a **Tk 20 court fee** and a **Tk 50 notice fee** online at this stage.

### 2. Application Tracking
Upon submission, an SMS with your **Application ID** and tracking link is sent to your registered mobile number. To follow the case after that, see [how to check your namjari application status](/guides/namjari-application-status-check-online).

### 3. Field Verification
The Union/Circle Land Sub-office (*Tahshil Office*) conducts field verification and submits a report to the AC Land office. Track progress with your Application ID rather than relying on a fixed timeline.

### 4. Hearing & Scrutiny
If required, the AC Land office schedules a hearing where both parties (or representatives) verify original documents.

### 5. Official Order & Fee Payment
Once approved:
- An official approval SMS arrives.
- Pay the **DCR fee of Tk 1,100** online: Tk 1,000 for the record correction and Tk 100 for the mutation khatian.

### 6. Download E-Khatian & DCR
Download your QR-code verified **E-Namzari Khatian** and **Duplicate Carbon Receipt (DCR)** directly from the portal. The QR-coded DCR issued online carries the same legal validity as one issued by the manual method.

---

## Sources

- [e-Mutation portal, Ministry of Land](https://mutation.land.gov.bd)
- [BSS: "Applicant can pay e-mutation fee online" (2 Nov 2021), fee breakdown](https://www.bssnews.net/news/25997)
    `.trim(),
    contentMarkdownBn: `
# বাংলাদেশে ই-নামজারি (মিউটেশন) করার নিয়মাবলী

> **সতর্কতা:** এখানে উল্লিখিত ফি ও তথ্যাবলী কেবল সাধারণ নির্দেশিকা হিসেবে প্রদত্ত। যেকোনো লেনদেনের পূর্বে সংশ্লিষ্ট সাব-রেজিস্ট্রি অফিস, এনবিআরের প্রজ্ঞাপন বা আইন বিশেষজ্ঞের সাথে যাচাই করুন।

বাংলাদেশে জমি বা ফ্ল্যাট কেনার পর অনেকের মধ্যেই একটি ভুল ধারণা থাকে যে, সাব-রেজিস্ট্রি অফিসে সাফ-কবলা দলিল সম্পন্ন করলেই মালিকানা প্রক্রিয়া শেষ। **প্রকৃতপক্ষে তা নয়।**

সহকারী কমিশনার (ভূমি) বা এসিল্যান্ড অফিসে সরকারি রাজস্ব রেকর্ডে আপনার নামে জমি নামজারি না করা পর্যন্ত খতিয়ানে পূর্ববর্তী মালিকের নামই থেকে যায়। এর ফলে:
- পূর্বের মালিক অসদুপায়ে পুরনো খতিয়ান দেখিয়ে জমি পুনরায় বিক্রি বা বন্ধক রাখার চেষ্টা করতে পারে।
- আপনি নিজের নামে ভূমি উন্নয়ন কর (খাজনা) পরিশোধ করতে পারবেন না।
- ব্যাংক ঋণ বা রাজউক/সিডিএ থেকে ভবন নির্মাণের নকশা অনুমোদন পেতে জটিলতা তৈরি হয়।

---

## নামজারি (মিউটেশন) কী?
নামজারি হলো এমন একটি আইনি প্রক্রিয়া যার মাধ্যমে হস্তান্তরিত জমির পূর্ববর্তী মালিকের নাম সরকারি রেকর্ড অফ রাইটস (খতিয়ান) ও ২ নম্বর রেজিস্টার (জমাবন্দি) থেকে কেটে নতুন ক্রেতার নাম প্রতিস্থাপন করা হয়।

---

## অনলাইনে নামজারির জন্য প্রয়োজনীয় কাগজপত্র
ভূমি মন্ত্রণালয়ের **mutation.land.gov.bd** পোর্টালে আবেদনের জন্য যা যা লাগবে:

1. আবেদনকারীর **জাতীয় পরিচয়পত্র (এনআইডি)**।
2. মূল **সাফ-কবলা দলিল** বা দলিলের সার্টিফাইড কপি।
3. মালিকানার ধারাবাহিকতা প্রমাণের জন্য **বায়া দলিল**।
4. সর্বশেষ **রেকর্ডীয় খতিয়ান** (আরএস / বিএস / সিটি জরিপ)।
5. হালনাগাদ **ভূমি উন্নয়ন কর পরিশোধের দাখিলা (খাজনার রসিদ)**।
6. ওয়ারিশসূত্রে প্রাপ্ত সম্পত্তির ক্ষেত্রে **ওয়ারিশান সনদ**।

---

## ধাপভিত্তিক নামজারি প্রক্রিয়া

### ১. অনলাইন আবেদন
[mutation.land.gov.bd](https://mutation.land.gov.bd) পোর্টালে গিয়ে "নতুন আবেদন" অপশন নির্বাচন করুন। এনআইডি, মোবাইল নম্বর, জেলা, উপজেলা এবং মৌজা সংক্রান্ত তথ্য দিন। প্রয়োজনীয় দলিলের স্ক্যান কপি আপলোড করুন। এই ধাপে অনলাইনে কোর্ট ফি ২০ টাকা এবং নোটিশ জারি ফি ৫০ টাকা প্রদান করতে হয়।

### ২. আবেদন ট্র্যাকিং
আবেদন সম্পন্ন হলে মোবাইল নম্বরে এসএমএসের মাধ্যমে একটি **আবেদন আইডি** ও ট্র্যাকিং লিংক পাঠানো হবে। এরপর কেস কতদূর, দেখুন [নামজারি আবেদনের অবস্থা অনলাইনে দেখার নিয়ম](/guides/namjari-application-status-check-online)।

### ৩. মাঠপর্যায়ে তদন্ত
সংশ্লিষ্ট ইউনিয়ন/সার্কেল ভূমি সহকারী কর্মকর্তা (তহশিলদার) সরেজমিনে জমি পরিদর্শন করে এসিল্যান্ড অফিসে প্রতিবেদন জমা দেন।

### ৪. শুনানি ও যাচাই
প্রয়োজনে এসিল্যান্ড অফিস থেকে শুনানির তারিখ নির্ধারণ করা হয়, যেখানে মূল কাগজপত্র প্রদর্শন করতে হয়।

### ৫. অনুমোদন ও ডিসিআর ফি পরিশোধ
আবেদন অনুমোদিত হলে এসএমএসের মাধ্যমে জানানো হয়। এরপর অনলাইনে মোট **১,১০০ টাকা ডিসিআর ফি** প্রদান করতে হবে (রেকর্ড সংশোধন ফি ১,০০০ টাকা ও খতিয়ান ফি ১০০ টাকা)।

### ৬. ই-খতিয়ান ও ডিসিআর ডাউনলোড
অনলাইন থেকে কিউআর কোডযুক্ত **ই-নামজারি খতিয়ান** এবং **ডুপ্লিকেট কার্বন রসিদ (ডিসিআর)** ডাউনলোড করে সংরক্ষণ করুন। এটি সনাতন পদ্ধতির মতোই পূর্ণ আইনি গ্রহণযোগ্যতা বহন করে।

---

## সহায়ক সূত্র

- [ভূমি মন্ত্রণালয় ই-নামজারি পোর্টাল](https://mutation.land.gov.bd)
- [বাংলাদেশ সংবাদ সংস্থা (বিএসএস): "ই-নামজারি ফি পরিশোধের বিস্তারিত"](https://www.bssnews.net/news/25997)
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-verify-khatian",
    slug: "how-to-verify-khatian-cs-sa-rs-bs",
    category: "Legal",
    title: "How to Verify Khatian (CS, SA, RS, BS) Before Buying Land or Flats",
    seoTitle: "Khatian Check: CS, SA, RS and BS Explained",
    faq: [
      {
        question: "What is the difference between CS, SA, RS and BS khatian?",
        answer:
          "They are records from different land surveys, and the same plot can appear in each of them: CS (সিএস, Cadastral Survey), SA (এসএ, State Acquisition survey), RS (আরএস, Revisional Survey) and BS (বিএস), also called the City survey in urban areas. CS records come from the first cycle of district surveys, which began in 1888-89. A newer Bangladesh Digital Survey (BDS) was piloted in Patuakhali in 2022 and launched officially in August 2023. The article above explains where each one fits. When you buy, follow the ownership through these records and the registered deeds together.",
        questionBn: "সিএস, এসএ, আরএস আর বিএস খতিয়ানে পার্থক্য কী?",
        answerBn:
          "এগুলো আলাদা আলাদা জরিপের রেকর্ড, একই দাগ প্রতিটাতেই থাকতে পারে: সিএস (ক্যাডাস্ট্রাল সার্ভে), এসএ (স্টেট অ্যাকুইজিশন জরিপ), আরএস (রিভিশনাল সার্ভে) আর বিএস, শহরে যাকে সিটি জরিপও বলে। সিএস রেকর্ড এসেছে জেলাভিত্তিক প্রথম জরিপ থেকে, যা শুরু হয় ১৮৮৮-৮৯ সালে। নতুন বাংলাদেশ ডিজিটাল সার্ভে (বিডিএস) ২০২২ সালে পটুয়াখালীতে পরীক্ষামূলকভাবে শুরু হয়, আনুষ্ঠানিকভাবে চালু হয় ২০২৩ সালের আগস্টে। কোনটা কোথায় বসে, ওপরের লেখায় আছে। জমি কেনার সময় এই রেকর্ডগুলো আর রেজিস্ট্রি দলিল একসঙ্গে ধরে মালিকানা মিলিয়ে দেখুন।",
      },
      {
        question: "Does a khatian prove that I own the land?",
        answer:
          "No. The High Court Division has held that a record of rights such as a khatian is not a document of title, though it can be evidence of possession. Ownership is traced through the chain of registered deeds (রেজিস্ট্রিকৃত দলিল), and নামজারি (mutation) records a change of owner. Check the deeds and the khatian together, never one alone.",
        questionBn: "খতিয়ান কি জমির মালিকানার প্রমাণ?",
        answerBn:
          "না। হাইকোর্ট বিভাগ বলেছে, খতিয়ানের মতো স্বত্বের রেকর্ড মালিকানার দলিল নয়, তবে দখলের প্রমাণ হিসেবে কাজে লাগতে পারে। মালিকানা বোঝা যায় রেজিস্ট্রি দলিলের ধারাবাহিকতা দেখে, আর মালিক বদলের হিসাব রাখে নামজারি। দলিল আর খতিয়ান সবসময় একসঙ্গে দেখুন, শুধু একটা দেখে নয়।",
      },
      {
        question: "How do I check a khatian online in Bangladesh?",
        answer:
          "Open the land records service at dlrms.land.gov.bd, also linked from land.gov.bd under ভূমি রেকর্ড ও ম্যাপ. Choose সার্ভে খতিয়ান or নামজারি খতিয়ান, pick the division, district, upazila and mouza, and search by khatian number, or use অধিকতর অনুসন্ধান to search by দাগ নম্বর or owner name. In November 2026 the site lists an online copy with a QR code, and a certified copy, at Tk 120 each. Be careful with copies other people hand you: a public warning reported in January 2026 said fraud groups were making fake khatians, DCR slips and land tax receipts with copied QR codes, and to check QR codes only with the official ভূমি app.",
        questionBn: "অনলাইনে খতিয়ান কীভাবে দেখব?",
        answerBn:
          "dlrms.land.gov.bd সাইটে যান, land.gov.bd-এর \"ভূমি রেকর্ড ও ম্যাপ\" অংশ থেকেও লিংক পাবেন। সার্ভে খতিয়ান বা নামজারি খতিয়ান বেছে নিন, বিভাগ, জেলা, উপজেলা আর মৌজা দিন, তারপর খতিয়ান নম্বর দিয়ে খুঁজুন। দাগ নম্বর বা মালিকের নাম দিয়ে খুঁজতে \"অধিকতর অনুসন্ধান\" ব্যবহার করুন। ২০২৬ সালের নভেম্বরে সাইটে কিউআর কোডসহ অনলাইন কপি আর সার্টিফায়েড কপি, দুটোরই দাম ছিল ১২০ টাকা করে। অন্যের দেওয়া কপিতে সাবধান থাকুন: ২০২৬ সালের জানুয়ারির এক সতর্কবার্তায় বলা হয়েছিল, প্রতারক চক্র নকল কিউআর কোড বসিয়ে ভুয়া খতিয়ান, ডিসিআর আর খাজনার রসিদ বানাচ্ছে। কিউআর কোড যাচাই করুন শুধু সরকারি ভূমি অ্যাপ দিয়ে।",
      },
      {
        question: "What should I check besides the khatian before buying?",
        answer:
          "Check the chain of registered deeds, that নামজারি (mutation) is in the seller's name with its DCR receipt, and that land development tax (খাজনা) receipts are up to date. Then confirm with the Sub-registry and AC Land office that the property is not খাস government land or vested property and carries no bank lien or court injunction.",
        questionBn: "কেনার আগে খতিয়ান ছাড়া আর কী দেখব?",
        answerBn:
          "রেজিস্ট্রি দলিলের ধারাবাহিকতা দেখুন। নামজারি বিক্রেতার নামে আছে কি না, সঙ্গে ডিসিআর রসিদ আছে কি না, আর ভূমি উন্নয়ন কর (খাজনা) হালনাগাদ কি না, মিলিয়ে নিন। তারপর সাব-রেজিস্ট্রি অফিস আর এসি ল্যান্ড অফিসে খোঁজ নিন, জমিটা খাস বা অর্পিত সম্পত্তি কি না, আর কোনো ব্যাংক দায় বা আদালতের নিষেধাজ্ঞা আছে কি না।",
      },
    ],
    titleBn: "জমি বা ফ্ল্যাট কেনার আগে খতিয়ান (সিএস, এসএ, আরএস, বিএস) যাচাই করার উপায়",
    excerpt:
      "Learn the four major land surveys in Bangladesh, how to trace the chain of ownership via deed history, and how to verify records on eporcha.gov.bd.",
    excerptBn:
      "বাংলাদেশের চারটি প্রধান ভূমি জরিপ, বায়া দলিলের ধারাবাহিকতা এবং eporcha.gov.bd থেকে অনলাইনে খতিয়ান যাচাইয়ের নিয়ম।",
    readTime: "6 min read",
    imageUrl: null,
    publishedAt: "2026-08-20T10:30:00.000Z",
    href: "/guides/how-to-verify-khatian-cs-sa-rs-bs",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Khatian", "Porcha", "CS", "SA", "RS", "BS", "City Survey"],
    tagsBn: ["খতিয়ান", "পর্চা", "সিএস", "এসএ", "আরএস", "বিএস", "সিটি জরিপ"],
    contentMarkdown: `
# How to Verify Khatian (CS, SA, RS, BS) Before Buying

> **Disclaimer:** This guide is general information, not legal advice. Land records and
> procedures vary by district; confirm with the AC Land office, the Sub-registry, or a
> qualified lawyer before any transaction.

In Bangladesh, real estate disputes usually originate from defective land titles or forged Khatians (*Porchas*). Understanding the progression of historical land surveys is essential for every property buyer.

---

## The Four Major Land Surveys in Bangladesh

### 1. CS (Cadastral Survey): 1888 to 1940
The foundational survey conducted under the British colonial administration. CS records establish the historical benchmark of land ownership.

### 2. SA (State Acquisition Survey): 1956 to 1962
Conducted following the abolition of the Zamindari system under the East Bengal State Acquisition and Tenancy Act of 1950. It recorded tenant farmers as direct owners under the government.

### 3. RS (Revisional Survey): 1965 to 1990
Initiated to rectify errors in the SA survey. In many parts of Bangladesh outside Dhaka, RS remains the most legally robust reference survey.

### 4. BS / City Survey (Bangladesh Survey): 1998 to Present
The modern survey. In Dhaka, it is commonly designated as **Dhaka City Survey**. If City Survey is complete in an area, all new registrations and mutations must reference the City Survey Khatian.

---

## 3 Critical Verification Steps

1. **Verify the Chain of Ownership (*Via Dolil*)**:
   Ensure there is an unbroken chain of registered deeds connecting the current seller back to the recorded owner in the RS or City Survey Khatian.

2. **Online Verification via E-Porcha**:
   Visit [eporcha.gov.bd](https://www.eporcha.gov.bd). Search by Division, District, Upazila, and Mouza to verify that the Khatian number and Dag (plot) number match the government database.

3. **Check for Injunctions & Vested Property Lists**:
   Confirm at the Sub-registry and AC Land office that the property is not classified as *Khas* (government land), *Arpita* (vested property), or encumbered by bank liens or ongoing court injunctions.

---

## Sources

- [Land records service (DLRMS): khatian search and copy fees](https://dlrms.land.gov.bd/)
- [Ministry of Land portal: land records, mutation and land development tax services](https://land.gov.bd/)
- [High Court Division, Civil Revision 2098 of 2007: a record of rights is not a document of title](https://supremecourt.gov.bd/resources/documents/77972_CivilRevision_2098of2007.pdf)
- [High Court Division, First Appeal 191 of 2017: khatian and rent receipts do not create title](https://supremecourt.gov.bd/resources/documents/1520646_First_Appea_No.191_of_2017.pdf)
- [Banglapedia: survey and settlement operations](https://en.banglapedia.org/index.php/Survey_and_Settlement_Operations)
- [Bangladesh Post, 6 August 2023: launch of the Bangladesh Digital Survey](https://bangladeshpost.net/posts/journey-of-digital-land-survey-officially-begins-in-bangladesh-117865)
- [bdnews24, 18 January 2026: warning about forged land documents (Bangla)](https://bangla.bdnews24.com/bangladesh/c1bb8c1e3fb6)
    `.trim(),
    contentMarkdownBn: `
# জমি বা ফ্ল্যাট কেনার আগে খতিয়ান যাচাইয়ের নিয়ম

> **সতর্কতা:** এই নির্দেশিকাটি সচেতনতা বৃদ্ধির উদ্দেশ্যে তৈরি, কোনো আনুষ্ঠানিক আইনি পরামর্শ নয়। ভূমি সংক্রান্ত কোনো চুক্তি সম্পাদনের আগে সংশ্লিষ্ট এসিল্যান্ড অফিস ও বিজ্ঞ আইনজীবীর মতামত নিন।

বাংলাদেশে জমিজমা সংক্রান্ত সিংহভাগ বিরোধের মূল কারণ হলো ত্রুটিপূর্ণ স্বত্ব বা জাল খতিয়ান (পর্চা)। তাই যেকোনো রিয়েল এস্টেট ক্রয়ের আগে জরিপের ইতিহাস বোঝা অত্যন্ত জরুরি।

---

## বাংলাদেশে ৪টি প্রধান ভূমি জরিপ

### ১. সিএস (ক্যাডাস্ট্রাল সার্ভে): ১৮৮৮ থেকে ১৯৪০
ব্রিটিশ শাসনামলে পরিচালিত প্রথম বিজ্ঞানসম্মত পূর্ণাঙ্গ জরিপ। সিএস খতিয়ান জমির মালিকানার ঐতিহাসিক আদি ভিত্তি হিসেবে স্বীকৃত।

### ২. এসএ (স্টেট অ্যাকুইজিশন সার্ভে): ১৯৫৬ থেকে ১৯৬২
১৯৫০ সালের জমিদারি উচ্ছেদ ও প্রজাস্বত্ব আইনের পর জমিদারি প্রথা বিলুপ্তির প্রেক্ষাপটে এই জরিপ হয়। এর মাধ্যমে রায়ত বা কৃষকদের সরাসরি সরকারের অধীনে জমির মালিক হিসেবে রেকর্ড করা হয়।

### ৩. আরএস (রিভিশনাল সার্ভে): ১৯৬৫ থেকে ১৯৯০
এসএ জরিপের ভুলভ্রান্তি সংশোধনের উদ্দেশ্যে পরিচালিত হয়। ঢাকার বাইরের বহু জেলায় আরএস খতিয়ান আইনি দিক থেকে সবচেয়ে নির্ভরযোগ্য ভিত্তি হিসেবে গণ্য হয়।

### ৪. বিএস / সিটি জরিপ: ১৯৯৮ থেকে বর্তমান
বাংলাদেশের আধুনিক ডিজিটাল জরিপ। রাজধানী ঢাকায় এটি **ঢাকা সিটি জরিপ** নামে পরিচিত। যেসব এলাকায় সিটি জরিপ সম্পন্ন হয়েছে, সেখানে সব ধরনের নতুন রেজিস্ট্রেশন ও নামজারির জন্য সিটি জরিপ খতিয়ান বাধ্যতামূলক।

---

## খতিয়ান যাচাইয়ের ৩টি অপরিহার্য পদক্ষেপ

১. **বায়া দলিলের ধারাবাহিকতা যাচাই:**
   বর্তমান বিক্রেতা কীভাবে জমির মালিক হলেন, সেই সূত্রে আরএস বা সিটি জরিপ খতিয়ানের মূল রেকর্ডীয় মালিক পর্যন্ত দলিলের ধারাবাহিক চেইন অব টাইটেল অক্ষুণ্ণ আছে কিনা নিশ্চিত হোন।

২. **ই-পর্চা পোর্টালে অনলাইন যাচাই:**
   [eporcha.gov.bd](https://www.eporcha.gov.bd) ওয়েবসাইটে গিয়ে বিভাগ, জেলা, উপজেলা এবং মৌজা নির্বাচন করে খতিয়ান নম্বর ও দাগ নম্বর সরকারি ডাটাবেজের সাথে মিলিয়ে দেখুন।

৩. **খাস, অর্পিত বা আদালতের নিষেধাজ্ঞা যাচাই:**
   সংশ্লিষ্ট সাব-রেজিস্ট্রি এবং এসিল্যান্ড অফিসে খোঁজ নিয়ে নিশ্চিত হোন যে জমিটি খাস, অর্পিত সম্পত্তি, কোনো ব্যাংকে দায়বদ্ধ বা দেওয়ানি আদালতের নিষেধাজ্ঞার আওতাভুক্ত নয়।

---

## সূত্র

- [ভূমি রেকর্ড ও ম্যাপ সেবা (ডিএলআরএমএস): খতিয়ান অনুসন্ধান ও কপির ফি](https://dlrms.land.gov.bd/)
- [ভূমি সেবা পোর্টাল: ভূমি রেকর্ড, নামজারি ও ভূমি উন্নয়ন কর](https://land.gov.bd/)
- [হাইকোর্ট বিভাগ, সিভিল রিভিশন ২০৯৮/২০০৭: খতিয়ান স্বত্বের দলিল নয় (ইংরেজি)](https://supremecourt.gov.bd/resources/documents/77972_CivilRevision_2098of2007.pdf)
- [হাইকোর্ট বিভাগ, ফার্স্ট আপিল ১৯১/২০১৭: খতিয়ান ও খাজনা রসিদ স্বত্ব সৃষ্টি করে না (ইংরেজি)](https://supremecourt.gov.bd/resources/documents/1520646_First_Appea_No.191_of_2017.pdf)
- [বাংলাপিডিয়া: জরিপ ও বন্দোবস্ত কার্যক্রম (ইংরেজি)](https://en.banglapedia.org/index.php/Survey_and_Settlement_Operations)
- [বাংলাদেশ পোস্ট, ৬ আগস্ট ২০২৩: বাংলাদেশ ডিজিটাল সার্ভের উদ্বোধন (ইংরেজি)](https://bangladeshpost.net/posts/journey-of-digital-land-survey-officially-begins-in-bangladesh-117865)
- [বিডিনিউজ২৪, ১৮ জানুয়ারি ২০২৬: জাল ভূমি নথি নিয়ে সতর্কতা](https://bangla.bdnews24.com/bangladesh/c1bb8c1e3fb6)
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-flat-registration-costs",
    slug: "dhaka-flat-registration-costs-breakdown",
    seoTitle: "Dhaka Flat Registration Cost & Stamp Duty",
    seoDescription: "What it costs to register a flat in Dhaka: stamp duty, registration fee, local government tax, and seller taxes under the Income Tax Act 2023.",
    category: "Buying",
    topics: ["tax"],
    title: "Dhaka Flat Registration Costs & Stamp Duty Breakdown",
    titleBn: "ঢাকায় ফ্ল্যাট রেজিস্ট্রেশন খরচ, স্ট্যাম্প ডিউটি ও সরকারি ফি-র হিসাব",
    excerpt:
      "What it costs to register a flat in Dhaka: stamp duty, registration fee and local government tax, plus the seller's and developer's taxes under the Income Tax Act 2023.",
    excerptBn:
      "ঢাকায় ফ্ল্যাট রেজিস্ট্রেশনের যাবতীয় খরচ: স্ট্যাম্প ডিউটি, রেজিস্ট্রেশন ফি, স্থানীয় সরকার কর এবং আয়কর আইন ২০২৩ অনুযায়ী করের হিসাব।",
    readTime: "5 min read",
    imageUrl: null,
    publishedAt: "2026-08-25T11:00:00.000Z",
    updatedAt: "2026-09-27T00:00:00.000Z",
    href: "/guides/dhaka-flat-registration-costs-breakdown",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Registration", "Stamp Duty", "Transfer Tax", "Taxes", "Dhaka"],
    tagsBn: ["রেজিস্ট্রেশন", "স্ট্যাম্প ডিউটি", "গেইন ট্যাক্স", "কর", "ঢাকা"],
    contentMarkdown: `
# Dhaka Flat Registration Costs & Stamp Duty Breakdown

> **Disclaimer:** Rates cited are for reference only. Verify all statutory fees with
> the relevant Sub-registry, NBR circular, or a qualified lawyer before any transaction.

Registering a flat you have bought in Dhaka involves several statutory charges, collected by the Sub-registry office before the deed is registered. Rates change with Finance Acts and NBR rules, so treat the figures below as a starting point and confirm them before you budget.

---

## Standard Cost Breakdown (City Corporation Areas)

| Charge | Paid by | Rate | Source |
| :--- | :--- | :--- | :--- |
| **Stamp Duty** | Buyer | 1.5% of the deed value | [Finance Act 2022, Schedule I](https://bdlaws.minlaw.gov.bd/act-1409/act-chapter-print-2323.html) |
| **Registration Fee** | Buyer | Set by the Government's fee table. Sub-registry charters list 1% to 2% of the deed value; confirm the current rate | [Registration Act 1908, s.78](https://bdlaws.minlaw.gov.bd/act-90/part-details-293.html) |
| **Local Government Tax** | Buyer | Varies by area: reported as 2% in Dhaka's city corporations; Sub-registry charters elsewhere list 3% | Confirm at your Sub-registry |
| **Transfer Tax (s.125)** | Seller | Set by NBR rules and varies by area. The Act's ceiling is the higher of 10% of the deed value or Tk 12 lakh per decimal of land (Tk 1,000 per square metre for a flat or building) | [Income Tax Act 2023, s.125](https://nbr.gov.bd/uploads/acts/Income_tax_act_2023.pdf) |
| **Developer Tax (s.126)** | Developer | Set by NBR rules and varies by area. Capped at Tk 1,600 per square metre of residential floor space, and 5% of the deed value for the land share | [Income Tax Act 2023, s.126](https://nbr.gov.bd/uploads/acts/Income_tax_act_2023.pdf) |

The seller's transfer tax is often called "gain tax". Sections 125 and 126 of the Income Tax Act 2023 replaced sections 53H and 53FF of the old Income Tax Ordinance 1984.

---

## Example: 1,500 Sqft Flat at Tk 1.5 Crore in Mirpur

The buyer's registration costs, using the rates above:

1. **Stamp Duty (1.5%)**: Tk 2,25,000
2. **Registration Fee (1% to 2%)**: Tk 1,50,000 to Tk 3,00,000
3. **Local Government Tax (2% to 3%)**: Tk 3,00,000 to Tk 4,50,000
4. **Total**: about Tk 6,75,000 to Tk 9,75,000, plus deed-writing and drafting charges, which vary.

The registration fee and local government tax are given as ranges because the official figures published online disagree and are out of date. Ask your Sub-registry for the current rates before you budget.

The seller's transfer tax and the developer's tax are not in this total. If you are buying from a developer, ask whether the price includes the developer's tax. For 1,500 sqft (about 139 square metres) it can be up to about Tk 2.2 lakh, plus up to 5% of the deed value for the land share.

> **Pro Tip**: Always demand an official receipt (e-Chalan) for every fee paid at the Sub-registry. Never hand over unreceipted cash for statutory fees.

---

## Sources

- [Finance Act 2022: stamp duty on instruments, Schedule I (Conveyance)](https://bdlaws.minlaw.gov.bd/act-1409/act-chapter-print-2323.html)
- [Registration Act 1908, Part XIII: fees for registration](https://bdlaws.minlaw.gov.bd/act-90/part-details-293.html)
- [Income Tax Act 2023 as amended by the Finance Act 2024, sections 125 and 126 (NBR)](https://nbr.gov.bd/uploads/acts/Income_tax_act_2023.pdf)
- Registration fee and local government tax as reported for Dhaka by [The Business Standard (27 May 2023)](https://www.tbsnews.net/economy/budget/govt-double-gain-tax-land-flat-registration-638738)
- Sub-registry citizen charters, which list different rates and predate current law: [Kumarkhali, updated 26 Mar 2021](https://sr.kumarkhali.kushtia.gov.bd/pages/static-pages/69811b1ca31054345f1de98b) and [Bheramara, updated 30 Mar 2019](https://sr.bheramara.kushtia.gov.bd/site/page/1b26ca6c-ec53-49f3-bc43-0ceeea7bf2f1)
    `.trim(),
    contentMarkdownBn: `
# ঢাকায় ফ্ল্যাট রেজিস্ট্রেশন খরচ ও স্ট্যাম্প ডিউটির বিস্তারিত

> **সতর্কতা:** উল্লেখিত কর ও ফি-র হার অর্থ আইন ও এনবিআরের বিধিমালার আলোকে পরিবর্তনশীল। চুক্তি করার পূর্বে নিকটস্থ সাব-রেজিস্ট্রি অফিসে হালনাগাদ সরকারি হার যাচাই করে নিন।

ঢাকায় ফ্ল্যাট কেনার পর সাব-রেজিস্ট্রি অফিসে দলিল রেজিস্ট্রি করতে বেশ কিছু সরকারি ফি ও শুল্ক পরিশোধ করতে হয়।

---

## আদর্শ খরচের তালিকা (সিটি কর্পোরেশন এলাকা)

| ফি বা শুল্কের বিবরণ | প্রদেয় পক্ষ | সরকারি হার | রেফারেন্স |
| :--- | :--- | :--- | :--- |
| **স্ট্যাম্প ডিউটি** | ক্রেতা | দলিলের মূল্যের ১.৫% | [অর্থ আইন ২০২২, প্রথম তফসিল](https://bdlaws.minlaw.gov.bd/act-1409/act-chapter-print-2323.html) |
| **রেজিস্ট্রেশন ফি** | ক্রেতা | ১% থেকে ২% (সাব-রেজিস্ট্রি চার্টার অনুযায়ী) | [রেজিস্ট্রেশন আইন ১৯০৮, ধারা ৭৮](https://bdlaws.minlaw.gov.bd/act-90/part-details-293.html) |
| **স্থানীয় সরকার কর** | ক্রেতা | সিটি কর্পোরেশন এলাকায় ২% (অন্যান্য এলাকায় ৩%) | সংশ্লিষ্ট সাব-রেজিস্ট্রি অফিস |
| **উৎস কর / গেইন ট্যাক্স (ধারা ১২৫)** | বিক্রেতা | এনবিআরের বিধিতে ঠিক হয়, এলাকাভেদে আলাদা। আইনে সর্বোচ্চ সীমা: দলিলমূল্যের ১০% অথবা জমিতে প্রতি শতাংশে ১২ লাখ টাকা (ফ্ল্যাট বা ভবনে প্রতি বর্গমিটারে ১,০০০ টাকা), যেটা বেশি | [আয়কর আইন ২০২৩, ধারা ১২৫](https://nbr.gov.bd/uploads/acts/Income_tax_act_2023.pdf) |
| **ডেভেলপার ট্যাক্স (ধারা ১২৬)** | ডেভেলপার | এলাকাভেদে প্রতি বর্গমিটারে সর্বোচ্চ ১,৬০০ টাকা | [আয়কর আইন ২০২৩, ধারা ১২৬](https://nbr.gov.bd/uploads/acts/Income_tax_act_2023.pdf) |

---

## উদাহরণ: মিরপুরে ১.৫ কোটি টাকার ১,৫০০ বর্গফুটের ফ্ল্যাট

ক্রেতার আনুমানিক রেজিস্ট্রেশন খরচ:
1. **স্ট্যাম্প ডিউটি (১.৫%)**: ২,২৫,০০০ টাকা
2. **রেজিস্ট্রেশন ফি (১%-২%)**: ১,৫০,০০০ থেকে ৩,০০,০০০ টাকা
3. **স্থানীয় সরকার কর (২%-৩%)**: ৩,০০,০০০ থেকে ৪,৫০,০০০ টাকা
4. **মোট খরচ**: প্রায় ৬,৭৫,০০০ থেকে ৯,৭৫,০০০ টাকা (দলিল লেখক ও হলফনামা খরচ ব্যতিরেকে)।

> **জরুরি পরামর্শ:** সাব-রেজিস্ট্রি অফিসে যেকোনো ফি পরিশোধের ক্ষেত্রে অবশ্যই সরকারি ই-চালান বা রসিদ সংগ্রহ করুন।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-katha-bigha-decimal",
    slug: "understanding-katha-bigha-decimal-sqft",
    seoTitle: "Katha, Bigha, Decimal & Sqft Explained",
    category: "Buying",
    title: "Understanding Katha, Bigha, Decimal & Sqft in Bangladesh",
    titleBn: "কাঠা, বিঘা, শতাংশ ও স্কয়ারফুটের পরিমাপ ও রূপান্তরের হিসাব",
    excerpt:
      "Demystifying land measurement units used across Dhaka, Chittagong, and rural Bangladesh, with quick formulas to convert katha to square feet.",
    excerptBn:
      "ঢাকা, চট্টগ্রামসহ সারাদেশে প্রচলিত ভূমি পরিমাপের একক এবং কাঠা থেকে বর্গফুটে রূপান্তরের সহজ হিসাব।",
    readTime: "4 min read",
    imageUrl: null,
    publishedAt: "2026-09-01T08:15:00.000Z",
    updatedAt: "2026-09-27T00:00:00.000Z",
    href: "/guides/understanding-katha-bigha-decimal-sqft",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Katha", "Bigha", "Decimal", "Measurement", "Land Area"],
    tagsBn: ["কাঠা", "বিঘা", "শতাংশ", "পরিমাপ", "জমির আয়তন"],
    contentMarkdown: `
# Understanding Katha, Bigha, Decimal & Sqft

Property listings in Bangladesh switch fluidly between imperial, metric, and traditional Bengali measurement units. Here is the standard reference table.

---

## Key Land Conversion Benchmarks

- **1 Katha** = **720 Square Feet (sqft)** = **66.89 Square Metres (sqm)** = **1.65 Decimal (Shatangsho)**
- **20 Katha** = **1 Bigha** = **14,400 Square Feet** = **33 Decimal**
- **1 Acre** = **100 Decimal** = **43,560 Square Feet** (about 3 Bighas, which is 43,200 sqft)
- **1 Chhatak** = **45 Square Feet** (1/16th of a Katha)

---

## Carpet Area vs. Super Built-up Area in Apartments
When buying an apartment advertised as "1,800 sqft":
- **Carpet Area**: The actual net usable floor space inside walls (typically ~1,350 sqft).
- **Common Area Share**: Staircases, lift lobby, substation room, and generator space are added (typically 20% to 25% extra).
- **Always ask for the approved structural floor plan** to verify the exact usable carpet area before signing contracts.
    `.trim(),
    contentMarkdownBn: `
# কাঠা, বিঘা, শতাংশ ও স্কয়ারফুটের সহজ হিসাব

বাংলাদেশে প্রপার্টি লিস্টিংয়ে প্রচলিত দেশীয় এককের পাশাপাশি আন্তর্জাতিক মেট্রিক ও স্কয়ারফুটের ব্যবহার লক্ষ্য করা যায়। নিচে প্রয়োজনীয় হিসাবসমূহ তুলে ধরা হলো:

---

## প্রধান একক ও রূপান্তর

- **১ কাঠা** = **৭২০ বর্গফুট (sqft)** = **৬৬.৮৯ বর্গমিটার** = **১.৬৫ শতাংশ (শতক)**
- **২০ কাঠা** = **১ বিঘা** = **১৪,৪০০ বর্গফুট** = **৩৩ শতাংশ**
- **১ একর** = **১০০ শতাংশ** = **৪৩,৫৬০ বর্গফুট** (প্রায় ৩ বিঘা ৮ ছটাক)
- **১ ছটাক** = **৪৫ বর্গফুট** (১ কাঠার ১৬ ভাগের ১ ভাগ)

---

## ফ্ল্যাটের কার্পেট এরিয়া বনাম সুপার বিল্ট-আপ এরিয়া

একটি ফ্ল্যাট "১,৮০০ স্কয়ারফুট" হিসেবে বিজ্ঞাপন দেওয়া হলে বাস্তব হিসাব:
- **কার্পেট এরিয়া (প্রকৃত ব্যবহারের জায়গা):** ঘরের দেয়ালের ভেতরের ব্যবহারযোগ্য স্থান (সাধারণত প্রায় ১,৩৫০ বর্গফুট)।
- **কমন স্পেস শেয়ার:** সিঁড়ি, লিফট লবি, জেনারেটর রুম ও সাব-স্টেশনের জন্য অতিরিক্ত ২০% থেকে ২৫% যোগ করা হয়।
- ফ্ল্যাট বুকিং দেওয়ার আগে অনুমোদিত ফ্লোর প্ল্যান দেখে কার্পেট এরিয়া নিশ্চিত হয়ে নিন।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-apartment-inspection-checklist",
    slug: "dhaka-apartment-buyer-inspection-checklist",
    seoTitle: "Dhaka Flat Inspection: 7 Things to Check",
    category: "Buying",
    title: "Pre-Purchase Checklist: 7 Things to Inspect in a Dhaka Apartment",
    titleBn: "ফ্ল্যাট কেনার আগে গুরুত্বপূর্ণ চেকলিস্ট: ঢাকায় ফ্ল্যাট পরিদর্শনের ৭টি বিষয়",
    excerpt:
      "Essential checks before buying an apartment in Dhaka: RAJUK plan approval, standby generator backup limits, sub-station specs, and parking allocation.",
    excerptBn:
      "ঢাকায় ফ্ল্যাট কেনার পূর্বে করণীয়: রাজউক অনুমোদিত নকশা, ব্যাকআপ জেনারেটর ক্ষমতা, সাব-স্টেশন ও পার্কিং বরাদ্দের সুস্পষ্ট যাচাই।",
    readTime: "5 min read",
    imageUrl: null,
    publishedAt: "2026-09-05T12:00:00.000Z",
    href: "/guides/dhaka-apartment-buyer-inspection-checklist",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Checklist", "Inspection", "Dhaka", "RAJUK", "Amenities"],
    tagsBn: ["চেকলিস্ট", "পরিদর্শন", "ঢাকা", "রাজউক", "সুযোগ-সুবিধা"],
    contentMarkdown: `
# Pre-Purchase Checklist: 7 Things to Inspect in a Dhaka Apartment

Before signing a deed or transferring a booking deposit for a Dhaka flat, run through this inspection checklist:

1. **RAJUK Approved Plan vs. Built Reality**:
   Check if the building matches the sanctioned setback rules and floor count. Deviation from the RAJUK approved design exposes the building to demolition notices or utility disconnection.

2. **Occupancy Certificate (*Shonod*)**:
   Under building construction rules, buildings constructed in Dhaka require an official Occupancy Certificate from RAJUK before residents move in.

3. **Dedicated Generator Load Capacity**:
   Ask specifically: *Does the standby generator support air conditioning and refrigerators during load-shedding, or only lights and fans?*

4. **Gas Connection vs. LPG Reticulation**:
   With new pipeline connections paused, confirm whether the building has a centralized LPG cylinder manifold system or requires individual 12kg cylinder hauling.

5. **Car Parking Allocation in Deed**:
   Verify whether your parking spot is explicitly earmarked with a number on the ground plan in the deed, rather than sold on a vague "common allocation" basis.

6. **Sub-station & Transformer Capacity**:
   For buildings over 6 stories, confirm the presence of a dedicated electrical sub-station and DESCO/DPDC sanctioned transformer capacity.

7. **Solar Panel Compliance**:
   Ensure rooftop solar setups meet utility net-metering standards where applicable.
    `.trim(),
    contentMarkdownBn: `
# ঢাকায় ফ্ল্যাট কেনার পূর্বে ৭টি জরুরি পরিদর্শন চেকলিস্ট

বায়না চুক্তি করার আগে ফ্ল্যাট পরিদর্শনের এই গুরুত্বপূর্ণ বিষয়গুলো মিলিয়ে নিন:

১. **রাজউক অনুমোদিত নকশা বনাম বাস্তব নির্মাণ:**
   ভবনের সেটব্যাক ও ফ্লোর সংখ্যা রাজউকের অনুমোদিত প্ল্যানের সাথে মিলছে কিনা তা যাচাই করুন। প্ল্যান বহির্ভূত নির্মাণ পরবর্তীতে উচ্ছেদ ঝুঁকির মুখে পড়তে পারে।

২. **অকুপেন্সি সার্টিফিকেট (ব্যবহার সনদ):**
   ইমারত নির্মাণ বিধিমালা অনুযায়ী ভবন নির্মাণের পর রাজউক থেকে অকুপেন্সি সার্টিফিকেট নেওয়া বাধ্যতামূলক।

৩. **স্ট্যান্ডবাই জেনারেটরের লোড ক্ষমতা:**
   বিদ্যুৎ চলে গেলে জেনারেটরে এসি ও ফ্রিজ চলবে কি না, নাকি কেবল লাইট ও ফ্যান চলবে, তা নির্দিষ্টভাবে জেনে নিন।

৪. **গ্যাস সংযোগ ব্যবস্থা:**
   পাইপলাইন সংযোগ বন্ধ থাকায় ভবনে সেন্ট্রালাইজড এলপিজি রিটিকুলেশন সিস্টেম আছে কি না তা নিশ্চিত হোন।

৫. **দলিলে সুনির্দিষ্ট পার্কিং নম্বর:**
   গাড়ি পার্কিং স্পেস দলিলে সুনির্দিষ্ট নম্বর ও লেআউটসহ বরাদ্দ আছে কি না তা দেখুন।

৬. **বৈদ্যুতিক সাব-স্টেশন ও ট্রান্সফরমার:**
   ছয় তলার অধিক ভবনের ক্ষেত্রে নিজস্ব বৈদ্যুতিক সাব-স্টেশন ও ট্রান্সফরমারের সঠিক ক্ষমতা যাচাই করুন।

৭. **সোলার প্যানেল সুবিধা:**
   ভবনের ছাদে স্থাপিত সৌর প্যানেলের কার্যক্ষমতা নিশ্চিত করুন।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },

  {
    id: "guide-direct-listing-saves-broker-commission",
    slug: "direct-listing-saves-broker-commission-dhaka",
    seoTitle: "Direct Listing: Save Broker Fees in Dhaka",
    category: "Selling",
    title: "How Direct Property Listing Saves Lakhs in Dhaka",
    titleBn: "সরাসরি প্রপার্টি লিস্টিংয়ে ঢাকায় কীভাবে লাখ লাখ টাকা ব্রোকার কমিশন বাঁচে",
    excerpt:
      "How a typical 1-2% broker commission can cost each side up to Tk 5 lakh on a Tk 2.5 crore flat, and why direct-owner listings offer cleaner transactions.",
    excerptBn:
      "ফ্ল্যাট কেনাবেচায় অপ্রয়োজনীয় ১-২% দালাল খরচ কীভাবে লেনদেনের খরচ বাড়ায় এবং সরাসরি মালিকের সাথে লেনদেন কেন বেশি নিরাপদ।",
    readTime: "3 min read",
    imageUrl: null,
    publishedAt: "2026-09-10T14:30:00.000Z",
    href: "/guides/direct-listing-saves-broker-commission-dhaka",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Direct Listing", "Zero Commission", "Broker Fee", "Dhaka Owners"],
    tagsBn: ["সরাসরি লিস্টিং", "শূন্য কমিশন", "দালালমুক্ত", "ঢাকা ওনার্স"],
    contentMarkdown: `
# How Direct Property Listing Saves Lakhs in Dhaka

In Dhaka's traditional property market, informal brokers (*Dalals*) frequently insert themselves between owners and seekers.

---

## The Hidden Cost of Intermediaries
- On a **Tk 2.5 Crore flat** in Gulshan or Dhanmondi, a 2% brokerage commission is Tk 5 lakh from each side: **Tk 10 lakh** in total drained from the transaction.
- Beyond fees, intermediaries often inflate asking prices or conceal physical drawbacks to rush deals through.

---

## The HomeNet Advantage
1. **Direct Owner Contact**: Talk directly to the actual title holder.
2. **Listing Details in One Place**: See the floor, facing, amenities and map location the owner has given before you travel for an inspection.
3. **Zero Commission**: HomeNet charges zero broker commission to both seekers and owners.
    `.trim(),
    contentMarkdownBn: `
# সরাসরি প্রপার্টি লিস্টিংয়ে ঢাকায় কীভাবে লাখ লাখ টাকা বাঁচে

ঢাকার সনাতন প্রপার্টি বাজারে অনানুষ্ঠানিক মধ্যস্বত্বভোগী বা দালালদের কারণে ক্রেতা ও মালিক উভয় পক্ষই ক্ষতিগ্রস্ত হন।

---

## মধ্যস্বত্বভোগীর অদৃশ্য ব্যয়
- গুলশান বা ধানমন্ডিতে **২.৫ কোটি টাকার ফ্ল্যাটে** উভয় পক্ষ থেকে ২% করে কমিশন বাবদ **১০ লাখ টাকা** অপচয় হয়।
- এছাড়া দ্রুত চুক্তি করানোর উদ্দেশ্যে অনেক সময় প্রপার্টির ত্রুটি গোপন করা বা অবাস্তব দাম হাঁকানোর প্রবণতা থাকে।

---

## হোমনেটের সরাসরি সুবিধা
১. **সরাসরি মালিকের সাথে যোগাযোগ:** প্রকৃত মালিকের সাথে সরাসরি কথা বলে দরদাম করুন।
২. **সব তথ্য এক জায়গায়:** মালিকের দেওয়া ফ্লোর, অভিমুখ ও ম্যাপ লোকেশন আগেই দেখে পরিদর্শনে যান।
৩. **সম্পূর্ণ দালালমুক্ত ও শূন্য কমিশন:** হোমনেটে ক্রেতা ও বিক্রেতা উভয় পক্ষের জন্যই কোনো ব্রোকার ফি নেই।
    `.trim(),
    author: {
      name: "HomeNet Team",
    },
  },
  {
    id: "guide-rent-advance-law",
    slug: "bangladesh-rent-advance-law-tenant-rights",
    seoTitle: "Advance Rent Limits for Tenants in Bangladesh",
    seoDescription: "The Premises Rent Control Act 1991 caps advance rent at one month and bars security deposits, yet three to six months is often demanded. Your rights.",
    category: "Renting",
    topics: ["legal"],
    title: "How Much Advance Rent Can a Landlord Legally Demand in Bangladesh?",
    titleBn: "বাড়িভাড়ায় অগ্রিম কত মাস নেওয়া যায়? ভাড়াটিয়ার আইনি অধিকার",
    excerpt:
      "The Premises Rent Control Act 1991 caps advance rent at one month and bars security deposits outright — yet three to six months is routinely demanded. What the law says, and what a tenant can do.",
    excerptBn:
      "১৯৯১ সালের বাড়ি ভাড়া নিয়ন্ত্রণ আইনে অগ্রিম ভাড়ার সীমা এক মাস এবং জামানত নেওয়া নিষিদ্ধ, অথচ ৩–৬ মাস অগ্রিম চাওয়াই স্বাভাবিক হয়ে দাঁড়িয়েছে। আইন কী বলে এবং ভাড়াটিয়া কী করতে পারেন।",
    readTime: "6 min read",
    imageUrl: null,
    publishedAt: "2026-10-30T09:00:00.000Z",
    updatedAt: "2026-12-24T06:00:00.000Z",
    href: "/guides/bangladesh-rent-advance-law-tenant-rights",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Renting", "Rent Control Act", "Tenant Rights", "Advance Rent", "Dhaka"],
    tagsBn: ["ভাড়া", "বাড়ি ভাড়া নিয়ন্ত্রণ আইন", "ভাড়াটিয়ার অধিকার", "অগ্রিম ভাড়া", "ঢাকা"],
    author: {
      name: "HomeNet Team",
    },
    faq: [
      {
        question: "Do you get your rent advance back in Bangladesh?",
        answer:
          "Yes for anything above one month's rent, if you claim it in time. The Premises Rent Control Act 1991 bars security deposits and lets a landlord take at most one month's rent in advance without the Rent Controller's permission. If you paid more, section 14 lets the Rent Controller order it refunded or adjusted, but you must apply within six months of paying it. For the rest, your agreement decides, so write down whether the advance is adjusted against the last month's rent or refunded within a set number of days after you move out.",
        questionBn: "বাংলাদেশে বাড়িভাড়ার অগ্রিম টাকা কি ফেরত পাওয়া যায়?",
        answerBn:
          "এক মাসের ভাড়ার বেশি যা দিয়েছেন, সময়মতো দাবি করলে তা ফেরত পেতে পারেন। ১৯৯১ সালের বাড়ি ভাড়া নিয়ন্ত্রণ আইনে জামানত নেওয়া নিষিদ্ধ, আর ভাড়া নিয়ন্ত্রকের অনুমতি ছাড়া এক মাসের বেশি অগ্রিম নেওয়া যায় না। এর বেশি দিয়ে থাকলে ১৪ ধারা অনুযায়ী ভাড়া নিয়ন্ত্রক টাকাটা ফেরত বা সমন্বয়ের আদেশ দিতে পারেন, তবে টাকা দেওয়ার ছয় মাসের মধ্যে আবেদন করতে হবে। বাকিটা চুক্তির ওপর নির্ভর করে, তাই চুক্তিতে লিখে রাখুন, অগ্রিমের টাকা শেষ মাসের ভাড়ার সঙ্গে কাটা যাবে, নাকি বাসা ছাড়ার নির্দিষ্ট কত দিনের মধ্যে ফেরত দেওয়া হবে।",
      },
      {
        question: "How much can a landlord legally raise rent in Bangladesh, and how often?",
        answer:
          "Up to the standard rent, which can be reset every two years. Under the Premises Rent Control Act 1991, the Rent Controller sets the standard rent for a year at 15% of the property's market value when the landlord or the tenant applies. A landlord cannot recover an increase above it, even if the agreement allows one, apart from a few exceptions such as extra rent both sides agree for improvements. In practice few people apply, and a yearly increase written into the agreement is common in Dhaka, so settle the amount before you sign.",
        questionBn: "বাংলাদেশে বাড়িওয়ালা আইনত কত ভাড়া বাড়াতে পারেন, কত দিন পরপর?",
        answerBn:
          "মানসম্মত ভাড়া পর্যন্ত, আর তা প্রতি দুই বছর পর নতুন করে ঠিক করা যায়। ১৯৯১ সালের বাড়ি ভাড়া নিয়ন্ত্রণ আইন অনুযায়ী বাড়িওয়ালা বা ভাড়াটিয়া আবেদন করলে ভাড়া নিয়ন্ত্রক মানসম্মত ভাড়া ঠিক করেন, বছরে বাড়ির বাজারমূল্যের ১৫%। চুক্তিতে লেখা থাকলেও এর চেয়ে বেশি বাড়ানো ভাড়া আদায় করা যায় না, তবে কয়েকটি ব্যতিক্রম আছে, যেমন বাড়ির উন্নয়নের জন্য দুই পক্ষ মিলে ঠিক করা বাড়তি ভাড়া। বাস্তবে খুব কম মানুষই আবেদন করেন, আর ঢাকায় চুক্তিতে বছরে একবার ভাড়া বাড়ানোর শর্ত লেখা প্রচলিত, তাই সই করার আগেই পরিমাণটা ঠিক করে নিন।",
      },
      {
        question: "Is a three-month advance illegal?",
        answer:
          "Without the Rent Controller's prior written permission, it is outside what the Act permits. Common, but not lawful.",
        questionBn: "তিন মাসের অগ্রিম কি বেআইনি?",
        answerBn:
          "ভাড়া নিয়ন্ত্রকের পূর্ব লিখিত অনুমতি ছাড়া এটি আইনের অনুমোদিত সীমার বাইরে। প্রচলিত, কিন্তু আইনসম্মত নয়।",
      },
      {
        question: "Can the landlord keep the advance if I leave early?",
        answer:
          "The agreement governs, which is exactly why the refund terms matter. The Act does not entitle a landlord to retain money as a penalty.",
        questionBn: "আগে চলে গেলে বাড়িওয়ালা কি অগ্রিম রেখে দিতে পারেন?",
        answerBn:
          "চুক্তিই নির্ধারক, ঠিক এ কারণেই ফেরতের শর্ত লিখে রাখা জরুরি। শাস্তি হিসেবে টাকা আটকে রাখার অধিকার আইন দেয় না।",
      },
    ],
    contentMarkdown: `
# How Much Advance Rent Can a Landlord Legally Demand?

> **Disclaimer:** This is general information, not legal advice. Confirm the current
> text of the Act with the Rent Controller's office or a qualified lawyer before acting.

Ask almost any tenant in Dhaka what they paid to move in and the answer is three months' advance. Sometimes six. Occasionally twelve. Ask what the law allows, and almost nobody knows.

The gap between those two answers is the subject of this guide.

---

## What the law actually says

Tenancies in Bangladesh are governed by the **Premises Rent Control Act, 1991**. On advance money, the Act is far stricter than common practice suggests:

- A landlord **may not take a security deposit** — not as *salami*, not as *premium*, not under any other name.
- A landlord **may not take more than one month's rent in advance** without the **prior written permission of the Rent Controller**.

There is one narrow exception: a **long lease of not less than twenty years** granted for development purposes, where a premium may be allowed.

So the ordinary Dhaka arrangement — three months' advance, non-refundable, agreed verbally — has no basis in the Act.

---

## Why nobody follows it

Three reasons, and it is worth being honest about all three:

1. **Demand outruns supply.** In sought-after areas a landlord can simply move to the next applicant, so the tenant who insists on the law loses the flat.
2. **Penalties are weak.** The fines in sections 23 to 27 were written in 1991. Taking more than the law allows can cost a landlord up to twice the extra amount the first time, but several other fines are only a few hundred taka. Our [guide to the 1991 Act](/guides/house-rent-control-act-1991-bangladesh) lists them.
3. **Almost nobody files.** Enforcement requires a tenant to approach the Rent Controller, which most will not do while they still need the flat.

---

## What a tenant can realistically do

Insisting on the one-month rule will often cost you the flat. These steps are more practical:

**Get every taka in writing.** A receipt naming the amount, the date, and what it is for turns a disputed payment into a documented one. Refusal to issue a receipt is itself a warning sign.

**Write the refund terms into the agreement.** State when the advance is returned, what may be deducted, and within how many days after vacating. "Adjusted against the last months' rent" is clearer than "refundable", because it is self-executing.

**Record the flat's condition on day one.** Photograph every room, the fittings, the meters and any existing damage, and email the set to yourself and the landlord. Most deposit disputes are arguments about who broke what.

**Know where the Rent Controller sits.** You may never need the office, but a landlord who learns the tenant knows it exists often becomes more reasonable.

---

## Questions tenants ask

**Is a three-month advance illegal?**
Without the Rent Controller's prior written permission, it is outside what the Act permits. Common, but not lawful.

**Can the landlord keep the advance if I leave early?**
The agreement governs, which is exactly why the refund terms matter. The Act does not entitle a landlord to retain money as a penalty.

**Can rent be raised whenever the landlord likes?**
No. The Act provides for a fair rent and limits how often it may be increased. A yearly increase written into the agreement is the norm in practice.

**Does any of this apply to short stays?**
A holiday or serviced stay of a few nights is a different kind of arrangement, and the booking terms govern it.

---

## Where HomeNet fits

Most of the pressure to pay a large advance comes through a broker who has no stake in the tenancy that follows. On HomeNet you talk to the owner directly — which is also the person who can actually agree to the terms above.

Browse [flats to rent](/rent) and ask the owner about the advance before you visit.
`,
    contentMarkdownBn: `
# বাড়িভাড়ায় অগ্রিম কত মাস নেওয়া যায়?

> **দ্রষ্টব্য:** এটি সাধারণ তথ্য, আইনি পরামর্শ নয়। পদক্ষেপ নেওয়ার আগে ভাড়া নিয়ন্ত্রকের
> দপ্তর বা একজন আইনজীবীর সঙ্গে আইনের বর্তমান পাঠ মিলিয়ে নিন।

ঢাকায় যেকোনো ভাড়াটিয়াকে জিজ্ঞেস করুন বাসায় ওঠার সময় কত দিতে হয়েছিল — উত্তর আসবে তিন মাসের অগ্রিম। কখনো ছয় মাস, কখনো বারো। আর আইনে কত অনুমোদিত জিজ্ঞেস করলে প্রায় কেউই জানেন না।

এই দুই উত্তরের ফারাকটাই এই লেখার বিষয়।

---

## আইন আসলে কী বলে

বাংলাদেশে ভাড়া সম্পর্ক পরিচালিত হয় **বাড়ি ভাড়া নিয়ন্ত্রণ আইন, ১৯৯১** দিয়ে। অগ্রিম টাকার ব্যাপারে আইনটি প্রচলিত রীতির চেয়ে অনেক কড়া:

- বাড়িওয়ালা **কোনো জামানত বা সিকিউরিটি নিতে পারবেন না** — সালামি, প্রিমিয়াম বা অন্য যে নামেই হোক।
- ভাড়া নিয়ন্ত্রকের **পূর্ব লিখিত অনুমতি ছাড়া এক মাসের ভাড়ার বেশি অগ্রিম নেওয়া যাবে না**।

একটি সংকীর্ণ ব্যতিক্রম আছে: উন্নয়নের উদ্দেশ্যে **কমপক্ষে বিশ বছরের দীর্ঘমেয়াদি ইজারার** ক্ষেত্রে প্রিমিয়াম নেওয়া যেতে পারে।

অর্থাৎ ঢাকার স্বাভাবিক ব্যবস্থা — মুখের কথায় তিন মাসের অফেরতযোগ্য অগ্রিম — আইনে এর ভিত্তি নেই।

---

## তবু কেন কেউ মানে না

তিনটি কারণ, এবং তিনটিই খোলাখুলি বলা দরকার:

১. **চাহিদা জোগানের চেয়ে বেশি।** ভালো এলাকায় বাড়িওয়ালা সহজেই পরের আবেদনকারীর কাছে যেতে পারেন, ফলে আইন ধরে বসে থাকা ভাড়াটিয়া বাসাটাই হারান।

২. **জরিমানা দুর্বল।** ২৩ থেকে ২৭ ধারার জরিমানাগুলো ১৯৯১ সালে লেখা। আইনের বাইরে টাকা নিলে প্রথমবার বাড়তি টাকার দ্বিগুণ পর্যন্ত জরিমানা হতে পারে, তবে আরও কয়েকটি জরিমানা মাত্র কয়েক শ টাকা। তালিকা আছে আমাদের [১৯৯১ সালের আইনের গাইডে](/guides/house-rent-control-act-1991-bangladesh)।

৩. **প্রায় কেউ অভিযোগ করেন না।** এর জন্য ভাড়া নিয়ন্ত্রকের কাছে যেতে হয়, যা বাসায় থাকা অবস্থায় বেশিরভাগ মানুষ করতে চান না।

---

## ভাড়াটিয়া বাস্তবে কী করতে পারেন

এক মাসের নিয়মে অনড় থাকলে প্রায়ই বাসাটি হাতছাড়া হয়। নিচের পদক্ষেপগুলো বেশি কাজে দেয়:

**প্রতিটি টাকার রসিদ নিন।** অঙ্ক, তারিখ ও কী বাবদ — এই তিনটি লেখা রসিদ বিতর্কিত লেনদেনকে প্রমাণে পরিণত করে। রসিদ দিতে অস্বীকৃতি নিজেই একটি সতর্কসংকেত।

**ফেরতের শর্ত চুক্তিতে লিখুন।** কবে ফেরত, কী কাটা যাবে, বাসা ছাড়ার কত দিনের মধ্যে — সব লিখুন। "শেষ মাসগুলোর ভাড়ার সঙ্গে সমন্বয় হবে" লেখা "ফেরতযোগ্য" লেখার চেয়ে নিরাপদ, কারণ তা নিজে থেকেই কার্যকর হয়।

**প্রথম দিনেই বাসার অবস্থা রেকর্ড করুন।** প্রতিটি ঘর, ফিটিংস, মিটার ও আগে থেকে থাকা ক্ষতির ছবি তুলে নিজের ও বাড়িওয়ালার ইমেইলে পাঠিয়ে রাখুন। জামানত নিয়ে বেশিরভাগ বিরোধ আসলে "কে কী নষ্ট করেছে" নিয়ে।

**ভাড়া নিয়ন্ত্রকের দপ্তর কোথায় জেনে রাখুন।** হয়তো কখনো দরকার হবে না, তবে ভাড়াটিয়া বিষয়টি জানেন বুঝলে বাড়িওয়ালা অনেক সময় নমনীয় হন।

---

## যে প্রশ্নগুলো ভাড়াটিয়ারা করেন

**তিন মাসের অগ্রিম কি বেআইনি?**
ভাড়া নিয়ন্ত্রকের পূর্ব লিখিত অনুমতি ছাড়া এটি আইনের অনুমোদিত সীমার বাইরে। প্রচলিত, কিন্তু আইনসম্মত নয়।

**আগে চলে গেলে বাড়িওয়ালা কি অগ্রিম রেখে দিতে পারেন?**
চুক্তিই নির্ধারক — ঠিক এ কারণেই ফেরতের শর্ত লিখে রাখা জরুরি। শাস্তি হিসেবে টাকা আটকে রাখার অধিকার আইন দেয় না।

**বাড়িওয়ালা কি যখন খুশি ভাড়া বাড়াতে পারেন?**
না। আইনে ন্যায্য ভাড়ার বিধান আছে এবং কত ঘন ঘন বাড়ানো যাবে তার সীমা আছে। বাস্তবে চুক্তিতে বছরে একবার বৃদ্ধির শর্ত লেখাই রীতি।

**শর্ট-স্টের ক্ষেত্রেও কি এসব প্রযোজ্য?**
কয়েক রাতের হলিডে বা সার্ভিস স্টে ভিন্ন ধরনের ব্যবস্থা, সেখানে বুকিংয়ের শর্তই প্রযোজ্য।

---

## এখানে HomeNet কোথায়

বড় অঙ্কের অগ্রিমের চাপ বেশিরভাগ সময় আসে এমন দালালের মাধ্যমে, যার ভাড়া-সম্পর্কে কোনো দায় থাকে না। HomeNet-এ আপনি সরাসরি মালিকের সঙ্গে কথা বলেন — অর্থাৎ যিনি আসলে উপরের শর্তগুলোতে রাজি হতে পারেন।

[ভাড়ার ফ্ল্যাট দেখুন](/rent) এবং বাসা দেখতে যাওয়ার আগেই অগ্রিমের বিষয়ে জেনে নিন।
`,
  },
  {
    id: "guide-rent-checklist",
    slug: "dhaka-flat-rent-checklist-before-signing",
    seoTitle: "Renting in Dhaka: Checks Before You Sign",
    seoDescription: "Water pressure on the top floor, which lift runs in load-shedding, whose name the gas line is in, and what the agreement must say before you sign.",
    category: "Renting",
    title: "Renting a Flat in Dhaka: What to Check Before You Sign",
    titleBn: "ঢাকায় বাসা ভাড়া নেওয়ার আগে যে ১০টি বিষয় দেখে নেবেন",
    excerpt:
      "Water pressure on the top floor, which lift runs during load-shedding, whose name the gas line is in, and what the agreement must say — the checks that decide whether a flat is livable.",
    excerptBn:
      "উপরের তলায় পানির চাপ, লোডশেডিংয়ে কোন লিফট চলে, গ্যাস লাইন কার নামে, আর চুক্তিতে কী কী থাকতেই হবে — যে বিষয়গুলো ঠিক করে দেয় বাসাটি আসলে বাসযোগ্য কি না।",
    readTime: "7 min read",
    imageUrl: null,
    publishedAt: "2026-10-30T09:30:00.000Z",
    updatedAt: "2026-10-30T00:00:00.000Z",
    href: "/guides/dhaka-flat-rent-checklist-before-signing",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Renting", "Dhaka", "Checklist", "Tenant", "Rental Agreement"],
    tagsBn: ["ভাড়া", "ঢাকা", "চেকলিস্ট", "ভাড়াটিয়া", "ভাড়ার চুক্তি"],
    author: {
      name: "HomeNet Team",
    },
    contentMarkdown: `
# Renting a Flat in Dhaka: What to Check Before You Sign

Most people view a flat for fifteen minutes, in daylight, on a day the water happens to be running. Then they live with the decision for two years.

This is the list worth working through before you commit.

---

## 1. Visit at the worst hour, not the best

Ask to see the flat between 7 and 9 in the evening. That is when the building is full, the lift queue is longest, the kitchen smells of every floor reach the stairwell, and the street noise peaks. A flat that is pleasant then is pleasant always.

## 2. Water — run every tap yourself

Do not accept "water is fine". Open the kitchen tap and both bathroom taps at once and watch the pressure. On the fifth floor and above, ask specifically:
- What hours is the pump run?
- Is there a reserve tank, and when was it last cleaned?
- Has the building had a WASA supply problem this year?

Weak water pressure is the single most common reason tenants leave early.

## 3. Lift and generator — ask what runs during load-shedding

Buildings often have two lifts and a generator that powers only one. Ask which one, and whether the generator covers flats or only common areas. "Full generator backup" and "generator backup" mean very different things in practice.

## 4. Gas line — whose name, and is it legal

A Titas connection registered to the building is normal. An unregistered or shared line is a risk you inherit. Ask to see a recent bill, and check the name on it matches the owner.

## 5. Parking — written into the agreement or it does not exist

Verbal parking promises evaporate. If a space is included, the agreement must name it: which slot, for how many vehicles, and whether it is covered.

## 6. Who actually owns the flat

Ask to see the owner's NID and a document showing ownership. If you are dealing with a caretaker or a relative, ask for written authority to let. Paying advance to someone with no authority is the most expensive mistake in this list.

## 7. The service charge — what it covers and who sets it

Find out the amount, what it includes (lift, guard, cleaning, generator fuel, water bill), how often it has risen, and whether it is paid to the owner or to a flat-owners' association.

## 8. Mobile signal and internet

Check your own phone's signal inside the flat, not on the balcony. Ask which ISPs have a line into the building — in many areas only one or two do.

## 9. The agreement must say these things

- Monthly rent, and the date it is due
- Advance paid, and exactly how and when it is returned
- Any annual increase, as a stated percentage or amount
- Notice period on both sides
- Who pays for which repairs
- Service charge and utility responsibility

Both parties sign every page. You keep an original, not a photocopy.

## 10. Photograph everything on day one

Every room, every fitting, both meters with their readings, and every existing crack or stain. Email the set to yourself and to the owner on the day you move in. When the advance is being settled two years later, this is the only evidence that matters.

---

## Questions renters ask

**Should I pay anything before seeing the papers?**
No. A token to "hold" a flat before you have seen proof of ownership is money you may not see again.

**Is a broker necessary?**
No. On HomeNet listings come from owners, so the person showing you the flat is the person who can agree the terms.

**What if the owner refuses a written agreement?**
Treat it as a decision, not an obstacle. An owner unwilling to put the terms in writing is telling you how disputes will go.

---

Browse [flats to rent](/rent) and message the owner directly with the questions above before you spend an afternoon travelling.
`,
    contentMarkdownBn: `
# ঢাকায় বাসা ভাড়া নেওয়ার আগে যা দেখে নেবেন

বেশিরভাগ মানুষ দিনের বেলায় পনেরো মিনিট বাসা দেখেন — এমন একদিন, যেদিন ঘটনাচক্রে পানি আসছিল। তারপর সেই সিদ্ধান্ত নিয়ে দুই বছর থাকতে হয়।

চুক্তি করার আগে এই তালিকাটা একবার মিলিয়ে নেওয়া ভালো।

---

## ১. সবচেয়ে খারাপ সময়ে গিয়ে দেখুন

সন্ধ্যা ৭টা থেকে ৯টার মধ্যে বাসা দেখতে চান। তখনই ভবন ভর্তি থাকে, লিফটের লাইন সবচেয়ে বড় হয়, সিঁড়িতে সব তলার রান্নার গন্ধ আসে, রাস্তার শব্দও সর্বোচ্চ। যে বাসা তখন স্বস্তিদায়ক, সেটি সব সময়ই স্বস্তিদায়ক।

## ২. পানি — প্রতিটি কল নিজে খুলে দেখুন

"পানির সমস্যা নেই" কথাটা মেনে নেবেন না। রান্নাঘরের ও দুই বাথরুমের কল একসঙ্গে খুলে চাপ দেখুন। পাঁচতলা বা তার উপরে হলে আলাদা করে জিজ্ঞেস করুন:
- পাম্প কোন কোন সময় চালানো হয়?
- রিজার্ভ ট্যাংক আছে কি, শেষ কবে পরিষ্কার হয়েছে?
- এ বছর ওয়াসার সরবরাহে সমস্যা হয়েছে কি?

পানির চাপ কম — ভাড়াটিয়াদের আগেভাগে বাসা ছাড়ার সবচেয়ে সাধারণ কারণ এটিই।

## ৩. লিফট ও জেনারেটর — লোডশেডিংয়ে কী চলে জিজ্ঞেস করুন

অনেক ভবনে দুটি লিফট থাকে, কিন্তু জেনারেটরে চলে একটি। কোনটি চলে জেনে নিন, আর জেনারেটর ফ্ল্যাট পর্যন্ত যায় নাকি শুধু কমন এরিয়ায় — সেটিও। "ফুল জেনারেটর ব্যাকআপ" আর "জেনারেটর ব্যাকআপ" বাস্তবে সম্পূর্ণ আলাদা জিনিস।

## ৪. গ্যাস লাইন — কার নামে, বৈধ কি না

তিতাসের সংযোগ ভবনের নামে থাকা স্বাভাবিক। অনিবন্ধিত বা ভাগাভাগির লাইন হলে ঝুঁকিটা আপনার ঘাড়েই আসে। সাম্প্রতিক একটি বিল দেখতে চান এবং নাম মালিকের সঙ্গে মেলে কি না দেখুন।

## ৫. পার্কিং — চুক্তিতে লেখা না থাকলে নেই

মুখের পার্কিং প্রতিশ্রুতি টেকে না। জায়গা অন্তর্ভুক্ত থাকলে চুক্তিতে লিখতে হবে: কোন স্লট, কয়টি গাড়ির জন্য, ছাউনি আছে কি না।

## ৬. ফ্ল্যাটের মালিক আসলে কে

মালিকের এনআইডি ও মালিকানার প্রমাণপত্র দেখতে চান। কেয়ারটেকার বা আত্মীয়ের সঙ্গে কথা হলে ভাড়া দেওয়ার লিখিত অনুমতি দেখতে চান। অনুমতিহীন কারও হাতে অগ্রিম দেওয়া এই তালিকার সবচেয়ে ব্যয়বহুল ভুল।

## ৭. সার্ভিস চার্জ — কী কী অন্তর্ভুক্ত, কে ঠিক করে

অঙ্ক কত, কী কী ধরা (লিফট, দারোয়ান, পরিচ্ছন্নতা, জেনারেটরের তেল, পানির বিল), কত ঘন ঘন বেড়েছে, এবং টাকা মালিককে না ফ্ল্যাট ওনার্স সমিতিকে দিতে হয় — জেনে নিন।

## ৮. মোবাইল নেটওয়ার্ক ও ইন্টারনেট

বারান্দায় নয়, ঘরের ভেতরে নিজের ফোনের নেটওয়ার্ক দেখুন। ভবনে কোন কোন আইএসপির লাইন আছে জিজ্ঞেস করুন — অনেক এলাকায় মাত্র এক-দুটিরই থাকে।

## ৯. চুক্তিতে এই বিষয়গুলো থাকতেই হবে

- মাসিক ভাড়া এবং কত তারিখে দিতে হবে
- কত অগ্রিম দেওয়া হলো, কীভাবে ও কবে ফেরত
- বার্ষিক বৃদ্ধি থাকলে নির্দিষ্ট শতাংশ বা অঙ্কে
- দুই পক্ষের নোটিশের সময়সীমা
- কোন মেরামতের খরচ কে দেবে
- সার্ভিস চার্জ ও ইউটিলিটি বিলের দায়

দুই পক্ষ প্রতিটি পাতায় সই করবে। আপনি ফটোকপি নয়, মূল কপি রাখবেন।

## ১০. প্রথম দিনেই সব ছবি তুলে রাখুন

প্রতিটি ঘর, প্রতিটি ফিটিংস, রিডিংসহ দুই মিটার, এবং আগে থেকে থাকা প্রতিটি ফাটল বা দাগ। ওঠার দিনেই ছবিগুলো নিজের ও মালিকের ইমেইলে পাঠিয়ে রাখুন। দুই বছর পর অগ্রিমের হিসাব মেলানোর সময় একমাত্র এই প্রমাণটিই কাজে লাগে।

---

## যে প্রশ্নগুলো ভাড়াটিয়ারা করেন

**কাগজ দেখার আগে কি কোনো টাকা দেওয়া উচিত?**
না। মালিকানার প্রমাণ দেখার আগে বাসা "আটকে রাখার" জন্য দেওয়া টাকা অনেক সময় আর ফেরত আসে না।

**দালাল কি লাগবেই?**
না। HomeNet-এ বিজ্ঞাপন দেন মালিক নিজেই, তাই যিনি বাসা দেখাচ্ছেন তিনিই শর্তে রাজি হতে পারেন।

**মালিক লিখিত চুক্তিতে রাজি না হলে?**
এটিকে বাধা নয়, একটি তথ্য হিসেবে দেখুন। যিনি শর্ত লিখতে চান না, তিনি আগেই জানিয়ে দিচ্ছেন ভবিষ্যতে বিরোধ হলে কী হবে।

---

[ভাড়ার ফ্ল্যাট দেখুন](/rent) এবং বিকেলটা যাতায়াতে খরচ করার আগেই মালিককে উপরের প্রশ্নগুলো পাঠিয়ে দিন।
`,
  },
  {
    id: "guide-rajuk-verify",
    slug: "rajuk-approved-flat-how-to-verify",
    seoTitle: "Is the Flat RAJUK-Approved? How to Check",
    seoDescription: "An approval seal proves the design was approved, not that the building matches it. RAJUK has reported that most buildings deviate from their plans.",
    category: "Buying",
    topics: ["legal"],
    title: "Is This Flat RAJUK-Approved? How to Check Before You Buy",
    titleBn: "ফ্ল্যাটটি কি রাজউক অনুমোদিত? কেনার আগে যেভাবে যাচাই করবেন",
    excerpt:
      "An approval seal on a plan proves the design was approved — not that the building matches it. RAJUK itself has reported that most buildings deviate from their approved designs.",
    excerptBn:
      "নকশায় অনুমোদনের সিল থাকার অর্থ নকশাটি অনুমোদিত হয়েছিল — ভবনটি সেই নকশা মেনে উঠেছে, তা নয়। রাজউকের নিজের প্রতিবেদনেই এসেছে, বেশিরভাগ ভবন অনুমোদিত নকশা থেকে সরে গেছে।",
    readTime: "6 min read",
    imageUrl: null,
    publishedAt: "2026-10-30T10:00:00.000Z",
    updatedAt: "2026-10-30T00:00:00.000Z",
    href: "/guides/rajuk-approved-flat-how-to-verify",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["RAJUK", "Buying", "Building Approval", "Dhaka", "Due Diligence"],
    tagsBn: ["রাজউক", "ক্রয়", "ভবন অনুমোদন", "ঢাকা", "যাচাই"],
    author: {
      name: "HomeNet Team",
    },
    contentMarkdown: `
# Is This Flat RAJUK-Approved?

> **Disclaimer:** General guidance only. Approval requirements and procedures differ
> between RAJUK, CDA, KDA, RDA and municipal authorities, and change over time.
> Have a lawyer review the documents before any payment.

"RAJUK approved" appears in nearly every Dhaka flat advertisement. It is worth knowing what the phrase does and does not promise.

---

## What RAJUK approval is

RAJUK (Rajdhani Unnayan Kartripakkha) is the authority that grants construction permission in Dhaka and its surrounding areas. Before building begins, the design is submitted and checked against planning rules, setbacks, height limits and the National Building Code. If it passes, RAJUK approves **the plan**.

Outside Dhaka the equivalent authority is CDA in Chattogram, KDA in Khulna, RDA in Rajshahi, or the local municipality.

---

## What it does not prove

Here is the part most buyers miss: **approval attaches to the drawing, not to the finished building.**

A plan can be approved for six floors and eight built. Setbacks approved on paper can be absorbed into extra floor area on site. RAJUK has itself reported that the large majority of buildings in parts of Dhaka deviate from their approved designs.

So "RAJUK approved" is a necessary check, not a sufficient one.

---

## How to actually verify

**1. Ask for the approved plan itself.**
Not a photocopy of a summary. The approved drawing carries an approval seal, a reference or memo number, and a date. Note all three.

**2. Check the names and the plot.**
The approval is issued for a specific plot and owner. Confirm the plot number and the owner's name match the deed and the mutation record you have been shown.

**3. Count the floors.**
Stand outside and count. Then count the floors on the approved plan. If the building has more, you are looking at a deviation — and deviations can expose owners to penalties or demolition orders.

**4. Walk the setbacks.**
The plan shows how much open space must remain on each side. Pace it out. Extensions into the setback are the most common deviation after extra floors.

**5. Take the reference number to the authority.**
If the seller resists this step, treat that as the answer. A genuine approval can be checked against the issuing office's records.

**6. Have a lawyer read it alongside the title documents.**
Approval, deed, mutation and khatian should all describe the same plot and the same owner. A lawyer will spot a mismatch you will not.

---

## Questions buyers ask

**Can I check RAJUK approval online?**
There is no widely available public portal for verifying an individual building's approval. In practice verification means the approved plan plus a check with the issuing office.

**The building is old — is approval still relevant?**
Yes. An unapproved or deviated structure stays unapproved regardless of age, and that is inherited by whoever buys into it.

**Does an approved plan mean the flat is safe?**
It means the design was reviewed. Whether the construction followed the design, and what materials were used, are separate questions — which is why the floor count and setback checks matter.

**What if the building is already deviated?**
Get legal advice before paying. Some deviations are regularised, others are not, and the exposure sits with the owner.

---

See our [pre-purchase inspection checklist](/guides/dhaka-apartment-buyer-inspection-checklist) for what to examine inside the flat, and browse [listings](/buy). HomeNet reviews each listing before it is published but does not check ownership papers, so have them checked before you pay.
`,
    contentMarkdownBn: `
# ফ্ল্যাটটি কি রাজউক অনুমোদিত?

> **দ্রষ্টব্য:** এটি সাধারণ দিকনির্দেশনা। রাজউক, সিডিএ, কেডিএ, আরডিএ ও পৌরসভাভেদে
> অনুমোদনের শর্ত ও পদ্ধতি আলাদা এবং সময়ের সঙ্গে বদলায়। টাকা দেওয়ার আগে একজন
> আইনজীবীকে দিয়ে কাগজপত্র দেখিয়ে নিন।

ঢাকার প্রায় প্রতিটি ফ্ল্যাটের বিজ্ঞাপনেই "রাজউক অনুমোদিত" লেখা থাকে। কথাটা আসলে কী নিশ্চিত করে আর কী করে না, সেটা জানা দরকার।

---

## রাজউক অনুমোদন কী

রাজউক (রাজধানী উন্নয়ন কর্তৃপক্ষ) ঢাকা ও আশপাশের এলাকায় নির্মাণের অনুমতি দেয়। নির্মাণ শুরুর আগে নকশা জমা দিতে হয়, সেটি পরিকল্পনা বিধি, সেটব্যাক, উচ্চতার সীমা ও ন্যাশনাল বিল্ডিং কোডের সঙ্গে মিলিয়ে দেখা হয়। উতরে গেলে রাজউক **নকশাটি** অনুমোদন করে।

ঢাকার বাইরে একই কাজ করে চট্টগ্রামে সিডিএ, খুলনায় কেডিএ, রাজশাহীতে আরডিএ, কিংবা স্থানীয় পৌরসভা।

---

## যা এটি প্রমাণ করে না

এখানেই বেশিরভাগ ক্রেতা ভুল করেন: **অনুমোদন নকশার সঙ্গে যুক্ত, নির্মিত ভবনের সঙ্গে নয়।**

ছয়তলার অনুমোদন নিয়ে আটতলা উঠতে পারে। কাগজে অনুমোদিত সেটব্যাক বাস্তবে বাড়তি ফ্লোরে ঢুকে যেতে পারে। রাজউকের নিজের প্রতিবেদনেই এসেছে, ঢাকার কিছু এলাকায় অধিকাংশ ভবনই অনুমোদিত নকশা থেকে সরে গেছে।

তাই "রাজউক অনুমোদিত" একটি প্রয়োজনীয় যাচাই, কিন্তু যথেষ্ট নয়।

---

## আসলে যেভাবে যাচাই করবেন

**১. অনুমোদিত নকশাটিই দেখতে চান।**
সারসংক্ষেপের ফটোকপি নয়। অনুমোদিত নকশায় অনুমোদনের সিল, স্মারক বা রেফারেন্স নম্বর এবং তারিখ থাকে। তিনটিই টুকে নিন।

**২. নাম ও প্লট মিলিয়ে দেখুন।**
অনুমোদন নির্দিষ্ট প্লট ও মালিকের নামে হয়। প্লট নম্বর ও মালিকের নাম দলিল এবং নামজারির কাগজের সঙ্গে মেলে কি না নিশ্চিত করুন।

**৩. তলা গুনুন।**
বাইরে দাঁড়িয়ে গুনুন, তারপর অনুমোদিত নকশায় গুনুন। ভবনে বেশি তলা থাকলে সেটি ব্যত্যয় — আর ব্যত্যয়ের কারণে জরিমানা বা অপসারণের নির্দেশ আসতে পারে।

**৪. সেটব্যাক মেপে দেখুন।**
নকশায় লেখা থাকে চারপাশে কতটুকু খোলা জায়গা রাখতে হবে। পা ফেলে মেপে নিন। বাড়তি তলার পরেই সবচেয়ে সাধারণ ব্যত্যয় হলো সেটব্যাকের ভেতরে নির্মাণ।

**৫. রেফারেন্স নম্বর নিয়ে কর্তৃপক্ষের কাছে যান।**
বিক্রেতা এই ধাপে আপত্তি করলে সেটাই উত্তর। প্রকৃত অনুমোদন ইস্যুকারী দপ্তরের নথির সঙ্গে মিলিয়ে দেখা যায়।

**৬. আইনজীবীকে দিয়ে মালিকানার কাগজের সঙ্গে মিলিয়ে পড়ান।**
অনুমোদন, দলিল, নামজারি ও খতিয়ান — সবগুলোতে একই প্লট ও একই মালিকের কথা থাকতে হবে। অমিল থাকলে আইনজীবী ধরতে পারবেন, আপনি হয়তো পারবেন না।

---

## যে প্রশ্নগুলো ক্রেতারা করেন

**রাজউক অনুমোদন কি অনলাইনে যাচাই করা যায়?**
একক ভবনের অনুমোদন যাচাইয়ের জন্য সর্বজনীন কোনো পোর্টাল সহজলভ্য নয়। বাস্তবে যাচাই মানে অনুমোদিত নকশা, সঙ্গে ইস্যুকারী দপ্তরে মিলিয়ে দেখা।

**ভবন পুরনো — অনুমোদন কি এখনো জরুরি?**
হ্যাঁ। অনুমোদনহীন বা ব্যত্যয়যুক্ত ভবন বয়সের কারণে বৈধ হয়ে যায় না, আর সেই দায় ক্রেতার ঘাড়েই আসে।

**অনুমোদিত নকশা মানে কি ফ্ল্যাট নিরাপদ?**
মানে নকশাটি পরীক্ষা করা হয়েছিল। নির্মাণ নকশা মেনে হয়েছে কি না এবং কী মানের সামগ্রী ব্যবহার হয়েছে — সেগুলো আলাদা প্রশ্ন। এ কারণেই তলা গোনা ও সেটব্যাক মাপা জরুরি।

**ভবনে ইতিমধ্যে ব্যত্যয় থাকলে কী করব?**
টাকা দেওয়ার আগে আইনি পরামর্শ নিন। কিছু ব্যত্যয় নিয়মিতকরণ হয়, কিছু হয় না — আর ঝুঁকিটা মালিকের।

---

ফ্ল্যাটের ভেতরে কী দেখবেন তার জন্য দেখুন [কেনার আগের পরিদর্শন চেকলিস্ট](/guides/dhaka-apartment-buyer-inspection-checklist), আর ঘুরে দেখুন [লিস্টিং](/buy)। হোমনেট প্রতিটি লিস্টিং প্রকাশের আগে পর্যালোচনা করে, কিন্তু মালিকানার কাগজপত্র যাচাই করে না। তাই টাকা দেওয়ার আগে সেগুলো যাচাই করিয়ে নিন।
`,
  },
  {
    id: "guide-baina-nama",
    slug: "baina-nama-agreement-to-sell-bangladesh",
    seoTitle: "Baina-nama: How It Protects Your Deposit",
    seoDescription: "A baina-nama is the agreement to sell signed before the deed. Unregistered, it is far weaker than buyers assume, and the deposit is usually already paid.",
    category: "Legal",
    topics: ["buysell"],
    title: "What Is a Baina-nama? The Agreement That Protects Your Deposit",
    titleBn: "বায়না দলিল কী? যে চুক্তি আপনার অগ্রিম টাকা রক্ষা করে",
    excerpt:
      "A baina-nama is the agreement to sell signed before the final deed. Unregistered, it is far weaker than most buyers assume — and the deposit is usually already paid by then.",
    excerptBn:
      "বায়না দলিল হলো চূড়ান্ত সাফ-কবলার আগে করা বিক্রয়চুক্তি। রেজিস্ট্রি না করালে এটি ক্রেতারা যা ভাবেন তার চেয়ে অনেক দুর্বল — অথচ অগ্রিম টাকা ততক্ষণে দেওয়া হয়ে গেছে।",
    readTime: "6 min read",
    imageUrl: null,
    publishedAt: "2026-10-30T10:30:00.000Z",
    updatedAt: "2026-12-24T06:00:00.000Z",
    href: "/guides/baina-nama-agreement-to-sell-bangladesh",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Baina", "Legal", "Agreement to Sell", "Deposit", "Saf-Kabala"],
    tagsBn: ["বায়না", "আইন", "বিক্রয়চুক্তি", "অগ্রিম", "সাফ-কবলা"],
    author: {
      name: "HomeNet Team",
    },
    contentMarkdown: `
# What Is a Baina-nama?

> **Disclaimer:** General information, not legal advice. Registration requirements and
> time limits under the Registration Act and the Specific Relief Act have been amended
> over the years. Have a lawyer draft or review any baina before you pay.

Between agreeing a price and signing the final sale deed (*Saf-Kabala*), there is usually a gap of weeks or months — while the buyer arranges funds and the seller clears paperwork.

The **baina-nama**, or agreement to sell, is the document that holds that gap together. It is also the point at which most of the buyer's money is already at risk.

---

## What it is

A baina-nama records that:
- The seller agrees to sell a specified property to a specified buyer
- At an agreed price
- With an earnest payment (the *baina*) made now
- And the balance payable by a stated deadline, at which point the sale deed is executed

It is a promise to transfer. It is **not** the transfer itself — ownership passes only when the sale deed is registered.

---

## Registered or unregistered: the distinction that matters

Many baina agreements in Bangladesh are written on stamp paper, signed by witnesses, and never registered. That is cheaper and quicker, and it is where buyers get hurt.

It also falls short of the law. Section 17A of the Registration Act 1908 says a contract for the sale of land or a flat must be in writing, signed by both sides **and registered**. It has to be presented for registration within **60 days** of signing.

An unregistered agreement is far harder to enforce if the seller changes their mind or sells to someone else. A **registered** baina-nama, by contrast, creates a public record that the property is already under agreement — which is what deters a second sale.

While the contract stands, section 53B of the Transfer of Property Act 1882 says the property may not be transferred to anyone else, and a transfer that breaks this is void.

---

## What a baina-nama must contain

- **Full identification of the property** — plot or flat number, khatian, mouza, area, boundaries. Copied from the deed, not written from memory.
- **Both parties' details** — full names, parentage, addresses, NID numbers.
- **The total price, in words and figures.**
- **The earnest amount paid**, the date, and the method. Pay by bank transfer or cheque, never cash, so that payment is independently provable.
- **The deadline** for completing the sale.
- **What happens on default** — on both sides. If the buyer fails, is the earnest forfeited in whole or part? If the seller fails, what is the remedy?
- **Who bears registration costs.**
- **Possession** — when it passes, and in what condition.
- Signatures of both parties and witnesses on every page.

---

## Before you sign, verify the seller can actually sell

A baina with someone who does not own the property is worth nothing. Before paying:
- Read the current title deed and trace the chain backwards
- Check the **khatian** and the **mutation** record are in the seller's name
- Confirm land development tax (*khajna*) receipts are up to date
- Search for existing mortgages or charges
- If a developer is selling, check the power of attorney from the landowner

See our guides on [khatian verification](/guides/how-to-verify-khatian-cs-sa-rs-bs) and [namjari](/guides/namzari-mutation-bangladesh-guide).

---

## Questions buyers ask

**Is a baina-nama compulsory?**
You can go straight to the sale deed without one. But if you do make a contract for sale, the Registration Act requires it to be written and registered.

**How much earnest money is normal?**
There is no fixed rule; it is negotiated. The relevant question is not the percentage but whether the agreement is registered and what the default terms say.

**Can the seller sell to someone else after taking baina?**
They should not, and a registered agreement makes it far harder. With an unregistered one, recovery becomes a court matter.

**What if the seller simply refuses to execute the final deed?**
Specific performance — asking a court to compel the sale — is the usual route, and the agreement's terms and registration status weigh heavily. Take legal advice early; time limits apply.

---

Browse [listings](/buy). HomeNet reviews each listing before it is published but does not check ownership papers, so have them checked before you pay an advance.
`,
    contentMarkdownBn: `
# বায়না দলিল কী?

> **দ্রষ্টব্য:** এটি সাধারণ তথ্য, আইনি পরামর্শ নয়। রেজিস্ট্রেশন আইন ও সুনির্দিষ্ট প্রতিকার
> আইনের রেজিস্ট্রির শর্ত ও সময়সীমা সময়ে সময়ে সংশোধিত হয়েছে। টাকা দেওয়ার আগে
> আইনজীবীকে দিয়ে বায়নানামা তৈরি বা যাচাই করিয়ে নিন।

দাম ঠিক হওয়া আর চূড়ান্ত সাফ-কবলা দলিল সম্পাদনের মাঝে সাধারণত কয়েক সপ্তাহ বা কয়েক মাসের ব্যবধান থাকে — ক্রেতা টাকার ব্যবস্থা করেন, বিক্রেতা কাগজপত্র গোছান।

এই সময়টা ধরে রাখে **বায়না দলিল** বা বিক্রয়চুক্তি। আর এই পর্যায়েই ক্রেতার বেশিরভাগ টাকা ঝুঁকিতে চলে আসে।

---

## এটি কী

বায়না দলিলে লেখা থাকে:
- বিক্রেতা নির্দিষ্ট সম্পত্তি নির্দিষ্ট ক্রেতার কাছে বিক্রি করতে সম্মত
- নির্ধারিত দামে
- এখন কিছু অগ্রিম (বায়না) দেওয়া হলো
- বাকি টাকা নির্দিষ্ট তারিখের মধ্যে দেওয়া হবে, তখন সাফ-কবলা সম্পাদিত হবে

এটি হস্তান্তরের প্রতিশ্রুতি — হস্তান্তর **নয়**। মালিকানা বদলায় কেবল সাফ-কবলা রেজিস্ট্রি হলে।

---

## রেজিস্ট্রিকৃত না অরেজিস্ট্রিকৃত: এখানেই আসল পার্থক্য

বাংলাদেশে বেশিরভাগ বায়না স্ট্যাম্প কাগজে লেখা হয়, সাক্ষীরা সই করেন, কিন্তু রেজিস্ট্রি হয় না। এতে খরচ ও সময় বাঁচে — এবং ঠিক এখানেই ক্রেতারা ক্ষতিগ্রস্ত হন।

আইনেও এটা যথেষ্ট নয়। রেজিস্ট্রেশন আইন, ১৯০৮-এর ১৭ক ধারা বলছে, জমি বা ফ্ল্যাট বিক্রির চুক্তি লিখিত হতে হবে, দুই পক্ষের সই থাকতে হবে **এবং রেজিস্ট্রি করতে হবে**। সই করার **৬০ দিনের** মধ্যে রেজিস্ট্রির জন্য জমা দিতে হয়।

বিক্রেতা মত বদলালে বা অন্যের কাছে বিক্রি করে দিলে অরেজিস্ট্রিকৃত চুক্তি কার্যকর করা অনেক কঠিন। বিপরীতে **রেজিস্ট্রিকৃত** বায়না একটি সরকারি রেকর্ড তৈরি করে যে সম্পত্তিটি ইতিমধ্যে চুক্তির অধীন — দ্বিতীয়বার বিক্রি সেটিই ঠেকায়।

চুক্তি বহাল থাকা পর্যন্ত সম্পত্তি অন্য কাউকে হস্তান্তর করা যায় না, করলে তা বাতিল। এ কথা আছে সম্পত্তি হস্তান্তর আইন, ১৮৮২-এর ৫৩খ ধারায়।

---

## বায়না দলিলে যা থাকতেই হবে

- **সম্পত্তির পূর্ণ পরিচয়** — প্লট বা ফ্ল্যাট নম্বর, খতিয়ান, মৌজা, পরিমাণ, চৌহদ্দি। দলিল দেখে লিখতে হবে, স্মৃতি থেকে নয়।
- **দুই পক্ষের বিবরণ** — পূর্ণ নাম, পিতৃপরিচয়, ঠিকানা, এনআইডি নম্বর।
- **মোট মূল্য**, কথায় ও অঙ্কে।
- **প্রদত্ত বায়নার অঙ্ক**, তারিখ ও মাধ্যম। নগদে নয় — ব্যাংক ট্রান্সফার বা চেকে দিন, যাতে লেনদেন স্বাধীনভাবে প্রমাণ করা যায়।
- **সম্পন্ন করার সময়সীমা।**
- **খেলাপ হলে কী হবে** — দুই পক্ষের জন্যই। ক্রেতা ব্যর্থ হলে বায়না পুরো বাজেয়াপ্ত হবে নাকি আংশিক? বিক্রেতা ব্যর্থ হলে প্রতিকার কী?
- **রেজিস্ট্রেশন খরচ কে বহন করবে।**
- **দখল** — কবে এবং কী অবস্থায় হস্তান্তর হবে।
- প্রতিটি পাতায় দুই পক্ষ ও সাক্ষীদের সই।

---

## সই করার আগে যাচাই করুন বিক্রেতা আদৌ বিক্রি করতে পারেন কি না

যিনি মালিক নন, তাঁর সঙ্গে বায়নার কোনো মূল্য নেই। টাকা দেওয়ার আগে:
- বর্তমান দলিল পড়ুন এবং পেছনের ধারাবাহিকতা মিলিয়ে দেখুন
- **খতিয়ান** ও **নামজারি** বিক্রেতার নামে আছে কি না দেখুন
- ভূমি উন্নয়ন কর (**খাজনা**) হালনাগাদ কি না নিশ্চিত করুন
- বন্ধক বা দায় আছে কি না খোঁজ নিন
- ডেভেলপার বিক্রি করলে জমির মালিকের দেওয়া আমমোক্তারনামা দেখুন

দেখুন আমাদের [খতিয়ান যাচাই](/guides/how-to-verify-khatian-cs-sa-rs-bs) ও [নামজারি](/guides/namzari-mutation-bangladesh-guide) গাইড।

---

## যে প্রশ্নগুলো ক্রেতারা করেন

**বায়না দলিল কি বাধ্যতামূলক?**
বায়না ছাড়া সরাসরি সাফ-কবলা করা যায়। তবে বিক্রির চুক্তি করলে রেজিস্ট্রেশন আইন অনুযায়ী সেটা লিখিত ও রেজিস্ট্রি করা হতে হবে।

**বায়না সাধারণত কত দিতে হয়?**
নির্দিষ্ট নিয়ম নেই, আলোচনায় ঠিক হয়। আসল প্রশ্ন শতাংশ নয় — চুক্তিটি রেজিস্ট্রিকৃত কি না এবং খেলাপের শর্ত কী।

**বায়না নেওয়ার পর বিক্রেতা কি অন্যের কাছে বিক্রি করতে পারেন?**
করা উচিত নয়, আর রেজিস্ট্রিকৃত চুক্তি থাকলে তা অনেক কঠিন। অরেজিস্ট্রিকৃত হলে টাকা উদ্ধার আদালতের বিষয় হয়ে দাঁড়ায়।

**বিক্রেতা চূড়ান্ত দলিল করতে অস্বীকার করলে?**
সুনির্দিষ্ট কার্যসম্পাদন — অর্থাৎ আদালতের মাধ্যমে বিক্রি সম্পন্ন করতে বাধ্য করা — সাধারণ পথ, আর সেখানে চুক্তির শর্ত ও রেজিস্ট্রি থাকা না থাকা বড় ভূমিকা রাখে। দ্রুত আইনি পরামর্শ নিন, সময়সীমা প্রযোজ্য।

---

ঘুরে দেখুন [লিস্টিং](/buy)। হোমনেট প্রতিটি লিস্টিং প্রকাশের আগে পর্যালোচনা করে, কিন্তু মালিকানার কাগজপত্র যাচাই করে না। তাই বায়না দেওয়ার আগে সেগুলো যাচাই করিয়ে নিন।
`,
  },
  {
    id: "guide-heba-vs-safkabala",
    slug: "heba-gift-deed-vs-sale-deed-bangladesh",
    seoTitle: "Heba vs Saf-Kabala: Which Deed Transfers Land?",
    seoDescription: "Families often transfer property by heba to save on fees. It is valid only if three conditions are met, and only between relatives the law recognises.",
    category: "Legal",
    title: "Heba, Danpatra or Saf-Kabala: Which Deed Transfers Property?",
    titleBn: "হেবা, দানপত্র নাকি সাফ-কবলা: কোন দলিলে সম্পত্তি হস্তান্তর হয়?",
    excerpt:
      "Families often transfer property by heba to save on fees. It is valid — but only if the three conditions are met, and only between the relatives the law recognises.",
    excerptBn:
      "খরচ বাঁচাতে পরিবারের মধ্যে অনেকেই হেবার মাধ্যমে সম্পত্তি হস্তান্তর করেন। এটি বৈধ — তবে তিনটি শর্ত পূরণ হলে, এবং আইনস্বীকৃত আত্মীয়দের মধ্যেই।",
    readTime: "5 min read",
    imageUrl: null,
    publishedAt: "2026-10-30T11:00:00.000Z",
    updatedAt: "2026-12-24T06:00:00.000Z",
    href: "/guides/heba-gift-deed-vs-sale-deed-bangladesh",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Heba", "Gift Deed", "Danpatra", "Saf-Kabala", "Legal"],
    tagsBn: ["হেবা", "দানপত্র", "সাফ-কবলা", "দলিল", "আইন"],
    author: {
      name: "HomeNet Team",
    },
    contentMarkdown: `
# Heba, Danpatra or Saf-Kabala?

> **Disclaimer:** General information, not legal advice. Personal law differs by
> religion, and registration duties change with each Finance Act. Consult a lawyer
> and the Sub-registry before choosing a deed type.

Three different deeds transfer property in Bangladesh, and choosing the wrong one is an expensive mistake to unwind.

---

## Saf-Kabala — the sale deed

The ordinary instrument of sale. Money moves, the deed is registered at the Sub-registry office, and ownership passes to the buyer. This is what any arm's-length purchase uses, and the full schedule of registration duties applies.

If you are buying from someone who is not family, this is the deed.

## Heba — gift under Muslim personal law

A gift without consideration. Commonly used between close relatives, and often attracting lower duties than a sale when made between the relations the law recognises.

For a heba to be valid, **three conditions** must all be satisfied:

1. **Declaration** — the donor clearly offers the gift
2. **Acceptance** — the donee accepts it
3. **Delivery of possession** — possession actually passes to the donee

The third is where families come unstuck. A heba declared on paper while the donor continues to occupy and control the property as before can be challenged. Possession has to genuinely change hands.

A variant, *heba-bil-ewaz*, involves some consideration and is treated differently — closer to an exchange than a pure gift.

## Danpatra — gift deed

The gift instrument used outside Muslim personal law. Also without consideration, also registered, with its own requirements as to acceptance and registration.

---

## Choosing between them

| Situation | Usual instrument |
|---|---|
| Buying from an unrelated seller | Saf-Kabala |
| Parent to child, spouse to spouse (Muslim law) | Heba |
| Gift outside Muslim personal law | Danpatra |
| Transfer with partial payment | Take advice — may be heba-bil-ewaz or a sale |

---

## What still has to happen afterwards

Whichever deed is used, the transfer is not finished at the Sub-registry. You must still:

- Complete **namjari** (mutation) so the record of rights shows the new owner
- Start paying **khajna** in the new owner's name
- Collect the DCR and updated khatian

A property transferred by heba but never mutated creates exactly the same problems as an unmutated purchase. See our [namjari guide](/guides/namzari-mutation-bangladesh-guide).

---

## Questions families ask

**Can a heba be revoked?**
Once the three conditions are complete, revocation is difficult and in several situations not permitted at all. Take advice before relying on the possibility.

**Is heba cheaper than a sale deed?**
Between recognised close relatives it usually attracts lower duties. The exact rates change with each Finance Act — confirm current figures at the Sub-registry.

**Can a flat be given by heba while the donor keeps living in it?**
This is where delivery of possession gets contested in a heba. Since September 2026 there is also a separate kind of registered gift that lets the giver keep lifetime use. See [the 2026 lifetime-use gift law](/guides/lifetime-use-property-gift-law-2026), and ask a lawyer which one fits.

**Does a heba need to be registered?**
Yes, for land or a flat. The Registration Act 1908 lists a declaration of heba among the documents that must be registered. Do not rely on an unregistered family arrangement.

---

Our [khatian verification guide](/guides/how-to-verify-khatian-cs-sa-rs-bs) explains how to check what the records currently say before any transfer.
`,
    contentMarkdownBn: `
# হেবা, দানপত্র নাকি সাফ-কবলা?

> **দ্রষ্টব্য:** এটি সাধারণ তথ্য, আইনি পরামর্শ নয়। ব্যক্তিগত আইন ধর্মভেদে আলাদা এবং
> রেজিস্ট্রেশন ফি প্রতিটি অর্থ আইনে বদলায়। দলিলের ধরন বেছে নেওয়ার আগে আইনজীবী ও
> সাব-রেজিস্ট্রি অফিসে যাচাই করুন।

বাংলাদেশে সম্পত্তি হস্তান্তরে তিন ধরনের দলিল ব্যবহৃত হয়, আর ভুল দলিল বেছে নিলে তা শোধরানো ব্যয়বহুল।

---

## সাফ-কবলা — বিক্রয় দলিল

সাধারণ বিক্রয়ের দলিল। টাকা লেনদেন হয়, সাব-রেজিস্ট্রি অফিসে দলিল রেজিস্ট্রি হয়, মালিকানা ক্রেতার কাছে যায়। পরিচিত-অপরিচিত যে কারও কাছ থেকে কেনার ক্ষেত্রে এটিই ব্যবহৃত হয় এবং পূর্ণ রেজিস্ট্রেশন ফি প্রযোজ্য।

পরিবারের বাইরের কারও কাছ থেকে কিনলে এই দলিলই।

## হেবা — মুসলিম ব্যক্তিগত আইনে দান

বিনিময়হীন দান। সাধারণত নিকটাত্মীয়দের মধ্যে ব্যবহৃত হয় এবং আইনস্বীকৃত সম্পর্কের ক্ষেত্রে বিক্রয়ের তুলনায় কম ফি প্রযোজ্য হতে পারে।

হেবা বৈধ হতে **তিনটি শর্ত** একসঙ্গে পূরণ হতে হবে:

১. **ঘোষণা** — দাতা স্পষ্টভাবে দান করার ঘোষণা দেবেন
২. **গ্রহণ** — গ্রহীতা তা গ্রহণ করবেন
৩. **দখল হস্তান্তর** — দখল বাস্তবে গ্রহীতার কাছে যাবে

তৃতীয় শর্তেই পরিবারগুলো আটকে যায়। কাগজে হেবা ঘোষণা করে দাতা যদি আগের মতোই দখল ও নিয়ন্ত্রণ রাখেন, তবে তা চ্যালেঞ্জযোগ্য। দখল সত্যিকার অর্থেই হাতবদল হতে হবে।

এর একটি রূপ *হেবা-বিল-এওয়াজ*-এ কিছু বিনিময় থাকে এবং তা ভিন্নভাবে বিবেচিত হয় — বিশুদ্ধ দানের চেয়ে বিনিময়ের কাছাকাছি।

## দানপত্র — দান দলিল

মুসলিম ব্যক্তিগত আইনের বাইরে ব্যবহৃত দানের দলিল। এটিও বিনিময়হীন, এটিও রেজিস্ট্রিযোগ্য, এবং গ্রহণ ও রেজিস্ট্রেশনের নিজস্ব শর্ত আছে।

---

## কোনটি কখন

| পরিস্থিতি | সাধারণত যে দলিল |
|---|---|
| সম্পর্কহীন বিক্রেতার কাছ থেকে ক্রয় | সাফ-কবলা |
| পিতামাতা-সন্তান, স্বামী-স্ত্রী (মুসলিম আইন) | হেবা |
| মুসলিম ব্যক্তিগত আইনের বাইরে দান | দানপত্র |
| আংশিক টাকা লেনদেনসহ হস্তান্তর | পরামর্শ নিন — হেবা-বিল-এওয়াজ বা বিক্রয় হতে পারে |

---

## এরপরও যা করতে হবে

যে দলিলই হোক, সাব-রেজিস্ট্রিতেই কাজ শেষ হয় না। এরপরও লাগবে:

- **নামজারি** সম্পন্ন করা, যাতে রেকর্ডে নতুন মালিকের নাম ওঠে
- নতুন মালিকের নামে **খাজনা** দেওয়া শুরু করা
- ডিসিআর ও হালনাগাদ খতিয়ান সংগ্রহ করা

হেবার মাধ্যমে হস্তান্তরিত অথচ নামজারিবিহীন সম্পত্তিতে ঠিক সেই সমস্যাগুলোই তৈরি হয়, যা নামজারিবিহীন ক্রয়ে হয়। দেখুন আমাদের [নামজারি গাইড](/guides/namzari-mutation-bangladesh-guide)।

---

## যে প্রশ্নগুলো পরিবারগুলো করে

**হেবা কি বাতিল করা যায়?**
তিনটি শর্ত পূর্ণ হয়ে গেলে বাতিল করা কঠিন, আর কয়েকটি ক্ষেত্রে তা একেবারেই অনুমোদিত নয়। এই সম্ভাবনার ওপর ভরসা করার আগে পরামর্শ নিন।

**হেবা কি সাফ-কবলার চেয়ে সাশ্রয়ী?**
স্বীকৃত নিকটাত্মীয়দের মধ্যে সাধারণত কম ফি প্রযোজ্য হয়। সঠিক হার প্রতিটি অর্থ আইনে বদলায় — সাব-রেজিস্ট্রি অফিসে বর্তমান হার যাচাই করুন।

**দাতা নিজে বসবাস করতে থাকলে কি হেবা করা যায়?**
হেবায় এখানেই দখল হস্তান্তর নিয়ে বিরোধ বাধে। ২০২৬ সালের সেপ্টেম্বর থেকে আলাদা এক ধরনের রেজিস্ট্রি করা দানও আছে, যেখানে দাতা জীবনভর ভোগের অধিকার রাখতে পারেন। দেখুন [২০২৬ সালের আজীবন ভোগের দান আইন](/guides/lifetime-use-property-gift-law-2026)। কোনটা আপনার জন্য ঠিক, আইনজীবীর কাছে জেনে নিন।

**হেবা কি রেজিস্ট্রি করতে হয়?**
হ্যাঁ, জমি বা ফ্ল্যাট হলে করতে হয়। রেজিস্ট্রেশন আইন, ১৯০৮-এ যেসব দলিল রেজিস্ট্রি করা বাধ্যতামূলক, হেবার ঘোষণা তার মধ্যে আছে। অরেজিস্ট্রিকৃত পারিবারিক বোঝাপড়ার ওপর ভরসা করবেন না।

---

হস্তান্তরের আগে রেকর্ডে কী আছে দেখতে পড়ুন আমাদের [খতিয়ান যাচাই গাইড](/guides/how-to-verify-khatian-cs-sa-rs-bs)।
`,
  },
  {
    id: "guide-gulshan-banani-bashundhara-compare",
    slug: "gulshan-vs-banani-vs-bashundhara-dhaka",
    category: "Buying",
    title: "Gulshan vs Banani vs Bashundhara R/A: Where Should You Buy or Rent in Dhaka?",
    seoTitle: "Gulshan vs Banani vs Bashundhara R/A",
    titleBn: "গুলশান বনাম বনানী বনাম বসুন্ধরা আ/এ: ঢাকায় কোথায় কিনবেন বা ভাড়া নেবেন?",
    excerpt:
      "A side-by-side comparison of Dhaka's three most-searched addresses: what each costs relative to the others, who each suits, and the trade-off you are making.",
    excerptBn:
      "ঢাকার তিনটি জনপ্রিয় এলাকার তুলনা: তুলনামূলক দাম, কার জন্য কোনটি উপযুক্ত, এবং প্রতিটি পছন্দে আপনি আসলে কী ছাড় দিচ্ছেন।",
    readTime: "7 min read",
    imageUrl: null,
    publishedAt: "2026-11-22T09:00:00.000Z",
    updatedAt: "2026-11-22T00:00:00.000Z",
    href: "/guides/gulshan-vs-banani-vs-bashundhara-dhaka",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Gulshan", "Banani", "Bashundhara R/A", "Dhaka", "Area Comparison"],
    tagsBn: ["গুলশান", "বনানী", "বসুন্ধরা আ/এ", "ঢাকা", "এলাকা তুলনা"],
    contentMarkdown: `
# Gulshan vs Banani vs Bashundhara R/A

> **On prices:** this guide does not quote taka figures. HomeNet publishes no price
> index, and a number written here would be out of date within months. Where price
> matters, it is described in relative terms and linked to the live listings, which
> are the current answer.

Three areas account for a large share of every Dhaka property search. They are not
competing for the same buyer, though, and most people choose between them on one
trade-off: **how central you need to be, against how much floor area you get.**

---

## The short answer

- **Gulshan** — the most expensive of the three per square foot. Choose it if proximity to diplomatic missions, international schools and corporate offices is the point, and the budget allows.
- **Banani** — central, mixed residential and commercial, generally cheaper per square foot than Gulshan. Choose it for a central address at a lower price, if you can live with more traffic and noise.
- **Bashundhara R/A** — a large planned area, the most floor area per taka of the three. Choose it if space, parking and wide roads matter more than being in the middle of the city.

---

## Side by side

| | Gulshan | Banani | Bashundhara R/A |
| :--- | :--- | :--- | :--- |
| **Character** | Diplomatic and corporate, quietest of the three | Mixed residential and commercial | Large planned residential grid |
| **Relative price per sqft** | Highest | Middle | Lowest |
| **Layout** | Two blocks (Gulshan 1 and 2) around the lake | Numbered roads plus a commercial avenue | Lettered blocks on a planned grid |
| **Typical stock** | Large high-specification flats, serviced apartments | Family flats, offices, serviced apartments | Newer flats and houses, more plots |
| **Parking** | Usually included in newer buildings | Varies; commercial buildings compete for it | Generally the easiest of the three |
| **Best for** | Expatriates, diplomats, corporate tenancies | Central living on a smaller budget | Families and students wanting space |

---

## Gulshan

**Pros**
- The quietest and most orderly of the three, particularly Gulshan 2.
- Closest to diplomatic missions, international schools and corporate head offices.
- Deepest stock of large, high-specification and serviced flats.
- Holds value well — it has been Dhaka's prime address for decades.

**Cons**
- The highest prices and rents in the city, for both sale and rent.
- Advances demanded from tenants are typically larger than elsewhere.
- You pay a premium per square foot, so the same budget buys noticeably less space.

Gulshan 2 is the quieter and more expensive block; Gulshan 1 sits closer to Mohakhali
and the commercial strip and is better connected. Browse
[flats for sale in Gulshan](/buy/gulshan) or [to rent in Gulshan](/rent/gulshan),
or go straight to [Gulshan 1](/buy/gulshan-1) and [Gulshan 2](/buy/gulshan-2).

---

## Banani

**Pros**
- Central, between Gulshan, Mohakhali and the airport road.
- Generally cheaper per square foot than Gulshan for a comparable flat.
- Good mix of family flats, offices and serviced apartments.
- Banani DOHS, adjoining, is quieter again.

**Cons**
- Mixed-use buildings mean offices, restaurants or showrooms may share your block.
- The main roads carry heavy traffic and evening noise.
- Lift traffic and parking pressure in buildings with commercial floors.

Before buying or renting in Banani, check what occupies the rest of the building —
it is the single thing people most often discover after signing. Browse
[Banani for sale](/buy/banani) or [Banani to rent](/rent/banani).

---

## Bashundhara R/A

**Pros**
- The most floor area per taka of the three.
- Planned grid: wide roads, easier parking, more consistent layout.
- A lot of newer construction.
- More realistic for bachelor and student tenancies, which much of Dhaka restricts.

**Cons**
- Furthest from the diplomatic and corporate centre.
- Access to the rest of the city runs through a few main entrances, which congest.
- The outer blocks are still filling in — check what is actually built and running nearby.

Blocks near the main gate and the commercial roads are the best served; the outer
blocks are quieter and cheaper. Browse
[Bashundhara R/A for sale](/buy/bashundhara-ra) or [to rent](/rent/bashundhara-ra).

---

## Which option is right for you?

**Choose Gulshan if** your work, your embassy or your children's school is there, or
you want the address that has held its value longest — and the budget is not the
binding constraint.

**Choose Banani if** you want to stay central but Gulshan prices do not work. You are
trading quiet for price. Check the building's other tenants before you commit.

**Choose Bashundhara R/A if** space is the priority — a bigger flat, parking, somewhere
for children to be outside — and you are willing to accept a longer, less predictable
commute into the centre.

**Still deciding?** Run a free [instant valuation](/instant-valuation) on a flat you are
considering: it estimates sale value and monthly rent from the area, size and
configuration, using comparable HomeNet listings. No sign-up, no broker.

---

## Before you commit, in any of the three

1. Confirm the building is **RAJUK-approved** and that the floors on site match the approved plan — see [how to verify a RAJUK-approved flat](/guides/rajuk-approved-flat-how-to-verify).
2. Trace the **khatian and chain of deeds** — see [verifying a khatian](/guides/how-to-verify-khatian-cs-sa-rs-bs).
3. If buying, budget the **registration costs** — see [Dhaka flat registration costs](/guides/dhaka-flat-registration-costs-breakdown).
4. If renting, know what the law says about **advance rent** — see [rent advances and tenant rights](/guides/bangladesh-rent-advance-law-tenant-rights).
`,
    faq: [
      {
        question: "Which is cheaper, Gulshan or Banani?",
        answer:
          "Banani is generally cheaper than Gulshan per square foot for a comparable flat, for both sale and rent. What you give up is quiet: Banani is more commercial and its main roads carry heavier traffic. Current asking prices for both are on HomeNet's Gulshan and Banani area pages.",
        questionBn: "গুলশান না বনানী, কোনটায় খরচ কম?",
        answerBn:
          "একই ধরনের ফ্ল্যাটে প্রতি বর্গফুটে বনানী সাধারণত গুলশানের চেয়ে সস্তা, কেনা আর ভাড়া দুই ক্ষেত্রেই। বদলে নিরিবিলি ভাবটা কম পাবেন: বনানীতে দোকানপাট বেশি, বড় রাস্তাগুলোতে যানজটও বেশি। দুই এলাকার এখনকার দাম পাবেন হোমনেটের গুলশান আর বনানী এলাকার পাতায়।",
      },
      {
        question: "Is Bashundhara R/A better value than Gulshan or Banani?",
        answer:
          "For floor area per taka, yes. Bashundhara R/A generally gives you the most space of the three. The trade-off is distance from the diplomatic and corporate centre, and a commute that runs through a few congested main entrances.",
        questionBn: "টাকার হিসাবে বসুন্ধরা কি গুলশান বা বনানীর চেয়ে ভালো?",
        answerBn:
          "প্রতি টাকায় জায়গার হিসাবে হ্যাঁ, তিনটার মধ্যে বসুন্ধরা আবাসিক এলাকায় সাধারণত সবচেয়ে বেশি জায়গা পাবেন। বিনিময়ে দূতাবাস আর অফিসপাড়া থেকে দূরত্ব বাড়ে, আর যাতায়াত করতে হয় কয়েকটা ভিড়ের প্রবেশপথ দিয়ে।",
      },
      {
        question: "Which area is best for families in Dhaka?",
        answer:
          "Bashundhara R/A is usually the strongest of the three for families on space alone: wider roads, easier parking and larger flats for the same money. Gulshan suits families whose children attend international schools nearby, and Banani sits between the two on both price and space.",
        questionBn: "ঢাকায় পরিবার নিয়ে থাকার জন্য কোন এলাকা ভালো?",
        answerBn:
          "শুধু জায়গার কথা ধরলে তিনটার মধ্যে বসুন্ধরা আবাসিক এলাকা সাধারণত এগিয়ে: রাস্তা চওড়া, গাড়ি রাখা সহজ, একই টাকায় ফ্ল্যাটও বড়। সন্তান কাছের ইন্টারন্যাশনাল স্কুলে পড়লে গুলশান সুবিধার। দাম আর জায়গা, দুই দিক থেকেই বনানী মাঝামাঝি।",
      },
      {
        question: "Is Gulshan 1 or Gulshan 2 better?",
        answer:
          "Gulshan 2 is quieter and more expensive; Gulshan 1 is busier and better connected. Gulshan 2 holds most of the diplomatic missions and newer high-specification buildings, while Gulshan 1 sits closer to Mohakhali and the commercial strip.",
        questionBn: "গুলশান ১ না গুলশান ২, কোনটা ভালো?",
        answerBn:
          "গুলশান ২ বেশি নিরিবিলি, দামও বেশি। গুলশান ১ ব্যস্ত, তবে যাতায়াতে সুবিধা বেশি। বেশির ভাগ দূতাবাস আর নতুন উঁচুমানের ভবন গুলশান ২-এ, আর গুলশান ১ মহাখালী আর বাণিজ্যিক এলাকার কাছে।",
      },
      {
        question: "Do I need a broker to buy or rent in these areas?",
        answer:
          "No. Every listing on HomeNet is posted by the owner or someone acting for them, and your message goes straight to that person with no commission to HomeNet. In Dhaka a broker typically takes a fee from both sides of a deal, so going direct removes that cost.",
        questionBn: "এসব এলাকায় কিনতে বা ভাড়া নিতে কি দালাল লাগবে?",
        answerBn:
          "না। হোমনেটের প্রতিটা লিস্টিং দেন মালিক নিজে বা তাঁর হয়ে কেউ, আর আপনার মেসেজ সরাসরি তাঁর কাছেই যায়। হোমনেট কোনো কমিশন নেয় না। ঢাকায় দালাল সাধারণত দুই পক্ষের কাছ থেকেই টাকা নেন, সরাসরি কথা বললে সেই খরচটা থাকে না।",
      },
    ],
  },
  {
    id: "guide-buying-vs-renting-dhaka",
    slug: "buying-vs-renting-apartment-dhaka",
    category: "Buying",
    title: "Buying vs Renting an Apartment in Dhaka: Cost Breakdown & Decision Guide",
    seoTitle: "Buying vs Renting an Apartment in Dhaka",
    titleBn: "ঢাকায় ফ্ল্যাট কেনা বনাম ভাড়া নেওয়া: খরচের হিসাব ও সিদ্ধান্ত গাইড",
    excerpt:
      "The real cost of buying a Dhaka flat beyond the price, what renting ties up, and how to work out which is cheaper for you.",
    excerptBn:
      "ঢাকায় ফ্ল্যাট কেনার প্রকৃত খরচ, ভাড়ায় কত টাকা আটকে থাকে, এবং আপনার ক্ষেত্রে কোনটি সাশ্রয়ী তা হিসাব করার পদ্ধতি।",
    readTime: "8 min read",
    imageUrl: null,
    publishedAt: "2026-11-22T09:30:00.000Z",
    updatedAt: "2026-11-22T00:00:00.000Z",
    href: "/guides/buying-vs-renting-apartment-dhaka",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Buying", "Renting", "Costs", "Stamp Duty", "Dhaka"],
    tagsBn: ["ক্রয়", "ভাড়া", "খরচ", "স্ট্যাম্প ডিউটি", "ঢাকা"],
    contentMarkdown: `
# Buying vs Renting an Apartment in Dhaka

> **Disclaimer:** Statutory rates cited here are for reference only, and change with
> every Finance Act. Verify them with the relevant Sub-registry, an NBR circular or a
> qualified lawyer before you budget. This guide quotes no market prices or rents —
> those are on the live listings, which stay current.

The honest answer is that neither is universally cheaper. What decides it is **how
long you will stay**, and almost nothing else. This guide sets out what each side
actually costs so you can work out your own crossover point.

---

## The short answer

**Buy** if you expect to hold the flat for roughly five years or more, you have the
registration costs in cash on top of the price, and the title is clean.

**Rent** if your time in the city is uncertain, you need the capital for something
else, or you are not yet sure which area you want to live in.

---

## What buying actually costs

The asking price is not the cost. On top of it, a buyer in a Dhaka city corporation
area pays statutory charges at registration:

| Charge | Paid by | Rate | Source |
| :--- | :--- | :--- | :--- |
| **Stamp Duty** | Buyer | 1.5% of the deed value | [Finance Act 2022, Schedule I](https://bdlaws.minlaw.gov.bd/act-1409/act-chapter-print-2323.html) |
| **Registration Fee** | Buyer | Sub-registry charters list 1% to 2% of the deed value; confirm the current rate | [Registration Act 1908, s.78](https://bdlaws.minlaw.gov.bd/act-90/part-details-293.html) |
| **Local Government Tax** | Buyer | Reported as 2% in Dhaka's city corporations; 3% elsewhere | Confirm at your Sub-registry |

Together these commonly come to roughly **4.5% to 6.5% of the deed value**, before
deed-writing and drafting charges, which vary. On top of that, a buyer should expect:

- **Legal fees** for title verification — the one cost worth not economising on.
- **Namzari (mutation)** to get the record into your name. Registering the deed is not the end of it; see [the Namzari guide](/guides/namzari-mutation-bangladesh-guide).
- **Utility connection transfers** and, in older buildings, immediate repairs.
- **Service charge** every month thereafter, which a tenant usually does not pay separately.

The full breakdown, with a worked example, is in
[Dhaka flat registration costs](/guides/dhaka-flat-registration-costs-breakdown).

**Pros of buying**
- The monthly outgoing stops once any financing is repaid.
- No landlord, no annual rent increase, no notice to quit.
- You can renovate, sublet or sell.
- Property has historically held value in prime Dhaka areas.

**Cons of buying**
- The entry cost is large and mostly non-recoverable: the registration charges above are gone the day you pay them.
- Your capital is illiquid — selling a Dhaka flat takes months, not days.
- Title risk is real. An unapproved floor or a broken chain of deeds can cost far more than it saved.
- You carry the repairs.

---

## What renting actually costs

Rent is the visible cost. The ones people forget:

- **Advance money.** Dhaka custom is three to six months. The law is stricter: under the Premises Rent Control Act 1991 a landlord **may not take more than one month's rent in advance** without the Rent Controller's prior written permission, and security deposits are barred outright. What is demanded and what is lawful are two different things — see [rent advances and tenant rights](/guides/bangladesh-rent-advance-law-tenant-rights).
- **The opportunity cost of that advance**, which earns you nothing while it is held.
- **Annual increases**, which compound over a long tenancy.
- **Moving costs**, every time.

**Pros of renting**
- Low entry cost and you keep your capital.
- You can leave — for another area, another city, another country.
- Major repairs are the landlord's problem.
- You can try an area before committing to it.

**Cons of renting**
- The payments never stop and never build anything.
- Advance money is tied up, and recovering it at the end is not always straightforward.
- Little control: rent rises, and the tenancy can end.
- Many Dhaka landlords restrict who may rent, which narrows the search.

---

## Working out your own crossover point

Rather than trusting a rule of thumb, do this with your own numbers:

1. **Get the two figures for a comparable flat.** Use HomeNet's area pages — the same area, a similar size and configuration — for both [sale](/buy/dhaka) and [rent](/rent/dhaka) asking prices. Or run a free [instant valuation](/instant-valuation), which estimates sale value *and* monthly rent for the same property.
2. **Add the one-off cost of buying:** roughly 4.5% to 6.5% of the deed value in statutory charges, plus legal fees, mutation and any immediate repairs.
3. **Add the recurring cost of owning:** monthly service charge, annual land development tax, maintenance, and financing if any.
4. **Add the recurring cost of renting:** the monthly rent, plus what the advance would have earned you elsewhere, plus an allowance for annual increases.
5. **Divide the one-off cost of buying by the monthly difference** between the two recurring figures. That is roughly how many months you must stay before buying wins.

If that number is longer than you expect to stay in the flat, rent.

---

## Which option is right for you?

**Buy if** you are settled in a city and an area, you can cover the registration costs
without borrowing for them, you have had the title checked, and you expect to hold for
five years or more.

**Rent if** your plans are uncertain, you have not settled on an area, you need the
capital elsewhere, or you simply cannot cover the entry cost yet — which is a timing
problem, not a failure.

**Do neither in a hurry.** The most expensive mistakes in Dhaka property are made by
buyers who skipped the title check to close quickly, and by tenants who paid a large
advance on a verbal agreement.
`,
    faq: [
      {
        question: "Is it cheaper to buy or rent an apartment in Dhaka?",
        answer:
          "Buying generally only beats renting if you stay about five years or more. It carries a large one-off cost: roughly 4.5% to 6.5% of the deed value in statutory charges alone, plus legal fees. Below that holding period renting is usually cheaper. How long you will stay decides it; almost nothing else does.",
        questionBn: "ঢাকায় ফ্ল্যাট কেনা সস্তা, না ভাড়া?",
        answerBn:
          "মোটামুটি পাঁচ বছর বা তার বেশি থাকলে তবেই কেনা সাধারণত ভাড়ার চেয়ে লাভজনক হয়। কিনতে একবারে বড় খরচ আছে, শুধু সরকারি ফি-ই দলিল মূল্যের প্রায় ৪.৫% থেকে ৬.৫%, সঙ্গে আইনজীবীর খরচ। এর চেয়ে কম সময় থাকলে ভাড়াই সাধারণত সস্তা। কত দিন থাকবেন, সিদ্ধান্তটা আসলে সেটাই ঠিক করে দেয়।",
      },
      {
        question: "What are the registration costs when buying a flat in Dhaka?",
        answer:
          "A buyer in a Dhaka city corporation area pays stamp duty at 1.5% of the deed value, a registration fee that Sub-registry charters list at 1% to 2%, and local government tax reported at 2%. Together that commonly comes to roughly 4.5% to 6.5%, before deed-writing charges. Rates change with each Finance Act, so confirm them at your Sub-registry.",
        questionBn: "ঢাকায় ফ্ল্যাট কিনতে রেজিস্ট্রেশন খরচ কত?",
        answerBn:
          "ঢাকার সিটি করপোরেশন এলাকায় ক্রেতা স্ট্যাম্প শুল্ক দেন দলিল মূল্যের ১.৫%। সাব-রেজিস্ট্রি অফিসের তালিকায় রেজিস্ট্রেশন ফি ১% থেকে ২%, আর স্থানীয় সরকার কর ২% বলে জানা যায়। সব মিলিয়ে সাধারণত প্রায় ৪.৫% থেকে ৬.৫%, দলিল লেখার খরচ আলাদা। প্রতি অর্থ আইনে হার বদলায়, তাই আপনার সাব-রেজিস্ট্রি অফিসে জেনে নিন।",
      },
      {
        question: "How much advance rent can a landlord legally demand in Bangladesh?",
        answer:
          "Under the Premises Rent Control Act 1991 a landlord may not take more than one month's rent in advance without the prior written permission of the Rent Controller, and security deposits are barred outright. Three to six months is routinely demanded in Dhaka, but that practice has no basis in the Act.",
        questionBn: "বাড়িওয়ালা আইনত কত মাসের অগ্রিম ভাড়া চাইতে পারেন?",
        answerBn:
          "বাড়িভাড়া নিয়ন্ত্রণ আইন ১৯৯১ অনুযায়ী ভাড়া নিয়ন্ত্রকের আগাম লিখিত অনুমতি ছাড়া বাড়িওয়ালা এক মাসের বেশি অগ্রিম ভাড়া নিতে পারেন না, আর জামানত নেওয়া পুরোপুরি নিষেধ। ঢাকায় তিন থেকে ছয় মাসের অগ্রিম চাওয়া খুব চলে, কিন্তু আইনে এর কোনো ভিত্তি নেই।",
      },
      {
        question: "Is registering the deed enough to own a flat in Bangladesh?",
        answer:
          "No. Until the record is mutated into your name through Namzari, the government revenue record still shows the previous owner. Without it you cannot pay land development tax in your own name or secure a mortgage, and the previous owner may still appear as owner on old records.",
        questionBn: "দলিল রেজিস্ট্রি করলেই কি ফ্ল্যাটের মালিক হওয়া যায়?",
        answerBn:
          "না। নামজারি করে রেকর্ড আপনার নামে না তোলা পর্যন্ত সরকারি রাজস্ব রেকর্ডে আগের মালিকের নামই থাকে। নামজারি ছাড়া নিজের নামে ভূমি উন্নয়ন কর দিতে পারবেন না, বন্ধকি ঋণও পাবেন না, আর পুরোনো রেকর্ডে আগের মালিকই মালিক হিসেবে থেকে যেতে পারেন।",
      },
      {
        question: "How do I estimate what a flat is worth before deciding?",
        answer:
          "Use HomeNet's free instant valuation, which estimates both sale value and monthly rent from the area, size, configuration and comparable listings. It needs no sign-up and involves no broker, and it gives you the two figures you need to compare buying against renting.",
        questionBn: "সিদ্ধান্ত নেওয়ার আগে ফ্ল্যাটের দাম কীভাবে আন্দাজ করব?",
        answerBn:
          "হোমনেটের ফ্রি ইনস্ট্যান্ট ভ্যালুয়েশন ব্যবহার করুন। এলাকা, আয়তন, ঘরের বিন্যাস আর আশপাশের লিস্টিং দেখে এটা বিক্রয়মূল্য আর মাসিক ভাড়া দুটোই হিসাব করে দেয়। সাইন আপ লাগে না, দালালও লাগে না, আর কেনা বনাম ভাড়ার তুলনায় যে দুটো সংখ্যা দরকার, দুটোই পেয়ে যান।",
      },
    ],
  },
  {
    id: "guide-direct-owner-vs-broker",
    slug: "direct-owner-vs-broker-bangladesh",
    category: "Buying",
    title: "Direct Owner vs Property Broker in Bangladesh: Fees, Verification & Risks",
    seoTitle: "Direct Owner vs Property Broker in Bangladesh",
    titleBn: "বাংলাদেশে সরাসরি মালিক বনাম দালাল: কমিশন, যাচাই ও ঝুঁকি",
    excerpt:
      "What a Dhaka broker actually charges, what they do and do not verify, and which checks remain yours either way — plus when using one is still the right call.",
    excerptBn:
      "ঢাকায় দালালের কমিশন কত, তারা কী যাচাই করে আর কী করে না, এবং কোন কাজগুলো যেভাবেই হোক আপনাকেই করতে হবে।",
    readTime: "6 min read",
    imageUrl: null,
    publishedAt: "2026-11-22T10:00:00.000Z",
    updatedAt: "2026-11-22T00:00:00.000Z",
    href: "/guides/direct-owner-vs-broker-bangladesh",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Broker", "Commission", "Verification", "Direct Owner", "Bangladesh"],
    tagsBn: ["দালাল", "কমিশন", "যাচাই", "সরাসরি মালিক", "বাংলাদেশ"],
    contentMarkdown: `
# Direct Owner vs Property Broker in Bangladesh

> **On commission rates:** broker fees in Bangladesh are set by custom and negotiation,
> not by statute. The figures described below are the commonly reported practice, not a
> regulated scale. Agree the fee and who pays it in writing before any viewing.

Most Dhaka property has historically changed hands through a broker (*dalal*). That is
changing, and the question worth asking is not which is better in the abstract, but
**what the broker is actually doing for the fee** — and whether you still have to do
it yourself.

---

## The short answer

Going direct removes the commission and the telephone game. It does not remove the
legal checks — **those are yours either way**, and a broker's involvement is not
verification.

---

## Side by side

| | Direct from owner | Through a broker |
| :--- | :--- | :--- |
| **Commission** | None | Customarily a fee from one or both sides, negotiated not regulated |
| **Who you talk to** | The owner or someone acting for them | An intermediary relaying both ways |
| **Price information** | The owner's own asking price | May be marked up, or the fee added on top |
| **Title and approval checks** | Yours to do | Still yours to do |
| **Availability of stock** | What is listed | May include unlisted properties |
| **Negotiation** | Direct, and you hear the actual answer | Mediated, and you may not |

---

## Going direct

**Pros**
- **No commission.** In Dhaka a broker commonly takes a fee from both sides, so removing them removes that cost from the transaction entirely.
- **You speak to the person who can actually decide.** Questions about the floor, the gas line, the service charge or the advance get answered by the one who knows.
- **No distortion.** You hear the owner's asking price and the owner hears your offer, without a third party with an interest in the number.
- **A faster loop.** Scheduling a viewing does not require a middleman's diary.

**Cons**
- **You do your own filtering.** Without someone shortlisting for you, you look at more listings.
- **You arrange your own viewings** and follow up yourself.
- **No one is pushing the deal along** when either side goes quiet.

On HomeNet every listing is posted by the owner or someone acting for them, and your
message goes straight to that person. HomeNet charges no commission on a sale or a
let. There is more on the economics in
[how listing directly saves broker commission](/guides/direct-listing-saves-broker-commission-dhaka).

---

## Using a broker

**Pros**
- **Access to unlisted stock**, particularly in areas where owners do not advertise.
- **Someone else does the legwork** — shortlisting, scheduling, chasing.
- **Local knowledge** of a specific building or road that is hard to get otherwise.
- **A go-between** where direct negotiation would be awkward.

**Cons**
- **The fee**, which is customary rather than regulated and is often paid by both sides.
- **An interest in the deal closing**, which is not the same as an interest in it being right for you.
- **Information passes through someone else**, and detail is lost or shaded on the way.
- **No verification value.** A broker introducing a property is not a check on its title.

---

## What a broker does not do

This is the part that costs people money. Whoever introduces you to a property, these
remain your responsibility:

1. **The title and chain of deeds.** Trace the khatian yourself or through a lawyer — see [verifying a khatian](/guides/how-to-verify-khatian-cs-sa-rs-bs).
2. **RAJUK approval and the approved floor count.** Unapproved floors are common and expensive — see [how to verify a RAJUK-approved flat](/guides/rajuk-approved-flat-how-to-verify).
3. **Namzari (mutation)** after purchase — see [the Namzari guide](/guides/namzari-mutation-bangladesh-guide).
4. **The baina nama** if you are paying an advance against a future sale — see [baina nama, the agreement to sell](/guides/baina-nama-agreement-to-sell-bangladesh).
5. **A physical inspection** of the flat itself — see [seven things to inspect](/guides/dhaka-apartment-buyer-inspection-checklist).

A broker may help you gather these documents. Gathering is not verifying.

---

## What HomeNet's review does and does not cover

The HomeNet team reviews a **listing** before it is published. It does not inspect the
property or check **title**, so treat anyone who promises that a listing site has done
so with suspicion.

1. **Submission**: the owner fills in the details and submits the listing.
2. **Review**: our team reviews the listing.
3. **Publication**: the listing appears in search.

The legal checks in the previous section are still yours.

---

## Which option is right for you?

**Go direct if** you are comfortable doing your own shortlisting and you intend to
instruct a lawyer for the title work regardless — which you should. You keep the
commission and you get your answers first-hand. Start with
[property for sale](/buy) or [property to rent](/rent), or an area page such as
[Gulshan](/buy/gulshan), [Banani](/rent/banani) or [Bashundhara R/A](/buy/bashundhara-ra).

**Use a broker if** you are searching in an area where little is listed publicly, you
have no time for the legwork, or you need someone on the ground in a city you are not
in. Agree the fee and who pays it in writing, up front.

**Either way, instruct a lawyer** for the title and approval checks, and budget
[the registration costs](/guides/dhaka-flat-registration-costs-breakdown) before you
commit. Not sure what the property is worth? Run a free
[instant valuation](/instant-valuation) first.
`,
    faq: [
      {
        question: "How much commission does a property broker charge in Bangladesh?",
        answer:
          "Broker fees in Bangladesh are set by custom and negotiation rather than by statute, and a broker commonly takes a fee from both sides of a deal. Because there is no regulated scale, agree the amount and who pays it in writing before any viewing.",
        questionBn: "প্রপার্টি দালাল কত কমিশন নেন?",
        answerBn:
          "বাংলাদেশে দালালের ফি আইনে ঠিক করা নেই, চলে প্রথা আর দরদাম মেনে। অনেক সময় দালাল দুই পক্ষের কাছ থেকেই টাকা নেন। নির্ধারিত কোনো হার নেই বলে বাসা বা জমি দেখার আগেই কত টাকা আর কে দেবেন, লিখিতভাবে ঠিক করে নিন।",
      },
      {
        question: "Can I buy or rent property in Bangladesh without a broker?",
        answer:
          "Yes. On HomeNet every listing is posted by the owner or someone acting for them, and your message goes straight to that person with no commission charged. You still need to do the legal checks (title, chain of deeds and RAJUK approval), which are yours whether or not a broker is involved.",
        questionBn: "দালাল ছাড়া কি বাড়ি কেনা বা ভাড়া নেওয়া যায়?",
        answerBn:
          "হ্যাঁ। হোমনেটে প্রতিটা লিস্টিং দেন মালিক নিজে বা তাঁর হয়ে কেউ, আপনার মেসেজ সরাসরি তাঁর কাছে যায়, কোনো কমিশন লাগে না। তবে আইনি যাচাই, মানে মালিকানা, দলিলের ধারাবাহিকতা আর রাজউক অনুমোদন দেখা, আপনাকেই করতে হবে, দালাল থাকুক বা না থাকুক।",
      },
      {
        question: "Does a broker verify that a property's title is clean?",
        answer:
          "No. Introducing a property is not verifying it. Tracing the khatian and chain of deeds, confirming RAJUK approval and checking the approved floor count remain the buyer's responsibility, normally through a lawyer, however the property was found.",
        questionBn: "দালাল কি মালিকানা ঠিক আছে কি না যাচাই করে দেন?",
        answerBn:
          "না। প্রপার্টি দেখিয়ে দেওয়া আর যাচাই করা এক জিনিস নয়। খতিয়ান আর দলিলের ধারাবাহিকতা মেলানো, রাজউক অনুমোদন আর অনুমোদিত তলার সংখ্যা দেখা ক্রেতার দায়িত্ব, সাধারণত আইনজীবীর মাধ্যমে। প্রপার্টি যেভাবেই খুঁজে পান, এটা বদলায় না।",
      },
      {
        question: "What does the Reviewed tag on a HomeNet listing mean?",
        answer:
          "It means the HomeNet team reviewed the listing before it was published. HomeNet does not inspect the property or check ownership papers, so have the deed, khatian and mutation checked before you pay anything.",
        questionBn: "হোমনেটের লিস্টিংয়ে 'পর্যালোচিত' লেখার মানে কী?",
        answerBn:
          "এর মানে, প্রকাশের আগে হোমনেটের টিম লিস্টিংটি পর্যালোচনা করেছে। হোমনেট প্রপার্টি পরিদর্শন করে না বা মালিকানার কাগজপত্র যাচাই করে না। তাই টাকা দেওয়ার আগে দলিল, খতিয়ান ও নামজারি যাচাই করিয়ে নিন।",
      },
      {
        question: "Is it safe to pay an advance directly to an owner?",
        answer:
          "Only against a written agreement. An advance paid towards a future sale should be covered by a baina nama (agreement to sell), and advance rent should be documented with the amount and refund terms in writing. A verbal arrangement is where most disputes start, broker or no broker.",
        questionBn: "মালিককে সরাসরি অগ্রিম দেওয়া কি নিরাপদ?",
        answerBn:
          "শুধু লিখিত চুক্তি থাকলে। ভবিষ্যৎ বিক্রির জন্য অগ্রিম দিলে বায়নানামা করে নিন। অগ্রিম ভাড়া দিলে টাকার পরিমাণ আর ফেরতের শর্ত লিখে রাখুন। মুখের কথায় লেনদেন থেকেই বেশির ভাগ ঝামেলা শুরু হয়, দালাল থাকুক বা না থাকুক।",
      },
    ],
  },
  {
    id: "guide-shop-office-rent-dhaka",
    slug: "shop-office-space-rent-dhaka",
    category: "Renting",
    title: "Renting a Shop or Office Space in Dhaka: What to Check Before You Sign",
    seoTitle: "Shop and Office Rent in Dhaka: What to Check",
    seoDescription:
      "Renting a shop or office in Dhaka? What to agree on advance, the rent deed, trade license and fit-out before you pay, plus how to list your own space free.",
    titleBn: "ঢাকায় দোকান বা অফিস ভাড়া: চুক্তির আগে যা দেখবেন",
    excerpt:
      "A commercial let is not a flat let. The advance is bigger, the deed runs longer and the license is yours to get. Here is what to settle in writing first.",
    excerptBn:
      "দোকান বা অফিস ভাড়া বাসা ভাড়ার মতো নয়। অ্যাডভান্স বেশি, চুক্তি লম্বা, আর ট্রেড লাইসেন্স আপনাকেই করতে হয়। লিখিতভাবে আগে যা ঠিক করবেন, এখানে আছে।",
    readTime: "5 min read",
    imageUrl: null,
    publishedAt: "2026-12-27T10:00:00.000Z",
    updatedAt: "2026-12-27T00:00:00.000Z",
    href: "/guides/shop-office-space-rent-dhaka",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Commercial", "Shop Rent", "Office Rent", "Dhaka", "Renting"],
    tagsBn: ["বাণিজ্যিক", "দোকান ভাড়া", "অফিস ভাড়া", "ঢাকা", "ভাড়া"],
    contentMarkdown: `
# Renting a shop or office space in Dhaka

People search for this as "dokan vara" or "office space rent", and the listings are thinner
than for flats. That makes it tempting to pay the first owner who answers. Slow down: a
commercial let ties up more money for longer, and most of the trouble comes from things
nobody wrote down.

> **This is a general guide, not legal advice.** Rent, advance and the length of a lease
> are agreed between you and the owner. For a long lease or a large advance, have a lawyer
> read the deed before you sign.

## Before you view

- **Know what the space is approved for.** A unit in a residential building may not be
  allowed to run as a shop or office. Ask the owner, and ask what the building's other
  tenants run.
- **Check the frontage and access.** Footfall, a loading point, stairs or a lift, and where
  your customers or staff will park.
- **Ask about utilities.** Is the electricity meter separate and in whose name? Is there
  enough load for your equipment? Who pays the service charge, and what does it cover?

## What to agree in writing

- **The advance.** How much, what it covers, and exactly when and how it comes back. Keep a
  receipt for every payment.
- **The term and the rent increase.** How long the lease runs and how much the rent can
  rise at each renewal.
- **Fit-out.** Who pays for partitions, signage and wiring, and what you may take with you
  when you leave.
- **Notice.** How many months' notice either side must give.

A lease for more than a year generally has to be registered. Ask a lawyer whether yours does
before you rely on an unregistered deed.

## The license is yours

To run a business from the space you will normally need a trade license from the city
corporation for that area, and the owner may ask to see it. Budget the time for it before
opening day.

## Looking or letting

Browse what owners have listed to [rent](/rent?type=commercial) or to [buy](/buy?type=commercial).
If you have a shop, office or godown standing empty, [list your space](/property/create)
free and deal with tenants directly. Comparing areas first? See
[Gulshan vs Banani vs Bashundhara](/guides/gulshan-vs-banani-vs-bashundhara-dhaka) and
[going direct vs using a broker](/guides/direct-owner-vs-broker-bangladesh).
`,
    contentMarkdownBn: `
# ঢাকায় দোকান বা অফিস ভাড়া

অনেকে খোঁজেন "দোকান ভাড়া" বা "অফিস স্পেস ভাড়া" লিখে, আর এমন লিস্টিং ফ্ল্যাটের চেয়ে কম। তাই প্রথম যে মালিক উত্তর দেন, তাঁকেই টাকা দিয়ে দেওয়ার ঝোঁক থাকে। একটু থামুন: বাণিজ্যিক ভাড়ায় বেশি টাকা বেশি দিনের জন্য আটকে থাকে, আর বেশির ভাগ ঝামেলা হয় যা লেখা হয়নি তা নিয়ে।

> **এটি সাধারণ গাইড, আইনি পরামর্শ নয়।** ভাড়া, অ্যাডভান্স আর চুক্তির মেয়াদ আপনি আর মালিক মিলে ঠিক করেন। লম্বা চুক্তি বা বড় অ্যাডভান্স হলে সই করার আগে আইনজীবীকে দিয়ে চুক্তিপত্র পড়িয়ে নিন।

## দেখতে যাওয়ার আগে

- **জায়গাটা কীসের জন্য অনুমোদিত, জানুন।** আবাসিক ভবনের ইউনিটে দোকান বা অফিস চালানোর অনুমতি না-ও থাকতে পারে। মালিককে জিজ্ঞেস করুন, আর ভবনের অন্য ভাড়াটিয়ারা কী চালান, দেখুন।
- **সামনের অংশ আর যাতায়াত দেখুন।** মানুষের চলাচল, মাল ওঠানামার জায়গা, সিঁড়ি বা লিফট, আর ক্রেতা বা কর্মীরা কোথায় গাড়ি রাখবেন।
- **বিদ্যুৎ-পানির খোঁজ নিন।** বিদ্যুতের মিটার আলাদা কি না, কার নামে? আপনার যন্ত্রপাতির জন্য যথেষ্ট লোড আছে কি না? সার্ভিস চার্জ কে দেবেন, তাতে কী কী ধরা?

## যা লিখিতভাবে ঠিক করবেন

- **অ্যাডভান্স।** কত টাকা, কীসের জন্য, আর ঠিক কবে কীভাবে ফেরত আসবে। প্রতিটি টাকার রসিদ রাখুন।
- **মেয়াদ আর ভাড়া বাড়ানো।** চুক্তি কত দিনের, আর প্রতিবার নবায়নে ভাড়া কতটা বাড়তে পারে।
- **সাজসজ্জা।** পার্টিশন, সাইনবোর্ড আর ওয়্যারিংয়ের খরচ কে দেবেন, আর ছেড়ে যাওয়ার সময় কী সঙ্গে নিতে পারবেন।
- **নোটিশ।** দুই পক্ষকে কত মাস আগে জানাতে হবে।

এক বছরের বেশি মেয়াদের ভাড়ার চুক্তি সাধারণত রেজিস্ট্রি করতে হয়। রেজিস্ট্রি ছাড়া চুক্তির ওপর ভরসা করার আগে আপনারটা রেজিস্ট্রি লাগবে কি না, আইনজীবীকে জিজ্ঞেস করুন।

## লাইসেন্স আপনার দায়িত্ব

ওই জায়গায় ব্যবসা চালাতে সাধারণত সেই এলাকার সিটি কর্পোরেশন থেকে ট্রেড লাইসেন্স লাগে, আর মালিকও সেটা দেখতে চাইতে পারেন। দোকান খোলার আগেই এর সময় হাতে রাখুন।

## খুঁজছেন, না ভাড়া দিচ্ছেন

মালিকেরা যা দিয়েছেন, দেখুন [ভাড়ার](/rent?type=commercial) বা [বিক্রির](/buy?type=commercial) তালিকায়। আপনার দোকান, অফিস বা গুদাম খালি পড়ে থাকলে বিনা খরচে [আপনার প্রপার্টি বা স্পেস লিস্ট করুন](/property/create), ভাড়াটিয়ার সঙ্গে সরাসরি কথা বলুন। আগে এলাকা মেলাতে চাইলে পড়ুন [গুলশান, বনানী না বসুন্ধরা](/guides/gulshan-vs-banani-vs-bashundhara-dhaka) আর [সরাসরি মালিক নাকি দালাল](/guides/direct-owner-vs-broker-bangladesh)।
`,
    faq: [
      {
        question: "How much advance do Dhaka shop owners ask for?",
        answer:
          "There is no fixed rule. The advance is agreed between tenant and owner and is often larger for shops than for flats. Whatever you agree, write down the amount, what it covers and how it is returned, and keep a receipt.",
        questionBn: "ঢাকায় দোকানের মালিকেরা কত অ্যাডভান্স চান?",
        answerBn:
          "নির্দিষ্ট কোনো নিয়ম নেই। ভাড়াটিয়া আর মালিক মিলে ঠিক করেন, আর দোকানে সাধারণত ফ্ল্যাটের চেয়ে বেশি চাওয়া হয়। যা-ই ঠিক করুন, টাকার পরিমাণ, কীসের জন্য আর কীভাবে ফেরত, লিখে রাখুন এবং রসিদ নিন।",
      },
      {
        question: "Do I need a trade license to rent a shop?",
        answer:
          "Renting the space does not need one, but running a business from it normally does. The trade license comes from the city corporation or municipality for that area.",
        questionBn: "দোকান ভাড়া নিতে কি ট্রেড লাইসেন্স লাগে?",
        answerBn:
          "জায়গা ভাড়া নিতে লাগে না, কিন্তু সেখানে ব্যবসা চালাতে সাধারণত লাগে। ট্রেড লাইসেন্স দেয় ওই এলাকার সিটি কর্পোরেশন বা পৌরসভা।",
      },
      {
        question: "Can I run an office from a residential flat?",
        answer:
          "Only if the building is approved for it and its own rules allow it. Ask the owner and the flat owners' association before you sign, not after you move in.",
        questionBn: "আবাসিক ফ্ল্যাটে কি অফিস চালানো যায়?",
        answerBn:
          "শুধু তখনই, যদি ভবনটি এর জন্য অনুমোদিত হয় আর ভবনের নিজের নিয়মে বাধা না থাকে। উঠে যাওয়ার পরে নয়, সই করার আগেই মালিক আর ফ্ল্যাট মালিক সমিতিকে জিজ্ঞেস করুন।",
      },
      {
        question: "How do I list my shop or office on HomeNet?",
        answer:
          "Post it free from the listing form, choose Commercial as the type, and add clear photos of the frontage and the inside. Tenants contact you directly.",
        questionBn: "হোমনেটে আমার দোকান বা অফিস কীভাবে লিস্ট করব?",
        answerBn:
          "লিস্টিং ফর্ম থেকে বিনা খরচে দিন, ধরন হিসেবে বাণিজ্যিক বেছে নিন, আর সামনের দিক ও ভেতরের পরিষ্কার ছবি দিন। ভাড়াটিয়ারা সরাসরি আপনার সঙ্গে যোগাযোগ করবেন।",
      },
    ],
  },
  {
    id: "guide-garage-parking-rent-dhaka",
    slug: "garage-car-parking-rent-dhaka",
    category: "Renting",
    title: "Renting a Garage or Car Parking Space in Dhaka",
    seoTitle: "Garage and Car Parking Rent in Dhaka",
    seoDescription:
      "Need a garage or car parking space in Dhaka? What to agree with the owner on access, the gate, the guard and building rules, and how to list your spot.",
    titleBn: "ঢাকায় গ্যারেজ বা গাড়ি পার্কিং ভাড়া",
    excerpt:
      "A parking spot looks simple until the gate is locked at night or the building committee objects. What to settle with the owner before you pay.",
    excerptBn:
      "পার্কিংয়ের জায়গা সহজ মনে হয়, যতক্ষণ না রাতে গেট বন্ধ থাকে বা ভবন কমিটি আপত্তি তোলে। টাকা দেওয়ার আগে মালিকের সঙ্গে যা ঠিক করবেন।",
    readTime: "4 min read",
    imageUrl: null,
    publishedAt: "2026-12-27T10:00:00.000Z",
    updatedAt: "2026-12-27T00:00:00.000Z",
    href: "/guides/garage-car-parking-rent-dhaka",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Parking", "Garage", "Car Parking", "Dhaka", "Renting"],
    tagsBn: ["পার্কিং", "গ্যারেজ", "গাড়ি পার্কিং", "ঢাকা", "ভাড়া"],
    contentMarkdown: `
# Renting a garage or car parking space in Dhaka

Many Dhaka buildings have more cars than parking, and many flat owners have a space they do
not use. The two rarely find each other, so people ask around the building or post on
Facebook. If you are renting a spot, these are the questions that save an argument later.

> **This is a general guide, not legal advice.** The rent and terms are agreed between you
> and the owner of the space.

## Who can rent it out

In most apartment buildings each parking space belongs to a particular flat. Make sure the
person you pay is that flat's owner, or has the owner's written permission, and that the
building committee allows outside cars. A space rented without the committee's knowledge can
end with a locked gate.

## What to agree

- **Size.** Will your car or microbus actually fit, with room to open the doors? Measure it.
- **Hours.** Can you get in and out at night and early morning? Who opens the gate?
- **Guard and keys.** Is there a guard, and do you pay towards them? Does the guard keep your key?
- **Damage.** Who is responsible if the car is scratched, and what happens during repairs or flooding?
- **Notice and payment.** Monthly rent, the advance if any, and how much notice either side gives.

Write it down, even on one page, and keep receipts.

## Looking or letting

Garage and parking listings are still few. Check what is listed to [rent](/rent?type=parking),
or if you have a space standing empty, [list your space](/property/create) free. Renting the
flat as well? See [renting vs buying in Dhaka](/guides/buying-vs-renting-apartment-dhaka).
`,
    contentMarkdownBn: `
# ঢাকায় গ্যারেজ বা গাড়ি পার্কিং ভাড়া

ঢাকার অনেক ভবনে পার্কিংয়ের চেয়ে গাড়ি বেশি, আবার অনেক ফ্ল্যাট মালিকের পার্কিং খালি পড়ে থাকে। দুই পক্ষ খুব কমই একে অপরকে খুঁজে পান, তাই লোকে ভবনে জিজ্ঞেস করে বা ফেসবুকে পোস্ট দেয়। জায়গা ভাড়া নিলে এই প্রশ্নগুলো পরের ঝগড়া বাঁচায়।

> **এটি সাধারণ গাইড, আইনি পরামর্শ নয়।** ভাড়া আর শর্ত আপনি আর জায়গার মালিক মিলে ঠিক করেন।

## কে ভাড়া দিতে পারেন

বেশির ভাগ অ্যাপার্টমেন্ট ভবনে প্রতিটি পার্কিং কোনো একটি ফ্ল্যাটের। যাঁকে টাকা দিচ্ছেন, তিনি ওই ফ্ল্যাটের মালিক কি না, বা মালিকের লিখিত অনুমতি আছে কি না, আর ভবন কমিটি বাইরের গাড়ি রাখতে দেয় কি না, দেখে নিন। কমিটিকে না জানিয়ে ভাড়া নিলে একদিন গেট বন্ধ পেতে পারেন।

## যা ঠিক করবেন

- **মাপ।** আপনার গাড়ি বা মাইক্রোবাস আসলেই ঢুকবে, দরজা খোলার জায়গা থাকবে? মেপে দেখুন।
- **সময়।** রাতে আর ভোরে ঢোকা-বের হওয়া যাবে? গেট কে খুলবেন?
- **দারোয়ান আর চাবি।** দারোয়ান আছেন? তাঁর বেতনে আপনাকে কিছু দিতে হবে? গাড়ির চাবি কি তাঁর কাছে থাকবে?
- **ক্ষতি।** গাড়িতে দাগ পড়লে বা মেরামত বা পানি জমার সময় দায় কার?
- **নোটিশ আর টাকা।** মাসিক ভাড়া, অ্যাডভান্স থাকলে কত, আর কত দিন আগে জানাতে হবে।

এক পাতায় হলেও লিখে রাখুন, আর রসিদ নিন।

## খুঁজছেন, না ভাড়া দিচ্ছেন

গ্যারেজ আর পার্কিংয়ের লিস্টিং এখনো কম। [ভাড়ার তালিকায়](/rent?type=parking) দেখুন, আর আপনার জায়গা খালি থাকলে বিনা খরচে [আপনার প্রপার্টি বা স্পেস লিস্ট করুন](/property/create)। ফ্ল্যাটও ভাড়া নিচ্ছেন? পড়ুন [ঢাকায় ভাড়া নাকি কেনা](/guides/buying-vs-renting-apartment-dhaka)।
`,
    faq: [
      {
        question: "Can a flat owner rent out their parking space to someone outside the building?",
        answer:
          "Often yes, but it depends on the building's rules. Ask the building committee before you pay, because they control the gate.",
        questionBn: "ফ্ল্যাট মালিক কি ভবনের বাইরের কাউকে পার্কিং ভাড়া দিতে পারেন?",
        answerBn:
          "প্রায়ই পারেন, তবে ভবনের নিয়মের ওপর নির্ভর করে। টাকা দেওয়ার আগে ভবন কমিটিকে জিজ্ঞেস করুন, কারণ গেট তাঁদের হাতে।",
      },
      {
        question: "Do I need a written agreement for a parking space?",
        answer:
          "It is worth one page: the space, the monthly rent, access hours, who pays the guard and how much notice either side gives. Keep receipts for every payment.",
        questionBn: "পার্কিংয়ের জন্য কি লিখিত চুক্তি লাগে?",
        answerBn:
          "এক পাতা লিখে রাখা ভালো: কোন জায়গা, মাসিক ভাড়া, কখন ঢোকা যাবে, দারোয়ানের খরচ কে দেবেন, আর কত দিন আগে জানাতে হবে। প্রতিটি টাকার রসিদ রাখুন।",
      },
      {
        question: "Who is responsible if my car is damaged in a rented garage?",
        answer:
          "Only what you agreed. Unless the owner accepts responsibility in writing, assume the risk is yours and check your car insurance.",
        questionBn: "ভাড়া করা গ্যারেজে গাড়ির ক্ষতি হলে দায় কার?",
        answerBn:
          "যা ঠিক করেছেন, শুধু সেটুকু। মালিক লিখিতভাবে দায় না নিলে ধরে নিন ঝুঁকি আপনার, আর গাড়ির বিমা দেখে নিন।",
      },
      {
        question: "How do I list a parking space on HomeNet?",
        answer:
          "Post it free from the listing form and choose Parking as the type. Say the size, the access hours and whether there is a guard.",
        questionBn: "হোমনেটে পার্কিং কীভাবে লিস্ট করব?",
        answerBn:
          "লিস্টিং ফর্ম থেকে বিনা খরচে দিন, ধরন হিসেবে পার্কিং বেছে নিন। মাপ, কখন ঢোকা যাবে আর দারোয়ান আছেন কি না, লিখে দিন।",
      },
    ],
  },
  {
    id: "guide-buy-plot-land-checklist",
    slug: "buy-plot-land-bangladesh-checklist",
    category: "Buying",
    title: "Buying a Plot or Land in Bangladesh: The Steps in Order",
    seoTitle: "Buying a Plot or Land in Bangladesh: The Steps",
    seoDescription:
      "Buying a plot or land in Bangladesh? The steps in order, from shortlisting and the survey record to the deed and namjari, with a link to each check.",
    titleBn: "বাংলাদেশে প্লট বা জমি কেনা: ধাপগুলো ক্রমানুসারে",
    excerpt:
      "The order matters more than any single check. Pay too early and every later step happens under pressure. This is the sequence, with a link to the guide for each step.",
    excerptBn:
      "কোনো একটি যাচাইয়ের চেয়ে ক্রমটাই বেশি জরুরি। আগে টাকা দিলে পরের সব ধাপ চাপের মধ্যে হয়। এখানে ধাপগুলো ক্রমানুসারে, প্রতিটির বিস্তারিত গাইডের লিংকসহ।",
    readTime: "5 min read",
    imageUrl: null,
    publishedAt: "2026-12-27T10:00:00.000Z",
    updatedAt: "2026-12-27T00:00:00.000Z",
    href: "/guides/buy-plot-land-bangladesh-checklist",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Land", "Plot", "Buying", "Bangladesh", "Mutation"],
    tagsBn: ["জমি", "প্লট", "কেনা", "বাংলাদেশ", "নামজারি"],
    contentMarkdown: `
# Buying a plot or land in Bangladesh: the steps in order

"Jomi kinbo" is one of the most common searches we see, and most land trouble starts with
money paid before the papers were checked. The checks themselves are covered in detail in
other guides. This one puts them in order, so you know what comes before the advance and
what comes after the deed.

> **This is a general guide, not legal advice.** Land law and local practice vary. Use a
> lawyer you choose, not one the seller suggests, before any money changes hands.

## 1. Shortlist on the ground

Visit at different times of day. Look at the road access, whether the land floods, what is
being built around it, and whether anyone is living on or farming it. A plot someone else
occupies is a plot you may not be able to take.

## 2. Check the papers before the advance

This is the step people skip. Before you pay anything, go through the
[seven things to verify before buying land](/guides/7-things-to-verify-before-buying-land-bangladesh):
the deed chain, the khatian, the mutation, land tax receipts and the rest. Then match the plot
to the latest survey record using the
[BDS survey checklist](/guides/bds-survey-bangladesh-land-record-checklist). If the
[porcha and khatian](/guides/porcha-vs-khatian-difference) confuse you, start there.

## 3. Agree in writing

Only once the papers are clean, sign an agreement to sell (baina nama) that says the price,
the advance, the date for the sale deed and what happens if either side backs out. The law
also requires this agreement to be registered, within 60 days of signing:
see [the baina nama guide](/guides/baina-nama-agreement-to-sell-bangladesh).

## 4. Register, then mutate quickly

The sale deed is registered at the sub-registry office. Registration does not finish the job:
apply for mutation (namjari) in your name and pay the land tax. You can
[check the namjari status online](/guides/namjari-application-status-check-online) and
[pay khajna online](/guides/land-tax-khajna-online-payment-ldtax). Slow mutation is how
[the same land gets sold twice](/guides/double-sale-property-fraud-dhaka-mutation-guide).

## Looking or selling

See plots and land listed [for sale](/buy?type=land). If you own land you want to sell,
[list your plot](/property/create) free and talk to buyers directly.
`,
    contentMarkdownBn: `
# বাংলাদেশে প্লট বা জমি কেনা: ধাপগুলো ক্রমানুসারে

"জমি কিনব" আমাদের কাছে সবচেয়ে বেশি আসা খোঁজের একটি, আর জমির বেশির ভাগ ঝামেলা শুরু হয় কাগজ দেখার আগেই টাকা দিয়ে। যাচাইগুলোর বিস্তারিত অন্য গাইডে আছে। এই গাইড সেগুলো ক্রমানুসারে সাজায়, যাতে বোঝেন বায়নার আগে কী আর দলিলের পরে কী।

> **এটি সাধারণ গাইড, আইনি পরামর্শ নয়।** জমির আইন আর স্থানীয় রীতি জায়গাভেদে আলাদা। টাকা লেনদেনের আগে নিজের পছন্দের আইনজীবী নিন, বিক্রেতার সুপারিশ করা কাউকে নয়।

## ১. সরেজমিনে বাছাই

দিনের আলাদা আলাদা সময়ে যান। রাস্তা আছে কি না, জমিতে পানি ওঠে কি না, চারপাশে কী তৈরি হচ্ছে, আর কেউ জমিতে থাকেন বা চাষ করেন কি না, দেখুন। অন্য কেউ দখলে থাকলে সেই জমি হাতে পাওয়া কঠিন হতে পারে।

## ২. বায়নার আগে কাগজ যাচাই

এই ধাপটাই লোকে বাদ দেয়। কোনো টাকা দেওয়ার আগে [জমি কেনার আগে যাচাইয়ের সাতটি বিষয়](/guides/7-things-to-verify-before-buying-land-bangladesh) মিলিয়ে নিন: দলিলের ধারাবাহিকতা, খতিয়ান, নামজারি, খাজনার রসিদ আর বাকিগুলো। তারপর [বিডিএস জরিপের চেকলিস্ট](/guides/bds-survey-bangladesh-land-record-checklist) দিয়ে জমিটা সর্বশেষ জরিপের রেকর্ডের সঙ্গে মেলান। [পর্চা আর খতিয়ান](/guides/porcha-vs-khatian-difference) নিয়ে গোলমাল লাগলে সেখান থেকে শুরু করুন।

## ৩. লিখিত চুক্তি

কাগজ ঠিক থাকলে তবেই বায়নানামা করুন: দাম, অগ্রিম, সাফ কবলা দলিলের তারিখ, আর কোনো পক্ষ সরে গেলে কী হবে, সব লিখে।
আইন অনুযায়ী এই চুক্তি সই করার ৬০ দিনের মধ্যে রেজিস্ট্রির জন্য জমাও দিতে হয়।
বিস্তারিত আছে [বায়নানামার গাইডে](/guides/baina-nama-agreement-to-sell-bangladesh)।

## ৪. রেজিস্ট্রি, তারপর দ্রুত নামজারি

সাব-রেজিস্ট্রি অফিসে বিক্রয় দলিল রেজিস্ট্রি হয়। রেজিস্ট্রিতে কাজ শেষ নয়: নিজের নামে নামজারির আবেদন করুন আর খাজনা দিন। [নামজারির অবস্থা অনলাইনে দেখুন](/guides/namjari-application-status-check-online) আর [খাজনা অনলাইনে দিন](/guides/land-tax-khajna-online-payment-ldtax)। নামজারি দেরিতে হলেই [একই জমি দুবার বিক্রি](/guides/double-sale-property-fraud-dhaka-mutation-guide) হওয়ার সুযোগ তৈরি হয়।

## খুঁজছেন, না বিক্রি করছেন

[বিক্রির তালিকায়](/buy?type=land) প্লট আর জমি দেখুন। নিজের জমি বিক্রি করতে চাইলে বিনা খরচে [আপনার প্রপার্টি বা স্পেস লিস্ট করুন](/property/create), ক্রেতার সঙ্গে সরাসরি কথা বলুন।
`,
    faq: [
      {
        question: "When should I pay the advance (bayna) for land?",
        answer:
          "Only after a lawyer has checked the deed chain, khatian, mutation and land tax receipts, and the plot matches the survey record. Then pay it against a written baina nama that you also register, never in cash without a receipt.",
        questionBn: "জমির বায়না কখন দেব?",
        answerBn:
          "আইনজীবী দলিলের ধারাবাহিকতা, খতিয়ান, নামজারি আর খাজনার রসিদ দেখার পরে, আর জমি জরিপের রেকর্ডের সঙ্গে মেলার পরে। তখনো লিখিত বায়নানামা করে দিন, সেটা রেজিস্ট্রিও করান, রসিদ ছাড়া নগদে কখনো নয়।",
      },
      {
        question: "Is the registered deed enough to prove I own the land?",
        answer:
          "Not on its own. Apply for mutation (namjari) in your name and keep paying the land tax. Until the record is in your name, the seller still appears as the owner.",
        questionBn: "রেজিস্ট্রি দলিলই কি মালিকানার প্রমাণ হিসেবে যথেষ্ট?",
        answerBn:
          "শুধু দলিল যথেষ্ট নয়। নিজের নামে নামজারির আবেদন করুন আর খাজনা দিতে থাকুন। রেকর্ড আপনার নামে না আসা পর্যন্ত কাগজে বিক্রেতাই মালিক থাকেন।",
      },
      {
        question: "What should I check on a site visit to a plot?",
        answer:
          "Road access, flooding, who occupies or farms it, and what is being built around it. Visit more than once and talk to neighbours.",
        questionBn: "প্লট দেখতে গেলে কী দেখব?",
        answerBn:
          "রাস্তা আছে কি না, পানি ওঠে কি না, কে দখলে বা চাষ করছেন, আর চারপাশে কী তৈরি হচ্ছে। একাধিকবার যান, আর প্রতিবেশীদের সঙ্গে কথা বলুন।",
      },
      {
        question: "How do I sell my plot on HomeNet?",
        answer:
          "Post it free from the listing form, choose Land as the type, and say the area, the size and the road access. Buyers will ask for the papers, so keep copies ready.",
        questionBn: "হোমনেটে আমার প্লট কীভাবে বিক্রি করব?",
        answerBn:
          "লিস্টিং ফর্ম থেকে বিনা খরচে দিন, ধরন হিসেবে জমি বেছে নিন, আর এলাকা, মাপ ও রাস্তার কথা লিখুন। ক্রেতারা কাগজ দেখতে চাইবেন, তাই কপি হাতে রাখুন।",
      },
    ],
  },
  {
    id: "guide-billboard-space-rent-dhaka",
    slug: "billboard-advertising-space-rent-dhaka",
    category: "Renting",
    title: "Renting Billboard and Outdoor Advertising Space in Dhaka",
    seoTitle: "Billboard and Outdoor Ad Space Rent in Dhaka",
    seoDescription:
      "Renting a rooftop, wall or roadside spot for a billboard in Dhaka? Why city corporation permission comes first and what owners and advertisers must agree.",
    titleBn: "ঢাকায় বিলবোর্ড ও আউটডোর বিজ্ঞাপনের জায়গা ভাড়া",
    excerpt:
      "A billboard needs a spot, an owner who agrees and permission from the city corporation. The first two are easy to find. Get the third before anyone builds anything.",
    excerptBn:
      "বিলবোর্ডের জন্য লাগে জায়গা, রাজি মালিক আর সিটি কর্পোরেশনের অনুমতি। প্রথম দুটি পাওয়া সহজ। কিছু বানানোর আগে তৃতীয়টি নিন।",
    readTime: "4 min read",
    imageUrl: null,
    publishedAt: "2026-12-27T10:00:00.000Z",
    updatedAt: "2026-12-27T00:00:00.000Z",
    href: "/guides/billboard-advertising-space-rent-dhaka",
    sourceType: "internal",
    sourceName: "HomeNet Team",
    sourceUrl: null,
    tags: ["Billboard", "Outdoor Advertising", "Commercial", "Dhaka", "Renting"],
    tagsBn: ["বিলবোর্ড", "আউটডোর বিজ্ঞাপন", "বাণিজ্যিক", "ঢাকা", "ভাড়া"],
    contentMarkdown: `
# Renting billboard and outdoor advertising space in Dhaka

Building owners get asked to rent a rooftop, a wall or a corner of land to an advertising
firm, and advertisers go looking for a spot on a busy road. Both sides tend to talk rent
first. Permission should come first, because a billboard put up without it can be taken
down, and the money spent on the structure goes with it.

> **This is a general guide, not legal advice.** We do not state permit fees, size limits
> or placement rules here, because they are set and changed by each city corporation. Get
> the current rules from the city corporation itself.

## Permission comes first

The High Court has required anyone putting up a billboard in Dhaka to get prior permission
from the city corporation. In Dhaka that is Dhaka North City Corporation or Dhaka South City Corporation,
depending on which side of the city the spot is in; outside Dhaka it is the
local city corporation or municipality. City corporations have removed large numbers of
unauthorised billboards, so ask before you build:

- whether a billboard is allowed at that spot at all, and of what size and type;
- what the permit costs and how long it runs;
- whether a rooftop structure needs anything more, such as an engineer's report.

## If you own the spot

- **Check the building can carry it.** A rooftop frame adds weight and catches wind. Get a
  structural engineer to look before you agree.
- **Check you can decide alone.** On a shared roof or wall, the flat owners' association
  may need to agree.
- **Agree who holds the permit**, who pays for it, who maintains the structure and who takes
  it down when the deal ends.

## If you are the advertiser

Ask the owner for proof of ownership and the permit, or agree in writing that no payment
is due until the permit is issued. Write down the term, the rent, access for installation
and repairs, and what happens if the city corporation orders removal.

## Listing a spot

Billboard listings are few so far. If you own a rooftop, wall or roadside plot suitable for
outdoor advertising, [list your space](/property/create) as a commercial property and say
where it faces. Looking for other commercial space? Browse [shops and offices to rent](/rent?type=commercial)
or read the [shop and office rent guide](/guides/shop-office-space-rent-dhaka).
`,
    contentMarkdownBn: `
# ঢাকায় বিলবোর্ড ও আউটডোর বিজ্ঞাপনের জায়গা ভাড়া

ভবন মালিকদের কাছে বিজ্ঞাপন সংস্থা ছাদ, দেয়াল বা জমির কোনা ভাড়া চায়, আর বিজ্ঞাপনদাতারা ব্যস্ত রাস্তার পাশে জায়গা খোঁজেন। দুই পক্ষই আগে ভাড়া নিয়ে কথা বলেন। আগে আসা উচিত অনুমতি, কারণ অনুমতি ছাড়া লাগানো বিলবোর্ড সরিয়ে ফেলা হতে পারে, আর কাঠামোর পেছনে খরচ করা টাকাও তার সঙ্গে যায়।

> **এটি সাধারণ গাইড, আইনি পরামর্শ নয়।** অনুমতির ফি, মাপের সীমা বা কোথায় বসানো যাবে, তা আমরা এখানে বলছি না, কারণ প্রতিটি সিটি কর্পোরেশন এগুলো ঠিক করে ও বদলায়। হালনাগাদ নিয়ম সিটি কর্পোরেশন থেকেই জেনে নিন।

## আগে অনুমতি

হাইকোর্ট বলেছে, ঢাকায় বিলবোর্ড লাগাতে হলে আগে সিটি কর্পোরেশনের অনুমতি নিতে হবে। ঢাকায় জায়গাটি শহরের কোন অংশে, তার ওপর নির্ভর করে সেটা ঢাকা উত্তর সিটি কর্পোরেশন বা ঢাকা দক্ষিণ সিটি কর্পোরেশন; ঢাকার বাইরে স্থানীয় সিটি কর্পোরেশন বা পৌরসভা। সিটি কর্পোরেশন বহু অননুমোদিত বিলবোর্ড সরিয়েছে, তাই বানানোর আগে জিজ্ঞেস করুন:

- ওই জায়গায় আদৌ বিলবোর্ড বসানো যাবে কি না, কোন মাপের আর কোন ধরনের;
- অনুমতির খরচ কত, আর কত দিনের জন্য;
- ছাদের কাঠামোর জন্য প্রকৌশলীর প্রতিবেদনের মতো আর কিছু লাগবে কি না।

## জায়গা যদি আপনার হয়

- **ভবন ভার নিতে পারবে কি না, দেখুন।** ছাদের ফ্রেম ওজন বাড়ায় আর বাতাসের ধাক্কা নেয়। রাজি হওয়ার আগে স্ট্রাকচারাল প্রকৌশলীকে দেখান।
- **একা সিদ্ধান্ত নিতে পারেন কি না, দেখুন।** ছাদ বা দেয়াল যৌথ হলে ফ্ল্যাট মালিক সমিতির সম্মতি লাগতে পারে।
- **ঠিক করুন অনুমতি কার নামে**, খরচ কে দেবেন, কাঠামো কে দেখভাল করবেন, আর চুক্তি শেষে কে খুলে নেবেন।

## আপনি যদি বিজ্ঞাপনদাতা হন

মালিকের কাছে মালিকানার কাগজ আর অনুমতিপত্র দেখতে চান, অথবা লিখে নিন যে অনুমতি না পাওয়া পর্যন্ত কোনো টাকা দিতে হবে না। মেয়াদ, ভাড়া, বসানো আর মেরামতের জন্য যাতায়াত, আর সিটি কর্পোরেশন সরাতে বললে কী হবে, লিখে রাখুন।

## জায়গা লিস্ট করা

বিলবোর্ডের লিস্টিং এখনো কম। আপনার ছাদ, দেয়াল বা রাস্তার পাশের জমি আউটডোর বিজ্ঞাপনের উপযোগী হলে বাণিজ্যিক প্রপার্টি হিসেবে [আপনার প্রপার্টি বা স্পেস লিস্ট করুন](/property/create), আর জায়গাটি কোন দিকে মুখ করা, লিখে দিন। অন্য বাণিজ্যিক জায়গা খুঁজছেন? দেখুন [ভাড়ার দোকান ও অফিস](/rent?type=commercial), বা পড়ুন [দোকান ও অফিস ভাড়ার গাইড](/guides/shop-office-space-rent-dhaka)।
`,
    faq: [
      {
        question: "Do I need permission to put a billboard on my own roof in Dhaka?",
        answer:
          "Yes. The High Court has required prior permission from the city corporation for billboards in Dhaka, and that applies on private buildings too. Ask Dhaka North or Dhaka South City Corporation, whichever covers your area.",
        questionBn: "ঢাকায় নিজের ছাদে বিলবোর্ড লাগাতে কি অনুমতি লাগে?",
        answerBn:
          "হ্যাঁ। হাইকোর্ট ঢাকায় বিলবোর্ডের জন্য আগে সিটি কর্পোরেশনের অনুমতি নেওয়া বাধ্যতামূলক করেছে, ব্যক্তিগত ভবনেও। আপনার এলাকা যে সিটি কর্পোরেশনের, ঢাকা উত্তর বা দক্ষিণ, সেখানে জিজ্ঞেস করুন।",
      },
      {
        question: "How much does a billboard permit cost?",
        answer:
          "We do not quote it, because the city corporation sets it and changes it. Ask the city corporation for the current fee and term before you sign anything with an advertiser.",
        questionBn: "বিলবোর্ডের অনুমতিতে কত খরচ?",
        answerBn:
          "আমরা অঙ্ক বলছি না, কারণ সিটি কর্পোরেশন এটা ঠিক করে ও বদলায়। বিজ্ঞাপনদাতার সঙ্গে কিছু সই করার আগে সিটি কর্পোরেশনে হালনাগাদ ফি আর মেয়াদ জেনে নিন।",
      },
      {
        question: "Who should hold the permit, the owner or the advertiser?",
        answer:
          "Either can, but agree it in writing, along with who pays, who maintains the structure and who removes it at the end.",
        questionBn: "অনুমতি কার নামে থাকবে, মালিক না বিজ্ঞাপনদাতা?",
        answerBn:
          "যে-কারও নামে হতে পারে, তবে লিখে রাখুন, সঙ্গে খরচ কে দেবেন, কাঠামো কে দেখভাল করবেন আর শেষে কে খুলবেন।",
      },
      {
        question: "Can I list billboard space on HomeNet?",
        answer:
          "Yes. Post it free as a commercial property, say where the spot is and which road it faces, and add a photo taken from the road.",
        questionBn: "হোমনেটে কি বিলবোর্ডের জায়গা লিস্ট করা যায়?",
        answerBn:
          "যায়। বাণিজ্যিক প্রপার্টি হিসেবে বিনা খরচে দিন, জায়গাটি কোথায় আর কোন রাস্তার দিকে মুখ করা, লিখুন, আর রাস্তা থেকে তোলা একটি ছবি দিন।",
      },
    ],
  },
];

/**
 * Every guide on the site. The first two lead the homepage section, then the
 * guides on laws, rent and tax (see ./lawGuides), then the rest.
 */
export const CURATED_PROPERTY_GUIDES: PropertyGuide[] = [
  ...EARLIER_PROPERTY_GUIDES.slice(0, 3),
  ...LAW_GUIDE_SUMMARIES,
  ...EARLIER_PROPERTY_GUIDES.slice(3),
];
