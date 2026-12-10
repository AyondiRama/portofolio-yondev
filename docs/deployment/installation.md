# PANDUAN INSTALASI DAN LINGKUNGAN (INSTALLATION & ENVIRONMENT GUIDE)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** DEP-AYONDEV-001 / INST  
**Target OS:** Windows / Linux / macOS  
**Bahasa:** Bahasa Indonesia  

---

## 1. PRASYARAT LINGKUNGAN

Sebelum memulai instalasi, pastikan lingkungan pengembang telah memenuhi spesifikasi berikut:
- **PHP:** Versi 8.3 atau lebih tinggi (batas pada `composer.json`; pada sistem lokal terpasang PHP 8.5.4) dengan ekstensi aktif:
  - `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `fileinfo`, `gd`, `intl`, `curl`, `xml`, `zip`.
- **Composer:** Versi 2.5 atau lebih tinggi (pada sistem lokal terpasang Composer 2.9.5).
- **Node.js & npm:** Node.js v20+ dan npm 10+ (pada sistem lokal terpasang Node v26.13.1 & npm 11.2.0).
- **PostgreSQL:** PostgreSQL 14+ (pada sistem lokal terpasang PostgreSQL 17.5 berjalan di port 5432).
- **Git:** Terpasang untuk manajemen versi kode.

---

## 2. LANGKAH INISIALISASI PROYEK (STEP-BY-STEP)

### Langkah 1: Pembuatan Basis Data PostgreSQL
Jalankan kueri pembuatan basis data melalui `psql`:
```sql
CREATE DATABASE ayondev_portofolio WITH OWNER = postgres ENCODING = 'UTF8';
```

### Langkah 2: Inisialisasi Proyek Laravel
Inisialisasi aplikasi Laravel menggunakan Composer:
```bash
composer create-project laravel/laravel . --prefer-dist
```

### Langkah 3: Konfigurasi Lingkungan (`.env`)
Salin berkas konfigurasi lingkungan dan sesuaikan parameter koneksi basis data:
```dotenv
APP_NAME="Ayondev Portofolio"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_TIMEZONE="Asia/Jakarta"
APP_URL=http://localhost:8000

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=ayondev_portofolio
DB_USERNAME=postgres
DB_PASSWORD=

SESSION_DRIVER=database
QUEUE_CONNECTION=database
FILESYSTEM_DISK=public
```

Generate application encryption key:
```bash
php artisan key:generate
```

### Langkah 4: Instalasi Dependensi Inti
1. **Frontend & Inertia React Starter:**
   - Instalasi Inertia.js React, Tailwind CSS v4 / v3, shadcn/ui, Lucide Icons.
2. **Backend Packages:**
   - `spatie/laravel-permission` (Dynamic RBAC)
   - Paket pendukung validasi dan QR Code jika diperlukan.

### Langkah 5: Migrasi & Seeder Awal
```bash
php artisan migrate --seed
```

### Langkah 6: Kompilasi Aset Frontend
```bash
npm install
npm run build
```

### Langkah 7: Menjalankan Server Pengembangan
```bash
# Terminal 1: Laravel Backend Server
php artisan serve

# Terminal 2: Vite Hot Reload
npm run dev
```
Akses aplikasi melalui peramban di `http://localhost:8000`.

## 3. CHECKLIST LINGKUNGAN PRODUKSI

Panduan di atas hanya untuk pengembangan lokal. Sebelum deployment, pastikan:

- `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY` sudah dibuat, dan `APP_URL` memakai domain HTTPS produksi.
- Database, cache, queue, dan kredensial storage memakai akun produksi dengan hak akses minimum; jangan memakai kredensial contoh.
- TLS aktif dan proxy tepercaya meneruskan skema HTTPS. Set `SESSION_SECURE_COOKIE=true` setelah HTTPS tersedia.
- `MAIL_MAILER` memakai transport pengiriman aktif. Jangan memakai `log`, `array`, atau konfigurasi failover yang dapat berakhir pada `log` untuk kontak produksi.
- Simpan `GITHUB_TOKEN` sebagai secret environment server, bukan di frontend atau repository. Untuk fine-grained token, [endpoint GitHub untuk daftar repositori akun](https://docs.github.com/en/rest/repos/repos#list-repositories-for-the-authenticated-user) mendokumentasikan izin repository Metadata read; situs hanya menyimpan dan menampilkan repositori publik milik akun.
- Jalankan migrasi yang diperlukan, siapkan `storage:link` jika menggunakan disk publik, dan pastikan file rahasia tidak disimpan di disk publik.
- Siapkan backup database dan storage, rotasi log, serta masa retensi yang disetujui pemilik situs.
- Setelah deployment, verifikasi email kontak, cookie sesi, header HTTPS/HSTS, sitemap/domain, service worker, dan akses media dari lingkungan produksi.

Checklist ini tidak menggantikan pengujian deployment. Nilai konfigurasi dan perilaku browser harus diperiksa kembali pada server aktual.
