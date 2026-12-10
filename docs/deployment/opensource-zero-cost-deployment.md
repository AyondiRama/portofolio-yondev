# Perancangan Arsitektur Deployment Open-Source & Gratis Permanen ($0 / Non-Trial)

**Proyek:** AYONDEV Portofolio & Modular CMS  
**Dokumen:** `docs/deployment/opensource-zero-cost-deployment.md`  
**Tanggal Analisis:** 7 Desember 2026  
**Target:** Online 24/7 menggunakan *tools* open-source dan layanan gratis permanen (**tanpa biaya, tanpa kartu kredit, dan bukan paket trial yang kedaluwarsa**).

---

## 1. Hasil Analisis Kebutuhan Teknis Codebase Aktual

Berdasarkan inspeksi langsung terhadap kode sumber `f:\yondev-portofolio`:

| Komponen | Spesifikasi Aktual di Repository | Implikasi Deployment |
| --- | --- | --- |
| **Backend Runtime** | Laravel `v13.43.0`, PHP `^8.3` (lokal `8.5.4`), Inertia `v3.7.0`, Spatie Permission `v8.5.0` | Butuh PHP 8.3–8.5 CLI/FPM/FrankenPHP + ekstensi `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `fileinfo`, `gd`, `intl`, `curl`, `xml`, `zip`. |
| **Frontend & Build** | React `19`, Vite `8`, Tailwind `v4`, Three.js / R3F, `pdfjs-dist` (`~1.27 MB` worker), `tesseract.js` | Node.js `20+`/`22` **hanya** diperlukan saat tahap build (`npm ci && npm run build`) menjadi berkas statis `public/build/`; produksi tidak butuh Node server. |
| **Database** | PostgreSQL (`DB_CONNECTION=pgsql`), diuji dengan PostgreSQL 17 & SQLite | Wajib PostgreSQL aktif permanen. Proyek sudah memiliki indeks performa komposit di migrasi terbaru. |
| **Session, Cache, Queue** | Default `.env.example`: `SESSION_DRIVER=database`, `CACHE_STORE=database`, `QUEUE_CONNECTION=database` | **Tidak membutuhkan Redis/Memcached berbayar** untuk awal; cukup memakai database PostgreSQL yang sama. |
| **Aset Statis Bawaan** | `public/uploads/` berukuran **`70.47 MB`** (`portfolio-originals`, `portfolio-thumbnails`, `projects`) | Terlalu besar untuk hosting gratis berbatas total `100 MB` (seperti Alwaysdata Free jika digabung `vendor/` + `public/build/`). |
| **Upload Dinamis & Privat** | Disk `public` (`storage/app/public` via `storage:link`) dan disk `local` (`storage/app/private` untuk PDF sertifikat & locked archive) | Jika deploy di container cloud *stateless/ephemeral*, disk `s3` (driver sudah tersedia di `config/filesystems.php`) diperlukan agar file unggahan baru tidak hilang saat restart. |
| **Keamanan URL & Proxy** | `OpaqueRouteKey` (`AES-128-CBC` + `HMAC-SHA256`), `SecurityHeaders` (CSP nonce, `Referrer-Policy: no-referrer`), `ConfigureTrustedProxies` | `APP_KEY` wajib tetap/persisten (mengubahnya membatalkan seluruh `route_key` admin yang tersimpan); `TRUSTED_PROXIES` diisi rentang IP proxy (jangan `*`). |
| **Email & Integrasi** | `MAIL_MAILER=log` di `.env.example`, `GITHUB_TOKEN`, `TRANSLATION_ENDPOINT` | Produksi wajib memakai SMTP aktif gratis (bukan `log`) agar form `/contact` terkirim; `GITHUB_TOKEN` fine-grained read-only opsional. |

---

## 2. Evaluasi Platform Gratis: Mana yang Benar-Benar Non-Trial vs Jebakan Trial

Banyak platform mengklaim "gratis", tetapi menyembunyikan batas waktu **trial** atau meminta **kartu kredit**. Berikut hasil audit per Desember 2026:

| Platform / Tool | Biaya | Kartu Kredit? | Permanen (Non-Trial)? | Kesesuaian untuk Proyek Ini |
| --- | --- | --- | --- | --- |
| **Neon PostgreSQL (Free Tier)** | `$0` | Tidak | **Ya (Permanen)** | **Sangat cocok untuk DB utama.** Mendapat `1 GB` DB per proyek, `100 CU-hours/bln`, scale-to-zero tanpa hapus data, plus `5 GB` S3 storage bawaan. |
| **Supabase (Free Tier)** | `$0` | Tidak | Ya (pause jika 7 hari 0 trafik) | Cocok sebagai alternatif DB PostgreSQL (`500 MB`) + S3 file storage (`1 GB`), perlu ping/akses minimal seminggu sekali agar tidak ter-pause. |
| **Render (Free Web Service)** | `$0` | Tidak | **Ya (750 jam/bln)** | **Cocok untuk App Container Docker** (`512 MB RAM`, subdomain `*.onrender.com`, HTTPS otomatis). *Catatan:* sleep setelah 15 menit idle (cold start ~1 menit). |
| **Render Free PostgreSQL** | `$0` | Tidak | **TIDAK (Hangus 30 hari)** | **DILARANG untuk produksi.** Database otomatis terhapus setelah 30 hari jika tidak upgrade berbayar. |
| **Railway** | `$0` awal | Tidak | **TIDAK (Trial $5 / 30 hari)** | **Ditolak.** Berhenti setelah kredit trial habis. |
| **Koyeb (Free / Eco)** | `$0` | Tergantung region | Ya (kuota ketat) | Kurang ideal untuk DB utama karena Postgres gratis dibatasi **5 active hours/bulan**; bisa dipakai untuk app container jika dipasangkan dengan Neon. |
| **Alwaysdata (Free Plan)** | `$0` | Tidak | Ya ("for life") | **Tidak muat.** Batas total akun hanya `100 MB`, sedangkan `public/uploads/` saja sudah **`70.47 MB`** (belum termasuk `vendor/` + `public/build/` + DB). |
| **Hugging Face Spaces (Docker)** | Berbayar | — | Tidak untuk Docker baru | Akun gratis tidak bisa lagi membuat Space Docker kustom baru (butuh PRO `$9/bln`). |
| **Cloudflare Tunnel (`cloudflared`)** | `$0` | Tidak (untuk Tunnel dasar) | **Ya (Permanen)** | **Ideal untuk Self-Host.** Mengekspos server lokal/mini PC/laptop via outbound tunnel tanpa buka port router dan menembus CGNAT ISP. |
| **Cloudflare R2** | `$0` (10 GB) | **Ya (Wajib kartu)** | Ya | Ditolak jika Anda sama sekali tidak memiliki kartu debit/kredit verifikasi. |
| **GitHub Actions + GHCR** | `$0` | Tidak | **Ya (Repo publik / kuota gratis)** | Sudah terpasang via `.github/workflows/quality.yml` untuk CI test & build Docker image. |

---

## 3. Pilihan Arsitektur Deployment yang Direkomendasikan

Terdapat **dua arsitektur terbaik** yang 100% gratis, bukan trial, dan berfondasi tools open-source:

1. **Opsi A — Cloud Hybrid Gratis Permanen (Tanpa Perlu Menyalakan Komputer Sendiri):**  
   **Docker (FrankenPHP / PHP 8.5) di Render Free Web Service** + **PostgreSQL & Object Storage di Neon Free Tier** + **SMTP Brevo/Resend Free**.
2. **Opsi B — 100% Open-Source Self-Hosted (Kontrol Penuh, Tanpa Sleep/Cold-Start):**  
   **Docker Compose (FrankenPHP + PostgreSQL 17 + MinIO/Local Disk)** di PC/Laptop bekas/Mini PC/Armbian + **Cloudflare Tunnel (`cloudflared`)** atau **Pangolin/Rathole + DuckDNS**.

---

## 4. Desain Opsi A: Cloud Hybrid Gratis Permanen ($0 Tanpa Kartu Kredit)

Opsi ini menjaga website **tetap online 24/7 meskipun laptop Anda mati**, tanpa kartu kredit dan tanpa batas waktu 30 hari.

```mermaid
flowchart TD
    Visitor["Pengunjung / Browser"] -->|"HTTPS TLS 1.3"| RenderEdge["Render Edge Proxy (*.onrender.com / Custom Domain)"]
    RenderEdge -->|"Forward X-Forwarded-Proto & IP"| AppContainer["Docker Container (FrankenPHP + PHP 8.5 + OPcache)"]

    subgraph StaticAndApp ["Lapisan Aplikasi (Render Free 512MB RAM)"]
        AppContainer --> ViteAssets["public/build & public/uploads (70.47 MB statis di image)"]
        AppContainer --> SessionCache["Session, Cache & Queue Driver: Database"]
    end

    subgraph DataAndMedia ["Data & File Persisten (Gratis Permanen Non-Trial)"]
        AppContainer -->|"TCP SSL (pgSQL)"| NeonDB["Neon PostgreSQL Free (1 GB DB, 100 CU-hrs/bln)"]
        AppContainer -->|"S3 API (Upload Dinamis CMS)"| NeonS3["Neon Object Storage (5 GB) / Supabase Storage (1 GB)"]
        AppContainer -->|"SMTP TLS Port 587"| FreeSMTP["Brevo / Resend Free SMTP (300/100 email/hari)"]
    end

    GitHubRepo["GitHub Repository + Actions CI"] -->|"Auto Build & Deploy Image"| RenderEdge
