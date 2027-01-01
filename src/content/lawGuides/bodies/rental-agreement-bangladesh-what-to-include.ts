import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- Put the agreement in writing, even with someone you know.
- A lease for more than one year, from year to year, or with a yearly rent must be made by a registered document signed by both sides.
- A shorter tenancy can be oral if the tenant takes possession, but it is much harder to prove.
- A clause that goes against the 1991 rent law will not protect either side.

## Clauses to include

1. Full names, NID numbers and permanent addresses of both sides
2. Exact address, flat number, parking and rooftop use
3. Start date and length of the tenancy
4. Monthly rent, due date and how it is paid
5. Service charge, gas, water and electricity: who pays what
6. Advance: the amount and how it will be adjusted or returned
7. When and how the rent can change
8. Who does which repairs, and how soon
9. Notice period for leaving, for both sides
10. Rules on subletting, guests and business use
11. A list of fittings and their condition, with photos
12. Signatures of both sides and witnesses

## Stamp paper

A guide by Ariful Islam in The Business Standard advises writing the agreement on non-judicial stamp paper worth Tk 300. It also advises stating the number of pages and who keeps the original. Stamp duty can change, so ask the stamp vendor or your lawyer about the current amount.

## Things the law already decides

The Transfer of Property Act 1882 fills some gaps when an agreement says nothing. The landlord must tell the tenant about hidden defects and let them live in peace. The tenant must pay on time, use the home only for its purpose, allow inspection, and return it in good condition apart from normal wear and tear.

## Clauses to question before signing

- "No receipt will be given"
- "The landlord can cancel at any time without notice"
- "The advance will not be returned for any reason"
- Blank spaces for the rent, dates or names`,
  contentMarkdownBn: `## এক নজরে

- চেনা মানুষ হলেও চুক্তি লিখিত করুন।
- এক বছরের বেশি মেয়াদ, বছর-বছর চলা বা বার্ষিক ভাড়ার ইজারা দুই পক্ষের সই করা রেজিস্ট্রি দলিলে করতে হয়।
- কম মেয়াদের ভাড়া মুখের কথায়ও হতে পারে, যদি ভাড়াটিয়া দখল পান। তবে পরে প্রমাণ করা অনেক কঠিন।
- ১৯৯১ সালের ভাড়া আইনের বিরুদ্ধে যায় এমন শর্ত কাউকেই সুরক্ষা দেবে না।

## যেসব শর্ত রাখবেন

১. দুই পক্ষের পুরো নাম, এনআইডি নম্বর ও স্থায়ী ঠিকানা

২. বাসার সঠিক ঠিকানা, ফ্ল্যাট নম্বর, পার্কিং ও ছাদ ব্যবহার

৩. শুরুর তারিখ ও মেয়াদ

৪. মাসিক ভাড়া, দেওয়ার শেষ তারিখ ও উপায়

৫. সার্ভিস চার্জ, গ্যাস, পানি, বিদ্যুৎ: কোনটা কে দেবেন

৬. অগ্রিমের অঙ্ক এবং কীভাবে সমন্বয় বা ফেরত হবে

৭. ভাড়া কখন, কীভাবে বদলাবে

৮. কোন মেরামত কে করবেন, কত দিনে

৯. বাসা ছাড়ার নোটিশ, দুই পক্ষের জন্যই

১০. সাবলেট, অতিথি ও ব্যবসায়িক ব্যবহারের নিয়ম

১১. ফিটিংসের তালিকা ও অবস্থা, ছবিসহ

১২. দুই পক্ষ ও সাক্ষীদের সই

## স্ট্যাম্প কত টাকার

দ্য বিজনেস স্ট্যান্ডার্ডে আরিফুল ইসলামের লেখায় ৩০০ টাকার নন-জুডিশিয়াল স্ট্যাম্পে চুক্তি করার পরামর্শ আছে। মোট কত পৃষ্ঠা আর মূল কপি কার কাছে থাকবে, সেটাও লিখে রাখতে বলা হয়েছে। স্ট্যাম্পের হার বদলাতে পারে, তাই এখনকার অঙ্ক ভেন্ডার বা আইনজীবীর কাছ থেকে জেনে নিন।

## চুক্তিতে না থাকলেও আইন যা বলে

চুক্তিতে কিছু লেখা না থাকলে সম্পত্তি হস্তান্তর আইন ১৮৮২-এর কিছু নিয়ম খাটে। বাসার লুকানো ত্রুটি জানানো এবং ভাড়াটিয়াকে শান্তিতে থাকতে দেওয়া বাড়িওয়ালার দায়িত্ব। আর ভাড়াটিয়ার দায়িত্ব সময়মতো ভাড়া দেওয়া, যে কাজে নেওয়া সে কাজেই ব্যবহার করা, পরিদর্শন করতে দেওয়া এবং স্বাভাবিক ক্ষয় বাদে ভালো অবস্থায় বাসা ফেরত দেওয়া।

## সইয়ের আগে যে শর্তে থামবেন

- "কোনো রসিদ দেওয়া হবে না"
- "বাড়িওয়ালা যেকোনো সময় নোটিশ ছাড়া বাতিল করতে পারবেন"
- "অগ্রিম কোনো অবস্থাতেই ফেরত হবে না"
- ভাড়া, তারিখ বা নামের জায়গা ফাঁকা রাখা`,
  faq: [
    {
      question: "Does a rental agreement have to be registered?",
      answer: "Yes, if the lease is for more than one year, runs from year to year, or reserves a yearly rent. Shorter tenancies do not need registration, but keep them in writing.",
      questionBn: "ভাড়ার চুক্তি কি রেজিস্ট্রি করতে হয়?",
      answerBn: "মেয়াদ এক বছরের বেশি হলে, বছর-বছর চললে বা বার্ষিক ভাড়া ঠিক হলে করতে হয়। কম মেয়াদে রেজিস্ট্রি লাগে না, তবে লিখিত রাখুন।",
    },
    {
      question: "Is a verbal rental agreement valid?",
      answer: "A short tenancy can be oral when the tenant takes possession. The problem is proof, so keep receipts and messages.",
      questionBn: "মুখের কথায় ভাড়ার চুক্তি কি বৈধ?",
      answerBn: "ভাড়াটিয়া দখল পেলে কম মেয়াদের ভাড়া মুখের কথায়ও হতে পারে। সমস্যা প্রমাণে, তাই রসিদ আর মেসেজ রাখুন।",
    },
    {
      question: "Who should keep the original agreement?",
      answer: "Make two signed originals so each side has one. If there is only one, write in it who keeps the original and give the other side a copy.",
      questionBn: "মূল চুক্তিপত্র কার কাছে থাকবে?",
      answerBn: "দুটি সই করা মূল কপি করলে দুজনের কাছেই থাকবে। একটি হলে কার কাছে থাকবে তা চুক্তিতে লিখুন এবং অন্যজনকে ফটোকপি দিন।",
    },
  ],
  sources: [SOURCES.tpa, SOURCES.regact, SOURCES.rent, SOURCES.tbsagree],
  confirmWith: OFFICES.lawyer,
  related: ["notice-to-vacate-house-bangladesh", "landlord-checklist-renting-out-flat-bangladesh"],
};

export default body;
