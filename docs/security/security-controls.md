# KONTROL KEAMANAN TEKNIS (SECURITY CONTROLS)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** SEC-AYONDEV-001 / CONTROLS  
**Bahasa:** Bahasa Indonesia  

---

## 1. KONTROL AUTENTIKASI DAN SESI

1. **Hashing Kata Sandi:**
   - Model `User` menggunakan cast `hashed` Laravel. Algoritma dan parameternya mengikuti konfigurasi lingkungan; verifikasi konfigurasi produksi sebelum mencantumkan algoritma atau parameternya secara spesifik.
   - Jangan menyatakan semua perubahan kredensial meminta konfirmasi kata sandi tanpa memeriksa alur masing-masing.
2. **Pencegahan Brute-Force (Rate Limiting):**
   - Batasan login: 5 percobaan gagal per menit per kombinasi email + IP address menggunakan Laravel RateLimiter.
   - Sanksi perlambatan (*decay duration*): Akun atau IP diblokir sementara selama 60 detik sebelum diperbolehkan mencoba kembali.
3. **Keamanan Sesi Pengguna:**
   - Driver sesi: `database` (tersimpan di tabel `sessions`).
   - Atribut cookie `HttpOnly` dan `SameSite` berasal dari konfigurasi sesi. `Secure` dikendalikan oleh `SESSION_SECURE_COOKIE`; aktifkan secara eksplisit di produksi HTTPS karena nilainya tidak otomatis mengikuti skema request pada konfigurasi ini.
   - Regenerasi ID Sesi: Dilakukan secara otomatis saat autentikasi berhasil untuk mencegah serangan *Session Fixation*.
4. **Challenge Kode Pemulihan:**
   - Alur yang tersedia menerima satu kode pemulihan setelah kata sandi berhasil diverifikasi. Kode yang dipakai dihapus dari daftar.
   - Verifikasi TOTP dari aplikasi authenticator belum tersedia. Secret dan kode pemulihan juga belum memakai encrypted cast atau hashing khusus pada model `User`; jangan menyebut TOTP atau penyimpanan terenkripsi sebagai kontrol aktif.

---

## 2. KONTROL OTORISASI & PROTEKSI IDOR

1. **Evaluasi Otorisasi di Sisi Backend:**
   - Rute CMS dikelompokkan dengan middleware `auth` dan `password-version`, lalu memakai permission middleware pada grup fitur.
   - Form Request dan controller juga memeriksa izin pada sebagian operasi. Jangan menganggap setiap controller memakai policy `$this->authorize` tanpa pemeriksaan per rute.
2. **Granular Permissions (Spatie Laravel Permission):**
   - Setiap fitur administratif dipetakan ke string izin standar (misal `projects.create`, `projects.publish`, `projects.delete`).
3. **Batas Konten Publik:**
   - Halaman proyek publik membatasi query ke konten dengan status `published` dan visibility `public`.
   - Media Library menyimpan berkas pada disk `public`; URL berkas tersebut dapat diakses publik. Tidak ada jaminan umum bahwa sertifikat atau berkas media hanya tersedia melalui *temporary signed URL*.

---

## 3. KONTROL PENGUNGGAHAN BERKAS (FILE UPLOAD CONTROLS)

1. **Validasi Unggahan:**
   - Media Library menerima allowlist format dan membatasi ukuran file hingga 20 MB melalui `StoreMediaRequest`.
   - Source ini tidak membuktikan penggunaan validasi magic bytes khusus. Batas server web dan konfigurasi MIME perlu diverifikasi saat deployment.
2. **Penyimpanan Media:**
   - Media Library memberi nama penyimpanan berbasis UUID dan menulis ke disk `public`.
   - URL unggahan bersifat publik. Jangan unggah dokumen pribadi atau rahasia; gunakan storage privat dan rute berotorisasi untuk berkas yang tidak untuk umum.

---

## 4. KONTROL PERLINDUNGAN WEB & HTTP HEADERS

Middleware `SecurityHeaders` menambahkan header berikut pada respons aplikasi. HSTS hanya ditambahkan ketika Laravel menganggap koneksi request aman. Nilai CSP dirakit dinamis dengan nonce dan berbeda pada lingkungan lokal:

```http
X-Frame-Options: SAMEORIGIN
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-Permitted-Cross-Domain-Policies: none
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), vr=()
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload (HTTPS only)
```
*(Catatan: CSP disesuaikan untuk kompatibilitas Inertia.js dan rendering font).*

Kebijakan CSP aktual dibuat dinamis di `app/Http/Middleware/SecurityHeaders.php` dengan nonce dan sumber untuk font, CDN, OCR, serta worker. String pada deployment dapat berbeda dari konfigurasi lokal.
