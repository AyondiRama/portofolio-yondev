# KAMUS DATA (DATA DICTIONARY)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** DB-AYONDEV-001 / DIC  
**Engine Basis Data:** PostgreSQL 17  
**Bahasa:** Bahasa Indonesia  

---

## 1. TABEL: `users`
Menyimpan data identitas kredensial pengguna dan administrator sistem.

| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key unik pengguna |
| `name` | VARCHAR(255) | NO | - | Nama lengkap pengguna |
| `email` | VARCHAR(255) | NO | - | Alamat surel unik untuk autentikasi (UNIQUE) |
| `email_verified_at` | TIMESTAMPTZ | YES | NULL | Waktu verifikasi email jika diaktifkan |
| `password` | VARCHAR(255) | NO | - | Hash kata sandi terenkripsi (Argon2id/Bcrypt) |
| `two_factor_secret` | TEXT | YES | NULL | Kunci rahasia 2FA TOTP (terenkripsi) |
| `two_factor_recovery_codes`| TEXT | YES | NULL | Kumpulan kode darurat pemulihan 2FA |
| `two_factor_confirmed_at` | TIMESTAMPTZ | YES | NULL | Waktu konfirmasi aktivasi 2FA |
| `is_active` | BOOLEAN | NO | TRUE | Status akun (aktif / dinonaktifkan) |
| `remember_token` | VARCHAR(100) | YES | NULL | Token persistensi login ("Ingat Saya") |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu pendaftaran akun |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu pembaruan akun terakhir |

---

## 2. TABEL: `user_profiles`
Informasi biodata profesional personal milik akun pengelola utama.

| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `user_id` | BIGINT | NO | - | Relasi 1:1 ke `users.id` (UNIQUE, ON DELETE CASCADE) |
| `headline` | VARCHAR(255) | NO | - | Gelar atau ringkasan posisi profesional |
| `bio_short` | VARCHAR(500) | YES | NULL | Ringkasan singkat profil (hero section) |
| `bio_full` | TEXT | YES | NULL | Narasi biografi lengkap (about section) |
| `avatar_path` | VARCHAR(255) | YES | NULL | Jalur berkas foto profil |
| `resume_path` | VARCHAR(255) | YES | NULL | Jalur berkas PDF curriculum vitae publik |
| `location` | VARCHAR(255) | YES | NULL | Domisili / kota tempat tinggal |
| `contact_email` | VARCHAR(255) | YES | NULL | Surel publik yang ditampilkan untuk penawaran kerja |
| `phone` | VARCHAR(50) | YES | NULL | Nomor kontak publik |
| `is_available_for_hire`| BOOLEAN | NO | TRUE | Status ketersediaan untuk proyek baru / perekrutan |
| `years_of_experience` | INT | NO | 0 | Total durasi tahun pengalaman profesional |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu pembuatan profil |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu pembaruan profil |

---

## 3. TABEL: `educations`
Catatan riwayat pendidikan formal dan institusi akademik.

| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `institution` | VARCHAR(255) | NO | - | Nama universitas, sekolah, atau institusi |
| `degree` | VARCHAR(255) | NO | - | Gelar (e.g. Sarjana Komputer / S.Kom) |
| `field_of_study` | VARCHAR(255) | NO | - | Program studi atau konsentrasi keilmuan |
| `grade` | VARCHAR(50) | YES | NULL | IPK atau predikat kelulusan (e.g. 3.85 / 4.00) |
| `start_date` | DATE | NO | - | Tanggal / bulan mulai studi |
| `end_date` | DATE | YES | NULL | Tanggal / bulan lulus (NULL jika masih menempuh) |
| `is_current` | BOOLEAN | NO | FALSE | Menandakan studi yang sedang berjalan |
| `description` | TEXT | YES | NULL | Uraian kegiatan, skripsi, atau aktivitas akademik |
| `sort_order` | INT | NO | 0 | Urutan tampilan kustom |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

---

## 4. TABEL: `experiences`
Riwayat pengalaman kerja profesional, karier korporat, dan kontrak *freelance*.

| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `company_name` | VARCHAR(255) | NO | - | Nama perusahaan atau organisasi pemberi kerja |
| `position` | VARCHAR(255) | NO | - | Jabatan (e.g. Lead Software Engineer) |
| `employment_type` | VARCHAR(50) | NO | 'full_time'| Tipe: full_time, part_time, contract, freelance, internship |
| `location` | VARCHAR(255) | YES | NULL | Lokasi kota atau negara kantor |
| `is_remote` | BOOLEAN | NO | FALSE | Indikator pekerjaan jarak jauh (remote) |
| `start_date` | DATE | NO | - | Tanggal mulai bekerja |
| `end_date` | DATE | YES | NULL | Tanggal berakhir kerja (NULL jika pekerjaan saat ini) |
| `is_current` | BOOLEAN | NO | FALSE | Status pekerjaan yang sedang aktif dijalankan |
| `description` | TEXT | YES | NULL | Uraian tanggung jawab kerja dan pencapaian |
| `sort_order` | INT | NO | 0 | Urutan tampilan |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

---

## 5. TABEL: `skill_categories` & `skills`
Katalog dan klasifikasi keahlian teknis serta tingkat kemahiran.

### Tabel: `skill_categories`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `name` | VARCHAR(100) | NO | - | Nama kategori (e.g. "Backend Development") |
| `slug` | VARCHAR(100) | NO | - | Identifier URL unik (UNIQUE) |
| `sort_order` | INT | NO | 0 | Urutan urutan kategori |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

### Tabel: `skills`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `category_id` | BIGINT | NO | - | Relasi N:1 ke `skill_categories.id` (ON DELETE CASCADE) |
| `name` | VARCHAR(100) | NO | - | Nama keahlian (e.g. "PostgreSQL", "React", "Docker") |
| `proficiency_percent`| INT | NO | 80 | Tingkat keahlian dalam persen (1-100) |
| `icon_name` | VARCHAR(100) | YES | NULL | Kode nama ikon (Lucide icon atau URL SVG) |
| `is_featured` | BOOLEAN | NO | FALSE | Ditampilkan di halaman depan utama |
| `sort_order` | INT | NO | 0 | Urutan tampilan keahlian |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

---

## 6. TABEL: `categories`
Taksonomi kategori bersama untuk entitas Proyek dan Artikel.

| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `name` | VARCHAR(100) | NO | - | Nama kategori |
| `slug` | VARCHAR(100) | NO | - | URL slug unik (UNIQUE) |
| `type` | VARCHAR(50) | NO | 'project' | Klasifikasi tipe: 'project', 'article', 'general' |
| `description` | VARCHAR(500) | YES | NULL | Penjelasan singkat kategori |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

---

## 7. TABEL: `technologies` & `project_technologies`
Katalog pustaka teknologi dan tabel pivot asosiasi proyek.

### Tabel: `technologies`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `name` | VARCHAR(100) | NO | - | Nama teknologi (e.g. "Laravel", "TypeScript") |
| `slug` | VARCHAR(100) | NO | - | Slug unik (UNIQUE) |
| `icon_path` | VARCHAR(255) | YES | NULL | Gambar ikon atau logo teknologi |
| `website_url` | VARCHAR(500) | YES | NULL | Tautan dokumentasi resmi teknologi |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

### Tabel: `project_technologies` (Pivot M:N)
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `project_id` | BIGINT | NO | - | FK ke `projects.id` (ON DELETE CASCADE) |
| `technology_id` | BIGINT | NO | - | FK ke `technologies.id` (ON DELETE CASCADE) |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu asosiasi dibuat |
| *Constraint* | PRIMARY KEY | - | - | Composite Primary Key (`project_id`, `technology_id`) |

---

## 8. TABEL: `projects` & `project_media` & `project_links`
Portofolio karya proyek perangkat lunak dan relasi pendukungnya.

