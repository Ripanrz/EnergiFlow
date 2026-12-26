import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { jsonError } from "@/lib/http";
export async function POST(request: NextRequest) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Email atau kata sandi tidak valid.", 400);
  const user = await db.user.findUnique({ where: { email: parsed.data.email.toLowerCase() } });
  if (!user || !user.isActive || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) return jsonError("Email atau kata sandi salah, atau akun tidak aktif.", 401);
  await createSession(user.id);
  return NextResponse.json({ user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } });
}
