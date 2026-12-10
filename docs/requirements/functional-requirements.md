# KEBUTUHAN FUNGSIONAL SISTEM (FUNCTIONAL REQUIREMENTS)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** SKPL-AYONDEV-001 / FR  
**Bahasa:** Bahasa Indonesia  

---

## 1. DAFTAR MODUL FUNGSIONAL

Sistem terbagi ke dalam modul-modul bisnis terkohesi tinggi:
1. **MOD-01: Autentikasi & Keamanan Sesi (Authentication & Session Management)**
2. **MOD-02: Otorisasi & Dynamic RBAC (Role-Based Access Control)**
3. **MOD-03: Profil Profesional & Riwayat (Profile, Education, Experience, Skills)**
4. **MOD-04: Portofolio Proyek (Project Showcase & Management)**
5. **MOD-05: Sertifikat & Verifikasi Kredensial (Certificates & Verification)**
6. **MOD-06: Artikel & Blog Teknis (Articles, Categories, Tags)**
7. **MOD-07: Media Asset Management (Media Library & Storage)**
8. **MOD-08: Integrasi Eksternal (GitHub Sync & LinkedIn Presence)**
9. **MOD-09: Manajemen SEO & Navigasi (SEO, Meta, Sitemap, Redirects)**
10. **MOD-10: Pengaturan Sistem & Audit Log (Settings & Audit Trails)**
11. **MOD-11: Antarmuka Publik & Fitur Offline (PWA & Client Experience)**

---

## 2. DETAIL SPESIFIKASI KEBUTUHAN FUNGSIONAL

### MOD-01: Autentikasi & Keamanan Sesi
- **FR-AUTH-01:** Pengguna dapat masuk (*login*) menggunakan email dan kata sandi dengan proteksi *rate-limiting* (maksimal 5 percobaan gagal per menit).
- **FR-AUTH-02:** Sistem mendukung autentikasi dua faktor (*Two-Factor Authentication* - TOTP) dengan *recovery codes*.
- **FR-AUTH-03:** Pengguna dapat melakukan permohonan reset kata sandi menggunakan token aman berbatas waktu (maksimal kedaluwarsa 60 menit).
- **FR-AUTH-04:** Pengguna dapat keluar (*logout*) yang secara eksplisit membatalkan dan meregenerasi sesi saat ini.
- **FR-AUTH-05:** Sistem mencatat setiap riwayat masuk (*login history*): waktu, alamat IP, *user agent*, status keberhasilan, dan lokasi perkiraan jika tersedia.
- **FR-AUTH-06:** Administrator dapat melihat daftar sesi aktif dan mencabut (*revoke*) sesi tertentu.

### MOD-02: Otorisasi & Dynamic RBAC
- **FR-RBAC-01:** Administrator dapat membuat, mengubah, melihat, dan menghapus Peran (*Role*).
- **FR-RBAC-02:** Administrator dapat mengelola daftar Izin (*Permission*) granular (contoh: `projects.view`, `projects.create`, `projects.publish`, `certificates.verify`).
- **FR-RBAC-03:** Administrator dapat memasangkan izin ke peran tertentu secara dinamis melalui antarmuka grafis matriks izin.
- **FR-RBAC-04:** Administrator dapat menetapkan peran kepada pengguna (*user assignment*).
- **FR-RBAC-05:** Sistem mencegah penghapusan atau penurunan hak akses pada akun Super Admin aktif terakhir.
- **FR-RBAC-06:** Setiap *request* ke rute administratif divalidasi oleh Laravel Middleware dan Laravel Policies berdasarkan kepemilikan izin.

