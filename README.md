<div align="center">

<h1>
  <img src="public/energiflow-mark.svg" alt="EnergiFlow logo" width="48" height="48" align="middle" />
  &nbsp;EnergiFlow
</h1>

<p><strong>Enterprise Asset &amp; Field Inspection Portal</strong></p>
<p>Platform operasional untuk inventarisasi aset, inspeksi lapangan, tindak lanjut pekerjaan, dan audit trail pada sektor hilir migas dan energi.</p>

<p>
  <img src="https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Prisma-6-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma ORM" />
  <img src="https://img.shields.io/badge/SQLite-Embedded-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Rust-Axum-000000?style=for-the-badge&logo=rust&logoColor=white" alt="Rust" />
  <img src="https://img.shields.io/badge/S3-Compatible-Storage-F38020?style=for-the-badge&logo=amazonaws&logoColor=white" alt="S3-compatible storage" />
  <img src="https://img.shields.io/badge/Vitest-3-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest" />
</p>

</div>

> **Status — Portfolio MVP:** EnergiFlow menyediakan alur inti manajemen aset dan inspeksi yang dapat dijalankan secara lokal. Proyek ini bukan sistem operasional migas yang tersertifikasi. Sebelum digunakan di lingkungan perusahaan, diperlukan security review, penetration test, hardening infrastruktur, backup/restore teruji, serta validasi SOP dan regulasi internal.

## Dashboard preview

**Auditor HSSE — ringkasan inspeksi dan aktivitas operasional**

<p align="center">
  <img src="docs/dashboard_energiflow_auditor_hsse.png" alt="EnergiFlow — Dashboard Auditor HSSE" width="100%" />
</p>

## Tentang EnergiFlow

EnergiFlow adalah aplikasi full-stack untuk membantu pengelolaan aset dan aktivitas inspeksi lapangan. Sistem menghubungkan data aset, laporan inspeksi, status tindak lanjut, bukti foto, dan histori aktivitas dalam satu portal dengan pembatasan akses berbasis peran.

**Ruang lingkup utama:**
- **Asset Operations:** inventarisasi aset, status, lokasi, jadwal inspeksi, dan riwayat laporan.
- **Field Inspection:** pencatatan temuan, kategori dan prioritas, relasi aset, serta bukti foto.
- **Workflow Management:** alur tindak lanjut dari laporan dibuka hingga ditutup.
- **Operational Auditability:** histori aktivitas kronologis, pencarian, dan ekspor laporan.
- **Role-based Workspace:** tampilan dan cakupan data untuk Admin, Operator, dan Auditor.

## Fitur utama

### Asset registry
- Pencarian, filter, pagination, halaman detail, dan histori tiket per aset.
- Pencatatan identitas teknis, lokasi, status, dan jadwal inspeksi.
- Tambah dan edit aset oleh Admin; penghapusan menggunakan mekanisme soft-delete/arsip.

### Field inspection & workflow
- Pembuatan tiket inspeksi dengan kategori, lokasi, prioritas, relasi aset, deskripsi temuan, serta unggah dan pratinjau foto.
- Alur status: `OPEN → IN_REVIEW → RESOLVED → CLOSED`.
- Status CLOSED bersifat final. Operator dibatasi pada tiket miliknya dan catatan penyelesaian wajib diisi ketika tiket ditutup.
- Bukti inspeksi dilayani melalui endpoint aplikasi yang memeriksa hak akses pengguna.

### Dashboard & audit
- KPI, tren laporan enam bulan, distribusi status, dan aktivitas terbaru.
- Data tiket pada dashboard Operator dibatasi pada tiket miliknya.
- Audit trail kronologis untuk aktivitas penting dengan pembatasan cakupan data berdasarkan role.
- Pencarian global, ekspor CSV, halaman profil, serta administrasi akun dan role oleh Admin.

