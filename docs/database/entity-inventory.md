# INVENTARIS ENTITAS BASIS DATA (ENTITY INVENTORY)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** DB-AYONDEV-001 / INV  
**Engine Basis Data:** PostgreSQL 17  
**Konvensi Penamaan:** lowercase, snake_case, plural table names, singular model names  
**Bahasa:** Bahasa Indonesia  

---

## 1. RINGKASAN INVENTARIS ENTITAS

Sistem mengimplementasikan 38 entitas database terkohesi tinggi yang terbagi ke dalam 10 klaster domain:

| No | Nama Tabel | Entitas Logis | Domain | Tipe Tabel | Tujuan Entitas |
|:---|:---|:---|:---|:---|:---|
| 1 | `users` | User | Auth | Utama | Menyimpan identitas akun pengguna dan administrator |
| 2 | `password_reset_tokens` | PasswordResetToken | Auth | Utilitas | Menyimpan token hash untuk reset kata sandi |
| 3 | `sessions` | Session | Auth | Sesi | Menyimpan sesi pengguna aktif berbasis database driver |
| 4 | `roles` | Role | RBAC | Spatie | Menyimpan definisi peran pengguna (e.g. super-admin, editor) |
| 5 | `permissions` | Permission | RBAC | Spatie | Menyimpan izin granular aplikasi (e.g. projects.create) |
| 6 | `model_has_roles` | ModelHasRole | RBAC | Pivot | Asosiasi peran ke model pengguna (M:N) |
| 7 | `model_has_permissions` | ModelHasPermission | RBAC | Pivot | Asosiasi izin langsung ke model pengguna (M:N) |
| 8 | `role_has_permissions` | RoleHasPermission | RBAC | Pivot | Asosiasi izin ke suatu peran (M:N) |
| 9 | `user_profiles` | UserProfile | Profile | Utama (1:1) | Informasi detail bio, gelar, resume, lokasi profil pemilik |
| 10 | `social_links` | SocialLink | Profile | Relasional | Tautan media sosial eksternal terkurasi |
| 11 | `educations` | Education | Profile | Relasional | Riwayat pendidikan formal dan non-formal |
| 12 | `experiences` | Experience | Profile | Relasional | Riwayat pengalaman kerja profesional & freelance |
| 13 | `skill_categories` | SkillCategory | Profile | Klasifikasi | Pengelompokan keahlian (Frontend, Backend, DevOps, dll) |
| 14 | `skills` | Skill | Profile | Relasional | Daftar keahlian teknis individual dengan profisiensi |
| 15 | `achievements` | Achievement | Profile | Relasional | Penghargaan, kompetisi, dan prestasi profesional |
| 16 | `categories` | Category | Taxonomies | Taksonomi | Kategori hierarkis bersama untuk Proyek dan Artikel |
| 17 | `technologies` | Technology | Showcase | Master | Katalog teknologi, bahasa pemrograman, framework, alat |
| 18 | `projects` | Project | Showcase | Utama | Portofolio proyek perangkat lunak dan karya |
| 19 | `project_technologies` | ProjectTechnology | Showcase | Pivot (M:N) | Asosiasi teknologi yang digunakan pada suatu proyek |
| 20 | `project_media` | ProjectMedia | Showcase | Relasional | Galeri gambar, video, dan tangkapan layar proyek |
| 21 | `project_links` | ProjectLink | Showcase | Relasional | Tautan eksternal proyek (Demo, Repo, API Docs, App Store) |
| 22 | `certificates` | Certificate | Kredensial | Utama | Rekaman sertifikat kompetensi dan lisensi profesional |
| 23 | `certificate_verifications`| CertificateVerification | Kredensial | Audit/Log | Jejak kunjungan pemindaian/verifikasi kode sertifikat |
| 24 | `certificate_files` | CertificateFile | Kredensial | Relasional | Berkas PDF asli privat dan pratinjau watermark |
| 25 | `articles` | Article | Blog | Utama | Artikel teknis, pemikiran, dan publikasi blog |
| 26 | `tags` | Tag | Blog | Taksonomi | Tag konten artikel blog |
| 27 | `article_tags` | ArticleTag | Blog | Pivot (M:N) | Asosiasi tag ke artikel |
| 28 | `article_revisions` | ArticleRevision | Blog | Riwayat | Catatan riwayat versi draf/revisi artikel |
| 29 | `media_folders` | MediaFolder | Media | Organisasi | Struktur folder hierarkis untuk manajemen aset media |
| 30 | `media` | Media | Media | Utama | Berkas media terunggah dengan metadata MIME & hash aman |
| 31 | `seo_metadata` | SeoMetadata | SEO | Polimorfik | Metadata SEO (title, meta desc, OG, canonical) entitas |
| 32 | `redirects` | Redirect | SEO | Utilitas | Aturan rute pengalihan URL (301 Permanent / 302 Temporary) |
| 33 | `integration_accounts`| IntegrationAccount | Integrasi | Utama | Konfigurasi akun integrasi pihak ketiga (GitHub, dll) |
| 34 | `github_repositories` | GitHubRepository | Integrasi | Relasional | Data repositori GitHub hasil sinkronisasi API |
| 35 | `integration_sync_logs`| IntegrationSyncLog | Integrasi | Log | Catatan histori eksekusi sinkronisasi API |
| 36 | `site_settings` | SiteSetting | Konfigurasi | Pengaturan | Pengaturan konfigurasi dinamis platform bertipe data |
| 37 | `audit_logs` | AuditLog | Keamanan | Audit Trail | Catatan jejak audit mutasi data (CDC / Audit Trail) |
| 38 | `login_histories` | LoginHistory | Keamanan | Audit Trail | Catatan histori autentikasi, IP, user-agent pengguna |

