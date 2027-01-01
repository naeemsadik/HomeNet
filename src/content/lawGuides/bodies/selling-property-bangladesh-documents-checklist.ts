import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- Your name must be in the latest khatian. If you inherited the property, the name of the person you inherited from must be there. A sale without this is void (section 53C of the Transfer of Property Act).
- You need proof that land tax is paid up to date.
- Property that is mortgaged cannot be sold without the lender's written consent.
- Tax is collected at the time of registration.

## Papers to collect

1. Your title deed and the earlier deeds (via deeds)
2. The latest khatian and mutation papers
3. The land development tax receipt for the current year
4. NID, TIN and photos
5. For a flat: the approved plan, allotment papers and society clearance, if any
6. If inherited: the succession certificate and any partition deed
7. If there was a loan: the bank's clearance and the registered redemption
8. If someone signs for you: a registered power of attorney

## What the deed must contain

Section 52A of the Registration Act 1908 lists what a sale deed needs before it can be registered. This includes the latest khatian details, the kind of property, the price, a map with the boundaries, a 25 year ownership history, and an affidavit that you have the right to sell.

Start collecting the 25 year history early. It is the part that delays most sellers.

## Agreement first, then sale

If you take advance money, sign a written agreement and register it within 60 days. While that agreement is in force, you cannot sell the property to someone else. See [what a baina-nama is](/guides/baina-nama-agreement-to-sell-bangladesh).

## Things that are now crimes

Under the Land Crime Prevention and Remedy Act 2023, hiding facts about the land, selling more than you own or selling with false papers can bring up to 7 years in prison. Taking the full price and then refusing to hand over possession can bring up to 2 years.

## Tax

The registering officer collects tax from the seller before registering the deed. The rates depend on the area and change with the budget. Read [property registration tax after the Finance Act 2026](/guides/property-registration-tax-finance-act-2026).`,
  contentMarkdownBn: `## এক নজরে

- সর্বশেষ খতিয়ানে আপনার নাম থাকতে হবে। ওয়ারিশসূত্রে পেলে যাঁর কাছ থেকে পেয়েছেন তাঁর নাম থাকতে হবে। না থাকলে বিক্রি বাতিল গণ্য হয় (সম্পত্তি হস্তান্তর আইন, ধারা ৫৩গ)।
- হালনাগাদ খাজনা দেওয়ার প্রমাণ লাগবে।
- বন্ধক থাকলে ঋণদাতার লিখিত সম্মতি ছাড়া বিক্রি করা যায় না।
- রেজিস্ট্রির সময় কর দিতে হয়।

## যেসব কাগজ গোছাবেন

১. আপনার মূল দলিল ও আগের বায়া দলিল

২. সর্বশেষ খতিয়ান ও নামজারির কাগজ

৩. চলতি বছরের ভূমি উন্নয়ন করের রসিদ

৪. এনআইডি, টিআইএন ও ছবি

৫. ফ্ল্যাট হলে অনুমোদিত নকশা, বরাদ্দের কাগজ, সমিতি থাকলে তার ছাড়পত্র

৬. ওয়ারিশসূত্রে পেলে ওয়ারিশ সনদ ও বণ্টননামা

৭. ঋণ থাকলে ব্যাংকের ছাড়পত্র ও রেজিস্ট্রি করা দায়মোচন

৮. আপনার হয়ে কেউ সই করলে রেজিস্ট্রি আমমোক্তারনামা

## দলিলে যা থাকতেই হবে

রেজিস্ট্রেশন আইন ১৯০৮-এর ধারা ৫২ক-তে তালিকা আছে। এর মধ্যে আছে সর্বশেষ খতিয়ানের তথ্য, সম্পত্তির ধরন, দাম, চৌহদ্দিসহ নকশা, ২৫ বছরের মালিকানার ইতিহাস এবং বিক্রির অধিকার আছে বলে হলফনামা।

২৫ বছরের ইতিহাস জোগাড় আগে থেকেই শুরু করুন। বেশির ভাগ বিক্রেতা এখানেই আটকান।

## আগে বায়না, পরে দলিল

অগ্রিম টাকা নিলে লিখিত বায়না করুন এবং ৬০ দিনের মধ্যে রেজিস্ট্রি করুন। বায়না বহাল থাকতে অন্য কারও কাছে বিক্রি করা যায় না। দেখুন [বায়নানামা কী](/guides/baina-nama-agreement-to-sell-bangladesh)।

## এখন যেগুলো অপরাধ

ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন ২০২৩ অনুযায়ী জমির তথ্য গোপন করা, নিজের অংশের বেশি বিক্রি করা বা মিথ্যা কাগজে বিক্রি করলে ৭ বছর পর্যন্ত জেল হতে পারে। পুরো দাম নিয়ে দখল না দিলে ২ বছর পর্যন্ত।

## কর

দলিল রেজিস্ট্রির আগে নিবন্ধন কর্মকর্তা বিক্রেতার কাছ থেকে কর নেন। হার এলাকাভেদে আলাদা, বাজেটের সঙ্গে বদলায়। পড়ুন [অর্থ আইন ২০২৬-এর পর রেজিস্ট্রির কর](/guides/property-registration-tax-finance-act-2026)।`,
  faq: [
    {
      question: "Can I sell land without mutation in my name?",
      answer: "Generally no. Section 53C makes a sale void unless your name is in the latest khatian. For inherited land, the name of the person you inherited from is enough.",
      questionBn: "নিজের নামে নামজারি ছাড়া কি জমি বিক্রি করা যায়?",
      answerBn: "সাধারণত যায় না। সর্বশেষ খতিয়ানে নাম না থাকলে ধারা ৫৩গ অনুযায়ী বিক্রি বাতিল। তবে ওয়ারিশি জমিতে যাঁর কাছ থেকে পেয়েছেন তাঁর নাম থাকলেই চলে।",
    },
    {
      question: "Can I sell a flat that has a bank loan?",
      answer: "Only with the bank's written consent. Ask the bank for the settlement amount and the clearance steps first.",
      questionBn: "ব্যাংকঋণ আছে এমন ফ্ল্যাট কি বিক্রি করা যায়?",
      answerBn: "ব্যাংকের লিখিত সম্মতি থাকলে যায়। আগে ব্যাংকের কাছে বকেয়া আর ছাড়পত্রের ধাপ জেনে নিন।",
    },
    {
      question: "How many years of ownership history does the deed need?",
      answer: "25 years, under section 52A of the Registration Act.",
      questionBn: "দলিলে কত বছরের মালিকানার ইতিহাস লাগে?",
      answerBn: "রেজিস্ট্রেশন আইনের ধারা ৫২ক অনুযায়ী ২৫ বছরের।",
    },
  ],
  sources: [SOURCES.tpa, SOURCES.regact, SOURCES.landcrime, SOURCES.ita, SOURCES.fin26],
  confirmWith: OFFICES.subreg,
  related: ["land-deed-registration-time-limit-bangladesh", "property-registration-tax-finance-act-2026"],
};

export default body;
