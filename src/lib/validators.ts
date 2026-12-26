import { z } from "zod";
const optionalDate = z.union([z.string().datetime(), z.literal("")]).optional();
export const loginSchema = z.object({ email: z.string().email().max(254), password: z.string().min(1).max(128) });
export const registerSchema = z.object({
  fullName: z.string().trim().min(3).max(100),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(10).max(128),
  confirmPassword: z.string().min(10).max(128),
}).refine(value => value.password === value.confirmPassword, { path: ["confirmPassword"], message: "Konfirmasi kata sandi tidak cocok." });
export const assetSchema = z.object({
  code: z.string().trim().min(3).max(40).regex(/^[A-Za-z0-9-]+$/), name: z.string().trim().min(3).max(120),
  type: z.enum(["STORAGE_TANK", "PIPELINE", "METERING_STATION", "FLEET", "PUMP", "OTHER"]),
  location: z.string().trim().min(3).max(160), region: z.string().trim().min(2).max(100).default("Jawa Barat"),
  serialNumber: z.string().trim().max(80).optional().nullable(), manufacturer: z.string().trim().max(100).optional().nullable(), capacity: z.string().trim().max(100).optional().nullable(),
  installedAt: optionalDate, status: z.enum(["ACTIVE", "MAINTENANCE", "INACTIVE", "CRITICAL"]).default("ACTIVE"),
  lastInspectionAt: optionalDate, nextInspectionAt: optionalDate, notes: z.string().max(2000).optional().nullable(),
});
export const reportSchema = z.object({
  title: z.string().trim().min(5).max(150), description: z.string().trim().min(10).max(3000), category: z.string().trim().min(2).max(80),
  location: z.string().trim().min(3).max(160), priority: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  assetId: z.string().optional().nullable(), evidencePath: z.string().regex(/^[a-f0-9-]{36}\.(jpg|jpeg|png|webp)$/i).optional().nullable(),
});
export const reportTransitionSchema = z.object({ status: z.enum(["OPEN", "IN_REVIEW", "RESOLVED", "CLOSED"]), resolutionNote: z.string().trim().max(1500).optional() });
export const userCreateSchema = z.object({ fullName: z.string().trim().min(3).max(100), email: z.string().email().max(254), password: z.string().min(10).max(128), role: z.enum(["ADMIN", "OPERATOR", "AUDITOR"]) });
export const userUpdateSchema = z.object({ fullName: z.string().trim().min(3).max(100).optional(), role: z.enum(["ADMIN", "OPERATOR", "AUDITOR"]).optional(), isActive: z.boolean().optional() });
export const profileSchema = z.object({ fullName: z.string().trim().min(3).max(100) });
