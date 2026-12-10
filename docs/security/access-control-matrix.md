# MATRIKS HAK AKSES DAN IZIN (ACCESS CONTROL MATRIX)
## AYONDEV PORTOFOLIO & MODULAR CMS

**Dokumen Referensi:** SEC-AYONDEV-001 / ACM  
**Sistem Otorisasi:** Dynamic RBAC (Spatie Laravel Permission)  
**Bahasa:** Bahasa Indonesia  

---

## 1. STRUKTUR PERAN UTAMA (ROLES)

Sistem secara default menyediakan 3 peran bawaan:
1. **Super Admin:** Pemilik sistem dengan hak akses mutlak (*bypass via Gate::before*).
2. **Editor:** Staf atau kolaborator konten yang berhak membuat, menyunting, dan menerbitkan konten (proyek, artikel, sertifikat), namun tidak dapat mengubah konfigurasi sistem atau manajemen peran pengguna.
3. **Guest / Public:** Pengunjung anonim tanpa akun yang mengakses antarmuka publik situs portofolio.

---

## 2. MATRIKS IZIN GRANULAR (PERMISSION MATRIX)

| Modul Domain | Kode Izin (Permission String) | Deskripsi Izin | Super Admin | Editor | Guest |
|:---|:---|:---|:---:|:---:|:---:|
| **Dashboard** | `dashboard.view` | Melihat ringkasan analitik dashboard | V | V | X |
| **Profil** | `profile.view` | Melihat detail konfigurasi profil | V | V | X |
| | `profile.update` | Memperbarui bio, riwayat, keahlian | V | V | X |
| **Proyek** | `projects.view` | Melihat daftar seluruh proyek (termasuk draf/privat) | V | V | X |
| | `projects.create` | Membuat proyek baru | V | V | X |
| | `projects.update` | Menyunting data proyek dan galeri media | V | V | X |
| | `projects.delete` | Menghapus proyek dari sistem | V | X | X |
| | `projects.publish` | Mengubah status proyek menjadi terbit publik | V | V | X |
| **Sertifikat** | `certificates.view` | Melihat seluruh sertifikat dan berkas asli | V | V | X |
| | `certificates.create` | Mengunggah dan mendaftarkan sertifikat baru | V | V | X |
| | `certificates.update` | Menyunting data sertifikat | V | V | X |
| | `certificates.delete` | Menghapus data sertifikat | V | X | X |
| | `certificates.verify` | Melakukan verifikasi kode sertifikat | V | V | V |
| **Artikel** | `articles.view` | Melihat seluruh artikel (termasuk draf) | V | V | X |
| | `articles.create` | Menulis artikel baru | V | V | X |
| | `articles.update` | Menyunting draf dan artikel yang sudah terbit | V | V | X |
| | `articles.delete` | Menghapus artikel blog | V | X | X |
| | `articles.publish` | Menerbitkan artikel ke publik | V | V | X |
| **Media** | `media.view` | Menjelajahi pustaka aset media | V | V | X |
| | `media.upload` | Mengunggah berkas gambar dan dokumen | V | V | X |
| | `media.delete` | Menghapus berkas media dari pustaka | V | X | X |
| **Akses & Peran**| `users.view` | Melihat daftar akun pengguna | V | X | X |
| | `users.create` | Mendaftarkan akun pengguna baru | V | X | X |
| | `users.update` | Menyunting akun atau status pengguna | V | X | X |
| | `users.delete` | Menghapus akun pengguna (dilindungi proteksi admin) | V | X | X |
| | `roles.view` | Melihat daftar peran dan izin | V | X | X |
| | `roles.manage` | Membuat, mengubah peran & memetakan izin dinamis | V | X | X |
| **Pengaturan** | `settings.view` | Melihat halaman pengaturan sistem & SEO | V | X | X |
| | `settings.update` | Memperbarui parameter sistem, API keys, SEO | V | X | X |
| | `audit.view` | Memeriksa riwayat audit log dan histori login | V | X | X |

*Keterangan: V = Diizinkan (Granted), X = Ditolak (Denied).*

---

## 3. ATURAN BISNIS PROTEKSI SUPER ADMIN TERAKHIR

Untuk menjamin ketersediaan sistem dan mencegah kesalahan operasional:
1. Sistem menerapkan aturan validasi bisnis mutlak (*Hardened Invariant Rule*):
   - Akun pengguna dengan peran `Super Admin` terakhir yang masih aktif tidak dapat dihapus (`cannot be deleted`).
   - Akun pengguna dengan peran `Super Admin` terakhir yang masih aktif tidak dapat dinonaktifkan (`is_active` tidak dapat diubah menjadi `false`).
   - Peran `Super Admin` tidak dapat dicabut dari akun Super Admin terakhir yang masih aktif.
2. Setiap percobaan pelanggaran terhadap aturan di atas akan memicu pengecualian otorisasi HTTP 403 Forbidden disertai pesan galat deskriptif.
