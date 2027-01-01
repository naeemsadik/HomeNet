import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- The 1991 Act does not set one yearly percentage for rent increases.
- It lets the Rent Controller fix a "standard rent". For a year, that is 15% of the market value of the premises.
- Either side can ask for the standard rent to be fixed again every two years.
- In Dhaka North, the city corporation's January 2026 guideline also says rent should not rise within two years.

## How standard rent works

The landlord or the tenant applies to the Controller. The Controller works out the market value and fixes the rent so that the yearly total equals 15% of it (section 15). The new rent counts from the month after the application (section 16).

**Example.** If a flat is valued at Tk 80 lakh, 15% is Tk 12 lakh a year, or Tk 1 lakh a month. Many flats rent for less than this figure, so applying does not always bring the rent down. Compare rents nearby before you apply.

## When the landlord can add to the rent

- **Improvements.** If the landlord adds something or supplies furniture, both sides can agree on extra rent (section 8). Ordinary repairs do not count.
- **Taxes.** If the tenant has agreed to pay a tax that the landlord would otherwise pay, it can be added (section 9).

Once the standard rent has been fixed, anything above it cannot be recovered, even if the contract says so (section 7).

## If your rent is raised suddenly

1. Ask for the increase in writing, with the date it starts and the reason.
2. Check your agreement. A clear clause on increases is the first thing to look at.
3. Keep paying the agreed rent on time and keep the proof.
4. In Dhaka North, mention the two year rule in the city's guideline.
5. If you cannot agree, ask the Rent Controller to fix the standard rent.`,
  contentMarkdownBn: `## এক নজরে

- বছরে কত শতাংশ ভাড়া বাড়ানো যাবে, ১৯৯১ সালের আইনে এমন কোনো একক হার নেই।
- ভাড়া নিয়ন্ত্রক "মানসম্মত ভাড়া" ঠিক করে দিতে পারেন। এক বছরের মানসম্মত ভাড়া হলো বাড়ির বাজারমূল্যের ১৫ শতাংশ।
- দুই বছর পরপর যেকোনো পক্ষ নতুন করে মানসম্মত ভাড়া ঠিক করার আবেদন করতে পারে।
- ঢাকা উত্তর সিটি করপোরেশনের জানুয়ারি ২০২৬-এর নির্দেশিকাতেও বলা আছে, দুই বছরের মধ্যে ভাড়া বাড়ানো যাবে না।

## মানসম্মত ভাড়া কীভাবে ঠিক হয়

বাড়িওয়ালা বা ভাড়াটিয়া নিয়ন্ত্রকের কাছে আবেদন করেন। নিয়ন্ত্রক বাজারমূল্য নির্ধারণ করে এমনভাবে ভাড়া ঠিক করেন, যাতে বছরের মোট ভাড়া হয় সেই মূল্যের ১৫ শতাংশ (ধারা ১৫)। আবেদনের পরের মাস থেকে নতুন ভাড়া ধরা হয় (ধারা ১৬)।

**উদাহরণ।** ফ্ল্যাটের বাজারমূল্য ৮০ লাখ টাকা হলে ১৫ শতাংশ হয় বছরে ১২ লাখ, মানে মাসে ১ লাখ টাকা। অনেক ফ্ল্যাটের ভাড়া এর চেয়ে কম। তাই আবেদন করলেই ভাড়া কমবে, এমন নয়। আগে আশপাশের ভাড়া মিলিয়ে দেখুন।

## কখন বাড়তি টাকা যোগ হতে পারে

- **উন্নয়ন:** বাড়িওয়ালা নতুন কিছু যোগ করলে বা আসবাব দিলে দুই পক্ষ মিলে বাড়তি ভাড়া ঠিক করতে পারে (ধারা ৮)। সাধারণ মেরামত এর মধ্যে পড়ে না।
- **কর:** বাড়িওয়ালার দেওয়ার কথা এমন কোনো কর ভাড়াটিয়া দিতে রাজি হলে তা যোগ হতে পারে (ধারা ৯)।

মানসম্মত ভাড়া একবার ঠিক হলে তার বেশি টাকা আদায় করা যায় না, চুক্তিতে লেখা থাকলেও না (ধারা ৭)।

## হঠাৎ ভাড়া বাড়ালে যা করবেন

১. কত বাড়ছে, কবে থেকে আর কেন, তা লিখিতভাবে চান।

২. চুক্তি দেখুন। ভাড়া বাড়ানোর শর্ত লেখা থাকলে সেটাই প্রথম বিবেচ্য।

৩. আগের ভাড়া সময়মতো দিয়ে যান এবং প্রমাণ রাখুন।

৪. ঢাকা উত্তরে থাকলে নির্দেশিকার দুই বছরের নিয়মের কথা জানান।

৫. সমঝোতা না হলে ভাড়া নিয়ন্ত্রকের কাছে মানসম্মত ভাড়া ঠিক করার আবেদন করুন।`,
  faq: [
    {
      question: "Is there a legal yearly percentage for rent increases?",
      answer: "The 1991 Act gives no yearly percentage. It works through a standard rent, which can be fixed again every two years on application.",
      questionBn: "বছরে কত শতাংশ ভাড়া বাড়ানো যায়, আইনে কি লেখা আছে?",
      answerBn: "১৯৯১ সালের আইনে বছরভিত্তিক কোনো হার নেই। আইনে আছে মানসম্মত ভাড়া, যা আবেদন করলে দুই বছর পরপর নতুন করে ঠিক করা যায়।",
    },
    {
      question: "What is standard rent?",
      answer: "It is the rent fixed by the Rent Controller so that the total for a year equals 15% of the market value of the premises.",
      questionBn: "মানসম্মত ভাড়া কী?",
      answerBn: "ভাড়া নিয়ন্ত্রক যে ভাড়া ঠিক করে দেন, সেটাই মানসম্মত ভাড়া। এক বছরের মোট ভাড়া হয় বাড়ির বাজারমূল্যের ১৫ শতাংশ।",
    },
    {
      question: "Can I refuse a rent increase in Dhaka North?",
      answer: "The city's 2026 guideline says rent stays the same for at least two years and changes only in June or July after discussion. The guideline is new and we found little on how it is enforced, so try to settle the matter in writing first.",
      questionBn: "ঢাকা উত্তরে কি ভাড়া বাড়াতে আপত্তি করা যায়?",
      answerBn: "২০২৬ সালের নির্দেশিকা বলছে, অন্তত দুই বছর একই ভাড়া থাকবে এবং আলোচনা করে কেবল জুন বা জুলাইয়ে বদলানো যাবে। নির্দেশিকাটি নতুন, এর প্রয়োগ নিয়ে তথ্য কম। তাই আগে লিখিতভাবে মীমাংসার চেষ্টা করুন।",
    },
  ],
  sources: [SOURCES.rent, SOURCES.tbsdncc, SOURCES.dsdncc],
  confirmWith: OFFICES.rentctl,
  related: ["dhaka-north-house-rent-guideline-2026", "house-rent-control-act-1991-bangladesh"],
};

export default body;