### Identity, access & storage
- Autentikasi JWT melalui cookie HttpOnly, SameSite=Lax, dan Secure pada production; masa sesi 8 jam.
- Password di-hash menggunakan bcryptjs.
- Role-Based Access Control: ADMIN, OPERATOR, dan AUDITOR; pemeriksaan izin dilakukan di sisi server.
- SQLite sebagai database embedded tanpa database server terpisah.
- Penyimpanan foto menggunakan S3-compatible object storage (Cloudflare R2/AWS S3) secara opsional, dengan private filesystem sebagai fallback lokal.

## Tech stack

| Layer | Teknologi | Peran |
|---|---|---|
| Web framework | Next.js 15 App Router | Web application dan route handlers |
| UI | React 19, TypeScript 5, Tailwind CSS 3.4 | Antarmuka responsif dan komponen aplikasi |
| UI utilities | React Hook Form, Lucide React, Recharts, Sonner | Form, ikon, visualisasi, dan notifikasi |
| Validation | Zod 4 | Validasi bersama di sisi client dan server |
| Authentication | jose, bcryptjs | JWT session dan password hashing |
| Data layer | Prisma ORM 6, SQLite | ORM dan database embedded |
| Object storage | AWS SDK for S3, Cloudflare R2/AWS S3 | Penyimpanan bukti inspeksi opsional |
| Rust sidecar | Axum, Tokio, SQLx | Endpoint health dan ringkasan agregat |
| Testing | Vitest 3 | Unit test untuk aturan dan utilitas aplikasi |

## Arsitektur singkat

- **Next.js** merupakan web application dan API bisnis utama. Route handlers menangani operasi aset, laporan, autentikasi, pengguna, dashboard, dan audit.
- **Prisma + SQLite** menjadi penyimpanan data utama. SQLite berjalan sebagai file lokal dan tidak membutuhkan PostgreSQL, database server, atau Docker Desktop.
- **Rust API sidecar** merupakan service opsional untuk health check dan ringkasan agregat. Service ini menggunakan Axum, Tokio, dan SQLx serta mengakses file SQLite yang sama.
- **S3-compatible storage** bersifat opsional untuk bukti foto. Jika kredensial cloud tidak lengkap, aplikasi memakai private filesystem lokal.

> Rust sidecar bukan pengganti seluruh API bisnis Next.js. Pada implementasi ini, Next.js tetap menjadi system-of-record untuk mutasi bisnis terautentikasi.

## Persyaratan

- Node.js 20.9 atau lebih baru (Node.js 22 direkomendasikan).
- npm 10 atau lebih baru.
- Tidak memerlukan Docker Desktop maupun PostgreSQL.
- Rust stable hanya diperlukan jika ingin menjalankan Rust API sidecar.
- Akun dan bucket Cloudflare R2/AWS S3 hanya diperlukan jika ingin mengaktifkan cloud object storage.

## Menjalankan secara lokal

### 1. Siapkan environment

Salin file contoh environment menjadi `.env`, lalu ganti `AUTH_SECRET` dengan secret acak minimal 32 karakter.

**PowerShell (Windows):**
~~~powershell
Copy-Item .env.example .env
$bytes = New-Object byte[] 48
$rng = [Security.Cryptography.RandomNumberGenerator]::Create()
try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
$secret = [Convert]::ToBase64String($bytes)
~~~

Masukkan nilai `$secret` ke variabel `AUTH_SECRET` di file `.env`.

**Linux/macOS:**
~~~bash
cp .env.example .env
openssl rand -base64 48
~~~

Masukkan hasil perintah ke variabel `AUTH_SECRET` di file `.env`.

Pastikan folder `data/` tersedia. Folder tersebut disediakan melalui `.gitkeep`; SQLite akan membuat file database ketika proses Prisma dijalankan.

### 2. Instal dependensi

~~~bash
npm install
npx prisma generate
~~~

### 3. Buat tabel dan data demonstrasi

~~~bash
npx prisma db push
npm run db:seed
~~~

### 4. Jalankan aplikasi

~~~bash
npm run dev
~~~

Buka **http://localhost:3000** pada browser.

### Setup otomatis — Windows PowerShell

Setelah mengekstrak repository, jalankan dari direktori proyek:

