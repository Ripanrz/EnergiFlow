import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { toCsv } from "@/lib/csv";
import { visibleReportWhere } from "@/lib/policies";
import { jsonError } from "@/lib/http";
export async function GET(request:NextRequest){
  const user=await getCurrentUser();if(!user)return jsonError("Silakan masuk terlebih dahulu.",401);
  if(!["ADMIN","AUDITOR"].includes(user.role))return jsonError("Ekspor hanya tersedia untuk Admin dan Auditor.",403);
  const type=request.nextUrl.searchParams.get("type")??"reports";
  if(type==="assets"){
    const items=await db.asset.findMany({where:{deletedAt:null},orderBy:{code:"asc"}});
    const csv=toCsv(items.map(a=>({kode_aset:a.code,nama:a.name,tipe:a.type,lokasi:a.location,wilayah:a.region,status:a.status,serial_number:a.serialNumber,kapasitas:a.capacity,inspeksi_terakhir:a.lastInspectionAt?.toISOString()??"",inspeksi_berikutnya:a.nextInspectionAt?.toISOString()??""})));
    return new NextResponse(`\uFEFF${csv}`,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=energiflow-assets.csv"}});
  }
  if(type!=="reports")return jsonError("Jenis ekspor tidak dikenal.",400);
  const items=await db.inspectionReport.findMany({where:visibleReportWhere(user.role,user.id),include:{asset:{select:{code:true}},createdBy:{select:{fullName:true}}},orderBy:{createdAt:"desc"}});
  const csv=toCsv(items.map(r=>({kode_tiket:r.ticketCode,judul:r.title,kategori:r.category,lokasi:r.location,aset:r.asset?.code??"",prioritas:r.priority,status:r.status,pelapor:r.createdBy.fullName,dibuat_pada:r.createdAt.toISOString(),ditutup_pada:r.closedAt?.toISOString()??""})));
  return new NextResponse(`\uFEFF${csv}`,{headers:{"Content-Type":"text/csv; charset=utf-8","Content-Disposition":"attachment; filename=energiflow-reports.csv"}});
}