```

### 4.1 Alasan Teknis Pemilihan Komponen Opsi A
- **Web Server Open-Source (`FrankenPHP` berbasis Caddy):** Menggabungkan web server Caddy dan PHP runtime dalam satu proses ringan sehingga muat nyaman dalam batas **`512 MB RAM`** Render Free (dibandingkan menjalankan Nginx + PHP-FPM + Node terpisah). Kompresi Zstd/Brotli/Gzip aktif bawaan.
- **Database (`Neon PostgreSQL Free`):** Memakai engine PostgreSQL open-source, tidak hangus 30 hari, menyediakan `1 GB` penyimpanan (sangat longgar untuk data CMS portofolio), dan mendukung scale-to-zero tanpa kehilangan data.
- **Strategi Media (`public/uploads` vs Upload Baru):**
  - `70.47 MB` berkas di `public/uploads/` sudah terkompresi `.webp` + PDF asli dan diabaikan/disimpan sesuai repo untuk disajikan cepat langsung dari layer statis kontainer tanpa membebani kuota egress Object Storage.
  - Upload baru dari admin (`/admin/media`, `/admin/projects`, `/admin/articles`, `/admin/certificates`, `/admin/profile`) sebaiknya mengarah ke bucket S3-compatible (**Neon Storage 5 GB** atau **Supabase Storage 1 GB**) karena kontainer Render Free menghapus disk lokal setiap kali redeploy atau restart.
  - *Catatan penting:* Saat ini `ProjectController`, `ArticleController`, `MediaController`, dan `ProfileController` menulis ke `Storage::disk('public')`, sedangkan `CertificateController` dan `CertificateCredentialService` memakai `Storage::disk('local')`. Pada container cloud *stateless* (Render Free), sebelum melakukan upload CMS baru di produksi perlu menyesuaikan konfigurasi disk `public`/`local` di `config/filesystems.php` ke driver S3-compatible (ditambah paket Composer `league/flysystem-aws-s3-v3`) agar berkas unggahan persisten di **Neon Object Storage (`5 GB`)** atau **Supabase Storage (`1 GB`)**. Jika belum ingin mengubah driver disk, semua aset yang sudah ada di repo (`public/uploads/` dan CV di `storage/app/public/resumes/`) tetap tampil normal, atau gunakan **Opsi B (Self-Hosted)** yang berdisk persisten secara bawaan.
- **SMTP Kontak Gratis:** Daftar akun gratis **Brevo** (300 email/hari gratis selamanya tanpa kartu kredit) atau **Resend** (100 email/hari, 3.000/bulan gratis tanpa kartu kredit) lalu isi ke `MAIL_MAILER=smtp`.

### 4.2 Kelebihan & Keterbatasan Opsi A
- **Kelebihan:** $0 permanen, nol perangkat keras pribadi yang harus menyala, deploy otomatis tiap `git push`, SSL/HTTPS otomatis.
- **Keterbatasan:** Instance Render Free tidur (*spin-down*) setelah **15 menit** tanpa pengunjung sehingga pengunjung pertama setelah tidur menunggu **~30–60 detik** (*cold start*). *(Mitigasi open-source: gunakan monitor gratis seperti UptimeRobot/GitHub Actions cron tiap 14 menit ke endpoint `/up` bila ingin menjaga container tetap hangat — tetap perhatikan batas 750 jam/bulan untuk 1 service).*

---

## 5. Desain Opsi B: 100% Open-Source Self-Hosted (Nol Vendor Lock-In)

Jika Anda memiliki **laptop bekas, komputer rumah, Mini PC, STB/Armbian, atau server kampus/komunitas** yang dapat menyala, opsi ini **100% open-source end-to-end**, **bebas cold-start**, disk persisten penuh (`local` + `public` langsung berfungsi tanpa modifikasi), dan **tidak tunduk pada limit RAM/egress cloud gratis**.

```mermaid
flowchart TD
    User["Pengunjung Internet"] -->|"HTTPS / TLS"| TunnelEdge["Cloudflare Edge (Tunnel Gratis) / DuckDNS + Caddy Auto-SSL"]
    TunnelEdge -->|"Encrypted Outbound Tunnel (Tanpa Buka Port Router)"| Cloudflared["cloudflared / Rathole Client Container"]

    subgraph DockerHost ["Docker Compose Host (Linux / Windows WSL2)"]
        Cloudflared -->|"Internal Bridge Network HTTP:80"| CaddyWeb["FrankenPHP (Caddy + PHP 8.5 + OPcache)"]
        CaddyWeb --> Worker["Queue & Schedule Container (php artisan queue:work + schedule:work)"]
        CaddyWeb -->|"Volume ./storage"| LocalStorage["Persistent Disk (storage/app/private & public + public/uploads)"]
        CaddyWeb -->|"TCP Internal"| PgDB["PostgreSQL 17 Alpine (Volume pgdata)"]
        Worker --> PgDB
        PgBackup["Cron / pg_dump + Restic Backup Container"] -->|"Backup Harian Terenkripsi"| PgDB
    end
