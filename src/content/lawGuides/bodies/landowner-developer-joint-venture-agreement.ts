import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- The agreement must be in writing. It must state each side's share, the power of attorney, and the start and finish dates (section 10 of the 2010 Act).
- A power of attorney given for development in return for value is "irrevocable" and must be registered. Read every power in it before you sign.
- Both sides can be punished for breaking the deal.
- Cash or flats you receive from the developer can be taxed as a capital gain.

## What to put in the agreement

1. Your share: flat numbers, floors, sizes and parking, not only a percentage
2. Signing money, and whether it is adjusted later
3. Start date, finish date and compensation for delay
4. Rent support while you live elsewhere
5. Materials and fittings for your flats
6. Who pays for approvals, utilities and registration
7. What happens if the developer stops work
8. No mortgage of your share without written consent

## Power of attorney: the paper to respect most

The Power of Attorney Act 2012 lets a landowner give a developer power to build and sell. Limit it to the developer's share and to this project. An irrevocable power cannot simply be cancelled by a letter. The Act sets a 30 day registered notice and a process for settling disputes first.

## Duties and penalties

| Breach | Penalty under the 2010 Act |
| --- | --- |
| Landowner does not hand over the land as agreed | Up to 2 years or Tk 10 lakh |
| Landowner cancels the registered power without 30 days' notice | Up to 2 years or Tk 10 lakh |
| Developer does not hand over the owner's share | Up to 2 years or Tk 20 lakh |
| Developer abandons the work | Up to 2 years or Tk 20 lakh |

## Tax on what you receive

The Income Tax Act treats cash, flats or other benefits from a developer as a capital receipt. It works out tax at 15% of the gain using a formula in the Act. If the developer pays you money, 15% may be deducted when it is paid. Ask a tax adviser how your flats will be valued.`,
  contentMarkdownBn: `## এক নজরে

- চুক্তি লিখিত হতে হবে। কার কত অংশ, আমমোক্তারনামা, শুরু ও শেষের তারিখ, সব লেখা থাকতে হবে (২০১০ সালের আইন, ধারা ১০)।
- মূল্যের বিনিময়ে উন্নয়নের জন্য দেওয়া আমমোক্তারনামা "অপ্রত্যাহারযোগ্য" এবং তা রেজিস্ট্রি করতে হয়। কোন কোন ক্ষমতা দিচ্ছেন, সইয়ের আগে লাইন ধরে পড়ুন।
- চুক্তি ভাঙলে দুই পক্ষেরই শাস্তি হতে পারে।
- ডেভেলপারের কাছ থেকে পাওয়া টাকা বা ফ্ল্যাটে মূলধনি মুনাফার কর লাগতে পারে।

## চুক্তিতে যা রাখবেন

১. শুধু শতাংশ নয়, আপনার ভাগের ফ্ল্যাট নম্বর, তলা, মাপ ও পার্কিং

২. সাইনিং মানি, পরে সমন্বয় হবে কি না

৩. শুরু ও শেষের তারিখ, দেরি হলে ক্ষতিপূরণ

৪. অন্য জায়গায় থাকার সময়ের বাসাভাড়া

৫. আপনার ফ্ল্যাটের উপকরণ ও ফিটিংস

৬. অনুমোদন, সংযোগ ও রেজিস্ট্রির খরচ কার

৭. ডেভেলপার কাজ বন্ধ করলে কী হবে

৮. লিখিত সম্মতি ছাড়া আপনার অংশ বন্ধক রাখা যাবে না

## সবচেয়ে সাবধানে পড়বেন আমমোক্তারনামা

পাওয়ার অব অ্যাটর্নি আইন ২০১২ অনুযায়ী জমির মালিক ডেভেলপারকে নির্মাণ ও বিক্রির ক্ষমতা দিতে পারেন। ক্ষমতা সীমিত রাখুন কেবল ডেভেলপারের অংশে আর এই একটি প্রকল্পে। অপ্রত্যাহারযোগ্য ক্ষমতা একটা চিঠি দিয়ে বাতিল করা যায় না। আইনে ৩০ দিনের রেজিস্ট্রি নোটিশ আর আগে বিরোধ মেটানোর নিয়ম আছে।

## দায়িত্ব ও শাস্তি

| কী ভাঙা হলো | ২০১০ সালের আইনে সাজা |
| --- | --- |
| মালিক চুক্তিমতো জমি বুঝিয়ে দেননি | ২ বছর পর্যন্ত বা ১০ লাখ টাকা |
| মালিক ৩০ দিনের নোটিশ ছাড়া রেজিস্ট্রি আমমোক্তারনামা বাতিল করেছেন | ২ বছর পর্যন্ত বা ১০ লাখ টাকা |
| ডেভেলপার মালিকের অংশ বুঝিয়ে দেননি | ২ বছর পর্যন্ত বা ২০ লাখ টাকা |
| ডেভেলপার কাজ ফেলে গেছেন | ২ বছর পর্যন্ত বা ২০ লাখ টাকা |

## যা পেলেন তার কর

আয়কর আইনে ডেভেলপারের কাছ থেকে পাওয়া টাকা, ফ্ল্যাট বা অন্য সুবিধা মূলধনি প্রাপ্তি। আইনের সূত্র ধরে মুনাফার ওপর ১৫ শতাংশ কর হিসাব হয়। ডেভেলপার টাকা দিলে দেওয়ার সময়ই ১৫ শতাংশ কাটা হতে পারে। আপনার ফ্ল্যাটের মূল্য কীভাবে ধরা হবে, কর উপদেষ্টার কাছে জেনে নিন।`,
  faq: [
    {
      question: "Can I cancel the power of attorney I gave a developer?",
      answer: "Not by a simple letter if it is irrevocable. The 2012 Act needs a 30 day registered notice and an attempt to settle the dispute. Get a lawyer's advice first.",
      questionBn: "ডেভেলপারকে দেওয়া আমমোক্তারনামা কি বাতিল করা যায়?",
      answerBn: "অপ্রত্যাহারযোগ্য হলে সাধারণ চিঠিতে যায় না। ২০১২ সালের আইনে ৩০ দিনের রেজিস্ট্রি নোটিশ ও বিরোধ মেটানোর ধাপ আছে। আগে আইনজীবীর পরামর্শ নিন।",
    },
    {
      question: "Does a landowner pay tax on flats received from a developer?",
      answer: "Yes, they can be taxed as a capital gain. The Income Tax Act sets the rate at 15% of the gain, using its own formula.",
      questionBn: "ডেভেলপারের কাছ থেকে পাওয়া ফ্ল্যাটে কি জমির মালিককে কর দিতে হয়?",
      answerBn: "হ্যাঁ, মূলধনি মুনাফা হিসেবে কর লাগতে পারে। আয়কর আইনের সূত্রে মুনাফার ওপর হার ১৫ শতাংশ।",
    },
  ],
  sources: [SOURCES.rea, SOURCES.poa, SOURCES.ita],
  confirmWith: OFFICES.lawyer,
  related: ["developer-flat-buyer-rights-real-estate-act-2010", "power-of-attorney-bangladesh-property-from-abroad"],
};

export default body;
