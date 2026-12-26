"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUpRight, ClipboardList, Database, Search, SearchX } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import { PageHeader } from "@/components/ui/page-header";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/empty-state";

type Asset = { id: string; code: string; name: string; location: string; status: string };
type Report = { id: string; ticketCode: string; title: string; location: string; status: string; priority: string; createdAt: string };

export function SearchResults({ initialQuery }: { initialQuery: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { setQ(initialQuery); }, [initialQuery]);
  useEffect(() => {
    const query = initialQuery.trim();
    if (!query) { setAssets([]); setReports([]); setError(""); setLoading(false); return; }
    const controller = new AbortController();
    setLoading(true);
    setError("");
    apiRequest<{ success: true; data: { assets: Asset[]; reports: Report[] } }>(`/api/search?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted) { setAssets(result.data.assets); setReports(result.data.reports); } })
      .catch(reason => { if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Pencarian gagal. Coba kembali."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [initialQuery]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return <>
    <PageHeader eyebrow="Global lookup" title="Pencarian" description="Cari aset dan tiket inspeksi yang dapat Anda akses." />
    <form onSubmit={submit} className="mb-6 flex gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex flex-1 items-center gap-2 px-2"><Search size={17} className="text-slate-400"/><input autoFocus value={q} onChange={event => setQ(event.target.value)} placeholder="Masukkan kode aset, tiket, judul, atau lokasi..." className="w-full border-0 bg-transparent text-sm outline-none focus:ring-0"/></div>
      <button className="rounded-xl bg-sky-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-sky-700">Cari</button>
    </form>
    {!initialQuery.trim() ? <EmptyState icon={Search} title="Mulai pencarian" description="Masukkan kata kunci untuk menemukan aset atau laporan inspeksi."/> : loading ? <div className="space-y-3"><div className="h-32 animate-pulse rounded-2xl bg-slate-100"/><div className="h-32 animate-pulse rounded-2xl bg-slate-100"/></div> : error ? <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div> : assets.length + reports.length === 0 ? <EmptyState icon={SearchX} title="Tidak ada hasil" description={`Tidak ditemukan aset atau tiket yang cocok dengan “${initialQuery}”.`}/> : <div className="grid gap-5 lg:grid-cols-2">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 p-4"><Database size={16} className="text-sky-600"/><h2 className="text-sm font-bold">Aset</h2><span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">{assets.length}</span></div>
        <div className="divide-y divide-slate-100">{assets.length ? assets.map(asset => <Link key={asset.id} href={`/assets/${asset.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50"><div><p className="text-xs font-bold text-sky-700">{asset.code}</p><p className="mt-1 text-xs text-slate-700">{asset.name}</p><p className="mt-1 text-[10px] text-slate-400">{asset.location}</p></div><div className="flex items-center gap-2"><StatusBadge value={asset.status}/><ArrowUpRight size={14} className="text-slate-400"/></div></Link>) : <p className="p-5 text-xs text-slate-400">Tidak ada hasil aset.</p>}</div>
      </section>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 p-4"><ClipboardList size={16} className="text-sky-600"/><h2 className="text-sm font-bold">Laporan inspeksi</h2><span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] text-slate-500">{reports.length}</span></div>
        <div className="divide-y divide-slate-100">{reports.length ? reports.map(report => <Link key={report.id} href={`/reports/${report.id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50"><div><p className="text-xs font-bold text-sky-700">{report.ticketCode}</p><p className="mt-1 text-xs text-slate-700">{report.title}</p><p className="mt-1 text-[10px] text-slate-400">{report.location} · {formatDateTime(report.createdAt)}</p></div><div className="flex items-center gap-2"><StatusBadge value={report.status}/><ArrowUpRight size={14} className="text-slate-400"/></div></Link>) : <p className="p-5 text-xs text-slate-400">Tidak ada hasil laporan inspeksi.</p>}</div>
      </section>
    </div>}
  </>;
}
