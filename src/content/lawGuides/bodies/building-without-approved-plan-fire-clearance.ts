import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- You need approval before you build, extend or excavate. Under the 1952 Act, an approval is valid for 3 years.
- Building without it can bring up to 7 years in prison, a fine of at least Tk 50,000, or both.
- Multi-storey and commercial buildings also need clearance from the Fire Service before the plan is approved.
- In the RAJUK area, the 2026 Act adds heavy fines for building outside the approved plan.

## Which rule applies where

| Rule | What it covers |
| --- | --- |
| Building Construction Act 1952, section 3 | Permission to construct, alter or cut earth |
| Building Construction Act 1952, section 12 | Punishment for building without permission |
| Fire Prevention and Extinction Act 2003, section 7 | Fire Service clearance for multi-storey and commercial buildings |
| RAJUK Act 2026, section 34 | No construction or removal without approval in RAJUK's area |
| RAJUK Act 2026, section 54 | Building outside the approved plan: up to 2 years or Tk 50 lakh |

## Before you build

1. Check the land use for your plot with the local authority.
2. Use a licensed architect and engineer.
3. Get the Fire Service clearance if your building needs it.
4. Keep the approved drawings on site and follow them.
5. If work has not started before the approval ends, renew it.

## Before you buy

- Count the floors. Compare them with the approved plan.
- Ask for the fire clearance for a tall building.
- Look at the stairs, exits and fire equipment yourself.
- Ask whether any demolition or stop-work notice has been issued.

An extra floor that is not on the plan can be removed later, and a bank may refuse to lend on it. If your flat is on that floor, the risk becomes yours.`,
  contentMarkdownBn: `## এক নজরে

- নির্মাণ, বাড়ানো বা মাটি খোঁড়ার আগে অনুমোদন লাগে। ১৯৫২ সালের আইনে অনুমোদনের মেয়াদ ৩ বছর।
- অনুমোদন ছাড়া নির্মাণে ৭ বছর পর্যন্ত জেল, অন্তত ৫০ হাজার টাকা জরিমানা বা দুটোই হতে পারে।
- বহুতল ও বাণিজ্যিক ভবনে নকশা অনুমোদনের আগে ফায়ার সার্ভিসের ছাড়পত্রও লাগে।
- রাজউক এলাকায় অনুমোদিত নকশার বাইরে নির্মাণ করলে ২০২৬ সালের আইনে বড় অঙ্কের জরিমানা আছে।

## কোন নিয়ম কোথায়

| আইন | কী নিয়ে |
| --- | --- |
| ইমারত নির্মাণ আইন ১৯৫২, ধারা ৩ | নির্মাণ, পরিবর্তন বা মাটি কাটার অনুমতি |
| ইমারত নির্মাণ আইন ১৯৫২, ধারা ১২ | অনুমতি ছাড়া নির্মাণের সাজা |
| অগ্নি প্রতিরোধ ও নির্বাপণ আইন ২০০৩, ধারা ৭ | বহুতল ও বাণিজ্যিক ভবনে ফায়ার সার্ভিসের ছাড়পত্র |
| রাজউক আইন ২০২৬, ধারা ৩৪ | রাজউক এলাকায় অনুমোদন ছাড়া নির্মাণ বা অপসারণ নয় |
| রাজউক আইন ২০২৬, ধারা ৫৪ | নকশার বাইরে নির্মাণে ২ বছর পর্যন্ত জেল বা ৫০ লাখ টাকা |

## নির্মাণের আগে

১. আপনার প্লটে কী করা যাবে, স্থানীয় কর্তৃপক্ষের কাছে জেনে নিন।

২. নিবন্ধিত স্থপতি ও প্রকৌশলী দিয়ে কাজ করান।

৩. দরকার হলে ফায়ার সার্ভিসের ছাড়পত্র নিন।

৪. অনুমোদিত নকশা সাইটে রাখুন, সেই মতো কাজ করুন।

৫. অনুমোদনের মেয়াদের মধ্যে কাজ শুরু না হলে নবায়ন করুন।

## কেনার আগে

- তলা গুনুন, অনুমোদিত নকশার সঙ্গে মেলান।
- উঁচু ভবন হলে ফায়ার ছাড়পত্র দেখতে চান।
- সিঁড়ি, বের হওয়ার পথ আর আগুন নেভানোর সরঞ্জাম নিজে দেখুন।
- ভাঙা বা কাজ বন্ধের কোনো নোটিশ আছে কি না জিজ্ঞেস করুন।

নকশায় নেই এমন বাড়তি তলা পরে ভাঙা পড়তে পারে, ব্যাংকও ঋণ না দিতে পারে। আপনার ফ্ল্যাট সেই তলায় হলে ঝুঁকিটা আপনার।`,
  faq: [
    {
      question: "How long is a building approval valid?",
      answer: "3 years under the Building Construction Act 1952. If work has not been done in that time, ask the authority about renewal.",
      questionBn: "নকশা অনুমোদনের মেয়াদ কত?",
      answerBn: "ইমারত নির্মাণ আইন ১৯৫২ অনুযায়ী ৩ বছর। এর মধ্যে কাজ না হলে নবায়নের কথা কর্তৃপক্ষকে জিজ্ঞেস করুন।",
    },
    {
      question: "Does a house need Fire Service clearance?",
      answer: "The 2003 Act asks for it before plan approval of multi-storey or commercial buildings. Ask the Fire Service if your building falls in that group.",
      questionBn: "বাড়ির জন্য কি ফায়ার সার্ভিসের ছাড়পত্র লাগে?",
      answerBn: "২০০৩ সালের আইনে বহুতল বা বাণিজ্যিক ভবনের নকশা অনুমোদনের আগে লাগে। আপনার ভবন এর মধ্যে পড়ে কি না, ফায়ার সার্ভিসে জেনে নিন।",
    },
  ],
  sources: [SOURCES.buildact, SOURCES.fire, SOURCES.rajukact],
  confirmWith: OFFICES.rajuk,
  related: ["rajuk-approved-flat-how-to-verify", "rajuk-act-2026-what-changed"],
};

export default body;