~~~powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\setup-windows.ps1
npm run dev
~~~

Script setup menyiapkan `.env` dengan `AUTH_SECRET` acak, memasang dependensi, membuat database SQLite, dan mengisi data demonstrasi. Script menggunakan API kriptografi yang kompatibel dengan Windows PowerShell berbasis .NET Framework.

## Akun demonstrasi

Ketiga akun seed menggunakan password awal yang sama: **Demo123!**

| Peran | Email |
|---|---|
| Admin IT / Manajemen | admin@energiflow.local |
| Operator Lapangan | operator@energiflow.local |
| Auditor HSSE | auditor@energiflow.local |

Akun tersebut hanya untuk pengujian lokal. Ganti atau hapus akun serta password demonstrasi sebelum deployment yang dapat diakses pihak lain.

## Perintah yang tersedia

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan development server |
| `npm run build` | Generate Prisma Client dan build Next.js |
| `npm run start` | Menjalankan build production |
| `npm run typecheck` | Pemeriksaan TypeScript |
| `npm test` | Menjalankan unit test Vitest |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:seed` | Menjalankan seed data demonstrasi |
| `npm run db:studio` | Membuka Prisma Studio |
| `npm run rust:dev` | Menjalankan Rust API sidecar dalam mode development |

## Rust API sidecar (opsional)

Service Rust menggunakan Axum, Tokio, dan SQLx serta mengakses file SQLite yang sama. Rust stable diperlukan hanya untuk menjalankan service ini.

~~~powershell
cd backend
$env:RUST_DATABASE_URL = "sqlite:../data/energiflow.db?mode=rwc"
cargo run --release
~~~

Endpoint yang tersedia:

| Method | Endpoint | Keterangan |
|---|---|---|
| GET | `http://127.0.0.1:8081/health` | Health check |
| GET | `http://127.0.0.1:8081/api/v1/summary` | Ringkasan agregat |

Service mengikat loopback secara default. Jangan mengekspos sidecar secara langsung ke jaringan publik tanpa autentikasi, pembatasan akses, dan hardening tambahan.

## Cloud object storage (opsional)

Untuk menyimpan bukti inspeksi di cloud, isi variabel berikut di `.env`:

- `S3_ENDPOINT`
- `S3_REGION`
- `S3_BUCKET`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`

Endpoint harus kompatibel dengan S3, misalnya Cloudflare R2. Bucket sebaiknya private; akses file tetap melewati endpoint aplikasi yang memeriksa sesi dan kepemilikan tiket. Jika konfigurasi cloud tidak lengkap, aplikasi menggunakan `storage/uploads` sebagai penyimpanan lokal privat.

Untuk Cloudflare R2, gunakan endpoint `https://ACCOUNT_ID.r2.cloudflarestorage.com`, region `auto`, serta API token khusus bucket dengan hak minimum. Jangan menyimpan secret di frontend atau repository. Atur lifecycle, backup, ukuran file, dan retensi sesuai kebutuhan.

## Struktur proyek

