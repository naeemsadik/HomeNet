import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- The landlord must give a signed receipt as soon as rent is paid (section 13 of the 1991 Act).
- The penalty for not giving one is twice the amount collected (section 27).
- Making, holding or using a backdated rent receipt is a separate crime with up to 5 years in prison.

## What a useful receipt shows

The Act says the receipt must be in the prescribed form. Whatever form you are given, make sure these details are there:

- Names of the landlord and tenant
- Address and flat number
- The month the rent is for
- The amount, in numbers and words
- Date received
- What else is included, such as service charge or advance
- The landlord's or agent's signature

If you pay by bank or mobile banking, write the month and flat number in the reference. A bank record proves payment. The receipt shows what the payment was for. Keep both.

## If the landlord refuses

1. Ask by message, so there is a record.
2. Offer to fill in the receipt book yourself for the landlord to sign.
3. Pay by bank transfer where you can.
4. If this does not work, you can complain in writing to the Rent Controller. The time limit is 6 months.

## Never accept a backdated receipt

The Rent Receipt Ordinance 1959 punishes anyone who issues, holds or uses an ante-dated rent receipt. The punishment is up to 5 years in prison, a fine, or both. If someone offers you an old date to "fix" the paperwork, say no.`,
  contentMarkdownBn: `## এক নজরে

- ভাড়া পাওয়ার সঙ্গে সঙ্গে সই করা রসিদ দেওয়া বাড়িওয়ালার আইনি দায়িত্ব (১৯৯১ সালের আইন, ধারা ১৩)।
- রসিদ না দিলে জরিমানা আদায় করা টাকার দ্বিগুণ (ধারা ২৭)।
- পেছনের তারিখ দিয়ে রসিদ বানানো, রাখা বা ব্যবহার করা আলাদা অপরাধ, সাজা ৫ বছর পর্যন্ত জেল।

## কাজের রসিদে যা থাকা চাই

আইনে নির্ধারিত ফরমের কথা আছে। যে ফরমই পান, এই তথ্যগুলো আছে কি না দেখে নিন:

- বাড়িওয়ালা ও ভাড়াটিয়ার নাম
- ঠিকানা ও ফ্ল্যাট নম্বর
- কোন মাসের ভাড়া
- টাকার অঙ্ক, সংখ্যায় ও কথায়
- টাকা পাওয়ার তারিখ
- সার্ভিস চার্জ বা অগ্রিমের মতো আর কী কী ধরা আছে
- বাড়িওয়ালা বা তাঁর প্রতিনিধির সই

ব্যাংক বা মোবাইল ব্যাংকিংয়ে ভাড়া দিলে রেফারেন্সে মাস আর ফ্ল্যাট নম্বর লিখে দিন। ব্যাংকের হিসাব প্রমাণ করে টাকা দিয়েছেন, আর রসিদ প্রমাণ করে টাকাটা কিসের। দুটোই রাখুন।

## বাড়িওয়ালা রসিদ দিতে না চাইলে

১. মেসেজে রসিদ চান, যাতে প্রমাণ থাকে।

২. নিজে রসিদ বই পূরণ করে সই নেওয়ার প্রস্তাব দিন।

৩. সম্ভব হলে ব্যাংকে টাকা দিন।

৪. তাতেও না হলে ভাড়া নিয়ন্ত্রকের কাছে লিখিত অভিযোগ করতে পারেন। সময় ৬ মাস।

## পেছনের তারিখের রসিদ নেবেন না

১৯৫৯ সালের রেন্ট রিসিট অধ্যাদেশ অনুযায়ী পেছনের তারিখ দেওয়া ভাড়ার রসিদ দেওয়া, কাছে রাখা বা ব্যবহার করা অপরাধ। সাজা ৫ বছর পর্যন্ত কারাদণ্ড, জরিমানা বা দুটোই। কাগজ "ঠিক করার" জন্য কেউ পুরোনো তারিখ বসাতে চাইলে রাজি হবেন না।`,
  faq: [
    {
      question: "Is a rent receipt compulsory in Bangladesh?",
      answer: "Yes. Section 13 of the House Rent Control Act 1991 requires a signed receipt when rent is paid.",
      questionBn: "ভাড়ার রসিদ দেওয়া কি বাধ্যতামূলক?",
      answerBn: "হ্যাঁ। বাড়ি ভাড়া নিয়ন্ত্রণ আইন ১৯৯১-এর ধারা ১৩ অনুযায়ী ভাড়া নিলে সই করা রসিদ দিতে হয়।",
    },
    {
      question: "Is a bKash or bank record enough?",
      answer: "It is good proof that you paid, but it may not show what the money was for. Ask for a receipt as well.",
      questionBn: "বিকাশ বা ব্যাংকের হিসাব কি যথেষ্ট?",
      answerBn: "টাকা দেওয়ার ভালো প্রমাণ, তবে টাকাটা কিসের তা সব সময় বোঝা যায় না। তাই রসিদও নিন।",
    },
    {
      question: "What is the penalty for a backdated rent receipt?",
      answer: "Up to 5 years in prison, a fine, or both, under the Rent Receipt Ordinance 1959.",
      questionBn: "পেছনের তারিখের রসিদের সাজা কী?",
      answerBn: "১৯৫৯ সালের রেন্ট রিসিট অধ্যাদেশে ৫ বছর পর্যন্ত কারাদণ্ড, জরিমানা বা দুটোই।",
    },
  ],
  sources: [SOURCES.rent, SOURCES.receipt],
  confirmWith: OFFICES.rentctl,
  related: ["landlord-checklist-renting-out-flat-bangladesh", "rental-agreement-bangladesh-what-to-include"],
};

export default body;
