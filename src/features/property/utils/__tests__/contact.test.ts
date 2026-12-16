import { contactProblem } from "../contact";

describe("contactProblem", () => {
  // The API refuses to send a listing for review without a phone number (#139).
  it("asks for a phone number when only WhatsApp is filled in", () => {
    expect(contactProblem("", "+8801700000000")).toBe("phoneRequired");
    expect(contactProblem("   ", "")).toBe("phoneRequired");
  });

  it("accepts a phone number with or without WhatsApp", () => {
    expect(contactProblem("01700000000", "")).toBeNull();
    expect(contactProblem("01700000000", "+8801700000000")).toBeNull();
  });

  it("refuses numbers that are too short or too long", () => {
    expect(contactProblem("12345", "")).toBe("invalidContactNumber");
    expect(contactProblem("01700000000", "123")).toBe("invalidContactNumber");
    expect(contactProblem("1".repeat(16), "")).toBe("invalidContactNumber");
  });
});
