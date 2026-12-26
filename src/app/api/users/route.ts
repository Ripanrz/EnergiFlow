import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { userCreateSchema } from "@/lib/validators";
import { jsonError } from "@/lib/http";

export async function GET() {
  const actor = await getCurrentUser();
  if (!actor) return jsonError("Silakan masuk terlebih dahulu.", 401);
  if (actor.role !== "ADMIN") return jsonError("Hanya Admin yang dapat mengelola pengguna.", 403);
  const items = await db.user.findMany({ select: { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true }, orderBy: { createdAt: "desc" } });
  return NextResponse.json({ items });
}

export async function POST(request: NextRequest) {
  const actor = await getCurrentUser();
  if (!actor) return jsonError("Silakan masuk terlebih dahulu.", 401);
  if (actor.role !== "ADMIN") return jsonError("Hanya Admin yang dapat mengelola pengguna.", 403);
  const parsed = userCreateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Data pengguna tidak valid.", 422, parsed.error.flatten());
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  try {
    const created = await db.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { fullName: parsed.data.fullName, email: parsed.data.email.toLowerCase(), passwordHash, role: parsed.data.role }, select: { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true } });
      await tx.auditLog.create({ data: { actorId: actor.id, entityType: "USER", entityId: user.id, action: "USER_CREATED", description: `Akun ${user.email} dibuat dengan peran ${user.role}.` } });
      return user;
    });
    return NextResponse.json({ user: created }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return jsonError("Email sudah terdaftar.", 409);
    throw error;
  }
}
