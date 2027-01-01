import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- A developer must be registered, and the project must be approved, before it is advertised or sold.
- Payments go through a bank. The developer cannot charge more than the contract says.
- After full payment, the developer has 3 months to hand over, execute the deed and complete registration.
- Construction defects must be repaired free for at least 2 years.

## Before you book

Ask to see these. The Real Estate Development and Management Act 2010 says the prospectus must carry them:

- The developer's registration number. Registration lasts 5 years, so check the date.
- The approved plan number, with the memo number and date
- Papers showing who owns the land

You can check registration with the authority for the area. In Dhaka this is RAJUK. Our guide on [checking a RAJUK-approved flat](/guides/rajuk-approved-flat-how-to-verify) shows how.

## What the contract should cover

The developer must give you copies of the approved plan and a list of the fittings and materials to be used (section 18). Building work must follow the national building code. Make sure the handover date and the compensation for delay are written down.

## After you have paid in full

| Your right | Time or limit | Section |
| --- | --- | --- |
| Handover, deed and registration | Within 3 months | 9 |
| Settling a difference in flat size | Within 3 months, at the purchase rate | 9 |
| Water, power and other utilities | Connected before handover | 11 |
| Free repair of construction defects | At least 2 years | 11 |
| Building maintenance by the developer | At least 1 year | 11 |

## The developer cannot mortgage your flat quietly

A flat already allotted to you can be mortgaged only with your consent. Any mortgage must be cleared before the deed (section 16).

## Penalties for developers

The Act sets prison terms of up to 3 years or fines of up to Tk 20 lakh for serious breaches. These include selling your promised flat to someone else, using poor materials and moving away from the approved plan.`,
  contentMarkdownBn: `## এক নজরে

- বিজ্ঞাপন বা বিক্রির আগেই ডেভেলপারের নিবন্ধন আর প্রকল্পের অনুমোদন থাকতে হবে।
- টাকা দিতে হয় ব্যাংকের মাধ্যমে। চুক্তির বাইরে বাড়তি টাকা নেওয়া যায় না।
- পুরো দাম শোধের ৩ মাসের মধ্যে ফ্ল্যাট বুঝিয়ে দেওয়া, দলিল ও রেজিস্ট্রি শেষ করতে হয়।
- নির্মাণত্রুটি অন্তত ২ বছর বিনা খরচে সারিয়ে দিতে হয়।

## বুকিং দেওয়ার আগে

রিয়েল এস্টেট উন্নয়ন ও ব্যবস্থাপনা আইন ২০১০ অনুযায়ী প্রসপেক্টাসেই এসব থাকার কথা। দেখতে চান:

- ডেভেলপারের নিবন্ধন নম্বর। মেয়াদ ৫ বছর, তাই তারিখও দেখুন।
- অনুমোদিত নকশার নম্বর, স্মারক নম্বর ও তারিখ
- জমির মালিকানার কাগজ

নিবন্ধন যাচাই করা যায় এলাকার কর্তৃপক্ষের কাছে, ঢাকায় রাজউকে। কীভাবে, দেখুন [রাজউক অনুমোদিত ফ্ল্যাট যাচাই](/guides/rajuk-approved-flat-how-to-verify)।

## চুক্তিতে যা থাকা চাই

অনুমোদিত নকশার কপি এবং কী কী ফিটিংস ও উপকরণ দেওয়া হবে, তার তালিকা ক্রেতাকে দিতে হয় (ধারা ১৮)। কাজ হতে হবে জাতীয় বিল্ডিং কোড মেনে। কবে বুঝিয়ে দেবেন আর দেরি হলে ক্ষতিপূরণ কত, দুটোই লিখিয়ে নিন।

## পুরো দাম শোধের পর

| আপনার অধিকার | সময় বা সীমা | ধারা |
| --- | --- | --- |
| হস্তান্তর, দলিল ও রেজিস্ট্রি | ৩ মাসের মধ্যে | ৯ |
| ফ্ল্যাটের মাপ কম-বেশি হলে হিসাব | ৩ মাসের মধ্যে, কেনা দরে | ৯ |
| পানি, বিদ্যুৎসহ সংযোগ | হস্তান্তরের আগেই | ১১ |
| নির্মাণত্রুটির বিনা খরচে মেরামত | অন্তত ২ বছর | ১১ |
| ডেভেলপারের রক্ষণাবেক্ষণ | অন্তত ১ বছর | ১১ |

## আপনাকে না জানিয়ে ফ্ল্যাট বন্ধক রাখা যায় না

বরাদ্দ দেওয়া ফ্ল্যাট বন্ধক রাখতে ক্রেতার সম্মতি লাগে, আর দলিলের আগে বন্ধক ছাড়াতে হয় (ধারা ১৬)।

## ডেভেলপারের শাস্তি

গুরুতর অপরাধে ৩ বছর পর্যন্ত জেল বা ২০ লাখ টাকা পর্যন্ত জরিমানার বিধান আছে। যেমন আপনার জন্য রাখা ফ্ল্যাট অন্য কাউকে বিক্রি করা, নিম্নমানের উপকরণ ব্যবহার বা অনুমোদিত নকশা থেকে সরে যাওয়া।`,
  faq: [
    {
      question: "How soon must a developer register my flat after full payment?",
      answer: "Within 3 months, under section 9 of the 2010 Act.",
      questionBn: "পুরো টাকা দেওয়ার কত দিনের মধ্যে ফ্ল্যাট রেজিস্ট্রি করে দিতে হয়?",
      answerBn: "২০১০ সালের আইনের ধারা ৯ অনুযায়ী ৩ মাসের মধ্যে।",
    },
    {
      question: "Who pays for cracks and leaks after handover?",
      answer: "The developer must repair construction defects free for at least 2 years after handover (section 11).",
      questionBn: "ফ্ল্যাট বুঝে নেওয়ার পর ফাটল বা লিক হলে খরচ কার?",
      answerBn: "হস্তান্তরের পর অন্তত ২ বছর নির্মাণত্রুটি ডেভেলপারকে বিনা খরচে সারাতে হয় (ধারা ১১)।",
    },
    {
      question: "Can a developer sell flats before the plan is approved?",
      answer: "No. The Act bars advertising or selling before the project is approved, and breaking this rule is an offence.",
      questionBn: "নকশা অনুমোদনের আগে কি ফ্ল্যাট বিক্রি করা যায়?",
      answerBn: "না। প্রকল্প অনুমোদনের আগে বিজ্ঞাপন দেওয়া বা বিক্রি করা আইনে নিষেধ, এটি শাস্তিযোগ্য।",
    },
  ],
  sources: [SOURCES.rea],
  confirmWith: OFFICES.rajuk,
  related: ["developer-late-handover-refund-bangladesh", "unapproved-housing-project-plot-check"],
};

export default body;