---

## 2. DETAIL SPESIFIKASI ENTITAS INTI

Berikut adalah representasi rinci untuk entitas-entitas terpenting sistem.

### 2.1 Entitas: `users`
- **Tujuan:** Menyimpan kredensial autentikasi pengguna, status aktif akun, dan rahasia 2FA.
- **Primary Key:** `id` (BIGINT, autoincrement)
- **Atribut:**
  - `id`: BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY (PK)
  - `name`: VARCHAR(255) NOT NULL
  - `email`: VARCHAR(255) NOT NULL UNIQUE
  - `email_verified_at`: TIMESTAMPTZ NULL
  - `password`: VARCHAR(255) NOT NULL
  - `two_factor_secret`: TEXT NULL (terenkripsi)
  - `two_factor_recovery_codes`: TEXT NULL (terenkripsi)
  - `two_factor_confirmed_at`: TIMESTAMPTZ NULL
  - `is_active`: BOOLEAN NOT NULL DEFAULT TRUE
  - `remember_token`: VARCHAR(100) NULL
  - `created_at`: TIMESTAMPTZ NOT NULL
  - `updated_at`: TIMESTAMPTZ NOT NULL
- **Indeks:** `idx_users_email` (UNIQUE), `idx_users_is_active`

### 2.2 Entitas: `user_profiles`
- **Tujuan:** Informasi profil profesional personal milik pengguna utama (1:1 dengan `users`).
- **Primary Key:** `id` (BIGINT, autoincrement)
- **Foreign Key:** `user_id` -> `users.id` (ON DELETE CASCADE, UNIQUE)
- **Atribut:**
  - `id`: BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY (PK)
  - `user_id`: BIGINT NOT NULL UNIQUE (FK)
  - `headline`: VARCHAR(255) NOT NULL (e.g. "Senior Software Architect & Full-Stack Engineer")
  - `bio_short`: VARCHAR(500) NULL
  - `bio_full`: TEXT NULL
  - `avatar_path`: VARCHAR(255) NULL
  - `resume_path`: VARCHAR(255) NULL
  - `location`: VARCHAR(255) NULL
  - `contact_email`: VARCHAR(255) NULL
  - `phone`: VARCHAR(50) NULL
  - `is_available_for_hire`: BOOLEAN NOT NULL DEFAULT TRUE
  - `years_of_experience`: INT NOT NULL DEFAULT 0
  - `created_at`: TIMESTAMPTZ NOT NULL
  - `updated_at`: TIMESTAMPTZ NOT NULL

