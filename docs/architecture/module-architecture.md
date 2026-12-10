# ARSITEKTUR MODUL (MODULE ARCHITECTURE)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** ARCH-AYONDEV-001 / MOD  
**Bahasa:** Bahasa Indonesia  

---

## 1. STRUKTUR DIREKTORI MODULAR MONOLITH

Untuk menjaga kerapian proyek tanpa memecah dependensi Composer secara berlebihan, sistem mengorganisir modul bisnis ke dalam struktur direktori domain yang bersih:

```text
app/
├── Http/
│   ├── Controllers/
│   │   ├── Auth/                 # Login, Password Reset, 2FA
│   │   ├── Admin/                # Dashboard, User, Role, Settings Controllers
│   │   └── Public/               # Portfolio, Project, Blog, Certificate Controllers
│   ├── Middleware/               # EnsureHasPermission, TrackAudit, SecurityHeaders
│   └── Requests/                 # Form Requests dengan aturan validasi ketat
├── Models/                       # Eloquent Models dengan relasi eksplisit
├── Policies/                     # Laravel Policies untuk otorisasi objek (IDOR defense)
├── Services/                     # Business Logic Services
│   ├── AuditService.php          # Audit Trail Logging
│   ├── CertificateService.php    # Watermark, QR Code, Verification Engine
│   ├── GitHubSyncService.php     # GitHub REST API Sync Engine
│   ├── MediaStorageService.php   # Safe upload, hashing, MIME validation
│   └── SeoMetaService.php        # Dynamic meta, JSON-LD, Sitemap generator
resources/js/
├── components/                   # Komponen UI atomis (shadcn/ui, buttons, tables)
├── layouts/                      # AppLayout (Admin), PublicLayout, AuthLayout
├── pages/
│   ├── Admin/                    # Halaman dashboard administrasi per modul
│   │   ├── Dashboard.tsx
│   │   ├── Profile/
│   │   ├── Projects/
│   │   ├── Certificates/
│   │   ├── Articles/
│   │   ├── Media/
│   │   ├── AccessControl/        # Users, Roles, Permissions
│   │   └── Settings/
│   ├── Public/                   # Halaman publik pengunjung
│   │   ├── Home.tsx
│   │   ├── About.tsx
│   │   ├── Projects/
│   │   ├── Certificates/
│   │   ├── Blog/
│   │   └── Verify.tsx            # Verifikasi sertifikat publik
│   └── Auth/                     # Login, ForgotPassword, TwoFactorChallenge
├── types/                        # TypeScript Interface definitions (Model, DTO, Props)
└── lib/                          # Utility functions (date formatter, cn helper)
```

---

## 2. MODUL BISNIS INTI & BATASAN DOMAIN

| Kode Modul | Nama Domain | Komponen Backend (Model & Controller) | Komponen Frontend (Pages & Views) | Tanggung Jawab Inti |
|:---|:---|:---|:---|:---|
| **MOD-01** | Authentication | `User`, `AuthController`, `TwoFactorController` | `Auth/Login.tsx`, `Auth/TwoFactor.tsx` | Autentikasi sesi, reset sandi, rate-limiting, 2FA TOTP |
| **MOD-02** | Access Control (RBAC) | `Role`, `Permission`, `RoleController`, `UserController` | `Admin/AccessControl/*` | Pengelolaan peran dinamis, izin modular, penugasan pengguna |
| **MOD-03** | Profile & Career | `UserProfile`, `Education`, `Experience`, `Skill`, `SocialLink` | `Public/About.tsx`, `Admin/Profile/*` | Manajemen bio, riwayat studi, karier, dan matriks keahlian |
| **MOD-04** | Project Showcase | `Project`, `ProjectMedia`, `Technology`, `ProjectController` | `Public/Projects/*`, `Admin/Projects/*` | Portofolio proyek, galeri visual, penautan teknologi & repo |
| **MOD-05** | Certificate & Verify | `Certificate`, `CertificateVerification`, `CertificateController` | `Public/Verify.tsx`, `Admin/Certificates/*` | Verifikasi kredensial, proteksi berkas privat, pratinjau QR |
| **MOD-06** | Articles & Blog | `Article`, `Category`, `Tag`, `ArticleController` | `Public/Blog/*`, `Admin/Articles/*` | Publikasi artikel teknis, slug unik, kategorisasi, SEO |
| **MOD-07** | Media Storage | `Media`, `MediaFolder`, `MediaController` | `Admin/Media/Library.tsx` | Pengunggahan aman, hash acak, penelusuran pustaka media |
| **MOD-08** | GitHub Integration | `GitHubRepository`, `IntegrationSyncLog`, `GitHubController` | `Admin/Settings/GitHub.tsx` | Sinkronisasi metadata repositori publik via API GitHub |
| **MOD-09** | SEO & Navigation | `SeoMetadata`, `Redirect`, `SitemapController` | `Admin/Settings/Seo.tsx`, Head Tags | Optimasi mesin pencari, Sitemap XML, Schema.org JSON-LD |
| **MOD-10** | System & Audit | `SiteSetting`, `AuditLog`, `LoginHistory`, `AuditController` | `Admin/Settings/*`, `Admin/AuditLogs.tsx` | Parameter global platform, jejak audit mutasi, log sesi |

---

## 3. INTEGRASI DATA ANTARA BACKEND DAN FRONTEND

Inertia.js bertindak sebagai jembatan tanpa API publik tambahan untuk dashboard administratif:
1. **Strongly Typed Props:** Setiap halaman menerima props yang didefinisikan secara eksplisit menggunakan antarmuka TypeScript (`resources/js/types/index.d.ts`).
2. **Pencegahan Data Sensitif:** Transformasi data menggunakan **Laravel Eloquent API Resources** memastikan kolom sensitif seperti hash sandi, token OAuth, dan kunci API tidak pernah diserialisasi ke dalam JSON Inertia.
3. **Penanganan Validasi Global:** Kesalahan validasi dari Laravel Form Request secara otomatis dipetakan ke dalam objek `errors` Inertia yang dikonsumsi langsung oleh komponen form React.