### Tabel: `projects`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `category_id` | BIGINT | YES | NULL | FK ke `categories.id` (ON DELETE SET NULL) |
| `title` | VARCHAR(255) | NO | - | Judul proyek |
| `slug` | VARCHAR(255) | NO | - | URL slug unik (UNIQUE) |
| `short_description`| VARCHAR(500) | NO | - | Ringkasan proyek untuk kartu pratinjau |
| `description` | TEXT | NO | - | Dokumentasi naratif lengkap proyek |
| `role` | VARCHAR(255) | YES | NULL | Peran kontribusi (e.g. Lead Architect, Fullstack) |
| `status` | VARCHAR(50) | NO | 'published'| Status: 'draft', 'published', 'archived' |
| `visibility` | VARCHAR(20) | NO | 'public' | Visibilitas: 'public', 'private', 'unlisted' |
| `start_date` | DATE | YES | NULL | Tanggal awal pengerjaan |
| `end_date` | DATE | YES | NULL | Tanggal selesai pengerjaan |
| `is_featured` | BOOLEAN | NO | FALSE | Status unggulan di halaman utama |
| `sort_order` | INT | NO | 0 | Urutan prioritas penayangan |
| `cover_image_path` | VARCHAR(255) | YES | NULL | Jalur gambar sampul utama |
| `demo_url` | VARCHAR(500) | YES | NULL | Tautan aplikasi live / demonstrasi |
| `repository_url` | VARCHAR(500) | YES | NULL | Tautan repositori GitHub proyek |
| `published_at` | TIMESTAMPTZ | YES | NULL | Waktu publikasi resmi |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

### Tabel: `project_media`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `project_id` | BIGINT | NO | - | FK ke `projects.id` (ON DELETE CASCADE) |
| `media_path` | VARCHAR(255) | NO | - | Jalur berkas media gambar/tangkapan layar |
| `caption` | VARCHAR(255) | YES | NULL | Keterangan gambar |
| `alt_text` | VARCHAR(255) | YES | NULL | Teks alternatif untuk pembaca layar |
| `sort_order` | INT | NO | 0 | Urutan tampilan galeri |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

---

## 9. TABEL: `certificates` & `certificate_verifications`
Kredensial sertifikat kompetensi dan mesin verifikasi publik.

### Tabel: `certificates`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `title` | VARCHAR(255) | NO | - | Judul sertifikasi kompetensi |
| `issuer` | VARCHAR(255) | NO | - | Nama lembaga penerbit (e.g. AWS, Google Cloud, BNSP) |
| `credential_id` | VARCHAR(255) | YES | NULL | Nomor identifikasi kredensial resmi |
| `credential_url` | VARCHAR(500) | YES | NULL | Tautan verifikasi pada pihak penerbit |
| `verification_code`| VARCHAR(64) | NO | - | Token kode verifikasi internal unik (UNIQUE) |
| `issue_date` | DATE | NO | - | Tanggal terbit sertifikat |
| `expiration_date` | DATE | YES | NULL | Tanggal berakhir masa berlaku |
| `does_not_expire` | BOOLEAN | NO | FALSE | Menandakan sertifikat berlaku selamanya |
| `status` | VARCHAR(50) | NO | 'active' | Status: 'active', 'expired', 'revoked' |
| `revoked_reason` | VARCHAR(500) | YES | NULL | Alasan pencabutan jika status 'revoked' |
| `is_featured` | BOOLEAN | NO | FALSE | Tampil di beranda utama |
| `sort_order` | INT | NO | 0 | Urutan tampilan |
| `private_file_path`| VARCHAR(255) | NO | - | Jalur berkas sertifikat asli pada private disk |
| `public_preview_path`| VARCHAR(255)| YES | NULL | Jalur berkas pratinjau dengan watermark proteksi |
| `qr_code_path` | VARCHAR(255) | YES | NULL | Jalur gambar QR Code verifikasi |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

