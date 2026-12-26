"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/auth/auth-layout";
import { apiRequest } from "@/lib/api";

const demos = [
  { role: "Admin IT / Manajemen", email: "admin@energiflow.local", tone: "bg-violet-50 text-violet-700" },
  { role: "Operator Lapangan", email: "operator@energiflow.local", tone: "bg-sky-50 text-sky-700" },
  { role: "Auditor HSSE", email: "auditor@energiflow.local", tone: "bg-emerald-50 text-emerald-700" },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@energiflow.local");
  const [password, setPassword] = useState("Demo123!");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  async function loginWith(credentials: { email: string; password: string }) {
    setBusy(true);
    try {
      await apiRequest("/api/auth/login", { method: "POST", body: JSON.stringify(credentials) });
      toast.success("Berhasil masuk. Selamat datang!");
      router.replace("/dashboard");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Login gagal. Periksa koneksi dan coba kembali.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    await loginWith({ email, password });
  }

  return <AuthLayout activeTab="login">
    <div className="mb-6">
      <p className="text-xs font-bold uppercase tracking-[.17em] text-sky-700">Selamat datang kembali</p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Masuk ke portal</h2>
      <p className="mt-2 text-sm text-slate-500">Gunakan akun perusahaan untuk melanjutkan.</p>
    </div>
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="login-email" className="mb-2 block text-xs font-semibold text-slate-700">Email perusahaan</label>
        <input id="login-email" type="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} autoComplete="username" className="h-12 w-full rounded-xl border-slate-200 bg-slate-50 px-4 text-sm focus:border-sky-500 focus:bg-white focus:ring-sky-100"/>
      </div>
      <div>
        <label htmlFor="login-password" className="mb-2 block text-xs font-semibold text-slate-700">Kata sandi</label>
        <div className="relative">
          <input id="login-password" type={visible ? "text" : "password"} required maxLength={128} value={password} onChange={event => setPassword(event.target.value)} autoComplete="current-password" className="h-12 w-full rounded-xl border-slate-200 bg-slate-50 px-4 pr-12 text-sm focus:border-sky-500 focus:bg-white focus:ring-sky-100"/>
          <button type="button" onClick={() => setVisible(value => !value)} aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-3 top-3.5 rounded p-1 text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">{visible ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
        </div>
      </div>
      <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 text-sm font-bold text-white shadow-lg shadow-sky-600/20 transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60">
        {busy ? "Memverifikasi..." : "Masuk ke dashboard"}<ArrowRight size={16}/>
      </button>
    </form>
    <div className="my-5 flex items-center gap-3"><div className="h-px flex-1 bg-slate-200"/><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Quick demo login</span><div className="h-px flex-1 bg-slate-200"/></div>
    <div className="space-y-2">
      {demos.map(demo => <button key={demo.email} type="button" disabled={busy} onClick={() => { setEmail(demo.email); setPassword("Demo123!"); void loginWith({ email: demo.email, password: "Demo123!" }); }} className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-left transition-colors hover:border-sky-300 hover:bg-sky-50/50 disabled:opacity-60">
        <span className="flex min-w-0 items-center gap-3"><span className={`shrink-0 rounded-lg px-2.5 py-2 text-[10px] font-bold ${demo.tone}`}>{demo.role.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase()}</span><span className="min-w-0"><span className="block truncate text-xs font-semibold text-slate-800">{demo.role}</span><span className="mt-0.5 block truncate text-[10px] text-slate-400">{demo.email}</span></span></span>
        <ArrowRight size={15} className="shrink-0 text-slate-300"/>
      </button>)}
    </div>
    <p className="mt-5 text-center text-[10px] leading-relaxed text-slate-400">Akun demo memakai kata sandi <strong className="text-slate-600">Demo123!</strong>. Jangan gunakan pada lingkungan produksi.</p>
  </AuthLayout>;
}
