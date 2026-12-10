# RENCANA PENGUJIAN DAN JAMINAN KUALITAS (TEST PLAN & QA)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** QA-AYONDEV-001 / PLAN  
**Framework:** Pest / PHPUnit, Vitest, React Testing Library, Playwright  
**Bahasa:** Bahasa Indonesia  

---

## 1. STRATEGI PENGUJIAN

Pengujian adalah persyaratan wajib untuk memastikan keandalan, integritas data, dan keamanan platform:

```text
       / \
      / E2E \       Playwright: Kritis pada alur pengguna nyata (Login -> Proyek -> Verifikasi)
     /-------\
    / Integrasi\    Pest Feature Tests: Endpoint HTTP, Validasi Form Request, Policy, Transaksi DB
   /-------------\
  /   Unit Test   \ Pest / Vitest: Logika murni Domain, Formatters, Hashing, Watermark Engine
 /-----------------\
```

---

## 2. CAKUPAN PENGUJIAN PER LAPISAN

### 2.1 Backend Feature Tests (Pest)
- **Autentikasi:** Uji login sukses, login gagal dengan password salah, pembatasan rate limit (5x percobaan), regenerasi sesi, pemulihan password, dan flow 2FA.
- **Otorisasi (RBAC):** Uji pencegahan akses Super Admin rute oleh Guest atau Editor tanpa izin, uji pencegahan IDOR (akses atau pengubahan proyek privat orang lain).
- **Integritas Transaksi:** Uji pembuatan proyek dengan relasi teknologi: jika salah satu gagal, seluruh operasi harus di-rollback.
- **Validasi Berkas:** Uji upload dengan berkas palsu (misal ekstensi `.pdf` namun berisikan biner PHP berbahaya), uji batasan ukuran berkas.
- **Verifikasi Sertifikat:** Uji endpoint verifikasi publik (`/verify/{code}`) dengan kode valid, kedaluwarsa, dicabut, dan kode fiktif (404).

### 2.2 Frontend Component & Unit Tests (Vitest & React Testing Library)
- Uji render komponen atomis (Buttons, Input, Card, Modal).
- Uji penampilan pesan kesalahan validasi saat form disubmit dengan input kosong atau invalid.
- Uji status tombol dan indikator loading saat permohonan asinkron berlangsung.
- Uji conditional rendering elemen berdasarkan kepemilikan izin pengguna.

### 2.3 End-to-End Tests (Playwright)
1. **Skenario 1:** Administrator masuk -> Buka menu Proyek -> Tambah Proyek Baru -> Unggah Gambar -> Pilih Teknologi -> Simpan -> Buka Halaman Publik Portofolio -> Verifikasi proyek tampil dengan benar.
2. **Skenario 2:** Tamu publik membuka URL verifikasi sertifikat -> Verifikasi lencana keabsahan tampil -> Periksa ketiadaan data privat sensitif.
3. **Skenario 3:** Pengguna tanpa izin mencoba mengakses `/admin/settings` -> Verifikasi respons HTTP 403 Forbidden.

---

## 3. CHECKLIST VERIFIKASI KUALITAS SEBELUM RILIS MILESTONE

Setiap milestone pengembangan hanya dapat dinyatakan selesai jika seluruh perintah berikut berhasil dijalankan tanpa galat:

```bash
php artisan test
vendor/bin/pint --test
vendor/bin/phpstan analyse
npm run typecheck
npm run lint
npm run build
```
*(Catatan: Perintah disesuaikan dengan skrip yang dikonfigurasikan pada repositori).*
