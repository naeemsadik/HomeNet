import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- For a government project, you get the market value plus an extra 200% of it. That is three times the market value in total.
- For a private organisation's project, the extra is 300%.
- You have 15 working days after the first notice to object.
- If you accept the money without a written objection, you lose the right to ask for more through arbitration.

## How the amount is worked out

The Deputy Commissioner takes the average price of similar land nearby over the 12 months before the notice. The Act adds other losses, such as standing crops, damage to your remaining land, lost income and moving costs. For those losses, there is an extra 100%.

**Example.** If the market value is Tk 10 lakh in a government project, the extra 200% is Tk 20 lakh. The total for the land is Tk 30 lakh, before other losses are added.

The price in recent deeds matters. If people in your area write a lower price in their deeds, the average falls for everyone.

## The timeline

| Step | Time |
| --- | --- |
| First notice, video record and joint list of what is on the land | Start |
| Objection to the DC | Within 15 working days |
| Notice to claim compensation | At least 15 working days, or 7 for national projects |
| Agency deposits the money | Within 120 working days |
| DC pays you after the deposit | Within 60 working days |

## Do not build to raise the claim

A house or structure put up in bad faith after the process starts can be left out. After the notice, changing or selling the land needs the DC's approval to count.

## Papers to keep ready

- Deed and via deeds
- Latest khatian in your name
- Up-to-date land tax receipt
- NID, bank details and, for heirs, the succession certificate
- Photos of trees, crops and buildings

If two people claim the same land, the money is held until the dispute is settled. Fix your mutation and family partition early.

## If the amount looks wrong

You can take the money and object at the same time. Write the objection down when you receive it, then ask a lawyer about arbitration under the Act.`,
  contentMarkdownBn: `## এক নজরে

- সরকারি প্রকল্পে বাজারদরের সঙ্গে আরও ২০০ শতাংশ পাওয়া যায়। মানে মোট বাজারদরের তিন গুণ।
- বেসরকারি প্রতিষ্ঠানের প্রকল্পে অতিরিক্ত ৩০০ শতাংশ।
- প্রথম নোটিশের পর আপত্তির সময় ১৫ কার্যদিবস।
- লিখিত আপত্তি ছাড়া টাকা নিলে পরে সালিশে বেশি চাওয়ার অধিকার থাকে না।

## টাকার অঙ্ক কীভাবে ঠিক হয়

নোটিশের আগের ১২ মাসে আশপাশের একই ধরনের জমির গড় দাম ধরেন জেলা প্রশাসক। এর সঙ্গে যোগ হয় জমির ফসল, বাকি জমির ক্ষতি, আয় হারানো ও সরে যাওয়ার খরচ। এসব ক্ষতির ওপর অতিরিক্ত ১০০ শতাংশ।

**উদাহরণ।** সরকারি প্রকল্পে জমির বাজারদর ১০ লাখ টাকা হলে অতিরিক্ত ২০০ শতাংশ হয় ২০ লাখ। জমির জন্য মোট ৩০ লাখ, অন্য ক্ষতির হিসাব আলাদা।

সাম্প্রতিক দলিলের দাম এখানে গুরুত্বপূর্ণ। এলাকার মানুষ দলিলে কম দাম লিখলে গড় কমে, ক্ষতি হয় সবার।

## সময়ের হিসাব

| ধাপ | সময় |
| --- | --- |
| প্রথম নোটিশ, ভিডিও ধারণ ও যৌথ তালিকা | শুরু |
| জেলা প্রশাসকের কাছে আপত্তি | ১৫ কার্যদিবসের মধ্যে |
| ক্ষতিপূরণ দাবির নোটিশ | অন্তত ১৫ কার্যদিবস, জাতীয় প্রকল্পে ৭ |
| সংস্থার টাকা জমা | ১২০ কার্যদিবসের মধ্যে |
| জমার পর আপনাকে টাকা দেওয়া | ৬০ কার্যদিবসের মধ্যে |

## টাকা বাড়াতে নতুন ঘর তুলবেন না

প্রক্রিয়া শুরুর পর অসৎ উদ্দেশ্যে তোলা ঘর হিসাব থেকে বাদ যেতে পারে। নোটিশের পর জেলা প্রশাসকের অনুমোদন ছাড়া জমির পরিবর্তন বা বিক্রি হিসাবে ধরা হয় না।

## যেসব কাগজ তৈরি রাখবেন

- মূল দলিল ও বায়া দলিল
- নিজের নামে সর্বশেষ খতিয়ান
- হালনাগাদ খাজনার রসিদ
- এনআইডি, ব্যাংকের তথ্য, ওয়ারিশ হলে ওয়ারিশ সনদ
- গাছ, ফসল ও ঘরের ছবি

একই জমির দাবিদার দুজন হলে বিরোধ না মেটা পর্যন্ত টাকা আটকে থাকে। নামজারি ও পারিবারিক বণ্টন আগেই সেরে রাখুন।

## অঙ্ক ভুল মনে হলে

টাকা নেওয়া আর আপত্তি জানানো একসঙ্গেই করা যায়। নেওয়ার সময় আপত্তি লিখে দিন, তারপর সালিশের জন্য আইনজীবীর পরামর্শ নিন।`,
  faq: [
    {
      question: "How much compensation does the government pay for land?",
      answer: "The market value plus 200% of it, which makes three times the market value, for government projects under the 2017 Act.",
      questionBn: "সরকার জমির জন্য কত ক্ষতিপূরণ দেয়?",
      answerBn: "২০১৭ সালের আইনে সরকারি প্রকল্পে বাজারদর আর তার ২০০ শতাংশ, মানে মোট তিন গুণ।",
    },
    {
      question: "Can I object to land acquisition?",
      answer: "Yes, to the Deputy Commissioner within 15 working days of the first notice.",
      questionBn: "অধিগ্রহণে কি আপত্তি করা যায়?",
      answerBn: "যায়। প্রথম নোটিশের ১৫ কার্যদিবসের মধ্যে জেলা প্রশাসকের কাছে।",
    },
    {
      question: "What if the land is still in my late father's name?",
      answer: "Prepare the succession certificate and mutation papers. The money may be held back until ownership is clear.",
      questionBn: "জমি এখনও মৃত বাবার নামে থাকলে কী হবে?",
      answerBn: "ওয়ারিশ সনদ ও নামজারির কাগজ তৈরি করুন। মালিকানা পরিষ্কার না হলে টাকা আটকে থাকতে পারে।",
    },
  ],
  sources: [SOURCES.acq],
  confirmWith: OFFICES.dc,
  related: ["land-deed-registration-time-limit-bangladesh", "inherited-property-partition-deed-bangladesh"],
};

export default body;
