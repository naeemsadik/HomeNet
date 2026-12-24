import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- A household found guilty of illegal gas use faces up to 3 months in prison, a fine of up to Tk 20,000, or both.
- The owner of the land, building or flat can also be fined for helping, encouraging or being involved.
- An owner has a defence if they did not know, or did all they could to stop it.

## The fines in the 2026 amendment

The Bangladesh Gas (Amendment) Act 2026 took effect on 10 April 2026.

| Who | First offence | Repeat |
| --- | --- | --- |
| Household customer | Up to 3 months or Tk 20,000, or both | 3 to 6 months and up to Tk 40,000 |
| Owner of the home | Up to Tk 10,000 | Up to Tk 20,000 |
| Commercial customer | Up to 6 months or Tk 40,000, or both | 6 months to 1 year and up to Tk 80,000 |
| Owner of commercial premises | Up to Tk 20,000 | Up to Tk 40,000 |

## If you are renting

1. Ask for the latest gas bill and the customer number.
2. Count the burners. Compare them with the number on the bill.
3. If the flat has no legal line, agree in writing that you will use LPG.
4. If you find an illegal line after moving in, tell the landlord in writing and ask for it to be closed.

## If you own the building

- Keep the connection papers and paid bills together.
- Do not let anyone extend a line to a new floor without the gas company's approval.
- Put a clause in the rental agreement that no one may change the gas line.
- Write to the gas company if you discover a line you did not allow. The letter helps to show that you tried to stop it.

## If you are buying a flat

Ask whether each flat has its own approved connection. "Gas available" in an advert may only mean there is a pipe in the wall. Get the answer in the sale agreement.`,
  contentMarkdownBn: `## এক নজরে

- অবৈধ গ্যাস ব্যবহারে দোষী গৃহস্থালি গ্রাহকের ৩ মাস পর্যন্ত জেল, ২০ হাজার টাকা পর্যন্ত জরিমানা, বা দুটোই।
- সহায়তা, উসকানি বা অন্যভাবে জড়িত থাকলে জমি, ভবন বা ফ্ল্যাটের মালিকেরও জরিমানা হতে পারে।
- মালিক না জানলে বা ঠেকানোর যথাসাধ্য চেষ্টা করলে, তা প্রমাণ করে দায় এড়াতে পারেন।

## ২০২৬ সালের সংশোধনীতে জরিমানা

বাংলাদেশ গ্যাস (সংশোধন) আইন, ২০২৬ কার্যকর হয়েছে ১০ এপ্রিল ২০২৬ থেকে।

| কে | প্রথমবার | আবার করলে |
| --- | --- | --- |
| গৃহস্থালি গ্রাহক | ৩ মাস পর্যন্ত জেল বা ২০ হাজার টাকা, বা দুটোই | ৩ থেকে ৬ মাস জেল এবং ৪০ হাজার টাকা পর্যন্ত |
| বাসার মালিক | ১০ হাজার টাকা পর্যন্ত | ২০ হাজার টাকা পর্যন্ত |
| বাণিজ্যিক গ্রাহক | ৬ মাস পর্যন্ত জেল বা ৪০ হাজার টাকা, বা দুটোই | ৬ মাস থেকে ১ বছর জেল এবং ৮০ হাজার টাকা পর্যন্ত |
| বাণিজ্যিক জায়গার মালিক | ২০ হাজার টাকা পর্যন্ত | ৪০ হাজার টাকা পর্যন্ত |

## বাসা ভাড়া নেওয়ার সময়

১. সর্বশেষ গ্যাস বিল ও গ্রাহক নম্বর দেখতে চান।

২. চুলা কয়টি গুনুন, বিলের সঙ্গে মেলান।

৩. বৈধ লাইন না থাকলে এলপিজি ব্যবহার করবেন, এটা চুক্তিতে লিখুন।

৪. ওঠার পর অবৈধ লাইন ধরা পড়লে বাড়িওয়ালাকে লিখিতভাবে জানিয়ে বন্ধ করতে বলুন।

## আপনি ভবনের মালিক হলে

- সংযোগের কাগজ ও পরিশোধ করা বিল একসঙ্গে রাখুন।
- গ্যাস কোম্পানির অনুমোদন ছাড়া কাউকে নতুন তলায় লাইন টানতে দেবেন না।
- কেউ গ্যাসের লাইন বদলাতে পারবেন না, ভাড়ার চুক্তিতে এই শর্ত রাখুন।
- আপনার অজান্তে কোনো লাইন পেলে গ্যাস কোম্পানিকে চিঠি দিন। ঠেকানোর চেষ্টা করেছেন, চিঠিটা তার প্রমাণ হিসেবে কাজে আসবে।

## ফ্ল্যাট কেনার সময়

প্রতিটি ফ্ল্যাটের আলাদা অনুমোদিত সংযোগ আছে কি না জিজ্ঞেস করুন। বিজ্ঞাপনে "গ্যাস আছে" মানে হয়তো দেয়ালে শুধু একটা পাইপ। উত্তরটা বিক্রির চুক্তিতে লিখিয়ে নিন।`,
  faq: [
    {
      question: "Can a landlord be fined for a tenant's illegal gas line?",
      answer: "Yes, if the landlord helped, encouraged or was involved. The 2026 amendment sets a fine of up to Tk 10,000 for a home, and Tk 20,000 if repeated. Not knowing, or trying to stop it, is a defence.",
      questionBn: "ভাড়াটিয়ার অবৈধ গ্যাস লাইনের জন্য কি বাড়িওয়ালার জরিমানা হতে পারে?",
      answerBn: "সহায়তা বা উসকানি দিলে কিংবা জড়িত থাকলে পারে। বাসার ক্ষেত্রে ১০ হাজার টাকা পর্যন্ত, আবার হলে ২০ হাজার। না জানা বা ঠেকানোর চেষ্টা প্রমাণ করতে পারলে দায় থাকে না।",
    },
    {
      question: "How do I check if a gas connection is legal?",
      answer: "Ask for the bill and customer number, then confirm them with the gas distribution company for the area.",
      questionBn: "গ্যাস সংযোগ বৈধ কি না কীভাবে বুঝব?",
      answerBn: "বিল ও গ্রাহক নম্বর নিন, তারপর এলাকার গ্যাস বিতরণ কোম্পানিতে মিলিয়ে দেখুন।",
    },
  ],
  sources: [SOURCES.gas26],
  confirmWith: OFFICES.gasco,
  related: ["landlord-cut-off-water-gas-electricity-repairs", "landlord-checklist-renting-out-flat-bangladesh"],
};

export default body;
