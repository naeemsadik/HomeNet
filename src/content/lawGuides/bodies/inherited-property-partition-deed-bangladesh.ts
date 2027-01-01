import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- After an owner dies, the heirs own the property together until it is divided.
- The heirs can agree on a division and register a partition deed. The khatian is then corrected to match.
- A partition of inherited property must be registered.
- If one heir will not agree, a court can divide the property.

## Step by step

1. **Get the death certificate and succession certificate.** The local council or city office gives the list of heirs. Banks and some other bodies may ask for one from a court.
2. **Work out each share.** The shares depend on the family's personal law. Ask a lawyer, because small mistakes cause long disputes.
3. **Collect the papers.** You need the deed, the latest khatian and an up-to-date land tax receipt.
4. **Survey the land.** Have it measured and mark each share on a map.
5. **Write and register the partition deed.** All heirs sign (section 143B of the State Acquisition and Tenancy Act, and section 17 of the Registration Act).
6. **Apply for mutation** so each heir has a khatian and pays land tax separately.

## Children of a son or daughter who died earlier

For Muslim families, the Muslim Family Laws Ordinance 1961 says that if a son or daughter died before the parent, their children inherit the share their own parent would have received. Families often leave this out, and the partition is challenged later.

## Selling before the division

An heir can sell only their own share. Selling more than you own is land fraud under the 2023 Act, with up to 7 years in prison. A buyer should ask for the registered partition deed first.

## If the family cannot agree

Try a written settlement through elders, a lawyer or the local council. If that fails, any co-owner can file a partition case in the civil court. Until then, keep paying land tax and keep the receipts, so nobody's claim weakens.`,
  contentMarkdownBn: `## এক নজরে

- মালিক মারা গেলে ভাগ না হওয়া পর্যন্ত সব ওয়ারিশ একসঙ্গে মালিক।
- ওয়ারিশরা মিলে ভাগ ঠিক করে বণ্টননামা রেজিস্ট্রি করতে পারেন। এরপর সেই অনুযায়ী খতিয়ান সংশোধন হয়।
- ওয়ারিশি সম্পত্তির বণ্টননামা রেজিস্ট্রি করা বাধ্যতামূলক।
- একজন রাজি না হলে আদালত ভাগ করে দিতে পারে।

## ধাপে ধাপে

১. **মৃত্যুসনদ ও ওয়ারিশ সনদ নিন।** ইউনিয়ন পরিষদ, পৌরসভা বা সিটি করপোরেশন অফিস ওয়ারিশদের তালিকা দেয়। ব্যাংক বা অন্য কোথাও আদালতের সনদ চাইতে পারে।

২. **কার কত অংশ হিসাব করুন।** এটা পরিবারের ধর্মীয় আইনের ওপর নির্ভর করে। আইনজীবীকে দিয়ে দেখান, ছোট ভুলে বড় বিরোধ হয়।

৩. **কাগজ গোছান।** দলিল, সর্বশেষ খতিয়ান আর হালনাগাদ খাজনার রসিদ।

৪. **জমি মাপান।** নকশায় প্রত্যেকের অংশ চিহ্নিত করুন।

৫. **বণ্টননামা লিখে রেজিস্ট্রি করুন।** সব ওয়ারিশ সই করবেন (রাষ্ট্রীয় অধিগ্রহণ ও প্রজাস্বত্ব আইন, ধারা ১৪৩খ; রেজিস্ট্রেশন আইন, ধারা ১৭)।

৬. **নামজারির আবেদন করুন,** যাতে প্রত্যেকের আলাদা খতিয়ান ও খাজনা হয়।

## আগে মারা যাওয়া সন্তানের ছেলেমেয়ে

মুসলিম পারিবারিক আইন অধ্যাদেশ ১৯৬১ অনুযায়ী, মা বা বাবার আগে কোনো ছেলে বা মেয়ে মারা গেলে তাঁর সন্তানেরা সেই অংশ পান, যা তাঁদের মা বা বাবা বেঁচে থাকলে পেতেন। অনেক পরিবার এটা বাদ দেয়, পরে বণ্টন নিয়ে মামলা হয়।

## ভাগের আগে বিক্রি

একজন ওয়ারিশ শুধু নিজের অংশ বিক্রি করতে পারেন। বেশি বিক্রি করলে ২০২৩ সালের আইনে তা প্রতারণা, সাজা ৭ বছর পর্যন্ত জেল। ক্রেতার উচিত আগে রেজিস্ট্রি বণ্টননামা দেখা।

## পরিবারে একমত না হলে

মুরব্বি, আইনজীবী বা স্থানীয় পরিষদের মাধ্যমে লিখিত মীমাংসার চেষ্টা করুন। না হলে যেকোনো অংশীদার দেওয়ানি আদালতে বণ্টনের মামলা করতে পারেন। তত দিন খাজনা দিয়ে যান, রসিদ রাখুন, যাতে কারও দাবি দুর্বল না হয়।`,
  faq: [
    {
      question: "Does a partition deed have to be registered?",
      answer: "Yes. The Registration Act requires registration for the partition of inherited property.",
      questionBn: "বণ্টননামা কি রেজিস্ট্রি করতে হয়?",
      answerBn: "হ্যাঁ। রেজিস্ট্রেশন আইনে ওয়ারিশি সম্পত্তির বণ্টননামা রেজিস্ট্রি করা বাধ্যতামূলক।",
    },
    {
      question: "Can one heir sell inherited land without the others?",
      answer: "Only their own share. A buyer should be careful, because the other co-owners may have a right to buy that share.",
      questionBn: "একজন ওয়ারিশ কি অন্যদের ছাড়া জমি বিক্রি করতে পারেন?",
      answerBn: "শুধু নিজের অংশ। ক্রেতার সাবধান থাকা উচিত, কারণ অন্য শরিকদের সেই অংশ কেনার অধিকার থাকতে পারে।",
    },
    {
      question: "Do grandchildren inherit if their father died before the grandfather?",
      answer: "Under section 4 of the Muslim Family Laws Ordinance, yes. They receive the share their father would have had.",
      questionBn: "দাদার আগে বাবা মারা গেলে নাতি-নাতনি কি সম্পত্তি পায়?",
      answerBn: "মুসলিম পারিবারিক আইন অধ্যাদেশের ধারা ৪ অনুযায়ী পায়। বাবা বেঁচে থাকলে যতটুকু পেতেন, ততটুকু।",
    },
  ],
  sources: [SOURCES.sat, SOURCES.regact, SOURCES.mflo, SOURCES.landcrime],
  confirmWith: OFFICES.acland,
  related: ["pre-emption-right-co-sharer-land-bangladesh", "land-deed-registration-time-limit-bangladesh"],
};

export default body;
