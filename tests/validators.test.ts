import { describe, expect, it } from "vitest";
import { assetSchema, registerSchema, userCreateSchema } from "../src/lib/validators";

describe("request validation", () => {
  it("accepts a valid asset record", () => {
    const result = assetSchema.safeParse({ code: "TANK-JBR-001", name: "Tangki BBM 01", type: "STORAGE_TANK", location: "Bandung", region: "Jawa Barat" });
    expect(result.success).toBe(true);
  });
  it("rejects unsafe asset codes", () => {
    const result = assetSchema.safeParse({ code: "../etc/passwd", name: "Tangki BBM 01", type: "STORAGE_TANK", location: "Bandung", region: "Jawa Barat" });
    expect(result.success).toBe(false);
  });
  it("requires a minimum password length for new accounts", () => {
    const result = userCreateSchema.safeParse({ fullName: "Operator Demo", email: "operator@example.test", password: "short", role: "OPERATOR" });
    expect(result.success).toBe(false);
  });
  it("normalizes registration email and rejects mismatched passwords", () => {
    const valid = registerSchema.safeParse({ fullName: "Operator Demo", email: "  OPERATOR@example.test ", password: "long-password-1", confirmPassword: "long-password-1" });
    expect(valid.success).toBe(true);
    if (valid.success) expect(valid.data.email).toBe("operator@example.test");

    const mismatched = registerSchema.safeParse({ fullName: "Operator Demo", email: "operator@example.test", password: "long-password-1", confirmPassword: "long-password-2" });
    expect(mismatched.success).toBe(false);
  });
});
