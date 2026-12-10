# Ruang Lingkup Project: Ayondev Portfolio

## Overview

Aplikasi web portofolio personal sekaligus CMS modular untuk mengelola seluruh kontennya: proyek, sertifikat (dengan sistem verifikasi kredensial), artikel blog, profil & riwayat karier, media library, hingga pengaturan tampilan situs.

Dibangun dengan **Laravel 13** sebagai backend dan **Inertia.js + React 19** sebagai front-end single-page application, dibundel memakai **Vite 8** dan **Tailwind CSS 4**. Di produksi dijalankan sebagai **Docker web service** (FrankenPHP) di **Render** dengan database **PostgreSQL**.

> Catatan: dokumen ini menggantikan versi sebelumnya yang keliru mendeskripsikan stack Next.js + Neon. Seluruh isi di bawah diverifikasi dari `composer.json`, `package.json`, `routes/web.php`, `Dockerfile`, dan `render.yaml` pada repositori ini.

---

## 1. Tech Stack

### 1.1 Backend (`composer.json`)

| Paket | Versi |
| --- | --- |
| `php` | ^8.3 (image produksi memakai PHP 8.5) |
| `laravel/framework` | ^13.17 |
| `inertiajs/inertia-laravel` | ^3.7 |
| `spatie/laravel-permission` | ^8.5 (RBAC) |
| `laravel/tinker` | ^3.0 |

Dev: `pestphp/pest` ^5, `laravel/pint` ^1.27, `laravel/boost` ^2.10, `laravel/pail`, `mockery/mockery`, `nunomaduro/collision`.

### 1.2 Frontend (`package.json`)

- **Inti:** `react` ^19, `react-dom` ^19, `@inertiajs/react` ^2.0.3, `typescript` ^5.7
- **Build:** `vite` ^8, `laravel-vite-plugin` ^3.1, `@vitejs/plugin-react` ^4.3, `@tailwindcss/vite` ^4, `tailwindcss` ^4
- **3D / WebGL:** `three` ^0.187, `@react-three/fiber` ^9.8, `@react-three/drei` ^10.7, `@react-three/postprocessing` ^3.2, `postprocessing` ^6.39
- **Animasi & gerak:** `motion` ^14, `gsap` ^3.15, `lenis` ^1.3
- **UI utilities:** `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `@dnd-kit/{core,sortable,utilities}` (drag & drop)
- **Pembaca dokumen di browser:** `pdfjs-dist` ^6, `mammoth` (docx), `tesseract.js` (OCR), `jszip`
- **Integrasi:** `octokit` ^5 (GitHub API)

### 1.3 Testing

- **Backend:** Pest ^5 + `pest-plugin-laravel` (feature & unit test di `tests/`).
- **E2E:** Playwright ^1.65 (`tests/e2e/public-site.spec.ts`).

### 1.4 Runtime Produksi

- **Docker multi-stage** (`Dockerfile`):
  1. `node:22-alpine` — build aset front-end (`npm run build`).
  2. `composer:2` — install dependency produksi (`--no-dev`).
  3. `dunglas/frankenphp:1-php8.5-alpine` — runtime, ekstensi `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `gd`, `intl`, `zip`, `opcache`. Entrypoint menjalankan `php artisan migrate --force`, `php artisan optimize`, lalu FrankenPHP.

---

## 2. Arsitektur Aplikasi

- **Pola:** SPA berbasis Inertia.js — controller mengembalikan `Inertia::render()`, komponen halaman React berada di `resources/js/pages` (bukan Blade). Blade hanya dipakai untuk root view (`resources/views/app.blade.php`).
- **Middleware kustom** (`app/Http/Middleware`): `HandleInertiaRequests`, `SecurityHeaders`, `SetLocale`, `ConfigureTrustedProxies`, `EnsurePasswordVersionIsCurrent`.
- **Lokalisasi:** `APP_LOCALE=id`, `APP_FALLBACK_LOCALE=en`; kamus i18n di `resources/js/lib/i18n/dictionaries`.
- **SEO:** route `sitemap.xml` & `feed.xml` (`SitemapController`, `RssFeedController`) plus `SeoService`.

