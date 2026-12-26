import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { canReadReport, canTransitionReport, canUpdateReportStatus, isReportStatus } from "@/lib/policies";
import { reportTransitionSchema } from "@/lib/validators";
import { jsonError } from "@/lib/http";

type Context = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Context) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  const { id } = await ctx.params;
  const report = await db.inspectionReport.findUnique({ where: { id }, include: {
    asset: { select: { id: true, code: true, name: true, location: true } },
    createdBy: { select: { id: true, fullName: true, email: true } },
    auditLogs: { orderBy: { createdAt: "asc" }, include: { actor: { select: { fullName: true, role: true } } } },
  } });
  if (!report) return jsonError("Tiket tidak ditemukan.", 404);
  if (!canReadReport(user.role, user.id, report.createdById)) return jsonError("Anda tidak memiliki akses ke tiket ini.", 403);
  return NextResponse.json({ report });
}

export async function PATCH(request: NextRequest, ctx: Context) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);
  const actorId = user.id;
  const actorName = user.fullName;
  const { id } = await ctx.params;
  const parsed = reportTransitionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Transisi status tidak valid.", 422, parsed.error.flatten());
  if (parsed.data.status === "CLOSED" && !parsed.data.resolutionNote?.trim()) return jsonError("Catatan penutupan wajib diisi sebelum tiket ditutup.", 422);
  const resolutionNote = parsed.data.resolutionNote?.trim() || null;

  const result = await db.$transaction(async (tx) => {
    const current = await tx.inspectionReport.findUnique({ where: { id } });
    if (!current) return { error: "Tiket tidak ditemukan.", status: 404 as const };
    if (!canUpdateReportStatus(user.role, user.id, current.createdById)) {
      return { error: "Anda tidak memiliki izin mengubah status tiket ini.", status: 403 as const };
    }
    if (!isReportStatus(current.status)) return { error: "Status tiket saat ini tidak valid.", status: 409 as const };
    if (!canTransitionReport(current.status, parsed.data.status)) {
      return { error: `Transisi ${current.status.replaceAll("_", " ")} ke ${parsed.data.status.replaceAll("_", " ")} tidak diizinkan.`, status: 409 as const };
    }
    const changed = await tx.inspectionReport.updateMany({
      where: { id, status: current.status },
      data: {
        status: parsed.data.status,
        ...(resolutionNote ? { resolutionNote } : {}),
        ...(parsed.data.status === "CLOSED" ? { closedAt: new Date() } : {}),
      },
    });
    if (changed.count !== 1) return { error: "Tiket baru saja diperbarui pengguna lain. Muat ulang dan coba kembali.", status: 409 as const };
    const report = await tx.inspectionReport.findUniqueOrThrow({ where: { id } });
    const nextStatus = parsed.data.status;
    const description = `Status tiket ${report.ticketCode} diubah oleh ${actorName} dari ${current.status.replaceAll("_", " ")} menjadi ${nextStatus.replaceAll("_", " ")}.${resolutionNote ? ` Catatan: ${resolutionNote}` : ""}`;
    await tx.auditLog.create({ data: { actorId, reportId: report.id, entityType: "REPORT", entityId: report.id, action: `STATUS_${nextStatus}`, description, metadata: JSON.stringify({ from: current.status, to: nextStatus, note: resolutionNote }) } });
    return { report };
  });
  if ("error" in result && result.error) return jsonError(result.error, result.status);
  return NextResponse.json({ report: result.report });
}
