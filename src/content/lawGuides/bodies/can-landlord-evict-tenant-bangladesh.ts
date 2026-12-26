import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- While a tenant pays the lawful rent in full and keeps to the agreement, a court cannot order eviction except for the reasons in section 18.
- The end of the agreed term is not a sufficient reason by itself. Neither is the sale of the house.
- The landlord's real need for the home is a valid reason, but it carries conditions.
- Late rent can cost a tenant this protection.

## Reasons the Act accepts

1. The tenant has broken certain duties of a lessee under the Transfer of Property Act.
2. The tenant sublet the home, or part of it, without the landlord's written consent.
3. The tenant is a nuisance to neighbours.
4. A home, or part of it, is being used for a commercial purpose.
5. The landlord genuinely needs the premises for building, rebuilding or their own use, or shows another reason that satisfies the court.

## The rent deadline that matters most

Pay by the date in your agreement. If the agreement has no date, pay within 15 days of the following month. A tenant who misses this can lose the protection of section 18. If the landlord will not accept the rent, do not simply hold on to it. Follow the steps in [what to do when a landlord refuses rent](/guides/landlord-refuses-rent-deposit-rent-controller).

## If the landlord's reason was not true

Suppose you left because the owner needed the home or planned to rebuild. The Act lets you apply for possession, compensation or both if:

- the owner did not start the work or move in within 2 months of your leaving, or
- the owner let the home to someone else within 6 months.

You must apply within 7 months of leaving.

## If someone tries to force you out

The Land Crime Prevention and Remedy Act 2023 also says a person in lawful possession cannot be removed without an order from a court or lawful authority. Keep your agreement, receipts and messages together. For threats or violence, contact the police. For the tenancy dispute, speak to a lawyer about the Rent Controller or the civil court.`,
  contentMarkdownBn: `## এক নজরে

- ভাড়াটিয়া যদি পুরো ভাড়া দেন আর চুক্তি মানেন, তবে ধারা ১৮-তে লেখা কারণ ছাড়া আদালত উচ্ছেদের আদেশ দিতে পারে না।
- শুধু চুক্তির মেয়াদ শেষ হয়েছে, এটা যথেষ্ট কারণ নয়। বাড়ি বিক্রি হয়ে গেছে, এটাও নয়।
- বাড়িওয়ালার সত্যিকারের প্রয়োজন গ্রহণযোগ্য কারণ, তবে তার শর্ত আছে।
- সময়মতো ভাড়া না দিলে এই সুরক্ষা হারাতে পারেন।

## আইন যেসব কারণ মানে

১. সম্পত্তি হস্তান্তর আইনে ভাড়াটিয়ার যেসব দায়িত্ব আছে, তার কয়েকটি ভাঙা।

২. বাড়িওয়ালার লিখিত সম্মতি ছাড়া বাসা বা তার অংশ সাবলেট দেওয়া।

৩. প্রতিবেশীদের জন্য উপদ্রব তৈরি করা।

৪. বাসা বা তার কোনো অংশ ব্যবসার কাজে ব্যবহার করা।

৫. নির্মাণ, পুনর্নির্মাণ বা নিজের থাকার জন্য বাড়িওয়ালার প্রকৃত প্রয়োজন, কিংবা আদালতের কাছে সন্তোষজনক অন্য কোনো কারণ।

## ভাড়া দেওয়ার যে সময়সীমা সবচেয়ে জরুরি

চুক্তিতে লেখা তারিখের মধ্যে ভাড়া দিন। চুক্তিতে তারিখ না থাকলে পরের মাসের ১৫ দিনের মধ্যে দিতে হবে। এটা না মানলে ধারা ১৮-এর সুরক্ষা চলে যেতে পারে। বাড়িওয়ালা ভাড়া নিতে না চাইলে টাকা হাতে নিয়ে বসে থাকবেন না। কী করবেন, দেখুন [বাড়িওয়ালা ভাড়া নিতে না চাইলে](/guides/landlord-refuses-rent-deposit-rent-controller)।

