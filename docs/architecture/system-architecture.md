# ARSITEKTUR SISTEM (SYSTEM ARCHITECTURE)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** ARCH-AYONDEV-001 / SYS  
**Bahasa:** Bahasa Indonesia  

---

## 1. PENDEKATAN ARSITEKTUR: MODULAR MONOLITH

Sistem **Ayondev Portofolio** dirancang menggunakan paradigma **Modular Monolith**. 

### 1.1 Mengapa Modular Monolith?
1. **Kohesi Tinggi & Batasan Domain Jelas:** Setiap domain bisnis (Profil, Proyek, Sertifikat, Artikel, Media, RBAC) memiliki batasan (*bounded context*) yang terisolasi secara logis, namun tetap berbagi proses runtime dan basis data relasional tunggal.
2. **Efisiensi Sumber Daya & Biaya:** Menghilangkan overhead jaringan, latensi HTTP/gRPC antar-layanan, kerumitan orkestrasi Kubernetes, serta biaya infrastruktur multi-server yang tidak dibutuhkan oleh portofolio personal dan CMS.
3. **Integritas Transaksional (ACID):** Operasi multi-entitas (misalnya: pembuatan proyek dengan tag teknologi dan aset media) dapat dieksekusi secara atomis menggunakan transaksi PostgreSQL standar tanpa kebutuhan *distributed transaction* (Saga/2PC).
4. **Kecepatan Pengembangan & Refactoring:** Kode terpusat dalam repositori monolitik terstruktur memudahkan pengetikan statis ujung-ke-ujung (end-to-end type safety) antara backend dan frontend.

---

## 2. DIAGRAM KONTEKS SISTEM (C4 LEVEL 1 - CONTEXT)

```mermaid
flowchart TD
    subgraph Users ["Pengguna Sistem"]
        Guest["Pengunjung Publik / Recruiter"]
        Admin["Administrator / Content Editor"]
    end

    subgraph System ["Ayondev Portofolio (Modular Monolith)"]
        PublicApp["Public Portfolio & Showcase Web"]
        AdminCMS["Admin Management Dashboard"]
        CoreAPI["Application Core Engine (Laravel 12 / PHP 8.5)"]
    end

    subgraph External ["Layanan Eksternal"]
        GitHubAPI["GitHub REST API"]
        R2Storage["Cloudflare R2 / Local Storage"]
        MailProvider["SMTP / Transactional Email"]
    end

    subgraph DatabaseEngine ["Penyimpanan Data"]
        PostgresDB[("PostgreSQL 17 Relational Database")]
    end

    Guest -->|Melihat profil, proyek, verifikasi sertifikat| PublicApp
    Admin -->|Mengelola konten, peran, izin, pengaturan| AdminCMS

    PublicApp --> CoreAPI
    AdminCMS --> CoreAPI

    CoreAPI -->|Kueri & Transaksi Relasional| PostgresDB
    CoreAPI -->|Sinkronisasi data repositori| GitHubAPI
    CoreAPI -->|Simpan & ambil aset media / sertifikat| R2Storage
    CoreAPI -->|Kirim notifikasi / reset password| MailProvider
```

---

## 3. ARSITEKTUR LAPISAN APLIKASI (LAYERED ARCHITECTURE)

Sistem menerapkan prinsip pemisahan tanggung jawab (*Separation of Concerns*) dengan 5 lapisan utama:

```text
+-------------------------------------------------------------------------------+
|                       PRESENTATION LAYER (Frontend)                           |
|  React 19 + TypeScript + Inertia.js + Tailwind CSS + shadcn/ui + Lucide Icons |
+-------------------------------------------------------------------------------+
                                      | (Inertia HTTP Protocol / JSON Props)
+-------------------------------------------------------------------------------+
|                       ORCHESTRATION LAYER (Backend HTTP)                      |
|      Routes -> Middleware (Auth/RBAC) -> Form Requests -> Controllers         |
+-------------------------------------------------------------------------------+
                                      |
+-------------------------------------------------------------------------------+
|                       APPLICATION / DOMAIN SERVICE LAYER                      |
|        Action Classes / Services / Domain Policies / Event Listeners          |
+-------------------------------------------------------------------------------+
                                      |
+-------------------------------------------------------------------------------+
|                       DATA PERSISTENCE & ORM LAYER                            |
|       Eloquent Models -> Query Scopes -> Migrations -> Seeders & Factories    |
+-------------------------------------------------------------------------------+
                                      | (PDO PostgreSQL Connection)
+-------------------------------------------------------------------------------+
|                       INFRASTRUCTURE / DATABASE LAYER                         |
|      PostgreSQL 17 Database Engine (Tables, Indexes, Constraints, Triggers)   |
+-------------------------------------------------------------------------------+
```

### 3.1 Alur Tanggung Jawab Antar-Lapisan:
1. **Frontend (Presentation):** Menerima props terstruktur dari Inertia.js, merender UI responsif, menangani interaksi pengguna, dan memicu form submit dengan validasi sisi klien tanpa mengabaikan validasi backend.
2. **HTTP Orchestration:** Mengatur rute, memverifikasi token CSRF, menjalankan middleware otentikasi/otorisasi, memvalidasi input via **Form Request**, dan mendelegasikan tugas ke Controller. Controller bertindak sebagai orkestrator tipis (*thin controller*).
3. **Domain Service / Action:** Menangani aturan bisnis kompleks (misalnya: pembuatan watermark pada sertifikat, perhitungan hash verifikasi, transaksi sinkronisasi GitHub).
4. **Data Persistence:** Mengelola pemetaan objek relasional via Eloquent Model, menerapkan *soft deletes* jika diperlukan, mendefinisikan relasi, dan memastikan *eager loading* untuk efisiensi kueri.
5. **Database Engine:** Menegakkan integritas referensial melalui *Foreign Key Constraints*, *Unique Constraints*, dan indeks kueri PostgreSQL.