### 2.3 Entitas: `projects`
- **Tujuan:** Menyimpan data portofolio proyek perangkat lunak.
- **Primary Key:** `id` (BIGINT, autoincrement)
- **Foreign Key:** `category_id` -> `categories.id` (ON DELETE SET NULL, NULLABLE)
- **Atribut:**
  - `id`: BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY (PK)
  - `category_id`: BIGINT NULL (FK)
  - `title`: VARCHAR(255) NOT NULL
  - `slug`: VARCHAR(255) NOT NULL UNIQUE
  - `short_description`: VARCHAR(500) NOT NULL
  - `description`: TEXT NOT NULL
  - `role`: VARCHAR(255) NULL
  - `status`: VARCHAR(50) NOT NULL DEFAULT 'published' (draft, published, archived)
  - `visibility`: VARCHAR(20) NOT NULL DEFAULT 'public' (public, private, unlisted)
  - `start_date`: DATE NULL
  - `end_date`: DATE NULL
  - `is_featured`: BOOLEAN NOT NULL DEFAULT FALSE
  - `sort_order`: INT NOT NULL DEFAULT 0
  - `cover_image_path`: VARCHAR(255) NULL
  - `demo_url`: VARCHAR(500) NULL
  - `repository_url`: VARCHAR(500) NULL
  - `published_at`: TIMESTAMPTZ NULL
  - `created_at`: TIMESTAMPTZ NOT NULL
  - `updated_at`: TIMESTAMPTZ NOT NULL
- **Indeks:** `idx_projects_slug` (UNIQUE), `idx_projects_status_visibility` (`status`, `visibility`), `idx_projects_featured` (`is_featured`, `sort_order`)

### 2.4 Entitas: `project_technologies` (Pivot M:N)
- **Tujuan:** Menghubungkan proyek dengan teknologi yang digunakan.
- **Primary Key:** Composite (`project_id`, `technology_id`)
- **Foreign Keys:**
  - `project_id` -> `projects.id` (ON DELETE CASCADE)
  - `technology_id` -> `technologies.id` (ON DELETE CASCADE)
- **Atribut:**
  - `project_id`: BIGINT NOT NULL (FK)
  - `technology_id`: BIGINT NOT NULL (FK)
  - `created_at`: TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP

### 2.5 Entitas: `certificates`
- **Tujuan:** Data kredensial sertifikat kompetensi dan verifikasi keabsahan publik.
- **Primary Key:** `id` (BIGINT, autoincrement)
- **Atribut:**
  - `id`: BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY (PK)
  - `title`: VARCHAR(255) NOT NULL
  - `issuer`: VARCHAR(255) NOT NULL
  - `credential_id`: VARCHAR(255) NULL
  - `credential_url`: VARCHAR(500) NULL
  - `verification_code`: VARCHAR(64) NOT NULL UNIQUE
  - `issue_date`: DATE NOT NULL
  - `expiration_date`: DATE NULL
  - `does_not_expire`: BOOLEAN NOT NULL DEFAULT FALSE
  - `status`: VARCHAR(50) NOT NULL DEFAULT 'active' (active, expired, revoked)
  - `revoked_reason`: VARCHAR(500) NULL
  - `is_featured`: BOOLEAN NOT NULL DEFAULT FALSE
  - `sort_order`: INT NOT NULL DEFAULT 0
  - `private_file_path`: VARCHAR(255) NOT NULL
  - `public_preview_path`: VARCHAR(255) NULL
  - `qr_code_path`: VARCHAR(255) NULL
  - `created_at`: TIMESTAMPTZ NOT NULL
  - `updated_at`: TIMESTAMPTZ NOT NULL
- **Indeks:** `idx_certificates_verification_code` (UNIQUE), `idx_certificates_status`

### 2.6 Entitas: `articles`
- **Tujuan:** Artikel blog teknis dan publikasi tulisan.
- **Primary Key:** `id` (BIGINT, autoincrement)
- **Foreign Key:** `category_id` -> `categories.id` (ON DELETE SET NULL, NULLABLE), `author_id` -> `users.id` (ON DELETE RESTRICT)
- **Atribut:**
  - `id`: BIGINT NOT NULL GENERATED ALWAYS AS IDENTITY (PK)
  - `author_id`: BIGINT NOT NULL (FK)
  - `category_id`: BIGINT NULL (FK)
  - `title`: VARCHAR(255) NOT NULL
  - `slug`: VARCHAR(255) NOT NULL UNIQUE
  - `excerpt`: VARCHAR(500) NULL
  - `content`: TEXT NOT NULL
  - `featured_image_path`: VARCHAR(255) NULL
  - `status`: VARCHAR(50) NOT NULL DEFAULT 'draft' (draft, published, scheduled, archived)
  - `reading_time_minutes`: INT NOT NULL DEFAULT 1
  - `view_count`: BIGINT NOT NULL DEFAULT 0
  - `published_at`: TIMESTAMPTZ NULL
  - `created_at`: TIMESTAMPTZ NOT NULL
  - `updated_at`: TIMESTAMPTZ NOT NULL
- **Indeks:** `idx_articles_slug` (UNIQUE), `idx_articles_published_status` (`status`, `published_at`)
