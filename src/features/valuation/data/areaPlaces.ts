import { straightMetres } from "@/features/mess/utils/geo";

interface Point {
  lat: number;
  lng: number;
}

/**
 * Well-known places near each area: the things buyers ask about when they compare
 * neighbourhoods. The points come from OpenStreetMap (© OpenStreetMap contributors,
 * ODbL), read in December 2026. Only big places are listed, so a clinic or a corner
 * market never appears as a landmark.
 *
 * They explain an area's price. They are never added to it: the area's asking prices
 * already include what is nearby, so adding a figure for it would count it twice.
 */
export type PlaceKind = "metro" | "rail" | "hospital" | "university" | "shopping" | "park";

export interface Place extends Point {
  kind: PlaceKind;
  en: string;
  bn: string;
}

const PLACES: Place[] = [
  { kind: "metro", en: "Uttara North metro station", bn: "উত্তরা উত্তর মেট্রো স্টেশন", lat: 23.8691, lng: 90.3675 },
  { kind: "metro", en: "Uttara Center metro station", bn: "উত্তরা সেন্টার মেট্রো স্টেশন", lat: 23.8597, lng: 90.3652 },
  { kind: "metro", en: "Uttara South metro station", bn: "উত্তরা দক্ষিণ মেট্রো স্টেশন", lat: 23.8459, lng: 90.3632 },
  { kind: "metro", en: "Pallabi metro station", bn: "পল্লবী মেট্রো স্টেশন", lat: 23.8262, lng: 90.3642 },
  { kind: "metro", en: "Mirpur 11 metro station", bn: "মিরপুর ১১ মেট্রো স্টেশন", lat: 23.8191, lng: 90.3653 },
  { kind: "metro", en: "Mirpur 10 metro station", bn: "মিরপুর ১০ মেট্রো স্টেশন", lat: 23.8084, lng: 90.3683 },
  { kind: "metro", en: "Kazipara metro station", bn: "কাজীপাড়া মেট্রো স্টেশন", lat: 23.7992, lng: 90.372 },
  { kind: "metro", en: "Shewrapara metro station", bn: "শেওড়াপাড়া মেট্রো স্টেশন", lat: 23.791, lng: 90.3755 },
  { kind: "metro", en: "Agargaon metro station", bn: "আগারগাঁও মেট্রো স্টেশন", lat: 23.7784, lng: 90.3801 },
  { kind: "metro", en: "Bijoy Sarani metro station", bn: "বিজয় সরণি মেট্রো স্টেশন", lat: 23.7664, lng: 90.3831 },
  { kind: "metro", en: "Farmgate metro station", bn: "ফার্মগেট মেট্রো স্টেশন", lat: 23.759, lng: 90.3871 },
  { kind: "metro", en: "Karwan Bazar metro station", bn: "কারওয়ান বাজার মেট্রো স্টেশন", lat: 23.7513, lng: 90.3928 },
  { kind: "metro", en: "Shahbagh metro station", bn: "শাহবাগ মেট্রো স্টেশন", lat: 23.7395, lng: 90.396 },
  { kind: "metro", en: "Dhaka University metro station", bn: "ঢাকা বিশ্ববিদ্যালয় মেট্রো স্টেশন", lat: 23.7317, lng: 90.3968 },
  { kind: "metro", en: "Bangladesh Secretariat metro station", bn: "বাংলাদেশ সচিবালয় মেট্রো স্টেশন", lat: 23.73, lng: 90.4075 },
  { kind: "metro", en: "Motijheel metro station", bn: "মতিঝিল মেট্রো স্টেশন", lat: 23.7281, lng: 90.4191 },
  { kind: "rail", en: "Kamalapur railway station", bn: "কমলাপুর রেলওয়ে স্টেশন", lat: 23.732, lng: 90.4263 },
  { kind: "rail", en: "Dhaka Airport railway station", bn: "বিমানবন্দর রেলওয়ে স্টেশন", lat: 23.8521, lng: 90.4084 },
  { kind: "rail", en: "Banani railway station", bn: "বনানী রেলওয়ে স্টেশন", lat: 23.7958, lng: 90.4009 },
  { kind: "rail", en: "Tejgaon railway station", bn: "তেজগাঁও রেলওয়ে স্টেশন", lat: 23.7622, lng: 90.395 },
  { kind: "rail", en: "Chattogram railway station", bn: "চট্টগ্রাম রেলওয়ে স্টেশন", lat: 22.334, lng: 91.8296 },
  { kind: "hospital", en: "Evercare Hospital", bn: "এভারকেয়ার হাসপাতাল", lat: 23.8101, lng: 90.4317 },
  { kind: "hospital", en: "United Hospital", bn: "ইউনাইটেড হাসপাতাল", lat: 23.8049, lng: 90.4156 },
  { kind: "hospital", en: "Square Hospital", bn: "স্কয়ার হাসপাতাল", lat: 23.753, lng: 90.3816 },
  { kind: "hospital", en: "Labaid Specialized Hospital", bn: "ল্যাবএইড বিশেষায়িত হাসপাতাল", lat: 23.742, lng: 90.383 },
  { kind: "hospital", en: "Ibn Sina Medical College Hospital", bn: "ইবনে সিনা মেডিকেল কলেজ হাসপাতাল", lat: 23.7784, lng: 90.3622 },
  { kind: "hospital", en: "BIRDEM General Hospital", bn: "বারডেম হাসপাতাল", lat: 23.739, lng: 90.3964 },
  { kind: "hospital", en: "Dhaka Medical College Hospital", bn: "ঢাকা মেডিকেল কলেজ হাসপাতাল", lat: 23.7259, lng: 90.398 },
  { kind: "hospital", en: "Holy Family Hospital", bn: "হলি ফ্যামিলি হাসপাতাল", lat: 23.7466, lng: 90.4027 },
  { kind: "hospital", en: "Kurmitola General Hospital", bn: "কুর্মিটোলা জেনারেল হাসপাতাল", lat: 23.8193, lng: 90.4094 },
  { kind: "hospital", en: "National Heart Foundation Hospital", bn: "ন্যাশনাল হার্ট ফাউন্ডেশন হাসপাতাল", lat: 23.7885, lng: 90.3537 },
  { kind: "hospital", en: "Uttara Adhunik Medical College Hospital", bn: "উত্তরা আধুনিক মেডিকেল কলেজ হাসপাতাল", lat: 23.8748, lng: 90.3967 },
  { kind: "hospital", en: "Asgar Ali Hospital", bn: "আজগর আলী হাসপাতাল", lat: 23.7078, lng: 90.4236 },
  { kind: "hospital", en: "Chattogram Medical College Hospital", bn: "চট্টগ্রাম মেডিকেল কলেজ হাসপাতাল", lat: 22.3593, lng: 91.8307 },
  { kind: "hospital", en: "Imperial Hospital", bn: "ইম্পেরিয়াল হাসপাতাল", lat: 22.3592, lng: 91.7953 },
  { kind: "university", en: "North South University", bn: "নর্থ সাউথ বিশ্ববিদ্যালয়", lat: 23.8154, lng: 90.4261 },
  { kind: "university", en: "American International University", bn: "আমেরিকান ইন্টারন্যাশনাল ইউনিভার্সিটি", lat: 23.822, lng: 90.4274 },
  { kind: "university", en: "BRAC University", bn: "ব্র্যাক বিশ্ববিদ্যালয়", lat: 23.7731, lng: 90.4245 },
  { kind: "university", en: "East West University", bn: "ইস্ট ওয়েস্ট ইউনিভার্সিটি", lat: 23.7686, lng: 90.4256 },
  { kind: "university", en: "United International University", bn: "ইউনাইটেড ইন্টারন্যাশনাল ইউনিভার্সিটি", lat: 23.7988, lng: 90.4497 },
  { kind: "university", en: "Ahsanullah University", bn: "আহছানউল্লা বিশ্ববিদ্যালয়", lat: 23.7636, lng: 90.407 },
  { kind: "university", en: "University of Dhaka", bn: "ঢাকা বিশ্ববিদ্যালয়", lat: 23.7317, lng: 90.3968 },
  { kind: "university", en: "BUET", bn: "বুয়েট", lat: 23.7252, lng: 90.391 },
  { kind: "university", en: "Bangladesh University of Professionals", bn: "বাংলাদেশ ইউনিভার্সিটি অফ প্রফেশনালস", lat: 23.8396, lng: 90.3574 },
  { kind: "university", en: "University of Liberal Arts Bangladesh", bn: "ইউনিভার্সিটি অফ লিবারেল আর্টস", lat: 23.7595, lng: 90.3491 },
  { kind: "university", en: "Premier University", bn: "প্রিমিয়ার বিশ্ববিদ্যালয়", lat: 22.3604, lng: 91.8286 },
  { kind: "shopping", en: "Jamuna Future Park", bn: "যমুনা ফিউচার পার্ক", lat: 23.8135, lng: 90.4241 },
  { kind: "shopping", en: "Bashundhara City", bn: "বসুন্ধরা সিটি", lat: 23.7511, lng: 90.3906 },
  { kind: "shopping", en: "Shimanto Square", bn: "সীমান্ত স্কয়ার", lat: 23.7381, lng: 90.3773 },
  { kind: "shopping", en: "Centrepoint", bn: "সেন্টারপয়েন্ট", lat: 23.8525, lng: 90.406 },
  { kind: "shopping", en: "Sanmar Ocean City", bn: "সানমার ওশান সিটি", lat: 22.362, lng: 91.8218 },
  { kind: "park", en: "Gulshan Lake Park", bn: "গুলশান লেক পার্ক", lat: 23.8015, lng: 90.4099 },
  { kind: "park", en: "Hatirjheel", bn: "হাতিরঝিল", lat: 23.7711, lng: 90.4216 },
  { kind: "park", en: "Dhanmondi Lake", bn: "ধানমন্ডি লেক", lat: 23.7468, lng: 90.3783 },
  { kind: "park", en: "Ramna Park", bn: "রমনা পার্ক", lat: 23.7378, lng: 90.4007 },
  { kind: "park", en: "Zia Uddan", bn: "জিয়া উদ্যান", lat: 23.7666, lng: 90.3789 },
];

