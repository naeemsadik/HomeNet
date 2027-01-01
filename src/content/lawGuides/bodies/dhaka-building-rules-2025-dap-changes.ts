import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- RAJUK's website lists new Dhaka Metropolitan Building Construction Rules 2025 (S.R.O. 469-Law/2025, 11 December 2025) and a revised Detailed Area Plan dated 14 December 2025.
- News reports before publication said many areas would be allowed taller buildings.
- We have not been able to read the full rules, so treat the area figures below as a guide, not as a final answer for your plot.

## What FAR means

FAR is the floor area ratio. It is the total floor space you can build, compared with the size of the plot. With a FAR of 3, a plot of 3 katha (2,160 square feet) could have about 6,480 square feet across all floors. Open space, road width and other rules can bring this down.

## What was reported

The Business Standard reported these changes before the final publication:

| Area | Earlier FAR | Reported FAR |
| --- | --- | --- |
| Mirpur | 2.8 | 3.4 |
| Mohammadpur | 2.7 | 3.4 |
| Khilgaon | 2 | 3.4 |

The report also says that leaving more open space on the plot could allow a taller building.

## Why it matters

- **Landowners:** the space you can build affects the value of your land and your share in a developer deal.
- **Flat buyers:** more flats on one plot means more people using the same lift, parking and water. Ask how many units there will be.
- **Neighbours:** a taller building next door changes light and air. You can ask RAJUK what has been approved.

## Before you sign or design

1. Ask RAJUK for the FAR and road width rule for your exact plot.
2. Ask which rules apply if your plan was submitted before December 2025.
3. Use a licensed architect who has the published gazette in hand.
4. Do not fix a price or a share on the basis of a newspaper table, including this one.`,
  contentMarkdownBn: `## এক নজরে

- রাজউকের ওয়েবসাইটে আছে ঢাকা মহানগর ইমারত নির্মাণ বিধিমালা ২০২৫ (এস.আর.ও. ৪৬৯-আইন/২০২৫, ১১ ডিসেম্বর ২০২৫) এবং ১৪ ডিসেম্বর ২০২৫ তারিখের সংশোধিত ড্যাপ।
- প্রকাশের আগের খবরে ছিল, অনেক এলাকায় আগের চেয়ে উঁচু ভবন করা যাবে।
- পুরো বিধিমালা আমরা পড়তে পারিনি। তাই নিচের অঙ্কগুলো ধারণার জন্য, আপনার প্লটের চূড়ান্ত উত্তর নয়।

## ফার মানে কী

ফার (FAR) হলো প্লটের মাপের তুলনায় সব তলা মিলিয়ে মোট কত জায়গা নির্মাণ করা যাবে। ফার ৩ হলে ৩ কাঠার প্লটে (২,১৬০ বর্গফুট) সব তলা মিলিয়ে প্রায় ৬,৪৮০ বর্গফুট করা যায়। খোলা জায়গা, রাস্তার প্রস্থ ও অন্য নিয়মে তা কমতে পারে।

## খবরে যা এসেছে

চূড়ান্ত প্রকাশের আগে দ্য বিজনেস স্ট্যান্ডার্ড এই পরিবর্তনের কথা জানায়:

| এলাকা | আগের ফার | খবরে নতুন ফার |
| --- | --- | --- |
| মিরপুর | ২.৮ | ৩.৪ |
| মোহাম্মদপুর | ২.৭ | ৩.৪ |
| খিলগাঁও | ২ | ৩.৪ |

প্লটে বেশি খোলা জায়গা ছাড়লে ভবন আরও উঁচু করা যেতে পারে, এ কথাও খবরে আছে।

## কেন জানা দরকার

- **জমির মালিক:** কতটা নির্মাণ করা যাবে, তার ওপর জমির দাম আর ডেভেলপারের সঙ্গে ভাগ নির্ভর করে।
- **ফ্ল্যাটের ক্রেতা:** এক প্লটে বেশি ফ্ল্যাট মানে একই লিফট, পার্কিং ও পানিতে বেশি মানুষ। মোট কয়টি ইউনিট, জিজ্ঞেস করুন।
- **প্রতিবেশী:** পাশে উঁচু ভবন হলে আলো-বাতাস বদলায়। কী অনুমোদন হয়েছে, রাজউকে জানতে চাইতে পারেন।

## সই বা নকশার আগে

১. আপনার প্লটের ফার ও রাস্তার প্রস্থের নিয়ম রাজউকে জেনে নিন।

২. ডিসেম্বর ২০২৫-এর আগে নকশা জমা দিয়ে থাকলে কোন বিধি খাটবে, জিজ্ঞেস করুন।

৩. প্রকাশিত গেজেট হাতে আছে এমন নিবন্ধিত স্থপতির সঙ্গে কাজ করুন।

৪. খবরের কাগজের ছক দেখে দাম বা অংশ ঠিক করবেন না, এই ছক দেখেও না।`,
  faq: [
    {
      question: "How many floors can I build in Mirpur?",
      answer: "It depends on your plot size, road width, open space and the FAR that RAJUK applies. Reports put the revised FAR at 3.4, but ask RAJUK for your exact plot.",
      questionBn: "মিরপুরে কয় তলা ভবন করা যাবে?",
      answerBn: "প্লটের মাপ, রাস্তার প্রস্থ, খোলা জায়গা আর রাজউকের ফারের ওপর নির্ভর করে। খবরে নতুন ফার ৩.৪ বলা হয়েছে, তবে নিজের প্লটের জন্য রাজউকে জেনে নিন।",
    },
    {
      question: "When did the new Dhaka building rules come out?",
      answer: "RAJUK lists them as S.R.O. 469-Law/2025, dated 11 December 2025.",
      questionBn: "ঢাকার নতুন ইমারত বিধিমালা কবে হয়েছে?",
      answerBn: "রাজউকের তালিকায় এটি এস.আর.ও. ৪৬৯-আইন/২০২৫, তারিখ ১১ ডিসেম্বর ২০২৫।",
    },
  ],
  sources: [SOURCES.rajukrules, SOURCES.tbsdap],
  confirmWith: OFFICES.rajuk,
  related: ["rajuk-act-2026-what-changed", "landowner-developer-joint-venture-agreement"],
};

export default body;
