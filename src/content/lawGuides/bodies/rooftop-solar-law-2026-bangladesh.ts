import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- The Special Solar Power Installation Act 2026 is dated 22 November 2026 and counts as in force from 19 October 2026.
- It covers homes as well as government and other institutions. It takes in roofs, yards, and unused land or water next to a building, with systems of up to 5 megawatts.
- Under the "OPEX" model, a service provider pays for, installs and looks after the system. You provide the space.
- Three parties sign: you, the provider and the responsible authority.

## Two ways to do it

| Model | Who pays | Who owns and maintains it |
| --- | --- | --- |
| OPEX | The service provider | The provider, who shares the power or its value with you under the contract |
| CAPEX | The institution itself, from its own funds | The institution |

The Act gives priority to the OPEX model. An owner can also choose a company through an open tender instead of the listed providers.

## Net metering in one minute

Your building uses the solar power first. Extra power goes to the national grid and is set against your electricity bill. If there is still a surplus, it is paid for at the government's tariff.

## Questions to ask before you sign

1. How many years does the contract run, and who removes the panels at the end?
2. Who pays if the roof leaks?
3. What share of the power or money do I get, and how is it measured?
4. Can I add a floor later?
5. In a building with many flats, have all the owners agreed in writing?
6. What happens if I sell the building?

The Act says a standard contract will be set by government notice. Ask for that version. The questions above are practical suggestions from HomeNet.

## Penalties

Theft of solar power or parts can bring up to 3 years in prison or a fine of up to Tk 50,000. Damaging a system can bring up to 5 years or Tk 5 lakh.`,
  contentMarkdownBn: `## এক নজরে

- বিশেষ সৌরবিদ্যুৎ স্থাপন আইন ২০২৬-এর তারিখ ২২ নভেম্বর ২০২৬, কার্যকর ধরা হয়েছে ১৯ অক্টোবর ২০২৬ থেকে।
- সরকারি ও অন্য প্রতিষ্ঠানের পাশাপাশি বাসাবাড়িও এর মধ্যে। ছাদ, আঙিনা, ভবনের পাশের পতিত জমি বা জলাশয়ে সর্বোচ্চ ৫ মেগাওয়াট পর্যন্ত।
- "ওপেক্স" মডেলে খরচ, বসানো ও দেখাশোনা সবই সার্ভিস প্রোভাইডারের। আপনি দেন জায়গা।
- চুক্তিতে পক্ষ তিনটি: আপনি, সার্ভিস প্রোভাইডার ও উপযুক্ত কর্তৃপক্ষ।

## দুইভাবে করা যায়

| মডেল | খরচ কার | মালিকানা ও দেখাশোনা |
| --- | --- | --- |
| ওপেক্স | সার্ভিস প্রোভাইডারের | প্রোভাইডারের, চুক্তি অনুযায়ী বিদ্যুৎ বা তার মূল্য আপনার সঙ্গে ভাগ হয় |
| ক্যাপেক্স | প্রতিষ্ঠানের নিজের তহবিল | প্রতিষ্ঠানের |

আইনে ওপেক্স মডেলকে অগ্রাধিকার দেওয়া হয়েছে। তালিকাভুক্ত প্রোভাইডার ছাড়া উন্মুক্ত দরপত্রেও প্রতিষ্ঠান বেছে নেওয়া যায়।

## নেট মিটারিং সহজ কথায়

সৌরবিদ্যুৎ আগে আপনার ভবন ব্যবহার করে। বাড়তি বিদ্যুৎ যায় জাতীয় গ্রিডে, আর তা বিলের সঙ্গে সমন্বয় হয়। তারপরও বাড়তি থাকলে সরকার নির্ধারিত দরে টাকা পাওয়া যায়।

## সইয়ের আগে যা জিজ্ঞেস করবেন

১. চুক্তি কত বছরের, শেষে প্যানেল খুলে নেবে কে?

২. ছাদ চুইয়ে পানি পড়লে খরচ কার?

৩. বিদ্যুৎ বা টাকার কত অংশ পাব, মাপা হবে কীভাবে?

৪. পরে কি আরেক তলা করতে পারব?

৫. অনেক ফ্ল্যাটের ভবন হলে সব মালিক কি লিখিত সম্মতি দিয়েছেন?

৬. ভবন বিক্রি করলে কী হবে?

আইনে আছে, সরকার প্রজ্ঞাপন দিয়ে আদর্শ চুক্তির নমুনা ঠিক করবে। সেটিই চান। ওপরের প্রশ্নগুলো হোমনেটের ব্যবহারিক পরামর্শ।

## সাজা

সৌরবিদ্যুৎ বা যন্ত্রাংশ চুরিতে ৩ বছর পর্যন্ত জেল বা ৫০ হাজার টাকা পর্যন্ত জরিমানা। ব্যবস্থার ক্ষতি করলে ৫ বছর পর্যন্ত বা ৫ লাখ টাকা।`,
  faq: [
    {
      question: "Do I have to pay to put solar panels on my roof?",
      answer: "Not under the OPEX model, where the service provider pays for and maintains the system. Read how the benefit is shared before you sign.",
      questionBn: "ছাদে সোলার বসাতে কি টাকা দিতে হবে?",
      answerBn: "ওপেক্স মডেলে নয়। খরচ ও দেখাশোনা সার্ভিস প্রোভাইডারের। সুবিধা কীভাবে ভাগ হবে, সইয়ের আগে পড়ে নিন।",
    },
    {
      question: "Does the 2026 solar law cover private homes?",
      answer: "Yes. The definition includes the roofs, yards and other suitable places of homes.",
      questionBn: "২০২৬ সালের সৌরবিদ্যুৎ আইন কি বাসাবাড়ির জন্যও?",
      answerBn: "হ্যাঁ। সংজ্ঞায় বাসাবাড়ির ছাদ, আঙিনা ও উপযুক্ত জায়গার কথা আছে।",
    },
  ],
  sources: [SOURCES.solar],
  confirmWith: OFFICES.powerco,
  related: ["new-property-laws-bangladesh-2026", "building-without-approved-plan-fire-clearance"],
};

export default body;
