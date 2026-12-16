/** The key of what is wrong with the listing's contact numbers, or null. */
export function contactProblem(phone: string, whatsapp: string) {
  const phoneDigits = phone.replace(/\D/g, "");
  const whatsappDigits = whatsapp.replace(/\D/g, "");
  const badLength = (value: string, digits: string) => value.trim() !== "" && (digits.length < 7 || digits.length > 15);
  // WhatsApp alone is not enough: the API wants a phone number before review.
  if (!phoneDigits) return "phoneRequired";
  if (badLength(phone, phoneDigits) || badLength(whatsapp, whatsappDigits)) return "invalidContactNumber";
  return null;
}