---

## 3. Struktur Direktori (aktual)

```
f:\yondev-portofolio/
├── app/
│   ├── Http/
│   │   ├── Controllers/{Admin,Auth,Public}/
│   │   ├── Middleware/
│   │   └── Requests/{Admin,Auth,Public}/
│   ├── Mail/PortfolioContactInquiry.php
│   ├── Models/            # Model Eloquent (lihat §4)
│   ├── Providers/
│   ├── Services/          # Logika domain (lihat §5)
│   └── Support/OpaqueRouteKey.php
├── bootstrap/
├── config/
├── database/              # migrations, factories, seeders
├── docker/{php,frankenphp}/
├── docs/                  # arsitektur, database, keamanan, dll.
├── public/                # entry point + aset unggahan portofolio
├── resources/
│   ├── css/app.css
│   ├── js/                # pages/, components/, layouts/, hooks/, lib/, types/
│   └── views/             # app.blade.php + email
├── routes/{web.php,api.php,console.php}
├── storage/
├── tests/                 # Feature/, Unit/, e2e/
├── Dockerfile
├── render.yaml
├── composer.json
└── package.json
```

---

## 4. Domain / Model Data (`app/Models`)

- **Pengguna & karier:** `User`, `UserProfile`, `LoginHistory`, `AuditLog`
- **Konten:** `Project`, `ProjectLink`, `ProjectMedia`, `Article`, `Category`, `Tag`, `Certificate`, `CertificateVerification`
- **Profil profesional:** `Achievement`, `Experience`, `Education`, `Skill`, `SkillCategory`, `SocialLink`, `Technology`
- **Media:** `Media`, `MediaFolder`
- **Integrasi:** `GitHubRepository`, `IntegrationSyncLog`
- **Situs:** `SiteSetting`, `PageCustomization`
- **Concern bersama:** `Concerns/HasOpaqueRouteKey` (route key opaque berbasis AES-128-CBC + HMAC-SHA256).

---

## 5. Service Domain (`app/Services`)

| Service | Peran |
| --- | --- |
| `AuditLogger` | Mencatat audit trail aksi admin. |
| `CertificateCredentialService` | Penerbitan & verifikasi kredensial sertifikat (fingerprint `hash('sha256', ...)`). |
| `ContentTranslationService` / `PublicContentLocalizer` | Lokalisasi konten publik (id/en). |
| `GitHubRepositorySyncService` | Sinkronisasi repositori GitHub via Octokit. |
| `SeoService` | Metadata SEO, sitemap, RSS. |
| `SiteCustomizationService` / `SiteSettingsService` | Pengaturan & kustomisasi tampilan situs. |

---

## 6. Rute & Fitur (`routes/web.php`)

### 6.1 Publik
`/` (home), `/about`, `/experience`, `/organizations`, `/projects`, `/projects/{slug}`, `/certificates`, `/documentation`, `/verify`, `/blog`, `/blog/{slug}`, `/contact` (GET/POST), `/sitemap.xml`, `/feed.xml`, `/verify/{code}/archive` (unduh arsip kredensial).

### 6.2 Autentikasi (`guest`)
Login, lupa kata sandi, reset kata sandi, dua faktor (challenge), logout. Dilindungi rate limiter: `login`, `password-reset`, `two-factor`.

### 6.3 Admin CMS (`/admin`, middleware `auth` + `password-version` + `throttle:admin`)
Dashboard; Profil & Karier (experience/education CRUD); Projects CRUD; Certificates CRUD + penerbitan kredensial; Articles CRUD; Media Library; Users & RBAC; Integrations (sync GitHub); Audit Logs; Settings & Visual Customizer.

**Permission granular (Spatie):** `dashboard.view`, `profile.view`, `profile.update`, `projects.{view,create,update,delete}`, `certificates.{view,create,update,delete}`, `articles.{view,create,update,delete}`, `media.{view,upload,delete}`, `users.{view,create,update,delete}`, `audit.view`, `settings.{view,update}`.

---

## 7. Database & Persistensi

