import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

| Document | Time to register | Section |
| --- | --- | --- |
| Contract for sale (baina) | 60 days from signing | 17A |
| Sale deed and most other documents | 3 months from signing | 23 |
| Several people signing on different days | 4 months from each signing | 24 |
| Late because of an urgent need or accident | Up to 4 months more, with a fine of up to 10 times the fee | 25 |
| Signed abroad | 6 months from the day it arrives in Bangladesh | 26 |

Count from the day the document is signed, not the day you paid.

## Documents that must be registered

Section 17 of the Registration Act 1908 covers sale deeds, gifts, declarations of heba, mortgages, leases for more than one year or from year to year, and the partition of inherited property.

## What if it is not registered?

A document that must be registered, but is not, does not pass ownership (section 49). You may hold the keys and the original paper and still not be the legal owner. An agreement for sale also has to be written and registered to be enforced as one.

## What the sub-registrar checks

- The latest khatian in the seller's name, or in the name of the person they inherited from
- The price and type of property
- A map showing the boundaries
- 25 years of ownership history
- The seller's affidavit

## After registration

Registration is not the last step. Collect the receipt and later the original deed, then apply for mutation so the land record shows your name. See [mutation step by step](/guides/namzari-mutation-bangladesh-guide).`,
  contentMarkdownBn: `## এক নজরে

| দলিল | রেজিস্ট্রির সময় | ধারা |
| --- | --- | --- |
| বায়না দলিল | সইয়ের দিন থেকে ৬০ দিন | ১৭ক |
| সাফ কবলাসহ বেশির ভাগ দলিল | সইয়ের দিন থেকে ৩ মাস | ২৩ |
| কয়েকজন আলাদা দিনে সই করলে | প্রত্যেকের সই থেকে ৪ মাস | ২৪ |
| জরুরি প্রয়োজন বা দুর্ঘটনায় দেরি | আরও ৪ মাস পর্যন্ত, ফি-র ১০ গুণ পর্যন্ত জরিমানা | ২৫ |
| বিদেশে সই করা দলিল | দেশে পৌঁছানোর দিন থেকে ৬ মাস | ২৬ |

হিসাব শুরু সইয়ের দিন থেকে, টাকা দেওয়ার দিন থেকে নয়।

## যেসব দলিল রেজিস্ট্রি করতেই হয়

রেজিস্ট্রেশন আইন ১৯০৮-এর ধারা ১৭-তে আছে সাফ কবলা, দানপত্র, হেবার ঘোষণা, বন্ধক, এক বছরের বেশি বা বছর-বছর চলা ইজারা এবং ওয়ারিশি সম্পত্তির বণ্টননামা।

## রেজিস্ট্রি না করলে কী হয়

রেজিস্ট্রি করা বাধ্যতামূলক এমন দলিল রেজিস্ট্রি না হলে মালিকানা যায় না (ধারা ৪৯)। চাবি আর মূল কাগজ হাতে থাকলেও আইনের চোখে আপনি মালিক না-ও হতে পারেন। বায়নাও লিখিত ও রেজিস্ট্রি না হলে বায়না হিসেবে কার্যকর করা যায় না।

## সাবরেজিস্ট্রার যা দেখেন

- বিক্রেতার বা যাঁর কাছ থেকে ওয়ারিশসূত্রে পেয়েছেন তাঁর নামে সর্বশেষ খতিয়ান
- সম্পত্তির দাম ও ধরন
- চৌহদ্দিসহ নকশা
- ২৫ বছরের মালিকানার ইতিহাস
- বিক্রেতার হলফনামা

## রেজিস্ট্রির পরে

রেজিস্ট্রিই শেষ ধাপ নয়। রসিদ আর পরে মূল দলিল তুলুন, এরপর নামজারির আবেদন করুন, যাতে রেকর্ডে আপনার নাম ওঠে। দেখুন [ধাপে ধাপে নামজারি](/guides/namzari-mutation-bangladesh-guide)।`,
  faq: [
    {
      question: "How many days do I have to register a baina?",
      answer: "60 days from the day it is signed, under section 17A of the Registration Act.",
      questionBn: "বায়না দলিল কত দিনে রেজিস্ট্রি করতে হয়?",
      answerBn: "রেজিস্ট্রেশন আইনের ধারা ১৭ক অনুযায়ী সইয়ের দিন থেকে ৬০ দিনের মধ্যে।",
    },
    {
      question: "What happens if I miss the 3 month limit for a sale deed?",
      answer: "The registrar may still accept it for up to 4 more months if the delay came from an urgent need or an accident that could not be avoided. The fine can be up to 10 times the fee.",
      questionBn: "সাফ কবলার ৩ মাস পেরিয়ে গেলে কী হবে?",
      answerBn: "জরুরি প্রয়োজন বা এড়ানো যায় না এমন দুর্ঘটনায় দেরি হলে আরও ৪ মাস পর্যন্ত গ্রহণ করা হতে পারে। জরিমানা ফি-র ১০ গুণ পর্যন্ত।",
    },
    {
      question: "Does an unregistered sale deed make me the owner?",
      answer: "No. Section 49 says a document that must be registered does not affect ownership until it is.",
      questionBn: "রেজিস্ট্রি ছাড়া দলিলে কি মালিক হওয়া যায়?",
      answerBn: "না। ধারা ৪৯ অনুযায়ী রেজিস্ট্রি না হওয়া পর্যন্ত এমন দলিলে মালিকানা বদলায় না।",
    },
  ],
  sources: [SOURCES.regact, SOURCES.tpa],
  confirmWith: OFFICES.subreg,
  related: ["selling-property-bangladesh-documents-checklist", "inherited-property-partition-deed-bangladesh"],
};

export default body;
