# SPESIFIKASI USE CASE (USE CASE SPECIFICATIONS)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** SKPL-AYONDEV-001 / UC  
**Bahasa:** Bahasa Indonesia  

---

## 1. DAFTAR AKTOR SISTEM

1. **Tamu Publik (Guest):** Pengguna internet tanpa hak masuk khusus yang mengakses situs portofolio publik untuk meninjau kualifikasi, karya, sertifikat, artikel, atau menghubungi pemilik situs.
2. **Administrator (Super Admin):** Pemilik portofolio dengan kendali penuh atas sistem, manajemen pengguna, peran, izin, pengaturan keamanan, konfigurasi SEO, dan kurasi konten.
3. **Editor Konten (Staff / Collaborator):** Pengguna dengan hak akses terdelegasi untuk menulis, menyunting, dan mengunggah konten tanpa wewenang mengubah peran atau konfigurasi sistem.
4. **Sistem Terjadwal (Scheduler / Cron Worker):** Proses otomatis latar belakang yang mengeksekusi tugas pemeliharaan berkala (misal sinkronisasi status repositori GitHub, pembersihan log kedaluwarsa).

---

## 2. DIAGRAM IKHTISAR USE CASE

```text
+-----------------------------------------------------------------------------------+
|                            Ayondev Portofolio System                              |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  [Tamu Publik]                                                                    |
|        |                                                                          |
|        +---> UC-01: Menjelajahi Profil & Ringkasan Portofolio                     |
|        +---> UC-02: Menjelajahi & Memfilter Proyek                                |
|        +---> UC-03: Meninjau Detail Proyek & Dokumentasi                          |
|        +---> UC-04: Memverifikasi Keaslian Sertifikat (QR / URL)                  |
|        +---> UC-05: Membaca Artikel & Blog Teknis                                 |
|        +---> UC-06: Mengunduh Berkas Resume/CV Publik                             |
|        +---> UC-07: Mengirim Pesan Kontak Bisnis                                  |
|        +---> UC-08: Mengakses Konten dalam Mode Offline (PWA)                     |
|                                                                                   |
|  [Administrator / Editor]                                                         |
|        |                                                                          |
|        +---> UC-09: Masuk ke Dashboard Administrasi (Login & 2FA)                 |
|        +---> UC-10: Mengelola Pengguna, Peran, & Izin (Dynamic RBAC)              |
|        +---> UC-11: Mengelola Konten Profil, Pengalaman, & Keahlian               |
|        +---> UC-12: Mengelola Proyek & Galeri Media                               |
|        +---> UC-13: Mengunggah & Mempublikasikan Sertifikat (Private Storage)    |
|        +---> UC-14: Menulis & Mempublikasikan Artikel Blog                        |
|        +---> UC-15: Mengunggah & Mengorganisir Aset Media                         |
|        +---> UC-16: Melakukan Sinkronisasi Repositori GitHub                      |
|        +---> UC-17: Mengonfigurasi Metadata SEO, Navigasi, & Redirects            |
|        +---> UC-18: Memeriksa Audit Log & Riwayat Sesi Keamanan                   |
|        +---> UC-19: Mengonfigurasi Pengaturan Global Sistem                       |
|                                                                                   |
+-----------------------------------------------------------------------------------+
```

---

## 3. SPESIFIKASI USE CASE UTAMA

### UC-04: Memverifikasi Keaslian Sertifikat
- **Aktor:** Tamu Publik (Recruiter / Client / Verifier)
- **Pre-kondisi:** Sertifikat telah didaftarkan oleh Administrator dan memiliki kode verifikasi unik aktif.
- **Pemicu:** Pengunjung memindai kode QR pada sertifikat fisik/digital atau membuka URL verifikasi `https://domain/verify/{code}`.
- **Alur Utama:**
  1. Pengunjung mengirimkan permohonan verifikasi dengan kode unik sertifikat.
  2. Sistem mencari entitas sertifikat berdasarkan kode verifikasi di basis data.
  3. Sistem memverifikasi status sertifikat (`status = 'active'`, dan tidak berstatus `revoked`).
  4. Sistem mengambil data publik: nama pemilik, nama sertifikat, institusi penerbit, nomor kredensial, tanggal terbit, dan tanggal kedaluwarsa.
  5. Sistem menyajikan halaman verifikasi terotentikasi lengkap dengan lencana status ("Terverifikasi Asli") dan pratinjau terlindung (*watermarked preview*).
