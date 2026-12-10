# Ayondev Portofolio & Modular CMS

Aplikasi portofolio pribadi sekaligus CMS modular untuk **Muhammad Ayondi Ramadhan (AYONDEV)**, Full Stack Developer dan UI/UX Enthusiast. Proyek ini menampilkan profil, proyek, sertifikat terverifikasi, artikel blog, pengalaman kerja, dan organisasi dalam satu situs publik, lalu menyediakan panel admin untuk mengelola seluruh konten tersebut tanpa menyentuh kode.

Dibangun sebagai **Modular Monolith** dengan Laravel di backend dan Inertia.js + React di frontend. Konten dikelola sekali dalam Bahasa Indonesia, lalu disajikan otomatis dalam Bahasa Indonesia dan Bahasa Inggris.

---

## Daftar Isi

1. [Gambaran Umum](#1-gambaran-umum)
2. [Fitur](#2-fitur)
3. [Tech Stack](#3-tech-stack)
4. [Arsitektur](#4-arsitektur)
5. [Struktur Direktori](#5-struktur-direktori)
6. [Prasyarat](#6-prasyarat)
7. [Instalasi Lokal](#7-instalasi-lokal)
8. [Konfigurasi Environment](#8-konfigurasi-environment)
9. [Perintah yang Sering Dipakai](#9-perintah-yang-sering-dipakai)
10. [Database: Migrasi dan Seeder](#10-database-migrasi-dan-seeder)
11. [Multi-bahasa](#11-multi-bahasa)
12. [Keamanan](#12-keamanan)
13. [Testing](#13-testing)
14. [Deployment: Render Free + Neon](#14-deployment-render-free--neon)
15. [Dokumentasi Lanjutan](#15-dokumentasi-lanjutan)
16. [Lisensi dan Author](#16-lisensi-dan-author)

---

## 1. Gambaran Umum

Ayondev Portofolio adalah satu aplikasi yang memikul dua peran:

- **Situs publik** yang dikunjungi recruiter, klien, atau kolega untuk melihat profil, karya, dan kredensial.
- **CMS admin** tempat pemilik mengelola data proyek, sertifikat, artikel, media, pengalaman, pengguna, dan tampilan situs.

Kedua peran berbagi satu basis kode dan satu database PostgreSQL. Halaman dirender sebagai SPA Inertia: server mengirim data (props) dari controller Laravel, React menampilkannya tanpa pemuatan ulang penuh saat navigasi.

Poin desain utama:

- **Konten sekali tulis, dua bahasa.** Editor hanya menulis versi Indonesia. Terjemahan Inggris dihasilkan otomatis saat pengunjung memilih bahasa Inggris, dan tidak pernah disimpan kembali ke CMS.
- **Integritas kredensial.** Sertifikat memiliki lapisan verifikasi ganda: kredensial milik lembaga penerbit dan lapisan kedua yang dibuat aplikasi (kode publik, kunci rahasia sekali tampil, arsip terkunci ber-watermark).
- **Pengalaman imersif bertahap.** Elemen 3D (Three.js) dan animasi hanya aktif pada perangkat yang mampu, dan otomatis dimatikan saat pengguna memilih "reduced motion".
- **Keamanan bawaan.** CSP dengan nonce, header keamanan respons, RBAC granular, rate limiting per aksi, dan route key opaque ber-enkripsi.

---

## 2. Fitur

### 2.1 Situs Publik

| Halaman | Rute | Isi |
| --- | --- | --- |
| Home | `/` | Hero identitas interaktif (3D), proyek unggulan, artikel terbaru |
| Tentang | `/about` | Biodata, keahlian, ringkasan profil |
| Pengalaman Kerja | `/experience` | Linimasa pengalaman kerja dan pendidikan |
| Organisasi | `/organizations` | Pengalaman organisasi dan kepanitiaan |
| Proyek | `/projects` | Daftar proyek dengan filter |
| Detail Proyek | `/projects/{slug}` | Deskripsi, peran, teknologi, tautan demo/repositori, media |
| Sertifikat | `/certificates` | Daftar sertifikat |
| Verifikasi | `/verify` | Pengecekan kode kredensial sertifikat |
| Dokumentasi | `/documentation` | Dokumen teknis proyek (SRS, SKPL, UML, test case) |
| Blog | `/blog` | Daftar artikel |
| Artikel | `/blog/{slug}` | Isi artikel lengkap |
| Kontak | `/contact` | Formulir kontak dengan validasi dan pengiriman email |
| Sitemap | `/sitemap.xml` | Peta situs untuk mesin pencari |
| RSS | `/feed.xml` | Umpan artikel |

Fitur pendukung situs publik:

- **Verifikasi sertifikat**: unggah atau masukkan kode kredensial, aplikasi memeriksa keaslian, lalu menyediakan unduhan arsip terkunci untuk kode yang valid.
- **PWA**: dapat dipasang ke perangkat (installable) dengan indikator status online/offline.
- **Aksesibilitas**: landmark, `lang` dokumen, judul halaman, fokus keyboard yang terlihat, dan dukungan `prefers-reduced-motion`.
- **SEO**: OpenGraph/Twitter Card, data terstruktur Schema.org JSON-LD, URL kanonik, sitemap, dan RSS.

### 2.2 Panel Admin (CMS)

Semua rute admin berada di bawah prefix `/admin` dan dilindungi autentikasi, pemeriksaan versi password, serta RBAC (Spatie Permission).

| Modul | Rute | Kemampuan |
| --- | --- | --- |
| Dashboard | `/admin` | Ringkasan statistik dan aktivitas terbaru |
| Profil | `/admin/profile` | Ubah biodata dan tautan sosial |
| Karier | `/admin/career` | CRUD pengalaman kerja dan pendidikan |
| Proyek | `/admin/projects` | CRUD proyek, teknologi, dan media |
| Sertifikat | `/admin/certificates` | CRUD sertifikat dan penerbitan kredensial |
| Artikel | `/admin/articles` | CRUD artikel blog dan tag |
| Media | `/admin/media` | Unggah dan kelola pustaka media |
| Pengguna | `/admin/users` | Kelola pengguna dan peran |
| Integrasi | `/admin/integrations` | Sinkronisasi repositori GitHub |
| Audit Log | `/admin/audit-logs` | Riwayat aksi administratif |
| Pengaturan | `/admin/settings` | Pengaturan situs dan tampilan |
| Kustomisasi | `/admin/customizer` | Editor visual teks dan tema per halaman |

### 2.3 Fitur Lintas

- **Multi-bahasa penuh (ID/EN)** dengan pengalih bahasa yang mudah diakses dan preferensi yang persisten (lihat [bagian 11](#11-multi-bahasa)).
- **Efek 3D adaptif** berbasis Three.js dan React Three Fiber, dengan kontrol kualitas berbasis kemampuan perangkat.
- **Animasi terkendali** melalui Lenis (smooth scroll), GSAP, dan Motion, dengan tombol pengalih animasi.
- **Kustomisasi tampilan langsung** (live edit overlay) bagi admin: mengubah teks dan tema langsung dari halaman publik.
- **Autentikasi aman** dengan two-factor challenge, pemulihan kata sandi, dan pencatatan riwayat login.

---

## 3. Tech Stack

### Backend

| Komponen | Versi / Paket |
| --- | --- |
| Bahasa | PHP `^8.3` (dikembangkan di PHP 8.5) |
| Framework | Laravel `^13.17` |
| Jembatan SPA | `inertiajs/inertia-laravel` `^3.7` |
| Otorisasi | `spatie/laravel-permission` `^8.5` |
| REPL | `laravel/tinker` `^3.0` |
| Database | PostgreSQL 14+ (disarankan 17) |

### Frontend

| Komponen | Versi / Paket |
| --- | --- |
| UI | React `^19` |
| Inertia client | `@inertiajs/react` `^2.0.3` |
| Build tool | Vite `^8` |
| CSS | Tailwind CSS `^4` |
| 3D | `three` `^0.187`, `@react-three/fiber` `^9`, `@react-three/drei` `^10`, `@react-three/postprocessing` `^3` |
| Animasi | `gsap`, `motion`, `lenis` |
| Dokumen | `pdfjs-dist`, `mammoth`, `jszip`, `tesseract.js` |
| Integrasi | `octokit` |
| Ikon | `lucide-react` |

### Tooling Pengembangan

Pest `^5`, Laravel Pint, Laravel Boost, Playwright, TypeScript `^5.7`, `concurrently`.

---

## 4. Arsitektur

Proyek memakai **Modular Monolith**: satu runtime dan satu database, tetapi domain dipisah secara logis (Profil, Proyek, Sertifikat, Artikel, Media, RBAC, Pengaturan).

Alur satu permintaan halaman:

```
Browser
  -> Route (routes/web.php)
  -> Middleware (throttle, SetLocale, HandleInertiaRequests, SecurityHeaders)
  -> Controller (Public/Admin/Auth)
  -> Service (SeoService, PublicContentLocalizer, SiteSettingsService, ...)
  -> Model (Eloquent) -> PostgreSQL
  -> Inertia::render() mengirim props -> React page merender UI
```

Middleware penting yang terdaftar di `bootstrap/app.php`:

- `ConfigureTrustedProxies` (prepend): mempercayai rentang proxy yang dikonfigurasi.
- `SecurityHeaders` (append): memasang header keamanan dan CSP.
- `SetLocale`: menerapkan bahasa dari cookie `ayondev_locale`.
- `HandleInertiaRequests`: membagikan props global (`auth`, `locale`, `flash`, `settings`, `customizations`).
- Alias Spatie Permission: `role`, `permission`, `role_or_permission`, plus `password-version`.

Layer service menampung logika yang tidak pantas berada di controller, antara lain:

- `SeoService`: URL kanonik, metadata OpenGraph/Twitter, dan JSON-LD.
- `PublicContentLocalizer` dan `ContentTranslationService`: pelokalan konten publik ke Bahasa Inggris.
- `SiteSettingsService` dan `SiteCustomizationService`: pengaturan situs dan kustomisasi tampilan.
- `CertificateCredentialService`: penerbitan kredensial sertifikat lapis kedua.
- `GitHubRepositorySyncService`: penarikan repositori publik dari GitHub API.
- `AuditLogger`: pencatatan aksi administratif.

---

## 5. Struktur Direktori

```
yondev-portofolio/
├── app/
│   ├── Http/
│   │   ├── Controllers/        # Admin/, Auth/, Public/
│   │   ├── Middleware/         # SecurityHeaders, SetLocale, HandleInertiaRequests, ...
│   │   └── Requests/           # Validasi form (Admin/, Auth/, Public/)
│   ├── Mail/                   # Mailable formulir kontak
│   ├── Models/                 # Model Eloquent
│   ├── Services/               # Logika domain (SEO, terjemahan, kredensial, ...)
│   └── Support/                # OpaqueRouteKey
├── bootstrap/app.php           # Routing, middleware, exception
├── config/                     # Konfigurasi Laravel
├── database/
│   ├── migrations/             # Skema tabel
│   ├── factories/              # Factory untuk testing
│   └── seeders/                # Data awal dan data portofolio
├── docker/
│   ├── frankenphp/Caddyfile
│   └── php/99-production.ini
├── docs/                       # Dokumentasi arsitektur, database, keamanan, deploy
├── lang/                       # id/ dan en/ (pesan server-side)
├── public/                     # Aset statis, ikon PWA, build hasil Vite
├── resources/
│   ├── css/app.css             # Tailwind, token warna, komponen kustom
│   └── js/
│       ├── components/         # 3d/, customizer/, identity/, motion/, pwa/, seo/, ui/
│       ├── hooks/              # useAppearance, useDeviceCapability, useTheme, ...
│       ├── layouts/            # PublicLayout, AdminLayout, AuthLayout
│       ├── lib/
│       │   ├── i18n/           # Konteks i18n dan kamus modular
│       │   └── ...             # utils, appearance, customizations, quality, pwa
│       ├── pages/              # Admin/, Auth/, Errors/, Public/
│       └── types/              # Tipe TypeScript bersama
├── routes/                     # web.php, api.php, console.php
├── tests/                      # Feature/, Unit/, e2e/
├── Dockerfile                  # Build multi-stage untuk produksi
├── render.yaml                 # Blueprint deployment Render
└── vite.config.ts              # Konfigurasi Vite + Tailwind + React
```

---

## 6. Prasyarat

- **PHP** 8.3 atau lebih tinggi dengan ekstensi: `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `fileinfo`, `gd`, `intl`, `curl`, `xml`, `zip`.
- **Composer** 2.5 atau lebih tinggi.
- **Node.js** 20 atau lebih tinggi (disarankan 22) dan npm.
- **PostgreSQL** 14 atau lebih tinggi.
- **Git**.

---

## 7. Instalasi Lokal

### 7.1 Jalur cepat (skrip setup)

Repositori menyediakan skrip `composer run setup` yang menjalankan instalasi dependensi, penyalinan `.env`, pembuatan `APP_KEY`, migrasi, `npm install`, dan `npm run build` secara berurutan:

```bash
composer run setup
```

Sesuaikan koneksi database di `.env` sebelum menjalankan, lalu isi `ADMIN_EMAIL` dan `ADMIN_PASSWORD` (minimal 16 karakter) sebelum melakukan seeding.

### 7.2 Jalur manual

```bash
# 1. Siapkan database PostgreSQL
#    CREATE DATABASE ayondev_portofolio WITH OWNER = postgres ENCODING = 'UTF8';

# 2. Pasang dependensi PHP dan salin environment
composer install
cp .env.example .env          # Windows: copy .env.example .env
php artisan key:generate

# 3. Konfigurasi koneksi DB dan kredensial admin di .env (lihat bagian 8)

# 4. Migrasi dan seeding
php artisan migrate --seed

# 5. Pasang dependensi frontend dan build aset
npm install
npm run build
```

### 7.3 Menjalankan pengembangan

```bash
composer run dev
```

Perintah ini menjalankan tiga proses sekaligus: `php artisan serve`, `php artisan queue:listen`, dan `npm run dev` (Vite HMR). Aplikasi dapat diakses di `http://localhost:8000`.

> Catatan: Vite di konfigurasi ini mengikat `127.0.0.1` (bukan `[::1]`) agar selaras dengan host CSP dan `php artisan serve`.

---

## 8. Konfigurasi Environment

Salin `.env.example` lalu sesuaikan. Variabel penting:

| Variabel | Keterangan |
| --- | --- |
| `APP_NAME`, `APP_ENV`, `APP_KEY`, `APP_URL` | Identitas dan alamat aplikasi |
| `APP_LOCALE`, `APP_FALLBACK_LOCALE` | Bahasa default (`id`) dan cadangan (`en`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Kredensial admin yang dibuat seeder (password minimal 16 karakter) |
| `TRUSTED_PROXIES` | Daftar IP/CIDR proxy yang dipercaya; kosongkan bila tidak di balik proxy |
| `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Koneksi PostgreSQL |
| `SESSION_DRIVER`, `SESSION_ENCRYPT`, `SESSION_LIFETIME` | Konfigurasi sesi |
| `CACHE_STORE`, `QUEUE_CONNECTION` | Penyimpanan cache dan antrean |
| `FILESYSTEM_DISK` | Disk penyimpanan berkas unggahan |
| `MAIL_*` | Konfigurasi pengiriman email formulir kontak |
| `GITHUB_TOKEN` | Token GitHub untuk sinkronisasi repositori |

Bahasa antarmuka disimpan di cookie `ayondev_locale` dan sengaja **tidak dienkripsi** agar dapat dibaca middleware `SetLocale`.

---

## 9. Perintah yang Sering Dipakai

| Perintah | Fungsi |
| --- | --- |
| `composer run dev` | Menjalankan server, queue, dan Vite dev sekaligus |
| `composer run setup` | Instalasi lengkap dari nol |
| `composer run test` | Membersihkan config cache lalu menjalankan test |
| `npm run dev` | Vite dev server (HMR) |
| `npm run build` | Build aset produksi ke `public/build` |
| `npm run typecheck` | Pemeriksaan tipe TypeScript (`tsc --noEmit`) |
| `npm run test:e2e` | Menjalankan test end-to-end Playwright |
| `php artisan test --compact` | Menjalankan test Pest/PHPUnit |
| `vendor/bin/pint --dirty` | Merapikan format kode PHP yang berubah |
| `php artisan migrate --seed` | Migrasi database dan mengisi data awal |

---

## 10. Database: Migrasi dan Seeder

Skema dikelola lewat migrasi di `database/migrations`. Domain tabel mencakup:

- **Identitas**: `users`, `user_profiles`, `social_links`
- **Karier**: `experiences`, `educations`, `achievements`
- **Karya**: `projects`, `project_links`, `project_media`, `technologies`, `tags`
- **Kredensial**: `certificates`, `certificate_verifications`
- **Konten**: `articles`, `categories`
- **Media dan sistem**: `media`, `media_folders`, `site_settings`, `page_customizations`, `audit_logs`, `login_histories`, `integration_sync_logs`, `github_repositories`
- **Otorisasi**: tabel Spatie Permission (`roles`, `permissions`, dan pivot)

Status per Desember 2026: 22 migrasi. Migrasi terbaru menambahkan indeks performa komposit, kolom terjemahan pada tabel konten, dan data awal proyek/sertifikat.

Seeder utama:

- `DatabaseSeeder`: membuat permission granular, peran, pengguna admin, dan pengaturan situs awal. Membutuhkan `ADMIN_EMAIL` dan `ADMIN_PASSWORD` yang valid.
- `PortfolioContentSeeder`: mengisi seluruh konten portofolio (profil, pengalaman, proyek, sertifikat, artikel, keahlian). Konten ditulis sekali dalam Bahasa Indonesia; versi Inggris dihasilkan otomatis saat runtime.
- `SystemAnalysisProjectSeeder`: data proyek analisis sistem (SRS/UML).

```bash
php artisan migrate --seed
# atau seeder tertentu:
php artisan db:seed --class=PortfolioContentSeeder
```

---

## 11. Multi-bahasa

Aplikasi mendukung dua bahasa penuh: **Bahasa Indonesia (id)** dan **Bahasa Inggris (en)**.

**Sisi klien.** Kamus teks berada di `resources/js/lib/i18n/dictionaries/` (dipisah per area: `public`, `admin`, `auth`, `common`, `components`, `content`, `admin-system`), diakses melalui React Context di `resources/js/lib/i18n`.

**Sisi server.** Pesan server-side berada di `lang/id/` dan `lang/en/`. Middleware `SetLocale` membaca cookie `ayondev_locale` dan menerapkan bahasa pada permintaan. Hanya `id` dan `en` yang didukung; nilai lain jatuh ke `id`.

**Konten dinamis.** Editor menulis konten sekali dalam Bahasa Indonesia, lalu disimpan apa adanya di database. Untuk pengunjung berbahasa Inggris, `ContentTranslationService` menerjemahkan salinan secara otomatis dan menyimpannya di cache per string (masa simpan 30 hari). Panel admin selalu menerima nilai Indonesia asli agar penyimpanan tidak pernah menulis hasil terjemahan mesin.

**Komponen 3D.** Label dan teks pada elemen Three.js juga mengikuti bahasa aktif.

**Pengalih bahasa.** Tersedia di navigasi (`resources/js/components/ui/LanguageSwitcher.tsx`), memilih bahasa, memperbarui cookie, dan menyegarkan antarmuka tanpa kehilangan konteks halaman.

---

## 12. Keamanan

- **CSP dengan nonce** (`SecurityHeaders`): `script-src` mengizinkan `'self'`, nonce, CDN yang dipakai, dan `blob:` (untuk worker troika/OCR). `object-src 'none'`, `frame-ancestors 'self'`.
- **Header pertahanan**: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` (menjadi `no-referrer` untuk CMS dan halaman verifikasi/reset), `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Permissions-Policy`, dan HSTS pada koneksi aman.
- **RBAC granular**: 30+ permission (contoh `projects.create`, `certificates.verify`, `settings.update`) dipetakan ke rute dan ditegakkan oleh middleware `permission`.
- **Rate limiting** per aksi: `login`, `password-reset`, `two-factor`, `admin`, `write`, `upload`, `verification`, `credential-download`, `credential-issue`, `integration-sync`, dan `throttle:5,1` pada formulir kontak.
- **Route key opaque**: `OpaqueRouteKey` mengenkripsi ID rute dengan AES-128-CBC dan HMAC-SHA256, sehingga ID internal tidak terekspos di URL.
- **Pemeriksaan versi password**: middleware `EnsurePasswordVersionIsCurrent` memaksa sesi lama berakhir setelah password diganti.
- **Two-factor authentication** dengan penyimpanan secret yang terenkripsi.
- **Cache privat**: respons CMS diberi `Cache-Control: no-store, private`.

Detail lengkap ada di `docs/security/`.

---

## 13. Testing

Proyek memakai **Pest** untuk backend dan **Playwright** untuk end-to-end.

```bash
php artisan test --compact        # seluruh suite
vendor/bin/pest tests/Feature     # hanya feature test
npm run test:e2e                  # Playwright
```

Cakupan feature test antara lain: keamanan autentikasi, penerbitan kredensial sertifikat, unggah berkas admin, pelokalan dan terjemahan konten publik, kustomisasi tampilan, akses admin tunggal, SEO, PWA dan header keamanan, serta hero identitas interaktif.

---

## 14. Deployment: Render Free + Neon

Ruang lingkup deployment resmi proyek ini (lihat [PROJECT_SCOPE.md](PROJECT_SCOPE.md)):

- **Web service**: Render, Docker runtime, **plan free (512 MB RAM)**, region **Singapore**.
- **Database**: **Neon PostgreSQL** (backend database).
- **Aset dan media**: di-host pada service yang sama atau penyimpanan yang kompatibel S3.

### 14.1 Container

`Dockerfile` memakai build multi-stage:

1. **frontend-builder** (`node:22-alpine`): `npm ci` lalu `npm run build` dengan `NODE_OPTIONS=--max-old-space-size=384`.
2. **vendor-builder** (`composer:2`): `composer install --no-dev --optimize-autoloader`.
3. **production** (`dunglas/frankenphp:1-php8.5-alpine`): memasang ekstensi `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `gd`, `intl`, `zip`, `opcache`; menyalin Caddyfile dan `php.ini` produksi; menjalankan `php artisan migrate --force`, `php artisan optimize`, lalu FrankenPHP.

Runtime di-tuning untuk 512 MB: `GOMEMLIMIT=384MiB`, port `8080`, dan menghapus `public/hot` agar aset selalu diambil dari build produksi.

### 14.2 Blueprint Render

`render.yaml` mendefinisikan service `ayondev-portofolio`:

- `runtime: docker`, `plan: free`, `region: singapore`
- `healthCheckPath: /up`
- `autoDeployTrigger: commit`
- Variabel produksi penting: `APP_ENV=production`, `APP_DEBUG=false`, `DB_CONNECTION=pgsql`, `DB_SSLMODE=require`, `CACHE_STORE=file`, `SESSION_DRIVER=file`, `SESSION_ENCRYPT=true`, `SESSION_SECURE_COOKIE=true`, `QUEUE_CONNECTION=sync`, `LOG_CHANNEL=stderr`.

Nilai yang bersifat rahasia (`APP_URL`, `DB_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `MAIL_*`) diisi melalui dashboard Render (`sync: false`).

### 14.3 Langkah deploy singkat

1. Siapkan database di Neon dan ambil connection string (`DB_URL`).
2. Hubungkan repositori ke Render dan buat Web Service dari `render.yaml`.
3. Isi variabel rahasia: `APP_URL`, `DB_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, dan kredensial SMTP.
4. Deploy. Container otomatis menjalankan migrasi lalu menyajikan aplikasi.
5. Kesehatan service dipantau di `/up`.

Catatan biaya dan alternatif arsitektur nol-biaya (Neon Free + Render Free, atau self-host dengan Cloudflare Tunnel) dibahas lengkap di `docs/deployment/opensource-zero-cost-deployment.md`.

---

## 15. Dokumentasi Lanjutan

| Topik | Berkas |
| --- | --- |
| Arsitektur sistem | `docs/architecture/system-architecture.md` |
| Arsitektur modul | `docs/architecture/module-architecture.md` |
| Arsitektur deployment | `docs/architecture/deployment-architecture.md` |
| Panduan instalasi | `docs/deployment/installation.md` |
| Deployment nol-biaya | `docs/deployment/opensource-zero-cost-deployment.md` |
| Skema dan relasi database | `docs/database/` |
| Kontrol keamanan dan threat model | `docs/security/` |
| Kebutuhan dan use case | `docs/requirements/` |
| Hero identitas interaktif (3D) | `docs/frontend/3d-interactive-identity.md` |
| Rencana pengujian | `docs/testing/test-plan.md` |
| Roadmap | `docs/roadmap.md` |

---

## 16. Lisensi dan Author

**Author**: Muhammad Ayondi Ramadhan (AYONDEV)

Kerangka kerja Laravel dan paket pihak ketiga mengikuti lisensi masing-masing (umumnya MIT). Lihat `composer.json` dan `package.json` untuk daftar lengkap dependensi.
