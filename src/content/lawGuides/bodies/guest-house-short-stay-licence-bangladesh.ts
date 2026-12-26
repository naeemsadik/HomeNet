import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- The Bangladesh Hotel and Restaurant Act 2014 covers businesses that give guests a place to stay for money. Guest houses, motels, resorts and rest houses are included, whatever name they use.
- Such a business needs a registration certificate and then a licence.
- The licence lasts 3 years and can be renewed.
- Running without it can bring up to 6 months in prison or a fine of up to Tk 2 lakh.

## Who gives the licence

The Deputy Commissioner of the district is the registrar and also acts as the controller under the Act. Start at the DC office where the property stands.

## Is one spare room covered?

This is not clear. The Act speaks of a "business establishment" and does not mention home-sharing or online bookings by name. We have not found an official answer for a family that lets one room now and then. Ask the DC office in writing and keep the reply.

## Check these as well

- Your lease or building rules may not allow short stays.
- Using a rented home for business is a ground for eviction under the 1991 rent law.
- The income is taxable.
- Local rules on trade licences and fire safety may apply.

## Guest records and safety

Keep a copy of each guest's NID or passport, share emergency numbers, and make sure exits and fire equipment work. The first two are practical suggestions from HomeNet. The Act also says a guest cannot be removed unfairly.`,
  contentMarkdownBn: `## এক নজরে

- টাকার বিনিময়ে অতিথি রাখার ব্যবসা বাংলাদেশ হোটেল ও রেস্তোরাঁ আইন ২০১৪-এর মধ্যে পড়ে। গেস্ট হাউস, মোটেল, রিসোর্ট, রেস্ট হাউস, নাম যা-ই হোক।
- আগে নিবন্ধন সনদ, তারপর লাইসেন্স নিতে হয়।
- লাইসেন্সের মেয়াদ ৩ বছর, নবায়ন করা যায়।
- লাইসেন্স ছাড়া চালালে ৬ মাস পর্যন্ত জেল বা ২ লাখ টাকা পর্যন্ত জরিমানা।

## কে দেয়

জেলার জেলা প্রশাসক নিবন্ধক, আইনে নিয়ন্ত্রকের দায়িত্বও তাঁর। যে জেলায় সম্পত্তি, সেখানকার ডিসি অফিস থেকে শুরু করুন।

## একটা বাড়তি ঘর ভাড়া দিলেও কি লাগবে?

এটা পরিষ্কার নয়। আইনে "ব্যবসায়িক প্রতিষ্ঠান" বলা আছে, হোম-শেয়ারিং বা অনলাইন বুকিংয়ের কথা আলাদা করে নেই। মাঝেমধ্যে একটা ঘর ভাড়া দেওয়া পরিবারের জন্য কী নিয়ম, তার সরকারি ব্যাখ্যা আমরা পাইনি। ডিসি অফিসে লিখিতভাবে জিজ্ঞেস করুন, উত্তরটা রেখে দিন।

## এগুলোও দেখে নিন

- আপনার ভাড়ার চুক্তি বা ভবনের নিয়মে শর্ট স্টে নিষেধ থাকতে পারে।
- ভাড়া বাসা ব্যবসার কাজে ব্যবহার ১৯৯১ সালের আইনে উচ্ছেদের একটি কারণ।
- এই আয়ে কর দিতে হয়।
- ট্রেড লাইসেন্স ও অগ্নিনিরাপত্তার স্থানীয় নিয়ম খাটতে পারে।

## অতিথির তথ্য ও নিরাপত্তা

প্রত্যেক অতিথির এনআইডি বা পাসপোর্টের কপি রাখুন, জরুরি নম্বর দিন, বের হওয়ার পথ আর আগুন নেভানোর সরঞ্জাম ঠিক রাখুন। প্রথম দুটি হোমনেটের পরামর্শ। আইনে আরও আছে, অতিথিকে অন্যায়ভাবে বের করে দেওয়া যাবে না।`,
  faq: [
    {
      question: "Does a guest house need a licence in Bangladesh?",
      answer: "Yes. The 2014 Act includes guest houses, motels, resorts and rest houses, and asks for registration and a licence.",
      questionBn: "গেস্ট হাউসের কি লাইসেন্স লাগে?",
      answerBn: "হ্যাঁ। ২০১৪ সালের আইনে গেস্ট হাউস, মোটেল, রিসোর্ট ও রেস্ট হাউস আছে। নিবন্ধন ও লাইসেন্স দুটোই লাগে।",
    },
    {
      question: "How long does the licence last?",
      answer: "3 years, and it can be renewed.",
      questionBn: "লাইসেন্সের মেয়াদ কত?",
      answerBn: "৩ বছর, এরপর নবায়ন করা যায়।",
    },
  ],
  sources: [SOURCES.hotel],
  confirmWith: OFFICES.dc,
  related: ["landlord-checklist-renting-out-flat-bangladesh", "building-without-approved-plan-fire-clearance"],
};

export default body;