```

### 5.1 Stack 100% Open-Source pada Opsi B
1. **Container Engine:** Docker Engine + Docker Compose v2 (atau Podman — open-source).
2. **Application Server:** `dunglas/frankenphp:1-php8.5-alpine` (lisensi MIT/Apache-2.0; PHP 8.5 + Caddy HTTP/2/3).
3. **Database:** `postgres:17-alpine` (PostgreSQL License — open-source murni).
4. **S3 Storage Opsional (jika butuh S3 API lokal):** `minio/minio` (AGPLv3) atau **Garage** (AGPLv3); jika hanya 1 server, volume Docker lokal ke `storage/app` sudah cukup dan cepat.
5. **Ekspos ke Internet Tanpa Biaya IP Publik / Port Forwarding:**
   - **Cara 1 (`cloudflared` — Paling Praktis & Gratis):** Membuat terowongan outbound terenkripsi ke jaringan Cloudflare (`0` port dibuka di router rumah, aman dari CGNAT ISP). Membutuhkan domain/subdomain yang dikelola DNS-nya di Cloudflare Free (mis. domain `.my.id` atau subdomain gratis komunitas yang mendukung NS delegation).
   - **Cara 2 (100% Open-Source Tanpa Akun Cloud Komersial):** **DuckDNS (`*.duckdns.org`)** gratis + **Caddy Auto-HTTPS (Let's Encrypt)** jika router/ISP memberi IP publik/port forward, atau **Pangolin / Rathole / WireGuard** bila punya akses server/VM publik komunitas.
6. **Monitoring & Backup Open-Source:**
   - **Uptime Kuma** (`louislam/uptime-kuma`, MIT) untuk memantau status HTTP `/`, `/experience`, `/verify`, dan kadaluarsa SSL.
   - **Dozzle** (`amir20/dozzle`, MIT) untuk melihat log container ringan via web internal (jangan diekspos ke publik!).
   - **`pg_dump` + `tar`** terjadwal via cron untuk backup database & folder `storage/app/private` setiap hari.

---

## 6. Blueprint Konfigurasi Siap Pakai untuk Repo Ini

### 6.1 `Dockerfile` Produksi (Open-Source FrankenPHP PHP 8.5, Ringan & Multi-Stage)

Cocok dipakai **baik di Render Free (Opsi A) maupun Docker Compose Self-Host (Opsi B)**:

```dockerfile
# Stage 1: Build Frontend Assets (Vite 8 + React 19 + Tailwind v4)
FROM node:22-alpine AS frontend-builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY resources/ ./resources/
COPY vite.config.ts tsconfig.json ./
RUN npm run build

