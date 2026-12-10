# DIAGRAM HUBUNGAN ENTITAS (ENTITY RELATIONSHIP DIAGRAM)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** DB-AYONDEV-001 / ERD  
**Notasi:** Mermaid ER Diagram  
**Kardinalitas:** `||` (Tepat Satu), `o|` (Nol atau Satu), `|{` (Satu atau Banyak), `o{` (Nol atau Banyak)  
**Bahasa:** Bahasa Indonesia  

---

## 1. DIAGRAM ERD LENGKAP SISTEM

```mermaid
erDiagram
    USERS ||--|| USER_PROFILES : "memiliki profil"
    USERS ||--o{ AUDIT_LOGS : "menghasilkan"
    USERS ||--o{ LOGIN_HISTORIES : "mencatat"
    USERS ||--o{ ARTICLES : "menulis"
    USERS ||--o{ MODEL_HAS_ROLES : "diberikan"
    ROLES ||--o{ MODEL_HAS_ROLES : "dimiliki"
    ROLES ||--o{ ROLE_HAS_PERMISSIONS : "memuat"
    PERMISSIONS ||--o{ ROLE_HAS_PERMISSIONS : "diasosiasikan"

    SKILL_CATEGORIES ||--o{ SKILLS : "mengelompokkan"

    CATEGORIES ||--o{ PROJECTS : "mengkategorikan"
    CATEGORIES ||--o{ ARTICLES : "mengkategorikan"

    PROJECTS ||--o{ PROJECT_MEDIA : "memiliki aset"
    PROJECTS ||--o{ PROJECT_LINKS : "memiliki tautan"
    PROJECTS ||--o{ PROJECT_TECHNOLOGIES : "menggunakan"
    TECHNOLOGIES ||--o{ PROJECT_TECHNOLOGIES : "diterapkan pada"

    PROJECTS ||--o| GITHUB_REPOSITORIES : "menautkan"

    CERTIFICATES ||--o{ CERTIFICATE_VERIFICATIONS : "diverifikasi"
    CERTIFICATES ||--o{ CERTIFICATE_FILES : "menyimpan versi"

    ARTICLES ||--o{ ARTICLE_TAGS : "diberi tag"
    TAGS ||--o{ ARTICLE_TAGS : "diasosiasikan"
    ARTICLES ||--o{ ARTICLE_REVISIONS : "memiliki revisi"

    MEDIA_FOLDERS ||--o{ MEDIA_FOLDERS : "subfolder"
    MEDIA_FOLDERS ||--o{ MEDIA : "mengorganisir"

    USERS {
        bigint id PK
        varchar name
        varchar email UK
        varchar password
        boolean is_active
        timestamptz created_at
    }

    USER_PROFILES {
        bigint id PK
        bigint user_id FK,UK
        varchar headline
        varchar location
        varchar contact_email
        boolean is_available_for_hire
    }

    CATEGORIES {
        bigint id PK
        varchar name
        varchar slug UK
        varchar type
    }

    PROJECTS {
        bigint id PK
        bigint category_id FK
        varchar title
        varchar slug UK
        varchar status
        varchar visibility
        boolean is_featured
        timestamptz published_at
    }

    TECHNOLOGIES {
        bigint id PK
        varchar name
        varchar slug UK
        varchar icon_path
    }

    PROJECT_TECHNOLOGIES {
        bigint project_id PK,FK
        bigint technology_id PK,FK
    }

    PROJECT_MEDIA {
        bigint id PK
        bigint project_id FK
        varchar media_path
        int sort_order
    }

    CERTIFICATES {
        bigint id PK
        varchar title
        varchar issuer
        varchar verification_code UK
        date issue_date
        varchar status
        varchar private_file_path
    }

    CERTIFICATE_VERIFICATIONS {
        bigint id PK
        bigint certificate_id FK
        varchar ip_address
        timestamptz verified_at
    }

    ARTICLES {
        bigint id PK
        bigint author_id FK
        bigint category_id FK
        varchar title
        varchar slug UK
        varchar status
        timestamptz published_at
    }

    TAGS {
        bigint id PK
        varchar name
        varchar slug UK
    }

    ARTICLE_TAGS {
        bigint article_id PK,FK
        bigint tag_id PK,FK
    }

    GITHUB_REPOSITORIES {
        bigint id PK
        bigint github_repo_id UK
        bigint project_id FK
        varchar name
        varchar full_name
        int stars_count
    }

    AUDIT_LOGS {
        bigint id PK
        bigint user_id FK
        varchar event
        varchar auditable_type
        bigint auditable_id
        jsonb old_values
        jsonb new_values
        timestamptz created_at
    }

    SITE_SETTINGS {
        bigint id PK
        varchar key UK
        text value
        varchar type
        varchar group
    }
```

---

## 2. KETERANGAN HUBUNGAN DALAM ERD

1. **Pengguna & Akses Kontrol:**
   - Satu `USERS` memiliki tepat satu `USER_PROFILES` (1:1).
   - Relasi antara `USERS`, `ROLES`, dan `PERMISSIONS` dikelola melalui tabel pivot Spatie (`model_has_roles`, `role_has_permissions`, `model_has_permissions`).
2. **Portofolio Proyek & Showcase:**
   - Satu `CATEGORIES` dapat mengelompokkan banyak `PROJECTS` (1:N) dan banyak `ARTICLES` (1:N).
   - `PROJECTS` dengan `TECHNOLOGIES` terhubung secara M:N melalui tabel pivot `PROJECT_TECHNOLOGIES`.
   - `PROJECTS` memiliki banyak aset galeri gambar pada `PROJECT_MEDIA` (1:N).
   - Satu `PROJECTS` dapat ditautkan dengan satu repositori GitHub pada `GITHUB_REPOSITORIES` (1:1 opsional / 1:N).
3. **Sertifikat & Verifikasi:**
   - Satu `CERTIFICATES` dapat memiliki banyak jejak riwayat verifikasi pemindaian pada `CERTIFICATE_VERIFICATIONS` (1:N).
4. **Blog & Konten:**
   - Satu `ARTICLES` ditulis oleh satu `USERS` (N:1).
   - `ARTICLES` dengan `TAGS` terhubung secara M:N melalui tabel pivot `ARTICLE_TAGS`.
5. **Jejak Audit & Keamanan:**
   - Setiap aksi administratif tercatat pada `AUDIT_LOGS` dengan relasi opsional ke `USERS` (1:N, `ON DELETE SET NULL`).
