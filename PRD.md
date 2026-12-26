# EnergiFlow — Product Requirements Document

**Versi:** 1.0.0  
**Tipe:** Full-stack web application · RBAC · Asset & Field Inspection  
**Domain:** Hilir migas / energi  
**Status:** Portfolio MVP implementation

## 1. Tujuan

EnergiFlow memusatkan pencatatan aset infrastruktur, pelaporan temuan lapangan, tindak lanjut inspeksi, dan jejak audit. MVP difokuskan pada transparansi, kontrol akses, kemudahan pemantauan, serta fondasi data relasional.

## 2. Persona dan hak akses

| Aksi | ADMIN | OPERATOR | AUDITOR |
|---|:---:|:---:|:---:|
| Login, profil sendiri | ✓ | ✓ | ✓ |
| Dashboard | Global | Scope terbatas | Global |
| Lihat aset dan detail | ✓ | ✓ | ✓ |
| Tambah/edit/arsip aset | ✓ | 403 | 403 |
| Buat tiket inspeksi | ✓ | ✓ | 403 |
| Ubah status tiket | ✓ | ✓* | ✓ |
| Audit log | Global | Tiket sendiri | Global |
| Kelola akun | ✓ | 403 | 403 |
| Ekspor CSV / print | ✓ | 403 | ✓ |

`*` Operator hanya dapat mengubah status tiket yang dibuatnya.

## 3. Modul fungsional

### 3.1 Autentikasi dan RBAC

- Login email/password; password disimpan dalam bentuk hash bcrypt.
- Cookie sesi JWT bersifat HttpOnly, SameSite Lax, masa berlaku 8 jam.
- Setiap API memverifikasi pengguna aktif dan otorisasinya di server.
- Tombol/tautan pada UI mengikuti peran, tetapi UI bukan batas keamanan utama.

### 3.2 Dashboard

- KPI jumlah aset, aset aktif/kritis, serta tiket menurut status.
- Grafik tren pembuatan tiket enam bulan terakhir.
- Diagram komposisi status dan daftar lima tiket terbaru.
- Data tiket Operator dibatasi pada tiket miliknya.

### 3.3 Asset registry

- Daftar aset dengan pencarian teks, filter tipe/status, dan pagination.
- Tambah, ubah, arsip (soft-delete), detail teknis, status, lokasi, dan tanggal inspeksi.
- Detail aset menampilkan riwayat tiket terhubung.

### 3.4 Inspection ticket

- Operator/Admin membuat tiket dengan judul, deskripsi, kategori, lokasi, prioritas, aset opsional, dan bukti foto.
- Format foto: JPG, PNG, WEBP; maksimum default 5 MB; validasi MIME dan signature dasar.
- Bukti tersimpan pada direktori privat dan hanya disajikan melalui endpoint terautentikasi.
- Tiket dapat diakses Admin/Auditor secara global; Operator hanya tiket buatannya.

### 3.5 Workflow dan audit trail

Workflow transisi yang diterapkan pada API:

```text
OPEN ───────> IN_REVIEW ───────> RESOLVED ───────> CLOSED
  ^                │                 │
  └────────────────┘                 └──> IN_REVIEW
```

- `OPEN → IN_REVIEW`.
- `IN_REVIEW → OPEN` atau `IN_REVIEW → RESOLVED`.
- `RESOLVED → IN_REVIEW` atau `RESOLVED → CLOSED`.
- `CLOSED` final, tanpa transisi berikutnya.
- Catatan penutupan wajib sebelum status `CLOSED`.
- Perubahan status dan aktivitas penting ditulis ke `AuditLog`.

### 3.6 Pengguna dan pelaporan

- Admin membuat akun, mengganti role, dan mengaktif/nonaktifkan akun.
- Pengguna dapat mengubah nama profil sendiri.
- Admin/Auditor dapat mengekspor CSV; daftar tiket dapat dicetak melalui fungsi print browser.

## 4. Sitemap