# Stage 2: Install PHP Production Dependencies (Composer)
FROM composer:2 AS vendor-builder
WORKDIR /app
COPY composer.json composer.lock ./
RUN composer install \
    --no-dev \
    --no-interaction \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

# Stage 3: Production Runtime (FrankenPHP + PHP 8.5)
FROM dunglas/frankenphp:1-php8.5-alpine AS production

RUN install-php-extensions \
    pdo_pgsql \
    pgsql \
    mbstring \
    openssl \
    gd \
    intl \
    zip \
    opcache

WORKDIR /app

COPY --chown=www-data:www-data . /app
COPY --from=vendor-builder --chown=www-data:www-data /app/vendor /app/vendor
COPY --from=frontend-builder --chown=www-data:www-data /app/public/build /app/public/build

# Salin konfigurasi OPcache untuk performa & hemat RAM di 512MB container
RUN { \
    echo "opcache.enable=1"; \
    echo "opcache.memory_consumption=96"; \
    echo "opcache.interned_strings_buffer=16"; \
    echo "opcache.max_accelerated_files=10000"; \
    echo "opcache.validate_timestamps=0"; \
    echo "upload_max_filesize=22M"; \
    echo "post_max_size=25M"; \
    echo "memory_limit=256M"; \
  } > /usr/local/etc/php/conf.d/99-production.ini

