import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { visibleReportWhere } from "@/lib/policies";
import { reportSchema } from "@/lib/validators";
import { getPagination, jsonError } from "@/lib/http";

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  const p = request.nextUrl.searchParams;
  const { page, limit, skip } = getPagination(p);
  const q = p.get("q")?.trim();
  const status = p.get("status");
  const priority = p.get("priority");
  const where = {
    ...visibleReportWhere(user.role, user.id),
    ...(status && ["OPEN", "IN_REVIEW", "RESOLVED", "CLOSED"].includes(status) ? { status: status as "OPEN" | "IN_REVIEW" | "RESOLVED" | "CLOSED" } : {}),
    ...(priority && ["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(priority) ? { priority: priority as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" } : {}),
    ...(q ? { OR: [{ ticketCode: { contains: q } }, { title: { contains: q } }, { location: { contains: q } }] } : {}),
  };
  const [items, total] = await Promise.all([
    db.inspectionReport.findMany({ where, include: { asset: { select: { code: true, name: true } }, createdBy: { select: { fullName: true } } }, orderBy: { createdAt: "desc" }, skip, take: limit }),
    db.inspectionReport.count({ where }),
  ]);
  return NextResponse.json({ items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  if (user.role === "AUDITOR") return jsonError("Auditor tidak memiliki izin membuat tiket inspeksi.", 403);
  const parsed = reportSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Data laporan tidak valid.", 422, parsed.error.flatten());
  const d = parsed.data;
  if (d.assetId) {
    const asset = await db.asset.findFirst({ where: { id: d.assetId, deletedAt: null } });
    if (!asset) return jsonError("Aset terkait tidak ditemukan.", 400);
  }
  if (d.evidencePath) {
    const alreadyLinked = await db.inspectionReport.findFirst({ where: { evidencePath: d.evidencePath }, select: { id: true } });
    if (alreadyLinked) return jsonError("Bukti foto sudah terhubung ke tiket lain.", 409);
  }

  // The unique ticket-code constraint protects numbering across concurrent requests.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const report = await db.$transaction(async (tx) => {
      const year = new Date().getFullYear();
      const count = await tx.inspectionReport.count({ where: { createdAt: { gte: new Date(`${year}-01-01T00:00:00.000Z`) } } });
      const ticketCode = `EF-${year}-${String(count + 1).padStart(4, "0")}`;
      const created = await tx.inspectionReport.create({ data: {
        ticketCode, title: d.title, description: d.description, category: d.category, location: d.location,
        priority: d.priority, assetId: d.assetId || null, evidencePath: d.evidencePath || null, createdById: user.id,
      } });
      await tx.auditLog.create({ data: { actorId: user.id, reportId: created.id, entityType: "REPORT", entityId: created.id, action: "CREATED", description: `Tiket ${ticketCode} dibuat oleh ${user.fullName}.` } });
      return created;
      });
      return NextResponse.json({ report }, { status: 201 });
    } catch (error) {
      if (error && typeof error === "object" && "code" in error && error.code === "P2002") {
        if (attempt < 2) continue;
        return jsonError("Kode tiket bentrok dengan permintaan lain. Silakan kirim ulang laporan.", 409);
      }
      throw error;
    }
  }
  return jsonError("Laporan tidak dapat disimpan. Silakan coba kembali.", 500);
}
