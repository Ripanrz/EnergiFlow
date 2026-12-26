import { NextResponse } from "next/server";
export function jsonError(message: string, status = 400, details?: unknown) { return NextResponse.json({ error: message, ...(details ? { details } : {}) }, { status }); }
export function getPagination(params: URLSearchParams) {
  const p = Number(params.get("page") ?? 1), l = Number(params.get("limit") ?? 10);
  const page = Number.isFinite(p) ? Math.max(1, Math.floor(p)) : 1;
  const limit = Number.isFinite(l) ? Math.min(100, Math.max(1, Math.floor(l))) : 10;
  return { page, limit, skip: (page - 1) * limit };
}