# Symlink public/storage -> storage/app/public & siapkan izin direktori
RUN rm -f /app/public/hot \
    && php artisan storage:link || true \
    && chown -R www-data:www-data /app/storage /app/bootstrap/cache

# Render menyuntikkan env $PORT secara dinamis (default 8080 untuk local/compose)
ENV PORT=8080
ENV SERVER_NAME=:8080

EXPOSE 8080

CMD ["sh", "-c", "php artisan migrate --force && php artisan config:cache && php artisan route:cache && php artisan view:cache && SERVER_NAME=:${PORT:-8080} frankenphp php-server --root=/app/public --listen=:${PORT:-8080}"]
```

> **Catatan Kritis `public/hot`:** Pastikan berkas `public/hot` **tidak pernah** terbawa masuk ke image produksi (sudah diabaikan oleh `.gitignore`, namun perintah `rm -f /app/public/hot` di atas menjadi pengaman ganda agar Laravel tidak mencari Vite dev server `127.0.0.1:5173`).

### 6.2 `compose.yaml` untuk Opsi B (Self-Hosted 100% Open-Source)

```yaml
services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: ayondev_app
    restart: unless-stopped
    env_file:
      - .env
    environment:
      PORT: "8080"
    volumes:
      - app_storage_private:/app/storage/app/private
      - app_storage_public:/app/storage/app/public
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - internal

  worker:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: ayondev_worker
    restart: unless-stopped
    env_file:
      - .env
    command: ["sh", "-c", "php artisan queue:work --sleep=3 --tries=3 --max-time=3600"]
    volumes:
      - app_storage_private:/app/storage/app/private
      - app_storage_public:/app/storage/app/public
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - internal

  postgres:
    image: postgres:17-alpine
    container_name: ayondev_postgres
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${DB_DATABASE:-ayondev_portofolio}
      POSTGRES_USER: ${DB_USERNAME:-ayondev}
      POSTGRES_PASSWORD: ${DB_PASSWORD:?Set strong DB_PASSWORD}
    volumes:
      - pg_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB:-ayondev_portofolio}"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - internal

  cloudflared:
    image: cloudflare/cloudflared:latest
    container_name: ayondev_tunnel
    restart: unless-stopped
    command: ["tunnel", "--no-autoupdate", "run"]
    environment:
      TUNNEL_TOKEN: ${CLOUDFLARE_TUNNEL_TOKEN:?Set tunnel token}
    depends_on:
      - app
    networks:
      - internal