- **Alur Alternatif:**
  - *4a. Sertifikat telah dicabut (`status = 'revoked'`):* Sistem menampilkan peringatan tegas bahwa sertifikat terkait telah dicabut disertai alasan resmi pencabutan.
  - *4b. Sertifikat telah kedaluwarsa:* Sistem menampilkan status "Kedaluwarsa" dengan tanggal berakhir masa berlaku.
  - *4c. Kode verifikasi tidak ditemukan:* Sistem mengembalikan kode HTTP 404 dengan pesan "Data sertifikat tidak valid atau tidak ditemukan dalam catatan resmi".
- **Post-kondisi:** Sistem mencatat log kunjungan verifikasi ke dalam tabel `certificate_verifications`.

---

### UC-10: Mengelola Pengguna, Peran, & Izin (Dynamic RBAC)
- **Aktor:** Super Administrator
- **Pre-kondisi:** Super Admin telah terautentikasi ke dalam dashboard administrasi dengan izin `roles.view` dan `permissions.manage`.
- **Alur Utama:**
  1. Super Admin membuka menu "Manajemen Akses & Peran".
  2. Sistem menampilkan daftar peran yang ada, jumlah pengguna per peran, dan matriks izin.
  3. Super Admin dapat memilih peran atau membuat peran baru.
  4. Super Admin mencentang atau menghapus izin granular untuk peran tersebut.
  5. Super Admin menekan tombol "Simpan Perubahan".
  6. Sistem memvalidasi payload request via Form Request.
  7. Sistem memperbarui relasi `role_has_permissions` pada basis data di dalam database transaction.
  8. Sistem mencatat aksi perubahan ke dalam `audit_logs`.
  9. Sistem memberikan notifikasi sukses dan memperbarui antarmuka pengguna secara reaktif.
- **Alur Alternatif:**
  - *3a. Super Admin mencoba menghapus peran Super Admin:* Sistem menolak aksi dan menampilkan pesan peringatan: "Peran inti Super Admin dilindungi oleh sistem dan tidak dapat dihapus."

---

### UC-12: Mengelola Proyek & Galeri Media
- **Aktor:** Administrator / Editor Konten (memiliki izin `projects.create` / `projects.update`)
- **Pre-kondisi:** Aktor terautentikasi dan berada di modul Manajemen Proyek.
- **Alur Utama:**
  1. Aktor mengisi formulir proyek: judul, slug (otomatis/kustom), kategori, deskripsi singkat, dokumentasi, peran, status publikasi, dan visibilitas.
  2. Aktor memilih teknologi yang digunakan dari daftar teknologi atau menambahkan teknologi baru.
  3. Aktor mengunggah gambar sampul dan foto-foto galeri proyek.
  4. Aktor dapat memilih repositori GitHub yang relevan untuk ditautkan.
  5. Aktor menyimpan data.
  6. Sistem memvalidasi input, menyimpan berkas media dengan nama hash acak, dan membuka transaksi basis data.
  7. Sistem menyimpan rekaman ke tabel `projects`, mengisi relasi tabel pivot `project_technologies`, dan menyimpan berkas ke `project_media`.
  8. Transaksi di-commit dan entri audit log dicatat.
- **Post-kondisi:** Data proyek tersimpan dengan benar dan langsung terfleksikan pada halaman portofolio publik jika statusnya `published`.
