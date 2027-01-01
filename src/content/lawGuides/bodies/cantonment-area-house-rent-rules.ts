import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- The Cantonments Rent Restriction Act 1963 covers buildings inside cantonment limits, for homes and for business.
- A Controller of Rents can fix a fair rent if the landlord or tenant applies.
- Advance rent of up to three months is allowed. A premium is not.
- Only the Controller can order eviction, and only for the reasons in the Act.

Property owned by the government, the railway, a port trust or the Cantonment Board is outside this Act. The government can also exempt buildings or areas by gazette.

## Rent and advance

| Subject | Rule | Section |
| --- | --- | --- |
| Fair rent | Fixed by the Controller on application | 7 |
| Raising the fair rent | Only for an addition or improvement, or a new or higher tax | 8 |
| Advance | Not more than three months | 9 |
| Money that should not have been paid | Can be recovered or deducted from rent within 4 months | 11 |

## Repairs and services

A landlord cannot cut off services without good reason. The Controller can order them restored. If the landlord fails to make repairs, the Controller can let the tenant do them and deduct the cost. The limit is three months' rent, unless the repair is essential to make the building fit to live in.

## Reasons for eviction

- Rent not paid within 15 days of the agreed date, or within 60 days if there is no agreed date
- Subletting, or using the building for another purpose, without written consent
- Damage that lowers the value or usefulness of the building
- Nuisance to neighbours
- Leaving the building empty for four months in a row without good reason
- The landlord has permission from the Cantonment Board to rebuild
- The landlord or their family genuinely needs it and has no other suitable place nearby

If the landlord took the building for personal use but nobody moves in within one month, the tenant can ask to have it back.`,
  contentMarkdownBn: `## এক নজরে

- ক্যান্টনমেন্টের সীমানার ভেতরের বাসা ও ব্যবসার ভবনে খাটে ১৯৬৩ সালের Cantonments Rent Restriction Act।
- বাড়িওয়ালা বা ভাড়াটিয়া আবেদন করলে ভাড়া নিয়ন্ত্রক ন্যায্য ভাড়া ঠিক করে দিতে পারেন।
- তিন মাস পর্যন্ত অগ্রিম নেওয়া যায়। প্রিমিয়াম বা সালামি নেওয়া যায় না।
- উচ্ছেদের আদেশ দিতে পারেন কেবল নিয়ন্ত্রক, আর তা কেবল আইনে লেখা কারণে।

সরকার, রেলওয়ে, বন্দর বা ক্যান্টনমেন্ট বোর্ডের সম্পত্তিতে আইনটি খাটে না। সরকার গেজেট করে কোনো ভবন বা এলাকাকেও বাদ দিতে পারে।

## ভাড়া ও অগ্রিম

| বিষয় | নিয়ম | ধারা |
| --- | --- | --- |
| ন্যায্য ভাড়া | আবেদন করলে নিয়ন্ত্রক ঠিক করেন | ৭ |
| ন্যায্য ভাড়া বাড়ানো | কেবল নতুন কিছু যোগ বা উন্নয়ন হলে, কিংবা কর বাড়লে | ৮ |
| অগ্রিম | তিন মাসের বেশি নয় | ৯ |
| বেআইনিভাবে নেওয়া টাকা | ৪ মাসের মধ্যে ফেরত চাওয়া বা ভাড়া থেকে কাটা যায় | ১১ |

## মেরামত ও সেবা

যথেষ্ট কারণ ছাড়া বাড়িওয়ালা সেবা বন্ধ করতে পারেন না। নিয়ন্ত্রক তা চালুর আদেশ দিতে পারেন। বাড়িওয়ালা মেরামত না করলে নিয়ন্ত্রকের অনুমতি নিয়ে ভাড়াটিয়া করাতে ও খরচ কাটতে পারেন। সীমা তিন মাসের ভাড়া, তবে বসবাসের উপযোগী করতে অত্যাবশ্যক হলে বেশিও হতে পারে।

## যেসব কারণে উচ্ছেদ

- ঠিক করা তারিখের ১৫ দিনের মধ্যে ভাড়া না দেওয়া, তারিখ ঠিক না থাকলে ৬০ দিনের মধ্যে না দেওয়া
- লিখিত সম্মতি ছাড়া সাবলেট দেওয়া বা অন্য কাজে ব্যবহার করা
- ভবনের মূল্য বা উপযোগিতা কমে এমন ক্ষতি করা
- প্রতিবেশীদের উপদ্রব
- উপযুক্ত কারণ ছাড়া টানা চার মাস খালি ফেলে রাখা
- পুনর্নির্মাণের জন্য ক্যান্টনমেন্ট বোর্ডের অনুমোদন থাকা
- বাড়িওয়ালা বা তাঁর পরিবারের সত্যিকারের প্রয়োজন, আর কাছাকাছি উপযুক্ত অন্য জায়গা না থাকা

নিজে থাকার কথা বলে বাসা নিয়ে এক মাসের মধ্যে কেউ না উঠলে আগের ভাড়াটিয়া তা ফেরত চাইতে পারেন।`,
  faq: [
    {
      question: "How much advance can a landlord take in a cantonment area?",
      answer: "Section 9 of the 1963 Act allows advance rent of up to three months.",
      questionBn: "ক্যান্টনমেন্ট এলাকায় অগ্রিম কত নেওয়া যায়?",
      answerBn: "১৯৬৩ সালের আইনের ধারা ৯ অনুযায়ী তিন মাস পর্যন্ত।",
    },
    {
      question: "Does the 1963 Act apply to DOHS homes?",
      answer: "It applies to buildings within cantonment limits. Some areas or buildings can be exempt, so ask the Cantonment Board about your address.",
      questionBn: "ডিওএইচএসের বাসায় কি ১৯৬৩ সালের আইন খাটে?",
      answerBn: "ক্যান্টনমেন্টের সীমানার ভেতরের ভবনে খাটে। কিছু এলাকা বা ভবন বাদ থাকতে পারে, তাই আপনার ঠিকানা নিয়ে ক্যান্টনমেন্ট বোর্ডে জেনে নিন।",
    },
  ],
  sources: [SOURCES.cantt],
  confirmWith: OFFICES.cantt,
  related: ["house-rent-control-act-1991-bangladesh", "can-landlord-evict-tenant-bangladesh"],
};

export default body;
