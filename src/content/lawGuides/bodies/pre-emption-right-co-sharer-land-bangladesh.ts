import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- If a co-owner by inheritance sells their share to an outsider, another co-owner by inheritance can ask the court to transfer that share to them.
- You must apply within 2 months of the notice, or of learning about the sale.
- After 3 years from registration, it is too late, whatever the reason.
- This right under section 96 does not cover homestead land.

## Who can use it

Section 96 of the State Acquisition and Tenancy Act 1950 gives the right to a co-sharer who holds the land **by inheritance**. A neighbour or someone who bought a share does not have it under this section. Muslim law has its own separate right of pre-emption, which this Act does not remove.

## What you must deposit

You deposit the money in court when you apply. If the money is not there, the application fails.

| Item | Amount |
| --- | --- |
| Price stated in the deed | 100% |
| Compensation to the buyer | 25% of the price |
| Interest | 8% simple interest a year, from the sale until you apply |

**Example.** The deed says Tk 10 lakh and you apply after one year. You would deposit about Tk 10 lakh, plus Tk 2.5 lakh, plus Tk 80,000. That is Tk 13.3 lakh.

## If you are the buyer

Before you buy an undivided share, ask for the registered partition deed. If there is none, find out who the other heirs are and whether they know about the sale. A sale they have been told about, in writing, gives you a clearer timeline.

## If you are the co-owner

Act the day you hear of the sale. Get a certified copy of the deed, note when and how you learned of it, and see a civil lawyer that week. Two months goes quickly.`,
  contentMarkdownBn: `## এক নজরে

- ওয়ারিশসূত্রে শরিক কেউ তাঁর অংশ বাইরের কারও কাছে বিক্রি করলে, ওয়ারিশসূত্রে শরিক অন্যজন আদালতের মাধ্যমে সেই অংশ নিজের নামে চাইতে পারেন।
- নোটিশ পাওয়া বা বিক্রির কথা জানার ২ মাসের মধ্যে আবেদন করতে হয়।
- রেজিস্ট্রির ৩ বছর পর কোনো কারণেই আর আবেদন চলে না।
- ধারা ৯৬-এর এই অধিকার বসতবাড়ির জমিতে খাটে না।

## কে করতে পারেন

রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইন ১৯৫০-এর ধারা ৯৬ অধিকার দেয় **ওয়ারিশসূত্রে** শরিককে। প্রতিবেশী বা অংশ কিনে শরিক হওয়া কেউ এই ধারায় পান না। মুসলিম আইনে অগ্রক্রয়ের আলাদা অধিকার আছে, এই আইন তা বাদ দেয় না।

## কত টাকা জমা দিতে হয়

আবেদনের সঙ্গেই আদালতে টাকা জমা দিতে হয়। টাকা না দিলে আবেদন টেকে না।

| কী বাবদ | কত |
| --- | --- |
| দলিলে লেখা দাম | পুরোটা |
| ক্রেতার ক্ষতিপূরণ | দামের ২৫ শতাংশ |
| সুদ | বিক্রি থেকে আবেদন পর্যন্ত বছরে ৮ শতাংশ সরল সুদ |

**উদাহরণ।** দলিলে দাম ১০ লাখ টাকা, আবেদন করলেন এক বছর পর। জমা দিতে হবে প্রায় ১০ লাখ, সঙ্গে আড়াই লাখ আর ৮০ হাজার। মোট ১৩ লাখ ৩০ হাজার টাকা।

## আপনি ক্রেতা হলে

ভাগ না হওয়া অংশ কেনার আগে রেজিস্ট্রি বণ্টননামা চান। না থাকলে অন্য ওয়ারিশ কারা, তাঁরা বিক্রির কথা জানেন কি না, খোঁজ নিন। লিখিতভাবে জানানো থাকলে সময়ের হিসাব পরিষ্কার থাকে।

## আপনি শরিক হলে

বিক্রির কথা জানার দিনই নড়েচড়ে বসুন। দলিলের সার্টিফায়েড কপি তুলুন, কবে কীভাবে জানলেন লিখে রাখুন, ওই সপ্তাহেই দেওয়ানি আইনজীবীর কাছে যান। দুই মাস দেখতে দেখতে চলে যায়।`,
  faq: [
    {
      question: "What is the time limit for a pre-emption case?",
      answer: "2 months from the notice or from the day you learned of the sale, and never later than 3 years from registration.",
      questionBn: "অগ্রক্রয় মামলার সময়সীমা কত?",
      answerBn: "নোটিশ বা জানার দিন থেকে ২ মাস, আর কোনোভাবেই রেজিস্ট্রির ৩ বছরের পরে নয়।",
    },
    {
      question: "How much money do I deposit?",
      answer: "The deed price, 25% of it as compensation, and 8% simple yearly interest.",
      questionBn: "কত টাকা জমা দিতে হয়?",
      answerBn: "দলিলের দাম, তার ২৫ শতাংশ ক্ষতিপূরণ, আর বছরে ৮ শতাংশ সরল সুদ।",
    },
    {
      question: "Can a neighbour file for pre-emption?",
      answer: "Not under section 96, which is only for co-sharers by inheritance. Muslim law has separate rules, so ask a lawyer.",
      questionBn: "প্রতিবেশী কি অগ্রক্রয় মামলা করতে পারেন?",
      answerBn: "ধারা ৯৬-এ পারেন না, এটি শুধু ওয়ারিশসূত্রে শরিকের জন্য। মুসলিম আইনে আলাদা নিয়ম আছে, আইনজীবীর কাছে জানুন।",
    },
  ],
  sources: [SOURCES.sat],
  confirmWith: OFFICES.lawyer,
  related: ["inherited-property-partition-deed-bangladesh", "land-deed-registration-time-limit-bangladesh"],
};

export default body;
