import Link from "next/link";
import { Activity, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";

export function AuthLayout({ activeTab, children }: { activeTab: "login" | "register"; children: React.ReactNode }) {
  return <main className="grid min-h-screen bg-white lg:grid-cols-[1.02fr_.98fr]">
    <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#0F172A] px-10 py-8 text-white lg:flex xl:px-16 xl:py-10">
      <div aria-hidden="true" className="absolute -right-36 -top-32 h-[520px] w-[520px] rounded-full border border-sky-400/15"/>
      <div aria-hidden="true" className="absolute -right-12 -top-8 h-[360px] w-[360px] rounded-full border border-sky-400/15"/>
      <div aria-hidden="true" className="absolute -bottom-52 -left-24 h-[560px] w-[560px] rounded-full bg-sky-500/10 blur-3xl"/>
      <div className="relative z-10 flex items-center gap-3">
        <BrandLogo size={44} priority/>
        <div><p className="text-xl font-bold">Energi<span className="text-sky-400">Flow</span></p><p className="text-[9px] font-semibold uppercase tracking-[.23em] text-slate-400">Energy Operations</p></div>
      </div>
      <div className="relative z-10 max-w-xl py-8">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-sky-300"><Activity size={13}/> Operational intelligence platform</div>
        <h1 className="text-4xl font-bold leading-[1.12] tracking-tight xl:text-[56px]">Aset terjaga.<br/><span className="text-sky-400">Operasi terkendali.</span></h1>
        <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">Satu ruang kerja untuk memantau aset, menindaklanjuti temuan lapangan, dan menjaga akuntabilitas operasional.</p>
        <div className="mt-8 grid max-w-lg grid-cols-3 gap-3">
          {[["360°", "Asset visibility"], ["24/7", "Field readiness"], ["Trace", "Audit trail"]].map(([value, label]) => <div key={value} className="rounded-xl border border-white/10 bg-white/[.04] p-3.5"><p className="text-lg font-bold">{value}</p><p className="mt-1 text-[10px] text-slate-400">{label}</p></div>)}
        </div>
      </div>
      <div className="relative z-10 flex items-center justify-between gap-3 text-[10px] text-slate-500"><span>© 2026 EnergiFlow · Portfolio Demonstration</span><span className="flex items-center gap-1.5"><ShieldCheck size={13} className="text-emerald-400"/> Role-based access</span></div>
    </section>
    <section className="flex min-h-screen items-center justify-center px-5 py-6 sm:px-10 sm:py-8">
      <div className="w-full max-w-[420px]">
        <div className="mb-6 flex items-center gap-3 lg:hidden">
          <BrandLogo size={40} priority/>
          <div><p className="text-lg font-bold">Energi<span className="text-sky-600">Flow</span></p><p className="text-[9px] font-semibold uppercase tracking-[.18em] text-slate-400">Energy Operations</p></div>
        </div>
        <nav aria-label="Autentikasi" className="mb-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
          <Link href="/login" aria-current={activeTab === "login" ? "page" : undefined} className={`rounded-lg px-4 py-2.5 text-center text-xs font-semibold transition-colors ${activeTab === "login" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>Masuk</Link>
          <Link href="/register" aria-current={activeTab === "register" ? "page" : undefined} className={`rounded-lg px-4 py-2.5 text-center text-xs font-semibold transition-colors ${activeTab === "register" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>Daftar akun</Link>
        </nav>
        {children}
      </div>
    </section>
  </main>;
}
