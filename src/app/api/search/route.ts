import { Prisma } from "@prisma/client";
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { jsonError } from "@/lib/http";

type AssetSearchResult = { id: string; code: string; name: string; location: string; status: string };
type ReportSearchResult = { id: string; ticketCode: string; title: string; location: string; status: string; priority: string; createdAt: Date };

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Silakan masuk terlebih dahulu.", 401);

  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!query) return NextResponse.json({ success: true, data: { assets: [], reports: [] } });
  if (query.length > 120) return jsonError("Kata kunci maksimal 120 karakter.", 400);

  const pattern = `%${query}%`;
  const reportScope = user.role === "OPERATOR"
    ? Prisma.sql`AND "createdById" = ${user.id}`
    : Prisma.empty;

  try {
    const [assets, reports] = await Promise.all([
      db.$queryRaw<AssetSearchResult[]>(Prisma.sql`
        SELECT "id", "code", "name", "location", "status"
        FROM "Asset"
        WHERE "deletedAt" IS NULL
          AND (
            LOWER("code") LIKE LOWER(${pattern})
            OR LOWER("name") LIKE LOWER(${pattern})
            OR LOWER("location") LIKE LOWER(${pattern})
          )
        ORDER BY "updatedAt" DESC
        LIMIT 5
      `),
      db.$queryRaw<ReportSearchResult[]>(Prisma.sql`
        SELECT "id", "ticketCode", "title", "location", "status", "priority", "createdAt"
        FROM "InspectionReport"
        WHERE (
          LOWER("ticketCode") LIKE LOWER(${pattern})
          OR LOWER("title") LIKE LOWER(${pattern})
          OR LOWER("location") LIKE LOWER(${pattern})
        )
        ${reportScope}
        ORDER BY "createdAt" DESC
        LIMIT 5
      `),
    ]);
    return NextResponse.json({ success: true, data: { assets, reports } });
  } catch (error) {
    console.error("Global search failed:", error instanceof Error ? error.name : "Unknown error");
    return jsonError("Pencarian sementara tidak tersedia. Coba kembali beberapa saat lagi.", 500);
  }
}
