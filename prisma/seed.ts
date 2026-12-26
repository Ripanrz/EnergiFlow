import { PrismaClient } from "@prisma/client";
const Role = { ADMIN: "ADMIN", OPERATOR: "OPERATOR", AUDITOR: "AUDITOR" } as const;
const AssetStatus = { ACTIVE: "ACTIVE", MAINTENANCE: "MAINTENANCE", INACTIVE: "INACTIVE", CRITICAL: "CRITICAL" } as const;
const AssetType = { STORAGE_TANK: "STORAGE_TANK", PIPELINE: "PIPELINE", METERING_STATION: "METERING_STATION", PUMP: "PUMP", FLEET: "FLEET" } as const;
const Priority = { LOW: "LOW", MEDIUM: "MEDIUM", HIGH: "HIGH", CRITICAL: "CRITICAL" } as const;
const ReportStatus = { OPEN: "OPEN", IN_REVIEW: "IN_REVIEW", RESOLVED: "RESOLVED", CLOSED: "CLOSED" } as const;
import bcrypt from "bcryptjs";
const db = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Demo123!", 12);
  const [admin, operator, auditor] = await Promise.all([
    db.user.upsert({ where: { email: "admin@energiflow.local" }, update: {}, create: { fullName: "Alya Pratama", email: "admin@energiflow.local", passwordHash, role: Role.ADMIN } }),
    db.user.upsert({ where: { email: "operator@energiflow.local" }, update: {}, create: { fullName: "Rizky Firmansyah", email: "operator@energiflow.local", passwordHash, role: Role.OPERATOR } }),
    db.user.upsert({ where: { email: "auditor@energiflow.local" }, update: {}, create: { fullName: "Nadia Putri", email: "auditor@energiflow.local", passwordHash, role: Role.AUDITOR } }),
  ]);
  const assets = [
    ["TANK-JBR-001", "Tangki Timbun BBM 01", AssetType.STORAGE_TANK, "Fuel Terminal Ujungberung", "PT Rekayasa Industri", "5.000 KL", AssetStatus.ACTIVE],
    ["PIPE-JBR-014", "Pipa Distribusi Selatan", AssetType.PIPELINE, "Jalur Bandung–Cimahi", "API 5L PSL2", "8 inch · 14,2 km", AssetStatus.ACTIVE],
    ["MTR-JBR-004", "Stasiun Metering Cibiru", AssetType.METERING_STATION, "Cibiru, Bandung", "Emerson", "", AssetStatus.MAINTENANCE],
    ["PUMP-JBR-008", "Pompa Transfer P-08", AssetType.PUMP, "Fuel Terminal Ujungberung", "Flowserve", "", AssetStatus.ACTIVE],
    ["FLEET-JBR-021", "Mobil Tangki MT-021", AssetType.FLEET, "Pool Operasional Bandung", "Hino", "16 KL", AssetStatus.ACTIVE],
    ["TANK-JBR-002", "Tangki Timbun BBM 02", AssetType.STORAGE_TANK, "Fuel Terminal Ujungberung", "PT Rekayasa Industri", "3.000 KL", AssetStatus.CRITICAL],
    ["PIPE-JBR-020", "Pipa Transfer Utara", AssetType.PIPELINE, "Jalur Bandung–Sumedang", "API 5L PSL2", "6 inch · 21 km", AssetStatus.ACTIVE],
    ["MTR-JBR-006", "Stasiun Ukur Rancaekek", AssetType.METERING_STATION, "Rancaekek, Kab. Bandung", "Endress+Hauser", "", AssetStatus.INACTIVE],
    ["PUMP-JBR-011", "Pompa Booster P-11", AssetType.PUMP, "DPPU Husein Sastranegara", "KSB", "", AssetStatus.ACTIVE],
    ["FLEET-JBR-032", "Mobil Tangki MT-032", AssetType.FLEET, "Pool Operasional Tasikmalaya", "Isuzu", "8 KL", AssetStatus.MAINTENANCE],
    ["PIPE-JBR-026", "Pipa Return Line", AssetType.PIPELINE, "Fuel Terminal Cikampek", "API 5L", "4 inch · 2,8 km", AssetStatus.ACTIVE],
    ["TANK-JBR-009", "Tangki Fire Water", AssetType.STORAGE_TANK, "DPPU Husein Sastranegara", "Lokal", "1.000 KL", AssetStatus.ACTIVE],
  ] as const;
  for (let i = 0; i < assets.length; i++) {
    const [code, name, type, location, manufacturer, capacity, status] = assets[i];
    await db.asset.upsert({ where: { code }, update: {}, create: {
      code, name, type, location, manufacturer, capacity, status, region: "Jawa Barat",
      serialNumber: `EF-${1000 + i}`, installedAt: new Date(2020 + i % 5, i * 2 % 12, 12),
      lastInspectionAt: new Date(Date.now() - (i * 9 + 5) * 86400000),
      nextInspectionAt: new Date(Date.now() + (30 - i * 2) * 86400000),
      notes: "Data contoh untuk demonstrasi. Verifikasi detail teknis sebelum penggunaan operasional.",
    } });
  }
  const allAssets = await db.asset.findMany({ where: { deletedAt: null } });
  if (await db.inspectionReport.count() === 0) {
    const samples = [
      { code: "EF-2026-0001", title: "Indikasi rembesan pada flange pipa", description: "Ditemukan indikasi rembesan minor di area flange. Area telah diamankan dan perlu pemeriksaan lanjutan.", category: "Kebocoran / Integritas", location: "Jalur Bandung–Cimahi, KM 4", priority: Priority.CRITICAL, status: ReportStatus.IN_REVIEW, asset: "PIPE-JBR-014", author: operator },
      { code: "EF-2026-0002", title: "Pemeriksaan level gauge tangki", description: "Pembacaan level gauge tidak stabil dibandingkan indikator lokal.", category: "Instrumentasi", location: "Fuel Terminal Ujungberung", priority: Priority.HIGH, status: ReportStatus.OPEN, asset: "TANK-JBR-001", author: operator },
      { code: "EF-2026-0003", title: "Getaran pompa di atas kondisi normal", description: "Terdapat peningkatan getaran saat pompa beroperasi pada beban menengah.", category: "Mekanik", location: "Fuel Terminal Ujungberung", priority: Priority.MEDIUM, status: ReportStatus.RESOLVED, asset: "PUMP-JBR-008", author: operator },
      { code: "EF-2026-0004", title: "APAR perlu inspeksi berkala", description: "Label inspeksi APAR pada area kerja perlu diperbarui dan diverifikasi.", category: "HSSE", location: "DPPU Husein Sastranegara", priority: Priority.LOW, status: ReportStatus.CLOSED, asset: "TANK-JBR-009", author: admin },
      { code: "EF-2026-0005", title: "Kondisi ban kendaraan operasional", description: "Keausan ban belakang terdeteksi dan perlu tindak lanjut pemeliharaan.", category: "Armada", location: "Pool Operasional Bandung", priority: Priority.MEDIUM, status: ReportStatus.OPEN, asset: "FLEET-JBR-021", author: operator },
      { code: "EF-2026-0006", title: "Pemeriksaan korosi eksternal tangki", description: "Catatan inspeksi visual menunjukkan indikasi korosi pada area support tangki.", category: "Integritas Aset", location: "Fuel Terminal Ujungberung", priority: Priority.HIGH, status: ReportStatus.IN_REVIEW, asset: "TANK-JBR-002", author: operator },
    ];
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i]; const asset = allAssets.find(a => a.code === s.asset)!;
      const report = await db.inspectionReport.create({ data: {
        ticketCode: s.code, title: s.title, description: s.description, category: s.category,
        location: s.location, priority: s.priority, status: s.status, assetId: asset.id,
        createdById: s.author.id, createdAt: new Date(Date.now() - (7 - i) * 86400000),
        ...(s.status === "CLOSED" ? { closedAt: new Date(), resolutionNote: "Pemeriksaan dan tindak lanjut dinyatakan selesai." } : {}),
      } });
      await db.auditLog.create({ data: { actorId: s.author.id, reportId: report.id, entityType: "REPORT", entityId: report.id, action: "CREATED", description: `Tiket ${s.code} dibuat oleh ${s.author.fullName}.` } });
      if (s.status !== ReportStatus.OPEN) await db.auditLog.create({ data: { actorId: auditor.id, reportId: report.id, entityType: "REPORT", entityId: report.id, action: `STATUS_${s.status}`, description: `Status tiket diperbarui menjadi ${s.status.replaceAll("_", " ")}.` } });
    }
  }
  console.log("EnergiFlow seed completed. Demo password: Demo123!");
}
main().catch(e => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
