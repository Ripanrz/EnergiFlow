"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { AuthLayout } from "@/components/auth/auth-layout";
import { apiRequest } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    setBusy(true);
    try {
      await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ fullName, email, password, confirmPassword }),
      });
      toast.success("Akun berhasil dibuat. Silakan masuk.");
      router.replace("/login");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Pendaftaran gagal. Periksa data dan coba kembali.");
    } finally {
      setBusy(false);
    }
  }

  return <AuthLayout activeTab="register">
    <div className="mb-5">
      <p className="text-xs font-bold uppercase tracking-[.17em] text-sky-700">Akun baru</p>
      <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Daftar EnergiFlow</h2>
      <p className="mt-2 text-sm text-slate-500">Buat akun Operator untuk mulai menggunakan portal.</p>
    </div>
    <form onSubmit={submit} className="space-y-3.5">
      <div>
        <label htmlFor="register-name" className="mb-1.5 block text-xs font-semibold text-slate-700">Nama lengkap</label>
        <input id="register-name" type="text" required minLength={3} maxLength={100} autoComplete="name" value={fullName} onChange={event => setFullName(event.target.value)} className="h-11 w-full rounded-xl border-slate-200 bg-slate-50 px-4 text-sm focus:border-sky-500 focus:bg-white focus:ring-sky-100"/>
      </div>
      <div>
        <label htmlFor="register-email" className="mb-1.5 block text-xs font-semibold text-slate-700">Email perusahaan</label>
        <input id="register-email" type="email" required maxLength={254} autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} className="h-11 w-full rounded-xl border-slate-200 bg-slate-50 px-4 text-sm focus:border-sky-500 focus:bg-white focus:ring-sky-100"/>
      </div>
      <div>
        <label htmlFor="register-password" className="mb-1.5 block text-xs font-semibold text-slate-700">Kata sandi</label>
        <div className="relative">
          <input id="register-password" type={visible ? "text" : "password"} required minLength={10} maxLength={128} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} aria-describedby="password-hint" className="h-11 w-full rounded-xl border-slate-200 bg-slate-50 px-4 pr-12 text-sm focus:border-sky-500 focus:bg-white focus:ring-sky-100"/>
          <button type="button" onClick={() => setVisible(value => !value)} aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-3 top-3 rounded p-1 text-slate-400 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">{visible ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
        </div>
        <p id="password-hint" className="mt-1 text-[10px] text-slate-400">Gunakan minimal 10 karakter.</p>
      </div>
      <div>
        <label htmlFor="register-confirm-password" className="mb-1.5 block text-xs font-semibold text-slate-700">Konfirmasi kata sandi</label>
        <input id="register-confirm-password" type={visible ? "text" : "password"} required minLength={10} maxLength={128} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} aria-invalid={confirmPassword.length > 0 && password !== confirmPassword} className="h-11 w-full rounded-xl border-slate-200 bg-slate-50 px-4 text-sm focus:border-sky-500 focus:bg-white focus:ring-sky-100"/>
      </div>
      <p className="text-[10px] leading-relaxed text-slate-400">Akun yang didaftarkan memiliki role Operator. Hak akses tambahan hanya dapat diberikan oleh Admin.</p>
      <button disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-sky-600 text-sm font-bold text-white shadow-lg shadow-sky-600/20 transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60">
        {busy ? "Membuat akun..." : "Buat akun"}<ArrowRight size={16}/>
      </button>
    </form>
  </AuthLayout>;
}
