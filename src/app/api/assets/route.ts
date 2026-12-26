import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { assetSchema } from "@/lib/validators";
import { getPagination, jsonError } from "@/lib/http";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  const p = request.nextUrl.searchParams;
  const { page, limit, skip } = getPagination(p);
  const q = p.get("q")?.trim();
  const status = p.get("status");
  const type = p.get("type");
  const where = {
    deletedAt: null,
    ...(q ? { OR: [{ code: { contains: q } }, { name: { contains: q } }, { location: { contains: q } }] } : {}),
    ...(status && ["ACTIVE", "MAINTENANCE", "INACTIVE", "CRITICAL"].includes(status) ? { status: status as "ACTIVE" | "MAINTENANCE" | "INACTIVE" | "CRITICAL" } : {}),
    ...(type && ["STORAGE_TANK", "PIPELINE", "METERING_STATION", "FLEET", "PUMP", "OTHER"].includes(type) ? { type: type as "STORAGE_TANK" | "PIPELINE" | "METERING_STATION" | "FLEET" | "PUMP" | "OTHER" } : {}),
  };
  const [items, total] = await Promise.all([
    db.asset.findMany({ where, orderBy: { updatedAt: "desc" }, skip, take: limit }),
    db.asset.count({ where }),
  ]);
  return NextResponse.json({ items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  if (user.role !== "ADMIN") return jsonError("Aksi ini hanya tersedia untuk Admin.", 403);
  const parsed = assetSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Data aset tidak valid.", 422, parsed.error.flatten());
  const d = parsed.data;
  try {
    const asset = await db.$transaction(async (tx) => {
      const created = await tx.asset.create({ data: {
        ...d,
        installedAt: d.installedAt ? new Date(d.installedAt) : null,
        lastInspectionAt: d.lastInspectionAt ? new Date(d.lastInspectionAt) : null,
        nextInspectionAt: d.nextInspectionAt ? new Date(d.nextInspectionAt) : null,
        serialNumber: d.serialNumber || null,
        manufacturer: d.manufacturer || null,
        capacity: d.capacity || null,
        notes: d.notes || null,
      } });
      await tx.auditLog.create({ data: { actorId: user.id, entityType: "ASSET", entityId: created.id, action: "ASSET_CREATED", description: `Aset ${created.code} ditambahkan.` } });
      return created;
    });
    return NextResponse.json({ asset }, { status: 201 });
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "P2002") return jsonError("Kode aset sudah digunakan.", 409);
    throw error;
  }
}
