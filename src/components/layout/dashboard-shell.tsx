"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, ClipboardList, Database, Gauge, Menu, PanelLeftClose, PanelLeftOpen, ShieldCheck, Users, X } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { BrandLogo } from "@/components/ui/brand-logo";
import { GlobalSearch } from "@/components/layout/global-search";
import { ProfileMenu } from "@/components/layout/profile-menu";

type User = { id: string; fullName: string; email: string; role: "ADMIN" | "OPERATOR" | "AUDITOR" };
const navItems = [
  { section: "workspace", href: "/dashboard", label: "Dashboard", icon: Gauge, roles: ["ADMIN", "OPERATOR", "AUDITOR"] },
  { section: "workspace", href: "/assets", label: "Manajemen Aset", icon: Database, roles: ["ADMIN", "OPERATOR", "AUDITOR"] },
  { section: "workspace", href: "/reports", label: "Laporan Inspeksi", icon: ClipboardList, roles: ["ADMIN", "OPERATOR", "AUDITOR"] },
  { section: "system", href: "/users", label: "Pengguna & Akses", icon: Users, roles: ["ADMIN"] },
  { section: "system", href: "/audit", label: "Audit Trail", icon: ShieldCheck, roles: ["ADMIN", "AUDITOR"] },
];
const navSections = [
  { key: "workspace", label: "Ruang kerja" },
  { key: "system", label: "Sistem" },
];
export function DashboardShell({ user, children }: { user: User; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => {
    setCollapsed(window.localStorage.getItem("energiflow-sidebar-collapsed") === "true");
  }, []);
  const links = navItems.filter(item => item.roles.includes(user.role));
  const compact = collapsed && !mobileOpen;
  const activeLabel = navItems.find(item => pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href)))?.label ?? (pathname === "/profile" ? "Profil" : "Workspace");

  async function logout() {
    try {
      await apiRequest("/api/auth/logout", { method: "POST" });
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Tidak dapat mengakhiri sesi.");
    }
  }

  function toggleCollapsed() {
    const next = !collapsed;
    setCollapsed(next);
    window.localStorage.setItem("energiflow-sidebar-collapsed", String(next));
  }

  const sidebar = <>
    <div className={`flex h-[76px] shrink-0 items-center border-b border-white/10 ${compact ? "justify-center px-2" : "gap-3 px-5"}`}>
      {compact ? <button aria-label="Perluas sidebar" aria-controls="dashboard-sidebar" aria-expanded="false" title="Perluas sidebar" onClick={toggleCollapsed} className="group relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400">
        <BrandLogo size={40} priority className="transition-opacity duration-200 group-hover:opacity-30"/>
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-sky-300 opacity-0 transition-opacity duration-200 group-hover:opacity-100"><PanelLeftOpen size={20}/></span>
      </button> : <>
        <BrandLogo size={40} priority/>
        <div className="min-w-0"><p className="text-[17px] font-bold tracking-tight text-white">Energi<span className="text-sky-400">Flow</span></p><p className="text-[9px] font-semibold uppercase tracking-[.2em] text-slate-400">Enterprise Operations</p></div>
        {mobileOpen
          ? <button aria-label="Tutup navigasi" className="ml-auto rounded-lg p-2 text-slate-300 lg:hidden" onClick={() => setMobileOpen(false)}><X size={18}/></button>
          : <button aria-label="Ciutkan sidebar" aria-controls="dashboard-sidebar" aria-expanded="true" title="Ciutkan sidebar" className="ml-auto rounded-lg p-2 text-slate-400 transition-colors hover:bg-white/[.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400" onClick={toggleCollapsed}><PanelLeftClose size={18}/></button>}
      </>}
    </div>
    <div className={`sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-6 ${compact ? "px-2" : ""}`}>
      {navSections.map(section => {
        const sectionLinks = links.filter(item => item.section === section.key);
        if (sectionLinks.length === 0) return null;
        return <section key={section.key} className="mb-6 last:mb-0">
          {!compact && <p className="px-3 pb-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-500">{section.label}</p>}
          <nav aria-label={section.label} className="space-y-1">
            {sectionLinks.map(item => {
              const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
              const Icon = item.icon;
              return <Link key={item.href} href={item.href} title={compact ? item.label : undefined} aria-current={active ? "page" : undefined} onClick={() => setMobileOpen(false)} className={`group flex items-center rounded-xl py-3 text-[13px] font-medium transition ${compact ? "justify-center px-2" : "gap-3 px-3"} ${active ? "bg-sky-500/15 text-sky-300 ring-1 ring-inset ring-sky-400/20" : "text-slate-400 hover:bg-white/[.06] hover:text-slate-100"}`}><Icon size={17} className={active ? "text-sky-400" : "text-slate-500"}/>{!compact && item.label}{!compact && active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-sky-400"/>}</Link>;
            })}
          </nav>
        </section>;
      })}
    </div>
    <div className="mt-auto shrink-0 border-t border-slate-800/80 p-3">
      <ProfileMenu user={user} onLogout={logout} placement="sidebar" compact={compact}/>
    </div>
  </>;

  return <div className="min-h-screen bg-[#F8FAFC] text-slate-800">
    <aside id="dashboard-sidebar" className={`no-print fixed inset-y-0 left-0 z-30 hidden h-screen flex-col bg-[#0F172A] transition-[width] duration-300 ease-in-out motion-reduce:transition-none lg:flex ${collapsed ? "w-[76px]" : "w-[260px]"}`}>{sidebar}</aside>
    {mobileOpen && <div className="no-print fixed inset-0 z-40 bg-slate-950/40 lg:hidden" onClick={() => setMobileOpen(false)}><aside className="flex h-full w-[280px] flex-col bg-[#0F172A] shadow-2xl" onClick={event => event.stopPropagation()}>{sidebar}</aside></div>}
    <div className={`transition-[padding] duration-300 ease-in-out motion-reduce:transition-none ${collapsed ? "lg:pl-[76px]" : "lg:pl-[260px]"}`}>
      <header className="no-print sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200/80 bg-white/90 px-3 backdrop-blur-xl sm:px-7">
        <div className="flex items-center gap-3">
          <button aria-label="Buka navigasi" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(true)}><Menu size={20}/></button>
          <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex"><span>Workspace</span><span>/</span><span className="font-semibold text-slate-700">{activeLabel}</span></div>
          <div className="flex items-center gap-2 sm:hidden"><BrandLogo size={26} priority/><p className="text-sm font-bold text-slate-900">EnergiFlow</p></div>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          <GlobalSearch/>
          <Link href="/reports?status=OPEN" aria-label="Laporan terbuka" className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-100"><Bell size={18}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500 ring-2 ring-white"/></Link>
          <ProfileMenu user={user} onLogout={logout} placement="topbar"/>
        </div>
      </header>
      <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-7 lg:px-9">{children}</main>
      <footer className="no-print px-7 pb-6 pt-2 text-center text-[10px] text-slate-400">EnergiFlow v1.0.0 · Enterprise Asset & Field Inspection Portal</footer>
    </div>
  </div>;
}
