import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { assetSchema } from "@/lib/validators";
import { jsonError } from "@/lib/http";
type Context = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Context) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  const { id } = await ctx.params;
  const asset = await db.asset.findFirst({ where: { id, deletedAt: null }, include: {
    reports: { where: user.role === "OPERATOR" ? { createdById: user.id } : {}, orderBy: { createdAt: "desc" }, take: 30, select: { id: true, ticketCode: true, title: true, status: true, priority: true, createdAt: true, createdBy: { select: { fullName: true } } } },
  } });
  if (!asset) return jsonError("Aset tidak ditemukan.", 404);
  return NextResponse.json({ asset });
}

export async function PATCH(req: NextRequest, ctx: Context) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  if (user.role !== "ADMIN") return jsonError("Aksi ini hanya tersedia untuk Admin.", 403);
  const { id } = await ctx.params;
  const parsed = assetSchema.partial().safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError("Data aset tidak valid.", 422, parsed.error.flatten());
  if (Object.keys(parsed.data).length === 0) return jsonError("Tidak ada perubahan yang dikirim.", 422);
  try {
    const asset = await db.$transaction(async (tx) => {
      const current = await tx.asset.findFirst({ where: { id, deletedAt: null } });
      if (!current) return null;
      const d = parsed.data;
      const updated = await tx.asset.update({ where: { id }, data: {
        ...d,
        ...(d.installedAt !== undefined ? { installedAt: d.installedAt ? new Date(d.installedAt) : null } : {}),
        ...(d.lastInspectionAt !== undefined ? { lastInspectionAt: d.lastInspectionAt ? new Date(d.lastInspectionAt) : null } : {}),
        ...(d.nextInspectionAt !== undefined ? { nextInspectionAt: d.nextInspectionAt ? new Date(d.nextInspectionAt) : null } : {}),
      } });
      await tx.auditLog.create({ data: { actorId: user.id, entityType: "ASSET", entityId: id, action: "ASSET_UPDATED", description: `Data aset ${updated.code} diperbarui.` } });
      return updated;
    });
    if (!asset) return jsonError("Aset tidak ditemukan.", 404);
    return NextResponse.json({ asset });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return jsonError("Kode aset sudah digunakan.", 409);
    throw error;
  }
}

export async function DELETE(_req: NextRequest, ctx: Context) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  if (user.role !== "ADMIN") return jsonError("Aksi ini hanya tersedia untuk Admin.", 403);
  const { id } = await ctx.params;
  const result = await db.$transaction(async (tx) => {
    const asset = await tx.asset.findFirst({ where: { id, deletedAt: null } });
    if (!asset) return false;
    await tx.asset.update({ where: { id }, data: { deletedAt: new Date(), status: "INACTIVE" } });
    await tx.auditLog.create({ data: { actorId: user.id, entityType: "ASSET", entityId: id, action: "ASSET_ARCHIVED", description: `Aset ${asset.code} diarsipkan (soft delete).` } });
    return true;
  });
  if (!result) return jsonError("Aset tidak ditemukan.", 404);
  return NextResponse.json({ ok: true });
}
