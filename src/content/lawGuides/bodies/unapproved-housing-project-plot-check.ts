import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- A project must be approved before the developer advertises or sells a single plot.
- A signboard, an office and a brochure do not prove approval.
- Check the approval yourself with RAJUK or your local authority, not through the seller's staff.

## Why this check comes first

An investigation by Rezaul Karim in The Business Standard describes how buyers paid for plots in a project near Purbachal that RAJUK later shut down. One buyer said he had been shown fake approvals from 17 organisations. RAJUK's chairman told the paper that 54 illegal private projects had been closed since 2010. The report is a few years old, so the numbers may have changed. The lesson has not.

## Papers to ask for

1. The developer's registration certificate
2. The project approval, with memo number and date
3. The approved layout, showing your plot number, roads and open space
4. Deeds and the latest khatian for the land under your plot
5. Up-to-date land tax receipts
6. If the seller is not the landowner, the registered agreement or power of attorney

Then take the memo number to the authority that issued it and ask whether it is genuine and covers your plot.

## Warning signs

- "Approval is in process"
- The seller owns only part of the land in the layout
- The plot is under water, on farmland or in a flood-flow area
- Pressure to pay cash today for a special price
- Only photocopies, never originals

## What the law says

Under the 2010 Act, running or advertising an unregistered or unapproved project can bring up to 2 years in prison or a fine of up to Tk 10 lakh. The farmland law of 2026 also bars commercial housing on farmland and water bodies. If the land cannot legally be built on, a deed alone will not give you a home.`,
  contentMarkdownBn: `## এক নজরে

- একটি প্লটও বিজ্ঞাপন দেওয়া বা বিক্রির আগে প্রকল্পের অনুমোদন লাগে।
- সাইনবোর্ড, অফিস আর ব্রোশিওর অনুমোদনের প্রমাণ নয়।
- বিক্রেতার লোকের কথায় নয়, রাজউক বা স্থানীয় কর্তৃপক্ষের কাছে গিয়ে নিজে যাচাই করুন।

## এই যাচাই কেন সবার আগে

দ্য বিজনেস স্ট্যান্ডার্ডে রেজাউল করিমের অনুসন্ধানে আছে, পূর্বাচলের কাছে একটি প্রকল্পে মানুষ প্লটের টাকা দেওয়ার পর রাজউক প্রকল্পটি বন্ধ করে দেয়। এক ক্রেতা বলেছেন, তাঁকে ১৭টি প্রতিষ্ঠানের ভুয়া অনুমোদন দেখানো হয়েছিল। রাজউকের চেয়ারম্যান পত্রিকাটিকে জানান, ২০১০ সাল থেকে ৫৪টি অবৈধ বেসরকারি প্রকল্প বন্ধ করা হয়েছে। প্রতিবেদনটি কয়েক বছর আগের, সংখ্যা বদলে থাকতে পারে। শিক্ষাটা বদলায়নি।

## যেসব কাগজ চাইবেন

১. ডেভেলপারের নিবন্ধন সনদ

২. প্রকল্পের অনুমোদন, স্মারক নম্বর ও তারিখসহ

৩. অনুমোদিত লে-আউট, যেখানে আপনার প্লট, রাস্তা ও খোলা জায়গা দেখা যায়

৪. আপনার প্লটের জমির দলিল ও সর্বশেষ খতিয়ান

৫. হালনাগাদ খাজনার রসিদ

৬. বিক্রেতা জমির মালিক না হলে রেজিস্ট্রি করা চুক্তি বা আমমোক্তারনামা

এরপর স্মারক নম্বর নিয়ে যে কর্তৃপক্ষ অনুমোদন দিয়েছে সেখানে যান। জেনে নিন সেটা আসল কি না, আপনার প্লট তার ভেতরে কি না।

## যেসব লক্ষণে থামবেন

- "অনুমোদন প্রক্রিয়াধীন"
- লে-আউটের জমির একটা অংশই কেবল বিক্রেতার
- প্লট পানির নিচে, ফসলি জমিতে বা বন্যাপ্রবাহ এলাকায়
- বিশেষ দামের কথা বলে আজই নগদ দিতে চাপ
- শুধু ফটোকপি, মূল কাগজ কখনো দেখায় না

## আইনে কী আছে

২০১০ সালের আইনে নিবন্ধন বা অনুমোদন ছাড়া প্রকল্প চালানো বা বিজ্ঞাপন দেওয়ার সাজা ২ বছর পর্যন্ত জেল বা ১০ লাখ টাকা পর্যন্ত জরিমানা। ২০২৬ সালের কৃষিভূমি সুরক্ষা আইনেও ফসলি জমি ও জলাশয়ে বাণিজ্যিক আবাসন নিষিদ্ধ। যে জমিতে আইনত বাড়ি করা যায় না, সেখানে শুধু দলিল দিয়ে বাড়ি হবে না।`,
  faq: [
    {
      question: "How do I check if a housing project is approved?",
      answer: "Take the approval memo number to RAJUK, or the authority for the area, and ask them to confirm it and your plot number.",
      questionBn: "হাউজিং প্রকল্প অনুমোদিত কি না কীভাবে জানব?",
      answerBn: "অনুমোদনের স্মারক নম্বর নিয়ে রাজউক বা এলাকার কর্তৃপক্ষের কাছে যান। অনুমোদন আর আপনার প্লট নম্বর দুটোই মিলিয়ে নিন।",
    },
    {
      question: "Is it safe to buy if approval is in process?",
      answer: "The Act does not allow sales before approval, so wait until it is granted and you have checked it.",
      questionBn: "অনুমোদন প্রক্রিয়াধীন থাকলে কেনা কি নিরাপদ?",
      answerBn: "অনুমোদনের আগে বিক্রি আইনে নিষেধ। তাই অনুমোদন হওয়া এবং নিজে যাচাই করা পর্যন্ত অপেক্ষা করুন।",
    },
  ],
  sources: [SOURCES.rea, SOURCES.tbsrogue, SOURCES.rajukact, SOURCES.farmland],
  confirmWith: OFFICES.rajuk,
  related: ["developer-flat-buyer-rights-real-estate-act-2010", "property-fraud-bangladesh-how-to-avoid"],
};

export default body;
