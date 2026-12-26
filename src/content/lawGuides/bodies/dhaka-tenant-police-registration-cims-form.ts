import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- CIMS is the Dhaka Metropolitan Police database of the city's residents.
- In July 2026 the police again asked landlords, tenants and mess residents to register.
- Forms are free to collect at any police station or police outpost in Dhaka.
- When you move, you need to register again at the station for your new address.

This guide is based on a July 2026 report in The Business Standard, which quotes the Dhaka Metropolitan Police.

## How to register

1. Collect the form from your police station or the nearest outpost.
2. Fill it in with your current details. Take your NID with you in case it is needed.
3. Make a photocopy of the completed form.
4. Submit the form to the police station for your area.
5. Keep the photocopy with your rental agreement.

A mobile app was introduced in 2019. We could not confirm how well it works today, so the paper form is the surer route.

## Why it helps both sides

For landlords, it is a simple check on who is moving in. For tenants, it creates a link with the local beat officer and a record of where they live. The police say the database held about 36.7 lakh households and more than 50 lakh residents.

## Is it compulsory?

The July 2026 report describes the police urging people to register. It does not name a law or a penalty. We have not found an official text that settles this, so ask your police station if you need a firm answer.

## Protect your information

Give the form only to the police, or to your landlord to hand in. Do not post a filled-in form or your NID in a group chat, and do not pay anyone for the form.`,
  contentMarkdownBn: `## এক নজরে

- সিআইএমএস হলো ঢাকা মহানগর পুলিশের নাগরিক তথ্যভান্ডার।
- জুলাই ২০২৬-এ পুলিশ আবার বাড়িওয়ালা, ভাড়াটিয়া ও মেসের বাসিন্দাদের নিবন্ধন করতে বলেছে।
- ঢাকার যেকোনো থানা বা পুলিশ ফাঁড়িতে ফরম পাওয়া যায়।
- বাসা বদলালে নতুন এলাকার থানায় আবার নিবন্ধন করতে হয়।

লেখাটি দ্য বিজনেস স্ট্যান্ডার্ডের জুলাই ২০২৬-এর প্রতিবেদন থেকে তৈরি, যেখানে ঢাকা মহানগর পুলিশের বক্তব্য আছে।

## যেভাবে নিবন্ধন করবেন

১. থানা বা কাছের ফাঁড়ি থেকে ফরম নিন।

২. এখনকার তথ্য দিয়ে পূরণ করুন। এনআইডি সঙ্গে রাখুন, লাগতে পারে।

৩. পূরণ করা ফরমের ফটোকপি করুন।

৪. নিজের এলাকার থানায় জমা দিন।

৫. ফটোকপিটা ভাড়ার চুক্তির সঙ্গে রেখে দিন।

২০১৯ সালে একটি মোবাইল অ্যাপ চালু হয়েছিল। এখন সেটি কতটা কাজ করে, আমরা নিশ্চিত হতে পারিনি। তাই কাগজের ফরমই ভরসার।

## দুই পক্ষেরই লাভ

বাসায় কে উঠছেন, বাড়িওয়ালার জন্য সেটা যাচাইয়ের সহজ উপায়। আর ভাড়াটিয়া এলাকার বিট অফিসারের সঙ্গে যোগাযোগের একটা পথ পান, ঠিকানারও রেকর্ড থাকে। পুলিশের হিসাবে তথ্যভান্ডারে প্রায় ৩৬ লাখ ৭০ হাজার পরিবার ও ৫০ লাখের বেশি বাসিন্দার তথ্য আছে।

## এটা কি বাধ্যতামূলক?

প্রতিবেদনে আছে, পুলিশ নিবন্ধনের আহ্বান জানিয়েছে। কোনো আইন বা জরিমানার কথা সেখানে নেই। বিষয়টা পরিষ্কার করে এমন সরকারি কাগজ আমরা পাইনি। নিশ্চিত উত্তর দরকার হলে থানায় জিজ্ঞেস করুন।

## নিজের তথ্য সাবধানে রাখুন

ফরম দিন শুধু পুলিশকে, বা জমা দেওয়ার জন্য বাড়িওয়ালাকে। পূরণ করা ফরম বা এনআইডির ছবি গ্রুপ চ্যাটে দেবেন না। ফরমের জন্য কাউকে টাকা দেবেন না।`,
  faq: [
    {
      question: "Where can I get the Dhaka tenant information form?",
      answer: "At any police station or police outpost in the Dhaka metropolitan area.",
      questionBn: "ভাড়াটিয়া তথ্য ফরম কোথায় পাব?",
      answerBn: "ঢাকা মহানগরের যেকোনো থানা বা পুলিশ ফাঁড়িতে।",
    },
    {
      question: "Do I register again if I change my home?",
      answer: "Yes. The police say people who move must register with the station covering the new address.",
      questionBn: "বাসা বদলালে কি আবার নিবন্ধন করতে হয়?",
      answerBn: "হ্যাঁ। পুলিশ বলছে, ঠিকানা বদলালে নতুন এলাকার থানায় নিবন্ধন করতে হবে।",
    },
  ],
  sources: [SOURCES.tbscims],
  confirmWith: OFFICES.dmp,
  related: ["landlord-checklist-renting-out-flat-bangladesh", "rental-agreement-bangladesh-what-to-include"],
};

export default body;
