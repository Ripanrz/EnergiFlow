<div align="center">

# ⚡ EnergiFlow

**Enterprise Asset & Field Inspection Portal**  
Aplikasi web full-stack untuk inventarisasi aset, pelaporan inspeksi lapangan, workflow tindak lanjut, dan audit trail operasional sektor hilir migas/energi.

<p>
  <img src="https://img.shields.io/badge/Next.js_15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Prisma_6-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Rust-000000?style=for-the-badge&logo=rust&logoColor=white" alt="Rust" />
  <img src="https://img.shields.io/badge/Cloudflare_R2-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare R2" />
  <img src="https://img.shields.io/badge/Vitest-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
</p>

</div>

> **Status:** Production-oriented portfolio MVP. Implementasi ini menyediakan alur inti yang dapat dijalankan secara lokal. Sebelum digunakan pada sistem operasional perusahaan, lakukan security review, penetration test, hardening infrastruktur, konfigurasi backup/restore, dan validasi SOP serta regulasi internal perusahaan.

## Preview Dashboard (Auditor HSSE)

![Dashboard EnergiFlow - Auditor HSSE](docs/dashboard_energiflow_auditor_hsse.png)

## Fitur

- Autentikasi berbasis sesi JWT dalam cookie `HttpOnly`, `SameSite=Lax`, dan `Secure` pada production; masa sesi 8 jam.
- Pendaftaran akun mandiri dengan validasi server, kata sandi bcrypt, dan role awal `OPERATOR`.
- Role-Based Access Control tiga peran: `ADMIN`, `OPERATOR`, dan `AUDITOR`. Pemeriksaan izin dilakukan pada layout dan endpoint server.
- Dashboard KPI, tren laporan enam bulan, distribusi status, dan aktivitas terbaru. Data laporan pada dashboard Operator dibatasi pada tiket miliknya.
- Asset registry: pencarian, filter, pagination, detail aset, jadwal inspeksi, riwayat tiket, tambah/edit, dan soft-delete/arsip (Admin).
- Field inspection ticket: form laporan, kategori, lokasi, prioritas, relasi aset, unggah foto, dan pratinjau.
- Workflow status: `OPEN → IN_REVIEW → RESOLVED → CLOSED`; tiket `CLOSED` bersifat final. Semua peran dapat mengubah status tiket yang dapat mereka akses; Operator dibatasi pada tiket miliknya dan catatan penutupan wajib diisi.
- Audit trail kronologis untuk aktivitas penting; Operator dibatasi pada tiket miliknya.
- Manajemen akun dan peran oleh Admin, pencarian global instan, ekspor CSV, dan halaman profil.
- Data seed demonstrasi wilayah Jawa Barat, termasuk akun untuk ketiga peran.
- SQLite lokal tanpa Docker/Desktop dan Rust API sidecar (Axum + Tokio + SQLx) untuk health/summary.
- Object storage cloud kompatibel S3 (Cloudflare R2/AWS S3) untuk foto inspeksi; filesystem privat menjadi fallback lokal.

## Tech stack

| Layer | Teknologi |
|---|---|
| Web | ![Next.js](https://img.shields.io/badge/-Next.js_15-000000?style=flat-square&logo=nextdotjs&logoColor=white) App Router, ![React](https://img.shields.io/badge/-React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB), ![TypeScript](https://img.shields.io/badge/-TypeScript_strict-3178C6?style=flat-square&logo=typescript&logoColor=white) |
| UI | ![Tailwind CSS](https://img.shields.io/badge/-Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white), React
