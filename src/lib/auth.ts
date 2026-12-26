import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { db } from "@/lib/db";
import { isRole, type Role } from "@/lib/policies";
const COOKIE_NAME = "energiflow_session";
const TTL = 60 * 60 * 8;
type CurrentUser = { id: string; fullName: string; email: string; role: Role; isActive: boolean; createdAt: Date };
function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) throw new Error("AUTH_SECRET harus berisi minimal 32 karakter.");
  return new TextEncoder().encode(value);
}
export async function createSession(userId: string) {
  const token = await new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(userId).setIssuedAt().setExpirationTime(`${TTL}s`).sign(secret());
  const jar = await cookies();
  jar.set(COOKIE_NAME, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: TTL });
}
export async function clearSession() {
  const jar = await cookies();
  jar.set(COOKIE_NAME, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 });
}
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const jar = await cookies(); const token = jar.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.sub) return null;
    const user = await db.user.findFirst({ where: { id: payload.sub, isActive: true }, select: { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true } });
    if (!user || !isRole(user.role)) return null;
    return { ...user, role: user.role };
  } catch { return null; }
}