### Tabel: `certificate_verifications`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `certificate_id` | BIGINT | NO | - | FK ke `certificates.id` (ON DELETE CASCADE) |
| `ip_address` | VARCHAR(45) | YES | NULL | Alamat IP pemverifikasi |
| `user_agent` | VARCHAR(500) | YES | NULL | Informasi peramban pemverifikasi |
| `verified_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu verifikasi dilakukan |

---

## 10. TABEL: `articles`, `tags`, & `article_tags`
Publikasi artikel blog teknis dan taksonomi tag.

### Tabel: `articles`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `author_id` | BIGINT | NO | - | FK ke `users.id` (ON DELETE RESTRICT) |
| `category_id` | BIGINT | YES | NULL | FK ke `categories.id` (ON DELETE SET NULL) |
| `title` | VARCHAR(255) | NO | - | Judul tulisan artikel |
| `slug` | VARCHAR(255) | NO | - | URL slug unik artikel (UNIQUE) |
| `excerpt` | VARCHAR(500) | YES | NULL | Cuplikan isi tulisan |
| `content` | TEXT | NO | - | Konten tulisan lengkap format Markdown/HTML |
| `featured_image_path`| VARCHAR(255)| YES | NULL | Gambar sampul tulisan |
| `status` | VARCHAR(50) | NO | 'draft' | Status: 'draft', 'published', 'scheduled', 'archived' |
| `reading_time_minutes`| INT | NO | 1 | Perkiraan durasi membaca dalam menit |
| `view_count` | BIGINT | NO | 0 | Jumlah tayangan artikel |
| `published_at` | TIMESTAMPTZ | YES | NULL | Jadwal / waktu terbit resmi |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

### Tabel: `tags` & `article_tags` (Pivot M:N)
- `tags`: `id` (PK), `name` VARCHAR(100), `slug` VARCHAR(100) UNIQUE, `created_at`, `updated_at`.
- `article_tags`: Composite PK (`article_id`, `tag_id`), FK ke `articles.id` dan `tags.id` (ON DELETE CASCADE).

---

## 11. TABEL: `media_folders` & `media`
Manajemen pustaka aset berkas terorganisir.

### Tabel: `media_folders`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `parent_id` | BIGINT | YES | NULL | Relasi hierarkis ke `media_folders.id` (ON DELETE CASCADE)|
| `name` | VARCHAR(100) | NO | - | Nama folder media |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

### Tabel: `media`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `folder_id` | BIGINT | YES | NULL | FK ke `media_folders.id` (ON DELETE SET NULL) |
| `original_name`| VARCHAR(255) | NO | - | Nama asli berkas saat diunggah |
| `storage_name` | VARCHAR(255) | NO | - | Nama acak tersimpan pada disk fisik (UNIQUE) |
| `disk` | VARCHAR(50) | NO | 'public' | Driver disk: 'public', 'private', 'r2' |
| `mime_type` | VARCHAR(100) | NO | - | Tipe MIME berkas (e.g. image/webp, application/pdf)|
| `size_bytes` | BIGINT | NO | - | Ukuran berkas dalam satuan bytes |
| `width` | INT | YES | NULL | Dimensi lebar gambar (jika tipe gambar) |
| `height` | INT | YES | NULL | Dimensi tinggi gambar (jika tipe gambar) |
| `alt_text` | VARCHAR(255) | YES | NULL | Teks deskriptif alternatif |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

---

## 12. TABEL: `seo_metadata` & `redirects`
Optimasi visibilitas mesin pencari dan penanganan tautan usang.

### Tabel: `seo_metadata` (Polymorphic)
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `seoable_type` | VARCHAR(255) | NO | - | Model induk (App\Models\Project, Article, Page) |
| `seoable_id` | BIGINT | NO | - | ID rekaman model induk |
| `meta_title` | VARCHAR(255) | YES | NULL | Judul tag `<title>` mesin pencari |
| `meta_description`| VARCHAR(500)| YES | NULL | Deskripsi meta cuplikan mesin pencari |
| `meta_keywords` | VARCHAR(255) | YES | NULL | Kata kunci relevan |
| `canonical_url` | VARCHAR(500) | YES | NULL | Tautan kanonikal referensi |
| `og_image_path` | VARCHAR(255) | YES | NULL | Gambar Open Graph untuk media sosial |
| `noindex` | BOOLEAN | NO | FALSE | Cegah robot mesin pencari mengindeks halaman |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |
| *Constraint* | UNIQUE (`seoable_type`, `seoable_id`) | - | - | Memastikan 1 entitas hanya punya 1 metadata SEO |

### Tabel: `redirects`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `source_path` | VARCHAR(500) | NO | - | Jalur asal URL yang dialihkan (UNIQUE) |
| `target_path` | VARCHAR(500) | NO | - | Jalur tujuan pengalihan |
| `status_code` | INT | NO | 301 | Kode status HTTP: 301 (Permanen) / 302 (Sementara) |
| `is_active` | BOOLEAN | NO | TRUE | Status keaktifan aturan pengalihan |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

---

## 13. TABEL: `github_repositories` & `integration_sync_logs`
Sinkronisasi metadata repositori GitHub publik dan log pemantauannya.

### Tabel: `github_repositories`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `github_repo_id`| BIGINT | NO | - | ID unik repositori pada GitHub API (UNIQUE) |
| `project_id` | BIGINT | YES | NULL | FK ke `projects.id` jika dihubungkan (ON DELETE SET NULL) |
| `name` | VARCHAR(255) | NO | - | Nama repositori (e.g. "ayondev-cms") |
| `full_name` | VARCHAR(255) | NO | - | Nama lengkap pemilik/repo (e.g. "ayondev/cms") |
| `html_url` | VARCHAR(500) | NO | - | Tautan publik repositori di web GitHub |
| `description` | TEXT | YES | NULL | Deskripsi repositori |
| `language` | VARCHAR(100) | YES | NULL | Bahasa pemrograman dominan |
| `stars_count` | INT | NO | 0 | Jumlah bintang repositori |
| `forks_count` | INT | NO | 0 | Jumlah fork repositori |
| `is_private` | BOOLEAN | NO | FALSE | Menandai apakah repositori berstatus privat |
| `synced_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu pembaruan sinkronisasi terakhir |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

