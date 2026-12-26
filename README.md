# EnergiFlow

**Enterprise Asset & Field Inspection Portal** — aplikasi web full-stack untuk inventarisasi aset, pelaporan inspeksi lapangan, workflow tindak lanjut, dan audit trail operasional sektor hilir migas/energi.

> **Status:** Production-oriented portfolio MVP. Implementasi ini menyediakan alur inti yang dapat dijalankan secara lokal. Sebelum digunakan pada sistem operasional perusahaan, lakukan security review, penetration test, hardening infrastruktur, konfigurasi backup/restore, dan validasi SOP serta regulasi internal perusahaan.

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
| Web | Next.js 15 App Router, React 19, TypeScript strict |
| UI | Tailwind CSS, React Hook Form, Lucide React, Recharts, Sonner |
| Validasi | Zod (shared client/server validation) |
| Authentication | JWT (`jose`), `HttpOnly` cookie, `bcryptjs` |
| Database | SQLite (embedded, no DB server), Prisma ORM 6 |
| Upload | Cloudflare R2 / AWS S3-compatible object storage (opsional), dengan fallback filesystem privat; validasi MIME dan signature gambar |
| Test | Vitest |

## Persyaratan

- Node.js 20.9+ (Node 22 direkomendasikan)
- npm 10+
- Tidak membutuhkan Docker Desktop maupun PostgreSQL.
- Rust stable hanya diperlukan untuk menjalankan service Rust opsional.

## Menjalankan secara lokal

1. Ekstrak ZIP dan masuk ke direktori proyek.

   ```bash
   cd energiflow
   ```

2. Salin `.env.example` menjadi `.env` dan ganti `AUTH_SECRET` dengan rahasia acak minimal 32 karakter.

   ```bash
   cp .env.example .env
   # Linux/macOS: openssl rand -base64 32
   # PowerShell: [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
   ```

3. Pastikan folder `data/` tersedia (sudah disertakan melalui `.gitkeep`). SQLite akan membuat file database secara otomatis.

4. Instal dependensi dan buat Prisma Client.

   ```bash
   npm install
   npx prisma generate
   ```

5. Buat tabel database dan isi data demo.

   ```bash
   npx prisma db push
   npm run db:seed
   ```

6. Jalankan aplikasi.

   ```bash
   npm run dev
   ```

7. Buka `http://localhost:3000`.

### Setup otomatis di Windows PowerShell

Setelah mengekstrak ZIP, jalankan dari folder proyek:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\setup-windows.ps1
npm run dev
```

Skrip akan membuat `.env` dengan `AUTH_SECRET` acak, memasang dependensi, membuat database SQLite, dan mengisi data demonstrasi. Tidak ada Docker Desktop atau PostgreSQL yang perlu dipasang.

### Akun demo

Ketiga akun seed menggunakan kata sandi yang sama: **`Demo123!`**.

| Peran | Email |
|---|---|
| Admin IT / Manajemen | `admin@energiflow.local` |
| Operator Lapangan | `operator@energiflow.local` |
| Auditor HSSE | `auditor@energiflow.local` |

Akun demo hanya untuk lingkungan lokal. Ganti atau hapus akun serta kata sandi default sebelum deployment apa pun yang dapat diakses pihak lain.

## Perintah yang tersedia

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Generate Prisma Client dan build Next.js |
| `npm run start` | Menjalankan build production |
| `npm run typecheck` | Pemeriksaan TypeScript |
| `npm test` | Menjalankan unit test Vitest |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:seed` | Menjalankan seed demo |
| `npm run db:studio` | Membuka Prisma Studio |
| `npm run rust:dev` | Menjalankan Rust API sidecar (Rust toolchain diperlukan) |

## Rust API sidecar (opsional)

Service Rust memakai Axum, Tokio, dan SQLx serta mengakses file SQLite yang sama. Rust stable diperlukan hanya jika ingin menjalankan service ini.

```bash
cd backend
# Linux/macOS: export RUST_DATABASE_URL=sqlite:../data/energiflow.db?mode=rwc
# PowerShell: $env:RUST_DATABASE_URL="sqlite:../data/energiflow.db?mode=rwc"
cargo run --release
```

Endpoint: `GET http://127.0.0.1:8081/health` dan `GET http://127.0.0.1:8081/api/v1/summary`. Service mengikat loopback secara default. Pada rilis migrasi ini, Next.js masih menjadi API bisnis terautentikasi utama; service Rust adalah slice backend terpisah untuk health dan ringkasan agregat, belum pengganti seluruh route bisnis.

## Cloud object storage

