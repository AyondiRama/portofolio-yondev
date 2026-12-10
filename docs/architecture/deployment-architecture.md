# ARSITEKTUR DEPLOYMENT (DEPLOYMENT ARCHITECTURE)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** ARCH-AYONDEV-001 / DEP  
**Bahasa:** Bahasa Indonesia  

---

## 1. MODEL INFRASTRUKTUR & DEPLOYMENT

Platform dirancang untuk mendukung opsi infrastruktur berbiaya terjangkau (*cost-efficient*) atau gratis (*free tier*), tanpa mengurangi reliabilitas dan keamanan:

```mermaid
flowchart TD
    subgraph ClientSide ["Klien / Pengunjung"]
        Browser["Web Browser (Desktop / Mobile PWA)"]
    end

    subgraph EdgeLayer ["Edge Network & CDN (Cloudflare)"]
        CFDNS["Cloudflare DNS & SSL/TLS Termination"]
        CFCache["Edge Caching (Static Assets & Public HTML)"]
        CFRules["WAF & Rate Limiting Rules"]
    end

    subgraph ApplicationHost ["Penyedia Komputasi (Render / VPS)"]
        NginxProxy["Web Server (Nginx / FrankenPHP)"]
        LaravelApp["Laravel 12 Runtime (PHP 8.5 FPM)"]
        QueueWorker["Background Worker (Artisan Queue / Scheduler)"]
    end

    subgraph StorageLayer ["Penyedia Basis Data & Aset"]
        NeonDB[("PostgreSQL Database (Neon / Managed Postgres)")]
        R2Bucket[("Cloudflare R2 Object Storage (S3-Compatible)")]
    end

    Browser -->|HTTPS Request| CFDNS
    CFDNS --> CFCache
    CFCache --> CFRules
    CFRules -->|Reverse Proxy| NginxProxy
    NginxProxy --> LaravelApp

    LaravelApp -->|TCP SSL Connection| NeonDB
    LaravelApp -->|S3 API (Private/Public Uploads)| R2Bucket
    QueueWorker -->|Sync Tasks| NeonDB
```

---

## 2. PILIHAN LINGKUNGAN DEPLOYMENT

### 2.1 Opsi A: Modern Free-Tier Stack (Disarankan untuk Awal)
- **Komputasi Aplikasi:** **Render.com** (Web Service gratis / starter) atau **Railway**.
- **Basis Data:** **Neon.tech** (Serverless PostgreSQL gratis hingga 0.5 GB, latensi rendah, branching support).
- **Penyimpanan Berkas (Media & Sertifikat):** **Cloudflare R2** (10 GB gratis per bulan, bebas biaya transfer data keluar/egress).
- **Edge, SSL, & CDN:** **Cloudflare Free Plan** (DNS cepat, sertifikat SSL universal, WAF, kompresi Brotli).
- **Estimasi Biaya:** **$0 / bulan (Gratis)**.

### 2.2 Opsi B: Self-Hosted Single VPS (Produksi Mandiri Skala Penuh)
- **Server:** VPS Linux (Ubuntu 24.04 LTS, minimal 1 vCPU, 2 GB RAM di Hetzner / DigitalOcean seharga ~$4–5/bulan).
- **Web Server:** Nginx + PHP 8.5-FPM dengan OPcache diaktifkan.
- **Basis Data:** PostgreSQL 17 lokal terkonfigurasi dengan socket UNIX berkinerja tinggi.
- **Storage:** Local NVMe disk berenkripsi dengan backup terotomatisasi ke Cloudflare R2 atau Google Drive.
- **SSL:** Let's Encrypt Certbot dengan perpanjangan otomatis.

---

## 3. PIPELINE CI/CD & BUILD PROCEDURE

1. **Kode Sumber:** Dikelola pada repositori privat/publik GitHub.
2. **Automated Quality Gate (GitHub Actions):**
   - Linting PHP: `vendor/bin/pint --test`
   - Analisis Statis PHP: `vendor/bin/phpstan analyse --memory-limit=1G`
   - Pemeriksaan Tipe TypeScript: `npm run typecheck`
   - Linting Frontend: `npm run lint`
   - Pengujian Otomatis: `php artisan test`
3. **Deployment Step:**
   - Menjalankan migrasi basis data terisolasi: `php artisan migrate --force`
   - Mengoptimasi cache konfigurasi & rute: `php artisan config:cache && php artisan route:cache && php artisan view:cache`
   - Build aset statis: `npm ci && npm run build`
