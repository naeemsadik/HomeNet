import type { GoogleGeocodeResult } from "@/services/googleGeocode";

/** What Google answered for four pins on 26 December 2026, cut down to the parts the app reads. */
export const GOOGLE_ANSWERS = {
 uttara: [
  {
   types: ["establishment", "point_of_interest"],
   address_components: [
    { long_name: "উত্তরা", types: ["sublocality_level_1"] },
    { long_name: "ঢাকা", types: ["locality"] },
    { long_name: "ঢাকা জেলা", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["premise", "street_address"],
   address_components: [
    { long_name: "9", types: ["street_number"] },
    { long_name: "Road-6", types: ["route"] },
    { long_name: "Uttara", types: ["sublocality_level_1"] },
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["street_address"],
   address_components: [
    { long_name: "9", types: ["street_number"] },
    { long_name: "Road No 4", types: ["route"] },
    { long_name: "Uttara", types: ["sublocality_level_1"] },
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["street_address"],
   address_components: [
    { long_name: "208", types: ["street_number"] },
    { long_name: "Road Number 1", types: ["route"] },
    { long_name: "Uttara", types: ["sublocality_level_1"] },
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["establishment", "point_of_interest"],
   address_components: [
    { long_name: "Uttara", types: ["sublocality_level_1"] },
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["plus_code"],
   address_components: [
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["route"],
   address_components: [
    { long_name: "36-9", types: ["street_number"] },
    { long_name: "Road-6", types: ["route"] },
    { long_name: "Uttara", types: ["sublocality_level_1"] },
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["neighborhood"],
   address_components: [
    { long_name: "Sector 7", types: ["neighborhood"] },
    { long_name: "Uttara", types: ["sublocality_level_1"] },
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_3"],
   address_components: [
    { long_name: "Uttara", types: ["administrative_area_level_3"] },
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_4"],
   address_components: [
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["sublocality", "sublocality_level_1"],
   address_components: [
    { long_name: "Uttara", types: ["sublocality_level_1"] },
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["postal_code"],
   address_components: [
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["locality"],
   address_components: [
    { long_name: "Dhaka", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_2"],
   address_components: [
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  }
 ],
 keraniganj: [
  {
   types: ["premise", "street_address"],
   address_components: [
    { long_name: "Kholamora", types: ["sublocality_level_1"] },
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["establishment", "hindu_temple"],
   address_components: [
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["establishment", "point_of_interest"],
   address_components: [
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["premise", "street_address"],
   address_components: [
    { long_name: "23", types: ["street_number"] },
    { long_name: "Zinzira - Keraniganj - Nawabganj - Dohar - Srinagar Road", types: ["route"] },
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["route"],
   address_components: [
    { long_name: "Kholamora - Konakhola Road", types: ["route"] },
    { long_name: "Kholamora", types: ["sublocality_level_1"] },
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["plus_code"],
   address_components: [
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["street_address"],
   address_components: [
    { long_name: "286", types: ["street_number"] },
    { long_name: "Zinzira - Keraniganj - Nawabganj - Dohar - Srinagar Road", types: ["route"] },
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["street_address"],
   address_components: [
    { long_name: "15", types: ["street_number"] },
    { long_name: "R820", types: ["route"] },
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_5"],
   address_components: [
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["sublocality", "sublocality_level_1"],
   address_components: [
    { long_name: "Kholamora", types: ["sublocality_level_1"] },
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_4"],
   address_components: [
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["locality"],
   address_components: [
    { long_name: "Keraniganj", types: ["locality"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_3"],
   address_components: [
    { long_name: "Keraniganj Upazila", types: ["administrative_area_level_3"] },
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_2"],
   address_components: [
    { long_name: "Dhaka District", types: ["administrative_area_level_2"] }
   ]
  }
 ],
 agrabad: [
  {
   types: ["premise", "street_address"],
   address_components: [
    { long_name: "C & F Tower", types: ["premise"] },
    { long_name: "Sheikh Mujib Road", types: ["route"] },
    { long_name: "Double Mooring", types: ["sublocality_level_1"] },
    { long_name: "Chittagong", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["premise", "street_address"],
   address_components: [
    { long_name: "1222sk", types: ["street_number"] },
    { long_name: "Sheikh Mujib Road", types: ["route"] },
    { long_name: "Double Mooring", types: ["sublocality_level_1"] },
    { long_name: "Chittagong", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["street_address"],
   address_components: [
    { long_name: "C & F Tower", types: ["premise"] },
    { long_name: "1712", types: ["street_number"] },
    { long_name: "Sheikh Mujib Road", types: ["route"] },
    { long_name: "Double Mooring", types: ["sublocality_level_1"] },
    { long_name: "Chittagong", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["plus_code"],
   address_components: [
    { long_name: "Chattogram", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["street_address"],
   address_components: [
    { long_name: "1222", types: ["street_number"] },
    { long_name: "Sheikh Mujib Road", types: ["route"] },
    { long_name: "Double Mooring", types: ["sublocality_level_1"] },
    { long_name: "Chittagong", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["establishment", "point_of_interest"],
   address_components: [
    { long_name: "Dhaka - Chittagong Highway", types: ["route"] },
    { long_name: "South Agrabad", types: ["sublocality_level_1"] },
    { long_name: "Chittagong", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["route"],
   address_components: [
    { long_name: "1222", types: ["street_number"] },
    { long_name: "Sheikh Mujib Road", types: ["route"] },
    { long_name: "Double Mooring", types: ["sublocality_level_1"] },
    { long_name: "Chittagong", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["neighborhood"],
   address_components: [
    { long_name: "Postal Officers Colony", types: ["neighborhood"] },
    { long_name: "Double Mooring", types: ["sublocality_level_1"] },
    { long_name: "Chattogram", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_4"],
   address_components: [
    { long_name: "Double Mooring", types: ["sublocality_level_1"] },
    { long_name: "Chattogram", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["sublocality", "sublocality_level_1"],
   address_components: [
    { long_name: "South Agrabad", types: ["sublocality_level_1"] },
    { long_name: "Chattogram", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_3"],
   address_components: [
    { long_name: "Double Mooring", types: ["administrative_area_level_3"] },
    { long_name: "Chattogram", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["locality"],
   address_components: [
    { long_name: "Chattogram", types: ["locality"] },
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_2"],
   address_components: [
    { long_name: "Chittagong District", types: ["administrative_area_level_2"] }
   ]
  }
 ],
 village: [
  {
   types: ["establishment", "point_of_interest"],
   address_components: [
    { long_name: "Gazipur District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["plus_code"],
   address_components: [
    { long_name: "Arabari", types: ["locality"] },
    { long_name: "Gazipur District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["route"],
   address_components: [
    { long_name: "Sarkar Bari Road", types: ["route"] },
    { long_name: "Gazipur District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_5"],
   address_components: [
    { long_name: "Gazipur District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_4"],
   address_components: [
    { long_name: "Gazipur District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_3"],
   address_components: [
    { long_name: "Kapasia Upazila", types: ["administrative_area_level_3"] },
    { long_name: "Gazipur District", types: ["administrative_area_level_2"] }
   ]
  },
  {
   types: ["administrative_area_level_2"],
   address_components: [
    { long_name: "Gazipur District", types: ["administrative_area_level_2"] }
   ]
  }
 ]
} satisfies Record<string, GoogleGeocodeResult[]>;