## বাড়িওয়ালার দেখানো কারণ সত্যি না হলে

ধরুন, বাড়িওয়ালা নিজে থাকবেন বা বাড়ি ভেঙে নতুন করে করবেন বলে আপনি বাসা ছাড়লেন। নিচের যেকোনোটি ঘটলে আপনি দখল ফেরত, ক্ষতিপূরণ বা দুটোই চেয়ে আবেদন করতে পারেন:

- বাসা ছাড়ার ২ মাসের মধ্যে তিনি কাজ শুরু করেননি বা নিজে ওঠেননি, অথবা
- ৬ মাসের মধ্যে অন্য কাউকে ভাড়া দিয়ে দিয়েছেন।

আবেদন করতে হবে বাসা ছাড়ার ৭ মাসের মধ্যে।

## কেউ জোর করে বের করতে চাইলে

ভূমি অপরাধ প্রতিরোধ ও প্রতিকার আইন ২০২৩-ও বলছে, আইনসম্মতভাবে দখলে থাকা কাউকে আদালত বা উপযুক্ত কর্তৃপক্ষের আদেশ ছাড়া উচ্ছেদ করা যাবে না। চুক্তি, রসিদ আর মেসেজ এক জায়গায় গুছিয়ে রাখুন। হুমকি বা মারধরের ঘটনা হলে পুলিশকে জানান। ভাড়ার বিরোধে ভাড়া নিয়ন্ত্রক না দেওয়ানি আদালত, কোথায় যাবেন, তা আইনজীবীর কাছ থেকে জেনে নিন।`,
  faq: [
    {
      question: "Can a landlord evict me because my agreement has ended?",
      answer: "Not for that reason alone, if you are ready to pay the lawful rent and keep to the terms. Section 18(2) of the 1991 Act says so.",
      questionBn: "চুক্তির মেয়াদ শেষ হলে কি বাড়িওয়ালা আমাকে তুলে দিতে পারেন?",
      answerBn: "শুধু এই কারণে পারেন না, যদি আপনি আইনসম্মত ভাড়া দিতে রাজি থাকেন আর শর্ত মেনে চলেন। ১৯৯১ সালের আইনের ধারা ১৮(২)-এ এটাই বলা আছে।",
    },
    {
      question: "The house was sold. Do I have to leave?",
      answer: "The sale by itself is not a sufficient reason for eviction under section 18(2). Ask the new owner in writing who should receive the rent, and keep paying on time.",
      questionBn: "বাড়ি বিক্রি হয়ে গেছে। আমাকে কি বাসা ছাড়তে হবে?",
      answerBn: "ধারা ১৮(২) অনুযায়ী শুধু বিক্রি হওয়া উচ্ছেদের যথেষ্ট কারণ নয়। ভাড়া এখন কাকে দেবেন, নতুন মালিকের কাছ থেকে তা লিখিতভাবে জেনে নিন এবং সময়মতো ভাড়া দিয়ে যান।",
    },
    {
      question: "Can I run a business from my rented flat?",
      answer: "Using a home, or any part of it, for a commercial purpose is one of the grounds for eviction in the Act. Get written consent and legal advice first.",
      questionBn: "ভাড়া বাসায় কি ব্যবসা চালানো যায়?",
      answerBn: "বাসা বা তার অংশ ব্যবসার কাজে ব্যবহার করা উচ্ছেদের একটি কারণ হিসেবে আইনে আছে। আগে লিখিত সম্মতি ও আইনি পরামর্শ নিন।",
    },
  ],
  sources: [SOURCES.rent, SOURCES.landcrime],
  confirmWith: OFFICES.rentctl,
  related: ["notice-to-vacate-house-bangladesh", "landlord-refuses-rent-deposit-rent-controller"],
};

export default body;
