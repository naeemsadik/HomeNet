import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- Some landlords refuse rent so they can later say it was never paid.
- The 1991 Act gives the tenant an answer: send it by postal money order, then deposit it with the Rent Controller if it comes back.
- You have 15 days from the return of the money order to make the deposit.

## Step by step

1. **Offer the rent on time.** Send a message saying you are ready to pay and ask how the landlord wants it.
2. **Send it by postal money order** if the landlord refuses. Keep the post office receipt.
3. **Watch for its return.** If the landlord refuses the money order, note the date it came back.
4. **Deposit the rent with the Rent Controller within 15 days** of that date (section 19).
5. **Do the same each month** while the refusal continues.

## What the application should say

Give the address of the home, the period the rent is for, the names and addresses you know, and why you are depositing instead of paying directly. The Controller then sends the money to the landlord by money order within 15 days, after taking off the postal charge.

## If you do not know who the owner is

You can also deposit the rent when there is real doubt about who should receive it, or when the landlord has moved and you do not know the address. Here you skip the money order and deposit within 15 days of the rent falling due.

## Good to know

- A landlord who takes the deposited rent does not lose the right to argue the case. Taking it is not an admission, and it does not cancel an earlier notice (section 20).
- Money that nobody claims for 3 years goes to the government.
- Never miss a month. The protection against eviction depends on paying on time.`,
  contentMarkdownBn: `## এক নজরে

- কোনো কোনো বাড়িওয়ালা ইচ্ছা করে ভাড়া নেন না, যাতে পরে বলতে পারেন ভাড়া দেওয়া হয়নি।
- ১৯৯১ সালের আইনে এর সমাধান আছে: ডাকঘরের মানি অর্ডারে ভাড়া পাঠান, ফেরত এলে ভাড়া নিয়ন্ত্রকের কাছে জমা দিন।
- মানি অর্ডার ফেরত আসার ১৫ দিনের মধ্যে জমা দিতে হবে।

## ধাপে ধাপে

১. **সময়মতো ভাড়া দিতে চান।** মেসেজে জানান যে ভাড়া দিতে প্রস্তুত, কীভাবে নেবেন জিজ্ঞেস করুন।

২. **না নিলে মানি অর্ডারে পাঠান।** ডাকঘরের রসিদ রেখে দিন।

৩. **ফেরত আসার তারিখ লিখে রাখুন।**

৪. **সেই তারিখ থেকে ১৫ দিনের মধ্যে ভাড়া নিয়ন্ত্রকের কাছে জমা দিন** (ধারা ১৯)।

৫. **যত দিন না নেন, প্রতি মাসে একই কাজ করুন।**

## আবেদনে কী লিখবেন

বাসার ঠিকানা, কোন সময়ের ভাড়া, আপনার জানা নাম-ঠিকানা আর সরাসরি না দিয়ে কেন জমা দিচ্ছেন। এরপর নিয়ন্ত্রক ১৫ দিনের মধ্যে ডাক খরচ কেটে মানি অর্ডারে টাকাটা বাড়িওয়ালাকে পাঠিয়ে দেন।

## মালিক কে, তা নিশ্চিত না হলে

ভাড়া কে পাবেন তা নিয়ে সত্যিকারের সন্দেহ থাকলে, বা বাড়িওয়ালা চলে গেছেন আর ঠিকানা জানা নেই, তখনও ভাড়া জমা দেওয়া যায়। এ ক্ষেত্রে মানি অর্ডার লাগে না, ভাড়া দেওয়ার তারিখের ১৫ দিনের মধ্যে জমা দিতে হয়।

## আরও কিছু কথা

- জমা দেওয়া ভাড়া তুলে নিলে বাড়িওয়ালার দাবি নষ্ট হয় না, আগের নোটিশও বাতিল হয় না (ধারা ২০)।
- ৩ বছর কেউ দাবি না করলে টাকা সরকারের কোষাগারে চলে যায়।
- কোনো মাস বাদ দেবেন না। উচ্ছেদ থেকে সুরক্ষা নির্ভর করে সময়মতো ভাড়া দেওয়ার ওপর।`,
  faq: [
    {
      question: "What if my landlord will not take the rent?",
      answer: "Send it by postal money order. If it is refused, deposit it with the Rent Controller within 15 days of its return.",
      questionBn: "বাড়িওয়ালা ভাড়া না নিলে কী করব?",
      answerBn: "ডাকঘরের মানি অর্ডারে পাঠান। ফেরত এলে ১৫ দিনের মধ্যে ভাড়া নিয়ন্ত্রকের কাছে জমা দিন।",
    },
    {
      question: "Who should I pay if the owner has died?",
      answer: "If it is not clear who the landlord is, the Act lets you deposit the rent with the Controller and explain why.",
      questionBn: "মালিক মারা গেলে ভাড়া কাকে দেব?",
      answerBn: "কে বাড়িওয়ালা তা পরিষ্কার না হলে কারণ জানিয়ে ভাড়া নিয়ন্ত্রকের কাছে জমা দেওয়া যায়।",
    },
  ],
  sources: [SOURCES.rent],
  confirmWith: OFFICES.rentctl,
  related: ["can-landlord-evict-tenant-bangladesh", "house-rent-receipt-rules-bangladesh"],
};

export default body;
