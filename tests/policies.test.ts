import { describe, expect, it } from "vitest";
import { canReadReport, canTransitionReport, canUpdateReportStatus } from "../src/lib/policies";

describe("report access policy", () => {
  it("limits operators to reports they created", () => {
    expect(canReadReport("OPERATOR", "user-a", "user-a")).toBe(true);
    expect(canReadReport("OPERATOR", "user-a", "user-b")).toBe(false);
    expect(canReadReport("ADMIN", "admin", "user-b")).toBe(true);
    expect(canReadReport("AUDITOR", "auditor", "user-b")).toBe(true);
  });

  it("allows all roles to update reports they can access", () => {
    expect(canUpdateReportStatus("ADMIN", "admin", "user-a")).toBe(true);
    expect(canUpdateReportStatus("AUDITOR", "auditor", "user-a")).toBe(true);
    expect(canUpdateReportStatus("OPERATOR", "user-a", "user-a")).toBe(true);
    expect(canUpdateReportStatus("OPERATOR", "user-a", "user-b")).toBe(false);
  });
});

describe("report status workflow", () => {
  it("allows only defined forward/review transitions", () => {
    expect(canTransitionReport("OPEN", "IN_REVIEW")).toBe(true);
    expect(canTransitionReport("IN_REVIEW", "RESOLVED")).toBe(true);
    expect(canTransitionReport("RESOLVED", "CLOSED")).toBe(true);
    expect(canTransitionReport("RESOLVED", "OPEN")).toBe(false);
  });
  it("keeps closed tickets final", () => {
    expect(canTransitionReport("CLOSED", "OPEN")).toBe(false);
    expect(canTransitionReport("CLOSED", "IN_REVIEW")).toBe(false);
    expect(canTransitionReport("CLOSED", "RESOLVED")).toBe(false);
  });
});