| Route | Keterangan |
|---|---|
| `/login` | Login dan Quick Demo Login |
| `/dashboard` | KPI, tren, status, aktivitas terbaru |
| `/assets` | Daftar, filter, tambah, ekspor |
| `/assets/[id]` | Detail, edit, jadwal, riwayat inspeksi |
| `/reports` | Daftar tiket dan filter status/prioritas |
| `/reports/new` | Form inspeksi, upload foto |
| `/reports/[id]` | Detail, status, bukti, audit timeline |
| `/users` | Manajemen akun khusus Admin |
| `/audit` | Audit log untuk Admin/Auditor |
| `/profile` | Profil pengguna |
| `/search` | Pencarian aset dan tiket |

## 5. Design system

- Primary: `#0F172A` (Deep Slate).
- Accent: `#0284C7` (Energy Blue), hover `#0369A1`.
- Background: `#F8FAFC`; surface `#FFFFFF`; border `#E2E8F0`.
- Semantic: Emerald `#10B981`, Amber `#F59E0B`, Rose `#EF4444`, Sky `#0EA5E9`.
- Font stack: Inter/system sans-serif.
- Responsive sidebar desktop dan drawer mobile; tabel memakai horizontal overflow di layar kecil.
- Skeleton loading, empty state, toast, dan konfirmasi aksi destruktif.

## 6. Model data

Entitas inti: `User`, `Asset`, `InspectionReport`, dan `AuditLog`. Relasi utama: satu pengguna dapat membuat banyak tiket; satu aset dapat memiliki banyak tiket; satu tiket dapat memiliki banyak audit log; setiap log memiliki aktor.

## 7. Kriteria penerimaan MVP

- Pengguna tanpa sesi diarahkan ke `/login`.
- Role selain Admin menerima 403 pada mutasi aset dan manajemen pengguna.
- Auditor menerima 403 saat membuat tiket; semua role dapat mengubah status tiket sesuai cakupan aksesnya.
- Operator hanya dapat mengubah status tiket yang dibuatnya, dan setiap transisi status menyimpan aktor, status asal/tujuan, catatan, serta waktu ke audit trail.
- Operator tidak dapat membaca tiket milik pengguna lain melalui API detail.
- Bukti foto tidak tersedia melalui URL publik tanpa sesi dan relasi tiket yang diotorisasi.
- Transisi status yang tidak diizinkan ditolak oleh server; penutupan tanpa catatan ditolak.
- Aktivitas pembuatan dan perubahan bisnis utama terekam pada audit trail.
- UI responsif dan menyediakan feedback untuk loading, empty, sukses, dan gagal.

## 8. Non-functional requirements dan pekerjaan sebelum produksi

- TypeScript strict, validasi input server, password hashing, role checks, dan query database terindeks.
- Untuk produksi diperlukan rate limiting, MFA/SSO, object storage privat dengan scanning, observability, audit WORM, backup/restore, security headers/CSP, migration governance, dan penetration testing.
- Deployment harus mempertimbangkan HA, data residency, retensi, disaster recovery, serta prosedur HSSE perusahaan.


## Architecture Addendum — v1.1.0

- Database lokal menggunakan SQLite embedded melalui Prisma; tidak ada PostgreSQL server atau Docker Desktop yang diperlukan.
- Lampiran inspeksi mendukung object storage S3-compatible (Cloudflare R2/AWS S3). Bucket wajib private dan akses unduh tetap melalui endpoint aplikasi yang memvalidasi sesi serta kepemilikan tiket.
- Fallback filesystem privat tersedia untuk development tanpa kredensial cloud.
- Rust service menggunakan Axum, Tokio, dan SQLx sebagai service slice untuk health check dan agregasi ringkas pada database SQLite yang sama. Next.js tetap menjadi API bisnis terautentikasi dalam rilis migrasi ini; porting semua endpoint bisnis ke Rust merupakan pekerjaan lanjutan yang harus disertai parity test.
- Docker Desktop bukan persyaratan pengembangan atau penggunaan lokal.