/** The middle of each area, by the key areaBenchmarks.json uses. */
const AREA_CENTRES: Record<string, Point> = {
  gulshan: { lat: 23.7922, lng: 90.4156 },
  banani: { lat: 23.7903, lng: 90.4077 },
  baridhara: { lat: 23.8029, lng: 90.4196 },
  "baridhara-dohs": { lat: 23.8131, lng: 90.4131 },
  dhanmondi: { lat: 23.7479, lng: 90.3746 },
  uttara: { lat: 23.8693, lng: 90.3927 },
  bashundhara: { lat: 23.8189, lng: 90.4368 },
  mirpur: { lat: 23.8124, lng: 90.3641 },
  "mirpur-dohs": { lat: 23.8372, lng: 90.369 },
  mohammadpur: { lat: 23.7637, lng: 90.3632 },
  banasree: { lat: 23.7617, lng: 90.4313 },
  motijheel: { lat: 23.7273, lng: 90.4212 },
  badda: { lat: 23.7842, lng: 90.4305 },
  khilgaon: { lat: 23.7507, lng: 90.4233 },
  khilkhet: { lat: 23.8317, lng: 90.4248 },
  aftabnagar: { lat: 23.7658, lng: 90.4452 },
  rampura: { lat: 23.7626, lng: 90.4206 },
  tejgaon: { lat: 23.7628, lng: 90.3913 },
  eskaton: { lat: 23.7479, lng: 90.3979 },
  lalmatia: { lat: 23.7567, lng: 90.3692 },
  niketan: { lat: 23.7733, lng: 90.4098 },
  adabor: { lat: 23.7736, lng: 90.3575 },
  hazaribag: { lat: 23.732, lng: 90.3684 },
  shyamoli: { lat: 23.7744, lng: 90.3654 },
  malibagh: { lat: 23.7471, lng: 90.4138 },
  shantinagar: { lat: 23.7385, lng: 90.4139 },
  kakrail: { lat: 23.7385, lng: 90.4071 },
  basabo: { lat: 23.7405, lng: 90.4333 },
  mogbazar: { lat: 23.751, lng: 90.4065 },
  agargaon: { lat: 23.7816, lng: 90.3762 },
  farmgate: { lat: 23.7581, lng: 90.3896 },
  cantonment: { lat: 23.8048, lng: 90.3987 },
  rajarbagh: { lat: 23.7396, lng: 90.4171 },
  purbachal: { lat: 23.8534, lng: 90.5014 },
  nikunja: { lat: 23.8303, lng: 90.4179 },
  mohakhali: { lat: 23.7795, lng: 90.4046 },
  kallyanpur: { lat: 23.7807, lng: 90.3613 },
  dakshinkhan: { lat: 23.8599, lng: 90.4228 },
  jatrabari: { lat: 23.7094, lng: 90.4338 },
  azimpur: { lat: 23.7253, lng: 90.3835 },
  segunbagicha: { lat: 23.734, lng: 90.4077 },
  wari: { lat: 23.7187, lng: 90.4154 },
  khulshi: { lat: 22.3621, lng: 91.8076 },
  agrabad: { lat: 22.3248, lng: 91.8114 },
  nasirabad: { lat: 22.3624, lng: 91.8241 },
  kalabagan: { lat: 23.7471, lng: 90.3832 },
  vatara: { lat: 23.7997, lng: 90.4445 },
  jolshiri: { lat: 23.8071, lng: 90.5046 },
  "west-dhanmondi": { lat: 23.7485, lng: 90.3431 },
  "mohakhali-dohs": { lat: 23.7809, lng: 90.3957 },
  "bashundhara-riverview": { lat: 23.6683, lng: 90.4284 },
};

/** Further than this is not "near" for someone choosing where to live. */
const MAX_KM = 4;

export interface NearbyPlace {
  kind: PlaceKind;
  en: string;
  bn: string;
  /** Straight line from the middle of the area, to one decimal. */
  km: number;
}

/** The closest known place of each kind within 4 km of the area, nearest first. */
export function placesNearArea(areaKey: string): NearbyPlace[] {
  const centre = AREA_CENTRES[areaKey];
  if (!centre) return [];
  const closest = new Map<PlaceKind, NearbyPlace>();
  for (const { kind, en, bn, ...point } of PLACES) {
    const km = straightMetres(centre.lat, centre.lng, point.lat, point.lng) / 1000;
    const best = closest.get(kind);
    if (km <= MAX_KM && (!best || km < best.km)) closest.set(kind, { kind, en, bn, km });
  }
  return [...closest.values()]
    .sort((a, b) => a.km - b.km)
    .map((place) => ({ ...place, km: Math.max(0.1, Math.round(place.km * 10) / 10) }));
}
