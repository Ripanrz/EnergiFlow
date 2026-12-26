import type { LucideIcon } from "lucide-react";
export function StatCard({ label, value, hint, icon: Icon, accent = "sky" }: { label: string; value: string | number; hint: string; icon: LucideIcon; accent?: "sky" | "emerald" | "amber" | "rose" }) {
  const tones = { sky: "bg-sky-50 text-sky-700", emerald: "bg-emerald-50 text-emerald-700", amber: "bg-amber-50 text-amber-700", rose: "bg-rose-50 text-rose-700" };
  return <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft"><div className="flex items-start justify-between gap-3"><div><p className="text-sm font-medium text-slate-500">{label}</p><p className="mt-3 text-3xl font-bold tracking-tight tabular-nums text-slate-900">{value}</p></div><span className={`rounded-xl p-3 ${tones[accent]}`}><Icon size={20}/></span></div><p className="mt-3 text-xs text-slate-500">{hint}</p></div>;
}
