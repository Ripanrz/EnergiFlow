import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { cloudStorageEnabled, getEvidence } from "@/lib/storage";
type Context={params:Promise<{filename:string}>};
export async function GET(_req:Request,ctx:Context){
  const user=await getCurrentUser();if(!user)return jsonError("Silakan masuk terlebih dahulu.",401);
  const {filename}=await ctx.params;if(!/^[a-f0-9-]{36}\.(jpg|jpeg|png|webp)$/i.test(filename))return jsonError("File tidak valid.",400);
  const report=await db.inspectionReport.findFirst({where:{evidencePath:filename,...(user.role==="OPERATOR"?{createdById:user.id}:{})},select:{id:true}});
  if(!report)return jsonError("File tidak ditemukan atau tidak diizinkan.",404);
  try{const bytes=cloudStorageEnabled()?await getEvidence(filename):await readFile(path.join(path.resolve(process.env.UPLOAD_DIR||"./storage/uploads"),filename));const body=new Uint8Array(bytes.byteLength);body.set(bytes);const type=filename.toLowerCase().endsWith(".png")?"image/png":filename.toLowerCase().endsWith(".webp")?"image/webp":"image/jpeg";return new NextResponse(body.buffer,{headers:{"Content-Type":type,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});}catch{return jsonError("File tidak ditemukan.",404);}
}
