import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";
import { cloudStorageEnabled, putEvidence } from "@/lib/storage";
const allowed=new Map([["image/jpeg","jpg"],["image/png","png"],["image/webp","webp"]]);
export async function POST(request:NextRequest){
  const user=await getCurrentUser();if(!user)return jsonError("Silakan masuk terlebih dahulu.",401);
  if(user.role==="AUDITOR")return jsonError("Auditor tidak dapat mengunggah bukti inspeksi.",403);
  const maxBytes=(Number(process.env.MAX_UPLOAD_MB)||5)*1024*1024;
  const contentLength=Number(request.headers.get("content-length")||0);
  if(contentLength>maxBytes+256*1024)return jsonError("Ukuran unggahan melebihi batas.",413);
  const form=await request.formData().catch(()=>null),file=form?.get("file");
  if(!(file instanceof File))return jsonError("File bukti tidak ditemukan.",400);
  const ext=allowed.get(file.type);if(!ext)return jsonError("Format file harus JPG, PNG, atau WEBP.",415);
  if(file.size>maxBytes)return jsonError("Ukuran file terlalu besar.",413);
  const bytes=Buffer.from(await file.arrayBuffer());
  const valid=ext==="jpg"?bytes[0]===0xff&&bytes[1]===0xd8:ext==="png"?bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):bytes.subarray(0,4).toString()==="RIFF"&&bytes.subarray(8,12).toString()==="WEBP";
  if(!valid)return jsonError("Isi file tidak sesuai dengan tipe gambar.",415);
  const filename=`${randomUUID()}.${ext}`;
  if(cloudStorageEnabled()){await putEvidence(filename,bytes,file.type);}
  else {const directory=path.resolve(process.env.UPLOAD_DIR||"./storage/uploads");await mkdir(directory,{recursive:true});await writeFile(path.join(directory,filename),bytes,{flag:"wx",mode:0o600});}
  return NextResponse.json({evidencePath:filename},{status:201});
}
