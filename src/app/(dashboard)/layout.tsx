import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DashboardShell } from "@/components/layout/dashboard-shell";
export default async function ProtectedLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await getCurrentUser(); if (!user) redirect("/login");
  return <DashboardShell user={{ id: user.id, fullName: user.fullName, email: user.email, role: user.role }}>{children}</DashboardShell>;
}
