import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- Cutting off services a tenant enjoys is punishable under section 24 of the 1991 Act.
- For repairs, water, electricity, drainage or lift problems, a tenant can apply to the Rent Controller.
- In some cases the tenant can do the repair and take the cost from the rent, within a limit.
- Do not deduct money on your own without following the steps. It can look like unpaid rent.

## Normal repairs: the 30 day route

1. Tell the landlord in writing. Add photos and dates.
2. Apply to the Rent Controller, who can order the landlord to act.
3. If the landlord does nothing within 30 days of the notice, ask the Controller's permission to do the work yourself.
4. After the work, give the accounts. You can deduct up to the ordered amount, and not more than one sixth of the year's rent.

The Act aims to decide applications for repair permission within one month.

## Urgent repairs: the 72 hour route

If the repair cannot wait, give the landlord a written notice yourself and send the Controller a copy with an estimate of the cost at the same time. If nothing is done within 72 hours, you can carry out the repair and submit the accounts. The one sixth limit applies here too.

## Repairs that are always the landlord's duty

Work needed to keep the home fit to live in stays the landlord's duty, and the one sixth cap does not limit it.

## If power is the problem

Section 32 lets a tenant get an electricity connection without the landlord's permission. Take your agreement and identity documents to the local electricity office and ask what they need.

## Keep this evidence

- Your written notice and any reply
- Dated photos or a short video
- Quotes, bills and receipts for the work
- Names of neighbours who faced the same problem`,
  contentMarkdownBn: `## এক নজরে

- ভাড়াটিয়া যেসব সেবা পান, সেগুলো বন্ধ করা ১৯৯১ সালের আইনের ধারা ২৪-এ শাস্তিযোগ্য।
- মেরামত, পানি, বিদ্যুৎ, পয়োনিষ্কাশন বা লিফটের সমস্যায় ভাড়া নিয়ন্ত্রকের কাছে আবেদন করা যায়।
- কিছু ক্ষেত্রে ভাড়াটিয়া নিজে মেরামত করিয়ে একটা সীমা পর্যন্ত খরচ ভাড়া থেকে কাটতে পারেন।
- নিয়ম না মেনে নিজে থেকে ভাড়া কাটবেন না। সেটা ভাড়া বাকি রাখা বলে ধরা হতে পারে।

## সাধারণ মেরামত: ৩০ দিনের পথ

১. বাড়িওয়ালাকে লিখিতভাবে জানান। সঙ্গে ছবি আর তারিখ দিন।

২. ভাড়া নিয়ন্ত্রকের কাছে আবেদন করুন। তিনি বাড়িওয়ালাকে কাজ করার নির্দেশ দিতে পারেন।

৩. নোটিশের ৩০ দিনের মধ্যে কিছু না হলে নিজে কাজ করানোর অনুমতি চান।

৪. কাজ শেষে হিসাব জমা দিন। আদেশে লেখা অঙ্ক পর্যন্ত কাটা যাবে, তবে বছরের মোট ভাড়ার ছয় ভাগের এক ভাগের বেশি নয়।

মেরামতের অনুমতির আবেদন এক মাসের মধ্যে নিষ্পত্তির কথা আইনে আছে।

## জরুরি মেরামত: ৭২ ঘণ্টার পথ

কাজটা ফেলে রাখা না গেলে নিজেই বাড়িওয়ালাকে লিখিত নোটিশ দিন। একই সঙ্গে আনুমানিক খরচসহ নোটিশের কপি নিয়ন্ত্রককে পাঠান। ৭২ ঘণ্টায় কিছু না হলে মেরামত করিয়ে হিসাব জমা দেওয়া যায়। এখানেও ছয় ভাগের এক ভাগের সীমা আছে।

## যে মেরামত সব সময় বাড়িওয়ালার দায়িত্ব

বাসা বসবাসের উপযোগী রাখতে যে মেরামত না করলেই নয়, তা সব সময় বাড়িওয়ালার দায়িত্ব। ওই ছয় ভাগের এক ভাগের সীমা এখানে খাটে না।

## সমস্যা বিদ্যুৎ সংযোগ নিয়ে হলে

ধারা ৩২ অনুযায়ী বাড়িওয়ালার অনুমতি ছাড়াই ভাড়াটিয়া বিদ্যুৎ সংযোগ নিতে পারেন। চুক্তি আর পরিচয়পত্র নিয়ে এলাকার বিদ্যুৎ অফিসে গিয়ে কী কী লাগবে জেনে নিন।

## যেসব প্রমাণ রাখবেন

- লিখিত নোটিশ ও তার জবাব
- তারিখসহ ছবি বা ছোট ভিডিও
- কাজের দরপত্র, বিল ও রসিদ
- একই সমস্যায় পড়া প্রতিবেশীদের নাম`,
  faq: [
    {
      question: "Can I deduct repair costs from my rent?",
      answer: "Yes, after following the Act's steps. The deduction is capped at one sixth of the year's rent, except that essential repairs remain the landlord's duty.",
      questionBn: "মেরামতের খরচ কি ভাড়া থেকে কাটা যায়?",
      answerBn: "আইনের ধাপগুলো মানলে যায়। সীমা হলো বছরের মোট ভাড়ার ছয় ভাগের এক ভাগ। তবে অত্যাবশ্যক মেরামত বাড়িওয়ালারই দায়িত্ব।",
    },
    {
      question: "What is the fine for cutting off water or electricity?",
      answer: "Section 24 sets up to Tk 500 for the first time and up to Tk 1,000 if repeated. The amount is small, so ask the Controller for an order to restore the service.",
      questionBn: "পানি বা বিদ্যুৎ বন্ধ করলে জরিমানা কত?",
      answerBn: "ধারা ২৪-এ প্রথমবার ৫০০ টাকা পর্যন্ত, আবার করলে ১,০০০ টাকা পর্যন্ত। অঙ্কটা ছোট, তাই সেবা চালু করার আদেশ চেয়ে নিয়ন্ত্রকের কাছে আবেদন করুন।",
    },
    {
      question: "How long should I wait before doing an urgent repair?",
      answer: "The Act gives the landlord 72 hours after your notice.",
      questionBn: "জরুরি মেরামতের আগে কত সময় অপেক্ষা করতে হয়?",
      answerBn: "নোটিশ দেওয়ার পর বাড়িওয়ালা ৭২ ঘণ্টা সময় পান।",
    },
  ],
  sources: [SOURCES.rent],
  confirmWith: OFFICES.rentctl,
  related: ["house-rent-control-act-1991-bangladesh", "notice-to-vacate-house-bangladesh"],
};

export default body;
