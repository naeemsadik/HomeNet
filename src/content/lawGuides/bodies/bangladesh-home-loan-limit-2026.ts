import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- In January 2026 Bangladesh Bank raised the most a bank can lend one person for a home to Tk 4 crore.
- Not every bank can lend that much. It depends on how many of the bank's home loans are in default.
- You still need at least 30% of the price from your own money.

This guide is based on reports in The Financial Express. The circular itself is with Bangladesh Bank.

## How much each bank can lend

| Defaulted share of the bank's home loans | Most it can lend one borrower |
| --- | --- |
| 5% or less | Tk 4 crore |
| Above 5%, up to 10% | Tk 3 crore |
| Above 10% | Tk 2 crore |

So two banks can give you different answers on the same day. Ask the bank which limit applies to it.

## The 30% you must bring

The debt to equity ratio stays at 70 to 30. For a flat priced at Tk 1 crore, the bank can finance up to Tk 70 lakh. You find Tk 30 lakh, plus registration costs, taxes and moving costs. See the [Dhaka flat registration cost breakdown](/guides/dhaka-flat-registration-costs-breakdown).

## What banks look at

Banks were told to check that borrowers have enough net income to pay the monthly instalment. Get these ready:

- Salary certificate or business papers, and bank statements
- Tax return proof
- The flat or land papers, with the approved plan
- Details of your other loans

## If you already have a loan in trouble

In February 2026 Bangladesh Bank also relaxed the rules for rescheduling home loans. The Financial Express reports that a fixed six year limit was removed, and extensions are now linked to the remaining term. Speak to your bank early, before you miss more instalments.`,
  contentMarkdownBn: `## এক নজরে

- একজন গ্রাহককে ব্যাংক সর্বোচ্চ কত গৃহঋণ দিতে পারবে, জানুয়ারি ২০২৬-এ বাংলাদেশ ব্যাংক তা বাড়িয়ে ৪ কোটি টাকা করেছে।
- সব ব্যাংক এত দিতে পারবে না। ব্যাংকের গৃহঋণের কত অংশ খেলাপি, তার ওপর নির্ভর করে।
- দামের অন্তত ৩০ শতাংশ নিজের থাকতে হবে।

লেখাটি দ্য ফাইন্যান্সিয়াল এক্সপ্রেসের প্রতিবেদন থেকে তৈরি। মূল সার্কুলার বাংলাদেশ ব্যাংকের।

## কোন ব্যাংক কত দিতে পারে

| ব্যাংকের গৃহঋণে খেলাপির হার | একজনকে সর্বোচ্চ ঋণ |
| --- | --- |
| ৫ শতাংশ বা কম | ৪ কোটি টাকা |
| ৫ শতাংশের বেশি, ১০ শতাংশ পর্যন্ত | ৩ কোটি টাকা |
| ১০ শতাংশের বেশি | ২ কোটি টাকা |

তাই একই দিনে দুই ব্যাংক দুই রকম উত্তর দিতে পারে। কোন সীমা তাদের জন্য খাটে, ব্যাংকেই জিজ্ঞেস করুন।

## নিজের ৩০ শতাংশ

ঋণ ও নিজের টাকার অনুপাত আগের মতোই ৭০:৩০। ফ্ল্যাটের দাম ১ কোটি টাকা হলে ব্যাংক দিতে পারে ৭০ লাখ পর্যন্ত। বাকি ৩০ লাখ আপনার, সঙ্গে রেজিস্ট্রির খরচ, কর আর বাসা বদলের খরচ। দেখুন [ঢাকায় ফ্ল্যাট রেজিস্ট্রির খরচ](/guides/dhaka-flat-registration-costs-breakdown)।

## ব্যাংক কী দেখে

মাসিক কিস্তি দেওয়ার মতো নিট আয় আছে কি না, ব্যাংকগুলোকে তা ভালোভাবে যাচাই করতে বলা হয়েছে। এগুলো গুছিয়ে রাখুন:

- বেতনের সনদ বা ব্যবসার কাগজ, ব্যাংক স্টেটমেন্ট
- আয়কর রিটার্নের প্রমাণ
- ফ্ল্যাট বা জমির কাগজ, অনুমোদিত নকশাসহ
- অন্য ঋণ থাকলে তার হিসাব

## আগের ঋণ নিয়ে সমস্যায় থাকলে

ফেব্রুয়ারি ২০২৬-এ গৃহঋণ পুনঃতফসিলের নিয়মও শিথিল হয়েছে। দ্য ফাইন্যান্সিয়াল এক্সপ্রেস জানিয়েছে, ছয় বছরের বাঁধা সীমা উঠে গেছে, এখন মেয়াদ বাড়ানো যায় বাকি সময়ের সঙ্গে মিলিয়ে। আরও কিস্তি বাকি পড়ার আগেই ব্যাংকের সঙ্গে কথা বলুন।`,
  faq: [
    {
      question: "What is the maximum home loan in Bangladesh in 2026?",
      answer: "Tk 4 crore, but only from banks where 5% or less of home loans are in default. Other banks are limited to Tk 3 crore or Tk 2 crore.",
      questionBn: "২০২৬ সালে সর্বোচ্চ কত টাকা গৃহঋণ পাওয়া যায়?",
      answerBn: "৪ কোটি টাকা, তবে যেসব ব্যাংকের গৃহঋণে খেলাপি ৫ শতাংশ বা কম, কেবল তারাই দিতে পারে। অন্যদের সীমা ৩ কোটি বা ২ কোটি টাকা।",
    },
    {
      question: "How much down payment do I need for a flat?",
      answer: "At least 30% of the price, because banks can finance up to 70%.",
      questionBn: "ফ্ল্যাট কিনতে নিজের কত টাকা লাগবে?",
      answerBn: "দামের অন্তত ৩০ শতাংশ, কারণ ব্যাংক সর্বোচ্চ ৭০ শতাংশ দিতে পারে।",
    },
  ],
  sources: [SOURCES.feloan, SOURCES.feresch],
  confirmWith: OFFICES.bb,
  related: ["buying-vs-renting-apartment-dhaka", "developer-flat-buyer-rights-real-estate-act-2010"],
};

export default body;
