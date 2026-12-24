import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- The RAJUK Act 2026 came into force on 10 April 2026.
- Nobody can build, remove or do similar work in RAJUK's area without approval. No other body can give that approval there.
- Using land against the plan can bring a very large fine.
- Any person can make a written complaint to the court.

## Penalties to know

| Breach | Maximum punishment | Section |
| --- | --- | --- |
| Using land against the plan | 2 years in prison or up to Tk 10 crore, plus Tk 10,000 for each day it continues | 48 |
| Filling low land or water bodies | 2 years or Tk 2 lakh. For a repeat, 2 to 10 years or Tk 2 to 10 lakh | 49 |
| Building outside the approved plan | 2 years or Tk 50 lakh, or both | 54 |

## Changing the use of your land

The Detailed Area Plan (DAP) shows what each plot can be used for. If you want a different use, section 23 lets you apply in writing to the RAJUK Chairman with your reasons. The Chairman can refuse or send it to the Board, whose decision is final. Do not start the new use while you wait.

## Land readjustment

Section 33 allows small plots to be combined and laid out again with roads and open space. It needs the agreement of 60% of the owners. If your area is discussing this, ask for the plan in writing. Check the size and place of the plot you would get back.

## What to do now

**If you own a house in Dhaka:** find your approved plan. If floors or rooms were added without approval, speak to an engineer about your options before RAJUK does.

**If you are buying:** compare the building with the plan, and check that the DAP use matches how you will use it. Our guide on [verifying a RAJUK-approved flat](/guides/rajuk-approved-flat-how-to-verify) helps.

**If someone is filling a pond or canal nearby:** note the place and date and take photos. The Act allows a written complaint.`,
  contentMarkdownBn: `## এক নজরে

- রাজউক আইন ২০২৬ কার্যকর হয়েছে ১০ এপ্রিল ২০২৬ থেকে।
- রাজউক এলাকায় অনুমোদন ছাড়া নির্মাণ, অপসারণ বা এমন কাজ করা যাবে না। অন্য কোনো কর্তৃপক্ষ সেখানে এই অনুমোদন দিতে পারে না।
- পরিকল্পনার বাইরে জমি ব্যবহারে বড় অঙ্কের জরিমানা আছে।
- যে কেউ আদালতে লিখিত অভিযোগ করতে পারেন।

## যেসব সাজা জানা দরকার

| কী করলে | সর্বোচ্চ সাজা | ধারা |
| --- | --- | --- |
| পরিকল্পনার বাইরে জমি ব্যবহার | ২ বছর জেল বা ১০ কোটি টাকা পর্যন্ত, চলতে থাকলে প্রতিদিন আরও ১০ হাজার টাকা | ৪৮ |
| নিচু জমি বা জলাশয় ভরাট | ২ বছর বা ২ লাখ টাকা। আবার করলে ২ থেকে ১০ বছর বা ২ থেকে ১০ লাখ টাকা | ৪৯ |
| অনুমোদিত নকশার বাইরে নির্মাণ | ২ বছর বা ৫০ লাখ টাকা, বা দুটোই | ৫৪ |

## জমির ব্যবহার বদলাতে চাইলে

কোন প্লটে কী করা যাবে, তা দেখা যায় বিশদ অঞ্চল পরিকল্পনায় (ড্যাপ)। অন্য কাজে ব্যবহার করতে চাইলে ধারা ২৩ অনুযায়ী কারণ জানিয়ে রাজউক চেয়ারম্যানের কাছে লিখিত আবেদন করতে হয়। তিনি ফিরিয়ে দিতে পারেন বা বোর্ডে পাঠাতে পারেন, বোর্ডের সিদ্ধান্তই চূড়ান্ত। সিদ্ধান্তের আগে নতুন ব্যবহার শুরু করবেন না।

## ভূমি পুনর্বিন্যাস

ধারা ৩৩-এ ছোট ছোট প্লট একসঙ্গে করে রাস্তা ও খোলা জায়গা রেখে নতুন করে সাজানোর সুযোগ আছে। এতে ৬০ শতাংশ মালিকের সম্মতি লাগে। আপনার এলাকায় এমন আলোচনা হলে পরিকল্পনাটি লিখিত চান। কত বড় আর কোন জায়গার প্লট ফেরত পাবেন, দেখে নিন।

## এখন কী করবেন

**ঢাকায় বাড়ি থাকলে:** অনুমোদিত নকশাটা বের করুন। অনুমোদন ছাড়া তলা বা ঘর বাড়ানো হয়ে থাকলে রাজউকের নোটিশের আগেই প্রকৌশলীর সঙ্গে কথা বলুন।

**কিনতে চাইলে:** ভবনের সঙ্গে নকশা মেলান, আর আপনি যেভাবে ব্যবহার করবেন ড্যাপে তা আছে কি না দেখুন। [রাজউক অনুমোদিত ফ্ল্যাট যাচাই](/guides/rajuk-approved-flat-how-to-verify) লেখাটি কাজে আসবে।

**কাছে কেউ পুকুর বা খাল ভরাট করলে:** জায়গা আর তারিখ লিখুন, ছবি তুলুন। আইনে লিখিত অভিযোগের সুযোগ আছে।`,
  faq: [
    {
      question: "What is the fine for building outside a RAJUK approved plan?",
      answer: "Up to Tk 50 lakh, up to 2 years in prison, or both, under section 54 of the 2026 Act.",
      questionBn: "রাজউকের নকশার বাইরে নির্মাণ করলে জরিমানা কত?",
      answerBn: "২০২৬ সালের আইনের ধারা ৫৪ অনুযায়ী ৫০ লাখ টাকা পর্যন্ত, ২ বছর পর্যন্ত জেল, বা দুটোই।",
    },
    {
      question: "Can I turn my residential plot into a shop in Dhaka?",
      answer: "Only if the plan allows it or RAJUK approves a change of use. Apply in writing first.",
      questionBn: "ঢাকায় আবাসিক প্লটে কি দোকান করা যায়?",
      answerBn: "পরিকল্পনায় অনুমতি থাকলে বা রাজউক ব্যবহার বদলের অনুমোদন দিলে যায়। আগে লিখিত আবেদন করুন।",
    },
  ],
  sources: [SOURCES.rajukact],
  confirmWith: OFFICES.rajuk,
  related: ["dhaka-building-rules-2025-dap-changes", "building-without-approved-plan-fire-clearance"],
};

export default body;
