/**
 * Maps free text ("Block-I, Bashundhara R-A, Dhaka") to the area key the price
 * data uses. Shared by the offline pipeline, which reads other sites' spellings,
 * and by the estimate, which reads the area the owner picked, so both sides agree.
 * No imports: the build script loads this file on its own.
 *
 * Order matters: the first rule that matches wins, so a place inside another, or
 * one that only borrows its name, is listed before the larger one. The DOHS
 * estates and Bashundhara Riverview are priced apart from the areas around them.
 */
const AREA_RULES: [string, RegExp][] = [
  ["bashundhara-riverview", /b[ao]s?h?undhara\s*river/],
  ["baridhara-dohs", /(baridhara|bari\s*dhara).*dohs|dohs.*baridhara/],
  ["mirpur-dohs", /mirpur.*dohs|dohs.*mirpur/],
  ["mohakhali-dohs", /mohakhali.*dohs|dohs.*mohakhali/],
  ["west-dhanmondi", /west\s*dhanmondi|b[ao]s+h?ila/],
  ["baridhara", /baridhara|bari\s*dhara/],
  ["niketan", /niket[ao]n/],
  ["gulshan", /gulshan|gulshon/],
  ["banani", /banani/],
  ["dhanmondi", /dhanmondi|dhanmondy/],
  ["uttara", /uttara|uttra/],
  ["bashundhara", /b[ao]s?h?undhara/],
  // Pallabi, Kazipara, Shewrapara and the other parts of Mirpur are Mirpur.
  // Monipuripara, by Farmgate, is not.
  ["mirpur", /mirpur|pallabi|kazi\s*para|she[wo]+ra\s*para|monipur(?!i)|rupnagar|pirerbag|kalshi/],
  ["adabor", /adab[ao]r/],
  ["lalmatia", /lalmatia/],
  ["mohammadpur", /moh?ammadpur|mohammedpur/],
  ["banasree", /bana?sree|banashree/],
  ["motijheel", /motijheel|moti\s*jheel/],
  ["badda", /badda/],
  ["khilgaon", /khilgaon/],
  ["khilkhet", /khilkhet/],
  ["nikunja", /nikunj[ao]/],
  ["aftabnagar", /aftab\s*nagar/],
  ["rampura", /rampura/],
  ["tejgaon", /tejgaon/],
  ["eskaton", /eskaton/],
  ["kalabagan", /kalabagan/],
  ["hazaribag", /hazaribag/],
  ["shyamoli", /shyamoli/],
  ["kallyanpur", /kall?yanpur/],
  ["malibagh", /malibagh?/],
  ["shantinagar", /shantinagar/],
  ["kakrail", /kakrail/],
  ["bailey-road", /bailey\s*road/],
  ["basabo", /ba[sh]+abo/],
  ["mogbazar", /mogh?\s*bazar/],
  ["agargaon", /agargaon/],
  ["farmgate", /farm\s*gate/],
  ["cantonment", /cantonment/],
  ["rajarbagh", /rajarbagh?/],
  ["mohakhali", /mohakhali/],
  ["jolshiri", /j[oa]lshiri/],
  ["purbachal", /purbachal/],
  ["dakshinkhan", /da(ksh|kkh)in\s*khan/],
  ["uttarkhan", /uttar\s*khan/],
  ["vatara", /[vb]h?atara/],
  ["jatrabari", /jatrabari/],
  ["keraniganj", /keraniganj/],
  ["savar", /savar/],
  ["khulshi", /khulshi/],
  ["agrabad", /agrabad/],
  ["nasirabad", /nasirabad/],
  ["halishahar", /hali\s*shahar/],
  ["panchlaish", /panch?laish/],
];

/** An area key such as "gulshan", or null when the text names no area we know. */
export function canonicalArea(raw: string): string | null {
  const text = raw.trim().toLowerCase();
  for (const [key, pattern] of AREA_RULES) {
    if (pattern.test(text)) return key;
  }
  return null;
}
