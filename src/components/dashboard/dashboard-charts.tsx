"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { labelize } from "@/lib/format";

type Props = {
  trend: Array<{ month: string; total: number }>;
  reportStatuses: Array<{ status: string; count: number }>;
  totalReports: number;
};

const COLORS = ["#0EA5E9", "#F59E0B", "#10B981", "#94A3B8"];
const tooltipStyle = { border: "1px solid #E2E8F0", borderRadius: 12, fontSize: 12 };

export function DashboardCharts({ trend, reportStatuses, totalReports }: Props) {
  return <div className="mt-6 grid gap-5 xl:grid-cols-[1.55fr_1fr]">
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div><h2 className="text-sm font-bold text-slate-900">Tren laporan inspeksi</h2><p className="mt-1 text-xs text-slate-400">Jumlah tiket dibuat · 6 bulan terakhir</p></div>
        <span className="rounded-lg bg-sky-50 px-2.5 py-1.5 text-[10px] font-bold text-sky-700">{totalReports} tiket</span>
      </div>
      <div className="mt-6 h-[250px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0"/>
            <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#94A3B8", fontSize: 11 }}/>
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fill: "#94A3B8", fontSize: 11 }}/>
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}/>
            <Bar dataKey="total" name="Laporan" fill="#0284C7" radius={[6, 6, 0, 0]} maxBarSize={42} isAnimationActive={false}/>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <h2 className="text-sm font-bold text-slate-900">Komposisi status tiket</h2>
      <p className="mt-1 text-xs text-slate-400">Distribusi laporan inspeksi</p>
      <div className="mt-3 flex h-[170px] items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={reportStatuses} dataKey="count" nameKey="status" innerRadius={52} outerRadius={76} paddingAngle={3} stroke="none" isAnimationActive={false}>
              {reportStatuses.map((entry, index) => <Cell key={entry.status} fill={COLORS[index % COLORS.length]}/>)}
            </Pie>
            <Tooltip contentStyle={tooltipStyle}/>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        {reportStatuses.map((entry, index) => <div key={entry.status} className="flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-[11px] text-slate-500"><span className="h-2 w-2 rounded-full" style={{ background: COLORS[index % COLORS.length] }}/>{labelize(entry.status)}</span>
          <span className="text-xs font-bold tabular-nums">{entry.count}</span>
        </div>)}
      </div>
    </section>
  </div>;
}
