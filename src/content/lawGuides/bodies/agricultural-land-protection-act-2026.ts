import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- The Act came into force in April 2026. It covers the country except the three hill districts.
- Farmland that grows two or more crops a year cannot be used for non-farm purposes.
- You may build your own home on your own farmland, but only with permission.
- Commercial housing on farmland and water bodies is not allowed.
- Buying, selling or moving topsoil from farmland is restricted.

## What you can and cannot do

| Plan | Position under the Act |
| --- | --- |
| A family home, prayer place, graveyard, storehouse or family pond on your own farmland | Possible with permission (section 10) |
| Building without permission | An officer can order you to remove it (section 10) |
| Housing project on farmland or a water body | Not allowed |
| Using two, three or four crop land for other purposes | Not allowed, with narrow national exceptions (section 7) |
| Changing the zone of other land | Needs approval (section 11) |

The Act allows a home on your own farmland under section 10 "despite other sections". How this will work for land with several crops a year depends on the rules, so ask in writing before you spend money.

## Zoning maps

The government will publish land zoning maps. If the draft shows your land in the wrong zone, you can object to the Deputy Commissioner within 30 working days, and appeal within 30 days after that. Look at the draft for your area when it appears.

## Checks before you buy

1. Look at the land class in the khatian. Then see what is really growing there.
2. Ask the upazila land office about the zoning map.
3. Ask neighbours how many crops the land gives in a year.
4. Do not trust a seller who says "the class will be changed later". Changing it needs approval.
5. Put a condition in the agreement that the advance comes back if building permission is refused.

## Penalties

The Act lists punishments in a schedule. That schedule could not be read on the official page when we checked, so we do not quote amounts here. Fines for a company are double.`,
  contentMarkdownBn: `## এক নজরে

- আইনটি এপ্রিল ২০২৬ থেকে চালু। তিন পার্বত্য জেলা বাদে সারা দেশে খাটে।
- বছরে দুই বা তার বেশি ফসল হয় এমন জমি অকৃষি কাজে ব্যবহার করা যাবে না।
- নিজের কৃষিজমিতে নিজের বাড়ি করা যায়, তবে অনুমতি নিয়ে।
- কৃষিজমি ও জলাশয়ে বাণিজ্যিক আবাসন করা যাবে না।
- কৃষিজমির ওপরের মাটি কেনাবেচা ও সরানোয় বিধিনিষেধ আছে।

## কী করা যাবে, কী যাবে না

| কাজ | আইনে অবস্থান |
| --- | --- |
| নিজের কৃষিজমিতে বসতবাড়ি, উপাসনালয়, কবরস্থান, গুদামঘর বা পারিবারিক পুকুর | অনুমতি নিয়ে করা যায় (ধারা ১০) |
| অনুমতি ছাড়া নির্মাণ | কর্মকর্তা সরানোর আদেশ দিতে পারেন (ধারা ১০) |
| কৃষিজমি বা জলাশয়ে আবাসন প্রকল্প | করা যাবে না |
| দুই, তিন বা চার ফসলি জমি অন্য কাজে | করা যাবে না, জাতীয় প্রয়োজনে সীমিত ব্যতিক্রম আছে (ধারা ৭) |
| অন্য জমির জোন বদল | অনুমোদন লাগবে (ধারা ১১) |

নিজের কৃষিজমিতে বাড়ির সুযোগটি ধারা ১০-এ আছে "অন্য ধারায় যা-ই থাকুক" কথাটি দিয়ে। বহু ফসলি জমিতে এটা ঠিক কীভাবে খাটবে, তা বিধির ওপর নির্ভর করে। টাকা খরচের আগে লিখিতভাবে জেনে নিন।

## জোনিং ম্যাপ

সরকার ভূমির জোনিং ম্যাপ প্রকাশ করবে। খসড়ায় আপনার জমি ভুল জোনে পড়লে ৩০ কার্যদিবসের মধ্যে জেলা প্রশাসকের কাছে আপত্তি করা যায়, এরপর ৩০ দিনের মধ্যে আপিল। এলাকার খসড়া বের হলে নিজের জমিটা দেখে নিন।

## কেনার আগে যা দেখবেন

১. খতিয়ানে জমির শ্রেণি দেখুন, তারপর জমিতে আসলে কী চাষ হয় দেখুন।

২. উপজেলা ভূমি অফিসে জোনিং ম্যাপের কথা জিজ্ঞেস করুন।

৩. প্রতিবেশীদের কাছে জানুন বছরে কয় ফসল হয়।

৪. "শ্রেণি পরে বদলে দেব" কথায় ভরসা করবেন না। বদলাতে অনুমোদন লাগে।

৫. নির্মাণের অনুমতি না পেলে অগ্রিম ফেরত, এই শর্ত চুক্তিতে রাখুন।

## সাজা

আইনে সাজার তালিকা আছে তফসিলে। আমরা দেখার সময় সরকারি ওয়েবসাইটে তফসিলটি পড়া যাচ্ছিল না, তাই অঙ্ক এখানে লিখিনি। কোম্পানির ক্ষেত্রে জরিমানা দ্বিগুণ।`,
  faq: [
    {
      question: "Can I build a house on my own farmland in Bangladesh?",
      answer: "Section 10 allows a home on your own farmland with permission. Building without it can lead to an order to remove the structure.",
      questionBn: "নিজের কৃষিজমিতে কি বাড়ি করা যায়?",
      answerBn: "ধারা ১০ অনুযায়ী অনুমতি নিয়ে করা যায়। অনুমতি ছাড়া করলে স্থাপনা সরানোর আদেশ আসতে পারে।",
    },
    {
      question: "Does the Act apply in Rangamati, Bandarban and Khagrachhari?",
      answer: "No. The three hill districts are outside this Act.",
      questionBn: "রাঙামাটি, বান্দরবান ও খাগড়াছড়িতে কি আইনটি খাটে?",
      answerBn: "না। তিন পার্বত্য জেলা এই আইনের বাইরে।",
    },
  ],
  sources: [SOURCES.farmland],
  confirmWith: OFFICES.dc,
  related: ["unapproved-housing-project-plot-check", "rajuk-act-2026-what-changed"],
};

export default body;
