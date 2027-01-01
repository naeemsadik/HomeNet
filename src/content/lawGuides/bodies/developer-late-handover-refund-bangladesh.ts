import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

| What happened | What the 2010 Act says | Section |
| --- | --- | --- |
| Developer misses the handover date | Full refund plus the agreed compensation, within 6 months. If no rate was agreed, 15% | 15 |
| You cancel | Refund within 3 months, less 10% | 17 |
| You pay an instalment late | 10% interest on the late amount | 14 |
| You pay late three times | The developer may be able to cancel | 14 |
| Developer cancels your allotment | 60 days' notice by registered post first, and refund within 3 months by account payee cheque | 14 |

## If the developer is late

1. Find the handover date and the compensation clause in your contract.
2. Send a written notice asking for a firm date. Use registered post and keep the slip.
3. Decide what you want: the flat with compensation for the delay, or your money back. The Act links the refund to the developer's failure to hand over on time.
4. Collect every payment receipt and bank record in one file.
5. Speak to a lawyer about arbitration or court before you sign any new "settlement" paper.

The Act says the compensation is counted up to the date the money is actually paid, and it can be paid in no more than three instalments.

## If you want to cancel

You are allowed to cancel. The developer keeps 10% of what you paid and returns the rest within 3 months. Send the cancellation in writing and ask for a dated copy.

## If the developer tries to cancel on you

The developer must send 60 days' notice by registered post first. Wrongful cancellation is an offence, with up to 1 year in prison or a fine of up to Tk 5 lakh.

## A note on timing

Legal cases can take years. A clear contract, bank payments and an early written notice put you in a far stronger place than phone calls.`,
  contentMarkdownBn: `## এক নজরে

| কী হয়েছে | ২০১০ সালের আইনে যা আছে | ধারা |
| --- | --- | --- |
| ডেভেলপার সময়মতো বুঝিয়ে দেননি | পুরো টাকা ফেরত, সঙ্গে চুক্তির ক্ষতিপূরণ, ৬ মাসের মধ্যে। হার ঠিক না থাকলে ১৫ শতাংশ | ১৫ |
| আপনি বাতিল করলেন | ১০ শতাংশ কেটে ৩ মাসের মধ্যে ফেরত | ১৭ |
| কিস্তি দিতে দেরি হলো | দেরি হওয়া টাকার ওপর ১০ শতাংশ সুদ | ১৪ |
| তিনবার দেরি হলো | ডেভেলপার বাতিল করতে পারেন | ১৪ |
| ডেভেলপার বরাদ্দ বাতিল করলেন | আগে রেজিস্ট্রি ডাকে ৬০ দিনের নোটিশ, পরে ৩ মাসের মধ্যে অ্যাকাউন্ট পেয়ি চেকে টাকা ফেরত | ১৪ |

## ডেভেলপার দেরি করলে

১. চুক্তিতে হস্তান্তরের তারিখ আর ক্ষতিপূরণের শর্ত খুঁজে বের করুন।

২. নির্দিষ্ট তারিখ চেয়ে লিখিত নোটিশ দিন। রেজিস্ট্রি ডাকে পাঠিয়ে রসিদ রাখুন।

৩. ঠিক করুন কী চান: দেরির ক্ষতিপূরণসহ ফ্ল্যাট, নাকি টাকা ফেরত। আইনে টাকা ফেরতের অধিকারটি এসেছে সময়মতো হস্তান্তর না করার কারণে।

৪. সব রসিদ ও ব্যাংকের হিসাব এক ফাইলে রাখুন।

৫. "সমঝোতা" লেখা নতুন কোনো কাগজে সই করার আগে সালিশ বা আদালত নিয়ে আইনজীবীর সঙ্গে কথা বলুন।

টাকা হাতে পাওয়ার দিন পর্যন্ত ক্ষতিপূরণ গোনা হয়, আর তা সর্বোচ্চ তিন কিস্তিতে দেওয়া যায়।

## আপনি বাতিল করতে চাইলে

বাতিল করতে পারেন। আপনার দেওয়া টাকার ১০ শতাংশ কেটে বাকিটা ৩ মাসের মধ্যে ফেরত দিতে হবে। লিখিতভাবে জানান, তারিখসহ কপি নিন।

## ডেভেলপার বাতিল করতে চাইলে

আগে রেজিস্ট্রি ডাকে ৬০ দিনের নোটিশ দিতে হবে। নিয়ম ভেঙে বাতিল করলে ১ বছর পর্যন্ত জেল বা ৫ লাখ টাকা পর্যন্ত জরিমানা।

## সময়ের কথা মাথায় রাখুন

মামলা শেষ হতে বছরের পর বছর লাগতে পারে। পরিষ্কার চুক্তি, ব্যাংকে লেনদেন আর শুরুতেই লিখিত নোটিশ, ফোনে কথা বলার চেয়ে অনেক বেশি কাজে দেয়।`,
  faq: [
    {
      question: "How much compensation do I get for late handover?",
      answer: "The rate in your contract. If the contract gives no rate, section 15 of the 2010 Act sets 15%.",
      questionBn: "দেরিতে ফ্ল্যাট পেলে ক্ষতিপূরণ কত?",
      answerBn: "চুক্তিতে যে হার আছে। হার লেখা না থাকলে ২০১০ সালের আইনের ধারা ১৫ অনুযায়ী ১৫ শতাংশ।",
    },
    {
      question: "How much will I lose if I cancel my booking?",
      answer: "The developer can keep 10% of the money you paid and must return the rest within 3 months (section 17).",
      questionBn: "বুকিং বাতিল করলে কত টাকা কাটা যাবে?",
      answerBn: "আপনার দেওয়া টাকার ১০ শতাংশ। বাকিটা ৩ মাসের মধ্যে ফেরত দিতে হবে (ধারা ১৭)।",
    },
    {
      question: "Can a developer cancel my flat without warning?",
      answer: "No. They must give 60 days' notice by registered post first.",
      questionBn: "ডেভেলপার কি না জানিয়ে আমার ফ্ল্যাট বাতিল করতে পারে?",
      answerBn: "না। আগে রেজিস্ট্রি ডাকে ৬০ দিনের নোটিশ দিতে হবে।",
    },
  ],
  sources: [SOURCES.rea],
  confirmWith: OFFICES.lawyer,
  related: ["developer-flat-buyer-rights-real-estate-act-2010", "unapproved-housing-project-plot-check"],
};

export default body;
