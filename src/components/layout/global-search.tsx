"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ClipboardList, Database, Search, SearchX } from "lucide-react";
import { apiRequest } from "@/lib/api";
import { StatusBadge } from "@/components/ui/status-badge";

type Asset = { id: string; code: string; name: string; location: string; status: string };
type Report = { id: string; ticketCode: string; title: string; location: string; status: string; priority: string };
type SearchData = { assets: Asset[]; reports: Report[] };

const emptyResults: SearchData = { assets: [], reports: [] };

export function GlobalSearch() {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchData>(emptyResults);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const value = query.trim();
    if (!value) {
      setResults(emptyResults);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError("");
    const timeout = window.setTimeout(async () => {
      try {
        const response = await apiRequest<{ success: true; data: SearchData }>(`/api/search?q=${encodeURIComponent(value)}`, { signal: controller.signal });
        if (!controller.signal.aborted) setResults(response.data);
      } catch (reason) {
        if (!controller.signal.aborted) {
          setResults(emptyResults);
          setError(reason instanceof Error ? reason.message : "Pencarian gagal. Coba kembali.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 300);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    if (mobileOpen) inputRef.current?.focus();
  }, [mobileOpen]);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !wrapperRef.current?.contains(event.target)) {
        setOpen(false);
        setMobileOpen(false);
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;
    setOpen(false);
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(value)}`);
  }

  const hasResults = results.assets.length > 0 || results.reports.length > 0;

  return <div ref={wrapperRef} className="relative flex items-center">
    <button type="button" aria-label="Buka pencarian" aria-expanded={mobileOpen} onClick={() => { setMobileOpen(value => !value); setOpen(true); }} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 md:hidden"><Search size={18}/></button>
    <div className={`${mobileOpen ? "absolute right-0 top-full z-30 w-[min(90vw,22rem)] md:static md:z-auto md:w-64" : "hidden md:block md:w-64"}`}>
      <form onSubmit={submit} role="search" className="flex h-10 w-full items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 shadow-sm md:shadow-none">
        <Search size={15} className="shrink-0 text-slate-400"/>
        <label htmlFor="global-search" className="sr-only">Cari aset atau tiket</label>
        <input ref={inputRef} id="global-search" value={query} onFocus={() => setOpen(true)} onChange={event => { setQuery(event.target.value); setResults(emptyResults); setError(""); setLoading(Boolean(event.target.value.trim())); setOpen(true); }} placeholder="Cari aset atau tiket..." className="w-full min-w-0 border-0 bg-transparent p-0 text-xs placeholder:text-slate-400 focus:ring-0"/>
        <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[9px] text-slate-400 md:block">↵</kbd>
      </form>
      {open && query.trim() && <div id="global-search-results" role="region" aria-label="Hasil pencarian" className="absolute right-0 top-[calc(100%+8px)] z-40 max-h-[min(70vh,30rem)] w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl md:w-[26rem]">
        {loading ? <p role="status" className="px-3 py-4 text-xs text-slate-500">Mencari aset dan laporan...</p>
          : error ? <p role="alert" className="px-3 py-4 text-xs text-rose-700">{error}</p>
          : !hasResults ? <div className="flex items-center gap-2 px-3 py-4 text-xs text-slate-500"><SearchX size={15}/> Tidak ada hasil untuk “{query.trim()}”.</div>
          : <>
            {results.assets.length > 0 && <section aria-label="Hasil aset">
              <div className="flex items-center gap-2 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400"><Database size={13}/> Aset</div>
              {results.assets.map(asset => <Link key={asset.id} href={`/assets/${asset.id}`} onClick={() => { setOpen(false); setMobileOpen(false); }} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-slate-50">
                <span className="min-w-0"><span className="block truncate text-xs font-semibold text-sky-700">{asset.code} · {asset.name}</span><span className="mt-1 block truncate text-[10px] text-slate-400">{asset.location}</span></span><StatusBadge value={asset.status}/>
              </Link>)}
            </section>}
            {results.reports.length > 0 && <section aria-label="Hasil laporan" className={results.assets.length ? "mt-2 border-t border-slate-100 pt-2" : ""}>
              <div className="flex items-center gap-2 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-400"><ClipboardList size={13}/> Laporan inspeksi</div>
              {results.reports.map(report => <Link key={report.id} href={`/reports/${report.id}`} onClick={() => { setOpen(false); setMobileOpen(false); }} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 hover:bg-slate-50">
                <span className="min-w-0"><span className="block truncate text-xs font-semibold text-sky-700">{report.ticketCode} · {report.title}</span><span className="mt-1 block truncate text-[10px] text-slate-400">{report.location}</span></span><StatusBadge value={report.status}/>
              </Link>)}
            </section>}
            <button type="button" onClick={submit} className="mt-2 w-full border-t border-slate-100 px-3 py-2.5 text-left text-xs font-semibold text-sky-700 hover:bg-sky-50">Lihat semua hasil</button>
          </>}
      </div>}
    </div>
  </div>;
}
