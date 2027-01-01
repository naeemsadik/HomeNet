import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- Occupying land illegally is a crime with up to 2 years in prison and a fine (section 7).
- A person removed from their land can apply to the Executive Magistrate to get possession back (section 8). The Act says this should be decided within 3 months.
- This route is closed while a civil case on the same matter is pending.
- You need proof of ownership or lawful possession.

## What to do first

1. Do not fight for possession on the spot. It can turn you into the accused.
2. Take photos and video, and write down dates and witnesses.
3. Gather the deed, latest khatian, land tax receipts and any old bills for the address.
4. File a general diary (GD) or complaint with the police if there are threats.
5. See a lawyer before you file anywhere. A civil case filed first can block the faster route under section 8.

## Other offences in the Act

| Act | Punishment |
| --- | --- |
| Damaging or moving a boundary | Up to 2 years and a fine |
| Occupying public land | Up to 2 years and a fine |
| Filling or changing public land illegally | Up to 2 years and a fine |
| Cutting farm topsoil without the Deputy Commissioner's permission | Up to 2 years and a fine |
| Taking the full price but not giving possession | Up to 2 years and a fine |
| Helping someone do any of these | Same as the main offence |
| Doing it again | Double |

There is an exception for limited soil cutting on your own homestead. The Act says trials should finish within 180 days. The court can also order compensation.

## Tenants are protected too

The Act says nobody in lawful possession can be removed without an order from a court or lawful authority. This applies to owners and also to people who hold the land lawfully.

## Preventing the problem

Visit the land, keep the boundary marked, pay land tax each year and keep the khatian in your name. Empty plots with old records are the easiest targets. If you live abroad, ask a trusted person to visit and send dated photos.`,
  contentMarkdownBn: `## এক নজরে

- অবৈধভাবে জমি দখল অপরাধ, সাজা ২ বছর পর্যন্ত জেল ও জরিমানা (ধারা ৭)।
- যাঁকে উচ্ছেদ করা হয়েছে, তিনি দখল ফেরত চেয়ে এক্সিকিউটিভ ম্যাজিস্ট্রেটের কাছে আবেদন করতে পারেন (ধারা ৮)। আইনে ৩ মাসের মধ্যে নিষ্পত্তির কথা আছে।
- একই বিষয়ে দেওয়ানি মামলা চললে এই পথ বন্ধ থাকে।
- মালিকানা বা বৈধ দখলের প্রমাণ লাগবে।

## প্রথমেই যা করবেন

১. ঘটনাস্থলে মারামারিতে যাবেন না। উল্টো আপনিই আসামি হতে পারেন।

২. ছবি ও ভিডিও তুলুন, তারিখ আর সাক্ষীর নাম লিখুন।

৩. দলিল, সর্বশেষ খতিয়ান, খাজনার রসিদ আর ওই ঠিকানার পুরোনো বিল গোছান।

৪. হুমকি থাকলে থানায় জিডি বা অভিযোগ করুন।

৫. কোথাও মামলা করার আগে আইনজীবীর সঙ্গে কথা বলুন। আগে দেওয়ানি মামলা করলে ধারা ৮-এর দ্রুত পথ আটকে যেতে পারে।

## আইনের অন্য অপরাধ

| কাজ | সাজা |
| --- | --- |
| সীমানা নষ্ট করা বা সরানো | ২ বছর পর্যন্ত জেল ও জরিমানা |
| সরকারি জমি দখল | ২ বছর পর্যন্ত জেল ও জরিমানা |
| সরকারি জমি অবৈধ ভরাট বা পরিবর্তন | ২ বছর পর্যন্ত জেল ও জরিমানা |
| জেলা প্রশাসকের অনুমতি ছাড়া ফসলি জমির ওপরের মাটি কাটা | ২ বছর পর্যন্ত জেল ও জরিমানা |
| পুরো দাম নিয়ে দখল না দেওয়া | ২ বছর পর্যন্ত জেল ও জরিমানা |
| এসব কাজে সহায়তা | মূল অপরাধের সমান |
| আবার করা | দ্বিগুণ |

নিজের বসতভিটায় সীমিত মাটি কাটার ছাড় আছে। ১৮০ দিনে বিচার শেষ করার কথা আইনে আছে। আদালত ক্ষতিপূরণের আদেশও দিতে পারে।

## দখলে থাকা অন্যদের সুরক্ষা

আইনসম্মতভাবে দখলে থাকা কাউকে আদালত বা উপযুক্ত কর্তৃপক্ষের আদেশ ছাড়া উচ্ছেদ করা যাবে না। শুধু মালিক নন, বৈধভাবে দখলে থাকা অন্যরাও এই সুরক্ষা পান।

## সমস্যা এড়াতে

মাঝেমধ্যে জমি দেখতে যান, সীমানা চিহ্নিত রাখুন, প্রতিবছর খাজনা দিন, খতিয়ান নিজের নামে রাখুন। পুরোনো রেকর্ডের খালি জমিই সহজ লক্ষ্য। বিদেশে থাকলে বিশ্বস্ত কাউকে দিয়ে দেখান, তারিখসহ ছবি চান।`,
  faq: [
    {
      question: "Where do I complain about illegal possession of land?",
      answer: "You can apply to the Executive Magistrate under section 8 of the 2023 Act, unless a civil case on the same matter is pending. Threats and violence go to the police.",
      questionBn: "জমি বেদখল হলে কোথায় অভিযোগ করব?",
      answerBn: "২০২৩ সালের আইনের ধারা ৮-এ এক্সিকিউটিভ ম্যাজিস্ট্রেটের কাছে আবেদন করা যায়, যদি একই বিষয়ে দেওয়ানি মামলা না চলে। হুমকি বা মারধর হলে থানায় যান।",
    },
    {
      question: "What is the punishment for illegal land occupation?",
      answer: "Up to 2 years in prison and a fine.",
      questionBn: "অবৈধ দখলের সাজা কী?",
      answerBn: "২ বছর পর্যন্ত জেল ও জরিমানা।",
    },
  ],
  sources: [SOURCES.landcrime],
  confirmWith: OFFICES.dc,
  related: ["property-fraud-bangladesh-how-to-avoid", "can-landlord-evict-tenant-bangladesh"],
};

export default body;
