export type Role = "ADMIN" | "OPERATOR" | "AUDITOR";
export type ReportStatus = "OPEN" | "IN_REVIEW" | "RESOLVED" | "CLOSED";
export function isRole(value: string): value is Role {
  return value === "ADMIN" || value === "OPERATOR" || value === "AUDITOR";
}
export function isReportStatus(value: string): value is ReportStatus {
  return value === "OPEN" || value === "IN_REVIEW" || value === "RESOLVED" || value === "CLOSED";
}
export const REPORT_STATUS_TRANSITIONS: Record<ReportStatus, readonly ReportStatus[]> = {
  OPEN: ["IN_REVIEW"],
  IN_REVIEW: ["OPEN", "RESOLVED"],
  RESOLVED: ["IN_REVIEW", "CLOSED"],
  CLOSED: [],
};
export function hasRole(role: Role, allowed: readonly Role[]) { return allowed.includes(role); }
export function canReadReport(role: Role, userId: string, createdById: string) { return role !== "OPERATOR" || userId === createdById; }
export function canUpdateReportStatus(role: Role, userId: string, createdById: string) {
  return canReadReport(role, userId, createdById);
}
export function canTransitionReport(from: ReportStatus, to: ReportStatus) {
  return REPORT_STATUS_TRANSITIONS[from].includes(to);
}
export function visibleReportWhere(role: Role, userId: string) { return role === "OPERATOR" ? { createdById: userId } : {}; }
