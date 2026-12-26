import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { profileSchema } from "@/lib/validators";
import { jsonError } from "@/lib/http";
export async function PATCH(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  const parsed = profileSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Nama profil tidak valid.", 422, parsed.error.flatten());
  const updated = await db.$transaction(async (tx) => {
    const result = await tx.user.update({ where: { id: user.id }, data: { fullName: parsed.data.fullName }, select: { id: true, fullName: true, email: true, role: true } });
    await tx.auditLog.create({ data: { actorId: user.id, entityType: "USER", entityId: user.id, action: "PROFILE_UPDATED", description: "Profil pengguna diperbarui." } });
    return result;
  });
  return NextResponse.json({ user: updated });
}
