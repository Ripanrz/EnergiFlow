import { labelize } from "@/lib/format";
const styles: Record<string, string> = {
  ACTIVE: "bg-emerald-50 text-emerald-700 ring-emerald-600/15", RESOLVED: "bg-emerald-50 text-emerald-700 ring-emerald-600/15", CLOSED: "bg-emerald-50 text-emerald-700 ring-emerald-600/15",
  MAINTENANCE: "bg-amber-50 text-amber-700 ring-amber-600/15", IN_REVIEW: "bg-amber-50 text-amber-700 ring-amber-600/15", MEDIUM: "bg-amber-50 text-amber-700 ring-amber-600/15",
  INACTIVE: "bg-rose-50 text-rose-700 ring-rose-600/15", CRITICAL: "bg-rose-50 text-rose-700 ring-rose-600/15", HIGH: "bg-rose-50 text-rose-700 ring-rose-600/15",
  OPEN: "bg-sky-50 text-sky-700 ring-sky-600/15", LOW: "bg-sky-50 text-sky-700 ring-sky-600/15", ADMIN: "bg-violet-50 text-violet-700 ring-violet-600/15", AUDITOR: "bg-indigo-50 text-indigo-700 ring-indigo-600/15", OPERATOR: "bg-slate-100 text-slate-700 ring-slate-600/10",
};
export function StatusBadge({ value }: { value: string }) { return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide ring-1 ring-inset ${styles[value] ?? "bg-slate-100 text-slate-600 ring-slate-500/10"}`}>{labelize(value)}</span>; }
