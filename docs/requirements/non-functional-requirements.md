# KEBUTUHAN NON-FUNGSIONAL (NON-FUNCTIONAL REQUIREMENTS)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** SKPL-AYONDEV-001 / NFR  
**Bahasa:** Bahasa Indonesia  

---

## 1. KINERJA (PERFORMANCE)
- **NFR-PERF-01:** Waktu respons server (Time to First Byte - TTFB) pada halaman publik harus berada di bawah 200 ms pada kondisi koneksi internet normal.
- **NFR-PERF-02:** Skor Google Lighthouse pada halaman publik harus mencapai minimal:
  - Performance: ≥ 90
  - Accessibility: ≥ 95
  - Best Practices: ≥ 95
  - SEO: ≥ 95
- **NFR-PERF-03:** Ukuran bundle awal JavaScript klien tidak boleh melebihi 250 KB (gzipped) melalui penerapan *code splitting* per rute (Inertia.js lazy loading).
- **NFR-PERF-04:** Kueri basis data harus memanfaatkan indeks yang tepat, menerapkan *eager loading* untuk mencegah masalah kueri N+1, dan memanfaatkan *database connection pooling* jika diterapkan di lingkungan serverless/container.

## 2. KEAMANAN (SECURITY)
- **NFR-SEC-01 (Autentikasi):** Seluruh kata sandi di-hash menggunakan algoritma Argon2id atau Bcrypt dengan cost factor standar Laravel.
- **NFR-SEC-02 (Otorisasi):** Prinsip *Least Privilege* diterapkan pada seluruh endpoint API dan rute web. Otorisasi objek (mencegah IDOR) divalidasi melalui Laravel Policy.
- **NFR-SEC-03 (Proteksi Injeksi):** Kueri SQL harus dieksekusi secara terparameterisasi melalui Eloquent ORM atau Query Builder. Dilarang menyematkan input mentah ke dalam kueri SQL.
- **NFR-SEC-04 (Proteksi Web):** Seluruh formulir web dilindungi oleh token CSRF. Header keamanan HTTP wajib diaktifkan (`X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, dan `Content-Security-Policy` yang sesuai).
- **NFR-SEC-05 (Validasi Berkas):** Berkas yang diunggah wajib divalidasi tipe MIME aslinya (*magic bytes*), ekstensi berkas, dan batasan ukuran (maksimal 5 MB untuk gambar, 10 MB untuk PDF). Nama berkas disimpan menggunakan hash acak UUID/SHA.
- **NFR-SEC-06 (Data Sensitif):** Rahasia integrasi (token GitHub OAuth, token akses) wajib dienkripsi pada tingkat basis data menggunakan Laravel Encryption (`Crypt::encryptString`) dan tidak boleh ditampilkan mentah ke antarmuka klien.

## 3. KEANDALAN & KETERSEDIAAN (RELIABILITY & AVAILABILITY)
- **NFR-REL-01:** Sistem dirancang untuk mencapai *uptime* minimal 99.5% pada platform hosting yang dipilih.
- **NFR-REL-02:** Seluruh mutasi multi-tabel (seperti pembuatan proyek beserta relasi teknologi dan medianya) wajib dibungkus dalam *Database Transactions* (`DB::transaction`) guna menjamin integritas atomis data (*ACID*).
- **NFR-REL-03:** Sistem harus menangani galat gracefully tanpa menampilkan *stack trace* atau informasi teknis internal server kepada pengguna publik pada lingkungan *production*.

## 4. KEMUDAHAN PEMELIHARAAN (MAINTAINABILITY)
- **NFR-MNT-01:** Kode PHP harus mematuhi standar PSR-12 dan diverifikasi menggunakan **Laravel Pint**.
- **NFR-MNT-02:** Kode PHP harus lolos analisis statis tingkat tinggi menggunakan **PHPStan / Larastan** tanpa peringatan galat tipe.
- **NFR-MNT-03:** Kode TypeScript harus menerapkan `strict: true` pada `tsconfig.json` dan bebas dari penggunaan tipe `any` tanpa justifikasi terdokumentasi.
- **NFR-MNT-04:** Struktur modul harus mandiri dan kohesif sesuai arsitektur Modular Monolith, memisahkan logika orkestrasi HTTP (Controller), validasi (Form Request), otorisasi (Policy), dan persistensi (Model/Service).

## 5. AKSESIBILITAS & PENGALAMAN PENGGUNA (ACCESSIBILITY & UX)
- **NFR-UX-01:** Antarmuka publik harus mematuhi standar Web Content Accessibility Guidelines (WCAG) 2.1 level AA.
- **NFR-UX-02:** Elemen interaktif harus dapat dinavigasi sepenuhnya menggunakan keyboard (*tab navigation* dan *focus indicators* yang jelas).
- **NFR-UX-03:** Setiap gambar konten wajib memiliki atribut teks alternatif (`alt`) deskriptif untuk pembaca layar (*screen readers*).
- **NFR-UX-04:** Antarmuka harus sepenuhnya responsif pada resolusi layar mulai dari 320px (perangkat mobile) hingga 4K desktop display.

## 6. KEMAMPUAN OFFLINE & PWA (OFFLINE CAPABILITY)
- **NFR-PWA-01:** PWA harus dapat diinstal pada platform Android, iOS, Windows, dan macOS melalui *standalone display mode*.
- **NFR-PWA-02:** Service Worker harus mengimplementasikan strategi *Cache First* untuk aset statis berversi (CSS, JS, fonts) dan *Stale While Revalidate* atau *Network First with Offline Fallback* untuk konten portofolio publik.
- **NFR-PWA-03:** Seluruh data administratif dan rute terproteksi secara mutlak dikecualikan dari caching Service Worker publik untuk mencegah kebocoran data pada perangkat bersama.