volumes:
  pg_data:
  app_storage_private:
  app_storage_public:

networks:
  internal:
    driver: bridge
```

> *Keamanan jaringan internal:* Perhatikan bahwa kontainer `postgres` **tidak membuka port `5432` ke host maupun internet**; hanya kontainer `app` dan `worker` pada jaringan jembatan internal (`internal`) yang dapat menghubungi PostgreSQL.

---

## 7. Checklist Environment Produksi & Pengamanan Khusus Repo Ini

Salin nilai produksi ini ke **Environment Variables Dashboard** (Render) atau ke file `.env` server (Opsi B — **jangan pernah di-commit ke Git**, sudah dilindungi [`.gitignore`](../../.gitignore)):

```dotenv
APP_NAME="Ayondev Portofolio"
APP_ENV=production
APP_KEY=base64:ISI_DENGAN_HASIL_php_artisan_key_generate_--show
APP_DEBUG=false
APP_TIMEZONE="Asia/Jakarta"
APP_URL=https://domain-anda.example
APP_LOCALE=id
APP_FALLBACK_LOCALE=en

# Isi dengan IP/CIDR proxy Cloudflare atau Render internal proxy. JANGAN isi "*".
TRUSTED_PROXIES=

# Wajib HTTPS di produksi
SESSION_DRIVER=database
SESSION_ENCRYPT=true
SESSION_SECURE_COOKIE=true
SESSION_HTTP_ONLY=true
SESSION_SAME_SITE=lax

CACHE_STORE=database
QUEUE_CONNECTION=database

# PostgreSQL (Neon SSL / Postgres Container)
DB_CONNECTION=pgsql
DB_HOST=ep-xxxxx.ap-southeast-1.aws.neon.tech
DB_PORT=5432
DB_DATABASE=neondb
DB_USERNAME=neondb_owner
DB_PASSWORD=password_kuat_dari_provider
DB_SSLMODE=require

# Admin awal saat seeding pertama
ADMIN_EMAIL=admin@domain-anda.example
ADMIN_PASSWORD=kata_sandi_panjang_unik_minimal_16_karakter

# SMTP Gratis Produksi (Contoh: Brevo / Resend)
MAIL_MAILER=smtp
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USERNAME=akun_smtp
MAIL_PASSWORD=kunci_smtp
MAIL_FROM_ADDRESS=noreply@domain-anda.example
MAIL_FROM_NAME="${APP_NAME}"

