export type Role = "ADMIN" | "OPERATOR" | "AUDITOR";
export type ReportStatus = "OPEN" | "IN_REVIEW" | "RESOLVED" | "CLOSED";
export function hasRole(role: Role, allowed: readonly Role[]) { return allowed.includes(role); }
export function canReadReport(role: Role, userId: string, createdById: string) { return role !== "OPERATOR" || userId === createdById; }
export function canTransitionReport(from: ReportStatus, to: ReportStatus) {
  const transitions: Record<ReportStatus, readonly ReportStatus[]> = {
    OPEN: ["IN_REVIEW"], IN_REVIEW: ["OPEN", "RESOLVED"], RESOLVED: ["IN_REVIEW", "CLOSED"], CLOSED: [],
  };
  return transitions[from].includes(to);
}
export function visibleReportWhere(role: Role, userId: string) { return role === "OPERATOR" ? { createdById: userId } : {}; }
