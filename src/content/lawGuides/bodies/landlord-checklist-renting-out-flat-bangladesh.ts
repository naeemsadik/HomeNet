import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

A good tenancy starts before the keys change hands. This list puts the landlord's main legal duties next to simple habits that prevent disputes. The habits are practical suggestions from HomeNet. The legal duties come from the sources below.

## Before you advertise

- Fix leaks, wiring, locks and gas fittings.
- Tell the tenant about hidden defects you know of. The Transfer of Property Act 1882 expects this.
- Compare rents for similar flats nearby.
- Decide the total monthly cost, including the service charge, and say it in the advert.

## Before you choose a tenant

- See the original NID and keep a copy with the tenant's permission.
- Ask about work, family size and why they are moving.
- Speak to the previous landlord if you can.
- In Dhaka, have the police CIMS form filled in.

## When you sign

- Use a written agreement and give the tenant a signed copy.
- Remember the advance rule: more than one month needs the Rent Controller's approval under the 1991 Act. The Act does not allow a deposit or salami.
- List the fittings, with photos and meter readings.
- Agree in writing how and when the rent can change.

## During the tenancy

- Give a signed receipt every time.
- Deal with repairs quickly and in writing.
- Never cut off water, gas or power to settle a dispute. It is an offence under the 1991 Act.
- Ask before you visit.

## Tax and records

Rent is taxable income. If the tenant is a company or another body named in the tax law, it may have to deduct 10% from the rent and pay it to the government. Keep the deduction certificates. More in [tax on rental income](/guides/rental-income-tax-bangladesh).`,
  contentMarkdownBn: `## এক নজরে

ভালো ভাড়াটিয়া-সম্পর্ক শুরু হয় চাবি দেওয়ার আগেই। এখানে বাড়িওয়ালার মূল আইনি দায়িত্বের পাশাপাশি ঝামেলা এড়ানোর কিছু সহজ অভ্যাস দেওয়া হলো। অভ্যাসগুলো হোমনেটের পরামর্শ, আইনি দায়িত্বগুলো নিচের সূত্র থেকে নেওয়া।

## বিজ্ঞাপন দেওয়ার আগে

- পানির লিক, তার, তালা আর গ্যাসের ফিটিংস ঠিক করুন।
- জানা কোনো লুকানো ত্রুটি থাকলে ভাড়াটিয়াকে বলুন। সম্পত্তি হস্তান্তর আইন ১৮৮২ সেটাই চায়।
- আশপাশের একই রকম ফ্ল্যাটের ভাড়া দেখুন।
- সার্ভিস চার্জসহ মাসে মোট কত, আগে ঠিক করে বিজ্ঞাপনেই লিখুন।

## ভাড়াটিয়া বাছাইয়ের সময়

- মূল এনআইডি দেখুন, অনুমতি নিয়ে কপি রাখুন।
- পেশা, পরিবারের সদস্য আর বাসা বদলের কারণ জেনে নিন।
- পারলে আগের বাড়িওয়ালার সঙ্গে কথা বলুন।
- ঢাকায় হলে থানার সিআইএমএস ফরম পূরণ করিয়ে নিন।

## চুক্তির সময়

- লিখিত চুক্তি করুন, ভাড়াটিয়াকে সই করা কপি দিন।
- অগ্রিমের নিয়ম মনে রাখুন: ১৯৯১ সালের আইনে এক মাসের বেশি নিতে নিয়ন্ত্রকের অনুমোদন লাগে। জামানত বা সালামি নেওয়া যায় না।
- ছবি ও মিটারের রিডিংসহ ফিটিংসের তালিকা করুন।
- ভাড়া কবে, কীভাবে বাড়বে তা লিখে নিন।

## ভাড়া চলার সময়

- প্রতিবার সই করা রসিদ দিন।
- মেরামতের কাজ দ্রুত করুন, লিখে রাখুন।
- ঝগড়া মেটাতে পানি, গ্যাস বা বিদ্যুৎ কখনো বন্ধ করবেন না। ১৯৯১ সালের আইনে এটা অপরাধ।
- বাসায় যাওয়ার আগে জানিয়ে যান।

## কর ও হিসাব

ভাড়া করযোগ্য আয়। ভাড়াটিয়া কোম্পানি বা কর আইনে লেখা অন্য কোনো প্রতিষ্ঠান হলে তাদের ভাড়া থেকে ১০ শতাংশ কেটে সরকারকে দিতে হতে পারে। কাটার সনদ রেখে দিন। বিস্তারিত: [ভাড়ার আয়ে কর](/guides/rental-income-tax-bangladesh)।`,
  faq: [
    {
      question: "What papers should I take from a tenant?",
      answer: "A copy of the NID, a photo, contact details and a signed agreement. In Dhaka, the police CIMS form as well.",
      questionBn: "ভাড়াটিয়ার কাছ থেকে কী কী কাগজ নেব?",
      answerBn: "এনআইডির কপি, ছবি, যোগাযোগের তথ্য আর সই করা চুক্তি। ঢাকায় হলে থানার সিআইএমএস ফরমও।",
    },
    {
      question: "Can I take a security deposit?",
      answer: "The House Rent Control Act 1991 does not allow a premium, salami or security deposit. Advance rent above one month needs the Rent Controller's approval.",
      questionBn: "জামানত নেওয়া যায় কি?",
      answerBn: "বাড়ি ভাড়া নিয়ন্ত্রণ আইন ১৯৯১-এ সালামি, প্রিমিয়াম বা জামানত নেওয়ার সুযোগ নেই। এক মাসের বেশি অগ্রিম নিতে নিয়ন্ত্রকের অনুমোদন লাগে।",
    },
    {
      question: "Is rent collected from a flat taxable?",
      answer: "Yes. It counts as rental income under the Income Tax Act 2023, after the deductions the Act allows.",
      questionBn: "ফ্ল্যাটের ভাড়ার ওপর কি কর দিতে হয়?",
      answerBn: "হ্যাঁ। আয়কর আইন ২০২৩-এ অনুমোদিত খরচ বাদ দিয়ে বাকিটা ভাড়া থেকে আয় হিসেবে গণ্য হয়।",
    },
  ],
  sources: [SOURCES.rent, SOURCES.tpa, SOURCES.tbscims, SOURCES.ita],
  confirmWith: OFFICES.lawyer,
  related: ["rental-agreement-bangladesh-what-to-include", "rental-income-tax-bangladesh"],
};

export default body;
