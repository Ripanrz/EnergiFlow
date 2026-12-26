import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { ReportForm } from "@/components/reports/report-form";
export default async function NewReportPage(){const user=await getCurrentUser();if(!user)redirect("/login");if(user.role==="AUDITOR")redirect("/reports");return <ReportForm/>;}
