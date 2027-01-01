import type { GuideBody } from "../types";
import { OFFICES, SOURCES } from "../sources";

const body: GuideBody = {
  contentMarkdown: `## In short

- You must sign in person before the consular officer at the Bangladesh mission.
- The paper then goes to the Ministry of Foreign Affairs in Dhaka. The London mission gives two months from signing for this.
- After that it is stamped by the Collector.
- A power to sell, to sign a contract for sale, to mortgage, or to develop land for value is "irrevocable" and must be registered.

## Step by step

1. **Decide the exact powers.** Write only what is needed, such as selling one named flat.
2. **Use the government form** (Schedule Ka, Form 3). Have a Bangladeshi lawyer check the wording.
3. **Collect papers.** The missions in London and Dubai ask for proof of nationality or passport, your attorney's NID, photos of both of you, and the khatian or land tax receipt. London does not accept the deed in place of these.
4. **If you inherited the property,** add the death certificate and succession certificate.
5. **Sign at the mission.** Everyone giving the power must be there in person.
6. **Send the original to Dhaka** for attestation by the Ministry of Foreign Affairs.
7. **Have it stamped** by the Collector, then registered where the law requires it.

Fees and papers differ between missions and change often. Check the website of the mission where you will sign.

## Choosing the right kind

| Type | Used for | How it ends |
| --- | --- | --- |
| Ordinary | Looking after property, paying tax, collecting rent | When the task or term ends, on 30 days' registered notice, or on your death |
| Irrevocable | Sale, contract for sale, mortgage, development for value | Its own term, or the 30 day notice process with dispute settlement first |

## Protect yourself

- Pick someone you trust with money, not only someone who is free.
- Set an end date and a lowest sale price.
- Have the sale money paid to your own bank account.
- Keep a full copy and tell a second family member.`,
  contentMarkdownBn: `## এক নজরে

- বাংলাদেশ মিশনে গিয়ে কনস্যুলার কর্মকর্তার সামনে নিজে সই করতে হয়।
- এরপর কাগজ যায় ঢাকায় পররাষ্ট্র মন্ত্রণালয়ে। লন্ডন মিশন এর জন্য সইয়ের দিন থেকে দুই মাস সময় দেয়।
- তারপর কালেক্টরের কাছে স্ট্যাম্প করাতে হয়।
- বিক্রি, বায়না, বন্ধক বা মূল্যের বিনিময়ে জমি উন্নয়নের ক্ষমতা "অপ্রত্যাহারযোগ্য", তাই রেজিস্ট্রি করা বাধ্যতামূলক।

## ধাপে ধাপে

১. **কোন ক্ষমতা দেবেন ঠিক করুন।** যতটুকু দরকার ততটুকুই, যেমন নির্দিষ্ট একটি ফ্ল্যাট বিক্রি।

২. **সরকারি ফরম ব্যবহার করুন** (তফসিল ক, ফরম ৩)। ভাষাটা দেশের একজন আইনজীবীকে দেখিয়ে নিন।

৩. **কাগজ গোছান।** লন্ডন ও দুবাই মিশন চায় নাগরিকত্বের প্রমাণ বা পাসপোর্ট, যাঁকে ক্ষমতা দিচ্ছেন তাঁর এনআইডি, দুজনের ছবি, আর খতিয়ান বা খাজনার রসিদ। লন্ডনে এগুলোর বদলে দলিল চলে না।

৪. **সম্পত্তি ওয়ারিশসূত্রে পেলে** মৃত্যুসনদ ও ওয়ারিশ সনদ দিন।

৫. **মিশনে গিয়ে সই করুন।** যাঁরা ক্ষমতা দিচ্ছেন, সবাইকে সশরীরে থাকতে হবে।

৬. **মূল কাগজ ঢাকায় পাঠান,** পররাষ্ট্র মন্ত্রণালয়ের সত্যায়নের জন্য।

৭. **কালেক্টরের কাছে স্ট্যাম্প করান,** যেখানে দরকার সেখানে রেজিস্ট্রি করুন।

একেক মিশনের ফি ও কাগজ একেক রকম, আর প্রায়ই বদলায়। যেখানে সই করবেন, সেই মিশনের ওয়েবসাইট দেখে নিন।

## কোন ধরনটি আপনার দরকার

| ধরন | কী কাজে | কীভাবে শেষ হয় |
| --- | --- | --- |
| সাধারণ | দেখাশোনা, খাজনা দেওয়া, ভাড়া তোলা | কাজ বা মেয়াদ শেষে, ৩০ দিনের রেজিস্ট্রি নোটিশে, বা আপনার মৃত্যুতে |
| অপ্রত্যাহারযোগ্য | বিক্রি, বায়না, বন্ধক, মূল্যের বিনিময়ে উন্নয়ন | নিজের মেয়াদে, বা আগে বিরোধ মেটানোর চেষ্টা করে ৩০ দিনের নোটিশে |

## নিজেকে নিরাপদ রাখুন

- যাঁর হাতে সময় আছে তাঁকে নয়, টাকার ব্যাপারে যাঁকে বিশ্বাস করেন তাঁকে বাছুন।
- শেষ তারিখ ও সর্বনিম্ন বিক্রয়মূল্য লিখে দিন।
- বিক্রির টাকা সরাসরি নিজের অ্যাকাউন্টে নিন।
- পুরো কপি রাখুন, পরিবারের আরেকজনকে জানিয়ে রাখুন।`,
  faq: [
    {
      question: "Can I send a signed power of attorney by post without visiting the mission?",
      answer: "The London and Dubai missions both say the person giving the power must sign in person. Check with the mission in your country.",
      questionBn: "মিশনে না গিয়ে ডাকে সই করা কাগজ পাঠালে হবে?",
      answerBn: "লন্ডন ও দুবাই মিশন দুটিই বলছে, যিনি ক্ষমতা দিচ্ছেন তাঁকে সশরীরে গিয়ে সই করতে হবে। আপনার দেশের মিশনে জেনে নিন।",
    },
    {
      question: "Does a power of attorney to sell land need registration?",
      answer: "Yes. A power for sale, contract for sale, mortgage or development for value is irrevocable and must be registered under the 2012 Act.",
      questionBn: "জমি বিক্রির আমমোক্তারনামা কি রেজিস্ট্রি করতে হয়?",
      answerBn: "হ্যাঁ। বিক্রি, বায়না, বন্ধক বা মূল্যের বিনিময়ে উন্নয়নের ক্ষমতা অপ্রত্যাহারযোগ্য, ২০১২ সালের আইনে তা রেজিস্ট্রি করতে হয়।",
    },
    {
      question: "How long do I have to get it attested in Dhaka?",
      answer: "The Bangladesh High Commission in London says two months (60 days) from the date you sign. Ask your own mission for its limit.",
      questionBn: "ঢাকায় সত্যায়নের জন্য কত সময় পাব?",
      answerBn: "লন্ডনের বাংলাদেশ হাইকমিশন বলছে, সইয়ের দিন থেকে দুই মাস (৬০ দিন)। আপনার মিশনের সময়সীমা জেনে নিন।",
    },
  ],
  sources: [SOURCES.poa, SOURCES.bhclondon, SOURCES.cgdubai, SOURCES.regact],
  confirmWith: OFFICES.mission,
  related: ["landowner-developer-joint-venture-agreement", "selling-property-bangladesh-documents-checklist"],
};

export default body;
