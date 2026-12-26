"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { ArrowLeft, Camera, CheckCircle2, FileImage, MapPin, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { labelize } from "@/lib/format";
import { reportSchema } from "@/lib/validators";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";

type Asset = { id: string; code: string; name: string; location: string; status: string };
type ReportInput = { title: string; description: string; category: string; location: string; priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"; assetId?: string | null; evidencePath?: string | null };
const input = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-100";

export function ReportForm() {
  const router = useRouter();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loadingAssets, setLoadingAssets] = useState(true);
  const [saving, setSaving] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const { register, handleSubmit, formState: { errors } } = useForm<ReportInput>({
    defaultValues: { title: "", description: "", category: "HSSE", location: "", priority: "MEDIUM", assetId: "", evidencePath: "" },
  });

  useEffect(() => {
    apiRequest<{ items: Asset[] }>("/api/assets?limit=100").then(data => setAssets(data.items))
      .catch(() => toast.error("Daftar aset tidak dapat dimuat."))
      .finally(() => setLoadingAssets(false));
  }, []);

  useEffect(() => {
    if (!file) { setPreview(""); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const submit = handleSubmit(async (raw) => {
    setSaving(true);
    try {
      const initial = reportSchema.safeParse({ ...raw, assetId: raw.assetId || null, evidencePath: null });
      if (!initial.success) {
        toast.error(initial.error.issues[0]?.message ?? "Periksa kembali data laporan.");
        return;
      }
      let evidencePath = "";
      if (file) {
        const body = new FormData();
        body.append("file", file);
        const uploaded = await apiRequest<{ evidencePath: string }>("/api/uploads", { method: "POST", body });
        evidencePath = uploaded.evidencePath;
      }
      const validated = reportSchema.safeParse({ ...initial.data, evidencePath: evidencePath || null });
      if (!validated.success) {
        toast.error(validated.error.issues[0]?.message ?? "Data laporan tidak valid.");
        return;
      }
      const result = await apiRequest<{ report: { id: string; ticketCode: string } }>("/api/reports", { method: "POST", body: JSON.stringify(validated.data) });
      toast.success(`Laporan ${result.report.ticketCode} berhasil dibuat.`);
      router.replace(`/reports/${result.report.id}`);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Gagal mengirim laporan.");
    } finally {
      setSaving(false);
    }
  });

  return <>
    <div className="mb-4"><Link href="/reports" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-sky-700"><ArrowLeft size={14}/> Kembali ke laporan</Link></div>
    <PageHeader eyebrow="New field report" title="Buat Laporan Inspeksi" description="Catat temuan secara faktual. Sertakan bukti visual bila tersedia."/>
    <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-sm font-bold">Informasi temuan</h2>
          <p className="mt-1 text-xs text-slate-500">Tuliskan kondisi yang diamati, bukan dugaan penyebab yang belum diverifikasi.</p>
          <div className="mt-5 space-y-4">
            <label className="block text-xs font-semibold text-slate-600">Judul temuan *
              <input minLength={5} maxLength={150} className={`${input} mt-1.5 font-normal ${errors.title ? "border-rose-300" : ""}`} placeholder="Contoh: Kebocoran minor pada sambungan pipa" {...register("title", { required: "Judul wajib diisi." })}/>
              {errors.title && <span className="mt-1 block text-[10px] text-rose-600">{errors.title.message}</span>}
            </label>
            <label className="block text-xs font-semibold text-slate-600">Deskripsi kondisi *
              <textarea rows={6} maxLength={3000} className={`${input} mt-1.5 font-normal ${errors.description ? "border-rose-300" : ""}`} placeholder="Jelaskan apa yang ditemukan, kondisi aktual, dampak langsung, dan tindakan sementara yang sudah dilakukan..." {...register("description", { required: "Deskripsi wajib diisi." })}/>
              {errors.description && <span className="mt-1 block text-[10px] text-rose-600">{errors.description.message}</span>}
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-semibold text-slate-600">Kategori *
                <select className={`${input} mt-1.5 font-normal`} {...register("category")}>{["HSSE", "MECHANICAL", "ELECTRICAL", "INSTRUMENTATION", "PIPELINE", "OPERATIONS", "ENVIRONMENT", "OTHER"].map(value => <option key={value} value={value}>{labelize(value)}</option>)}</select>
              </label>
              <label className="block text-xs font-semibold text-slate-600">Prioritas *
                <select className={`${input} mt-1.5 font-normal`} {...register("priority")}>{["LOW", "MEDIUM", "HIGH", "CRITICAL"].map(value => <option key={value} value={value}>{labelize(value)}</option>)}</select>
              </label>
            </div>
            <label className="block text-xs font-semibold text-slate-600">Lokasi temuan *
              <div className="relative mt-1.5"><MapPin size={16} className="absolute left-3 top-3.5 text-slate-400"/><input className={`${input} pl-9 font-normal ${errors.location ? "border-rose-300" : ""}`} placeholder="Area / unit / koordinat operasional" {...register("location", { required: "Lokasi wajib diisi." })}/></div>
              {errors.location && <span className="mt-1 block text-[10px] text-rose-600">{errors.location.message}</span>}
            </label>
            <label className="block text-xs font-semibold text-slate-600">Aset terkait (opsional)
              <select className={`${input} mt-1.5 font-normal`} {...register("assetId")}><option value="">Tidak terkait dengan aset tertentu</option>{assets.map(asset => <option key={asset.id} value={asset.id}>{asset.code} — {asset.name} ({asset.location})</option>)}</select>
              {loadingAssets && <span className="mt-1 block text-[10px] text-slate-400">Memuat data aset...</span>}
            </label>
          </div>
        </section>
      </div>
      <aside className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2"><Camera size={17} className="text-sky-600"/><h2 className="text-sm font-bold">Bukti visual</h2></div>
          <p className="mt-1 text-xs leading-5 text-slate-500">Unggah foto JPG, PNG, atau WEBP. Maksimum 5 MB.</p>
          <input id="evidence" type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={event => { const selected = event.target.files?.[0] ?? null; if (selected && selected.size > 5 * 1024 * 1024) { toast.error("Ukuran file melebihi 5 MB."); event.target.value = ""; return; } setFile(selected); }}/>
          <label htmlFor="evidence" className="mt-4 flex cursor-pointer flex-col items-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-7 text-center transition hover:border-sky-300 hover:bg-sky-50"><UploadCloud size={25} className="text-sky-600"/><span className="mt-2 text-xs font-bold text-slate-700">Klik untuk memilih foto</span><span className="mt-1 text-[10px] text-slate-400">JPG / PNG / WEBP · maks. 5 MB</span></label>
          {preview && <div className="relative mt-3 overflow-hidden rounded-xl border border-slate-200"><img src={preview} alt="Pratinjau bukti" className="max-h-56 w-full bg-slate-900/5 object-contain"/><button type="button" onClick={() => { setFile(null); const fileInput = document.getElementById("evidence") as HTMLInputElement | null; if (fileInput) fileInput.value = ""; }} className="absolute right-2 top-2 rounded-lg bg-white/90 p-2 text-slate-600 shadow"><X size={14}/></button><div className="flex items-center gap-2 p-2 text-[10px] text-slate-500"><FileImage size={13}/><span className="truncate">{file?.name}</span></div></div>}
        </section>
        <section className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4"><div className="flex gap-2"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-sky-700"/><div><p className="text-xs font-bold text-sky-900">Sebelum mengirim</p><p className="mt-1 text-[11px] leading-5 text-sky-800">Pastikan lokasi, deskripsi kondisi, dan tingkat urgensi sesuai hasil pengamatan. Tiket akan tercatat dalam audit trail.</p></div></div></section>
        <div className="flex flex-col gap-2"><Button type="submit" disabled={saving} className="w-full">{saving ? "Mengirim laporan..." : "Kirim Laporan Inspeksi"}</Button><Link href="/reports" className="inline-flex w-full items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2">Batal</Link></div>
      </aside>
    </form>
  </>;
}
