# MATRIKS RELASI DAN KARDINALITAS (RELATIONSHIP & CARDINALITY MATRIX)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** DB-AYONDEV-001 / REL  
**Engine Basis Data:** PostgreSQL 17  
**Bahasa:** Bahasa Indonesia  

---

## 1. MATRIKS RELASI LENGKAP ENTITAS

Berikut adalah matriks relasi formal yang mendefinisikan kepemilikan relasi (*ownership*), kardinalitas, kunci asing, sifat relasi (wajib/opsional), dan perilaku saat data induk dihapus (*ON DELETE action*):

| No | Entitas Induk (Parent) | Entitas Anak (Child) | Kardinalitas | Kunci Asing (Foreign Key) | Wajib / Opsional | Perilaku Hapus (ON DELETE) | Keterangan Relasi |
|:---|:---|:---|:---|:---|:---|:---|:---|
| 1 | `users` | `user_profiles` | 1:1 | `user_profiles.user_id` | Wajib (1 Pengguna Utama) | CASCADE | Profil personal terhapus otomatis jika user dihapus |
| 2 | `users` | `login_histories` | 1:N | `login_histories.user_id` | Opsional (bisa guest gagal) | CASCADE | Histori login dihapus jika user dihapus |
| 3 | `users` | `audit_logs` | 1:N | `audit_logs.user_id` | Opsional (bisa sistem/anon) | SET NULL | Log audit tetap terjaga untuk bukti kepatuhan meski akun user dihapus |
| 4 | `users` | `articles` | 1:N | `articles.author_id` | Wajib | RESTRICT | Mencegah penghapusan user yang masih memiliki artikel terpublikasi |
| 5 | `roles` | `model_has_roles` | 1:N | `model_has_roles.role_id` | Wajib | CASCADE | Asosiasi peran terhapus jika peran dihapus |
| 6 | `roles` | `role_has_permissions`| 1:N | `role_has_permissions.role_id`| Wajib | CASCADE | Pemetaan izin terhapus jika peran dihapus |
| 7 | `permissions` | `role_has_permissions`| 1:N | `role_has_permissions.permission_id`| Wajib | CASCADE | Pemetaan terhapus jika izin dihapus |
| 8 | `skill_categories` | `skills` | 1:N | `skills.category_id` | Wajib | CASCADE | Seluruh skill terhapus jika kategori dihapus |
| 9 | `categories` | `projects` | 1:N | `projects.category_id` | Opsional | SET NULL | Kategori proyek di-set NULL jika kategori dihapus |
| 10 | `categories` | `articles` | 1:N | `articles.category_id` | Opsional | SET NULL | Kategori artikel di-set NULL jika kategori dihapus |
| 11 | `projects` | `project_technologies`| 1:N | `project_technologies.project_id` | Wajib | CASCADE | Pivot otomatis terhapus jika proyek dihapus |
| 12 | `technologies` | `project_technologies`| 1:N | `project_technologies.technology_id` | Wajib | CASCADE | Pivot otomatis terhapus jika teknologi dihapus |
| 13 | `projects` | `project_media` | 1:N | `project_media.project_id` | Wajib | CASCADE | Galeri media terhapus jika proyek dihapus |
| 14 | `projects` | `project_links` | 1:N | `project_links.project_id` | Wajib | CASCADE | Tautan proyek terhapus jika proyek dihapus |
| 15 | `projects` | `github_repositories` | 1:1 / 1:N | `github_repositories.project_id` | Opsional | SET NULL | Relasi repo terputus jika proyek dihapus |
| 16 | `certificates`| `certificate_verifications`| 1:N | `certificate_verifications.certificate_id`| Wajib | CASCADE | Jejak verifikasi terhapus jika sertifikat dihapus |
| 17 | `articles` | `article_tags` | 1:N | `article_tags.article_id` | Wajib | CASCADE | Pivot tag terhapus jika artikel dihapus |
| 18 | `tags` | `article_tags` | 1:N | `article_tags.tag_id` | Wajib | CASCADE | Pivot tag terhapus jika tag dihapus |
| 19 | `articles` | `article_revisions` | 1:N | `article_revisions.article_id` | Wajib | CASCADE | Riwayat revisi terhapus jika artikel dihapus |
| 20 | `media_folders`| `media_folders` | 1:N | `media_folders.parent_id` | Opsional | CASCADE | Subfolder terhapus jika folder induk dihapus |
| 21 | `media_folders`| `media` | 1:N | `media.folder_id` | Opsional | SET NULL | Berkas media dipindahkan ke akar (root) jika foldernya dihapus |

---

## 2. ATURAN INTEGRITAS DAN CASCADE

### 2.1 Hubungan Many-to-Many (M:N)
Sistem memiliki 2 relasi Many-to-Many inti di luar tabel Spatie RBAC:
1. **`projects` <-> `technologies`:** Dihubungkan via tabel pivot `project_technologies`.
   - Menggunakan Composite Primary Key (`project_id`, `technology_id`).
   - Mencegah duplikasi data teknologi pada proyek yang sama.
   - Perilaku: `ON DELETE CASCADE` di kedua sisi foreign key.
2. **`articles` <-> `tags`:** Dihubungkan via tabel pivot `article_tags`.
   - Menggunakan Composite Primary Key (`article_id`, `tag_id`).
   - Mencegah duplikasi tag pada artikel yang sama.
   - Perilaku: `ON DELETE CASCADE` di kedua sisi foreign key.

### 2.2 Hubungan One-to-One (1:1)
1. **`users` <-> `user_profiles`:**
   - Kunci asing `user_profiles.user_id` memiliki *UNIQUE Constraint*.
   - Kepemilikan berada pada `users`.
   - Perilaku: `ON DELETE CASCADE`.

### 2.3 Perlindungan Integritas Kepatuhan (Compliance & Audit)
1. **Audit Logs (`audit_logs`):**
   - Menggunakan `ON DELETE SET NULL` pada kolom `user_id`.
   - Apabila seorang pengguna dihapus dari sistem, catatan mutasi data yang pernah dilakukannya tetap tersimpan sebagai bukti jejak audit keamanan (*non-repudiation*).
2. **Penghapusan Penulis Artikel (`articles.author_id`):**
   - Menggunakan `ON DELETE RESTRICT`.
   - Sistem melarang penghapusan akun pengguna yang masih memiliki kepemilikan atas artikel yang dipublikasikan sampai artikel tersebut dihapus atau dipindahkan kepemilikannya terlebih dahulu.