~~~text
energiflow/
├── backend/                    # Rust Axum/Tokio sidecar
│   ├── Cargo.toml
│   └── src/main.rs
├── data/                       # SQLite database (runtime)
├── docs/
│   └── dashboard_energiflow_auditor_hsse.png
├── public/
│   └── energiflow-mark.svg     # Logo aplikasi dan site icon
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── scripts/
│   └── setup-windows.ps1
├── src/
│   ├── app/
│   │   ├── (auth)/login/ dan register/
│   │   ├── (dashboard)/
│   │   │   ├── dashboard/
│   │   │   ├── assets/
│   │   │   ├── reports/
│   │   │   ├── users/
│   │   │   ├── audit/
│   │   │   ├── profile/
│   │   │   └── search/
│   │   └── api/
│   ├── components/
│   └── lib/                    # auth, DB, policy, validation, CSV
├── tests/
├── storage/uploads/            # private runtime uploads
├── PRD.md
└── README.md
~~~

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
| POST | `/api/auth/register` | Publik; membuat akun OPERATOR |
| POST | `/api/auth/login` | Publik |
| POST | `/api/auth/logout` | Pengguna terautentikasi |
| GET | `/api/auth/me` | Pengguna terautentikasi |
| GET | `/api/search?q=...` | Pengguna terautentikasi; hasil mengikuti scope role |
| GET, POST | `/api/assets` | Semua / Admin untuk mutasi |
| GET, PATCH, DELETE | `/api/assets/:id` | Semua / Admin untuk mutasi |
| GET, POST | `/api/reports` | Pengguna / Admin atau Operator untuk membuat |
| GET, PATCH | `/api/reports/:id` | Scope tiket / Admin atau Auditor untuk transisi |
| POST | `/api/uploads` | Admin atau Operator |
| GET | `/api/uploads/:filename` | Pengguna yang berhak melihat bukti tiket |
| GET | `/api/dashboard` | Semua; scope data mengikuti role |
| GET, POST | `/api/users` | Admin |
| PATCH | `/api/users/:id` | Admin |
| PATCH | `/api/profile` | Pengguna terkait |
| GET | `/api/audit` | Admin/Auditor global; Operator scope tiket sendiri |
| GET | `/api/exports?type=reports%7Cassets` | Admin/Auditor |

## Model data inti

- **User:** identitas pengguna, hash password, role, dan status aktif.
- **Asset:** identitas teknis, lokasi, status, jadwal inspeksi, dan penanda soft-delete.
- **InspectionReport:** tiket lapangan, kategori, prioritas, status, bukti, penyelesaian, relasi aset, dan pelapor.
- **AuditLog:** aktor, entitas, aksi, metadata, dan waktu peristiwa.

## Keamanan dan kesiapan produksi

EnergiFlow merupakan basis MVP untuk demonstrasi dan pengembangan portofolio, bukan sertifikasi keamanan atau jaminan kepatuhan migas. Sebelum digunakan dalam operasi perusahaan, lakukan setidaknya:

1. **Authentication hardening:** rate limiting pada login, registrasi, upload, dan endpoint mutasi; pertimbangkan MFA, lockout, serta SSO/IdP sesuai kebijakan perusahaan.
2. **Application security:** review CSRF, XSS, IDOR, SSRF, validasi input, sanitasi log, security headers/CSP, serta penetration test independen.
3. **Secrets & sessions:** gunakan secret manager, rotasi secret, HTTPS, monitoring, alerting, dan pengelolaan sesi sesuai arsitektur deployment.
4. **File security:** gunakan object storage privat terenkripsi, validasi konten file, malware scanning, kuota, retensi, dan lifecycle policy.
5. **Database resilience:** review migrasi Prisma, backup terenkripsi, uji restore, serta rencana disaster recovery. SQLite sesuai untuk skenario single-instance dan beban tulis rendah hingga moderat; evaluasi ulang bila kebutuhan concurrency atau horizontal scaling meningkat.
6. **Operational governance:** validasi master data, SOP, klasifikasi risiko, alur persetujuan, dan regulasi oleh pemilik proses yang berwenang.

### Batasan MVP yang diketahui

- SQLite ditujukan untuk deployment sederhana/single-instance; kebutuhan multi-instance dan konkurensi tulis tinggi memerlukan evaluasi arsitektur database.
- Upload lokal membutuhkan penyimpanan persisten pada lingkungan deployment; cloud object storage tersedia sebagai opsi.
- Belum tersedia password reset, MFA, SSO, notifikasi email/Telegram, dan sinkronisasi offline.
- Audit trail mencatat aktivitas bisnis utama, tetapi belum merupakan penyimpanan WORM/tamper-proof.
- Pagination tersedia pada daftar aset, tiket, dan audit; penyaringan serta analitik lanjutan masih terbatas.
- Data seed, nama lokasi, dan aset merupakan data fiktif/demonstrasi, bukan data perusahaan nyata.

## Lisensi

Kode disediakan untuk demonstrasi dan pengembangan portofolio. Lihat file `LICENSE` untuk ketentuan penggunaan.