### MOD-03: Profil Profesional & Riwayat
- **FR-PROF-01:** Administrator dapat mengelola profil pribadi: nama lengkap, gelar profesional, ringkasan bio, foto profil, berkas resume/CV (PDF), lokasi, dan email kontak publik.
- **FR-PROF-02:** Administrator dapat mengelola tautan sosial media (GitHub, LinkedIn, Twitter/X, YouTube, Telegram, dll) lengkap dengan ikon, urutan tampilan (*order*), dan status visibilitas.
- **FR-PROF-03:** Administrator dapat mengelola riwayat pendidikan (*Educations*): nama institusi, gelar/bidang studi, periode (bulan/tahun mulai dan selesai), deskripsi pencapaian, dan urutan.
- **FR-PROF-04:** Administrator dapat mengelola riwayat pengalaman kerja (*Experiences*): perusahaan, jabatan (*role*), jenis pekerjaan (*full-time*, *contract*, *freelance*), lokasi, tanggal mulai/selesai (atau *current job*), deskripsi tanggung jawab, serta teknologi yang relevan.
- **FR-PROF-05:** Administrator dapat mengelola kategori keahlian (*Skill Categories*) dan daftar keahlian (*Skills*): nama, tingkat profisiensi (persentase atau level), logo/ikon, serta status unggulan (*featured*).
- **FR-PROF-06:** Administrator dapat mengelola daftar pencapaian (*Achievements* / penghargaan / kompetisi).

### MOD-04: Portofolio Proyek
- **FR-PROJ-01:** Administrator dapat membuat, menyunting, mengarsipkan, dan menghapus proyek.
- **FR-PROJ-02:** Proyek memiliki atribut: judul, slug unik permanen, kategori, deskripsi singkat, dokumentasi naratif lengkap (Markdown/Rich Text), peran dalam proyek, tanggal mulai/selesai, status (draf, publik, privat, tidak terdaftar).
- **FR-PROJ-03:** Proyek dapat dihubungkan dengan banyak teknologi (*Many-to-Many* dengan tabel `technologies`).
- **FR-PROJ-04:** Proyek dapat memiliki galeri media (*project_media*) dengan keterangan, urutan tampilan, dan status gambar sampul utama (*cover image*).
- **FR-PROJ-05:** Proyek dapat menyertakan tautan terkait: Demo Live URL, Repository URL, Dokumentasi API, atau File Unduhan.
- **FR-PROJ-06:** Pengunjung publik hanya dapat mengakses proyek berstatus `published` dan bervisibilitas `public`. Rute proyek privat dilindungi otorisasi backend.

### MOD-05: Sertifikat & Verifikasi Kredensial
- **FR-CERT-01:** Administrator dapat mencatat sertifikat: nama sertifikat, penerbit (*issuer*), nomor kredensial, tanggal terbit, tanggal kedaluwarsa (opsional), tautan verifikasi eksternal, dan berkas sertifikat asli.
- **FR-CERT-02:** Berkas sertifikat asli disimpan pada ruang penyimpanan privat yang terlindungi.
- **FR-CERT-03:** Sistem menghasilkan kode verifikasi unik (*verification code*) dan URL verifikasi publik untuk setiap sertifikat yang diterbitkan/dicatatkan.
- **FR-CERT-04:** Halaman verifikasi publik menampilkan status keabsahan sertifikat (Aktif, Kedaluwarsa, atau Dicabut) dan pratinjau terlindung (*watermarked preview*) tanpa mengekspos dokumen asli secara sembarangan.
- **FR-CERT-05:** Sistem menghasilkan kode QR dinamis yang mengarah langsung ke URL verifikasi sertifikat.

### MOD-06: Artikel & Blog Teknis
- **FR-BLOG-01:** Administrator dapat menulis dan mengelola artikel dengan status: `draft`, `published`, `scheduled`, `archived`.
- **FR-BLOG-02:** Artikel mendukung konten berbasis Markdown / Rich Text, gambar sampul (*featured image*), ringkasan (*excerpt*), estimasi waktu baca, serta slug unik.
- **FR-BLOG-03:** Artikel dapat dikategorikan dalam satu kategori dan diasosiasikan dengan banyak tag (*Many-to-Many*).
- **FR-BLOG-04:** Sistem mendukung pencatatan riwayat revisi artikel (*article revisions*) jika diaktifkan.
- **FR-BLOG-05:** Pengunjung dapat membaca artikel publik, memfilter berdasarkan kategori/tag, dan membagikan ke media sosial.