# GitHub Repository Sync (Fine-grained PAT: Read Metadata only)
GITHUB_TOKEN=
```

### Poin Keamanan Wajib Sebelum Go-Live
1. **Konsistensi `APP_KEY`:** `OpaqueRouteKey` menggunakan `APP_KEY` untuk mengenkripsi/memverifikasi semua URL CRUD (`/admin/*`). Buat sekali via `php artisan key:generate --show` dan simpan aman di secret manager / password manager.
2. **Update Dependensi Laravel (`CVE-2026-142610`):** Hasil `composer audit` lokal menunjukkan `laravel/framework` terpasang masih di **`v13.43.0`**, yang memiliki advisory **high severity** `CVE-2026-142610` (*numeric validation exponent resource exhaustion*, diperbaiki di `>=13.44.1`). Jalankan `composer update laravel/framework --with-all-dependencies` lalu commit `composer.lock` sebelum deploy ke internet publik.
3. **Verifikasi Proxy & CSP (`TRUSTED_PROXIES` & `SecurityHeaders`):**
   - Jika berada di belakang Cloudflare, isi `TRUSTED_PROXIES` dengan daftar CIDR IPv4/IPv6 resmi Cloudflare agar rate limiter (`AppServiceProvider`) membaca IP pengunjung asli, bukan IP proxy Cloudflare.
   - Uji `APP_ENV=production` memastikan `SecurityHeaders.php` **tidak** menyertakan origin Vite lokal (`127.0.0.1:*`) maupun `'unsafe-eval'` di header `Content-Security-Policy`, dan HSTS aktif pada koneksi HTTPS.
4. **Backup PostgreSQL Otomatis (Gratis & Open-Source):**
   Jalankan cron harian (di host Opsi B atau via GitHub Actions terjadwal untuk Neon DB Opsi A menggunakan `pg_dump "$DATABASE_URL" | gzip > backup.sql.gz` yang disimpan sebagai encrypted artifact atau repositori backup privat).

---

## 8. Ringkasan Langkah Eksekusi Go-Live ($0)

### Jika Memilih Opsi A (Cloud Gratis Permanen: Render + Neon + Brevo)
1. **Siapkan Dependensi & Repo:** Jalankan `composer update laravel/framework` (tutup CVE), pastikan seluruh test lolos (`php artisan test --compact`), dan pastikan `.env` tidak ikut ter-track (`git status`).
2. **Buat Database Permanen di Neon (`$0`, tanpa kartu kredit):** Pilih region terdekat (Singapore `ap-southeast-1`), salin host/db/user/password (`sslmode=require`).
3. **Buat Akun SMTP Gratis di Brevo / Resend (`$0`, tanpa kartu kredit):** Ambil kredensial SMTP untuk formulir `/contact`.
4. **Deploy Docker di Render Free Web Service (`$0`, tanpa kartu kredit):** Hubungkan repo GitHub, pilih runtime **Docker**, masukkan seluruh Environment Variables produksi pada bagian **7**, lalu deploy.
5. **Inisialisasi Awal (sekali saja via Render Shell / migrasi):**
   - Pastikan migrasi berjalan (`php artisan migrate --force`).
   - Jika DB baru masih kosong, jalankan seeder sekali: `php artisan db:seed --force`.
   - Login ke `/admin` dengan `ADMIN_EMAIL` / `ADMIN_PASSWORD`, segera aktifkan 2FA & simpan *recovery codes*.

### Jika Memilih Opsi B (Self-Hosted 100% Open-Source)
1. Siapkan Linux host/Mini PC/WSL2 dengan **Docker Engine** & **Docker Compose**.
2. Salin `.env.example` menjadi `.env`, isi kredensial PostgreSQL kuat dan `CLOUDFLARE_TUNNEL_TOKEN`.
3. Jalankan `docker compose up -d --build`.
4. Jalankan seeder awal sekali: `docker compose exec app php artisan db:seed --force`.
5. Pasang cron `pg_dump` dan pantau uptime dengan **Uptime Kuma** container.
