import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- A family that owns 60 standard bigha of farmland cannot acquire more. Farmland bought above the limit goes to the government without compensation.
- Buying land in someone else's name to hide the real owner (benami) is not allowed.
- A sharecropping deal must be in writing.
- Nobody can be evicted from their homestead without a court order, except when the government acquires the land.

## Sharecropping: who gets what

| Share of the crop | Goes to |
| --- | --- |
| One third | The landowner, for the land |
| One third | The sharecropper, for the labour |
| One third | Whoever paid for seed, fertiliser and water, in proportion |

One sharecropper can hold up to 15 standard bigha under barga.

## If the owner wants to sell

The owner must first offer the land to the sharecropper in writing. The sharecropper has 15 days to answer. This does not apply when the land is sold to a co-owner or a family member.

## Disputes

Either side can apply to the authority named under the Act within 3 months. A decision should come within 3 months, and an appeal is possible within 30 days. Breaking the rules can bring a fine of up to Tk 1 lakh, up to 1 month in prison, or both.

## Khas land for homes

A landless family that receives khas land for a home can get up to 5 decimals. It can pass to heirs, but it cannot be sold. If someone offers to sell you such land, walk away.

## What buyers should check

Ask whether anyone farms the land as a sharecropper. If so, ask for proof that the land was offered to them first. Land over the family ceiling can also bring trouble later, so ask about the seller's total holding.`,
  contentMarkdownBn: `## এক নজরে

- যে পরিবারের ৬০ প্রমিত বিঘা কৃষিজমি আছে, তারা আর কৃষিজমি নিতে পারে না। সীমার বেশি কিনলে বাড়তি জমি ক্ষতিপূরণ ছাড়াই সরকারের হয়ে যায়।
- আসল মালিক লুকাতে অন্যের নামে জমি কেনা, মানে বেনামি কেনা, নিষেধ।
- বর্গা চুক্তি লিখিত হতে হবে।
- আদালতের আদেশ ছাড়া কাউকে বসতভিটা থেকে উচ্ছেদ করা যায় না, তবে সরকারি অধিগ্রহণ আলাদা।

## বর্গার ফসল কে কত পান

| ফসলের ভাগ | কার |
| --- | --- |
| তিন ভাগের এক ভাগ | জমির জন্য মালিকের |
| তিন ভাগের এক ভাগ | শ্রমের জন্য বর্গাদারের |
| তিন ভাগের এক ভাগ | বীজ, সার ও সেচের খরচ যে যতটুকু দিয়েছেন, সেই অনুপাতে |

একজন বর্গাদার সর্বোচ্চ ১৫ প্রমিত বিঘা জমি বর্গা নিতে পারেন।

## মালিক জমি বেচতে চাইলে

আগে লিখিতভাবে বর্গাদারকে কেনার প্রস্তাব দিতে হবে। বর্গাদার জবাব দেওয়ার জন্য ১৫ দিন পান। শরিক বা পরিবারের সদস্যের কাছে বেচলে এই নিয়ম খাটে না।

## বিরোধ হলে

যেকোনো পক্ষ ৩ মাসের মধ্যে আইনে ঠিক করা কর্তৃপক্ষের কাছে আবেদন করতে পারে। ৩ মাসের মধ্যে সিদ্ধান্তের কথা, আর আপিল করা যায় ৩০ দিনের মধ্যে। নিয়ম ভাঙলে ১ লাখ টাকা পর্যন্ত জরিমানা, ১ মাস পর্যন্ত জেল বা দুটোই।

## বসতভিটার খাসজমি

ভূমিহীন পরিবার বাড়ির জন্য সর্বোচ্চ ৫ শতাংশ খাসজমি পেতে পারে। তা ওয়ারিশরা পাবেন, কিন্তু বিক্রি করা যাবে না। কেউ এমন জমি বেচতে চাইলে কিনবেন না।

## ক্রেতা যা দেখবেন

জমিতে কোনো বর্গাদার আছেন কি না জিজ্ঞেস করুন। থাকলে তাঁকে আগে প্রস্তাব দেওয়া হয়েছে, তার প্রমাণ চান। সীমার বেশি জমি পরে ঝামেলা আনতে পারে, তাই বিক্রেতার মোট জমির খোঁজও নিন।`,
  faq: [
    {
      question: "What is the maximum farmland a family can own?",
      answer: "The Land Reform Act 2023 sets the ceiling at 60 standard bigha. The Act allows exceptions, for example for tea gardens, cooperatives and some export industries. Inherited land above the limit is treated differently from land you buy.",
      questionBn: "একটি পরিবার সর্বোচ্চ কত কৃষিজমি রাখতে পারে?",
      answerBn: "ভূমি সংস্কার আইন ২০২৩ অনুযায়ী ৬০ প্রমিত বিঘা। চা-বাগান, সমবায় ও কিছু রপ্তানি শিল্পের মতো ক্ষেত্রে ছাড় আছে। সীমার বেশি ওয়ারিশি জমির নিয়ম কেনা জমির চেয়ে আলাদা।",
    },
    {
      question: "Does a sharecropper have the first right to buy?",
      answer: "Yes. The owner must offer the land in writing first, and the sharecropper has 15 days to reply. Sales to co-owners or family are exempt.",
      questionBn: "বর্গাদারের কি আগে কেনার অধিকার আছে?",
      answerBn: "আছে। মালিককে আগে লিখিত প্রস্তাব দিতে হবে, বর্গাদার ১৫ দিনের মধ্যে জবাব দেবেন। শরিক বা পরিবারের কাছে বিক্রিতে এই নিয়ম নেই।",
    },
  ],
  sources: [SOURCES.landreform],
  confirmWith: OFFICES.acland,
  related: ["agricultural-land-protection-act-2026", "land-development-tax-rules-bangladesh"],
};

export default body;
