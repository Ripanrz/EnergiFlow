import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { registerSchema } from "@/lib/validators";
import { jsonError } from "@/lib/http";

export async function POST(request: NextRequest) {
  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Data pendaftaran tidak valid.", 422, parsed.error.flatten());

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  try {
    const user = await db.$transaction(async tx => {
      const created = await tx.user.create({
        data: {
          fullName: parsed.data.fullName,
          email: parsed.data.email,
          passwordHash,
          role: "OPERATOR",
        },
        select: { id: true, fullName: true, email: true, role: true },
      });
      await tx.auditLog.create({
        data: {
          actorId: created.id,
          entityType: "USER",
          entityId: created.id,
          action: "USER_REGISTERED",
          description: `Akun ${created.email} mendaftar sebagai Operator.`,
        },
      });
      return created;
    });
    return NextResponse.json({ success: true, data: { user } }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return jsonError("Email sudah terdaftar.", 409);
    throw error;
  }
}
