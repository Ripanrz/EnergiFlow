"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, LogOut, MoreHorizontal, Settings, UserRound } from "lucide-react";

type User = { fullName: string; email: string; role: "ADMIN" | "OPERATOR" | "AUDITOR" };
type ProfileMenuProps = { user: User; onLogout: () => Promise<void>; placement: "sidebar" | "topbar"; compact?: boolean };

const roleNames: Record<User["role"], string> = { ADMIN: "Admin IT / Manajemen", OPERATOR: "Operator Lapangan", AUDITOR: "Auditor HSSE" };

function initials(name: string) {
  return name.trim().split(/\s+/).map(part => part[0]).slice(0, 2).join("").toUpperCase();
}

export function ProfileMenu({ user, onLogout, placement, compact = false }: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const isSidebar = placement === "sidebar";

  return <div className={`relative ${isSidebar ? "w-full" : ""}`}>
    <button
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      title={isSidebar && compact ? `${user.fullName} · ${roleNames[user.role]}` : undefined}
      aria-label={isSidebar && compact ? `Profil ${user.fullName}, ${roleNames[user.role]}` : "Menu profil"}
      onClick={() => setOpen(value => !value)}
      className={isSidebar
        ? compact
          ? "mx-auto flex h-10 w-10 items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          : "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-white/[.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        : "flex items-center gap-2 rounded-xl p-1.5 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"}
    >
      <span className={`flex shrink-0 items-center justify-center rounded-full font-bold ${isSidebar ? "h-9 w-9 bg-slate-700 text-xs text-white" : "h-8 w-8 bg-sky-100 text-[10px] text-sky-700"}`}>{initials(user.fullName)}</span>
      {isSidebar && !compact && <>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-xs font-semibold text-slate-100">{user.fullName}</span>
          <span className="mt-0.5 truncate text-[10px] text-slate-400">{roleNames[user.role]}</span>
        </span>
        <MoreHorizontal size={17} className="shrink-0 text-slate-400"/>
      </>}
      {!isSidebar && <><span className="hidden max-w-28 truncate text-xs font-semibold text-slate-700 sm:block">{user.fullName.split(" ")[0]}</span><ChevronDown size={14} className="text-slate-400"/></>}
    </button>
    {open && <>
      <button
        type="button"
        aria-label="Tutup menu profil"
        className={`no-print fixed inset-0 cursor-default ${isSidebar ? "z-30" : "z-20"}`}
        onClick={() => setOpen(false)}
      />
      <div
        role="menu"
        aria-label="Akun pengguna"
        className={`absolute z-40 w-56 rounded-xl border p-2 shadow-xl ${isSidebar
          ? compact
            ? "bottom-0 left-full ml-2 border-slate-700 bg-[#0F172A] text-slate-100"
            : "bottom-[calc(100%+8px)] left-0 border-slate-700 bg-[#0F172A] text-slate-100"
          : "right-0 top-full mt-2 border-slate-200 bg-white text-slate-800"}`}
      >
        <div className={`border-b px-3 py-2 ${isSidebar ? "border-white/10" : "border-slate-100"}`}>
          <p className="truncate text-xs font-semibold">{user.fullName}</p>
          <p className={`mt-0.5 truncate text-[10px] ${isSidebar ? "text-slate-400" : "text-slate-400"}`}>{roleNames[user.role]} · {user.email}</p>
        </div>
        <Link role="menuitem" href="/profile#profile-overview" onClick={() => setOpen(false)} className={`mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${isSidebar ? "text-slate-300 hover:bg-white/[.06]" : "text-slate-600 hover:bg-slate-50"}`}><UserRound size={14}/> Lihat profil</Link>
        <Link role="menuitem" href="/profile#profile-settings" onClick={() => setOpen(false)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs ${isSidebar ? "text-slate-300 hover:bg-white/[.06]" : "text-slate-600 hover:bg-slate-50"}`}><Settings size={14}/> Pengaturan</Link>
        <button role="menuitem" type="button" onClick={() => { setOpen(false); void onLogout(); }} className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs ${isSidebar ? "text-rose-300 hover:bg-rose-500/10" : "text-rose-600 hover:bg-rose-50"}`}><LogOut size={14}/> Keluar</button>
      </div>
    </>}
  </div>;
}