- **Driver default:** `pgsql` (PostgreSQL). `.env.example` menargetkan host lokal PostgreSQL; produksi memakai `DB_CONNECTION=pgsql` + `DB_SSLMODE=require` + `DB_URL` (lihat `render.yaml`).
- **Default Laravel dev:** `SESSION_DRIVER=database`, `CACHE_STORE=database`, `QUEUE_CONNECTION=database`.
- **Produksi (Render):** `CACHE_STORE=file`, `SESSION_DRIVER=file`, `SESSION_ENCRYPT=true`, `SESSION_SECURE_COOKIE=true`, `QUEUE_CONNECTION=sync`, `LOG_CHANNEL=stderr`, `LOG_LEVEL=warning`.
- **Storage:** disk `local` → `storage/app/private` (privat), disk `public` → disajikan lewat symlink `/storage`. Aset portofolio (sertifikat, foto, CV) tersedia publik di `public/uploads/`.

---

## 8. Keamanan (ringkas)

- **RBAC** Spatie per-rute (`permission:*` middleware) + `password-version` untuk memaksa logout saat kata sandi berubah.
- **Rate limiting** granular: `login`, `password-reset`, `two-factor`, `admin`, `write`, `upload`, `verification`, `credential-issue`, `credential-download`, `integration-sync`, `contact` (5/menit).
- **Security headers** via `SecurityHeaders` (X-Frame-Options, nosniff, Referrer-Policy, COOP/CORP, Permissions-Policy, HSTS saat HTTPS, CSP ber-nonce).
- **Kredensial & kripto:** `OpaqueRouteKey` (AES-128-CBC + HMAC-SHA256), fingerprint sertifikat `SHA-256`, kata sandi di-hash cast `hashed`.
- **Rahasia** seluruhnya via `env()`; `.env` tidak pernah di-commit.
- Detail lengkap: `docs/security/security-controls.md`, `docs/security/threat-model.md`, `docs/security/access-control-matrix.md`.

---

## 9. Deployment (Render + Docker)

- Konfigurasi: `render.yaml` — `type: web`, `runtime: docker`, `region: singapore`, `plan: free`, `healthCheckPath: /up`, `autoDeployTrigger: commit`.
- Variabel penting: `APP_ENV=production`, `APP_DEBUG=false`, `APP_LOCALE=id`, `APP_TIMEZONE=Asia/Jakarta`, `GOMEMLIMIT=384MiB`, `TRUSTED_PROXIES`, `ADMIN_EMAIL`/`ADMIN_PASSWORD`, dan kredensial `MAIL_*` (SMTP), `DB_URL`.
- Nilai sensitif memakai `sync: false`; `APP_KEY` memakai `generateValue: true`.
- Pipa build: `Dockerfile` (multi-stage) → image FrankenPHP → `migrate --force` + `optimize` saat start.
- Dokumentasi terkait: `docs/architecture/deployment-architecture.md`, `docs/deployment/installation.md`, `docs/deployment/opensource-zero-cost-deployment.md`.

---

## 10. Version Control

- **Algoritma hash objek Git:** **SHA-256** (`extensions.objectformat=sha256`), sehingga setiap object ID berupa 64 karakter heksadesimal.
- **Remote:** `https://github.com/AyondiRama/portofolio-yondev.git` (branch `main`).
- **Tidak di-commit:** `.env`, `storage/logs/*`, `storage/framework/*`, berkas `*.sqlite`, isi `storage/app/private/projects/*`, `.history/` (Local History VSCode), cache formatter.

---

## 11. Dokumentasi Terkait (`docs/`)

- **Arsitektur:** `system-architecture.md`, `module-architecture.md`, `deployment-architecture.md`
- **Database:** `erd.md`, `data-dictionary.md`, `entity-inventory.md`, `relationships.md`, `normalization.md`
- **Frontend:** `3d-interactive-identity.md`
- **Requirements:** `SKPL.md`, `functional-requirements.md`, `non-functional-requirements.md`, `use-case-specification.md`
- **Keamanan:** `security-controls.md`, `threat-model.md`, `access-control-matrix.md`
- **Lainnya:** `roadmap.md`, `testing/test-plan.md`, `deployment/installation.md`
