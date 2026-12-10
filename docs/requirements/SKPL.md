# SPESIFIKASI KEBUTUHAN PERANGKAT LUNAK (SKPL)
## SISTEM AYONDEV PORTOFOLIO & MODULAR CMS

**Nomor Dokumen:** SKPL-AYONDEV-001  
**Versi:** 1.0.0  
**Tanggal:** 23 November 2026  
**Status:** Draf Awal / Menunggu Persetujuan  
**Penyusun:** Autonomous Senior Software Engineering Team  

---

## 1. PENDAHULUAN

### 1.1 Tujuan Dokumen
Dokumen Spesifikasi Kebutuhan Perangkat Lunak (SKPL) ini mendefinisikan seluruh kebutuhan fungsional dan non-fungsional, batasan sistem, model konseptual, dan arsitektur untuk pengembangan platform web **Ayondev Portofolio**. Dokumen ini menjadi rujukan utama bagi perancangan sistem, basis data, implementasi kode, dan pengujian kualitas.

### 1.2 Ruang Lingkup Produk
**Ayondev Portofolio** adalah platform personal web portofolio profesional terintegrasi dengan Content Management System (CMS) modular. Sistem ini dirancang untuk:
1. **Situs Publik Portofolio (Public Showcase):** Memamerkan profil profesional, riwayat pendidikan, pengalaman kerja, keahlian teknis, repositori proyek, sertifikat terverifikasi, artikel blog teknis, tautan sosial, serta kanal kontak terproteksi.
2. **Dashboard Administrasi (Private Modular CMS):** Menyediakan portal manajemen konten terpusat berbasis peran (*Dynamic Role-Based Access Control* - RBAC) yang memungkinkan administrator mengelola seluruh data, media, metadata SEO, integrasi eksternal (GitHub/LinkedIn), audit trail, dan konfigurasi platform secara mandiri tanpa modifikasi kode sumber.

### 1.3 Definisi, Akronim, dan Singkatan
- **CMS:** *Content Management System* — Sistem pengelolaan konten berbasis antarmuka grafis.
- **RBAC:** *Role-Based Access Control* — Model kontrol akses berbasis peran pengguna dan izin granular (*permissions*).
- **IDOR:** *Insecure Direct Object Reference* — Kerentanan keamanan kontrol akses objek.
- **MFA / 2FA:** *Multi-Factor Authentication* — Verifikasi identitas ganda (TOTP).
- **PWA:** *Progressive Web App* — Aplikasi web dengan kapabilitas offline, service worker, dan installability.
- **ERD:** *Entity Relationship Diagram* — Diagram representasi model entitas data relasional.
- **3NF:** *Third Normal Form* — Tingkat normalisasi basis data ketiga untuk integritas data.

### 1.4 Rujukan dan Standar
- Standar IEEE 830-1998 untuk *Software Requirements Specifications*.
- OWASP Top 10 Web Application Security Risks (2021/terbaru).
- Panduan PSR-12 dan konvensi resmi Laravel & React TypeScript.

---

## 2. DESKRIPSI UMUM SISTEM

### 2.1 Perspektif Produk
Sistem dibangun menggunakan arsitektur **Modular Monolith** dengan fondasi backend Laravel (PHP 8.5+), frontend React TypeScript via Inertia.js, dan basis data PostgreSQL. Arsitektur ini dipilih guna memaksimalkan kohesi modul internal, efisiensi resource server, keamanan data terpusat, dan kemudahan deployment tanpa beban operasional microservices.

### 2.2 Karakteristik Pengguna dan Aktor
1. **Publik / Tamu (Guest Visitor):**
   - Menjelajahi profil, proyek, sertifikat, dan blog publik.
   - Melakukan verifikasi keaslian sertifikat via pemindaian kode QR / URL unik.
   - Mengunduh CV/Resume publik yang telah disediakan.
   - Mengirimkan pesan atau pertanyaan bisnis melalui formulir kontak aman.
2. **Administrator Utama (Super Admin):**
   - Memiliki wewenang mutlak atas seluruh modul sistem.
   - Mengelola peran (*roles*), izin (*permissions*), dan akun pengguna.
   - Mengonfigurasi parameter sistem, SEO, kunci integrasi API, audit log, dan backup.
3. **Editor Konten (Content Editor / Staff):**
   - Mengelola draf dan publikasi proyek, artikel, dan media sesuai izin (*granular permissions*) yang diberikan.

### 2.3 Batasan Sistem (System Constraints)
- Sistem harus dijalankan pada lingkungan yang mendukung PHP 8.2+, Node.js 20+, dan PostgreSQL 14+.
- Berkas sertifikat privat dan dokumen sensitif harus disimpan secara aman di storage non-publik dengan akses berbasis *Temporary Signed URL*.
- Sistem tidak boleh mengekspos rahasia (*API token*, kredensial OAuth) ke sisi klien / frontend.
- Seluruh keputusan otorisasi wajib divalidasi pada sisi backend (Laravel Policies & Gates).

---

## 3. IDENTIFIKASI RISIKO & AMBIGUITAS IMPLEMENTASI

| No | Kategori Risiko | Deskripsi Risiko / Ambiguitas | Strategi Mitigasi / Rekomendasi |
|:---|:---|:---|:---|
| 1 | **Database & Runtimes** | PHP 8.5.4 merupakan rilis mutakhir; paket komunitas pihak ketiga tertentu berpotensi memiliki dependensi ketat terhadap batasan versi Composer. | Gunakan paket standar teruji (Laravel Official, Spatie Permission) dan uji kompatibilitas saat instalasi. |
| 2 | **Integrasi Eksternal** | API GitHub menerapkan pembatasan *rate-limit* (60 req/jam untuk non-auth, 5000 req/jam terautentikasi); API LinkedIn memiliki kebijakan akses ketat terhadap produk posting. | Implementasikan *caching layer* pada sinkronisasi GitHub; untuk LinkedIn, sediakan mode manajemen kurasi tautan manual berstatus resmi tanpa bergantung pada hak akses API privat yang ditolak. |
| 3 | **Penyimpanan Berkas Privat** | Berkas sertifikat asli berisiko disalahgunakan jika diunggah pada direktori `public/storage`. | Simpan berkas asli pada disk privat (`storage/app/private`); sediakan *watermarked preview* untuk publik dan *temporary signed URL* untuk verifikasi. |
| 4 | **Perlindungan Admin Terakhir** | Risiko terkunci (*lockout*) apabila administrator secara tidak sengaja menghapus peran admin dari dirinya sendiri atau menghapus akun admin terakhir. | Terapkan proteksi *hardcoded business rule* di Policy/Service: akun superadmin terakhir tidak dapat dihapus, dinonaktifkan, atau dicabut peran administratifnya. |
| 5 | **Privasi PWA & Offline Cache** | Cache Service Worker dapat membocorkan respons data administratif sensitif jika semua rute dicache secara serampangan. | Batasi Service Worker cache hanya pada rute publik (*static assets*, halaman portofolio publik, artikel yang telah dipublikasikan). Larang caching pada rute `/admin/*` dan `/auth/*`. |
