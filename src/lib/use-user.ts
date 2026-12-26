"use client";
import { useEffect, useState } from "react";
type User = { id: string; fullName: string; email: string; role: "ADMIN" | "OPERATOR" | "AUDITOR" };
export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  useEffect(() => { let live = true; fetch("/api/auth/me", { cache: "no-store" }).then(r => r.ok ? r.json() : null).then(data => { if (live && data?.user) setUser(data.user); }).catch(() => undefined); return () => { live = false; }; }, []);
  return user;
}