### Tabel: `integration_sync_logs`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `service_name` | VARCHAR(50) | NO | 'github' | Layanan eksternal: 'github', 'linkedin', dll |
| `status` | VARCHAR(50) | NO | 'success'| Status eksekusi: 'success', 'failed', 'rate_limited' |
| `items_synced` | INT | NO | 0 | Jumlah item data yang berhasil diperbarui |
| `error_message` | TEXT | YES | NULL | Pesan kesalahan jika terjadi kegagalan |
| `executed_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu eksekusi sinkronisasi |

---

## 14. TABEL: `site_settings`
Penyimpanan parameter sistem terpadu bertipe data (*typed settings*).

| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `key` | VARCHAR(100) | NO | - | Kunci pengaturan unik (UNIQUE) (e.g. "site_name") |
| `value` | TEXT | YES | NULL | Nilai pengaturan (diserialisasi JSON jika objek/array)|
| `type` | VARCHAR(50) | NO | 'string' | Tipe data: 'string', 'boolean', 'integer', 'json' |
| `group` | VARCHAR(50) | NO | 'general'| Kelompok: 'general', 'appearance', 'seo', 'features' |
| `description` | VARCHAR(255) | YES | NULL | Penjelasan guna konfigurasi pada antarmuka admin |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp dibuat |
| `updated_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Timestamp diperbarui |

---

## 15. TABEL: `audit_logs` & `login_histories`
Jejak audit keamanan mutasi data dan riwayat otentikasi.

### Tabel: `audit_logs`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `user_id` | BIGINT | YES | NULL | FK ke `users.id` yang melakukan aksi (ON DELETE SET NULL) |
| `event` | VARCHAR(50) | NO | - | Tipe aksi: 'created', 'updated', 'deleted', 'published'|
| `auditable_type`| VARCHAR(255) | NO | - | Nama kelas model yang dimutasi |
| `auditable_id` | BIGINT | NO | - | ID rekaman model yang dimutasi |
| `old_values` | JSONB | YES | NULL | Nilai atribut sebelum diubah (format JSONB) |
| `new_values` | JSONB | YES | NULL | Nilai atribut setelah diubah (format JSONB) |
| `ip_address` | VARCHAR(45) | YES | NULL | Alamat IP pelaku aksi |
| `user_agent` | VARCHAR(500) | YES | NULL | Peramban / agen pengguna pelaku aksi |
| `created_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu pencatatan audit log |

### Tabel: `login_histories`
| Kolom | Tipe Data | Nullable | Default | Keterangan & Batasan |
|:---|:---|:---|:---|:---|
| `id` | BIGINT | NO | GENERATED AS IDENTITY | Primary Key |
| `user_id` | BIGINT | YES | NULL | FK ke `users.id` (ON DELETE CASCADE) |
| `email` | VARCHAR(255) | NO | - | Email yang dicoba saat masuk |
| `ip_address` | VARCHAR(45) | YES | NULL | Alamat IP perangkat |
| `user_agent` | VARCHAR(500) | YES | NULL | User agent peramban |
| `status` | VARCHAR(50) | NO | 'successful' | Status: 'successful', 'failed', 'blocked_throttle' |
| `attempted_at` | TIMESTAMPTZ | NO | CURRENT_TIMESTAMP | Waktu percobaan login |
