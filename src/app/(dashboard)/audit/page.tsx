import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuditManager } from "@/components/admin/audit-manager";
export default async function AuditPage(){const user=await getCurrentUser();if(!user)redirect("/login");if(user.role==="OPERATOR")redirect("/dashboard");return <AuditManager/>;}