Untuk menyimpan bukti inspeksi di cloud, isi `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, dan `S3_SECRET_ACCESS_KEY` pada `.env`. Endpoint harus kompatibel dengan S3 (misalnya Cloudflare R2). Bucket sebaiknya private; akses file tetap melewati endpoint aplikasi yang memeriksa sesi dan kepemilikan tiket. Jika konfigurasi cloud tidak lengkap, aplikasi memakai `storage/uploads` lokal. Jangan menaruh secret di frontend atau repository.

Untuk Cloudflare R2, gunakan endpoint `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`, region `auto`, dan API token khusus bucket dengan hak minimum. Aktifkan kebijakan lifecycle, backup, dan pembatasan ukuran/retensi sesuai kebutuhan.

## Struktur proyek

```text
energiflow/
├── backend/                    # Rust Axum/Tokio sidecar
│   ├── Cargo.toml
│   └── src/main.rs
├── data/                       # SQLite database (runtime)
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (auth)/login/ dan register/
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   ├── assets/             # daftar dan detail aset
│   │   │   ├── reports/            # tiket, form, detail
│   │   │   ├── users/
│   │   │   ├── audit/
│   │   │   ├── profile/
│   │   │   └── search/
│   │   └── api/                    # route handlers
│   ├── components/
│   │   ├── admin/
│   │   ├── assets/
│   │   ├── dashboard/
│   │   ├── layout/
│   │   ├── reports/
│   │   └── ui/
│   └── lib/                        # auth, DB, policy, validation, CSV
├── tests/
├── storage/uploads/                # runtime private uploads (not public)
├── PRD.md
└── README.md
```

## RBAC ringkas

| Modul | ADMIN | OPERATOR | AUDITOR |
|---|:---:|:---:|:---:|
| Dashboard | Global | Terbatas | Global |
| Lihat aset | ✓ | ✓ | ✓ |
| Tambah/edit/arsip aset | ✓ | — | — |
| Buat tiket | ✓ | ✓ | — |
| Ubah status tiket | ✓ | ✓* | ✓ |
| Audit log | Global | Tiket sendiri | Global |
| Kelola akun | ✓ | — | — |
| Ekspor CSV | ✓ | — | ✓ |

`*` Operator hanya dapat mengubah status tiket yang dibuatnya.

## API utama

| Method | Endpoint | Akses |
|---|---|---|
| `POST` | `/api/auth/register` | Publik; membuat akun `OPERATOR` (rate-limit perlu ditambahkan untuk produksi) |
| `POST` | `/api/auth/login` | Publik (rate-limit perlu ditambahkan untuk produksi) |
| `POST` | `/api/auth/logout` | Pengguna terautentikasi |
| `GET` | `/api/auth/me` | Pengguna terautentikasi |
| `GET` | `/api/search?q=...` | Pengguna terautentikasi; hasil mengikuti scope role |
| `GET, POST` | `/api/assets` | Semua / Admin untuk mutasi |
| `GET, PATCH, DELETE` | `/api/assets/:id` | Semua / Admin untuk mutasi |
| `GET, POST` | `/api/reports` | Pengguna / Admin atau Operator untuk membuat |
| `GET, PATCH` | `/api/reports/:id` | Scope tiket / Admin atau Auditor untuk transisi |
| `POST` | `/api/uploads` | Admin atau Operator |
| `GET` | `/api/uploads/:filename` | Pengguna yang berhak melihat bukti tiket |
| `GET` | `/api/dashboard` | Semua (scope data sesuai role) |
| `GET, POST` | `/api/users` | Admin |
| `PATCH` | `/api/users/:id` | Admin |
| `PATCH` | `/api/profile` | Pengguna terkait |
| `GET` | `/api/audit` | Admin/Auditor global; Operator scope tiket sendiri |
| `GET` | `/api/exports?type=reports\|assets` | Admin/Auditor |

## Model data

- `User`: identitas, hash kata sandi, role, dan status aktif.
- `Asset`: identitas teknis, lokasi, status, jadwal inspeksi, dan penanda soft-delete.
- `InspectionReport`: tiket lapangan, kategori, prioritas, status, bukti, penyelesaian, relasi aset dan pelapor.
- `AuditLog`: catatan aktor, entitas, aksi, metadata, dan waktu peristiwa.

## Catatan keamanan dan kesiapan produksi

Implementasi ini adalah basis MVP yang dapat dijalankan dan diaudit, bukan sertifikasi keamanan atau jaminan kepatuhan migas. Sebelum produksi, minimum lakukan hal berikut:

1. Tambahkan rate limiting berbasis shared store (mis. Redis) pada login, pendaftaran, upload, dan endpoint mutasi; tambahkan mekanisme lockout dan MFA sesuai kebijakan perusahaan.
2. Gunakan secret manager, rotasi secret, HTTPS, security headers/CSP, monitoring, alerting, dan pengelolaan sesi terpusat.
3. Ganti filesystem upload lokal dengan object storage privat yang terenkripsi; tambahkan antivirus/malware scanning, batas kuota, retensi, dan lifecycle policy.
4. Terapkan migration Prisma yang direview, backup terenkripsi, uji restore, connection pooling, dan rencana disaster recovery.
5. Review threat model, CSRF, XSS, IDOR, SSRF, log sanitization, audit immutability/WORM, serta penetration test independen.
6. Integrasikan SSO/IdP, notifikasi, approval matrix, geotagging/perangkat offline, dan standar HSSE spesifik perusahaan bila dibutuhkan.
7. Validasi semua master data, SOP, klasifikasi risiko, alur persetujuan, dan kewajiban regulasi oleh pemilik proses yang berwenang.

### Batasan MVP yang diketahui

- Upload disimpan pada filesystem lokal privat dan memerlukan persistent volume ketika container dijalankan.
- Belum ada workflow password reset, MFA, SSO, notifikasi email/Telegram, atau sinkronisasi offline.
- Audit trail mencatat aktivitas bisnis utama, tetapi belum menjadi sistem audit WORM/tamper-proof.
- Pagination tersedia pada daftar aset, tiket, dan audit; penyaringan/analitik lanjutan belum disediakan.
- Data seed, nama lokasi, dan aset adalah data fiktif/demonstrasi, bukan data perusahaan nyata.

## Lisensi

Kode ini disediakan untuk demonstrasi dan pengembangan portofolio. Lihat `LICENSE`.