### MOD-07: Media Asset Management
- **FR-MED-01:** Administrator dapat mengunggah berkas media (gambar WebP/PNG/JPG, dokumen PDF) dengan validasi tipe MIME dan batasan ukuran.
- **FR-MED-02:** Sistem membuat nama berkas unik teracak (*randomized hash*) untuk mencegah benturan nama berkas dan serangan *path traversal*.
- **FR-MED-03:** Media dapat dikelompokkan ke dalam folder logis (*media_folders*) untuk mempermudah organisasi berkas.
- **FR-MED-04:** Sistem mencatat dimensi gambar, ukuran berkas, dan teks alternatif (*alt text*) untuk keperluan aksesibilitas dan SEO.

### MOD-08: Integrasi Eksternal
- **FR-INT-01:** Sistem dapat melakukan sinkronisasi daftar repositori GitHub publik melalui GitHub REST API.
- **FR-INT-02:** Metadata repositori yang disinkronkan meliputi: nama repo, deskripsi, bahasa pemrograman utama, jumlah bintang (*stars*), jumlah *fork*, dan waktu pembaruan terakhir.
- **FR-INT-03:** Administrator dapat menautkan repositori GitHub hasil sinkronisasi dengan proyek portofolio tertentu.
- **FR-INT-04:** Sistem menyediakan pencatatan log sinkronisasi (*sync log*) yang mencatat status eksekusi, waktu sinkronisasi, dan respons limit API.
- **FR-INT-05:** Administrator dapat mengelola tautan profil dan postingan terkurasi LinkedIn secara aman.

### MOD-09: Manajemen SEO & Navigasi
- **FR-SEO-01:** Setiap entitas publik (halaman, proyek, artikel) memiliki konfigurasi metadata SEO independen: judul meta, deskripsi meta, kata kunci, gambar Open Graph, dan Twitter Card.
- **FR-SEO-02:** Sistem secara otomatis menghasilkan *Sitemap XML* (`/sitemap.xml`) yang hanya mencantumkan rute dan konten berstatus publik.
- **FR-SEO-03:** Sistem menyediakan endpoint `robots.txt` dinamis.
- **FR-SEO-04:** Sistem menyediakan data terstruktur berbasis JSON-LD (Schema.org untuk *Person*, *Article*, *CreativeWork*).
- **FR-SEO-05:** Administrator dapat mengelola rute pengalihan (*redirects* HTTP 301/302) untuk URL usang.

### MOD-10: Pengaturan Sistem & Audit Log
- **FR-SET-01:** Pengaturan platform tersimpan dalam struktur konfigurasi terpusat (nama situs, email kontak, status pemeliharaan/maintenance mode, preferensi tema).
- **FR-SET-02:** Sistem mencatat setiap aksi mutasi data penting (Create, Update, Delete) ke dalam tabel `audit_logs` yang mencatat: `user_id`, `event`, `auditable_type`, `auditable_id`, `old_values`, `new_values`, `ip_address`, `user_agent`.
- **FR-SET-03:** Administrator dapat memfilter dan meninjau audit log dari dashboard.

### MOD-11: Antarmuka Publik & Fitur Offline (PWA)
- **FR-PWA-01:** Halaman publik bersifat responsif (*mobile-first*), cepat dimuat, dan memenuhi kaidah aksesibilitas WCAG 2.1 AA.
- **FR-PWA-02:** Platform memiliki Web App Manifest (`manifest.json`) dan Service Worker terdaftar sehingga dapat diinstal sebagai PWA di perangkat mobile dan desktop.
- **FR-PWA-03:** Aset statis dan halaman portofolio publik utama dapat diakses saat perangkat kehilangan koneksi internet (*offline fallback*).
