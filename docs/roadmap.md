# PANDUAN TAHAPAN IMPLEMENTASI (ROADMAP & MILESTONES)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** PLAN-AYONDEV-001 / ROADMAP  
**Pendekatan:** Iterative and Incremental Development  
**Bahasa:** Bahasa Indonesia  

---

## 1. IKHTISAR TAHAPAN PENGEMBANGAN

Pengembangan **Ayondev Portofolio** dijalankan secara bertahap, disiplin, dan terukur berdasarkan 10 Milestone terpadu:

```text
[M00: Inspeksi & Desain Arsitektur] -> (Sedang Berjalan - Phase 0-3 Selesai)
        |
        v
[M01: Inisialisasi Fondasi & Autentikasi + RBAC Base]
        |
        v
[M02: Modul Profil, Riwayat Pendidikan, Pengalaman, & Keahlian]
        |
        v
[M03: Modul Portofolio Proyek, Galeri Media, & Teknologi]
        |
        v
[M04: Modul Sertifikat, Storage Privat, & Mesin Verifikasi QR]
        |
        v
[M05: Modul Artikel Blog Teknis, Taksonomi, & SEO Dasar]
        |
        v
[M06: Dashboard Administrasi, Manajemen Pengguna, & Jejak Audit]
        |
        v
[M07: Integrasi Eksternal (GitHub Sync & Kurasi LinkedIn)]
        |
        v
[M08: Optimasi SEO Lanjutan, JSON-LD, Sitemap, & PWA Offline]
        |
        v
[M09: Audit Keamanan Komprehensif, E2E Testing, & QA Final]
        |
        v
[M10: Persiapan Produksi & Dokumentasi Deployment Lengkap]
```

---

## 2. DETAIL MILESTONE DAN DELIVERABLES

### Milestone 00: Inspeksi Lingkungan & Desain Sistem (Current)
- **Status:** Selesai Dirancang & Didokumentasikan
- **Output:**
  - Laporan inspeksi lingkungan kerja (PHP 8.5.4, PostgreSQL 17.5, Node 26.13, Composer 2.9.5).
  - Spesifikasi SKPL, Kebutuhan Fungsional, Non-Fungsional, dan Use Cases.
  - Arsitektur Sistem Modular Monolith, Arsitektur Modul, dan Arsitektur Deployment.
  - Inventaris Entitas, Kamus Data, ERD Mermaid, Matriks Relasi & Kardinalitas, serta Analisis Normalisasi 3NF.
  - Model Ancaman Keamanan STRIDE & Matriks Hak Akses RBAC.
  - Rencana Pengujian QA dan Panduan Instalasi.

### Milestone 01: Inisialisasi Fondasi, Autentikasi, & RBAC Dasar
- Inisialisasi Laravel 12 dengan koneksi PostgreSQL `ayondev_portofolio`.
- Konfigurasi Inertia.js React + TypeScript + Tailwind CSS + Lucide Icons.
- Migrasi tabel pengguna (`users`), sesi (`sessions`), dan tabel Spatie Permission (`roles`, `permissions`, dll).
- Seeding peran awal (`Super Admin`, `Editor`) dan izin-izin granular.
- Implementasi autentikasi (Login, Logout, Reset Password, Session Security).
- Penyiapan alat uji kualitas: PHPUnit / Pest, Laravel Pint, PHPStan, ESLint, TypeScript compiler.

### Milestone 02: Modul Profil, Riwayat, & Keahlian
- Migrasi tabel: `user_profiles`, `social_links`, `educations`, `experiences`, `skill_categories`, `skills`, `achievements`.
- Implementasi Form Request validasi dan Policy otorisasi.
- Endpoint CRUD backend dan tampilan pengelolaan di admin dashboard.
- Tampilan responsif pada halaman publik ("About & Profile Section").
- Pengujian otomatis (Pest feature tests).

### Milestone 03: Modul Portofolio Proyek, Teknologi, & Media
- Migrasi tabel: `categories`, `technologies`, `projects`, `project_technologies` (pivot M:N), `project_media`, `project_links`.
- Logika pengelolaan slug unik stabil dan proteksi visibilitas proyek privat.
- Upload galeri foto proyek dengan validasi MIME dan pengacakan nama berkas.
- Antarmuka manajemen proyek dan tampilan etalase publik (filter kategori, kartu proyek, halaman detail proyek).
- Pengujian unit dan feature.

### Milestone 04: Modul Sertifikat & Mesin Verifikasi QR
- Migrasi tabel: `certificates`, `certificate_verifications`.
- Mekanisme penyimpanan berkas sertifikat asli pada *private storage disk*.
- Pembuatan kode verifikasi acak unik kriptografis dan URL verifikasi publik.
- Pembuatan kode QR dinamis dan pratinjau terlindung dengan watermark.
- Halaman verifikasi publik (`/verify/{code}`) lengkap dengan status (Aktif, Expired, Revoked) dan pencatatan audit pemindaian.

### Milestone 05: Modul Artikel Blog Teknis & Taksonomi
- Migrasi tabel: `articles`, `tags`, `article_tags` (pivot M:N), `article_revisions`.
- Editor artikel Markdown / Rich Text dengan unggah gambar sampul.
- Logika estimasi waktu baca otomatis dan slug unik.
- Halaman etalase blog publik, filter tag/kategori, dan pembaca artikel responsif.

### Milestone 06: Dashboard Administrasi, Pengguna, & Audit Trail
- Antarmuka manajemen dinamis RBAC: Super Admin dapat membuat peran dan mengubah izin via UI matriks.
- Manajemen pengguna: penugasan peran dan proteksi akun Super Admin terakhir.
- Migrasi dan implementasi pencatatan otomatis `audit_logs` (CDC) dan `login_histories`.
- Halaman peninjauan log audit dan riwayat login di dashboard.

### Milestone 07: Integrasi Eksternal (GitHub Sync)
- Migrasi tabel: `github_repositories`, `integration_sync_logs`.
- Service `GitHubSyncService` dengan penanganan rate-limiting dan caching.
- Fitur penautan repositori GitHub ke kartu proyek portofolio.
- Pengelolaan tautan profil terkurasi LinkedIn.

### Milestone 08: Optimasi SEO, Sitemap XML, & PWA Offline
- Migrasi tabel: `seo_metadata` dan `redirects`.
- Implementasi dynamic meta tags (Open Graph, Twitter Card) dan Schema.org JSON-LD (Person, CreativeWork, Article).
- Dynamic Sitemap XML generator (`/sitemap.xml`) yang hanya memuat konten publik.
- Konfigurasi Web Manifest dan Workbox Service Worker untuk PWA dan offline caching aman pada rute publik.

### Milestone 09: Audit Keamanan, Pengujian E2E, & QA Final
- Eksekusi rangkaian pengujian menyeluruh: Pest feature tests, Vitest component tests, Playwright E2E tests.
- Pemeriksaan statis: PHPStan level tinggi (level 8/max) dan TypeScript strict mode tanpa peringatan.
- Review keamanan: pengujian IDOR, verifikasi MIME berkas, audit secret, pemeriksaan OWASP Top 10.

### Milestone 10: Persiapan Produksi & Finalisasi
- Konfigurasi lingkungan produksi, skrip optimasi cache (`config:cache`, `route:cache`, `view:cache`).
- Dokumentasi API, panduan operasional pemeliharaan, serta prosedur pencadangan (*backup and recovery*).
- Penyerahan sistem lengkap dan terverifikasi.
