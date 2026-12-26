import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { getPagination, jsonError } from "@/lib/http";
export async function GET(request:NextRequest){
  const user=await getCurrentUser();if(!user)return jsonError("Silakan masuk terlebih dahulu.",401);
  const p=request.nextUrl.searchParams,{page,limit,skip}=getPagination(p),q=p.get("q")?.trim();
  const search = q ? [{ OR: [{ action: { contains: q } }, { description: { contains: q } }, { entityId: { contains: q } }] }] : [];
  const scope = user.role === "OPERATOR" ? [{ report: { is: { createdById: user.id } } }] : [];
  const where = { ...(scope.length || search.length ? { AND: [...scope, ...search] } : {}) };
  const [items,total]=await Promise.all([db.auditLog.findMany({where,include:{actor:{select:{fullName:true,role:true}}},orderBy:{createdAt:"desc"},skip,take:limit}),db.auditLog.count({where})]);
  return NextResponse.json({items,pagination:{page,limit,total,pages:Math.ceil(total/limit)}});
}
