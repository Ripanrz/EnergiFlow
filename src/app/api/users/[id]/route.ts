import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { userUpdateSchema } from "@/lib/validators";
import { jsonError } from "@/lib/http";
type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, ctx: Context) {
  const actor = await getCurrentUser();
  if (!actor) return jsonError("Silakan masuk terlebih dahulu.", 401);
  if (actor.role !== "ADMIN") return jsonError("Hanya Admin yang dapat mengelola pengguna.", 403);
  const actorId = actor.id;
  const { id } = await ctx.params;
  if (id === actor.id) return jsonError("Admin tidak dapat mengubah status atau peran akunnya sendiri dari halaman ini.", 409);
  const parsed = userUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Perubahan pengguna tidak valid.", 422, parsed.error.flatten());
  if (Object.keys(parsed.data).length === 0) return jsonError("Tidak ada perubahan yang dikirim.", 422);

  const result = await db.$transaction(async (tx) => {
    const target = await tx.user.findUnique({ where: { id } });
    if (!target) return { error: "Pengguna tidak ditemukan.", status: 404 as const };
    const removesActiveAdmin = target.role === "ADMIN" && target.isActive &&
      ((parsed.data.role !== undefined && parsed.data.role !== "ADMIN") || parsed.data.isActive === false);
    if (removesActiveAdmin) {
      const activeAdmins = await tx.user.count({ where: { role: "ADMIN", isActive: true } });
      if (activeAdmins <= 1) return { error: "Minimal harus ada satu akun Admin aktif.", status: 409 as const };
    }
    const updated = await tx.user.update({ where: { id }, data: parsed.data, select: { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true } });
    await tx.auditLog.create({ data: { actorId, entityType: "USER", entityId: id, action: "USER_UPDATED", description: `Akun ${updated.email} diperbarui.` } });
    return { user: updated };
  });
  if ("error" in result && result.error) return jsonError(result.error, result.status);
  return NextResponse.json({ user: result.user });
}
