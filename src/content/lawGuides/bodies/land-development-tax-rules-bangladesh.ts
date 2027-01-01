import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- Most land in Bangladesh carries a yearly land development tax, often called khajna.
- Families who live by farming pay nothing on farmland of up to 8.25 acres (25 bigha).
- The tax year runs from 1 July to 30 June. Pay by 30 June to avoid a fine.
- The late fee is 6.25% a year. After three unpaid years, the government can start a certificate case.

These rules come from the Land Development Tax Act 2023, in force since 1 July 2024. The three hill districts are outside it.

## Who is exempt

| Situation | Tax |
| --- | --- |
| A farming person or family with up to 25 bigha of farmland | Exempt |
| Sugarcane land, salt land and a farmer's pond within that limit | Exempt, but not for commercial fish farming |
| A farming family with more than 25 bigha | Pays on all of the farmland, not only the extra |
| Homes, shops, offices and industry | Taxed at a rate based on land value and use |

Exempt does not mean you can forget the land. Keep the record in your name so you can prove ownership.

## If one plot has a home and a shop

If non-farm land is used partly for business and partly for living, the whole of it is treated as commercial or industrial. There is a softer rule for a small industry in a home's yard: only the part it uses is taxed that way.

## Family land

If the land is still in one khatian, tax is worked out for the whole khatian. To get a separate bill, the heirs need a registered partition deed and mutation.

## Paying ahead

You can pay up to 3 years in advance. This helps people who live abroad.

## Why it matters when you sell

Under the 2023 land crime law, a sale or gift needs proof that land tax is paid up to date. Buyers and banks ask for it too. An electronic receipt is valid.

Rates are set by government gazette and can change. Check your holding on the government's land tax website.`,
  contentMarkdownBn: `## এক নজরে

- বেশির ভাগ জমিতে বছরে একবার ভূমি উন্নয়ন কর দিতে হয়, যাকে আমরা খাজনা বলি।
- কৃষির ওপর নির্ভরশীল পরিবারের ৮.২৫ একর বা ২৫ বিঘা পর্যন্ত কৃষিজমিতে কর নেই।
- করের বছর ১ জুলাই থেকে ৩০ জুন। ৩০ জুনের মধ্যে দিলে জরিমানা লাগে না।
- দেরি হলে বছরে ৬.২৫ শতাংশ জরিমানা। টানা তিন বছর না দিলে সার্টিফিকেট মামলা হতে পারে।

নিয়মগুলো ভূমি উন্নয়ন কর আইন ২০২৩-এর, চালু ১ জুলাই ২০২৪ থেকে। তিন পার্বত্য জেলা এর বাইরে।

## কার মাফ

| অবস্থা | কর |
| --- | --- |
| কৃষিনির্ভর ব্যক্তি বা পরিবারের ২৫ বিঘা পর্যন্ত কৃষিজমি | মাফ |
| এর মধ্যে আখ ও লবণের জমি, কৃষকের পুকুর | মাফ, তবে বাণিজ্যিক মাছ চাষ নয় |
| কৃষি পরিবারের ২৫ বিঘার বেশি জমি | শুধু বাড়তি অংশে নয়, পুরো কৃষিজমিতে কর |
| বাসা, দোকান, অফিস, শিল্প | জমির মান ও ব্যবহার ধরে নির্ধারিত হার |

মাফ মানে জমির খোঁজ না রাখলেও চলবে, তা নয়। রেকর্ড নিজের নামে রাখুন, যাতে মালিকানা প্রমাণ করতে পারেন।

## এক প্লটে বাসা ও দোকান দুটোই থাকলে

অকৃষি জমির এক অংশে ব্যবসা আর এক অংশে বসবাস হলে পুরো জমিই বাণিজ্যিক বা শিল্প ব্যবহার ধরা হয়। তবে বসতবাড়ির আঙিনায় ক্ষুদ্র শিল্প থাকলে শুধু সেই অংশে ওই হার।

## ওয়ারিশি জমি

জমি এক খতিয়ানে থাকলে কর হিসাব হয় পুরো খতিয়ান ধরে। আলাদা করতে হলে ওয়ারিশদের রেজিস্ট্রি বণ্টননামা ও নামজারি লাগবে।

## অগ্রিম দেওয়া যায়

৩ বছর পর্যন্ত অগ্রিম খাজনা দেওয়া যায়। প্রবাসীদের জন্য এটা সুবিধার।

## বিক্রির সময় কেন লাগে

২০২৩ সালের ভূমি অপরাধ আইনে বিক্রি বা দানের আগে হালনাগাদ খাজনার প্রমাণ লাগে। ক্রেতা ও ব্যাংকও চায়। অনলাইনের রসিদ বৈধ।

হার ঠিক হয় সরকারি গেজেটে, বদলাতেও পারে। সরকারের ভূমি উন্নয়ন কর ওয়েবসাইটে নিজের হোল্ডিং দেখে নিন।`,
  faq: [
    {
      question: "Is land tax free up to 25 bigha?",
      answer: "Yes, for a person or family who depends on farming, on farmland of up to 8.25 acres (25 bigha). Homes and commercial land are not covered.",
      questionBn: "২৫ বিঘা পর্যন্ত জমির খাজনা কি মাফ?",
      answerBn: "কৃষির ওপর নির্ভরশীল ব্যক্তি বা পরিবারের ৮.২৫ একর বা ২৫ বিঘা পর্যন্ত কৃষিজমিতে মাফ। বাসা বা বাণিজ্যিক জমিতে নয়।",
    },
    {
      question: "What is the fine for late land tax?",
      answer: "6.25% a year for up to three years. After that a certificate case can be filed to recover the money.",
      questionBn: "খাজনা দেরিতে দিলে জরিমানা কত?",
      answerBn: "তিন বছর পর্যন্ত বছরে ৬.২৫ শতাংশ। এরপর টাকা আদায়ে সার্টিফিকেট মামলা হতে পারে।",
    },
  ],
  sources: [SOURCES.ldt],
  confirmWith: OFFICES.ldtax,
  related: ["inherited-property-partition-deed-bangladesh", "land-ownership-limit-sharecropping-rules-bangladesh"],
};

export default body;
