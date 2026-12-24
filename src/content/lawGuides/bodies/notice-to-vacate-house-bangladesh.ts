import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- Look at your agreement first. If it sets a notice period, start there.
- If there is no agreement on this, the Transfer of Property Act 1882 treats a home rental as month to month. Either side can end it with 15 days' notice that expires at the end of a tenancy month.
- In Dhaka North, the 2026 city guideline says two months for homes.
- A notice alone does not cancel the tenant's protection under the 1991 rent law.

## Three rules, side by side

| Source | Notice | Applies to |
| --- | --- | --- |
| Your written agreement | Whatever you both agreed | Both sides |
| Transfer of Property Act 1882, section 106 | 15 days, ending with the tenancy month | When there is no contract or local custom to the contrary |
| Dhaka North guideline, January 2026 | 2 months | Homes in the Dhaka North city area |

The 1882 Act is an old national law, and the Dhaka North guideline is a new local one. They do not match. If you live in Dhaka North, giving two months is the safer choice.

## Counting 15 days correctly

Say your tenancy month runs from the 1st to the last day. To leave at the end of April, your notice must reach the landlord by about 15 April. A notice that ends in the middle of the month can be challenged.

## Write a clear notice

Include the date, the address, your name, the day you will hand over the home, and how you want the advance settled. Send it in a way you can prove, such as a signed copy or a message that shows it was read. Before you leave, take photos, note the meter readings and get a written handover.

## If the landlord gives notice

You may still have the right to stay if you pay on time and follow the agreement. Read [when a landlord can evict a tenant](/guides/can-landlord-evict-tenant-bangladesh) before you start packing.`,
  contentMarkdownBn: `## এক নজরে

- আগে চুক্তি দেখুন। সেখানে নোটিশের সময় লেখা থাকলে সেটাই শুরু।
- চুক্তিতে কিছু না থাকলে সম্পত্তি হস্তান্তর আইন ১৮৮২ বাসা ভাড়াকে মাস-মাস ভাড়া হিসেবে ধরে। যেকোনো পক্ষ ১৫ দিনের নোটিশে শেষ করতে পারে, আর নোটিশ শেষ হতে হবে ভাড়ার মাসের শেষ দিনে।
- ঢাকা উত্তরের ২০২৬ সালের নির্দেশিকায় আবাসিক বাসার জন্য দুই মাসের কথা আছে।
- শুধু নোটিশ দিলেই ১৯৯১ সালের ভাড়া আইনের সুরক্ষা শেষ হয়ে যায় না।

## তিনটি নিয়ম পাশাপাশি

| সূত্র | নোটিশ | কোথায় খাটে |
| --- | --- | --- |
| আপনার লিখিত চুক্তি | দুই পক্ষ যা ঠিক করেছেন | দুই পক্ষের জন্য |
| সম্পত্তি হস্তান্তর আইন ১৮৮২, ধারা ১০৬ | ১৫ দিন, ভাড়ার মাসের সঙ্গে শেষ | ভিন্ন চুক্তি বা স্থানীয় রীতি না থাকলে |
| ঢাকা উত্তরের নির্দেশিকা, জানুয়ারি ২০২৬ | ২ মাস | ঢাকা উত্তর সিটির আবাসিক বাসা |

১৮৮২ সালের আইনটি পুরোনো জাতীয় আইন, আর ঢাকা উত্তরের নির্দেশিকা নতুন ও স্থানীয়। দুটো মেলে না। ঢাকা উত্তরে থাকলে দুই মাস আগে জানানোই নিরাপদ।

## ১৫ দিনের হিসাব

ধরুন, আপনার ভাড়ার মাস ১ তারিখ থেকে শেষ তারিখ। এপ্রিলের শেষে বাসা ছাড়তে চাইলে মোটামুটি ১৫ এপ্রিলের মধ্যে নোটিশ পৌঁছাতে হবে। মাসের মাঝখানে শেষ হয় এমন নোটিশ নিয়ে আপত্তি উঠতে পারে।

## নোটিশে যা লিখবেন

তারিখ, ঠিকানা, আপনার নাম, কোন দিন বাসা বুঝিয়ে দেবেন আর অগ্রিমের হিসাব কীভাবে চান। এমনভাবে দিন যাতে প্রমাণ থাকে, যেমন সই করা কপি বা পড়া হয়েছে দেখায় এমন মেসেজ। ছাড়ার আগে ছবি তুলুন, মিটারের রিডিং লিখুন, বুঝিয়ে দেওয়ার কাগজ নিন।

## বাড়িওয়ালা নোটিশ দিলে

সময়মতো ভাড়া দিলে আর চুক্তি মানলে আপনার থাকার অধিকার থাকতে পারে। বাক্স গোছানোর আগে পড়ুন [বাড়িওয়ালা কখন ভাড়াটিয়াকে উচ্ছেদ করতে পারেন](/guides/can-landlord-evict-tenant-bangladesh)।`,
  faq: [
    {
      question: "How many days' notice must a tenant give?",
      answer: "Follow your agreement. Without one, the 1882 Act says 15 days ending with the tenancy month. Dhaka North's 2026 guideline says two months for homes.",
      questionBn: "ভাড়াটিয়াকে কত দিন আগে জানাতে হয়?",
      answerBn: "চুক্তি অনুযায়ী জানান। চুক্তিতে না থাকলে ১৮৮২ সালের আইনে ১৫ দিন, যা ভাড়ার মাসের সঙ্গে শেষ হবে। ঢাকা উত্তরের ২০২৬ সালের নির্দেশিকায় আবাসিক বাসার জন্য দুই মাস।",
    },
    {
      question: "Can I leave without notice and use my advance as rent?",
      answer: "Only if your agreement or the landlord allows it. Otherwise you may still owe rent for the notice period.",
      questionBn: "নোটিশ ছাড়া অগ্রিম থেকে ভাড়া কেটে বাসা ছাড়া যায়?",
      answerBn: "চুক্তিতে থাকলে বা বাড়িওয়ালা রাজি হলে যায়। নইলে নোটিশের সময়ের ভাড়া আপনার কাছে পাওনা থাকতে পারে।",
    },
  ],
  sources: [SOURCES.tpa, SOURCES.rent, SOURCES.tbsdncc],
  confirmWith: OFFICES.lawyer,
  related: ["can-landlord-evict-tenant-bangladesh", "rental-agreement-bangladesh-what-to-include"],
};

export default body;
